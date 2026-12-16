import hashlib
import re
import unicodedata
from datetime import datetime


def clean(dicti):
    # retire les champs vides
    dictionaire_clean = {}
    for key, val in dicti.items():
        if val is not None:
            dictionaire_clean[key] = val 
    return dictionaire_clean

def to_date(s):
    # "2025-07-04T11:30:00.123000+00:00" -> datetime
    return datetime.fromisoformat(s.replace("Z", "+00:00")) if s else None


def uniformiser(text):
    text = unicodedata.normalize("NFD", text)
    letters = ""
    for caractere in text:
        if unicodedata.category(caractere) != "Mn":   # "Mn" = accent mark
            letters += caractere
    text = letters.lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def make_driver_key(d):
    if d.get("first_name") and d.get("last_name"):
        return uniformiser(f"{d['first_name']} {d['last_name']}")
    return uniformiser(d.get("full_name") or "")


def short_hash(text):
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]

def cleanup_circuit(circuit):
    return clean({
        "circuitKey": circuit["circuit_key"],
        "shortName": circuit.get("circuit_short_name"),
        "location": circuit.get("location"),
        "countryName": circuit.get("country_name"),
        "circuitType": circuit.get("circuit_type"),
        "pictureUrl": circuit.get("circuit_image"),
    })


def cleanup_grandprix(meeting):
    return clean({
        "meetingKey": meeting["meeting_key"],
        "year": meeting["year"],
        "name": meeting.get("meeting_name"),
        "officialName": meeting.get("meeting_official_name"),
        "circuitKey": meeting["circuit_key"],
        "dateStart": to_date(meeting.get("date_start")),
        "dateEnd": to_date(meeting.get("date_end")),
        "isCanceled": bool(meeting.get("is_cancelled", False)),
    })


def cleanup_session(session):
    name = session["session_name"]
    # OpenF1 a les sprint session_type as "Race" : le nom est better pour les différencier dans les cas de sprint
    session_type = name if name in ("Sprint", "Sprint Qualifying") else session["session_type"]
    return clean({
        "sessionKey": session["session_key"],
        "meetingKey": session["meeting_key"],
        "circuitKey": session["circuit_key"],
        "year": session["year"],
        "name": name,
        "sessionType": session_type,
        "startDateTime": to_date(session.get("date_start")),
        "endDateTime": to_date(session.get("date_end")),
        "isCanceled": bool(session.get("is_cancelled", False)),
    })

def weather_summary(rows):
    air = []
    for r in rows:
        if r.get("air_temperature") is not None:
            air.append(r["air_temperature"])
    track = []
    for r in rows:
        if r.get("track_temperature") is not None:
            track.append(r["track_temperature"])
    rain = []
    for r in rows:
        if r.get("rainfall") is not None:
            rain.append(bool(r["rainfall"]))
    conditions = None
    if rain:
        conditions = "Dry" if not any(rain) else "Wet" if all(rain) else "Mixed"
    return clean({
        "airTempAvg": round(sum(air) / len(air), 1) if air else None,
        "trackTempAvg": round(sum(track) / len(track), 1) if track else None,
        "conditions": conditions,
    })

def cleanup_driver(driver):
    return clean({
        "driverKey": make_driver_key(driver),
        "fullName": driver.get("full_name"),
        "firstName": driver.get("first_name"),
        "lastName": driver.get("last_name"),
        "acronym": driver.get("name_acronym"),
        "pictureUrl": driver.get("headshot_url"),
    })


def cleanup_season(driver, year):
    return clean({
        "year": year,
        "teamName": driver.get("team_name"),
        "teamColour": driver.get("team_colour"),
        "number": driver["driver_number"],
    })


def find_stint(stints, driver_number, lap_number):
    for s in stints:
        if s["driver_number"] != driver_number or s.get("lap_start") is None:
            continue #skip les stints pas valides
        if s.get("lap_end") is not None:
            end = s["lap_end"]
        else:
            end = 1000000 #si un pneu est utilisé jusqu'a la fin, il a pas de lap_end, so pour le if d'en bas on met 1 million
            #comme ça il est tjrs on plus grand que le lap number
        if s["lap_start"] <= lap_number and lap_number <= end:
            return s
    return None


def cleanup_laps(rows, driver_map, stints, pit_laps, circuit_key):
    docs = []
    for r in rows:
        driver_number = r["driver_number"]
        driver_key = driver_map.get(driver_number) #driver_map = {driver number : driver normalisé}
        if not driver_key:
            continue
        number = r["lap_number"]
        stint = find_stint(stints, driver_number, number)
        sectors = []
        for i in range(3):
            sectors.append(r.get(f"duration_sector_{i+1}"))
        is_out = bool(r.get("is_pit_out_lap"))
        docs.append(clean({
            "sessionKey": r["session_key"],
            "driverKey": driver_key,
            "circuitKey": circuit_key,
            "lapNumber": number,
            "dateStart": to_date(r.get("date_start")),  # peut manquer au tour 1
            "lapTime": r.get("lap_duration"),
            "sectors": sectors if is_secteur_good(sectors) else None,
            "stSpeed": r.get("st_speed"),
            "intermediateSpeed1": r.get("i1_speed"),
            "intermediateSpeed2": r.get("i2_speed"),
            "isPitOutLap": is_out,
            "isCleanLap": r.get("lap_duration") is not None and number > 1 and not is_out and (driver_number, number) not in pit_laps,
            "tyreCompound": stint.get("compound") if stint else None,
            "tyreAge": (stint.get("tyre_age_at_start") or 0) + (number - stint["lap_start"]) if stint else None,
        }))
    return docs

def is_secteur_good(sectors):
    all_present = True
    for x in sectors:
        if x is None:
            all_present = False
    return all_present

def cleanup_results(session_result, grid, driver_map, team_map, best_laps, meeting_key):
    #grid est la starting grid
    grid_pos = {}
    for g in grid:
        grid_pos[g["driver_number"]] = g.get("position")
    docs = []
    for r in session_result:
        driver_number = r["driver_number"]
        driver_key = driver_map.get(driver_number)
        if not driver_key:
            continue
        duration = r.get("duration")
        gap = r.get("gap_to_leader")
        doc = {
            "sessionKey": r["session_key"],
            "meetingKey": meeting_key,
            "driverKey": driver_key,
            "teamName": team_map.get(driver_number),
            "position": r.get("position"),
            "startPosition": grid_pos.get(driver_number),
            "dnf": bool(r.get("dnf")),
            "dns": bool(r.get("dns")),
            "dsq": bool(r.get("dsq")),
            "numberOfLaps": r.get("number_of_laps"),
            "fastestLapTime": best_laps.get(driver_number),
        }
        if isinstance(duration, list):  # qualifications : [Q1, Q2, Q3]
            doc["qualifyingTimes"] = duration
            times = [t for t in duration if t is not None]
            doc["durationSeconds"] = min(times) if times else None
        else:
            doc["durationSeconds"] = duration
        if isinstance(gap, (int, float)):
            doc["gapToLeader"] = gap
        elif isinstance(gap, str):  # "+1 LAP", "+2 LAPS"
            m = re.search(r"\d+", gap)
            doc["lapsBehind"] = int(m.group()) if m else None
        docs.append(clean(doc))
    return docs


def cleanup_weather(rows):
    return [clean({
        "sessionKey": r["session_key"],
        "meetingKey": r.get("meeting_key"),
        "date": to_date(r["date"]),
        "airTemperature": r.get("air_temperature"),
        "humidity": r.get("humidity"),
        "pressure": r.get("pressure"),
        "rainfall": bool(r["rainfall"]) if r.get("rainfall") is not None else None,
        "trackTemperature": r.get("track_temperature"),
        "windDirection": r.get("wind_direction"),
        "windSpeed": r.get("wind_speed"),
    }) for r in rows]


def cleanup_positions(rows, driver_map):
    docs = []
    for r in rows:
        if r["driver_number"] in driver_map:
            doc = clean({
                "sessionKey": r["session_key"],
                "meetingKey": r.get("meeting_key"),
                "driverKey": driver_map[r["driver_number"]],
                "date": to_date(r["date"]),
                "position": r.get("position"),
            })
            docs.append(doc)
    return docs


def cleanup_events(pits, race_control, driver_map):
    docs = []
    for r in pits:
        driver_key = driver_map.get(r["driver_number"])
        if not driver_key:
            continue
        docs.append(clean({
            "eventKey": f"{r['session_key']}-pit-{driver_key}-{r['date']}",
            "sessionKey": r["session_key"],
            "type": "Pit",
            "date": to_date(r["date"]),
            "driverKey": driver_key,
            "lapNumber": r.get("lap_number"),
            "laneDuration": r.get("lane_duration", r.get("pit_duration")),
            "stopDuration": r.get("stop_duration"),
        }))
    for r in race_control:
        if r.get("category") not in ("Flag", "SafetyCar"):
            continue
        message = r.get("message") or ""
        docs.append(clean({
            "eventKey": f"{r['session_key']}-rc-{r['date']}-{short_hash(message)}",
            "sessionKey": r["session_key"],
            "type": "RaceControl",
            "date": to_date(r["date"]),
            "driverKey": driver_map.get(r.get("driver_number")),
            "lapNumber": r.get("lap_number"),
            "category": r.get("category"),
            "flag": r.get("flag"),
            "message": message or None,
        }))
    return docs