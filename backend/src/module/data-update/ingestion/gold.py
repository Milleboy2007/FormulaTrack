"""FormulaTrack | Un document Gold par course"""
import argparse
import json
import os
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd
from bson import BSON
from dotenv import load_dotenv
from pymongo import MongoClient


def connexion():
    dossier = Path(__file__).resolve().parent
    chemins = [dossier / ".env", Path("backend/.env"), Path(".env")]
    chemins.extend(d / ".env" for d in dossier.parents if d.name == "backend")
    for chemin in chemins:
        if chemin.is_file():
            load_dotenv(chemin)
            break
    uri = os.getenv("MONGO_URI") or os.getenv("MONGODB_URI")
    if not uri:
        print("Verifier MONGO_URI dans le fichier.env")
        return
    client = MongoClient(uri, serverSelectionTimeoutMS=15000)
    client.admin.command("ping")
    return client["f1app"]


def courses_disponibles(db, session=None):
    filtre = {"name": "Race", "isCanceled": {"$ne": True}}
    if session is not None:
        filtre["sessionKey"] = int(session)
    return list(db.sessions.find(filtre, {"_id": 0}).sort("sessionKey", -1))


def lire(db, collection, session, champs):
    donnees = db[collection].find({"sessionKey": session}, champs)
    return pd.DataFrame(donnees, columns=champs)


def charger(db, session):
    cles = ["driverKey", "lapNumber"]
    champs = ["driverKey", "lapNumber", "dateStart", "lapTime","isCleanLap", "stSpeed", "tyreCompound", "tyreAge"]
    tours = lire(db, "laps", session, champs)
    evenements = lire(db, "raceevents", session,["type", "driverKey", "lapNumber", "date", "message", "laneDuration"])
    meteo = lire(db, "weathers", session, ["date", "trackTemperature"])
    positions = lire(db, "positions", session, ["driverKey", "date", "position"])


    for table, champ in [(tours, "dateStart"), (evenements, "date"), (meteo, "date"), (positions, "date")]:
        table[champ] = pd.to_datetime(table[champ], utc=True, errors="coerce")
    for table, champs in [(tours, ["lapNumber", "lapTime", "stSpeed", "tyreAge"]),
                          (evenements, ["lapNumber", "laneDuration"]),
                          (meteo, ["trackTemperature"]), (positions, ["position"])]:
        for champ in champs:
            table[champ] = pd.to_numeric(table[champ], errors="coerce")

    cles = ["driverKey", "lapNumber"]
    tours = tours.dropna(subset=cles).drop_duplicates(cles).copy()
    tours.loc[tours["lapTime"] <= 0, "lapTime"] = float("nan")
    tours["fin"] = tours["dateStart"] + pd.to_timedelta(tours["lapTime"], unit="s")
    arrets = evenements.loc[evenements["type"] == "Pit", cles + ["laneDuration"]]
    arrets = arrets.dropna(subset=cles).drop_duplicates(cles)
    tours = tours.merge(arrets, how="left", on=cles, indicator=True)
    tours["isPitStop"] = tours.pop("_merge").eq("both")
    controle = evenements[evenements["type"] == "RaceControl"].dropna(subset=["date", "message"]).copy()
    controle["message"] = controle["message"].str.strip().str.upper()
    return tours, controle.sort_values("date"), meteo.dropna(), positions.dropna()


def tours_propres(tours, controle):
    propres = tours[(tours["isCleanLap"] == True) & ~tours["isPitStop"]]
    propres = propres.dropna(subset=["dateStart", "fin"])
    debut = None
    for date, message in zip(controle["date"], controle["message"]):
        if message in ["RED FLAG", "SAFETY CAR DEPLOYED", "VIRTUAL SAFETY CAR DEPLOYED"] and debut is None:
            debut = date
        if message == "TRACK CLEAR" and debut is not None:
            touche = (propres["dateStart"] < date) & (propres["fin"] > debut)
            propres = propres[~touche]
            debut = None
    if debut is not None:
        propres = propres[propres["fin"] <= debut]
    q1 = propres["lapTime"].quantile(0.25)
    q3 = propres["lapTime"].quantile(0.75)
    iqr = q3 - q1
    garder = propres["lapTime"].between(q1 - 1.5 * iqr, q3 + 1.5 * iqr)
    return propres[garder].copy(), len(propres)


# Q1 - Rapidite et regularite

def question1(analyse, noms):
    temps = analyse.groupby("driverKey")["lapTime"]
    rythme = temps.agg(["count", "median", "std", "mean", "min"])
    rythme.columns = ["tours", "mediane", "ecartType", "moyenne", "meilleurTemps"]
    rythme = rythme[rythme["tours"] >= 5].reset_index()
    rythme["pilote"] = rythme["driverKey"].map(noms).fillna(rythme["driverKey"])
    return rythme.sort_values("mediane").to_dict("records")


# Q2 - La meme formule sert pour la vitesse, les pneus et la meteo


def correlation(x, y, minimum=3):
    # Pearson utilise les lignes ou les deux valeurs sont presentes
    valeurs = pd.DataFrame({"x": x, "y": y}).dropna()
    r = None
    if len(valeurs) >= minimum and valeurs.x.nunique() > 1 and valeurs.y.nunique() > 1:
        r = valeurs.x.corr(valeurs.y)
    return {"n": len(valeurs), "r": r}


# Q3 - Trois periodes de meme longueur en nombre de tours

def question3(analyse, tours):
    dernier = tours.loc[tours["lapTime"].notna(), "lapNumber"].max()
    bornes = [0, dernier / 3, 2 * dernier / 3, dernier]
    analyse["periode"] = pd.cut(analyse["lapNumber"], bornes, labels=["Debut", "Milieu", "Fin"])
    par_tour = analyse.groupby("lapNumber")["lapTime"].agg(n="count", mediane="median")
    periodes = analyse.groupby("periode", observed=False)["lapTime"].agg(n="count", mediane="median")
    return {"tours": par_tour.reset_index().to_dict("records"),
            "periodes": periodes.reset_index().to_dict("records")}


# Q4 - Une correlation par type de pneu


def question4(analyse):
    resultats = []
    pneus = analyse.dropna(subset=["tyreCompound", "tyreAge"])
    for gomme, groupe in pneus.groupby("tyreCompound"):
        resultat = correlation(groupe["tyreAge"], groupe["lapTime"], 2)
        ages = groupe.groupby("tyreAge")["lapTime"].agg(["count", "median"])
        resultat["parAge"] = ages.reset_index().to_dict("records")
        resultat["pneu"] = gomme
        resultat["mediane"] = groupe.lapTime.median()
        resultats.append(resultat)
    return resultats


# Q5 - Meme seuil de temperature pour tous les pilotes

def groupes_temperature(tours, seuil):
    tours = tours.copy()
    tours["condition"] = "A la mediane"
    tours.loc[tours["trackTemperature"] < seuil, "condition"] = "Plus froid"
    tours.loc[tours["trackTemperature"] > seuil, "condition"] = "Plus chaud"
    bilan = tours.groupby("condition")["lapTime"].agg(["count", "mean", "median"])
    bilan.columns = ["nombreTours", "tempsMoyenSec", "tempsMedianSec"]
    ordre = ["Plus froid", "A la mediane", "Plus chaud"]
    return bilan.reindex(ordre).dropna().round(3).reset_index().to_dict("records")


def question5(analyse, meteo, noms):
    # La derniere mesure des trois minutes avant le tour remplace la precedente
    analyse["trackTemperature"] = float("nan")
    for i, mesure in meteo.dropna().sort_values("date").iterrows():
        debut = mesure["date"]
        fin = debut + pd.Timedelta(minutes=3)
        masque = analyse["dateStart"].between(debut, fin)
        analyse.loc[masque, "trackTemperature"] = mesure["trackTemperature"]

    tours = analyse.dropna(subset=["trackTemperature"])
    temperature = tours["trackTemperature"]
    seuil = temperature.median()
    bilan = correlation(temperature, tours["lapTime"], 2)
    bilan["medianeC"] = seuil
    bilan["minC"] = temperature.min()
    bilan["maxC"] = temperature.max()
    bilan["temperatureEtTour"] = correlation(temperature, tours["lapNumber"])
    bilan["groupes"] = groupes_temperature(tours, seuil)
    bilan["pilotes"] = []
    for cle, groupe in tours.groupby("driverKey"):
        ligne = correlation(groupe["trackTemperature"], groupe["lapTime"], 2)
        ligne["driverKey"] = cle
        ligne["pilote"] = noms.get(cle, cle)
        ligne["groupes"] = groupes_temperature(groupe, seuil)
        ligne["temperature"] = groupe["trackTemperature"].tolist()
        ligne["temps"] = groupe["lapTime"].tolist()
        bilan["pilotes"].append(ligne)
    return bilan


# Q6 - Comparer chaque facteur au temps au tour

def question6(analyse):
    facteurs = ["stSpeed", "lapNumber", "tyreAge", "trackTemperature"]
    matrice = analyse[["lapTime"] + facteurs].corr()
    liens = []
    for champ in facteurs:
        nombre = analyse[champ].count()
        liens.append({"facteur": champ, "n": nombre, "r": matrice.loc[champ, "lapTime"]})
    return liens, matrice.to_dict()


# Q7 - Les positions avant et apres un arret


def classement_tours(tours, positions):
    tours = tours.sort_values(["driverKey", "lapNumber"]).copy()
    positions = positions[positions["position"] > 0].sort_values("date")

    tours["avant"] = float("nan")
    tours["finTour"] = float("nan")

    if positions.empty:
        return tours
    for i, tour in tours.iterrows():
        places = positions[positions["driverKey"] == tour["driverKey"]]
        debut = places[places["date"] <= tour["dateStart"]]
        fin = places[places["date"] <= tour["fin"]]

        # La derniere ligne donne la derniere position connue
        if not debut.empty:
            tours.loc[i, "avant"] = debut["position"].tail(1).item()
        if not fin.empty:
            tours.loc[i, "finTour"] = fin["position"].tail(1).item()
    return tours


def comparer_arrets(tours):
    # shift(-1) donne la valeur du tour suivant du meme pilote
    pilote = tours.groupby("driverKey")
    tours["suivant"] = pilote["lapNumber"].shift(-1)
    tours["apres"] = pilote["finTour"].shift(-1)
    tours["arretSuivant"] = pilote["isPitStop"].shift(-1)
    suivi = tours[tours["isPitStop"]].copy()
    suivi = suivi[suivi["suivant"] == suivi["lapNumber"] + 1]
    suivi = suivi[suivi["arretSuivant"] == False]
    suivi = suivi.dropna(subset=["avant", "apres"]).copy()
    suivi["gain"] = suivi["avant"] - suivi["apres"]
    suivi["toursRetour"] = float("nan")
    # Apres une perte, chercher le retour a la position initiale avant le prochain arret
    for i, ligne in suivi[suivi["gain"] < 0].iterrows():
        suite = tours[tours["driverKey"] == ligne["driverKey"]]
        suite = suite[suite["lapNumber"] > ligne["suivant"]]
        prochain = suite.loc[suite["isPitStop"], "lapNumber"].min()
        if pd.notna(prochain):
            suite = suite[suite["lapNumber"] < prochain]
        retour = suite[suite["finTour"] <= ligne["avant"]]
        if not retour.empty:
            suivi.loc[i, "toursRetour"] = retour["lapNumber"].min() - ligne["suivant"]
    return suivi


def bilan_arrets(suivi):
    gain = suivi["gain"]
    bilan = {}
    bilan["compares"] = len(suivi)
    bilan["gains"] = (gain > 0).sum()
    bilan["pertes"] = (gain < 0).sum()
    bilan["sansChangement"] = (gain == 0).sum()
    bilan["gainMoyen"] = gain.mean()
    bilan["gainMedian"] = gain.median()
    return bilan


def question7(tours, noms):
    suivi = comparer_arrets(tours)
    bilan = bilan_arrets(suivi)
    bilan["arrets"] = tours["isPitStop"].sum()
    retours = suivi["toursRetour"].dropna()
    bilan["retours"] = len(retours)
    bilan["retourMedian"] = retours.median() if len(retours) else None
    bilan["dureeEtPerte"] = correlation(suivi["laneDuration"], -suivi["gain"])
    details = suivi[["driverKey", "lapNumber", "avant", "apres", "gain", "toursRetour", "laneDuration"]]
    bilan["details"] = details.rename(columns={"lapNumber": "tour", "laneDuration": "passageSec"}).to_dict("records")
    bilan["pilotes"] = []
    for cle, groupe in suivi.groupby("driverKey"):
        ligne = bilan_arrets(groupe)
        ligne["driverKey"] = cle
        ligne["pilote"] = noms.get(cle, cle)
        bilan["pilotes"].append(ligne)
    return bilan


def classement_par_tour(tours, noms):
    tableau = tours.pivot_table(index="lapNumber", columns="driverKey", values="finTour", aggfunc="last")
    pilotes = []
    for cle in tableau.columns:
        ligne = {"driverKey": cle, "pilote": noms.get(cle, cle)}
        ligne["positions"] = tableau[cle].tolist()
        pilotes.append(ligne)
    return {"tours": tableau.index.tolist(), "pilotes": pilotes}


def synthese(gold):
    resume = {"tours": gold["qualite"]["retenus"]}
    rythme = pd.DataFrame(gold["q1"])
    if not rythme.empty:
        resume["plusRapide"] = rythme.loc[rythme["mediane"].idxmin(), "pilote"]
        resume["plusRegulier"] = rythme.loc[rythme["ecartType"].idxmin(), "pilote"]
    resume["correlationVitesse"] = gold["q2"]["r"]
    periodes = pd.DataFrame(gold["q3"]["periodes"])
    resume["periodeRapide"] = periodes.loc[periodes["mediane"].idxmin(), "periode"]
    pneus = pd.DataFrame(gold["q4"])
    if not pneus.empty:
        resume["pneuRapide"] = pneus.loc[pneus["mediane"].idxmin(), "pneu"]
    resume["temperatureMediane"] = gold["q5"]["medianeC"]
    resume["correlationTemperature"] = gold["q5"]["r"]
    liens = pd.DataFrame(gold["q6"]).dropna(subset=["r"])
    if not liens.empty:
        indice = liens["r"].abs().idxmax()
        resume["facteurPrincipal"] = liens.loc[indice, "facteur"]
        resume["correlationFacteur"] = liens.loc[indice, "r"]
    for champ in ["compares", "gains", "pertes", "sansChangement", "gainMoyen"]:
        resume[champ] = gold["q7"][champ]
    return resume


# Une course donne un dictionnaire

def calculer(db, course):
    session = course["sessionKey"]
    tours, controle, meteo, positions = charger(db, session)
    if tours.empty:
        return
    analyse, avant = tours_propres(tours, controle)
    if analyse.empty:
        return

    pilotes = pd.DataFrame(db.drivers.find({}, ["driverKey", "fullName"]), columns=["driverKey", "fullName"])
    noms = pilotes.set_index("driverKey")["fullName"].dropna().to_dict()
    circuit = db.circuits.find_one({"circuitKey": course.get("circuitKey")}) or {}
    gold = {"_id": session, "sessionKey": session, "year": course.get("year")}
    gold["circuit"] = circuit.get("shortName")
    gold["circuitKey"] = course.get("circuitKey")
    arrets = tours["isPitStop"].sum()
    gold["qualite"] = {"toursSilver": len(tours), "avantIQR": avant, "retenus": len(analyse),
                       "controleDisponible": not controle.empty, "avecArret": arrets, "sansArret": len(tours) - arrets}

    gold["q1"] = question1(analyse, noms)
    gold["q2"] = correlation(analyse["stSpeed"], analyse["lapTime"])
    gold["q3"] = question3(analyse, tours)
    gold["q4"] = question4(analyse)
    gold["q5"] = question5(analyse, meteo, noms)
    gold["q6"], gold["matrice"] = question6(analyse)
    tours = classement_tours(tours, positions)
    gold["q7"] = question7(tours, noms)
    gold["classement"] = classement_par_tour(tours, noms)
    gold["synthese"] = synthese(gold)
    gold["synthese"]["pilotes"] = analyse["driverKey"].nunique()

    # Convertir les nombres pandas et les valeurs manquantes pour MongoDB
    return json.loads(pd.Series(gold).to_json(double_precision=6))


def preparer_courses(db, session=None):
    courses = courses_disponibles(db, session)
    documents = []
    total = 0
    for course in courses:
        doc = calculer(db, course)
        if doc is None:
            print("Course ignoree", course["sessionKey"])
            continue
        documents.append(doc)
        total += len(BSON.encode({**doc, "updatedAt": datetime.now(timezone.utc)}))

    print(len(documents), "courses pretes dans", db.name)
    print("Taille BSON hors index", round(total / 1024, 1), "Ko")
    return documents


def enregistrer_courses(db, documents):
    if db.name != "f1app" or not documents:
        print("Verifier la base et les courses preparees")
        return

    # Verifier la liste avant la premiere ecriture
    ids = []
    champs = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "matrice", "classement", "synthese"]
    for doc in documents:
        cle = doc.get("sessionKey")
        if cle is None or cle != doc.get("_id") or cle in ids:
            print("Session manquante ou en double")
            return
        if not all(champ in doc for champ in champs):
            print("Document incomplet")
            return
        ids.append(cle)

    for doc in documents:
        ligne = doc.copy()
        ligne["updatedAt"] = datetime.now(timezone.utc)
        db.gold_courses.replace_one({"_id": doc["_id"]}, ligne, upsert=True)
    print("Courses retrouvees dans Gold", db.gold_courses.count_documents({"_id": {"$in": ids}}))


if __name__ == "__main__":
    options = argparse.ArgumentParser()
    options.add_argument("--session", type=int)
    options.add_argument("--save", action="store_true")
    args = options.parse_args()
    db = connexion()
    if db is not None:
        documents = preparer_courses(db, args.session)
        if args.save:
            enregistrer_courses(db, documents)
        else:
            print("Apercu seulement")
        db.client.close()
