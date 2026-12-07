"""Снимок таблицы очков FIRST Event Hub для сайта (запускается GitHub Actions по расписанию).
Пишет data/leaderboard-<id>.json только если очки изменились, чтобы не плодить коммиты."""
import json, sys, urllib.request, datetime, os

for lb in sys.argv[1:]:
    url = f"https://api.eventhub.firstinspires.org/api/leaderboard/{lb}/rankings"
    req = urllib.request.Request(url, headers={"User-Agent": "EightTeens site (github.com/eightteens/eightteens.github.io)", "Accept": "application/json"})
    data = json.load(urllib.request.urlopen(req, timeout=30))
    rows = []
    for d in data.get("data", []):
        a = d["attributes"]
        num, _, name = a["number_name"].strip().partition(" - ")
        rows.append({"rank": a["rank"], "number": num.strip(), "name": name.strip(), "high": a["high_score"], "m": [a["match_1_score"], a["match_2_score"], a["match_3_score"]]})
    path = f"data/leaderboard-{lb}.json"
    old = json.load(open(path)) if os.path.exists(path) else {}
    if old.get("rows") == rows:
        print(lb, "без изменений")
        continue
    out = {"leaderboard": lb, "updated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "rows": rows}
    json.dump(out, open(path, "w"), ensure_ascii=False)
    print(lb, "обновлено:", len(rows), "команд")
