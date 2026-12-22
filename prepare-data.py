"""Builds the poster's data from Natural Earth alone, unchanged but for one
reported error (see SWAPPED below):

- public/disputed.json: every area in ne_10m_admin_0_disputed_areas.
- src/lib/parties.ts: the states named most often in those areas, counted
  from Natural Earth's own fields (who it lists as sovereign, and who its
  notes say administers, claims or leases each area) plus the parties it
  leaves out (see OMITTED below)."""
import collections, csv, json, re, sys
from pathlib import Path

NE = sys.argv[1]

# Two pairs of areas share a name in Natural Earth. Its own sovereign field
# tells them apart.
TWINS = {
    ("Ilemi Triange", "South Sudan"): "Ilemi Triangle (S. Sudan)",
    ("Ilemi Triangle", "Kenya"): "Ilemi Triangle (Kenya)",
    ("W. Sahara", "Morocco"): "W. Sahara (Morocco)",
    ("W. Sahara", "Western Sahara"): "W. Sahara (W. Sahara)",
}
# Natural Earth writes some states more than one way.
ALIASES = {
    "U.K.": "United Kingdom", "U.S.A.": "United States", "U.S.A": "United States",
    "United States of America": "United States", "the United States": "United States",
    "UAE": "United Arab Emirates", "Azer.": "Azerbaijan", "Republic of Serbia": "Serbia",
    "the Philippines": "Philippines", "the Seychelles": "Seychelles",
    "New Caledonia for France": "France", "American Samoa for U.S.A.": "United States",
}

# Short names for the chart's label column.
SHORT = {"United Kingdom": "UK", "United States": "US"}

# The kind of each dispute, researched from Wikipedia, UN and ICJ documents
# and news (Dec 2026), since Natural Earth's own TYPE is mostly "Disputed".
WORDS = {"buffer": "buffer zone"}
with open(Path(__file__).with_name("kinds.csv"), encoding="utf8") as f:
    KINDS = {r["area"].strip("\ufeff"): r["kind"] for r in csv.DictReader(f)}

# Resolved since Natural Earth's 2022 snapshot.
RESOLVED = {"Hans Island", "Artsakh", "Mbane Island"}

# States that hold or claim an area but that Natural Earth doesn't name:
# its note is empty, or the state's hold or claim is newer than the data.
# The sources are in kinds.csv.
OMITTED = {
    "Belize": ["Guatemala"],
    "Ceuta": ["Morocco"],
    "Melilla": ["Morocco"],
    "Donetsk People's Republic": ["Russia"],
    "Luhansk People's Republic": ["Russia"],
    "Dragonja River": ["Slovenia"],
    "Gaza": ["Palestine"],
    "West Bank": ["Palestine"],
    "Kosovo": ["Serbia"],
    "North Borneo": ["Philippines"],
    "Scarborough Reef": ["China", "Philippines", "Taiwan"],
    "UNDOF Zone": ["Israel"],
    "Vukovar Island": ["Croatia"],
    "Šarengrad Island": ["Croatia"],
}

def kind(p):
    k = KINDS[p["BRK_NAME"].strip("\ufeff")]
    return WORDS.get(k, k)

def clean(name):
    return name.strip(chr(0xFEFF))

def rounded(c):
    if isinstance(c[0], (int, float)):
        return [round(c[0], 3), round(c[1], 3)]
    out = [rounded(x) for x in c]
    if isinstance(out[0][0], (int, float)):
        return [p for i, p in enumerate(out) if i == 0 or p != out[i - 1]]
    return out

def parties(p):
    """States Natural Earth ties to an area: its sovereign, and every state
    its note says administers, claims, leases, cedes or borders it."""
    found = {p["SOVEREIGNT"]}
    note = p.get("NOTE_BRK") or ""
    for part in re.split(r";", note):
        m = re.search(r"(?:Admin\.?|Claimed|Leased to [^;]*? by|Ceded to [^;]*? by|Leased to|Ceded to|Between)\s*(?:[Bb]y\s+)?(.+)", part.strip())
        if not m:
            continue
        for name in re.split(r",\s*(?:and\s+)?|\s+and\s+", m.group(1)):
            name = name.strip().rstrip(".")
            if name:
                found.add(name)
        for name in re.findall(r"(?:Leased|Ceded) to ([^;]+?) by", part):
            found.add(name.strip())
    return {ALIASES.get(n, ALIASES.get(n + ".", n)) for n in found}

features = json.load(open(f"{NE}/ne_10m_admin_0_disputed_areas.geojson"))["features"]
unknown = OMITTED.keys() - {clean(f["properties"]["BRK_NAME"]) for f in features}
assert not unknown, unknown

# The one correction: Natural Earth links Serranilla Bank's record to Bajo
# Nuevo's shape and the other way round, about 110 km apart. Reported in
# https://github.com/nvkelso/natural-earth-vector/issues/1022 and shown on
# the poster's footnote. Swap the shapes back.
SWAPPED = ("Serranilla Bank", "Bajo Nuevo Bank (Petrel Is.)")
pair = [f for f in features if clean(f["properties"]["BRK_NAME"]) in SWAPPED]
assert len(pair) == 2, pair
pair[0]["geometry"], pair[1]["geometry"] = pair[1]["geometry"], pair[0]["geometry"]
out, counts = [], collections.defaultdict(list)
for f in features:
    p = f["properties"]
    name = clean(p["BRK_NAME"])
    area = TWINS.get((name, p["SOVEREIGNT"]), name)
    out.append({
        "type": "Feature",
        "properties": {"area": area, "continent": p["CONTINENT"], "kind": kind(p), "resolved": p["BRK_NAME"].strip("\ufeff") in RESOLVED},
        "geometry": {"type": f["geometry"]["type"], "coordinates": rounded(f["geometry"]["coordinates"])},
    })
    for state in parties(p) | set(OMITTED.get(name, [])):
        counts[state].append(area)

json.dump({"type": "FeatureCollection", "features": out}, open("public/disputed.json", "w"), separators=(",", ":"), ensure_ascii=False)

ranked = sorted(counts.items(), key=lambda kv: (-len(kv[1]), kv[0]))
cut = len(ranked[7][1])
top = [(s, a) for s, a in ranked if len(a) >= cut]
with open("src/lib/parties.ts", "w") as ts:
    ts.write("// Generated by prepare-data.py: the states that hold or claim the most of\n")
    ts.write("// Natural Earth's disputed areas, as sovereign, administrator, claimant\n")
    ts.write("// or lessor. Do not edit by hand.\n")
    ts.write("export const PARTIES: Record<string, string[]> = {\n")
    for state, areas in top:
        ts.write(f"  {json.dumps(SHORT.get(state, state))}: {json.dumps(sorted(set(areas)), ensure_ascii=False)},\n")
    ts.write("}\n")
    ts.write("// How many areas each of the SIPRI rivals is party to.\n")
    ts.write("export const AREA_COUNTS: Record<string, number> = {\n")
    for state in ("China", "Russia", "India", "Ukraine", "Japan"):
        ts.write(f"  {json.dumps(state.upper())}: {len(set(counts[state]))},\n")
    ts.write("}\n")
print(len(out), "areas")
for s, a in ranked[:10]:
    print(f"{len(a):3} {s}")
