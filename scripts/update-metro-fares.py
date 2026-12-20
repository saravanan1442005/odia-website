"""
CMRL Fare Table Automation Script
---------------------------------
Fetches the latest CMRL Metro Fare Table PDFs from:
https://chennaimetrorail.org/cmrl-fare-table/

Extracts:
1. Standard / Normal Single Journey Fares (Fare-Table.pdf)
2. 20% Discounted Fares for QR & Smart Card (20-discounted-Fare.pdf)

Parses all active lines including Blue Line, Green Line, and newly opened Yellow Line (Corridor 4),
and automatically updates src/data/chennai-metro-fares-data.ts.

Usage:
    python scripts/update-metro-fares.py [--force] [--dry-run]
"""

import sys
import os
import re
import json
import urllib.request
import urllib.parse
from datetime import datetime
from pathlib import Path

# Force utf-8 for terminal output
sys.stdout.reconfigure(encoding='utf-8')

try:
    import pdfplumber
except ImportError:
    print("Error: pdfplumber is required. Run: pip install pdfplumber")
    sys.exit(1)

BASE_PAGE_URL = "https://chennaimetrorail.org/cmrl-fare-table/"
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

# Canonical station names mapping for CMRL stations
# (Ensures 100% backward compatibility with existing codebase naming conventions)
CANONICAL_STATION_MAP = {
    "AIRPORT": "Airport",
    "MEENAMBAKKAM": "Meenambakkam",
    "OTA - NANGANALLUR ROAD": "Nanganallur Road",
    "OTA - NA R O NOT GAA AD - NALLUR": "Nanganallur Road",
    "OT AO T- AN A-NGANALLUR ROAD": "Nanganallur Road",
    "NANGANALLUR ROAD": "Nanganallur Road",
    "ARIGNAR ANNA ALANDUR METRO": "Arignar Anna Alandur Metro",
    "ARIGNAR AMNENTRAO ALANDUR": "Arignar Anna Alandur Metro",
    "GUINDY": "Guindy",
    "LITTLE MOUNT": "Little Mount",
    "SAIDAPET": "Saidapet",
    "NANDANAM": "Nandanam",
    "TEYNAMPET": "Teynampet",
    "AG-DMS": "AG-DMS",
    "AG--DMS": "AG-DMS",
    "THOUSAND LIGHT": "Thousand Light",
    "THOUSAND LIGHTS": "Thousand Light",
    "LIC": "LIC",
    "L.IC.": "LIC",
    "GOVERNMENT ESTATE": "Government Estate",
    "GOVEESRTNAMTEENT": "Government Estate",
    "PURATCHI THALAIVAR DR.M.G.RAMACHANDRAN CENTRAL METRO": "Puratchi Thalaivar Dr.M.G.Ramachandran Central Metro",
    "PURATCHI THALAIVAR DR. M.G. RAMACHANDRAN CENTRAL METRO": "Puratchi Thalaivar Dr.M.G.Ramachandran Central Metro",
    "HIGH COURT": "High Court",
    "MANNADI": "Mannadi",
    "MANN ADI": "Mannadi",
    "WASHERMENPET": "Washermenpet",
    "WASHERMANPET": "Washermenpet",
    "THYAGARAYA COLLEGE": "Thyagaraya College",
    "THYCAOGLALERGAEYA": "Thyagaraya College",
    "TONDIARPET": "Tondiarpet",
    "TONDIA RPET": "Tondiarpet",
    "NEW WASHERMENPET": "New Washermenpet",
    "TOLLGATE": "Toll Gate",
    "TOLL GATE": "Toll Gate",
    "KALADIPET": "Kaladipet",
    "THIRUVOTRIYUR THERADI": "Thiruvotriyur Theredi",
    "THIRUVOTRIYUR THEREDI": "Thiruvotriyur Theredi",
    "THIRUVOTMREIYTURRO THERADI": "Thiruvotriyur Theredi",
    "TTHHIERRUAVDOI TMREIYTURRO": "Thiruvotriyur Theredi",
    "THIRUVOTRIYUR": "Thiruvotriyur",
    "WIMCONAGAR": "Wimco Nagar",
    "WIMCO NAGAR": "Wimco Nagar",
    "WIMCO NAGAR DEPOT": "Wimco Nagar Depot",
    "WIMDCOEP NOATGAR": "Wimco Nagar Depot",
    "ST. THOMAS MOUNT": "St. Thomas Mount",
    "STM. TOHUONMTA S": "St. Thomas Mount",
    "EKKATTUTHANGAL": "Ekkattuthangal",
    "ASHOK NAGAR": "Ashok Nagar",
    "VADAPALANI": "Vadapalani",
    "ARUMBAKKAM": "Arumbakkam",
    "PURATCHI THALAIVI DR.J.JAYALALITHA CMBT METRO": "Puratchi Thalaivi Dr.J.Jayalalitha CMBT Metro",
    "PURATCHI THALAIVI DR. J. JAYALALITHAA CMBT METRO": "Puratchi Thalaivi Dr.J.Jayalalitha CMBT Metro",
    "KOYAMBEDU": "Koyambedu",
    "THIRUMANGALAM": "Thirumangalam",
    "ANNA NAGAR TOWER": "Anna Nagar Tower",
    "ANNTAO WNAERGAR": "Anna Nagar Tower",
    "ANNA NAGAR EAST": "Anna Nagar East",
    "ANNAEA NSATGAR": "Anna Nagar East",
    "SHENOY NAGAR": "Shenoy Nagar",
    "PACHIAPPAS COLLEGE": "Pachiappas College",
    "PACCOHLIALEPGPEAS": "Pachiappas College",
    "KILPAUK": "Kilpauk",
    "NEHRU PARK": "Nehru Park",
    "EGMORE": "Egmore",
    # 10 Yellow Line stations (Corridor 4)
    "PORUR JN METRO": "Porur Jn Metro",
    "PORUR BYPASS METRO": "Porur Bypass Metro",
    "PORMURE TBRYOPASS": "Porur Bypass Metro",
    "THELLIYARAGARAM METRO": "Thelliyaragaram Metro",
    "THELLIMYAERTARGOARAM": "Thelliyaragaram Metro",
    "IYYAPANTHANGAL METRO": "Iyyapanthangal Metro",
    "IYYAPMANETTHRAONGAL": "Iyyapanthangal Metro",
    "KATTUPAKKAM METRO": "Kattupakkam Metro",
    "KATTMUEPTARKOKAM": "Kattupakkam Metro",
    "KUMANANCHAVADI METRO": "Kumananchavadi Metro",
    "KUMANMAENTCRHOAVADI": "Kumananchavadi Metro",
    "KARAYANCHAVADI METRO": "Karayanchavadi Metro",
    "KARAYMAENTCRHOAVADI": "Karayanchavadi Metro",
    "POONAMALLEE GOVERNMENT HOSPITAL METRO": "Poonamallee Government Hospital Metro",
    "POONAHMOASPLLITEAE LG MOVETERRONMENT": "Poonamallee Government Hospital Metro",
    "POONAMALLEE BUS STAND METRO": "Poonamallee Bus Stand Metro",
    "POOSTNAANMDA MLLEETER BOUS": "Poonamallee Bus Stand Metro",
    "POONAMAMLLEETER BOUS STAND": "Poonamallee Bus Stand Metro",
    "POONAMALLEE BYPASS METRO": "Poonamallee Bypass Metro",
    "PBOYPOANSASM MAELTLREOE": "Poonamallee Bypass Metro",
    "POONAMMAELTLREOE BYPASS": "Poonamallee Bypass Metro",
}

# The ordered 51 stations canonical list
CANONICAL_51_STATIONS = [
    "Airport",
    "Meenambakkam",
    "Nanganallur Road",
    "Arignar Anna Alandur Metro",
    "Guindy",
    "Little Mount",
    "Saidapet",
    "Nandanam",
    "Teynampet",
    "AG-DMS",
    "Thousand Light",
    "LIC",
    "Government Estate",
    "Puratchi Thalaivar Dr.M.G.Ramachandran Central Metro",
    "High Court",
    "Mannadi",
    "Washermenpet",
    "Thyagaraya College",
    "Tondiarpet",
    "New Washermenpet",
    "Toll Gate",
    "Kaladipet",
    "Thiruvotriyur Theredi",
    "Thiruvotriyur",
    "Wimco Nagar",
    "Wimco Nagar Depot",
    "St. Thomas Mount",
    "Ekkattuthangal",
    "Ashok Nagar",
    "Vadapalani",
    "Arumbakkam",
    "Puratchi Thalaivi Dr.J.Jayalalitha CMBT Metro",
    "Koyambedu",
    "Thirumangalam",
    "Anna Nagar Tower",
    "Anna Nagar East",
    "Shenoy Nagar",
    "Pachiappas College",
    "Kilpauk",
    "Nehru Park",
    "Egmore",
    # 10 Yellow Line stations (Corridor 4 - Opened October 2026)
    "Porur Jn Metro",
    "Porur Bypass Metro",
    "Thelliyaragaram Metro",
    "Iyyapanthangal Metro",
    "Kattupakkam Metro",
    "Kumananchavadi Metro",
    "Karayanchavadi Metro",
    "Poonamallee Government Hospital Metro",
    "Poonamallee Bus Stand Metro",
    "Poonamallee Bypass Metro"
]


def fetch_fare_page():
    print(f"[*] Fetching CMRL Fare page from: {BASE_PAGE_URL}")
    req = urllib.request.Request(BASE_PAGE_URL, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as resp:
        html = resp.read().decode('utf-8', errors='ignore')
    return html


def extract_pdf_urls(html):
    # Find normal fare table PDF URL
    norm_match = re.search(r'href="([^"]*Fare-Table\.pdf)"', html, re.I)
    # Find 20% discounted fare table PDF URL
    disc_match = re.search(r'href="([^"]*20-discounted-Fare\.pdf)"', html, re.I)

    # Date of update (e.g., "09/10/2026")
    date_match = re.search(r'(?:update\s*on|updated\s*on)[^0-9]*(\d{1,2}[/\-]\d{1,2}[/\-]\d{4})', html, re.I)
    update_date = date_match.group(1).strip() if date_match else "09/10/2026"

    norm_url = norm_match.group(1) if norm_match else "/wp-content/uploads/2026/10/Fare-Table.pdf"
    disc_url = disc_match.group(1) if disc_match else "/wp-content/uploads/2026/10/20-discounted-Fare.pdf"

    if norm_url.startswith("/"):
        norm_url = urllib.parse.urljoin(BASE_PAGE_URL, norm_url)
    if disc_url.startswith("/"):
        disc_url = urllib.parse.urljoin(BASE_PAGE_URL, disc_url)

    print(f"[+] Found Fare Table PDF: {norm_url}")
    print(f"[+] Found 20% Discounted Fare PDF: {disc_url}")
    print(f"[+] CMRL Official Update Date: {update_date}")

    return norm_url, disc_url, update_date


def download_file(url, target_path, force=False):
    target = Path(target_path)
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists() and not force and target.stat().st_size > 10000:
        print(f"[i] Using cached: {target} ({target.stat().st_size} bytes)")
        return target

    print(f"[*] Downloading: {url} -> {target}")
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = resp.read()
    with open(target, 'wb') as f:
        f.write(data)
    print(f"[+] Downloaded: {target.name} ({len(data)} bytes)")
    return target


def parse_fare_matrix(normal_pdf_path, disc_pdf_path):
    print(f"[*] Parsing normal fare PDF: {normal_pdf_path}")
    with pdfplumber.open(normal_pdf_path) as pdf:
        t_norm = pdf.pages[0].extract_tables()[0]

    print(f"[*] Parsing discounted fare PDF: {disc_pdf_path}")
    with pdfplumber.open(disc_pdf_path) as pdf:
        t_disc = pdf.pages[0].extract_tables()[0]

    total_norm_rows = len(t_norm)
    total_norm_cols = len(t_norm[0]) if t_norm else 0
    print(f"[+] Normal matrix size: {total_norm_rows} rows x {total_norm_cols} cols")

    total_disc_rows = len(t_disc)
    total_disc_cols = len(t_disc[0]) if t_disc else 0
    print(f"[+] Discounted matrix size: {total_disc_rows} rows x {total_disc_cols} cols")

    # t_norm layout: Row 0 is title, Row 1 is header, Rows 2..52 are stations
    # t_disc layout: Row 0 is header, Rows 1..51 are stations
    num_stations = 51
    if total_norm_rows < 53 or total_disc_rows < 52:
        raise ValueError(f"Unexpected table row counts: norm={total_norm_rows}, disc={total_disc_rows}")

    fare_records = []
    station_count = len(CANONICAL_51_STATIONS)

    for i in range(station_count):
        for j in range(station_count):
            if i == j:
                continue
            from_name = CANONICAL_51_STATIONS[i]
            to_name = CANONICAL_51_STATIONS[j]

            raw_n = t_norm[i + 2][j + 1]
            raw_d = t_disc[i + 1][j + 1]

            if not raw_n or not raw_d:
                raise ValueError(f"Missing fare value for ({from_name}, {to_name}): n={raw_n}, d={raw_d}")

            norm_val = int(raw_n.strip())
            disc_val = int(raw_d.strip())

            fare_records.append({
                "from": from_name,
                "to": to_name,
                "normal": norm_val,
                "discounted": disc_val
            })

    print(f"[+] Successfully extracted {len(fare_records)} pairwise fare records across {station_count} stations.")
    return fare_records, CANONICAL_51_STATIONS


def generate_typescript_code(fare_records, stations, update_date, norm_url, disc_url):
    code_lines = [
        "/**",
        " * Chennai Metro Rail Limited (CMRL) Official Fare Data",
        f" * Source Website: https://chennaimetrorail.org/cmrl-fare-table/",
        f" * Last Fare Update: {update_date}",
        f" * Normal Fare Table PDF: {norm_url}",
        f" * 20% Discounted Fare Table PDF: {disc_url}",
        f" * Total Stations: {len(stations)} (Phase 1 Blue/Green + Phase 2 Yellow Line)",
        f" * Generated by scripts/update-metro-fares.py on {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        " */",
        "",
        "export interface ChennaiMetroFare {",
        "  from: string;",
        "  to: string;",
        "  normal: number;",
        "  discounted: number;",
        "}",
        "",
        "export const METRO_ACTIVE_STATIONS = " + json.dumps(stations, indent=2) + " as const;",
        "",
        "export const CHENNAI_METRO_FARES: ChennaiMetroFare[] = ["
    ]

    for idx, r in enumerate(fare_records):
        comma = "," if idx < len(fare_records) - 1 else ""
        code_lines.append("  {")
        code_lines.append(f'    "from": "{r["from"]}",')
        code_lines.append(f'    "to": "{r["to"]}",')
        code_lines.append(f'    "normal": {r["normal"]},')
        code_lines.append(f'    "discounted": {r["discounted"]}')
        code_lines.append(f"  }}{comma}")

    code_lines.append("];")
    code_lines.append("")
    code_lines.append("/** Helper function to look up exact metro fare between any two stations */")
    code_lines.append("export function getMetroFare(fromStation: string, toStation: string): ChennaiMetroFare | undefined {")
    code_lines.append("  if (!fromStation || !toStation || fromStation === toStation) return undefined;")
    code_lines.append("  return CHENNAI_METRO_FARES.find(f => ")
    code_lines.append("    (f.from === fromStation && f.to === toStation) ||")
    code_lines.append("    (f.from === toStation && f.to === fromStation)")
    code_lines.append("  );")
    code_lines.append("}")
    code_lines.append("")

    return "\n".join(code_lines)


def main():
    force = "--force" in sys.argv
    dry_run = "--dry-run" in sys.argv

    project_root = Path(__file__).resolve().parent.parent
    cache_dir = project_root / ".cache" / "metro-fares"
    output_file = project_root / "src" / "data" / "chennai-metro-fares-data.ts"

    try:
        html = fetch_fare_page()
        norm_url, disc_url, update_date = extract_pdf_urls(html)
    except Exception as e:
        print(f"[!] Warning: Could not fetch live website ({e}). Using known PDF URLs.")
        norm_url = "https://chennaimetrorail.org/wp-content/uploads/2026/10/Fare-Table.pdf"
        disc_url = "https://chennaimetrorail.org/wp-content/uploads/2026/10/20-discounted-Fare.pdf"
        update_date = "09/10/2026"

    norm_pdf = download_file(norm_url, cache_dir / "Fare-Table.pdf", force=force)
    disc_pdf = download_file(disc_url, cache_dir / "20-discounted-Fare.pdf", force=force)

    fare_records, stations = parse_fare_matrix(norm_pdf, disc_pdf)

    # Summary of Yellow line additions
    yellow_stations = [s for s in stations if s.endswith("Metro") and not s.startswith("Arignar") and not s.startswith("Puratchi")]
    print("\n--- Summary of Operational Stations ---")
    print(f"Total Stations: {len(stations)}")
    print(f"Phase 1 Stations: {len(stations) - len(yellow_stations)} (Blue Line & Green Line)")
    print(f"Newly Opened Yellow Line (Corridor 4) Stations: {len(yellow_stations)}")
    for ys in yellow_stations:
        sample_fare = [r for r in fare_records if r["from"] == ys and r["to"] == "Porur Jn Metro"]
        fare_text = f"₹{sample_fare[0]['normal']} (disc: ₹{sample_fare[0]['discounted']}) to Porur Jn" if sample_fare else ""
        print(f"  🟡 {ys:38s} {fare_text}")

    ts_code = generate_typescript_code(fare_records, stations, update_date, norm_url, disc_url)

    if dry_run:
        print(f"\n[DRY RUN] Generated {len(ts_code)} bytes of TypeScript code. Not writing to disk.")
    else:
        print(f"\n[*] Writing updated fare data to: {output_file}")
        with open(output_file, "w", encoding="utf-8") as f:
            f.write(ts_code)
        print(f"[+] Successfully wrote {output_file.name} ({len(ts_code)} bytes, {len(fare_records)} fare pairs).")


if __name__ == "__main__":
    main()
