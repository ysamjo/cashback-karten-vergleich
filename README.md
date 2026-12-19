# cashback-karten-vergleich

Statische HTML-Seite zum Vergleichen von Cashback-Karten — Krypto- und klassische Karten in einem Rechner (Cashback, Gebühren, Token-Risiko).

## Eingaben
- **Portfolio (€)** — Potentiell verfügbares Kapital (Default 0 €; nur erreichbare Tarife/Varianten werden als eigene Karten gezeigt)
- **Risikoabschlag auf Coin (Dropdown je Eintrag)** — kein globaler Regler mehr. Jeder Eintrag mit Token-Lock oder Token-Cashback hat ein Dropdown „Risikoabschlag auf Coin <SYMBOL>". Default = gemessene annualisierte Volatilität der letzten 365 Tage (CoinGecko, Stand 16.12.2026) ÷ 2: FUSE 49 %, ETHFI 47 %, WPAY 53 %, NEXO 25 %, CRO 28 %, BTC 24 %, XPL 63 %. **COCA hat keinen Kurs** (nicht gelistet) → 50 % Standard. Wertpapier-Cashback (Trade Republic Saveback, eToro StockBack) läuft als `AKTIEN` mit geschätzter Vol 16 % → 8 % (kein Kurs, im Dropdown anpassbar). Bitpanda zahlt im Zahl-Asset → als BTC gerechnet (`cashbackTokenSymbol`, Dropdown anpassbar). Der Wert ist änderbar (0–100 % in 5er-Schritten) und gilt für Lock-Abschlag und Token-Cashback des Eintrags
- **Monatliche Ausgaben (€)** — Kartenumsatz/Monat
- **Netto-Gehalt / Monat (€)** — Feld direkt an der „Salary Match“-Checkbox, nur für Krak Salary Match (es zählt das **Netto-Gehalt**, nicht brutto), geprüft am 13.12.2026 gegen die Krak-Support-Seite: Satz 0,25/0,5/0,75/1 % je Guthaben-Tier, **Mindestgehalt 2.500 €/Monat** (harte Schwelle, darunter null), **max. 25.000 € anrechenbar**, Cap **250 €/Monat bzw. 3.000 €/Jahr**. Gilt u. a. in Deutschland (nicht in FR/IE/IT/NL/ES/LI); P2P- und Eigenüberweisungen zählen nicht.
- **Anteil hohe Einkäufe am Umsatz (%)** — Anteil des Umsatzes, der auf Einkäufe über 500 € entfällt (Default 0); nur für Karten mit Deckel je Transaktion relevant (Solid: 500 $ ≈ 431 € je Einkauf, ab 26.12.2026). Hohe Einkäufe werden als 1.000-€-Einkäufe gerechnet (nur erste 500 $ cashback-fähig)
- **Anteil KI-Tools (%)** — Anteil des Umsatzes für KI-/Dev-Tools (Default 0 % = nur Basisrate). Bonus-Kategorien sind bewusst auf KI-Tools beschränkt; pro Karte über `aiRate` hinterlegt (MiniPay: 5 % auf KI-/Dev-Tools, sonst Basisrate 2 %); der Prozentwert wird als Anteil am Umsatz gewichtet, danach greift der Monats-Cap. Andere Sonderkategorien bleiben Hinweis, weil zu fragmentiert und nicht als feste Rate planbar (Bleap 3 % Fahrten/Lieferdienste und 20 % auf Abos, SumUp bis 5 % bei teilnehmenden Händlern inkl. Supermärkte 2 %, MiniPay 5 % auch auf Reisen, Instabank wechselnde Monatskategorie)
- **Slippage Krypto-Einzahlung (%)** — Spread beim Kryptokauf für die Einzahlung (Default 0,2 %); greift nur, wenn an der Karte der Einzahlungsweg Krypto gewählt ist (`crypto: true` am Funding-Eintrag) und wird auf den Jahresumsatz als Einzahlungspreis gerechnet. Wer vorhandene Coins überweist statt zu kaufen: 0 %. Beispiel Stablecoin-Weg (SEPA zu Coinbase, dort in EURC/USDC tauschen, schicken): SEPA kostenlos, EUR→EURC/USDC im Orderbuch quasi ohne Spread (Simple Convert teurer), nur kleine Netzwerkgebühr — zusammen ~0,1–0,3 % statt pauschal 1 %
- **Risiko-Reserve** — Lock × Token-Abschlag wird in **jedem Jahr** abgezogen, aber auf den jeweils verbleibenden Restwert (der Lock schrumpft mit dem Abschlag: Jahr 1 voll, Jahr 2 auf 1 − Abschlag usw.); Lock-Ertrag ab Jahr 2 ebenfalls nur auf dem Restwert; nur der Startbonus ist einmalig. Derselbe Abschlag läuft auf Token-Cashback (CRO, ETHFI, XPL, BTC, NEXO, FUSE) sowie Wertpapier-Cashback (AKTIEN, Bitpanda BTC). **Anzeige rechts oben** pro Karte: groß **Cashback / Jahr inkl. Willkommensprämien** (= Netto Jahr 1 nach allen Kosten), darunter **% pro Monat** (dasselbe Netto ÷ 12 aufs eingesetzte Kapital, inkl. aller Kosten) und **% pro Jahr mit Zinseszins** ((1+Monatsrate)^12 − 1) plus % vom Umsatz. **Eingesetztes Kapital** = Portfolio + Lock-Kapital, das nicht aus dem Portfolio kommt (feste Token-Stakes wie COCA/CRO/FUSE/ETHFI); Prozent-Locks (Wirex/Nexo) stecken schon im Portfolio und werden nicht doppelt gezählt
- **Auslandsanteil (%)** — Anteil der Zahlungen in Nicht-Euro; nur darauf greift die **FX-Gebühr** (`Jahresumsatz × Auslandsanteil × FX-Satz`, Default 0 %). In **Gebühren/FX** fließen außerdem Abo/Jahresgebühr, Spread bei Krypto-Verkauf pro Zahlung (z. B. Bitpanda 1,49 %), pauschale Kaufgebühr (z. B. Tria 0,5 %), Einzahlungskosten (inkl. Krypto-Slippage) und ggf. Kreditzins (Nexo) ein.
- **Währungsrisiko USD (%)** — Abschlag pro Jahr auf USD-Cashback + Ø halber Monatsumsatz (laufender USD-Karten-Float) + USD-Mindesteinlage bei Karten mit Pflichteinlage in USD (`usdDenominated`: Wirex One, Tria, OKX, BitMart, MiniPay; `usdMinBalance`: Wirex One, BitMart). Zusätzlich greift es auf jedes Cashback in USD-Stablecoin (USDC/USDT/USDG/USD) auch ohne USD-Karte — z. B. Bleap (USDC), Bybit Auto-Cashback USDC, COCA mit USDC-Auszahlung (Payout-Flag `usd`); dort nur aufs Cashback, ohne Float. Default 3 % = gemessene EUR/USD-Volatilität der letzten 365 Tage (Frankfurter/ECB, 17.12.2025–16.12.2026: 6,7 %) ÷ 2. 2025 lag die Volatilität bei 9,4 % (Spanne 16,1 %, USD in Euro −12,2 %)
- **Umwandlung Token→EUR (%)** — Spread/Gebühr beim Verkauf des Cashback-Tokens in Euro, Default 1 %. Greift nur bei Token-Cashback (CRO, ETHFI, XPL, BTC, NEXO, FUSE, AKTIEN, Bitpanda BTC), auf den Brutto-Cashback gerechnet
- **Steuer auf Token-Cashback (%)** — Default 0 % (Kaufpreisminderung, kein Zufluss). Nach § 23 EStG fällt Steuer nur auf den Veräußerungsgewinn an: Wert bei Gutschrift = Anschaffungskosten, bei sofortiger Umwandlung ~0 Gewinn; nach 1 Jahr Haltefrist steuerfrei, Freigrenze 1.000 €/Jahr. Persönlichen Satz eintragen, wenn der Zufluss als Einkünfte behandelt wird
- **Checkbox „Steuerabzug auf Cashback"** (Default an) — zieht 26,375 % (25 % Abgeltungsteuer + Soli) vom Brutto-Cashback pro Jahr ab, nur bei `taxableCashback` (Trade Republic Saveback und eToro StockBack). Diese Cashbacks werden bei Gutschrift als Kapitalertrag versteuert (Abzug, nur Netto wird investiert); beim späteren Verkauf wird nur der Kursgewinn über dem investierten Netto-Betrag versteuert — nicht der Cashback-Betrag noch einmal. Checkbox abschalten, wenn der Sparerpauschbetrag noch frei ist (dann faktisch 0 %)
- **Checkbox „Startboni einrechnen"** (Default an) — einmalige Willkommensprämien (Startbonus) zählen mit in die Jahressumme (Netto Jahr 1); ausgeschaltet zählen sie nicht mit (Netto = wiederkehrendes Ergebnis)
- **Checkbox „Cashback wieder ausgeben"** (Default an) — rechnet den Re-Spending-Effekt ein, wenn das monatliche Cashback (sowie ggf. der Krak Salary-Match-Bonus) selbst wieder über die Karte ausgegeben wird (Fixpunkt `c = f(S + B + c)`, d. h. `r / (1 - r)` statt `r`, inkl. Cap- und Bänder-Prüfung; bei 8 % werden so z. B. ~8,7 %). Ausgenommen (`canRespend: false`) sind Karten mit Lock, Sparplan oder nicht direkt ausgebaren Punkten (Trade Republic, eToro, Amazon Visa, PAYBACK, Amex, Revolut, Magenta Pay, Instabank, Bybit Rewards Market). Der Re-Spend-Umsatz erhöht die Basis von FX, Spread, Kaufgebühr, Einzahlungskosten und USD-Float
- **Filter „Nur steuer-einfach"** — blendet Karten aus, bei denen für die Zahlung Krypto gekauft oder verkauft wird (`sellsCrypto` am Karten- oder Variantenobjekt; potenzielle steuerliche Implikationen)
- **Filter „Ohne laufende Gebühren"** — blendet Zeilen mit Abo/Jahresgebühr aus (`annualFeeEur > 0`)
- **Filter „Ohne Staking"** — blendet Zeilen mit Token-Commitment über 3 Monate aus (`lockMonths > 3`). Staking ist definiert als Bindung länger als 3 Monate: Solid FUSE-Lock 12 Monate, Crypto.com CRO-Lock 12 Monate, Plasma One XPL-Lock 12 Monate. Ohne Lockup (ether.fi ETHFI „no lockups", Wirex WPAY, Nexo NEXO) und COCA (Lock für die Dauer der Mitgliedschaft, 30 Tage Cooldown) zählen nicht als Staking
- **Sortierung** — per Auswahl oben: Netto Jahr 1 (Default), laufender Ertrag ab Jahr 2, Gesamtertrag 3/5 Jahre, niedrigste Gebühren oder alphabetisch. Die „beste Karte“-Hervorhebung und die Empfehlungsleiste (höchstes Jahresnetto, ohne Jahresgebühr, ohne Token-Lock, mit Curve, ohne Kryptoverkauf, ohne modellierten Risikoabschlag) richten sich immer nach dem höchsten positiven Netto der **sichtbaren** Ergebnisse — unabhängig von Sortierung und Suche. Die Anzeige ist eine Kartenliste (keine Tabelle): pro erreichbarem Tarif/einer Variante eine eigene Karte mit Tarifname prominent im Titel (z. B. „Solid · Ultra“), rechts oben „Cashback / Jahr“ groß (inkl. Startbonus, darunter Ertrag ab Jahr 2), % aufs Kapital/Jahr und % vom Umsatz getrennt, Aufschlüsselung darunter, alle Details (Token-Lock mit Break-even und Lock-Szenarien, Reserve, Zins, Earn, Hinweise, Curve) aufklappbar unter „Details & Hinweise“. Suche filtert nach Karten- und Tarifname; die Wege zum Tarif (z. B. Solid/ether.fi: Einlage/Abo/Lock) bleiben Auswahl an der jeweiligen Karte. Karten mit `unavailable: true` (Ethena Pay) werden ausgegraut am Ende der Liste gezeigt, nie als beste markiert und von den Filtern nicht ausgeblendet. Nicht erreichbare Tarife erscheinen nur mit dem Filter „Nicht erreichbare Tarife anzeigen“ — dann ausgegraut mit Mindestportfolio/fehlendem Kapital und ohne Ranking-Berücksichtigung (strikte Prüfung, kein stiller Fallback auf den ersten Tarif).
- **Risikoprofil (Szenario)** — globaler Faktor auf die Volatilität (Ohne 0×, Optimistisch 0,25×, Ausgewogen 0,5× Default, Vorsichtig 0,75×, Stress 1×, Individuell = Dropdowns je Karte maßgeblich). Das ist ein bewusst gewählter Szenarioparameter, keine Verlustprognose; der Risikoabschlag wird entsprechend als „angenommener Wertverlust, keine Gebühr, keine Kursprognose“ ausgewiesen. Pro Karte stehen außerdem Break-even-Kursverlust des Token-Locks und isolierte Lock-Szenarien (−25 %/−50 %/−75 %) in den Details. Jahr 1 und Folgejahre werden getrennt gezeigt (Startbonus nur Jahr 1; dazu 3-/5-Jahres-Summen und Durchschnitte).
- **Salary Match** — aktiviert den Krak-Bonus (rechnet auf das **Netto-Gehalt**, nicht auf den Umsatz); Netto-Gehalt direkt an der Checkbox eingeben — tippen aktiviert die Checkbox gleich mit

## Karten (Stand 17.12.2026)
Krak (Kraken), Wirex One, Nexo, ether.fi, Solid, Bybit, Trade Republic, Bitpanda Card, eToro Visa, Bleap, Crypto.com, C24, N26, Tria, Plasma One, Invity, COCA, Revolut, SumUp, Magenta Pay, Amazon Visa, PAYBACK Visa, PAYBACK Amex, Amex Green, Amex Gold, Amex Platinum, Advanzia Mastercard Gold, TF Bank Mastercard Gold, Ethena Pay (nicht verfügbar, ausgegraut), Tangem Pay (nicht verfügbar, ausgegraut), Instabank, OKX, BitMart, Coinbase

## Lokal testen
`index.html` im Browser öffnen (`file://`).

Automatisierte Tests der Review-Helfer (Eligibility, Best-Karte/Empfehlungen, Risikoprofile, Break-even/Szenarien, Folgejahre, Kennzahlen, Debounce, Eingabevalidierung, Formatierung) laufen ohne Build mit dem Node-Test-Runner:

```sh
node --test tests/review.test.js
```

## Review-Umsetzung (Dezember 2026)
Umgesetzt in der bestehenden Single-File-Struktur: strikte Tarif-/Weg-Eligibility statt Fallback auf den ersten Tarif (§3.1), `getBestCard(shown)` + Empfehlungsleiste (§3.2/3.3), Risikoprofile und ehrliche Risiko-Wortlaute (§4), Break-even und Lock-Szenarien (§4.2/4.3), Jahr 1 vs. Folgejahre inkl. Sortierung (§5), Kapital-/Umsatzrendite getrennt und Zinseszins nur als hypothetisches Wiederanlage-Szenario in den Details (§6), Debounce plus Berechnungscache (Suche/Sortierung rechnen nicht neu) (§7), zentrale geklemmte Eingaben + Anteils-Warnung (§8), zentrale `Intl`-Formatierung (0 € ≠ null) (§9), Kursalter je Token und ehrliche Stand-Angaben (Konditionen ≠ Deploy-Zeit) (§10), `textContent` für Suchtext/Fehler (§11), Steuer als Modellannahme formuliert (§12), `calcCard` mit Objektparameter und reine, getestete Helfer (§13/§17).

Bewusst (noch) nicht umgesetzt: Aufteilung in `css/`+`js/`-Module und Karten-Kombinationsrechner/Favoriten/CSV-Export (§13.1/§15) — die Single-File-Struktur bleibt für GitHub Pages ohne Build funktionsfähig; lokale Logos statt Google-Favicons (§16, Rechteklärung offen); Prüfdatum je Karte (§10.3, folgt mit der nächsten Konditionen-Prüfung je Karte).

## Auf GitHub Pages veröffentlichen
1. Repo nach GitHub pushen
2. Settings → Pages → Source: `main` / root
3. URL: `https://ysamjo.github.io/cashback-karten-vergleich/`

## Weitere Karten (13.12.2026)
- **Trade Republic** — 1 % Saveback (Cap 15 €/Monat) bzw. 2 % bei Krypto-Zahlung (Cap 30 €/Monat), Pflicht: ≥ 50 €/Monat Sparplan, 2,5 % Zins aufs Guthaben; Saveback ist ein Wertpapier-Sparplan → `AKTIEN`-Risikoabschlag (geschätzt 8 %).
- **Bitpanda Card** — 1 % nur bei Krypto-Zahlung, kein Cap, ~1,49 % Spread (`spreadPct`, fällt auf jeden Umsatz an), ATM 2 % (min. 2 €); Cashback im Zahl-Asset → als BTC (24 %) gerechnet (`cashbackTokenSymbol`).
- **eToro Visa** — 3 % (Platinum, Cap 25 $) / 4 % (Platinum+/Diamond, Cap 50/100 $) als StockBack in Aktien, 12 Monate Sperre; StockBack → `AKTIEN`-Risikoabschlag (geschätzt 8 %). Der Club-Status ist **kostenlos ab Depotwert** (Platinum ~25k $, Platinum+ 50k $, Diamond 250k $); unterhalb der Schwelle greift das „Unlocked"-Abo (4,99 €/Monat, ~60 €/Jahr) — die Abo-Zeile wird ab 25k $ automatisch ausgeblendet (`maxBalanceEur`).
- **Crypto.com** — Cashback in CRO mit Monatsband: Ruby 1,5 % bis 750 $, Jade 2,5 % bis 1.500 $, Icy 3,5 % bis 3.000 $ (+0,5 %), Obsidian 4,5 % bis 5.000 $ (+1 %); Stufe per Abo (39,90 / 249,90 €/Jahr) oder 12-Monats-CRO-Lock (`lockEurValue`: 450 / 4.500 / 45.000 / 450.000 €), FX 0,2 % (Icy/Obsidian 0 %). Midnight ist gratis ohne Cashback.
- **Bleap** — 1 % in USDC bis 3.000 €/Monat (Cap 30 €/Monat), 3 % Fahrten/Lieferdienste, 20 % auf ausgewählte Abos; 0 % FX und 0 % Umwandlung; ATM frei bis 400 €/Monat; Auszahlung erst ab 200 € Alltagsumsatz/30 Tage. Self-Custody, SEPA über eigene IBAN (Monerium); Cashback in USDC → EUR/USD-Risiko aufs Cashback.
- **Magenta Pay** (Telekom, ehem. payzy) — 1 % in Coins (100 Coins = 1 €), kein Cap, FX 2,5 % (max. 7,50 € je Zahlung), nur virtuelle Visa Debit.
- **Bybit (EU)** — Cashback als Punkte mit EUR-Wert (5 Punkte/€; Auto-Cashback 0,002 €/Punkt = 1 %, Einlösung im Rewards Market: 13.000 Punkte = 30 € ⇒ effektiv ~1,15 %, hier gerechnet). Komplett in EUR führbar (SEPA, Zahlung aus EUR-Guthaben, kein Krypto-Verkauf), 0,5 % FX nur fremdwährungsseitig.
- **SumUp Privatkonto** (seit Juli 2026, E-Geld ohne Einlagensicherung) — 0,5 % auf sonstige Kartenzahlungen, bis 5 % bei teilnehmenden SumUp-Händlern (Supermärkte 2 %, nur Hinweis — Bonus-Kategorien beschränkt auf KI-Tools), max. 10 € Cashback/30 Tage (`monthlyCapEur`), kostenlos, kein FX-Entgelt.
- **C24** (Smart/Plus/Max) — 0,05 % / 0,5 % bis 12 €/Monat / 1 % bis 24 €/Monat Basis-Cashback (danach 0,1/0,2 % — hier nur bis Cap), 0 / 5,90 / 9,90 € Monatsgebühr, 1 % Zinsen aufs Girokonto (alle Modelle, separat als „Zins Portfolio“ ausgewiesen), Reise-Cashback 3 % (Max 10 % einmal jährlich) nicht eingerechnet.
- **N26** (Standard/Smart/Go/Metal/Aura) — **keine echte Kreditkarte**, sondern Debit-Mastercard (sofortige Belastung, keine Teilzahlung), hier wegen des Cashbacks mitgeführt: nur **Aura** (55 €/Monat = 660 €/Jahr) gibt 3 % auf qualifizierte Kartenzahlungen, gedeckelt bei 20 €/Monat (240 €/Jahr), ohne Bargeld/Krypto/Gaming/Überweisungen; Go/Metal haben nur einen zeitlich begrenzten 1-%-Reise-Cashback außerhalb EWR/UK/CH (Aktion max. 12 Monate, Opt-in) — nicht eingerechnet; Standard 0 €, Smart 4,90 €, Go 9,90 €, Metal 16,90 €/Monat ohne Basis-Cashback; Kartenzahlung weltweit 0 % FX, Bargeld in Fremdwährung 1,7 % (Standard/Smart) bzw. 0 % (ab Go); Aura-Extras (Amazon Prime, Google AI Pro, NordVPN, Lounges, Versicherungen, 15 Trades/Monat, eSIM) nicht eingerechnet.
- **Tria** (Lite/Pro/Max, self-custodial Visa via Rain) — Bänder: Lite 1,5 % bis $1.000/Monat dann 0,5 %, Pro 4,5 % bis $1.000 dann 1 %, Max 6 % bis $2.000 dann 1 % (USDT); Mitgliedschaft $20/$109/$250 pro Jahr; dazu 0,5 % Kaufgebühr auf jeden Umsatz (`spendFeePct`, in Gebühren) und 1 % FX fremdwährungsseitig.
- **Plasma One** (Standard/Premium/Platinum, XPL-Cashback) — Bänder: Standard 1 % bis $500 dann 0,1 % (frei), Premium 2 % bis $1.000 / 1 % bis $2.000 / 0,25 % danach ($600/Jahr oder 40.000 XPL für 12 Monate), Platinum 3 % bis $3.000 / 2 % bis $10.000 / 1 % danach ($2.500/Jahr oder 200.000 XPL für 12 Monate, Stand 05.12.2026); zeitlich begrenzte Boosts (eBay 10 %, Apple/Reisen bis 20 %) nicht eingerechnet.
- **Invity** (Basis/Regelmäßig/Häufig/Extra) — Cashback in BTC: ohne Investition 0 % + 4 €/Monat; ab 240 €/Monat Auto-Investment 1 % auf Ausgaben bis 500 €/Monat (Häufig ab 480 € bis 1.000 €, Extra ab 960 € bis 2.000 €), keine Gebühr. Die 1,5-%-Aktion lief nur bis 30.11.2026.
- **COCA** (Starter bis Elite) — Cashback 1/3/4/5/6/8 % unbegrenzt verdient, aber Claim-Capacity $15/$25/$35/$60/$140/$350 pro Monat gedeckelt (hier als `cap` gerechnet; Booster möglich); höhere Stufen nur mit gestakten COCA (300 bis 30.000, Lock-Reserve über Tokenrisiko, Kurs ~1,55 $ angesetzt); 0 % Zinsen auf EUR/EURC (5 % APY nur auf USD-Balance, hier nicht angerechnet); FX-Markup beobachtet ~1,9 %.
- **Revolut** (Standard/Plus/Premium/Metal/Ultra) — RevPoints: 1 Punkt pro 10/10/4/2/1 €; ohne festen Euro-Wert, hier mit 1 Cent/Punkt gerechnet (0,1/0,1/0,25/0,5/1 %); Abo-Jahrespreise 0/29,99/89/155/650 € (Ultra Einführungspreis).
- **Amazon Visa** (Openbank Pay) — 1 Amazon-Punkt je 1 € bei Amazon.de (1 %), 1 Punkt je 2 € sonst (0,5 %), 0 € Jahresgebühr, 1,5 % FX, Teilzahlung voreingestellt (18,25 % eff.). Die 50-€-Startgutschrift endete am 09.12.2026 und ist nicht eingerechnet.
- **PAYBACK Visa** — 1 Punkt je 5 € (0,2 %), 29 €/Jahr, dafür 0 % FX und weltweit kostenlos Bargeld.
- **PAYBACK Amex** — 1 Punkt je 3 € ≈ 0,33 %, 0 € Gebühr, 2 % FX; Referenz für klassische Punktekarten.
- **Amex Green / Gold** — 1 MR-Punkt je € ≈ 0,5 %, 2 % FX; Green 55 €/Jahr, Gold 240 €/Jahr (trägt sich nur über die ~450 € Reise-/Shopping-Guthaben).
- **Amex Platinum** — 1 MR-Punkt je € (~0,5 %), 720 €/Jahr (60 €/Monat), 2 % FX; Reise-/Versicherungsleistungen und Guthaben (200 € Online-Reise, 150 € Restaurant, 200 € SIXT ride u. a., zusammen bis ~650–770 €/Jahr), Lounges, Status und Reiseversicherungen nicht eingerechnet; Willkommensbonus bis zu 85.000 MR-Punkte (40.000 ab 6.000 € + 45.000 ab weiteren 4.000 € Umsatz in 6 Monaten ≈ 425 €) als Startbonus.
- **Advanzia Mastercard Gold** — 0 € Jahresgebühr, 0 % Auslandseinsatzgebühr (Mastercard-Kurs), kein laufendes Basis-Cashback; Aktionen: 5 % Reisegutschrift über Urlaubsplus, 5 % Mietwagen.de, bis 20 % Avis, wechselnde Händler-Aktionen — nicht eingerechnet. Neukunden-Aktion 80 € (14.12.–31.12.2026, einmal zahlen bis 31.01.2027) als Startbonus; Teilzahlung voreingestellt (~24,95 % eff.).
- **TF Bank Mastercard Gold** — 0 € Jahresgebühr, 0 % Auslandseinsatz, dauerhaft kein Basis-Cashback; 5 % Reise-Cashback über Urlaubsplus, 5 % Mietwagen.de, bis 4 % Booking.com (bis 31.12.2026), personalisierte Aktionen (max. 50 €) — nicht eingerechnet; Reiseversicherungspaket inklusive; Teilzahlung ~25,4 % eff.
- **Ethena Pay** (ausgegraut, `unavailable: true`) — in DE/EU/UK/USA nicht verfügbar (Stand Dez 2026); virtuelle Self-Custody-Visa (USDe-Collateral), Cashback in AVAX: Standard 4 % bis $2.500 / 1 % bis $4.000 / 0 % darüber, Pro 4,5 % bis $8.000 / 2 % bis $10.000 / 1 % bis $12.000 / 0,5 % darüber (ab 10 Empfehlungen), VIP 5 % bis $20.000 / 2 % bis $30.000 / 1 % bis $40.000 / 0,5 % darüber (ab 50 Empfehlungen); keine Jahres-/Monatsgebühr, ~1 % Visa-FX, AVAX-Risiko mit Standard-Abschlag 50 % (kein Kurs gemessen).
- **Instabank** — keine allgemeine Cashback-Rate, nur wechselnder Kategorie-Rabatt (max. 50 €/Monat, 300 €/Jahr); FX 2,49 %, Bargeld 2,69 %, 0 zinsfreie Tage (18,9 % ab Tag 1).
- **OKX Card** (EEA, Mastercard Debit via Monavate) — Cashback in USDG nur auf USDG-Zahlungen, Auszahlung innerhalb 72h: Standard 2 % bis 50 €/Monat, VIP 1 (ab ~100k € Guthaben) 4 % bis 300 €, VIP 2 (200k €) 4,5 % bis 450 €, VIP 3 (2 Mio. €) 5 % bis 1.000 €, VIP 4+ (5 Mio. €) 10 % bis 1.000 €; 0 € Gebühr, kein FX-Aufschlag; Einzahlung SEPA kostenlos (~0,1 % Spread EUR→USDG) oder Krypto (nur Netzwerkgebühr). Kein Krypto-Verkauf je Zahlung — Zahlung erfolgt aus dem OKX-Pay-Guthaben.
- **BitMart Card** (EEA, Visa Debit) — Cashback in USDT (Gutschrift am 15. des Folgemonats ins Spot-Konto): Regular 1 % bis 20 $/Monat, VIP 1 (ab 8.000 $) 2 % bis 200 $, VIP 2 (20.000 $) 2,5 % bis 200 $, VIP 3 (50.000 $) 3,5 % bis 750 $; virtuelle Karte kostenlos (physisch ~70 $), FX 1,3 %; Einzahlung nur Krypto (USDT/USDC, nur Netzwerkgebühr). Promo-Kategorien bis 5–5,5 % nicht eingerechnet; Zahlung in BTC/ETH verkauft Coins (steuerlich relevant), Zahlung in USDT/USDC nicht.
- **Coinbase Card** (EU/DE) — **aktuell kein Cashback** in der EU/Deutschland (1–4 % Rewards nur für US-Kunden), daher als Referenz mit 0 % geführt; 0 € Jahresgebühr, EUR/USDC-Zahlung gebührenfrei (kein Krypto-Verkauf), Krypto-Verkauf ~2,49 % Spread, SEPA-Einzahlung kostenlos.

## Cashback-Auszahlung (Dropdown)
Bei Karten mit wählbarer Auszahlungswährung erscheint direkt an der Karte das Dropdown „Cashback-Auszahlung“ (Feld `payouts`):
- **Krak**: EUR oder BTC (beide Faktor 1)
- **Nexo**: NEXO (volle Rate mit NEXO-Tokenrisiko-Abschlag) oder BTC (~1/4 Rate, mit BTC-Kursrisiko)
- **Solid**: EURC (90 % Wert) oder FUSE (100 % Wert mit Tokenrisiko-Abschlag)
- **Bybit**: Rewards Market (13.000 Punkte = 30 € ≈ 1,15 %) oder Auto-Cashback in USDC/BTC (0,002 €/Punkt = 1,0 %)
- **COCA**: EURC oder USDC (beide Faktor 1)

Ändert ein Dropdown an einer Karte die Rangfolge, animiert die Liste die Verschiebung (FLIP) und führt Viewport-Scroll sowie Fokus automatisch mit der bearbeiteten Karte mit.

## Caps in Euro vs. Dollar
Caps, die Anbieter in Euro definiert (Trade Republic 15/30 €, Bleap 30 €, OKX 50–1.000 €), stehen als `capEur`/`monthlyCapEur` und werden intern korrekt umgerechnet; Dollar-Caps (eToro, Crypto.com, Wirex, Nexo, BitMart) als `cap`/`monthlyCap`.

## Bewusst nicht aufgenommen (Stand 17.12.2026)
- **Bank Norwegian** — kostenlos + Reiseversicherung, kein Cashback.
- **DKB Visa** — 29,88 €/Jahr, kein Cashback (nur Aktionsbonus).

Advanzia Mastercard Gold, TF Bank Mastercard Gold und Amex Platinum sind jetzt aufgenommen (Aktions-Cashback zählt mit 0 % Basisrate, siehe Hinweise). Ethena Pay ist als ausgegraute Karte geführt, bis ein EU-Launch verfügbar ist.

## Einzahlungswege (Auswahl an der Karte)
Feld `fundingOptions` pro Karte: Liste aus Weg, Prozentsatz und Fixgebuehr je Einzahlung. Auswahl im Dropdown „Einzahlungsweg“ an der Karte (erscheint nur bei mehreren Wegen; **SEPA ist überall vorausgewählt**, sofern die Karte SEPA anbietet); die Kosten werden **von den Gebühren abgezogen**: Prozentsatz x Jahresumsatz + Fixgebühr x 12 (monatliche Einzahlung angenommen). Beispiele bei 3.000 EUR/Monat: Solid SEPA 0,5 % (Core) = 180 EUR/Jahr, Krak Karten-Aufladung 3,75 % = 1.353 EUR/Jahr. Bei Solid haengt der SEPA-Satz am Tarif (`pctByTier`: 0,5 % Core, 0,25 % Prime, 0 % Ultra).

Die alte Textliste (Stand 13.12.2026) bleibt als Quelle der Betraege:

| Karte | Einzahlungsweg | Kosten |
| --- | --- | --- |
| Solid | SEPA (Wirex-IBAN, EURC 1:1) · Krypto | **Bank-Einzahlung 0,5 % (Core) / 0,25 % (Prime) / 0 % (Ultra)** — erste 3 SEPA-Einzahlungen kostenlos (Aktion bis 13.12.2026) · Krypto: Fuse kostenlos, andere Chains 0,03–0,1 % |
| Trade Republic | SEPA aufs Verrechnungskonto | kostenlos |
| eToro | SEPA/Echtzeit aufs Money-Konto | kostenlos |
| Krak (Kraken) | SEPA/Instant · Karte & Apple/Google Pay · Krypto | SEPA kostenlos · Karte 0,25 € + 3,75 % · Krypto nur Netzwerkgebühr |
| Bitpanda | SEPA · Karte/Apple Pay | 0 € (laut Anbieter) |
| Wirex One | SEPA (Easy Bank Transfer) · Karten-Aufladung · Krypto | SEPA kostenlos · Karte 0 %+ je Land · Krypto nur Netzwerkgebühr |
| Nexo | SEPA → EURx · Krypto | Gebühr je Land im App · Krypto nur Netzwerkgebühr |
| Magenta Pay | Karten-Aufladung (Visa/MC) · SEPA | beide kostenlos (SEPA bis 3 Werktage) |
| Bleap | SEPA (Monerium) · Krypto-Transfer | kostenlos · Netzwerkgebühr |
| MiniPay | SEPA (Noah, landet als USDC/USDT) · Krypto aus Wallet | 1 € + 1 % je Einzahlung (laut MiniPay-FAQ) · Netzwerkgebühr |
| Tria | SEPA (Noah) · Krypto (Tria Wallet) | 1 € + 0,25 % je Einzahlung · Netzwerk/Swap |
| Instabank | kein Aufladen, Monatsrechnung per SEPA | Auszahlung aus Kreditrahmen 2,69 % |
| Bybit | SEPA · Karte/Apple-Google Pay · Krypto | SEPA kostenlos · Karte 1,1 %, Apple/Google Pay 1,8 % + 0,24 € · Krypto nur Netzwerkgebühr |
| ether.fi Cash | SEPA → USDC · Krypto (Bridge) · MoonPay | 0,90 € + 0,15 % · nur Gas, Bridge 0,03 % · MoonPay-Gebühr im Checkout |
| PAYBACK Amex / Amex Green / Gold | kein Aufladen, Monatsrechnung per Lastschrift | — |

Damit sind alle 15 Karten abgedeckt.

FX-Gebühren gelten nur auf den eingestellten Auslandsanteil; `spreadPct` (Bitpanda) immer.

## Solid: Cashback-Auszahlung EURC oder FUSE
Per Dropdown („Cashback-Auszahlung") an der Solid-Karte wählbar (`payouts` an der Karte): **EURC** = 90 % Wert (`factor: 0.9`), man bekommt nur 90 % des Cashbacks ausgezahlt — Default. **FUSE** = 100 % Wert (`factor: 1`), dafür wird der gemessene FUSE-Abschlag (49 %) auf das FUSE-Cashback in jedem Jahr abgezogen (Aufschlüsselung „Tokenrisiko Cashback"). Währungspill und % -Wert-Anzeige folgen der Auswahl.

## Solid: drei Wege pro Tier
Solid lässt sich pro Tier (Prime/Ultra) über Abo, 12-Monats-FUSE-Lock oder Earn-Guthaben (15.000 / 75.000 $, 30-Tage-Minimum) erreichen. Der Deckel je Einkauf (500 $) gilt erst ab 26.12.2026 (`perPurchaseCapUsd` + `perPurchaseCapFrom`). Der Weg wird an der Karte per Auswahlfeld („Weg zum Tarif“) gewählt und die Karte rechnet sich neu; sortiert wird über alle Karten. Token-Locks stehen in Euro unter „Details & Hinweise“, die Token-Menge als Unterzeile (Solid FUSE, ether.fi ETHFI, Wirex WPAY, Nexo NEXO).

Kurse: Die Seite lädt `fuse-network-token`, `ether-fi`, `wpay`, `nexo`, `crypto-com-chain` und `plasma` (XPL) in einem Aufruf von der CoinGecko-API, cached das Ergebnis 12 Stunden in `localStorage` (Rate-Limit-Schutz; 12-Stunden-Intervall reicht) und rechnet die Locks damit in Euro um. Bei fehlgeschlagener Abfrage gilt der Cache, sonst die Fallback-Kurse in `TOKEN_PRICES` (Stand 17.12.2026); die Fußzeile nennt Quelle und Zeitpunkt.

## Daten aktualisieren
Alle Kartenbedingungen sind als JavaScript-Objekte im `<script>`-Block von `index.html` (Array `cards`). Quellen sind in jedem Objekt unter `url`/`pricingUrl` hinterlegt. Jede Karte hat `cardType` (z. B. „Visa Debit“, „Visa Platinum Debit“, „American Express Platinum (Charge-Karte)“); der Wert erscheint unter „Details & Hinweise“ als Zeile „Kartentyp“.
