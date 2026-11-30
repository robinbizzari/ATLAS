# Construit les données statiques de la carte (public/data) à partir des sources officielles.
# À relancer pour actualiser : python3 outils/construire-donnees.py  (nécessite curl et mapshaper : npm i -g mapshaper)
# Sources : Natural Earth 5.x (domaine public, vue « France »), Banque mondiale (API v2, version française).
import json, os, subprocess, sys, datetime, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "outils", "_brut")
OUT = os.path.join(ROOT, "public", "data")
NE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"
TODAY = datetime.date.today().isoformat()
os.makedirs(RAW, exist_ok=True); os.makedirs(os.path.join(OUT, "pays"), exist_ok=True)

def get(url, name):
    p = os.path.join(RAW, name)
    if not os.path.exists(p):
        print("téléchargement", url); urllib.request.urlretrieve(url, p)
    return p

def load(p): return json.load(open(p, encoding="utf-8"))
def dump(obj, name): json.dump(obj, open(os.path.join(OUT, name), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
def mapshaper(src, dst, pct):
    subprocess.run(["mapshaper", src, "-simplify", pct, "keep-shapes", "-clean", "-o", "precision=0.001", "format=geojson", dst], check=True)

# ---------- 1. Pays (vue France) ----------
countries = load(get(NE + "ne_10m_admin_0_countries_fra.geojson", "countries_fra.geojson"))
WB_FIX = {"KOS": "XKX"}  # code Banque mondiale du Kosovo
feats = []
for f in countries["features"]:
    p = f["properties"]
    iso = WB_FIX.get(p["ADM0_A3"]) or (p["ISO_A3_EH"] if p["ISO_A3_EH"] != "-99" else p["ADM0_A3"])
    feats.append({"type": "Feature", "geometry": f["geometry"], "properties": {
        "iso": iso, "iso2": (p["ISO_A2_EH"] if p["ISO_A2_EH"] != "-99" else "").lower(), "nom": p["NAME_FR"], "continent": p["CONTINENT"], "type": p["TYPE"],
        "souv": p["SOV_A3"], "lx": round(p["LABEL_X"], 2), "ly": round(p["LABEL_Y"], 2), "rang": p["LABELRANK"]}})
tmp = os.path.join(RAW, "pays_tmp.geojson")
json.dump({"type": "FeatureCollection", "features": feats}, open(tmp, "w", encoding="utf-8"), ensure_ascii=False)
mapshaper(tmp, os.path.join(OUT, "pays.geojson"), "14%")

# ---------- 2. Zones contestées ----------
import re
PAYS_FR = {"Gabon": "le Gabon", "U.K.": "le Royaume-Uni", "Eritrea": "l'Érythrée", "Israel": "Israël", "American Samoa for U.S.A.": "les Samoa américaines (États-Unis)",
  "Belize": "le Belize", "Bhutan": "le Bhoutan", "Brazil": "le Brésil", "China": "la Chine", "Denmark": "le Danemark", "Egypt": "l'Égypte", "France": "la France",
  "Guyana": "le Guyana", "India": "l'Inde", "Iran": "l'Iran", "Japan": "le Japon", "Kenya": "le Kenya", "Morocco": "le Maroc", "New Caledonia for France": "la Nouvelle-Calédonie (France)",
  "Pakistan": "le Pakistan", "Russia": "la Russie", "South Korea": "la Corée du Sud", "Spain": "l'Espagne", "Sudan": "le Soudan", "U.S.A.": "les États-Unis", "U.S.A": "les États-Unis",
  "Venezuela": "le Venezuela", "Argentina": "l'Argentine", "Azer.": "l'Azerbaïdjan", "Uruguay": "l'Uruguay", "Canada": "le Canada", "Chile": "le Chili", "Taiwan": "Taïwan",
  "Malaysia": "la Malaisie", "the Philippines": "les Philippines", "Brunei": "Brunei", "Colombia": "la Colombie", "Honduras": "le Honduras", "Nicaragua": "le Nicaragua",
  "the United States": "les États-Unis", "Jamaica": "la Jamaïque", "Comoros": "les Comores", "Cuba": "Cuba", "Cyprus": "Chypre", "Djibouti": "Djibouti",
  "Equatorial Guinea": "la Guinée équatoriale", "Georgia": "la Géorgie", "Haiti": "Haïti", "Guatemala": "le Guatemala", "Ireland": "l'Irlande", "Iceland": "l'Islande",
  "Lebanon": "le Liban", "Madagascar": "Madagascar", "Marshall Islands": "les Îles Marshall", "Mauritius": "Maurice", "Seychelles": "les Seychelles", "the Seychelles": "les Seychelles",
  "Moldova": "la Moldavie", "Nepal": "le Népal", "Palestine": "la Palestine", "Portugal": "le Portugal", "Saudi Arabia": "l'Arabie saoudite", "Somalia": "la Somalie",
  "South Sudan": "le Soudan du Sud", "Suriname": "le Suriname", "Syria": "la Syrie", "Tokelau": "les Tokelau", "UAE": "les Émirats arabes unis", "Ukraine": "l'Ukraine",
  "Vanuatu": "le Vanuatu", "Vietnam": "le Vietnam", "Western Sahara": "la République arabe sahraouie démocratique (Front Polisario)", "multiple": "plusieurs États", "Kazakhstan": "le Kazakhstan"}
def liste(txt):
    parts = [x.strip() for x in re.split(r",\s*(?:and\s+)?|\s+and\s+", txt) if x.strip()]
    fr = [PAYS_FR.get(x, x) for x in parts]
    return fr[0] if len(fr) == 1 else ", ".join(fr[:-1]) + " et " + fr[-1]
def note_fr(n):
    out = []
    for part in [x.strip() for x in (n or "").split(";") if x.strip()]:
        m = re.match(r"Admin\.? [Bb]y (.+)", part)
        if m: out.append("Administré par " + liste(m.group(1))); continue
        m = re.match(r"Claimed by (.+)", part)
        if m: out.append("revendiqué par " + liste(m.group(1))); continue
        m = re.match(r"Leased to (.+) by (.+)", part)
        if m: out.append("loué à " + liste(m.group(1)) + " par " + liste(m.group(2))); continue
        m = re.match(r"Ceded to (.+) by (.+)", part)
        if m: out.append("cédé à " + liste(m.group(1)) + " par " + liste(m.group(2))); continue
        m = re.match(r"Between (.+)", part)
        if m: out.append("entre " + liste(m.group(1)) + ", revendiqué par aucun des deux"); continue
        out.append({"Self admin.": "Autoadministré (indépendance non reconnue par la France)", "under survey": "frontière en cours de délimitation",
                    "UN Patrolled Zone in Syria": "Zone tampon surveillée par l'ONU (FNUOD) en Syrie"}.get(part,
                    "Zone démilitarisée ou ligne de séparation instaurée en 1953 entre les deux Corées" if "1953" in part else part))
    s = " ; ".join(out)
    return (s[:1].upper() + s[1:] + ".") if s else ""

disp = load(get(NE + "ne_10m_admin_0_disputed_areas.geojson", "disputed.geojson"))
adm1 = load(get(NE + "ne_10m_admin_1_states_provinces.geojson", "adm1.geojson"))
DROP = {"Israel", "Luhansk People's Republic", "Donetsk People's Republic", "Crimea"}  # remplacés ci-dessous par les oblasts entiers (statut, pas contrôle)
LABEL_FIX = {"Spratly Is.": "îles Spratleys", "UNDOF Zone": "Zone de la FNUOD (Golan)"}
NOTE_FIX = {  # zones sans note dans Natural Earth
    "Ceuta": "Administré par l'Espagne ; revendiqué par le Maroc.",
    "Melilla": "Administré par l'Espagne ; revendiqué par le Maroc.",
    "Belize": "État souverain membre de l'ONU ; le Guatemala revendique une partie de son territoire (différend porté devant la Cour internationale de justice).",
    "Kosovo": "Indépendance proclamée en 2008, reconnue par la France ; non membre de l'ONU ; la Serbie ne la reconnaît pas.",
    "Gaza": "Territoire palestinien ; la France a reconnu l'État de Palestine en 2025 ; la Palestine est État observateur non membre à l'ONU.",
    "West Bank": "Territoire palestinien, occupé par Israël depuis 1967 selon l'ONU ; la France a reconnu l'État de Palestine en 2025.",
    "North Borneo": "Administré par la Malaisie (État de Sabah) ; revendiqué par les Philippines.",
    "Dragonja River": "Tracé frontalier contesté entre la Croatie et la Slovénie.",
    "Ilemi Triange": "Administré par le Kenya ; revendiqué par le Soudan du Sud.",
    "Vukovar Island": "Île du Danube dont le tracé frontalier est contesté entre la Croatie et la Serbie.",
    "Šarengrad Island": "Île du Danube dont le tracé frontalier est contesté entre la Croatie et la Serbie.",
}
zones = []
for f in disp["features"]:
    p = f["properties"]
    if p["BRK_NAME"].strip("﻿") in DROP: continue
    zones.append({"type": "Feature", "geometry": f["geometry"], "properties": {
        "id": p["BRK_A3"] + "-" + str(p["NE_ID"]), "nom": LABEL_FIX.get(p["BRK_NAME"], p["NAME_FR"]),
        "note": note_fr(p["NOTE_BRK"]) or NOTE_FIX.get(p["BRK_NAME"].strip("\ufeff"), "Statut contesté (voir la source)."), "groupe": p["BRK_NAME"].strip("﻿")}})
# Ukraine : on hachure les régions dont la Russie a proclamé l'annexion (statut juridique), jamais une ligne de contrôle.
ANNEX = {"UA-43": "Crimée", "UA-40": "Sébastopol", "UA-14": "Oblast de Donetsk", "UA-09": "Oblast de Louhansk",
         "UA-23": "Oblast de Zaporijjia", "UA-65": "Oblast de Kherson"}
for f in adm1["features"]:
    code = f["properties"].get("iso_3166_2")
    if code in ANNEX:
        zones.append({"type": "Feature", "geometry": f["geometry"], "properties": {
            "id": code, "nom": ANNEX[code], "groupe": "ukraine-annexions",
            "note": "Territoire ukrainien dont la Russie a proclamé l'annexion (2014 pour la Crimée, 2022 pour les autres) ; annexion non reconnue par la France ni par l'Assemblée générale des Nations unies."}})
tmp = os.path.join(RAW, "zones_tmp.geojson")
json.dump({"type": "FeatureCollection", "features": zones}, open(tmp, "w", encoding="utf-8"), ensure_ascii=False)
mapshaper(tmp, os.path.join(OUT, "zones.geojson"), "15%")

# ---------- 3. Lieux pour la recherche ----------
places = load(get(NE + "ne_10m_populated_places.geojson", "places.geojson"))
marine = load(get(NE + "ne_10m_geography_marine_polys.geojson", "marine.geojson"))
lieux = []
for f in places["features"]:
    p = f["properties"]
    if p["POP_MAX"] >= 50000 or p["ADM0CAP"]:
        lieux.append([p["NAME_FR"] or p["NAME"], "capitale" if p["ADM0CAP"] else "ville", round(p["LONGITUDE"], 3), round(p["LATITUDE"], 3), p["ADM0_A3"], p["POP_MAX"]])
KIND = {"ocean": "océan", "sea": "mer", "bay": "golfe", "gulf": "golfe", "strait": "détroit", "channel": "détroit", "sound": "détroit", "lagoon": "lagune", "fjord": "fjord", "reef": "récif", "inlet": "golfe"}
for f in marine["features"]:
    p = f["properties"]
    if not p.get("name_fr") or p.get("featurecla") not in KIND: continue
    lieux.append([p["name_fr"], KIND[p["featurecla"]], round(p["label_x"] if p.get("label_x") else 0, 3), round(p["label_y"] if p.get("label_y") else 0, 3), "", 0])
lieux = [l for l in lieux if l[2] or l[3]]
dump(lieux, "lieux.json")
CONT = {"Asia": "Asie", "Africa": "Afrique", "Europe": "Europe", "North America": "Amérique du Nord", "South America": "Amérique du Sud",
        "Oceania": "Océanie", "Antarctica": "Antarctique", "Seven seas (open ocean)": "Océans et îles isolées"}
caps = {}
for f in places["features"]:
    p = f["properties"]
    if p["ADM0CAP"] and p["ADM0_A3"] not in caps: caps[p["ADM0_A3"]] = p["NAME_FR"] or p["NAME"]
SOUV = {"AU1": "l'Australie", "CH1": "la Chine", "DN1": "le Danemark", "FI1": "la Finlande", "FR1": "la France", "GB1": "le Royaume-Uni",
        "NL1": "les Pays-Bas", "NZ1": "la Nouvelle-Zélande", "US1": "les États-Unis"}  # Palestine (IS1 dans Natural Earth) volontairement exclue
index = {}
for f in countries["features"]:
    p = f["properties"]
    iso = WB_FIX.get(p["ADM0_A3"]) or (p["ISO_A3_EH"] if p["ISO_A3_EH"] != "-99" else p["ADM0_A3"])
    if iso in index and p["TYPE"] in ("Dependency", "Lease", "Indeterminate"): continue  # ex. Clipperton porte aussi le code FRA
    index[iso] = {"nom": p["NAME_FR"], "iso2": (p["ISO_A2_EH"] if p["ISO_A2_EH"] != "-99" else "").lower(), "continent": CONT.get(p["CONTINENT"], p["CONTINENT"]),
                  "capitale": caps.get(p["ADM0_A3"], ""), "lx": round(p["LABEL_X"], 2), "ly": round(p["LABEL_Y"], 2), "type": p["TYPE"], "souverain": SOUV.get(p["SOV_A3"], "") if p["SOVEREIGNT"] != p["ADMIN"] else ""}
dump(index, "index-pays.json")

# ---------- 4. Indicateurs Banque mondiale ----------
IND = {
    "pop":   ("SP.POP.TOTL", "Population", "habitants", "Banque mondiale, d'après la Division de la population de l'ONU"),
    "dens":  ("EN.POP.DNST", "Densité de population", "hab./km²", "Banque mondiale, d'après l'ONU et la FAO"),
    "pibh":  ("NY.GDP.PCAP.CD", "PIB par habitant", "$ US courants", "Banque mondiale et OCDE (comptes nationaux)"),
    "pib":   ("NY.GDP.MKTP.CD", "PIB", "$ US courants", "Banque mondiale et OCDE (comptes nationaux)"),
    "croiss":("NY.GDP.MKTP.KD.ZG", "Croissance du PIB", "% par an", "Banque mondiale et OCDE (comptes nationaux)"),
    "esp":   ("SP.DYN.LE00.IN", "Espérance de vie à la naissance", "années", "Banque mondiale, d'après la Division de la population de l'ONU"),
    "urb":   ("SP.URB.TOTL.IN.ZS", "Population urbaine", "% de la population", "Banque mondiale, d'après l'ONU (Perspectives de l'urbanisation)"),
    "surf":  ("AG.SRF.TOTL.K2", "Superficie", "km²", "Banque mondiale, d'après la FAO"),
    "ener":  ("EG.USE.PCAP.KG.OE", "Consommation d'énergie primaire par habitant", "kg d'équivalent pétrole", "Banque mondiale, d'après l'Agence internationale de l'énergie (AIE)"),
}
meta, series = {}, {}
for k, (code, nom, unite, org) in IND.items():
    d = json.load(urllib.request.urlopen(f"https://api.worldbank.org/v2/fr/country/all/indicator/{code}?format=json&per_page=20000&date=1960:2030"))[1]
    info = json.load(urllib.request.urlopen(f"https://api.worldbank.org/v2/fr/indicator/{code}?format=json"))[1][0]
    meta[k] = {"code": code, "nom": nom, "unite": unite, "definition": info.get("sourceNote", ""),
               "organisme": org,
               "url": f"https://donnees.banquemondiale.org/indicateur/{code}", "recupere_le": TODAY}
    for r in d:
        iso = r["countryiso3code"]
        if r["value"] is None or not iso: continue
        series.setdefault(iso, {}).setdefault(k, []).append([int(r["date"]), round(r["value"], 3)])
known = {f["properties"]["iso"] for f in feats}
couches = {k: {} for k in ("pop", "dens", "pibh", "ener")}
for iso, s in series.items():
    if iso not in known: continue  # agrégats régionaux exclus
    for k in s: s[k].sort()
    json.dump(s, open(os.path.join(OUT, "pays", iso + ".json"), "w"), separators=(",", ":"))
    for k in couches:
        if k in s: couches[k][iso] = s[k][-1]  # [année, valeur] : la dernière valeur connue, avec son année
dump({"meta": meta, "valeurs": couches, "recupere_le": TODAY}, "couches.json")
dump(meta, "indicateurs.json")
print("OK :", len(feats), "pays,", len(zones), "zones,", len(lieux), "lieux,", len(series), "séries")
