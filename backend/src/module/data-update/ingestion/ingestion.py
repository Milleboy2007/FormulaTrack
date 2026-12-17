import os
import time
import requests
import sys
from pathlib import Path
import subprocess
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv
from pymongo import MongoClient, UpdateOne
from cleanup import *

load_dotenv()

DAYS_INTERVAL = 7  # marge de MaJ pr la db
PAUSE_INTERVAL = 0.4
API = "https://api.openf1.org/v1"
BRONZE_KEYS = {
    "meetings": ["meeting_key"],
    "sessions": ["session_key"],
    "drivers": ["session_key", "driver_number"],
    "laps": ["session_key", "driver_number", "lap_number"],
    "stints": ["session_key", "driver_number", "stint_number"],
    "weather": ["session_key", "date"],
    "pit": ["session_key", "driver_number", "date"],
    "position": ["session_key", "driver_number", "date"],
    "race_control": ["session_key", "date", "category", "message"],
    "session_result": ["session_key", "driver_number"],
    "starting_grid": ["session_key", "driver_number"],
}
SILVER = {
    "circuit": "circuits", "grandprix": "grandprixes", "session": "sessions", "driver": "drivers",
    "lap": "laps", "result": "results", "weather": "weathers", "position": "positions",
    "event": "raceevents",
}

# utilise la db dans l'URI
client = MongoClient(os.environ["MONGO_URI"], tz_aware=True)
db = client.get_default_database()

def getData(endpoint, params=None):
    for i in range(5) : #5 essais après ça arrête, pour pas que ça try à l'infini
        time.sleep(PAUSE_INTERVAL)
        try: 
            response = requests.get(f"{API}/{endpoint}", params=params, timeout=120)
        except requests.RequestException: #si y a une exception
            time.sleep(2 ** i) #pour éviter de spam l'api si ça marches pas (2 exposant i) 
            continue
        if response.status_code == 404: #quand ya pas de résultats, pour pas retourner un null
            return []
        if response.status_code == 200:
            data = response.json() #prends le data d'openf1 avant de la mettre dans la bd pour les données bronzes
            return data
        else:
            time.sleep(2**i)
            print("erreur avec la requête vers openF1")
    raise RuntimeError("les 5 essais ont échoué : " + endpoint)

def putDataInDb(collection, docs, key_fields, insert_only=False): #réutilisable pour collection bronze et silver
    #insert_only -> true pour la bronze vu qu'on touche pas le raw data, false pour la silver vu qu'on filtre
    docs_valides = []
    for doc in docs:
        has_all_keys = True
        for key in key_fields:
            if doc.get(key) is None:
                has_all_keys = False
        if has_all_keys:
            docs_valides.append(doc)
    if not docs_valides:
        return
    col = db[collection]
    keys = []
    for key in key_fields:
        keys.append((key,1)) #pour créer une index ascendant (create_index prends js des tuples et 1 = ascendant)
    col.create_index(keys, unique=True) 
    operations = [] #ce que la bd va faire
    for doc in docs_valides:
        filtre = {}
        for key in key_fields:
            filtre[key] = doc[key] #le filtre sert pour le upsert. Si ça trouve un field qui est dans le filtre dans la db, va update, sinon va create
        update = {"$setOnInsert": doc} if insert_only else {"$set": doc}
        operations.append(UpdateOne(filtre, update, upsert=True)) #ajoute une operation par collone dans la db
    for i in range(0,len(operations),1000): #max 1000 opérations pr pas spam la db
        col.bulk_write(operations[i:i+1000], ordered=False) #send les 1000 opérations à mongo, pas en ordre donc pas stuck si un foire
        #basically, pour chaque i dans le range de 0-len(opérations) a une intervale de 1000, ajoute les 1000 opérations dans la db

def fetchBronze(endpoint, session_key):
    rows = getData(endpoint, {"session_key": session_key})
    putDataInDb("bronze_openf1_" + endpoint, rows, BRONZE_KEYS[endpoint], insert_only=True)
    return rows

def saveDriver(data, year):
    col = db[SILVER["driver"]]
    base = cleanup_driver(data)
    key = base["driverKey"]
    season = cleanup_season(data, year)
    col.update_one({"driverKey": key}, {"$set": base, "$setOnInsert": {"seasons": []}}, upsert=True)
    # si la saison existe déjà on la remplace, sinon on l'ajoute (pas de doublon)
    r = col.update_one({"driverKey": key, "seasons.year": year}, {"$set": {"seasons.$": season}})
    if r.matched_count == 0:
        col.update_one({"driverKey": key}, {"$push": {"seasons": season}})

def getLastIngestion(year):
    lastRun = db['ingestion_runs'].find_one({'year': year, 'status': 'success'}, sort=[('startedAt', -1)])
    if lastRun is None:
        return None
    return lastRun['startedAt']

def saveIngestionTime(year, started_at, fails):
    status = 'success'
    if fails > 0:
        status = 'mixed'
    db['ingestion_runs'].insert_one({'year': year, 'startedAt': started_at, 'status': status, 'failedSessions': fails})

def ingestSession(session):
    session_key = session["session_key"]
    meeting_key = session["meeting_key"]
    circuit_key = session["circuit_key"]
    year = session["year"]

    # les pilotes first
    drivers = fetchBronze("drivers", session_key)
    driver_map = {}  # driver_number et driverKey
    team_map = {}    # driver_number et teamName
    for d in drivers:
        key = make_driver_key(d)
        if key:
            driver_map[d["driver_number"]] = key
            team_map[d["driver_number"]] = d.get("team_name")
            saveDriver(d, year)

    # le reste des données bronze
    laps = fetchBronze("laps", session_key)
    stints = fetchBronze("stints", session_key)
    pits = fetchBronze("pit", session_key)
    weather = fetchBronze("weather", session_key)
    positions = fetchBronze("position", session_key)
    race_control = fetchBronze("race_control", session_key)
    session_result = fetchBronze("session_result", session_key)
    grid = fetchBronze("starting_grid", session_key)

    # tours où un pilote est entré aux stands : {(driver_number, lap_number), ...}
    pit_laps = set()
    for p in pits:
        if p.get("lap_number") is not None:
            pit_laps.add((p["driver_number"], p["lap_number"]))

    # meilleur tour de chaque pilote : {driver_number: temps}
    best_laps = {}
    for lap in laps:
        lap_time = lap.get("lap_duration")
        if lap_time is None:
            continue
        driver_number = lap["driver_number"]
        if driver_number not in best_laps or lap_time < best_laps[driver_number]:
            best_laps[driver_number] = lap_time

    # on utilise les cleanup et on sauvegarde pr silver
    putDataInDb(SILVER["lap"], cleanup_laps(laps, driver_map, stints, pit_laps, circuit_key),
                ["sessionKey", "driverKey", "lapNumber"])
    putDataInDb(SILVER["weather"], cleanup_weather(weather), ["sessionKey", "date"])
    putDataInDb(SILVER["position"], cleanup_positions(positions, driver_map), ["sessionKey", "driverKey", "date"])
    putDataInDb(SILVER["event"], cleanup_events(pits, race_control, driver_map), ["eventKey"])
    putDataInDb(SILVER["result"], cleanup_results(session_result, grid, driver_map, team_map, best_laps, meeting_key),
                ["sessionKey", "driverKey"])

    # résumé météo de la session (embedded dans Session.weather)
    summary = weather_summary(weather)
    if summary:
        putDataInDb(SILVER["session"], [{"sessionKey": session_key, "weather": summary}], ["sessionKey"])


def ingestYear(year, full=False):
    started_at = datetime.now(timezone.utc)
    days_since = None
    if not full:
        last_run = getLastIngestion(year)
        if last_run is not None:
            days_since = last_run - timedelta(days=DAYS_INTERVAL) # 7 jours AVANT le dernier update au cas ou ils corrigent des trucs par rapport à une course
    
    meetings = getData("meetings", {"year": year})
    putDataInDb("bronze_openf1_meetings", meetings, BRONZE_KEYS["meetings"], insert_only=True)

    circuits = []
    grandprix = []
    for m in meetings:
        if m.get("circuit_key"):
            circuits.append(cleanup_circuit(m))
            grandprix.append(cleanup_grandprix(m))
    putDataInDb(SILVER["circuit"], circuits, ["circuitKey"])
    putDataInDb(SILVER["grandprix"], grandprix, ["meetingKey"])

    sessions = getData("sessions", {"year": year})
    putDataInDb("bronze_openf1_sessions", sessions, BRONZE_KEYS["sessions"], insert_only=True)
    clean_sessions = []
    for s in sessions:
        try:
            clean_sessions.append(cleanup_session(s))
        except KeyError as e:
            print(str(year) + " - session " + str(s.get("session_key")) + " ignorée car champ manquant : " + str(e))
    putDataInDb(SILVER["session"], clean_sessions, ["sessionKey"])

    fails = 0
    for s in sessions:
        if s.get("is_cancelled"):
            continue
        session_start = to_date(s.get("date_start"))
        session_end = to_date(s.get("date_end"))
        if session_start is not None and session_start > started_at:
            continue
        if days_since is not None and session_end is not None and session_end < days_since:
            continue
        try:
            ingestSession(s)
            print(str(year) + " - session " + str(s["session_key"]) + " OK")
        except Exception as e:  # une session qui plante bloque pas les autres
            fails+=1
            print(str(year) + " - session " + str(s["session_key"]) + " ÉCHEC : " + str(e))
            
    subprocess.run([sys.executable, str(Path(__file__).with_name("gold.py")), "--save"], check=True)
    saveIngestionTime(year, started_at, fails)
    return fails


if __name__ == "__main__":
    args = sys.argv[1:]
    full = "--full" in args
    years = []
    for a in args:
        if a != "":
            if a.isdecimal():
                years.append(a)
    if not years:
        years = [str(datetime.now().year)]
    for y in years:
        ingestYear(int(y), full)