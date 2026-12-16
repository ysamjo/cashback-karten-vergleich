#!/usr/bin/env python3
"""Baut die neue index.html aus Teilen der alten Datei.

Uebernommen (1:1, per Zeilenbereich):
  777-1433  Karten-Daten
  1435-1697 Berechnung + Formatierung
  2012-2077 Eingaben verdrahten (ohne th-Sortierer)
  2078-2194 Live-Token-Kurse (CoinGecko/Cache)
Neu geschrieben:
  Kopf/CSS/HTML, render() als Kartenliste, Sortier-Buttons, Suche.
"""
import re
import sys

OLD = "/tmp/crypto-old.html"
lines = open(OLD, encoding="utf-8").read().splitlines()

def rng(a, b):
    # 1-basiert, inklusive
    return "\n".join(lines[a - 1:b])

data = rng(777, 1433)
calc = rng(1435, 1737)
inputs = rng(2012, 2077)
prices = rng(2078, 2194)

# Toten Code aus dem alten Berechnungsblock entfernen: totalY1/totalY2
# (= netY + Guthabenzins) werden in der neuen Kartenansicht nirgends genutzt.
# Der Guthabenzins bleibt bewusst getrennt (Aufschluesselung + Detail-Zeile
# "Zins Portfolio"); Netto-/Return-Kennzahlen und Sortierung laufen ueber
# netY1/netY2 (sortKey='netY1'). Entspricht dem Stand von index.html.
calc_prev = calc
calc = calc.replace(
    "  let interestEur = 0;\n  if (interestAPY > 0 && portfolio > 0) {\n"
    "    interestEur = portfolio * interestAPY;\n  }\n\n"
    "  const totalY1 = netY1Eur + interestEur;\n"
    "  const totalY2 = netY2Eur + interestEur;\n\n  return {",
    "  let interestEur = 0;\n  if (interestAPY > 0 && portfolio > 0) {\n"
    "    interestEur = portfolio * interestAPY;\n  }\n\n  return {")
calc = calc.replace(
    "    interestAPY,\n    totalY1,\n    totalY2,\n    notes: card.notes,",
    "    interestAPY,\n    notes: card.notes,")
if calc == calc_prev:
    raise SystemExit("FEHLER: totalY1/totalY2-Deadcode im calc-Block nicht gefunden — /tmp/crypto-old.html geaendert?")

# In alten Bloecken: tbody-Fallback gibt es in der neuen Seite nicht mehr
prices = prices.replace("document.getElementById('tbody')", "document.getElementById('cards')")
inputs = inputs.replace("document.getElementById('tbody').addEventListener",
                        "document.getElementById('cards').addEventListener")

# Keine Regler mehr: nur die Zahlenfelder rechnen neu. Gehalt steht an der Checkbox;
# wer dort tippt, aktiviert Salary Match gleich mit.
inputs = re.sub(r"function syncInputs\(numberId, rangeId\) \{.*?\n\}\n\n(?:syncInputs[^\n]*\n){5}", """function syncNumber(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('input', () => {
    if (id === 'portfolio') {
      Object.keys(choiceByCard).forEach(k => delete choiceByCard[k]);
      Object.keys(pathChoice).forEach(k => delete pathChoice[k]);
    }
    if (id === 'salaryAmount') {
      const box = document.getElementById('salary');
      if (box && !box.checked) box.checked = true;
    }
    render();
  });
}
['portfolio', 'risk', 'spending', 'highshare', 'catshare', 'supshare', 'foreign', 'fxrisk', 'slippage', 'salaryAmount'].forEach(syncNumber);
""", inputs, flags=re.S)
inputs = re.sub(r"function syncSalaryField\(\) \{.*?\n\}\n\n", "", inputs, flags=re.S)
inputs = inputs.replace("document.getElementById('salary').addEventListener('change', () => { syncSalaryField(); render(); });\n",
                        "document.getElementById('salary').addEventListener('change', render);\n")
inputs = inputs.replace("syncSalaryField();\n", "")
# Alter Spaltenkopf-Sortierer: in der neuen Karteansicht gibt es keine th[data-sort] mehr
inputs = re.sub(r"\n// Sortierung\ndocument\.querySelectorAll\('th\[data-sort\]'\).*\Z", "\n", inputs, flags=re.S)
inputs += "\ndocument.querySelectorAll('.salary-amount').forEach(el => el.addEventListener('click', ev => ev.stopPropagation()));\n"

HEAD = r"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Cashback-Karten im Vergleich</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 64 64%27%3E%3Crect x=%274%27 y=%2710%27 width=%2756%27 height=%2744%27 rx=%279%27 fill=%27%23111161f%27 stroke=%27%237cb0ff%27 stroke-width=%273%27/%3E%3Crect x=%274%27 y=%2720%27 width=%2756%27 height=%2710%27 fill=%27%237cb0ff%27/%3E%3Ccircle cx=%2745%27 cy=%2744%27 r=%2711%27 fill=%27%23ffd166%27/%3E%3Ctext x=%2745%27 y=%2749%27 font-size=%2714%27 font-family=%27Arial%27 font-weight=%27bold%27 text-anchor=%27middle%27 fill=%27%230a0d12%27%3E%25%3C/text%3E%3C/svg%3E">
<style>
:root{
  --bg:#f4f6f9; --card:#ffffff; --ink:#17202b; --muted:#68788c; --line:#dde4ee;
  --accent:#2563eb; --accent-soft:#eaf1ff; --green:#15803d; --red:#dc2626; --amber:#b45309;
  --radius:14px;
}
*{box-sizing:border-box;margin:0;padding:0}
body{
  font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;
  background:var(--bg); color:var(--ink); line-height:1.55;
  padding:28px 20px 56px; max-width:980px; margin:0 auto;
  -webkit-font-smoothing:antialiased;
}
header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:22px}
h1{font-size:1.6rem;font-weight:700;letter-spacing:-.02em}
.stamp{font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);
  border:1px solid var(--line);border-radius:999px;padding:5px 12px;background:var(--card);white-space:nowrap}

/* Eingaben */
.panel{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:20px 22px;margin-bottom:18px}
.panel h2{font-size:.78rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:14px}
.inputs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 24px}
.input-group label{font-size:.72rem;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);font-weight:600}
.value-row{display:flex;align-items:baseline;gap:6px;margin:4px 0 8px}
.input-group input[type="number"]{
  width:100%;max-width:190px;background:#fbfcfe;border:1px solid var(--line);border-radius:9px;
  padding:8px 11px;color:var(--ink);font-size:1.25rem;font-weight:700;font-family:inherit;
  font-variant-numeric:tabular-nums;-moz-appearance:textfield;appearance:textfield;
}
.input-group input[type="number"]::-webkit-outer-spin-button,
.input-group input[type="number"]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.input-group input[type="number"]:hover{border-color:#c3d2e8}
.input-group input[type="number"]:focus{outline:none;border-color:var(--accent);background:#fff}
.unit{font-size:1rem;font-weight:600;color:var(--muted)}
.input-group .hint{font-size:.78rem;color:var(--muted);margin-top:6px;line-height:1.45}
@media(max-width:700px){.inputs{grid-template-columns:1fr}}

/* Filter + Suche + Sortierung */
.filters{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.filter{display:flex;align-items:center;gap:8px;font-size:.9rem;cursor:pointer;
  border:1px solid var(--line);border-radius:999px;padding:7px 14px;background:#fbfcfe}
.filter input{accent-color:var(--accent);cursor:pointer;width:16px;height:16px}
.filter span{font-weight:600}
.filter em{font-style:normal;color:var(--muted);font-size:.8rem}
.filter:has(input:checked){border-color:var(--accent);background:var(--accent-soft)}
.salary-amount{display:inline-flex;align-items:center;gap:5px}
.salary-amount input[type="number"]{
  width:92px;padding:5px 8px;border:1px solid var(--line);border-radius:8px;background:#fff;
  font-size:.95rem;font-weight:700;font-family:inherit;color:var(--ink);
  font-variant-numeric:tabular-nums;-moz-appearance:textfield;appearance:textfield}
.salary-amount input[type="number"]::-webkit-outer-spin-button,
.salary-amount input[type="number"]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.salary-amount input[type="number"]:focus{outline:none;border-color:var(--accent)}
.salary-amount .unit{font-size:.85rem}
.toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px}
.toolbar .search{flex:1 1 220px}
.toolbar input[type="search"]{
  width:100%;padding:10px 14px;border:1px solid var(--line);border-radius:10px;
  font-size:.95rem;font-family:inherit;background:var(--card);color:var(--ink)}
#row-count{font-size:.85rem;color:var(--muted);margin-bottom:12px}

/* Kartenliste */
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);
  padding:20px 22px;margin-bottom:14px}
.card.best{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-soft)}
.card-top{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-start}
.card-name{display:flex;align-items:center;gap:10px;font-size:1.15rem;font-weight:700}
.card-logo{width:28px;height:28px;object-fit:contain;flex:none;border-radius:6px;background:#fff}
.tier-name{color:var(--accent)}
.card-name a{color:var(--ink);text-decoration:none}
.card-name a:hover{color:var(--accent);text-decoration:underline}
.tier{color:var(--muted);font-size:.9rem;margin-top:2px}
.net{text-align:right}
.net-big{font-size:1.7rem;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.net-big.neg{color:var(--red)}
.net-sub{font-size:.85rem;color:var(--muted);font-variant-numeric:tabular-nums}
.pill{display:inline-block;margin-top:8px;font-size:.78rem;color:var(--muted);
  background:#f1f4f9;border:1px solid var(--line);border-radius:999px;padding:3px 10px}
.breakdown{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:12px;padding-top:12px;
  border-top:1px solid #eef2f7;font-size:.9rem;color:var(--muted);font-variant-numeric:tabular-nums}
.breakdown b{color:var(--ink);font-weight:600}
.breakdown .neg{color:var(--red)}
.selects{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px}
@media(max-width:700px){.selects{grid-template-columns:1fr}.net{text-align:left}}
.selects label{font-size:.75rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);font-weight:600;display:block;margin-bottom:5px}
.cond-select{width:100%;padding:9px 10px;border:1px solid var(--line);border-radius:9px;
  font-size:.92rem;font-family:inherit;background:#fbfcfe;color:var(--ink);cursor:pointer}
.cond-req{font-size:.82rem;color:var(--muted);margin-top:5px}
details.more{margin-top:14px;border-top:1px solid #eef2f7;padding-top:10px}
details.more summary{cursor:pointer;font-weight:600;font-size:.92rem;color:var(--accent)}
.detail-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 24px;margin-top:12px}
@media(max-width:700px){.detail-grid{grid-template-columns:1fr}}
.detail-grid .k{font-size:.72rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);font-weight:600}
.detail-grid .v{font-size:.92rem;margin-top:2px}
.detail-grid .v .sub{display:block;font-size:.82rem;color:var(--muted);margin-top:2px}
.full{grid-column:1/-1}
.notes{font-size:.92rem;color:var(--ink)}
.bonus{color:var(--green);font-weight:700}
.coin-link{color:var(--accent);text-decoration:none;border-bottom:1px dotted #9dbdea}
.coin-link:hover{border-bottom-color:var(--accent)}
.live-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--green);margin:0 3px;vertical-align:middle}
.empty{border:1px dashed var(--line);border-radius:var(--radius);padding:28px;text-align:center;color:var(--muted);background:var(--card)}
.help{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:18px 22px;margin-top:22px}
.help summary{cursor:pointer;font-weight:700}
.help .body{margin-top:12px;color:var(--muted);font-size:.92rem}
.help p{margin-bottom:10px}
.help strong{color:var(--ink)}
.footer{margin-top:22px;font-size:.85rem;color:var(--muted);line-height:1.6}
.footer p{margin-bottom:8px}
.footer strong{color:var(--ink)}
.disclaimer{margin-top:14px;border-left:3px solid var(--amber);background:#fdf6ec;
  border-radius:0 10px 10px 0;padding:12px 16px;font-size:.88rem;color:#7c5410}
a{color:var(--accent)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
</head>
<body>

<header>
  <div>
    <h1>Cashback-Karten im Vergleich</h1>
  </div>
  <span class="stamp">Stand 13.12.2026</span>
</header>

<section class="panel" aria-label="Deine Angaben">
  <h2>Deine Angaben</h2>
  <div class="inputs">
    <div class="input-group">
      <label for="portfolio">Portfolio</label>
      <div class="value-row">
        <input type="number" id="portfolio" value="0" min="0" max="500000" step="500">
        <span class="unit">€</span>
      </div>
      <div class="hint">Potentiell verfügbares Kapital</div>
    </div>
    <div class="input-group">
      <label for="risk">Tokenrisiko</label>
      <div class="value-row">
        <input type="number" id="risk" value="50" min="0" max="100" step="5">
        <span class="unit">%</span>
      </div>
      <div class="hint">Wertverlustrisiko für Token-Locks (Coins der Börse)</div>
    </div>
    <div class="input-group">
      <label for="spending">Ausgaben / Monat</label>
      <div class="value-row">
        <input type="number" id="spending" value="3000" min="0" max="20000" step="100">
        <span class="unit">€</span>
      </div>
      <div class="hint">Kartenumsatz pro Monat</div>
    </div>
    <div class="input-group">
      <label for="highshare">Anteil hohe Einkäufe</label>
      <div class="value-row">
        <input type="number" id="highshare" value="0" min="0" max="100" step="5">
        <span class="unit">%</span>
      </div>
      <div class="hint">Anteil deiner Transaktionen über 500 € — nur für Karten mit Deckel je Einkauf (z. B. Solid)</div>
    </div>
    <div class="input-group">
      <label for="catshare">Anteil Bonus-Kategorien</label>
      <div class="value-row">
        <input type="number" id="catshare" value="0" min="0" max="100" step="5">
        <span class="unit">%</span>
      </div>
      <div class="hint">Anteil deines Umsatzes in Sonderkategorien mit höherer Rate (z. B. KI-Tools, Fahrten)</div>
    </div>
    <div class="input-group">
      <label for="supshare">Anteil Supermärkte</label>
      <div class="value-row">
        <input type="number" id="supshare" value="20" min="0" max="100" step="5">
        <span class="unit">%</span>
      </div>
      <div class="hint">Anteil deines Umsatzes in Supermärkten (SumUp: 2 % statt 0,5 % Basis)</div>
    </div>
    <div class="input-group">
      <label for="slippage">Slippage Krypto-Einzahlung</label>
      <div class="value-row">
        <input type="number" id="slippage" value="0.2" min="0" max="100" step="0.1">
        <span class="unit">%</span>
      </div>
      <div class="hint">Spread beim Kryptokauf für die Einzahlung — nur bei Einzahlungsweg Krypto; vorhandene Coins überweisen = 0 %</div>
    </div>
    <div class="input-group">
      <label for="foreign">Auslandsanteil</label>
      <div class="value-row">
        <input type="number" id="foreign" value="0" min="0" max="100" step="5">
        <span class="unit">%</span>
      </div>
      <div class="hint">Anteil der Zahlungen in Nicht-Euro (dort greifen FX-Gebühren)</div>
    </div>
    <div class="input-group">
      <label for="fxrisk">Währungsrisiko USD</label>
      <div class="value-row">
        <input type="number" id="fxrisk" value="8" min="0" max="100" step="1">
        <span class="unit">%</span>
      </div>
      <div class="hint">Abschlag pro Jahr auf USD-Cashback &amp; Ø Karten-Float (halber Monatsumsatz; Wirex One, Tria, OKX, BitMart) sowie USD-Mindesteinlage (Wirex One, BitMart): EUR/USD 2025 1,02–1,18 (Spanne 16 %, Volatilität ~8 %)</div>
    </div>
  </div>

  <div class="filters">
    <label class="filter"><input type="checkbox" id="taxSimple"> <span>Nur steuer-einfach</span><em>ohne Krypto-Kauf/-Verkauf (potenzielle steuerliche Implikationen)</em></label>
    <label class="filter"><input type="checkbox" id="cashtax" checked> <span>Steuerabzug auf Cashback</span><em>26,375 % auf TR-Saveback &amp; eToro-StockBack (aus, wenn Sparerpauschbetrag frei)</em></label>
    <label class="filter"><input type="checkbox" id="startbonus" checked> <span>Startboni einrechnen</span><em>einmalige Willkommensprämien zählen mit</em></label>
    <label class="filter"><input type="checkbox" id="reSpend" checked> <span>Cashback wieder ausgeben</span><em>Re-Spending über die Karte (r/(1−r) bis Cap; nicht bei Lock/Sparplan/Punkten)</em></label>
    <label class="filter"><input type="checkbox" id="freeOnly"> <span>Nur kostenlose</span><em>ohne Abo/Jahresgebühr oder Staking</em></label>
    <label class="filter"><input type="checkbox" id="curveOnly"> <span>Curve-tauglich</span><em>Cashback auch über Curve</em></label>
    <label class="filter"><input type="checkbox" id="salary" checked> <span>Salary Match</span><span class="salary-amount"><input type="number" id="salaryAmount" value="0" min="0" max="20000" step="100" aria-label="Gehalt pro Monat in Euro"><span class="unit">€/Monat</span></span><em>Gehalt auf Krak (Bonus): 0,25–1 %, ab 2.500 €, max. 250 €/Monat</em></label>
  </div>
</section>

<div class="toolbar">
  <div class="search"><input type="search" id="search" placeholder="Karte suchen, z. B. Solid …" aria-label="Karte suchen"></div>
</div>

<p id="row-count"></p>
<main id="cards"></main>

<details class="help">
  <summary>So wird gerechnet — Begriffe erklärt</summary>
  <div class="body">
    <p><strong>Netto Jahr 1</strong> — Cashback − Gebühren/FX − Risiko-Reserve + Startbonus + Lock-Ertrag (nach Tokenrisiko). <strong>Ab Jahr 2</strong> gelten dieselben wiederkehrenden Posten — die Risiko-Reserve wird in <strong>jedem Jahr</strong> abgezogen; nur der einmalige Startbonus entfällt. <strong>Mit Zinsen</strong> kommt der Guthabenzins auf das geparkte Portfolio dazu, sofern das Geld sofort mit der Karte ausgebbar ist. Daneben steht der <strong>Return</strong>: pro Monat (Netto ÷ 12, in € und % aufs Portfolio) und pro Jahr — der Jahreswert aufs Portfolio ist mit Zinseszins gerechnet ((1+Monatsrate)^12 − 1, Monats-Netto wiederangelegt); dazu der Return vom Umsatz (mit „Cashback wieder ausgeben“ inkl. Re-Spending-Effekt r/(1−r) auch auf den Krak Salary-Match-Bonus bis zum Monats-Cap, außer bei Lock/Sparplan/Punkte-Karten — aus 8 % werden so z. B. ~8,7 %).</p>
    <p><strong>Token-Lock</strong> — Pflichtbestand im Coin der Börse. <strong>Reserve</strong> — Lock × dein Tokenrisiko, in jedem Jahr abgezogen (unterstellter wiederkehrender Wertverlust).</p>
    <p><strong>Gebühren/FX</strong> — setzt sich zusammen aus: <em>Abo/Jahresgebühr</em> + <em>Fremdwährungsgebühr (FX)</em> = Jahresumsatz × Auslandsanteil × FX-Satz (greift nur auf den oben eingestellten Auslandsanteil in Nicht-Euro; bei 0 % Auslandsanteil ist die FX-Gebühr 0 €) + <em>Spread</em> (auf jeden Umsatz bei Krypto-Verkauf pro Zahlung, z. B. Bitpanda ~1,49 %) + <em>Kaufgebühr</em> (auf jeden Umsatz, z. B. Tria 0,5 %) + <em>Einzahlungsweg</em> (Aufladegebühr in % + ggf. Fixgebühr/Monat + bei Krypto-Einzahlung die eingestellte Slippage) + <em>Kreditzins</em> (im Kredit-Modus, z. B. Nexo auf Ø halben Monatsumsatz). Die genaue Aufschlüsselung steht je Karte unter <em>Details &amp; Hinweise → Gebühren + FX</em>.</p>
    <p><strong>Startbonus</strong> — einmalige Willkommensprämie. Zählt nur ins 1. Jahr, weil er an Bedingungen hängt (Mindestumsatz, KwK, Befristung).</p>
    <p><strong>Zins Portfolio</strong> — Guthabenzins auf Geld, das sofort mit der Karte ausgebbar ist (z. B. Trade Republic). Earn-, Fixterm- und Staking-Zinsen sind Geld, das gebunden ist, und zählen nicht mit.</p>
    <p><strong>Lock-Ertrag ist eine Schätzung</strong> — FUSE (~10 % APY) ist nicht offiziell veröffentlicht (Solid nennt nur „bis zu 20 %“ für den soFUSE-Vault, der aktuelle Wert steht nur in der App). CRO-Sätze (8,5/9,5 %) stammen von der Level-Up-Seite. Beide variabel und im Coin gezahlt.</p>
    <p><strong>Beispiel Wirex One:</strong> 1.080 € Cashback − 0 € Gebühren − 225 € Reserve = <strong>855 € pro Jahr</strong> (Reserve wirkt jedes Jahr, also auch ab Jahr 2).<br>
    <strong>Beispiel Solid (FUSE-Lock):</strong> 1.620 € Cashback − 2.914 € Reserve (5.828 € Lock × 50 %) = <strong>−1.294 € pro Jahr</strong>.</p>
    <p><strong>Curve</strong> — belegt ohne Cashback über Curve: Trade Republic, MiniPay, Magenta Pay, ether.fi; Amex lässt sich nicht hinterlegen. Belegt mit Cashback: Nexo, Crypto.com. Mit Einschränkung: Bybit und Solid. Details stehen je Karte unter „Details &amp; Hinweise“.</p>
  </div>
</details>

<div class="footer">
  <p id="price-note"><strong>Token-Kurse</strong> — FUSE 0,006760 $ · ETHFI 0,355 $ · WPAY 0,955 $ · NEXO 0,525 $ (Stand 12.12.2026, Live-Abfrage läuft)</p>
  <p><strong>Steuer-einfach</strong> — blendet Karten aus, bei denen für die Zahlung Krypto gekauft oder verkauft wird (potenzielle steuerliche Implikationen). Cashback als Punkte/Coins ist kein Kauf/Verkauf.</p>
  <p><strong>Einzahlung</strong> — Weg, wie du Guthaben auf die Karte bringst, und dessen Kosten je Jahr. Nur bei geprüften Karten im Dropdown wählbar.</p>
  <p><strong>Anteil hohe Einkäufe</strong> — Anteil deiner Transaktionen über 500 €. Nur für Karten mit Deckel je Transaktion relevant (Solid: 500 $ ≈ 431 € ab 26.12.2026); hohe Einkäufe werden als 1.000-€-Einkäufe gerechnet, von denen nur die ersten 500 $ Cashback bringen. Der Prozentwert wird als Anteil am Umsatz gewichtet.</p>
  <p><strong>Bonus-Kategorien</strong> — Anteil deines Umsatzes in Kategorien mit Sonderrate (MiniPay: 5 % auf Reisen &amp; KI-/Dev-Tools; Bleap: 3 % auf Fahrten/Lieferdienste). Ohne Angabe (0 %) zählt nur die Basisrate. Weitere Sonderregeln (z. B. Bleap 20 % auf ausgewählte Abos, Instabank wechselnde Kategorie) bleiben Hinweis, weil nicht als feste Rate planbar. Supermärkte laufen bei SumUp separat über „Anteil Supermärkte“ (2 %).</p>
  <p><strong>Gebühren / FX</strong> — Die <em>FX-Gebühr</em> berechnet sich als Jahresumsatz × Auslandsanteil × karten-/tarifspezifischer FX-Satz (bei 0 % Auslandsanteil fällt keine FX-Gebühr an). Zusätzlich fließen in „Gebühren/FX“ ein: dauerhafter <em>Spread</em> bei Krypto-Verkauf pro Zahlung (z. B. Bitpanda 1,49 %), pauschale <em>Kaufgebühr</em> (z. B. Tria 0,5 %), Kosten des gewählten <em>Einzahlungswegs</em> (inkl. Slippage bei Krypto-Einzahlung), <em>Abo/Jahresgebühr</em> sowie <em>Kreditzins</em> (Nexo). Davon getrennt ist das <em>Währungsrisiko USD</em> für USD-Karten.</p>
  <p><strong>Währungsrisiko USD</strong> — Karten mit USD-Konto/-Cashback (Wirex One, Tria, OKX, BitMart) verlieren in Euro, wenn EUR/USD steigt. EUR/USD 2025 (ECB-Referenz): Tief 1,0198 (13.1.), Hoch 1,1837 (17.9.) — Spanne 16 %, USD in Euro −12 % über das Jahr, annualisierte Volatilität ~8 %. Abzug jedes Jahr auf USD-Cashback + Ø halber Monatsumsatz (laufender USD-Karten-Float) + USD-Mindesteinlage bei Karten mit Pflichteinlage in USD (Wirex One, BitMart; Parameter oben, Default 8 %).</p>
  <p><strong>Cashback-Währungen</strong> — Krak: EUR/BTC · C24: EUR · Tria: USDT · Plasma One: XPL · Invity: BTC · COCA: Stablecoins · Revolut: RevPoints · Wirex: USD · Nexo: NEXO · ether.fi: ETHFI · Solid: USDC-Familie (90 % Wert) oder FUSE (100 %) · Bybit: Punkte (EUR) · SumUp: EUR · Trade Republic: Sparplan · Bitpanda: Krypto · eToro: Aktien · Magenta Pay: Coins · Bleap: USDC · Crypto.com: CRO · Amazon: Amazon-Punkte · PAYBACK/Amex: Punkte · OKX: USDG · BitMart: USDT · Coinbase: kein Cashback (EU).</p>
  <p><strong>Solid</strong> — 3/4/5 % auf die ersten 500/2.000/4.000 $ Monatsumsatz, danach 1 %, kein Monats-Cap. Prime/Ultra über Abo, 12-Monats-FUSE-Lock oder Earn-Guthaben (15.000 / 75.000 $). FX nur beim Konvertieren vom $-Guthaben (1,5 / 0,75 / 0 %).</p>
  <p><strong>Steuer</strong> — Cashback ist allgemein kein steuerpflichtiger Zufluss; Krypto-Verkäufe nach 1 Jahr Haltefrist steuerfrei (§ 23 EStG). Ausnahme Trade Republic &amp; eToro: Saveback/StockBack werden als Kapitalertrag versteuert (Abzug bei Gutschrift, nur der Netto-Betrag wird investiert) — beim späteren Verkauf wird nur der Kursgewinn über diesem Betrag versteuert, nicht der Cashback noch einmal. Checkbox „Steuerabzug Cashback“ oben (per Default an, 26,375 % mit Soli; abschalten, wenn der Sparerpauschbetrag noch frei ist). Keine Steuerberatung.</p>
  <div class="disclaimer">⚠️ Alle Daten ohne Gewähr — Stand 13.12.2026, aus öffentlichen Quellen recherchiert. Konditionen können sich jederzeit ändern. Prüfe immer die aktuelle Preisseite des Anbieters.</div>
</div>

<script>
"""

RENDER = r"""
// === ANZEIGE: Kartenliste statt Tabelle ===

let sortKey = 'netY1';
let sortDir = -1; // -1 = absteigend
let searchText = '';
let openCards = new Set();

const choiceByCard = Object.create(null);
const fundingChoice = Object.create(null);
const pathChoice = Object.create(null);
const payoutChoice = Object.create(null);

function optionsFor(card) {
  if (card.variants) {
    return card.variants.map(v => ({
      obj: v,
      label: `${v.tier} · ${v.path}`,
      note: v.depositNote || null,
      minEur: v.minBalanceEur != null ? v.minBalanceEur : 0,
      maxEur: v.maxBalanceEur != null ? v.maxBalanceEur : null,
    }));
  }
  if (card.tierChoice) {
    return card.tiers.map(t => ({
      obj: t,
      label: t.name,
      note: t.depositNote || null,
      minEur: t.minBalance != null ? t.minBalance : 0,
      maxEur: null,
      paths: t.paths || null,
    }));
  }
  if (card.tiers && card.tiers.length > 1) {
    // Auto-Staffeln (Krak/Wirex/Nexo): alle Stufen als Optionen, Auswahl per
    // Dropdown auf der Karte; unerreichbare Stufen sind ausgegraut (disabled)
    return card.tiers.map(t => ({
      obj: t, label: t.name, note: t.depositNote || null,
      minEur: t.minBalance != null ? t.minBalance : 0, maxEur: null, autoTier: true,
    }));
  }
  return [{ obj: null, label: '', note: null, minEur: 0, maxEur: null }];
}

function isChecked(id) {
  const el = document.getElementById(id);
  if (!el) console.warn('Element fehlt: #' + id);
  return !!(el && el.checked);
}

const eur0 = v => Math.round(v).toLocaleString('de-DE') + ' €';
const eurPlain = v => Math.round(v).toLocaleString('de-DE');

function render() {
  const portfolio = parseFloat(document.getElementById('portfolio').value) || 0;
  const risk = parseFloat(document.getElementById('risk').value) || 0;
  const spending = parseFloat(document.getElementById('spending').value) || 0;
  const salary = isChecked('salary');
  const foreign = parseFloat(document.getElementById('foreign').value) || 0;
  const highShare = parseFloat(document.getElementById('highshare').value) || 0;
  const catShare = parseFloat(document.getElementById('catshare').value) || 0;
  const fxRisk = parseFloat(document.getElementById('fxrisk').value) || 0;
  const cashbackTax = isChecked('cashtax') ? 26.375 : 0; // Checkbox (Default an): 25 % Abgeltungsteuer + Soli
  const supShare = parseFloat(document.getElementById('supshare').value) || 0;
  const includeBonus = isChecked('startbonus');
  const reSpend = isChecked('reSpend');
  const slippage = parseFloat(document.getElementById('slippage').value) || 0;
  const salaryAmount = parseFloat(document.getElementById('salaryAmount').value) || 0;
  const taxSimple = isChecked('taxSimple');
  const freeOnly = isChecked('freeOnly');
  const curveOnly = isChecked('curveOnly');

  const results = [];
  let hiddenTax = 0, hiddenFee = 0, hiddenCurve = 0;
  for (const card of cards) {
    const belowThreshold = (card.variants || [])
      .filter(v => v.maxBalanceEur != null && portfolio >= v.maxBalanceEur)
      .map(v => `${v.tier} · ${v.path} — erst unter ${Math.round(v.maxBalanceEur * EUR_USD).toLocaleString('de-DE')} $ Depotwert nötig`);

    const opts = optionsFor(card);
    const usable = opts.map((o, i) => ({ ...o, index: i }))
      .filter(o => o.obj === null || (portfolio >= o.minEur - 0.5 && (o.maxEur == null || portfolio < o.maxEur)));
    const pool = usable.length ? usable : [{ ...opts[0], index: 0 }];

    // Tarifvarianten separat darstellen: eine eigene Karte je erreichbarer
    // Variante/Tarif (statt Auswahl per Dropdown). Die Wege zum Tarif
    // (paths, z. B. Solid/ether.fi) bleiben Auswahl an der jeweiligen Karte.
    // Ausnahme Auto-Staffeln (Krak/Wirex/Nexo): eine Karte, Stufe per Dropdown
    // wählbar, unerreichbare Stufen ausgegraut.
    const isAutoTier = opts.length > 1 && !!opts[0].autoTier;
    let expansions = pool;
    if (isAutoTier) {
      const manualPick = choiceByCard[card.name];
      const pick = pool.some(o => o.index === manualPick) ? manualPick : pool[0].index;
      expansions = [pool.find(o => o.index === pick)];
    }
    for (const chosen of expansions) {

    const fOpts = card.fundingOptions || null;
    let fIdx = fOpts ? (fundingChoice[card.name] | 0) : 0;
    if (fOpts && (fIdx < 0 || fIdx >= fOpts.length)) fIdx = 0;
    if (fOpts) fundingChoice[card.name] = fIdx;
    const fOpt = fOpts ? fOpts[fIdx] : null;

    const pOpts = card.payouts || null;
    let pIdx2 = pOpts ? (payoutChoice[card.name] | 0) : 0;
    if (pOpts && (pIdx2 < 0 || pIdx2 >= pOpts.length)) pIdx2 = 0;
    if (pOpts) payoutChoice[card.name] = pIdx2;
    const payoutOpt = pOpts ? pOpts[pIdx2] : null;

    const pathKey = card.name + '|' + (chosen.obj ? (chosen.obj.name || chosen.obj.tier || '') : '');
    let variantObj = chosen.obj;
    let pathOpts = null;
    let pathPicked = null;
    if (chosen.obj && chosen.obj.paths && chosen.obj.paths.length) {
      const usablePaths = chosen.obj.paths
        .map((p, i) => ({ p, i }))
        .filter(x => x.p.minBalanceEur == null || portfolio >= x.p.minBalanceEur - 0.5);
      const pool2 = usablePaths.length ? usablePaths : [{ p: chosen.obj.paths[0], i: 0 }];
      const manualPath = pathChoice[pathKey];
      const pIdx = pool2.some(x => x.i === manualPath) ? manualPath : pool2[0].i;
      const picked = pool2.find(x => x.i === pIdx) || pool2[0];
      pathPicked = picked.p;
      pathOpts = chosen.obj.paths.map((p, i) => ({
        index: i, label: p.path, selected: i === picked.i,
        disabled: !pool2.some(x => x.i === i),
      }));
      variantObj = {
        tier: chosen.obj.name, path: picked.p.path,
        annualFeeUsd: picked.p.annualFeeUsd, lock: picked.p.lock,
        interestAPY: picked.p.interestAPY, interestNote: picked.p.interestNote,
      };
    }

    const r = calcCard(card, portfolio, risk, spending, salary, variantObj, foreign, highShare, salaryAmount, fOpt, catShare, fxRisk, cashbackTax, supShare, includeBonus, slippage, payoutOpt, reSpend);
    r.cardName2 = card.name;
    r.pathKey = pathKey;
    r.entryId = card.name + '|' + r.tierName;
    r.pathOptions = pathOpts;
    r.pathPicked = pathPicked;
    r.fundingOptions = fOpts ? fOpts.map((o, i) => ({
      index: i, label: o.label, note: o.note || null, selected: i === fIdx,
    })) : null;
    r.payoutOptions = pOpts ? pOpts.map((o, i) => ({
      index: i, label: o.label, note: o.note || null, selected: i === pIdx2,
    })) : null;
    r.condOptions = isAutoTier
      ? opts.map((o, i) => ({
          index: i, label: o.label, note: o.note,
          disabled: !pool.some(p => p.index === i), selected: i === chosen.index, minEur: o.minEur,
        }))
      : [{ index: 0, label: chosen.label || 'automatisch', note: chosen.note || null, selected: true, minEur: chosen.minEur }];
    r.condChosen = chosen;
    r.cardName = card.name;
    if (!chosen.obj) {
      const auto = selectTier(card, portfolio);
      r.condLabel = auto.name;
      r.condReq = auto.depositNote || (auto.minBalance > 0
        ? `ab ${Math.round(auto.minBalance * EUR_USD).toLocaleString('de-DE')} $ Guthaben`
        : 'ohne Bedingung');
    } else if (chosen.autoTier) {
      r.condLabel = chosen.label;
      r.condReq = chosen.note || (chosen.minEur > 0 ? `ab ${eur0(chosen.minEur)} Guthaben` : 'ohne Bedingung');
    } else if (pathPicked) {
      r.condLabel = chosen.label;
      r.condReq = pathPicked.req
        || (pathPicked.minBalanceEur
          ? `Einlage ${Math.round(pathPicked.minBalanceEur * EUR_USD).toLocaleString('de-DE')} $ Liquid-Vault (USD-Wert, verzinst, jederzeit abziehbar)`
          : (pathPicked.annualFeeUsd
            ? `Abo ${pathPicked.annualFeeUsd.toLocaleString('de-DE')} $/Jahr`
            : (pathPicked.lock
              ? `${pathPicked.lock.amount.toLocaleString('de-DE')} ${pathPicked.lock.symbol} gestakt`
              : 'ohne Bedingung')));
    } else {
      r.condLabel = chosen.label;
      r.condReq = chosen.note || (chosen.minEur > 0
        ? `ab ${Math.round(chosen.minEur * EUR_USD).toLocaleString('de-DE')} $ Depotwert`
        : (chosen.maxEur ? `nur unter ${Math.round(chosen.maxEur * EUR_USD).toLocaleString('de-DE')} $ Depotwert` : 'ohne Bedingung'));
    }

    if (taxSimple && r.sellsCrypto) { hiddenTax++; continue; }
    if (freeOnly && (r.annualFeeEur > 0 || r.tokenLockEur > 0)) { hiddenFee++; continue; }
    if (curveOnly && r.curve !== true && r.curve !== 'caveat') { hiddenCurve++; continue; }
    if (belowThreshold.length) r.variantNote = belowThreshold.join(' · ');
    results.push(r);
    }
  }

  results.sort((a, b) => {
    let av, bv;
    if (sortKey === 'name') { av = a.name + ' ' + a.tierName; bv = b.name + ' ' + b.tierName; }
    else { av = a[sortKey] || 0; bv = b[sortKey] || 0; }
    if (typeof av === 'string') return sortDir * av.localeCompare(bv);
    return sortDir * (av - bv);
  });

  const shown = searchText
    ? results.filter(r => (r.name + ' ' + r.tierName).toLowerCase().includes(searchText))
    : results;

  const bestRow = results.reduce((best, r) => (!best || r.netY1 > best.netY1 ? r : best), null);

  const main = document.getElementById('cards');
  if (!shown.length) {
    main.innerHTML = `<div class="empty">Keine Karte gefunden${searchText ? ` für „${searchText}“` : ''}.<br>Filter oder Suche anpassen?</div>`;
  } else {
    main.innerHTML = shown.map(r => cardHtml(r, r === bestRow)).join('');
  }

  const counter = document.getElementById('row-count');
  if (counter) {
    const parts = [`${shown.length} von ${results.length} Tarifen`];
    if (hiddenTax) parts.push(`${hiddenTax} wegen Steuer-Filter ausgeblendet`);
    if (hiddenFee) parts.push(`${hiddenFee} mit Gebühr/Staking`);
    if (hiddenCurve) parts.push(`${hiddenCurve} ohne Cashback über Curve oder nicht hinterlegbar`);
    if (searchText) parts.push(`Suche: „${searchText}“`);
    counter.textContent = parts.join(' · ');
  }

  document.querySelectorAll('.sort-btn').forEach(btn => {
    const active = btn.dataset.sort === sortKey;
    btn.classList.toggle('active', active);
    btn.textContent = btn.dataset.label + (active ? (sortDir === -1 ? ' ↓' : ' ↑') : '');
  });

  // Offene Details wiederherstellen und Änderungen merken.
  main.querySelectorAll('details.more').forEach(d => {
    const name = d.dataset.card;
    if (openCards.has(name)) d.open = true;
    d.addEventListener('toggle', () => {
      if (d.open) openCards.add(name); else openCards.delete(name);
    });
  });
}

function cardHtml(r, isBest) {
  const feeSub = feeSubLabel(r);
  const neg = r.netY1 < 0;
  const open = openCards.has(r.entryId || r.name) ? ' open' : '';

  const selects = [];
  if (r.pathOptions && r.pathOptions.length > 1) {
    selects.push(`<div><label>Weg zum Tarif</label>
      <select class="cond-select" data-path="${r.pathKey || r.cardName2}" title="Wie der Tarif erreicht wird — die Karte wird neu gerechnet">${r.pathOptions.map(o => `<option value="${o.index}"${o.selected ? ' selected' : ''}${o.disabled ? ' disabled' : ''}>${o.label}${o.disabled ? ' (nicht erreichbar)' : ''}</option>`).join('')}</select>
      ${r.condReq ? `<div class="cond-req">${r.condReq}</div>` : ''}</div>`);
  }
  if (r.condOptions && r.condOptions.length > 1) {
    selects.push(`<div><label>Tarif / Variante</label>
      <select class="cond-select" data-card="${r.cardName}" title="Weg wählen — die Karte wird neu gerechnet">${r.condOptions.map(o => `<option value="${o.index}"${o.selected ? ' selected' : ''}${o.disabled ? ' disabled' : ''}>${o.label}${o.disabled ? ' (nicht erreichbar)' : ''}</option>`).join('')}</select>
      ${r.condReq ? `<div class="cond-req">${r.condReq}</div>` : ''}</div>`);
  }
  if (r.fundingOptions && r.fundingOptions.length > 1) {
    selects.push(`<div><label>Einzahlungsweg</label>
      <select class="cond-select" data-funding="${r.cardName2}" title="Einzahlungsweg wählen — Kosten werden abgezogen">${r.fundingOptions.map(o => `<option value="${o.index}"${o.selected ? ' selected' : ''}>${o.label}</option>`).join('')}</select>
      ${r.fundingCostEur > 0 ? `<div class="cond-req">− ${eurPlain(r.fundingCostEur)} €/Jahr</div>` : (r.fundingNote ? `<div class="cond-req">${r.fundingNote}</div>` : '')}</div>`);
  }

  if (r.payoutOptions && r.payoutOptions.length > 1) {
    const selNote = (r.payoutOptions.find(o => o.selected) || {}).note || '';
    selects.push(`<div><label>Cashback-Auszahlung</label>
      <select class="cond-select" data-payout="${r.cardName2}" title="Auszahlungswährung wählen — die Karte wird neu gerechnet">${r.payoutOptions.map(o => `<option value="${o.index}"${o.selected ? ' selected' : ''}>${o.label}</option>`).join('')}</select>
      ${selNote ? `<div class="cond-req">${selNote}</div>` : ''}</div>`);
  }

  const detail = (k, v) => v ? `<div><div class="k">${k}</div><div class="v">${v}</div></div>` : '';

  const lockHtml = r.tokenLockEur > 0
    ? `${fmtEur(r.tokenLockEur)}${r.lockAmount && r.lockSymbol ? `<span class="sub">${Math.round(r.lockAmount).toLocaleString('de-DE')} ${coinLink(r.lockSymbol)}</span>` : ''}`
    : null;
  const reserveHtml = r.riskReserveEur > 0 ? `<span class="sub">Reserve ${fmtRisk(r.riskReserveEur)}</span>` : '';
  const logoHtml = r.logoUrl ? `<img class="card-logo" src="${r.logoUrl}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : (r.logoDomain ? `<img class="card-logo" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(r.logoDomain)}&sz=128" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '');
  const pct1 = v => v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' %';
  const pct2 = v => v.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' %';
  const monthlyPctHtml = r.returnMonthlyPct != null ? ` · ${pct2(r.returnMonthlyPct)} aufs Portfolio` : '';
  const monthlyHtml = r.returnMonthlyEur != null ? `<div class="net-sub">≈ ${eur0(r.returnMonthlyEur)} pro Monat${monthlyPctHtml}</div>` : '';
  const returnParts = [];
  if (r.returnMonthlyPct != null && r.returnAnnualEffPct != null) returnParts.push(`${pct2(r.returnMonthlyPct)}/Monat aufs Portfolio · ${pct1(r.returnAnnualEffPct)}/Jahr (Zinseszins)`);
  if (r.returnSpendingPct != null) returnParts.push(`${pct1(r.returnSpendingPct)} vom Umsatz`);
  const returnHtml = returnParts.length ? `<div class="net-sub">Return: ${returnParts.join(' · ')}</div>` : '';

  return `<article class="card${isBest && r.netY1 > 0 ? ' best' : ''}">
    <div class="card-top">
      <div>
        <div class="card-name">${logoHtml}<a href="${r.url}" target="_blank" rel="noopener">${r.name}</a>${r.tierName ? `<span class="tier-name">· ${r.tierName}</span>` : ''}</div>
        ${r.depositNote ? `<div class="tier">${r.depositNote}</div>` : ''}
        <div><span class="pill">${r.cashbackCurrency}</span></div>
      </div>
      <div class="net">
        <div class="net-big${neg ? ' neg' : ''}">${fmtEur(r.netY1, true)}</div>
        ${monthlyHtml}
        ${returnHtml}
      </div>
    </div>

    <div class="breakdown">
      <span>Cashback <b>${eur0(r.cashbackBruttoEur)}</b></span>
      <span>Gebühren/FX <b class="${r.feesEur > 0 ? 'neg' : ''}">− ${eur0(r.feesEur)}</b></span>
      ${r.riskReserveEur > 0 ? `<span>Risiko-Reserve <b class="neg">− ${eur0(r.riskReserveEur)}</b></span>` : ''}
      ${r.fxRiskEur > 0 ? `<span>Währungsrisiko <b class="neg">− ${eur0(r.fxRiskEur)}</b></span>` : ''}
      ${r.cashbackTaxEur > 0 ? `<span>Steuer Cashback <b class="neg">− ${eur0(r.cashbackTaxEur)}</b></span>` : ''}
      ${r.payoutRiskEur > 0 ? `<span>Tokenrisiko Cashback <b class="neg">− ${eur0(r.payoutRiskEur)}</b></span>` : ''}
      ${r.lockYieldNetEur > 0 ? `<span>Lock-Ertrag <b>+ ${eur0(r.lockYieldNetEur)}</b></span>` : ''}
      ${r.bonusEur > 0 ? `<span>Startbonus <b>+ ${eur0(r.bonusEur)}</b></span>` : ''}
      ${r.interestEur > 0 ? `<span>Zins <b>+ ${eur0(r.interestEur)}</b></span>` : ''}
    </div>

    ${selects.length ? `<div class="selects">${selects.join('')}</div>` : ''}

    <details class="more" data-card="${r.entryId || r.cardName2}"${open}>
      <summary>Details &amp; Hinweise</summary>
      <div class="detail-grid">
        ${detail('Cashback / Jahr', `${fmtEur(r.cashbackBruttoEur)}<span class="sub">${r.cashbackRateDisplay}${r.cashbackFactorPct && r.cashbackFactorPct < 1 ? ` · ${Math.round(r.cashbackFactorPct * 100)} % Wert` : ''}</span>`)}
        ${detail('Startbonus (nur Jahr 1)', r.bonusEur ? `<span class="bonus">${r.bonusEur.toLocaleString('de-DE', { maximumFractionDigits: 2 })} €</span>${r.bonusNote ? `<span class="sub">${r.bonusNote}${r.bonusDealUrl ? ` · <a class="coin-link" href="${r.bonusDealUrl}" target="_blank" rel="noopener">mydealz-Deal ↗</a>` : ''}</span>` : ''}` : null)}
        ${detail('Token-Lock', lockHtml ? lockHtml + reserveHtml + (r.lockYieldEur > 0 ? `<span class="sub">Ertrag +${eurPlain(r.lockYieldEur)} €/Jahr${r.lockSymbol === 'FUSE' ? ' (geschätzt)' : ''}, nach Tokenrisiko im Netto</span>` : '') : null)}
        ${r.usdDenominated ? detail('Währungsrisiko USD', `− ${eur0(r.fxRiskEur)}<span class="sub">${pct1(r.fxRiskPct)}/Jahr auf ${['Cashback', r.usdFloatEur > 0 ? `Ø Float ${eur0(r.usdFloatEur)}` : null, r.usdMinBalanceEur > 0 ? `Einlage ${eur0(r.usdMinBalanceEur)}` : null].filter(Boolean).join(' + ')} (Basis ${eur0(r.fxRiskBaseEur)}, EUR/USD-Schwankung)</span>`) : ''}
        ${r.taxableCashback ? detail('Steuerabzug Cashback', `− ${eur0(r.cashbackTaxEur)}<span class="sub">${pct1(r.cashbackTaxPct)}/Jahr auf Saveback — Verkauf des Sparplans später nur auf den Gewinn, nicht auf den Cashback-Betrag</span>`) : ''}
        ${detail('Gebühren + FX', fmtEur(r.feesEur) + (feeSub ? `<span class="sub">${feeSub}</span>` : ''))}
        ${detail('Zins Portfolio', fmtEur(r.interestEur) + (r.interestNote ? `<span class="sub">${r.interestNote}</span>` : ''))}
        ${detail('Return pro Monat', r.returnMonthlyEur != null ? `${eur0(r.returnMonthlyEur)}${r.returnMonthlyPct != null ? `<span class="sub">${pct2(r.returnMonthlyPct)}/Monat aufs Portfolio</span>` : ''}` : null)}
        ${detail('Return Jahr (Zinseszins)', r.returnAnnualEffEur != null ? `${eur0(r.returnAnnualEffEur)}<span class="sub">${pct1(r.returnAnnualEffPct)}/Jahr aufs Portfolio (Monats-Netto wiederangelegt)</span>` : null)}
        ${r.categoryRate != null ? detail('Bonus-Kategorie', `${pct1(r.categoryRate * 100)} auf ${r.categoryLabel || '—'}<span class="sub">Anteil Bonus-Kategorien: ${r.categorySharePct} % deines Umsatzes (Rest Basisrate)</span>`) : ''}
        ${r.supermarketRate != null ? detail('Supermärkte', `${pct1(r.supermarketRate * 100)} im Supermarkt<span class="sub">Anteil Supermärkte: ${r.supermarketSharePct} % deines Umsatzes (Rest Basisrate/Kategorie)</span>`) : ''}
        ${detail('Einzahlung', r.fundingOptions && r.fundingOptions.length <= 1
          ? `${(r.fundingOptions && r.fundingOptions[0]) ? r.fundingOptions[0].label : (r.funding || '—')}${r.fundingCostEur > 0 ? `<span class="sub">− ${eurPlain(r.fundingCostEur)} €/Jahr</span>` : ''}`
          : null)}
        ${detail('Bedingung', !(r.pathOptions && r.pathOptions.length > 1) && !(r.condOptions && r.condOptions.length > 1)
          ? `${r.condLabel}${r.condReq ? `<span class="sub">${r.condReq}</span>` : ''}` : null)}
        ${r.earn ? `<div class="full"><div class="k">Earn &amp; Co. (nicht eingerechnet, Geld gebunden)</div><div class="v">${r.earn}</div></div>` : ''}
        ${r.notes || r.variantNote || r.curveNote ? `<div class="full"><div class="k">Hinweise</div><div class="v notes">${r.notes || ''}${r.variantNote ? `<br>${r.variantNote}` : ''}${r.curveNote ? `<br>${r.curveUrl ? `<a class="coin-link" href="${r.curveUrl}" target="_blank" rel="noopener">${r.curveNote} ↗</a>` : r.curveNote}` : ''}</div></div>` : ''}
      </div>
    </details>
  </article>`;
}

// === STEUERUNG: Suche + Sortier-Buttons ===

const searchEl = document.getElementById('search');
searchEl.addEventListener('input', () => {
  searchText = searchEl.value.trim().toLowerCase();
  render();
});

document.querySelectorAll('.sort-btn').forEach(btn => {
  btn.dataset.label = btn.textContent.trim();
  btn.addEventListener('click', () => {
    const key = btn.dataset.sort;
    if (sortKey === key) sortDir *= -1;
    else { sortKey = key; sortDir = (key === 'name') ? 1 : -1; }
    render();
  });
});
"""

TAIL = r"""
</script>
</body>
</html>
"""

out = HEAD + data + "\n\n" + calc + "\n" + RENDER + "\n" + inputs + "\n\n" + prices + "\n\n// Init\nfunction safeRender() {\n  try { render(); } catch (err) {\n    const el = document.getElementById('cards');\n    if (el) el.innerHTML = `<div class=\"empty\" style=\"color:var(--red)\">Fehler beim Aufbau: ${err && err.message ? err.message : err}</div>`;\n    console.error(err);\n  }\n}\n\napplyTokenPrices();\nsafeRender();\nloadTokenPrices();\n" + TAIL

target = "index.html"
open(target, "w", encoding="utf-8").write(out)
print("geschrieben:", target, len(out), "Zeichen")
