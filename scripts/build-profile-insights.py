#!/usr/bin/env python3
"""
Build data/published/profile-insights-2026.json:
Per-university structured insights keyed by university UUID:
  - qs2027: QS World University Rankings 2027 full 9-pillar scores + ranks + YoY rank
  - the2026: THE World University Rankings 2026 full 5-pillar scores + ranks
  - subject_ranks: 14 academic field global rankings (OpenAlex 2022-2026 top-10% cited high-impact works)
  - research_stats: OpenAlex works_count, cited_by_count, h_index, mean_citedness_2yr
"""
import json, os, re, sys, time, urllib.request, zipfile, xml.etree.ElementTree as ET
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data/published/profile-insights-2026.json")
UA = "CollegeStat/1.0 (https://collegestat.xyz; mailto:support@collegestat.xyz)"

def norm(s):
    if not s:
        return ""
    s = re.sub(r"\([^)]*\)", " ", s.lower())
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return s

def num(v):
    if v is None:
        return None
    s = str(v).strip()
    if not s or s in ("-", "n/a", "N/A", ""):
        return None
    try:
        return round(float(s), 1)
    except ValueError:
        return None

def read_xlsx_rows(path):
    with zipfile.ZipFile(path) as z:
        ss = []
        if "xl/sharedStrings.xml" in z.namelist():
            root = ET.fromstring(z.read("xl/sharedStrings.xml"))
            ns = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
            for si in root.findall("s:si", ns):
                ss.append("".join(t.text or "" for t in si.findall(".//s:t", ns)))
        sheet = sorted(n for n in z.namelist() if n.startswith("xl/worksheets/sheet"))[0]
        root = ET.fromstring(z.read(sheet))
        ns = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
        out = []
        for row in root.findall(".//s:row", ns):
            vals = []
            prev_col = 0
            for c in row.findall("s:c", ns):
                ref = c.attrib.get("r", "")
                m = re.match(r"([A-Z]+)", ref)
                col_idx = 0
                if m:
                    for ch in m.group(1):
                        col_idx = col_idx * 26 + (ord(ch) - 64)
                    while len(vals) < col_idx - 1:
                        vals.append("")
                t = c.attrib.get("t")
                v = c.find("s:v", ns)
                if v is None:
                    vals.append("")
                elif t == "s":
                    vals.append(ss[int(v.text)])
                else:
                    vals.append(v.text or "")
            out.append(vals)
        return out

# 1. Load our university catalogue & OpenAlex mapping
print("Loading catalogue...")
cat_list = json.load(open(os.path.join(ROOT, "data/generated/catalogue/list.json")))
by_name = {}
by_alias = {}
oa_to_uid = {}
uid_to_oa = {}
uid_info = {}

for u in cat_list:
    uid = u["id"]
    uid_info[uid] = u
    k = norm(u.get("name"))
    if k and k not in by_name:
        by_name[k] = uid
    for a in (u.get("aliases") or []):
        ak = norm(a)
        if ak and ak not in by_alias:
            by_alias[ak] = uid

# Also load exact provider-name → university_id mappings from ranking-all.json!
ranking_all = json.load(open(os.path.join(ROOT, "data/published/ranking-all.json")))
prov_name_to_uid = {}
for r in ranking_all:
    uid = r.get("university_id")
    nm = r.get("name")
    prov = r.get("provider")
    if uid and nm:
        prov_name_to_uid[(prov, nm.strip().lower())] = uid
        prov_name_to_uid[(prov, norm(nm))] = uid

# Load OpenAlex mapping from openalex-current.json
oa_cur = json.load(open(os.path.join(ROOT, "data/published/openalex-current.json")))
for uid, rec in oa_cur.items():
    oaid = rec.get("openalex_id")
    if oaid:
        short = oaid.rstrip("/").split("/")[-1]
        oa_to_uid[oaid] = uid
        oa_to_uid[short] = uid
        uid_to_oa[uid] = short

def match_uid(provider, name):
    if not name:
        return None
    low = name.strip().lower()
    if (provider, low) in prov_name_to_uid:
        return prov_name_to_uid[(provider, low)]
    nk = norm(name)
    if (provider, nk) in prov_name_to_uid:
        return prov_name_to_uid[(provider, nk)]
    if nk in by_name:
        return by_name[nk]
    if nk in by_alias:
        return by_alias[nk]
    return None

records = defaultdict(dict)

# 2. Extract QS 2027 full 9-pillar indicators
print("Parsing QS 2027...")
qs_rows = read_xlsx_rows(os.path.join(ROOT, "data/raw/rankings/qs-2027.xlsx"))
QS_PILLARS = [
    ("ar", "Academic Reputation", 10, 11),
    ("er", "Employer Reputation", 12, 13),
    ("fsr", "Faculty–Student Ratio", 14, 15),
    ("cpf", "Citations per Faculty", 16, 17),
    ("ifr", "International Faculty", 18, 19),
    ("isr", "International Students", 20, 21),
    ("irn", "Int'l Research Network", 22, 23),
    ("eo", "Employment Outcomes", 24, 25),
    ("sus", "Sustainability", 26, 27),
]
SIZE_MAP = {"S": "Small", "M": "Medium", "L": "Large", "XL": "Extra Large"}
FOCUS_MAP = {"FC": "Full Comprehensive", "CO": "Comprehensive", "FO": "Focused", "SP": "Specialist"}
RES_MAP = {"VH": "Very High", "HI": "High", "MD": "Medium", "LO": "Low"}

qs_matched = 0
for row in qs_rows[3:]:
    if len(row) < 10:
        continue
    name = row[3].strip()
    uid = match_uid("qs", name)
    if not uid:
        continue
    pillars = []
    for key, label, sc_i, rk_i in QS_PILLARS:
        sc = num(row[sc_i]) if sc_i < len(row) else None
        rk = row[rk_i].strip() if rk_i < len(row) and row[rk_i] else None
        if sc is not None:
            pillars.append({"key": key, "label": label, "score": sc, **({"rank": rk} if rk else {})})
    if not pillars:
        continue
    records[uid]["qs2027"] = {
        "rank": row[1].strip() if len(row) > 1 else None,
        "prev_rank": row[2].strip() if len(row) > 2 and row[2].strip() else None,
        "overall": num(row[28]) if len(row) > 28 else None,
        "size": SIZE_MAP.get(row[6].strip(), row[6].strip()) if len(row) > 6 and row[6].strip() else None,
        "focus": FOCUS_MAP.get(row[7].strip(), row[7].strip()) if len(row) > 7 and row[7].strip() else None,
        "research": RES_MAP.get(row[8].strip(), row[8].strip()) if len(row) > 8 and row[8].strip() else None,
        "pillars": pillars,
        "source_url": "https://www.topuniversities.com/world-university-rankings",
    }
    qs_matched += 1
print(f"  QS 2027 matched: {qs_matched}")

# 3. Extract THE 2026 full 5-pillar indicators
print("Parsing THE 2026...")
the_raw = json.load(open(os.path.join(ROOT, "data/raw/rankings/the-2026.json")))
the_rows = the_raw.get("data", the_raw) if isinstance(the_raw, dict) else the_raw
THE_PILLARS = [
    ("teaching", "Teaching", "scores_teaching", "scores_teaching_rank"),
    ("research", "Research Environment", "scores_research", "scores_research_rank"),
    ("citations", "Research Quality", "scores_citations", "scores_citations_rank"),
    ("industry", "Industry Income", "scores_industry_income", "scores_industry_income_rank"),
    ("intl", "International Outlook", "scores_international_outlook", "scores_international_outlook_rank"),
]
the_matched = 0
for r in the_rows:
    uid = match_uid("the", r.get("name"))
    if not uid:
        continue
    pillars = []
    for key, label, sc_k, rk_k in THE_PILLARS:
        sc = num(r.get(sc_k))
        rk = str(r.get(rk_k)).strip() if r.get(rk_k) not in (None, "", "n/a") else None
        if sc is not None:
            pillars.append({"key": key, "label": label, "score": sc, **({"rank": rk} if rk else {})})
    if not pillars:
        continue
    u_url = r.get("url")
    src = ("https://www.timeshighereducation.com" + u_url) if isinstance(u_url, str) and u_url.startswith("/") else "https://www.timeshighereducation.com/world-university-rankings/2026/world-ranking"
    records[uid]["the2026"] = {
        "rank": str(r.get("rank")).strip() if r.get("rank") else None,
        "overall": num(r.get("scores_overall")),
        "pillars": pillars,
        "source_url": src,
    }
    the_matched += 1
print(f"  THE 2026 matched: {the_matched}")

# 4. Fetch 14 Official Academic Subject Rankings (OpenAlex 2022-2026 Top-10% Cited High-Impact Works)
SUBJECTS = [
    ("fields/17", "Computer Science"),
    ("fields/22", "Engineering"),
    ("fields/27", "Medicine"),
    ("fields/14", "Business & Management"),
    ("fields/20", "Economics & Finance"),
    ("fields/26", "Mathematics"),
    ("fields/31", "Physics & Astronomy"),
    ("fields/13", "Biochemistry & Biology"),
    ("fields/16", "Chemistry"),
    ("fields/25", "Materials Science"),
    ("fields/33", "Social Sciences"),
    ("fields/32", "Psychology"),
    ("fields/23", "Environmental Science"),
    ("fields/12", "Arts & Humanities"),
]

print("Fetching 14 OpenAlex 2022-2026 high-impact subject rankings...")
subj_counts = 0
for fid, fname in SUBJECTS:
    url = (
        f"https://api.openalex.org/works?"
        f"filter=primary_topic.field.id:{fid},publication_year:2022-2026,"
        f"citation_normalized_percentile.is_in_top_10_percent:true"
        f"&group_by=authorships.institutions.id&per-page=200"
    )
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read())
        rank = 0
        for g in data.get("group_by") or []:
            key = g.get("key") or ""
            short = key.rstrip("/").split("/")[-1]
            uid = oa_to_uid.get(key) or oa_to_uid.get(short) or match_uid("openalex", g.get("key_display_name"))
            if not uid:
                continue
            rank += 1
            if rank > 150:
                break
            sr = records[uid].setdefault("subject_ranks", [])
            sr.append({
                "field": fname,
                "rank": rank,
                "top_papers": g.get("count", 0),
                "year": "2022–26",
                "source_url": f"https://openalex.org/{short}" if short.startswith("I") else "https://openalex.org/",
            })
            subj_counts += 1
        print(f"  {fname}: ranked {rank} universities")
    except Exception as e:
        print(f"  WARN {fname} failed: {e}", file=sys.stderr)
    time.sleep(0.15)

# Sort each university's subject_ranks by best rank first
for uid, rec in records.items():
    if "subject_ranks" in rec:
        rec["subject_ranks"].sort(key=lambda x: x["rank"])

# 5. Populate OpenAlex research_stats (works_count + cited_by_count from local openalex-current, plus live h_index for top 500 ranked unis)
for uid, rec in oa_cur.items():
    wc = rec.get("works_count")
    cc = rec.get("cited_by_count")
    if wc or cc:
        records[uid]["research_stats"] = {
            "works": wc,
            "citations": cc,
            "source_url": rec.get("source_url") or rec.get("openalex_id"),
        }

# Enrich top 500 universities that have QS/THE/subject ranks with live OpenAlex h_index + 2yr_mean_citedness (10 batch calls = ~3s)
priority_uids = [
    uid for uid in records
    if ("qs2027" in records[uid] or "subject_ranks" in records[uid]) and uid in uid_to_oa
]
# Sort by QS rank if available
def sort_key(uid):
    r = records[uid].get("qs2027", {}).get("rank") or "9999"
    m = re.match(r"(\d+)", str(r))
    return int(m.group(1)) if m else 9999

priority_uids.sort(key=sort_key)
top_batch_uids = priority_uids[:500]
print(f"Enriching {len(top_batch_uids)} top universities with live OpenAlex h-index & impact...")
h_enriched = 0
for i in range(0, len(top_batch_uids), 50):
    chunk = top_batch_uids[i:i+50]
    ids_param = "|".join(uid_to_oa[u] for u in chunk)
    url = f"https://api.openalex.org/institutions?filter=ids.openalex:{ids_param}&per-page=50&select=id,works_count,cited_by_count,summary_stats"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read())
        for inst in data.get("results") or []:
            short = (inst.get("id") or "").rstrip("/").split("/")[-1]
            uid = oa_to_uid.get(short)
            if not uid:
                continue
            ss = inst.get("summary_stats") or {}
            records[uid]["research_stats"] = {
                "works": inst.get("works_count"),
                "citations": inst.get("cited_by_count"),
                "h_index": ss.get("h_index"),
                "impact_2yr": round(float(ss["2yr_mean_citedness"]), 2) if ss.get("2yr_mean_citedness") is not None else None,
                "source_url": inst.get("id"),
            }
            h_enriched += 1
    except Exception as e:
        print(f"  WARN batch {i} failed: {e}", file=sys.stderr)
    time.sleep(0.15)
print(f"  Enriched h-index for {h_enriched} universities")

payload = {
    "generated_at": time.strftime("%Y-%m-%d"),
    "records": dict(records),
}
with open(OUT, "w") as f:
    json.dump(payload, f, separators=(",", ":"))
print(f"Wrote {len(records)} university insight records ({os.path.getsize(OUT)/1e6:.2f} MB) -> {OUT}")
# Show MIT sample
mit_id = "22222222-2222-4222-8222-222222222222"
if mit_id in records:
    print("MIT sample:", json.dumps(records[mit_id])[:500])
