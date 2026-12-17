import csv, json, subprocess, os, re, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
src = open("../data/cards.js", encoding="utf-8").read()
cards = json.loads("[" + src.split("var CARDS = [",1)[1].split("];",1)[0] + "]")
cats = json.loads(src.split("var CATS = ",1)[1].split(";",1)[0])
with open("t3_cardspy/cards.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow(["@template","no","cat","topic","hint","min"])
    for c in cards: w.writerow(["card.html", c["no"], cats[c["cat"]]["zh"], c["t"], c["h"], c["m"]])
p = subprocess.run([sys.executable, "-m", "cards", "make", "t3_cardspy/cards.csv", "--output-path=t3_cardspy/out"], cwd="ext-cards.py" if False else ".", env=dict(os.environ, PYTHONPATH="ext-cards.py"), capture_output=True, text=True)
out = "t3_cardspy/out/generated/index.html"
html = open(out, encoding="utf-8").read() if os.path.exists(out) else ""
res = {"tool": "cards.py", "rc": p.returncode, "stderr": p.stderr[-300:], "cardsInHtml": html.count("分钟</small>"), "pages": html.count("class=\"page\""), "hasChinese": "陌生人破冰" in html}
res["status"] = "实测受限"; res["note"] = "仓库 2020 年已归档；新版 Python 需 pip install 'setuptools<81' 才能运行（缺 pkg_resources）"; res["pass"] = res["cardsInHtml"] == 100 and res["hasChinese"]
json.dump(res, open("t3_result.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False))
