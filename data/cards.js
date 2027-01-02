// === KARTEN-DATEN ===
// Reine Daten, kein DOM-Zugriff. Wird von index.html vor dem Hauptskript geladen
// (<script src="data/cards.js"></script>) und in den Tests per Node gelesen.
// Stand: 01.01.2027 — Quellen stehen je Karte in notes/curveNote/pricingUrl.
(function () {
  // Einzige Quelle für EUR_USD (index.html übernimmt globalThis.EUR_USD).
  const EUR_USD = 1.16;
  globalThis.EUR_USD = EUR_USD;
  // Startwert für FUSE-Locks (index.html überschreibt die Kurse live per CoinGecko).
  const FUSE_PRICE_USD = 0.00676;

const cards = [
  {
    name: "Krak (Kraken)",
    cardType: "Mastercard Debit",
    curve: true,
    url: "https://krak.app/@ysam",
    isRef: true,
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (auch Instant)" },
      { label: "Karte / ApplePay", pct: 0.0375, fixedEur: 0.25, note: "0,25 € + 3,75%" },
      { label: "Krypto", pct: 0, note: "nur Netzwerkgebühr", crypto: true },
    ],
    bonusEur: 10,
    bonusNote: "KwK-Aktion (Werber + Geworbener), befristet",
    earn: "Krak Vaults: bis 8% APY auf ausgesuchte Assets (EEA)",
    funding: "SEPA/Instant kostenlos · Karte & Apple/Google Pay 0,25 € + 3,75% · Krypto nur Netzwerkgebühr",
    sellsCrypto: false, // EUR-Guthaben bei Kraken möglich
    pricingUrl: "https://www.krak.app/de/pricing",
    // Tiers mit Schwellen in EUR (minBalanceEur)
    tiers: [
      { name: "Max", minBalanceEur: 50000, rate: 0.02, salaryBonus: 0.01 },
      { name: "Elite", minBalanceEur: 10000, rate: 0.015, salaryBonus: 0.0075 },
      { name: "Pro", minBalanceEur: 1000, rate: 0.01, salaryBonus: 0.005 },
      { name: "Lite", minBalanceEur: 200, rate: 0.005, salaryBonus: 0.0025 },
      { name: "Starter", minBalanceEur: 0, rate: 0, salaryBonus: 0 },
    ],
    cashbackCurrency: "EUR/BTC",
    // Cashback-Auszahlung wählbar: Euro (kein Kursrisiko) oder Bitcoin
    payouts: [
      { label: "EUR", factor: 1, currency: "EUR", note: "Auszahlung in Euro (kein Kursrisiko)" },
      { label: "BTC", factor: 1, currency: "BTC", note: "Auszahlung in Bitcoin (BTC-Kursschwankung)" },
    ],
    salaryMinEur: 2500, // Salary Match erst ab 2.500 € Netto-Gehaltseingang (Schwelle, keine Gleitrate)
    salaryCapEur: 250, // max. 250 €/Monat bzw. 3.000 €/Jahr
    salaryMaxCountedEur: 25000, // anrechenbar sind max. 25.000 € Netto-Gehalt pro Monat
    monthlyCap: null, // kein Cap veröffentlicht
    annualFee: 0,
    issuanceFeeUsd: 0,
    fxFee: 0, // %
    interestAPY: 0, // 0 auf EUR; AutoEarn nur auf Krypto
    interestNote: "0% auf EUR; AutoEarn auf Krypto (~3,6% − 30% Fee)",
    notes: "Kein Token, kein FX, ATM gratis bis 4.800€/Monat; Ausstellung 0 €",
    selfCustody: false,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "abgeschlossene Identitätsprüfung (Krak-Konto)",
    proofOfAddressRequirement: null,
    sourceOfFundsChecks: null,
    lifecycleStatus: "active",
    requiresSalary: true, // Salary Match ist optionaler Bonus
  },
  {
    name: "MiniPay",
    cardType: "Visa Debit (virtuell)",
    curve: false,
    curveNote: "Curve: kein Cashback über Curve (Frontrow)",
    curveUrl: "https://frontrow-capital.club/cashback-karten-vergleich",
    url: "https://www.minipay.com",
    logoUrl: "https://cdn.prod.website-files.com/67a18fbe6a1b30b8c753f370/67d24d44ef3146d410dd59f1_Logo%20Deform.svg", // Logo direkt (MiniPay-Favicon liefert 404)
    fundingOptions: [
      { label: "SEPA", pct: 0.01, fixedEur: 1, note: "1 € + 1% je Einzahlung (virtuelles EUR-Konto, landet als USDC/USDT)" },
      { label: "Krypto (Wallet)", pct: 0, note: "kostenlos (Netzwerkgebühr)", crypto: true },
    ],
    funding: "SEPA (Noah): 1 € + 1% je Einzahlung · Krypto aus Wallet kostenlos (USDC/USDT/mUSD)",
    sellsCrypto: false, // keine volatilen Coins
    sellsStablecoin: true, // Zahlung verkauft USDC/USDT (SEPA landet als USDC/USDT); Cashback in USDC
    usdDenominated: true, // Guthaben USDC/USDT und Cashback in USDC -> Währungsrisiko gegen Euro
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 0.02 },
    ],
    cashbackCurrency: "USDC (EWR)",
    // MiniPay: Cashback wird erst nach 30–60 Tagen gutgeschrieben
    cashbackHoldingDays: 45,
    cashbackHoldingNote: "Cashback kommt nach 30–60 Tagen (Mitte angesetzt)",
    aiRate: 0.05, // 5% auf KI-/Dev-Tools (sonst Basisrate); Reisen ebenfalls 5%, hier nicht gerechnet
    monthlyCap: 100, // $/Monat Cashback-Cap
    annualFee: 0,
    fxFee: 0.015, // 1,5% FX-Gebühr auf Nicht-USD-Zahlungen (also auch EUR→USD)
    fxOnEur: true,
    interestAPY: 0,
    notes: "5% auf KI-/Dev-Tools und Reisen (seit 26.11.2026), sonst 2% — hier nur KI-Tools über „Anteil KI-Tools“ gerechnet; 1,5% FX auf EUR-Zahlungen (USD-Abrechnung laut minipay.to); Cashback nach 30–60 Tagen; nur virtuelle Karte (Monavate/Gnosis-Pay-Infrastruktur)",
    requiresSalary: false,
  },
  {
    name: "Wirex One",
    cardType: "Visa Debit (physisch auch Mastercard; Metall ab Private: Visa Signature)",
    curve: true,
    url: "https://wirexapp.com/cards",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (Easy Bank Transfer)" },
      { label: "Karten-Aufladung", pct: 0, note: "0%+ (je Land)" },
      { label: "Krypto", pct: 0, note: "nur Netzwerkgebühr", crypto: true },
    ],
    funding: "SEPA kostenlos (Easy Bank Transfer) · Karten-Aufladung 0%+ (je Land) · Krypto nur Netzwerkgebühr",
    sellsCrypto: true, // Karte verkauft automatisch volatile Coins
    pricingUrl: "https://wirexone.freshdesk.com",
    tiers: [
      { name: "Private", minBalanceEur: 25000 / EUR_USD, rate: 0.05, lock: { symbol: "WPAY", portfolioPct: 0.05, lockMonths: 0 } },
      { name: "Elite", minBalanceEur: 2500 / EUR_USD, rate: 0.03, lock: { symbol: "WPAY", portfolioPct: 0.03, lockMonths: 0 } },
      { name: "Standard", minBalanceEur: 0, rate: 0 },
    ],
    cashbackCurrency: "USD",
    usdDenominated: true, // Guthaben & Cashback komplett in USD -> Währungsrisiko gegen Euro
    usdMinBalance: true, // Mindesteinlage für Elite/Private in USD-Guthaben
    monthlyCap: 300, // $/Monat Auszahlungscap
    annualFee: 0,
    fxFee: 0,
    interestAPY: 0, // Earn-Zins nur mit Bindung, nicht sofort kartenverfügbar
    interestNote: "Zins nur über Earn-Bindung, nicht kartenverfügbar",
    lockHoldingNote: "kein Lockup, jederzeit verkaufbar (Stufe sinkt nach 24 h, wenn der WPAY-Anteil unter die Schwelle fällt) — 12 Monate nur als Nutzungsdauer angenommen (Modell)",
    notes: "Cashback in USD, WPAY-Pflicht, junges Programm (09/2026)",
    requiresSalary: false,
  },
  {
    name: "Nexo",
    cardType: "Mastercard Debit/Kredit (Dipt Pocket)",
    curve: true,
    curveNote: "Curve: Cashback bleibt über Curve (Vestonaut)",
    curveUrl: "https://vestonaut.com/deal/curve",
    url: "https://nexo.com/card",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "→ EURx, Gebühr je Land in der App angezeigt" },
      { label: "Krypto", pct: 0, note: "nur Netzwerkgebühr", crypto: true },
    ],
    earn: "Nexo Earn: bis 13% auf ungenutzte Mittel (Treuestufe-abhängig)",
    funding: "SEPA → EURx (Gebühr je Land, in der App angezeigt) · Krypto-Einzahlung nur Netzwerkgebühr",
    sellsCrypto: false, // Kredit-Modus: Beleihung statt Verkauf (auch EURx wird nicht abgebucht)
    pricingUrl: "https://support.nexo.com",
    tiers: [
      { name: "Platinum", minBalanceEur: 5000 / EUR_USD, rate: 0.02, lock: { symbol: "NEXO", portfolioPct: 0.10, lockMonths: 0 } },
      { name: "Gold", minBalanceEur: 1000 / EUR_USD, rate: 0.015, lock: { symbol: "NEXO", portfolioPct: 0.05, lockMonths: 0 } },
      { name: "Silver", minBalanceEur: 100 / EUR_USD, rate: 0.01, lock: { symbol: "NEXO", portfolioPct: 0.01, lockMonths: 0 } },
      { name: "Base", minBalanceEur: 0, rate: 0 },
    ],
    cashbackCurrency: "NEXO",
    // Cashback-Auszahlung wählbar: volle Rate in NEXO (Tokenrisiko) oder ~1/4 in BTC
    payouts: [
      { label: "NEXO", factor: 1, currency: "NEXO", note: "Volle Cashback-Rate in NEXO (Tokenrisiko-Abschlag)" },
      { label: "BTC (~1/4 Rate)", factor: 0.25, currency: "BTC", note: "Auszahlung in BTC (~1/4 der NEXO-Rate, mit BTC-Kursrisiko statt NEXO-Risiko)" },
    ],
    monthlyCap: 200, // $/Monat
    annualFee: 0,
    fxFee: 0.002, // 0,2% Wochentag (vereinfacht)
    interestAPY: 0, // 10,5% gibt es nur als Fixterm — dabei ist das Guthaben gesperrt
    interestNote: "bis 10,5% nur mit Fixterm (gesperrt)",
    creditInterest: 0.019, // ~1,9% p.a. auf genutzten Kredit im Kredit-Modus
    lockHoldingNote: "kein Lockup, jederzeit verkaufbar (Stufe sinkt dann) — 12 Monate nur als Nutzungsdauer angenommen (Modell)",
    notes: "Cashback nur Kredit-Modus (Schulden + Liquidationsrisiko)",
    requiresSalary: false,
    requiresCreditMode: true,
  },
  {
    name: "ether.fi",
    cardType: "Visa Credit",
    curve: false,
    curveNote: "Curve: Hinterlegung nicht möglich (Frontrow)",
    curveUrl: "https://frontrow-capital.club/cashback-karten-vergleich",
    url: "https://www.ether.fi/cash",
    fundingOptions: [
      { label: "SEPA", pct: 0.0015, fixedEur: 0.90, note: "0,90 € + 0,15% je Einzahlung (→ USDC)" },
      { label: "Krypto-Bridge", pct: 0.0003, note: "0,03%", crypto: true },
      { label: "Karte via MoonPay", pct: 0, note: "Gebühr im Checkout" },
    ],
    earn: "eETH-Staking ~3,5% am Sicherheiten-Einsatz",
    funding: "SEPA → USDC 0,90 € + 0,15% · Krypto nur Gas (Bridge 0,03%) · Karte via MoonPay (Gebühr im Checkout)",
    sellsCrypto: false, // Kredit gegen eETH, kein Verkauf
    sellsStablecoin: true, // Direct Pay gibt USDC/USDT/EURC 1:1 aus (Borrow Mode belehlt)
    pricingUrl: "https://www.ether.fi/personal/compare",
    // Tier-Auswahl: Luxe via 15.000$ Deposit erreichbar, oder 199$/J
    // Ein Tarif = eine Zeile; der Weg dorthin (Einlage / Abo / Staking) ist ein zweites Dropdown
    tiers: [
      { name: "Luxe", minBalanceEur: 0, rate: null, annualFee: 0, paths: [
        { path: "Einlage 15.000 $", minBalanceEur: 15000 / EUR_USD, annualFeeUsd: 0, bandKey: "Luxe (Einlage)", req: "Einlage 15.000 $ Liquid-Vault (USD-Wert, verzinst, jederzeit abziehbar)" },
        { path: "Abo 199 $/Jahr", annualFeeUsd: 199, bandKey: "Luxe (199 $/J)" },
        { path: "Staking 30k ETHFI", annualFeeUsd: 0, bandKey: "Luxe (Einlage)", lock: { symbol: "ETHFI", amount: 30000, lockMonths: 0 } },
      ]},
      { name: "Pinnacle", minBalanceEur: 0, rate: null, annualFee: 0, pinnacle: true, paths: [
        { path: "Einlage 100.000 $", minBalanceEur: 100000 / EUR_USD, annualFeeUsd: 0, bandKey: "Pinnacle (Einlage)", req: "Einlage 100.000 $ Liquid-Vault (USD-Wert, verzinst, jederzeit abziehbar)" },
        { path: "Abo 999 $/Jahr", annualFeeUsd: 999, bandKey: "Pinnacle (999 $/J)" },
        { path: "Staking 150k ETHFI", annualFeeUsd: 0, bandKey: "Pinnacle (Einlage)", lock: { symbol: "ETHFI", amount: 150000, lockMonths: 0 } },
      ]},
      { name: "VIP", minBalanceEur: 0, rate: null, annualFee: 0, pinnacle: true, paths: [
        { path: "Einlage 500.000 $", minBalanceEur: 500000 / EUR_USD, annualFeeUsd: 0, bandKey: "VIP", req: "Einlage 500.000 $ Liquid-Vault (USD-Wert, verzinst, jederzeit abziehbar)" },
        { path: "Staking 500k ETHFI", annualFeeUsd: 0, bandKey: "VIP", lock: { symbol: "ETHFI", amount: 500000, lockMonths: 0 } },
      ]},
      { name: "Core", minBalanceEur: 0, rate: null, annualFee: 0 },
    ],
    cashbackCurrency: "ETHFI", // seit 11.09.2026 nur ETHFI (vorher USDC), kein Stablecoin-Cashback mehr
    // Ab Clearing 7 Tage gesperrt, danach manuell claimbar (Mindestbetrag 5 $)
    cashbackHoldingDays: 7,
    cashbackHoldingNote: "7 Tage Lock nach Clearing, dann manuell claimbar (ab 5 $)",
    lastVerified: "2026-12-24",
    monthlyCap: null,
    annualFee: null, // pro Tier
    fxFee: 0,
    interestAPY: 0, // eETH-Staking ist Sicherheiten für den Credit-Modus, nicht kartenverfügbar
    interestNote: "Staking-Zins hängt am Sicherheiten-Einsatz",
    // EUR-Bänder pro Tier: [{ bis $X: rate }, ...]
    bands: {
      "Core": [
        { upto: 800, rate: 0.03 },
        { upto: 1500, rate: 0.01 },
        { upto: Infinity, rate: 0.001 },
      ],
      "Luxe (199 $/J)": [
        { upto: 3000, rate: 0.03 },
        { upto: 6000, rate: 0.01 },
        { upto: Infinity, rate: 0.001 },
      ],
      "Luxe (Einlage)": [
        { upto: 3000, rate: 0.03 },
        { upto: 6000, rate: 0.01 },
        { upto: Infinity, rate: 0.001 },
      ],
      "Pinnacle (Einlage)": [
        { upto: 16000, rate: 0.03 },
        { upto: 26000, rate: 0.01 },
        { upto: Infinity, rate: 0.001 },
      ],
      "Pinnacle (999 $/J)": [
        { upto: 16000, rate: 0.03 },
        { upto: 26000, rate: 0.01 },
        { upto: Infinity, rate: 0.001 },
      ],
      "VIP": [
        { upto: 10000, rate: 0.04 },
        { upto: 20000, rate: 0.02 },
        { upto: Infinity, rate: 0.005 },
      ],
    },
    // Ab 08.01.2027 (Help Center, Stand 09.12.2026): Luxe EUR/CHF 3% bis 2.500 $ (vorher 3.000) und
    // Pinnacle 3% bis 12.000 $ / 1% bis 20.000 $ (vorher 16.000 / 26.000). Core: 3% nur noch in
    // ausgewählten Kategorien (Reisen, Gesundheit, Steuern/Versorger, Luxus-Schmuck/Uhren), sonst 2%
    // — hier konservativ 2% im ersten Band ab 08.02.2027 (Bestandskunden). VIP unverändert.
    bandChanges: [
      { from: "2027-01-08", note: "Luxe EUR/CHF 3% nur bis 2.500 $, Pinnacle 3% bis 12.000 $ / 1% bis 20.000 $", tiers: {
        "Luxe (199 $/J)": [{ upto: 2500, rate: 0.03 }, { upto: 6000, rate: 0.01 }, { upto: Infinity, rate: 0.001 }],
        "Luxe (Einlage)": [{ upto: 2500, rate: 0.03 }, { upto: 6000, rate: 0.01 }, { upto: Infinity, rate: 0.001 }],
        "Pinnacle (Einlage)": [{ upto: 12000, rate: 0.03 }, { upto: 20000, rate: 0.01 }, { upto: Infinity, rate: 0.001 }],
        "Pinnacle (999 $/J)": [{ upto: 12000, rate: 0.03 }, { upto: 20000, rate: 0.01 }, { upto: Infinity, rate: 0.001 }],
      }},
      { from: "2027-02-08", note: "Core: 3% nur in ausgewählten Kategorien, sonst 2% (Neukunden ab 08.01.2027)", tiers: {
        "Core": [{ upto: 800, rate: 0.02 }, { upto: 1500, rate: 0.01 }, { upto: Infinity, rate: 0.001 }],
      }},
    ],
    lockHoldingNote: "Staking ohne Lockup, Unstaking dauert bis zu 14 Tage (sETHFI) — 12 Monate nur als Nutzungsdauer angenommen (Modell)",
    notes: "Einlage = Liquid-Vault im Cash-Konto (USD-Wert, verzinst, jederzeit abziehbar, kein Verbrauch); Luxe alternativ 5K Punkte, 30k ETHFI oder 199 $/Jahr, Pinnacle oder 999 $/Jahr. Ab 8.1.2027 gilt bei Euro-Käufen aus USDC & Co. der Karten-Netzwerk-Kurs oder besser (EURC/Liquid EUR ohne Umrechnung) — kein neuer Anbieter-Aufschlag, nur Referenzkurs. Ebenfalls ab 8.1.2027: Luxe EUR/CHF 3% nur bis 2.500 $ (vorher 3.000 $), Pinnacle 3% bis 12.000 $ / 1% bis 20.000 $ (vorher 16.000/26.000 $), VIP unverändert. Core ab 8.2.2027 (Neukunden ab 8.1.2027): 3% nur in ausgewählten Kategorien (Reisen, Gesundheit, Steuern/Versorger, Luxus-Schmuck & Uhren), sonst 2% — hier mit 2% gerechnet. Ausstellung erste virtuelle Karte kostenlos; physische Karte Core 60 $ inkl. Versand, Luxe/Pinnacle 100 $, VIP kostenlos; Zusatz-Virtualkarte 10 $.",
    selfCustody: false,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "Telefon, Ausweis, Selfie-Liveness",
    proofOfAddressRequirement: "conditional",
    sourceOfFundsChecks: null,
    lifecycleStatus: "active",
    requiresSalary: false,
    issuanceFeeUsd: 0, // erste virtuelle Karte kostenlos; physische Karte siehe Hinweise
    hasBands: true,
    tierChoice: true, // Core/Luxe/Pinnacle/VIP als Dropdown wählbar
  },
  {
    name: "Solid",
    cardType: "Visa Platinum",
    curve: true,
    curveUrl: "https://frontrow-capital.club/cashback-karten-vergleich",
    url: "https://app.solid.xyz/invite/XYNEQ",
    isRef: true,
    logoDomain: "solid.xyz",
    fundingOptions: [
      { label: "SEPA", pctByTier: { Core: 0.005, Prime: 0.0025, Ultra: 0 }, note: "0,5% Core · 0,25% Prime · 0% Ultra" },
      { label: "Krypto (Fuse)", pct: 0, note: "kostenlos", crypto: true },
      { label: "Krypto (Chain)", pct: 0.0005, note: "0,03–0,1%", crypto: true },
    ],
    earn: "Earn: USD/EUR/FUSE-Vaults, variabel (soFUSE bis 20% APY); Yield Boost +2/+3% mit Prime/Ultra",
    pricingUrl: "https://support.solid.xyz/articles/how-does-solid-rewards-work",
    // Cashback-Bänder in $ pro Monat, danach 1% — kein Monats-Cap (seit 09.12.2026)
    // Core-Band seit 22.12.2026: 250 $ (vorher 500 $)
    // Ab 04.01.2027: Kaufgebühr 0,5% (Core/Prime; Ultra 0%); Core 2% bis 250 $, Prime 3% bis 1.250 $, Ultra 5% bis 3.000 $, darüber 0,5%
    bands: {
      Core: [{ upto: 250, rate: 0.03 }, { upto: Infinity, rate: 0.01 }],
      Prime: [{ upto: 2000, rate: 0.04 }, { upto: Infinity, rate: 0.01 }],
      Ultra: [{ upto: 4000, rate: 0.05 }, { upto: Infinity, rate: 0.01 }],
    },
    lastVerified: "2026-12-29",
    hasBands: true,
    perPurchaseCapUsd: 500, // ab 26.12.2026: je Einkauf nur 500 $ cashback-fähig
    perPurchaseCapFrom: "2026-12-26", // Datum, ab dem der Deckel je Einkauf gilt (ISO)
    // Ab 04.01.2027: Kaufgebühr 0,5% (Core/Prime; Ultra 0%) sowie neue Bänder/Raten
    bandChanges: [
      {
        from: "2027-01-04",
        note: "Kaufgebühr 0,5% (Core/Prime; Ultra 0%); Core 2% bis 250 $, Prime 3% bis 1.250 $, Ultra 5% bis 3.000 $, darüber 0,5%",
        spendFeePerTier: { Core: 0.005, Prime: 0.005, Ultra: 0 },
        tiers: {
          Core: [{ upto: 250, rate: 0.02 }, { upto: Infinity, rate: 0.005 }],
          Prime: [{ upto: 1250, rate: 0.03 }, { upto: Infinity, rate: 0.005 }],
          Ultra: [{ upto: 3000, rate: 0.05 }, { upto: Infinity, rate: 0.005 }],
        },
      },
    ],
    sellsCrypto: false, // keine volatilen Coins
    sellsStablecoin: true, // zahlt aus EURC/USDC (EUR-Bestand ist EURC)
    // Ein Tarif = eine Zeile; der Weg dorthin per Dropdown:
    // Earn-Guthaben (30-Tage-Minimum) / FUSE-Lock (12 Mon., ~10% APY) / Abo
    // Preise für Neumitglieder ab 14.12.2026
    tiers: [
      { name: "Ultra", minBalanceEur: 0, rate: null, annualFee: 0, paths: [
        { path: "Earn (75k $)", minBalanceEur: 75000 / EUR_USD, annualFeeUsd: 0, req: "Earn-Guthaben 75.000 $ (30-Tage-Schnitt)" },
        { path: "FUSE-Lock", annualFeeUsd: 0, req: "1.000.000 FUSE gestakt, 12 Monate gebunden", lock: { symbol: "FUSE", amount: 1000000, priceUsd: FUSE_PRICE_USD, yieldPct: 0.10, yieldEstimated: true, lockMonths: 12 } },
        { path: "Abo 1.199 $/Jahr", annualFeeUsd: 1199 },
      ]},
      { name: "Prime", minBalanceEur: 0, rate: null, annualFee: 0, paths: [
        { path: "Earn (15k $)", minBalanceEur: 15000 / EUR_USD, annualFeeUsd: 0, req: "Earn-Guthaben 15.000 $ (30-Tage-Schnitt)" },
        { path: "FUSE-Lock", annualFeeUsd: 0, req: "250.000 FUSE gestakt, 12 Monate gebunden", lock: { symbol: "FUSE", amount: 250000, priceUsd: FUSE_PRICE_USD, yieldPct: 0.10, yieldEstimated: true, lockMonths: 12 } },
        { path: "Abo 299 $/Jahr", annualFeeUsd: 299 },
      ]},
      { name: "Core", minBalanceEur: 0, rate: null, annualFee: 0 },
    ],
    tierChoice: true,
    cashbackCurrency: "EUR (soEURC, 90% Wert)",
    // Solid hält Cashback 14 Tage nach dem Einkauf als "Pending" (Refund-Schutz),
    // erst danach "Ready to claim" im Rewards-Tab — auch bei FUSE (Standard).
    cashbackHoldingDays: 14,
    cashbackHoldingNote: "14 Tage Pending nach dem Einkauf, danach manuell über „Claim rewards“ abholbar",
    // Auszahlung in EUR/USD/BTC: 90% Wert (10% gehen in den FUSE-Referral-Pool)
    // EUR ist keine USD-Währung -> kein Währungsrisiko USD (Karte läuft in EURC)
    cashbackFactor: 0.9,
    // Cashback-Auszahlung wählbar (seit 09.12.2026): FUSE (Standard in der App,
    // 100% Wert, keine Gebühr, paid as FUSE on Base) oder EUR/USD/BTC (90% Wert);
    // Auszahlung erst über „Claim rewards“ im Rewards-Tab
    payouts: [
      { label: "EUR (soEURC, 90%)", factor: 0.9, currency: "EUR (soEURC)", usd: false, note: "90% Wert (10% für den Referral-Pool), kein USD-Währungsrisiko" },
      { label: "USD (soUSD, 90%)", factor: 0.9, currency: "USD (soUSD)", usd: true, note: "90% Wert, Währungsrisiko USD auf das Cashback" },
      { label: "BTC (WBTC, 90%)", factor: 0.9, currency: "BTC (WBTC)", usd: false, note: "90% Wert in WBTC (Bitcoin-Kursrisiko)" },
      { label: "FUSE (100%)", factor: 1, currency: "FUSE", note: "Standard in der App, 100% Wert in FUSE (Base), dafür Tokenrisiko-Abschlag aufs Cashback" },
    ],
    monthlyCap: null, // kein Cap
    annualFee: 0,
    fxFee: 0, // €-Käufe aus €-Guthaben ohne FX; vom $-Guthaben 2 / 0,75 / 0% (Core seit 22.12.2026: 2%, vorher 1,5%)
    interestAPY: 0, // Earn-Ertrag: die Karte zahlt in Cash mode aus dem Wallet, nicht aus Earn
    interestNote: "Earn ~4,5%, aber nicht kartenverfügbar",
    funding: "SEPA 0,5% (Core), 0,25% (Prime), 0% (Ultra) · Krypto: Fuse kostenlos, andere Chains 0,03–0,1%",
    notes: "Kein Monats-Cap; aktuell Core 3% bis 250 $ (seit 22.12.2026), Prime 4% bis 2.000 $, Ultra 5% bis 4.000 $, darüber 1% und 0% Kaufgebühr; ab 04.01.2027 automatisch 0,5% Kaufgebühr (Core/Prime; Ultra 0%) sowie Core 2% bis 250 $, Prime 3% bis 1.250 $, Ultra 5% bis 3.000 $, darüber 0,5%; je Einkauf nur 500 $ cashback-fähig (ab 26.12.2026); Cashback in FUSE 100% (Standard in der App) oder EUR/USD/BTC 90%, Abholung über Claim rewards; FX vom $-Guthaben 2% / 0,75% / 0%; Swap 1% / 0,25% (0,5% ab 21.01.2027) / 0%",
    requiresSalary: false,
  },
  {
    name: "Bybit",
    cardType: "Mastercard Debit",
    curve: true,
    curveNote: "Curve: funktioniert; ReFi/GBIT-Umbuchungen ohne Cashback (Bybit-FAQ)",
    curveUrl: "https://www.bybit.eu/en-EU/help-center/article/FAQ-Bybit-Card-Rewards",
    url: "https://www.bybit.eu/de-EU/cards",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (Bybit EU)" },
      { label: "Karte", pct: 0.011, note: "1,1%" },
      { label: "Apple / Google Pay", pct: 0.018, fixedEur: 0.24, note: "1,8% + 0,24 €" },
      { label: "Krypto", pct: 0, note: "nur Netzwerkgebühr", crypto: true },
    ],
    funding: "SEPA kostenlos (Bybit EU) · Karte 1,1% / Apple-Google Pay 1,8% + 0,24 € · Krypto nur Netzwerkgebühr",
    sellsCrypto: false, // komplett in EUR führbar: SEPA aufs Funding-Konto, Zahlung direkt aus EUR-Guthaben (Krypto wird nur bei zu niedrigem EUR-Saldo verkauft)
    pricingUrl: "https://www.bybit.eu/de-EU/help-center/article/Fees-and-Spending-Limits-Bybit-Card",
    tiers: [
      // EU-Karte: 5 Punkte je € Umsatz; Auto-Cashback 0,002 €/Punkt = 1%,
      // Einlösung im Rewards Market: 13.000 Punkte = 30 € -> 5*30/13000 = 1,1538%
      { name: "Standard", minBalanceEur: 0, rate: 5 * 30 / 13000 },
    ],
    cashbackCurrency: "Punkte (EUR)",
    // Cashback-Auszahlung wählbar: Rewards Market (13.000 P. = 30 €, ~1,15%)
    // oder Auto-Cashback in USDC/BTC (0,002 €/Punkt = 1,0%)
    payouts: [
      { label: "Rewards Market", factor: 1, currency: "Punkte (Rewards Market)", canRespend: false, note: "13.000 Punkte = 30 EUR (~1,15%)" },
      { label: "Auto-Cashback USDC", factor: 13000 / 15000, currency: "USDC", canRespend: true, note: "Automatisch als USDC (0,002 EUR/Punkt = 1,0%)" },
      { label: "Auto-Cashback BTC", factor: 13000 / 15000, currency: "BTC", canRespend: true, note: "Automatisch als BTC (0,002 EUR/Punkt = 1,0%)" },
    ],
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.005, // 0,5% nur bei Fremdwährungs-Zahlung; EUR aus EUR-Guthaben ohne FX
    interestAPY: 0, // Auto-Interest, niedrig/unklar
    interestNote: "~0% (niedrig)",
    notes: "1% ohne Cap; komplett in EUR führbar (SEPA auf Bybit EU, Zahlung direkt aus EUR-Guthaben, kein Krypto-Verkauf); Cashback als Punkte mit EUR-Wert (5 Punkte/€; Auto-Cashback 0,002 €/Punkt = 1%, Einlösung im Rewards Market 13.000 Punkte = 30 € ≈1,15%, hier gerechnet)",
    requiresSalary: false,
  },
  {
    name: "Trade Republic",
    cardType: "Visa Debit",
    curve: false,
    curveNote: "Curve: kein Saveback über Curve (mydealz, Vestonaut)",
    curveUrl: "https://www.mydealz.de/diskussion/cashback-mit-curve-trade-republic-2643644",
    url: "https://refnocode.trade.re/qz9w9j38",
    isRef: true,
    logoDomain: "traderepublic.com",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (aufs TR-Konto)" },
    ],
    earn: "2,5% aufs Verrechnungskonto — zählt in der Zins-Spalte, aber nur beim Euro-Weg (bei Krypto-Zahlung liegt das Guthaben in Krypto)",
    sellsCrypto: false, // Euro-Zahlung möglich
    taxableCashback: true, // Saveback wird als Kapitalertrag versteuert (Abzug bei Gutschrift, nur Netto investiert)
    pricingUrl: "https://support.traderepublic.com",
    // Saveback: 1% (Euro-Zahlung, Cap 15 €/Mon) oder 2% (Krypto-Zahlung, Cap 30 €/Mon)
    variants: [
      { tier: "1%", path: "Saveback (Euro)", minBalanceEur: 0, rate: 0.01, capEur: 15, annualFeeUsd: 0,
        interestAPY: 0.025, interestNote: "2,5% aufs Verrechnungskonto (Cash)" },
      { tier: "2%", path: "Saveback (Krypto)", minBalanceEur: 0, rate: 0.02, capEur: 30, annualFeeUsd: 0, sellsCrypto: true,
        interestAPY: 0, interestNote: "kein Zins — Guthaben liegt in Krypto" },
    ],
    cashbackCurrency: "Sparplan (Wertpapiere)",
    // Saveback wird monatlich gutgeschrieben (Sparplan-Ausführung), nicht T+1:
    // bis zu 30 Tage von Einkauf bis Gutschrift, danach jederzeit verkaufbar (T+1).
    cashbackHoldingDays: 30,
    cashbackHoldingNote: "Saveback wird monatlich gutgeschrieben (bis zu 30 Tage nach dem Einkauf), danach jederzeit verkaufbar (T+1)",
    canRespend: false,
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0, // keine Fremdwährungsgebühr
    interestAPY: 0.025, // 2,5% p. a. aufs Guthaben
    interestNote: "2,5% aufs Guthaben",
    funding: "SEPA aufs TR-Konto kostenlos",
    notes: "Saveback nur mit ≥ 50 €/Monat Sparplan; Auszahlung als Sparplan, nicht bar. Krypto-Zahlung: 2% statt 1%, aber kein Guthabenzins (Kapital liegt in Krypto). ATM frei ab 100 €",
    requiresSalary: false,
  },
  {
    name: "Bitpanda Card",
    cardType: "Visa Platinum Debit",
    curve: true,
    url: "https://www.bitpanda.com/de/card",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos" },
      { label: "Karte / ApplePay", pct: 0, note: "laut Anbieter ohne Zusatzgebühr" },
    ],
    funding: "SEPA-Einzahlung 0 € · Karte/Apple Pay laut Anbieter ohne Zusatzgebühr",
    sellsCrypto: true, // Cashback nur bei Krypto-Zahlung
    pricingUrl: "https://support.bitpanda.com",
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 0.01 },
    ],
    cashbackCurrency: "Krypto (Zahl-Asset)",
    cashbackTokenSymbol: "BTC", // Auszahlung im Zahl-Asset — hier als BTC gerechnet (Dropdown anpassbar)
    monthlyCap: null, // kein Cap
    annualFee: 0,
    fxFee: 0, // keine Fremdwährungsgebühr
    spreadPct: 0.0149, // Spread beim Krypto-Verkauf für die Zahlung (immer fällig)
    interestAPY: 0, // kein Zins auf EUR
    interestNote: "kein Zins auf EUR",
    notes: "1% nur bei Krypto-Zahlung; ~1,49% Spread; ATM 2% (min. 2 €); Cashback im Zahl-Asset — hier als BTC (24% Abschlag) gerechnet, im Coin-Dropdown anpassbar",
    requiresSalary: false,
  },
  {
    name: "eToro Visa",
    cardType: "Visa Debit",
    curve: true,
    curveNote: "Curve: Hinterlegung möglich (Frontrow)",
    curveUrl: "https://frontrow-capital.club/cashback-karten-vergleich",
    url: "https://www.etoro.com/de/money/debit-card/",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos aufs Money-Konto (auch Echtzeit)" },
    ],
    earn: "~3,55% Zins aufs Trading-Cash (nicht kartenverfügbar)",
    taxableCashback: true, // StockBack-Aktien: Zufluss wird als Kapitalertrag versteuert (Abzug bei Gutschrift)
    sellsCrypto: false, // zahlt aus EUR
    pricingUrl: "https://www.etoro.com/de/money/debit-card/",
    // StockBack nach Club-Stufe; Zugang auch per "Unlocked"-Abo (~60 €/Jahr)
    variants: [
      { tier: "Platinum", path: "3% StockBack", minBalanceEur: 25000 / EUR_USD, rate: 0.03, cap: 25, annualFeeUsd: 0 },
      { tier: "Platinum+", path: "4% StockBack", minBalanceEur: 50000 / EUR_USD, rate: 0.04, cap: 50, annualFeeUsd: 0 },
      { tier: "Diamond", path: "4% StockBack", minBalanceEur: 250000 / EUR_USD, rate: 0.04, cap: 100, annualFeeUsd: 0 },
      { tier: "Unlocked", path: "3% StockBack", minBalanceEur: 0, maxBalanceEur: 25000 / EUR_USD, rate: 0.03, cap: 25, annualFeeEur: 59.88 }, // Zugang unter 25k $ Depotwert per Abo (Gebühr in Aufschlüsselung/Details, nicht im Titel)
    ],
    cashbackCurrency: "Aktien (StockBack)",
    // StockBack wird monatlich gutgeschrieben, danach 12 Monate Sperre:
    // 30 Tage bis zur Gutschrift + 365 Tage Sperre (Vol-Formel kappt bei 365).
    cashbackHoldingDays: 395,
    cashbackHoldingNote: "StockBack wird monatlich gutgeschrieben (bis zu 30 Tage), danach 12 Monate Sperre",
    canRespend: false,
    monthlyCap: null, // Cap pro Stufe
    annualFee: 0,
    fxFee: 0, // keine Fremdwährungsgebühr
    interestAPY: 0, // Zins gilt aufs Trading-Guthaben, nicht auf das Karten-Konto
    interestNote: "Zins nicht kartenverfügbar",
    funding: "SEPA/Echtzeit aufs eToro-Money-Konto kostenlos",
    notes: "Auszahlung in Aktien, 12 Mon. Sperre; Aktion bis 31.12.2026; Zugang ab ~25k $ Club oder Abo",
    requiresSalary: false,
  },
  {
    name: "Amazon Visa",
    cardType: "Visa Kreditkarte (Revolving)",
    curve: true,
    curveNote: "Curve: funktioniert, aber über Curve nur 0,5% überall — auch auf Amazon.de (kein 1%-Amazon-Bonus)",
    url: "https://www.openbankpay.com/de-de/amazon/",
    logoDomain: "amazon.de", // Favicon: Amazon statt Openbank (Kartenaussteller)
    fundingOptions: [
      { label: "Monatsrechnung per Lastschrift", pct: 0, note: "kein Aufladen nötig" },
    ],
    pricingUrl: "https://www.cardscout.de/vergleich/kreditkarte/amazon-visa-kreditkarte",
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 0.005 },
    ],
    amazonRate: 0.01, // 1% auf Amazon.de (sonst 0,5%)
    sellsCrypto: false,
    cashbackCurrency: "Amazon-Punkte",
    canRespend: false,
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.015, // 1,5% außerhalb der Euro-Zone
    interestAPY: 0,
    interestNote: "kein Zins",
    funding: "kein Aufladen — Rechnung per Lastschrift (Teilzahlung voreingestellt, 18,25% eff.)",
    notes: "1 Punkt je 1 € bei Amazon.de, 1 Punkt je 2 € sonst; Punkte nur bei Amazon einlösbar (Gutschrift monatlich mit der Abrechnung); Bargeld 3,9%; Startgutschrift-Aktion (50 €) endete am 09.12.2026 und ist nicht eingerechnet",
    requiresSalary: false,
  },
  {
    name: "PAYBACK Visa",
    cardType: "Visa Charge-Karte (Kreditkarte)",
    curve: true,
    url: "https://www.payback.de/info/payback-karte",
    fundingOptions: [
      { label: "Monatsrechnung per Lastschrift", pct: 0, note: "kein Aufladen nötig" },
    ],
    bonusEur: 49.44,
    bonusNote: "4.944 Punkte (4.444 + 500 für Online-Legitimation)",
    bonusDealUrl: "https://www.mydealz.de/deals/payback-amex-kreditkarte-4444-punkte-ohne-mindestumsatz-dauerhaft-gratis-american-express-payback-visa-4944-punkte-kostenlos-abheben-2882535",
    pricingUrl: "https://www.payback.de/info/payback-karte",
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 1 / 5 / 100 }, // 1 Punkt je 5 € = 0,2%
    ],
    sellsCrypto: false,
    cashbackCurrency: "Punkte (1 P. = 1 ct)",
    canRespend: false,
    monthlyCap: null,
    annualFeeEur: 29, // 29 €/Jahr
    fxFee: 0, // 0% Fremdwährungsgebühr
    interestAPY: 0,
    interestNote: "kein Zins",
    funding: "kein Aufladen — Rechnung per Lastschrift",
    notes: "1 Punkt je 5 € (≈ 0,2%); 29 €/Jahr; dafür 0% FX und weltweit kostenlos Bargeld; Punkte werden monatlich mit der Abrechnung gutgeschrieben",
    requiresSalary: false,
  },
  {
    name: "PAYBACK Amex",
    cardType: "American Express Charge-Karte",
    curve: false,
    curveNote: "Curve: nicht unterstützt (Amex)",
    curveUrl: "https://www.mydealz.de/diskussion/curve-2754995",
    url: "https://www.payback.de/info/american-express",
    fundingOptions: [
      { label: "Monatsrechnung per Lastschrift", pct: 0, note: "kein Aufladen nötig" },
    ],
    bonusEur: 50,
    bonusNote: "5.000 Punkte: 3.000 nach Ausstellung + 2.000 bei 500 € Umsatz in 2 Monaten",
    bonusDealUrl: "https://www.mydealz.de/deals/payback-amex-kreditkarte-4444-punkte-ohne-mindestumsatz-dauerhaft-gratis-american-express-payback-visa-4944-punkte-kostenlos-abheben-2882535",
    funding: "kein Aufladen — Monatsrechnung per Lastschrift",
    sellsCrypto: false,
    pricingUrl: "https://www.payback.de/info/american-express",
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 1 / 3 / 100 }, // 1 Punkt je 3 € = 1 Cent je 3 €
    ],
    cashbackCurrency: "Punkte (1 P. = 1 ct)",
    canRespend: false,
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.02, // 2% Fremdwährung
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "1 Punkt je 3 € (≈ 0,33%); 2% nur bei Fremdwährung; Punkte statt Cash; werden monatlich zum Abrechnungstermin auf das PAYBACK-Konto übertragen",
    requiresSalary: false,
  },
  {
    name: "Crypto.com",
    cardType: "Visa Prepaid",
    curve: true,
    curveNote: "Curve: Cashback bleibt über Curve (Vestonaut)",
    curveUrl: "https://vestonaut.com/deal/curve",
    url: "https://crypto.com/de/cards/",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (über Monerium)" },
      { label: "Krypto-Transfer", pct: 0, note: "nur Netzwerkgebühr", crypto: true },
    ],
    earn: "Earn: bis zu 2% Extra-Zins im Level Up (variabel)",
    pricingUrl: "https://crypto.com/de/cards/",
    hasBands: true,
    bands: {
      Midnight: [{ upto: Infinity, rate: 0 }],
      Ruby: [{ upto: 750, rate: 0.015 }, { upto: Infinity, rate: 0 }],
      Jade: [{ upto: 1500, rate: 0.025 }, { upto: Infinity, rate: 0 }],
      Icy: [{ upto: 3000, rate: 0.035 }, { upto: Infinity, rate: 0.005 }],
      Obsidian: [{ upto: 5000, rate: 0.045 }, { upto: Infinity, rate: 0.01 }],
    },
    fxPerTier: { Midnight: 0.002, Ruby: 0.002, Jade: 0.002, Icy: 0, Obsidian: 0 },
    // Stufen per Abo oder 12-Monats-CRO-Lock (Wert in Euro)
    variants: [
      { tier: "Midnight", path: "gratis, 0%", minBalanceEur: 0, annualFeeEur: 0, issuanceFeeEur: 4.99 },
      { tier: "Ruby", path: "Abo (39,90 €/J)", minBalanceEur: 0, annualFeeEur: 39.9, issuanceFeeEur: 24.99 },
      { tier: "Ruby", path: "CRO-Lock (450 €)", minBalanceEur: 0, lock: { symbol: "CRO", eurValue: 450, lockMonths: 12 }, issuanceFeeEur: 24.99 },
      { tier: "Jade", path: "Abo (249,90 €/J)", minBalanceEur: 0, annualFeeEur: 249.9, issuanceFeeEur: 24.99 },
      { tier: "Jade", path: "CRO-Lock (4.500 €)", minBalanceEur: 0, lock: { symbol: "CRO", eurValue: 4500, lockMonths: 12 }, issuanceFeeEur: 24.99 },
      { tier: "Icy", path: "CRO-Lock (45.000 €)", minBalanceEur: 0, lock: { symbol: "CRO", eurValue: 45000, yieldPct: 0.085, lockMonths: 12 }, issuanceFeeEur: 24.99 },
      { tier: "Obsidian", path: "CRO-Lock (450.000 €)", minBalanceEur: 0, lock: { symbol: "CRO", eurValue: 450000, yieldPct: 0.095, lockMonths: 12 }, issuanceFeeEur: 24.99 },
    ],
    sellsCrypto: false,
    cashbackCurrency: "CRO",
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.002, // EU/UK; Icy/Obsidian 0%
    interestAPY: 0,
    interestNote: "Earn nur mit CRO-Stake",
    notes: "Cashback in CRO; Vollrate nur bis 750/1.500/3.000/5.000 $ im Monat; physische Karte 4,99 € (Midnight) bzw. 24,99 € (übrige Tarife); ATM 200–1.000 €/Mon. frei, dann 2%",
    selfCustody: false,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "verifiziertes Crypto.com-Konto",
    proofOfAddressRequirement: "required",
    sourceOfFundsChecks: true,
    lifecycleStatus: "active",
    requiresSalary: false,
  },
  {
    name: "Bleap",
    cardType: "Mastercard Debit",
    curve: true,
    url: "https://www.bleap.finance/de-de/card",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (eigene IBAN über Monerium)" },
      { label: "Stablecoin aus eigener Wallet", pct: 0, note: "nur Netzwerkgebühr", crypto: true },
    ],
    pricingUrl: "https://www.bleap.finance/de-de/card/cashback",
    sellsCrypto: false, // keine volatilen Coins
    sellsStablecoin: true, // zahlt direkt aus USDC/EUR-Stablecoin-Guthaben (self-custody)
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 0.01 },
    ],
    cashbackCurrency: "USDC",
    // 3% auf Fahrten/Lieferdienste nur als Hinweis in notes (Bonus-Kategorien beschränkt auf KI-Tools)
    monthlyCapEur: 30, // 1% auf max. 3.000 €/Monat
    annualFee: 0,
    fxFee: 0, // 0% FX und 0% Umwandlung
    interestAPY: 0,
    interestNote: "kein Guthabenzins",
    funding: "SEPA kostenlos (Monerium) · Krypto-Transfer (Netzwerkgebühr)",
    notes: "1% bis 3.000 €/Monat; 3% Fahrten/Lieferdienste, 20% auf Abos; Auszahlung erst ab 200 € Alltagsumsatz/30 Tage; ATM frei bis 400 €/Mon., dann 2%",
    requiresSalary: false,
  },
  {
    name: "COCA",
    cardType: "Visa Debit",
    url: "https://coca.xyz/",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (EUR-IBAN)" },
      { label: "Krypto (USDT/USDC/EURC)", pct: 0, note: "nur Netzwerkgebühr", crypto: true },
    ],
    funding: "SEPA kostenlos · Krypto-Aufladung (USDT/USDC/EURC u. a.) nur Netzwerkgebühr",
    sellsCrypto: false, // keine volatilen Coins
    sellsStablecoin: true, // USD/EUR-Self-Custody-Balance (Stablecoins, u. a. EURC)
    pricingUrl: "https://help.coca.xyz/support/solutions/articles/205000042710-tier-system-terms-conditions",
    curve: true,
    curveNote: "Curve: Cashback in Tierrate nur Premium+/Elite, sonst 1% (COCA-Terms ab 1.4.2026)",
    curveUrl: "https://help.coca.xyz/support/solutions/articles/205000042710-tier-system-terms-conditions",
    variants: [
      { tier: "Starter", path: "1% (Claim)", minBalanceEur: 0, rate: 0.01, cap: 15, annualFeeUsd: 0 },
      { tier: "Standard", path: "3% (Claim)", minBalanceEur: 0, rate: 0.03, cap: 25, annualFeeUsd: 0, lock: { symbol: "COCA", amount: 300, priceUsd: 1.55, lockMonths: 1 }, depositNote: "300 COCA gestakt (~470 $)" },
      { tier: "Standard+", path: "4% (Claim)", minBalanceEur: 0, rate: 0.04, cap: 35, annualFeeUsd: 0, lock: { symbol: "COCA", amount: 1000, priceUsd: 1.55, lockMonths: 1 }, depositNote: "1.000 COCA gestakt (~1.500 $)" },
      { tier: "Premium", path: "5% (Claim)", minBalanceEur: 0, rate: 0.05, cap: 60, annualFeeUsd: 0, lock: { symbol: "COCA", amount: 3000, priceUsd: 1.55, lockMonths: 1 }, depositNote: "3.000 COCA gestakt (~4.700 $)" },
      { tier: "Premium+", path: "6% (Claim)", minBalanceEur: 0, rate: 0.06, cap: 140, annualFeeUsd: 0, lock: { symbol: "COCA", amount: 10000, priceUsd: 1.55, lockMonths: 1 }, depositNote: "10.000 COCA gestakt (~15.000 $)" },
      { tier: "Elite", path: "8% (Claim)", minBalanceEur: 0, rate: 0.08, cap: 350, annualFeeUsd: 0, lock: { symbol: "COCA", amount: 30000, priceUsd: 1.55, lockMonths: 1 }, depositNote: "30.000 COCA gestakt (~47.000 $)" },
    ],
    cashbackCurrency: "Stablecoins (USD/EUR)",
    // COCA: Rewards sind 14 Tage "Pending" (Refund-/Anti-Fraud-Check), erst danach claimbar
    cashbackHoldingDays: 14,
    cashbackHoldingNote: "14 Tage Pending (Refund-/Anti-Fraud-Check), danach claimbar bis zur monatlichen Claim-Capacity",
    lockHoldingNote: "Lock für die Dauer der Mitgliedschaft, Freigabe nach Kündigung + 30 Tage Cooldown",
    // Cashback-Auszahlung wählbar: EURC (Euro-Stablecoin) oder USDC (USD-Stablecoin)
    payouts: [
      { label: "EURC", factor: 1, currency: "EURC", usd: false, note: "Auszahlung als Euro-Stablecoin (EURC)" },
      { label: "USDC", factor: 1, currency: "USDC", usd: true, note: "Auszahlung als USD-Stablecoin (USDC), EUR/USD-Risiko" },
    ],
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.019, // beobachteter FX-Markup ~1,9% (Test) auf Fremdwährungsumsatz
    interestAPY: 0,
    interestNote: "0% auf EUR/EURC (5% APY nur auf USD-Balance)",
    notes: "Cashback unbegrenzt verdient, aber Claim-Capacity je Monat gedeckelt (Basis hier; Booster durch Umsatz/Tenure/Extra-Stake möglich, Unbezahltes verfällt nach 12 Monaten); Stake-Lock ohne Yield, Freigabe erst nach Kündigung + 30 Tage Cooldown — Reserve über Tokenrisiko; 50-%-Abo-Rebate je Kategorie (bis $70) nicht eingerechnet; APY nur auf USD-Balance; virtuelle Karte kostenlos, physische Karte 5 $ (Starter, Standard, Standard+; Lieferung extra), Premium+/Elite 0 $",
    selfCustody: true,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "Reisepass, Ausweis oder Führerschein",
    proofOfAddressRequirement: "required",
    sourceOfFundsChecks: null,
    lifecycleStatus: "active",
    requiresSalary: false,
    issuanceFeeUsd: 0, // erste virtuelle Karte kostenlos; physische Karte siehe Hinweise
  },
  {
    name: "Revolut",
    curve: true,
    curveNote: "Curve: kompatibel (Visa/Mastercard Debit), nicht separat belegt",
    cardType: "Visa oder Mastercard Debit (Marke teils wählbar)",
    url: "https://revolut.com/de-DE/our-pricing-plans",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (aufs Revolut-Konto)" },
    ],
    funding: "SEPA auf Revolut-Konto kostenlos",
    sellsCrypto: false,
    pricingUrl: "https://revolut.com/de-DE/our-pricing-plans",
    variants: [
      { tier: "Standard", path: "1 Punkt pro 10 €", minBalanceEur: 0, rate: 0.001, annualFeeEur: 0 },
      { tier: "Plus", path: "1 Punkt pro 10 €", minBalanceEur: 0, rate: 0.001, annualFeeEur: 29.99 },
      { tier: "Premium", path: "1 Punkt pro 4 €", minBalanceEur: 0, rate: 0.0025, annualFeeEur: 89 },
      { tier: "Metal", path: "1 Punkt pro 2 €", minBalanceEur: 0, rate: 0.005, annualFeeEur: 155 },
      { tier: "Ultra", path: "1 Punkt pro 1 €", minBalanceEur: 0, rate: 0.01, annualFeeEur: 650 },
    ],
    fxPerTier: { Standard: 0.01, Plus: 0.005, Premium: 0.005, Metal: 0, Ultra: 0 },
    cashbackCurrency: "RevPoints",
    canRespend: false,
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.01,
    interestAPY: 0,
    interestNote: "Tagesgeld/Geldmarktfonds separat (nicht eingerechnet)",
    notes: "RevPoints ohne festen Euro-Wert — hier mit 1 Cent/Punkt gerechnet (Einlösung v. a. Meilen/Reisen, Wert je nach Weg höher oder niedriger); Abo-Preise bei Jahreszahlung (Ultra Einführungsangebot); FX-/Wochenend-Gebühren je nach Plan pauschal in fxPerTier",
    requiresSalary: false,
  },
  {
    name: "C24",
    curve: true,
    curveNote: "Curve: kompatibel (Mastercard Debit), nicht separat belegt",
    cardType: "Mastercard Debit (Max: Metall-Mastercard)",
    url: "https://www.c24.de/preise",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (aufs Girokonto)" },
    ],
    funding: "Girokonto per SEPA kostenlos, 1% Zinsen aufs Guthaben",
    sellsCrypto: false,
    pricingUrl: "https://www.c24.de/preise",
    variants: [
      { tier: "Smart", path: "0,05% Basis", minBalanceEur: 0, rate: 0.0005, annualFeeEur: 0, interestAPY: 0.01, interestNote: "1% Zinsen aufs Girokonto" },
      { tier: "Plus", path: "0,5%", minBalanceEur: 0, rate: 0.005, capEur: 12, annualFeeEur: 5.90 * 12, interestAPY: 0.01, interestNote: "1% Zinsen aufs Girokonto" },
      { tier: "Max", path: "1%", minBalanceEur: 0, rate: 0.01, capEur: 24, annualFeeEur: 9.90 * 12, interestAPY: 0.01, interestNote: "1% Zinsen aufs Girokonto" },
    ],
    cashbackCurrency: "EUR (Cashback)",
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0,
    interestAPY: 0.01,
    interestNote: "1% Zinsen aufs Girokonto",
    notes: "0,05/0,5/1% Basis-Cashback je Modell (Plus danach 0,1%, Max danach 0,2% — hier nur bis zum Cap gerechnet); Reise-Cashback 3% (Max 10% einmal jährlich); zeitweise Aktions-Cashback bis 2,5/5/10%; Einlagensicherung 100.000 €",
    requiresSalary: false,
  },
  {
    name: "N26",
    curve: true,
    curveNote: "Curve: kompatibel (Mastercard Debit), nicht separat belegt",
    cardType: "Mastercard Debit",
    url: "https://n26.com/de-de/konten-vergleichen",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (aufs N26-Girokonto)" },
    ],
    funding: "SEPA aufs N26-Girokonto kostenlos",
    sellsCrypto: false,
    pricingUrl: "https://n26.com/de-de/preise",
    variants: [
      { tier: "Standard", path: "kostenlos · kein Cashback", minBalanceEur: 0, rate: 0, annualFeeEur: 0 },
      { tier: "Smart", path: "kein Cashback", minBalanceEur: 0, rate: 0, annualFeeEur: 4.90 * 12 },
      { tier: "Go", path: "kein Basis-Cashback", minBalanceEur: 0, rate: 0, annualFeeEur: 9.90 * 12 },
      { tier: "Metal", path: "kein Basis-Cashback", minBalanceEur: 0, rate: 0, annualFeeEur: 16.90 * 12 },
      { tier: "Aura", path: "3%", minBalanceEur: 0, rate: 0.03, capEur: 20, annualFeeEur: 55 * 12 },
    ],
    cashbackCurrency: "EUR (Cashback)",
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0, // Kartenzahlung in Fremdwährung ohne N26-Aufschlag (Mastercard-Kurs)
    interestAPY: 0,
    interestNote: "kein Zins aufs Girokonto; Tagesgeld separat (0,25–2,25% p. a. je Modell, nicht kartenverfügbar)",
    notes: "Keine echte Kreditkarte, sondern Debit-Mastercard (sofortige Belastung, keine Teilzahlung) — hier wegen des Aura-Cashbacks mitgeführt. Nur Aura: 3% auf bargeldlose Kartenzahlungen am POS und im E-Commerce (Inland, EWR, weltweit), ausgeschlossen sind Bargeldabhebungen, bargeldähnliche Transaktionen (Gaming, Glücksspiel, Lotterie, Krypto-Käufe, Fremdwährungsumtausch), Überweisungen und Zahlungsdienste (MCC des Händlers, N26 haftet nicht für Zuordnung; Storno/Erstattung streicht Cashback rückwirkend), Auszahlung zu Beginn des Folgemonats, max. 20 €/Monat (240 €/Jahr) bei 660 €/Jahr Kontogebühr (Jahreszahlung 594 €); Business Aura 1% ohne Deckel (nur ATM ausgeschlossen); Go/Metal: 1% Reise-Cashback nur außerhalb EWR/UK/CH, Aktion max. 12 Monate mit Opt-in in der App — nicht eingerechnet; Standard/Smart/Go/Metal sonst 0%; Kartenzahlung weltweit 0% FX; Bargeld in Fremdwährung 1,7% bei Standard/Smart, 0% ab Go; Aura-Extras (Amazon Prime, Google AI Pro, NordVPN, Lounges, Versicherungen, 15 Trades/Monat, eSIM) nicht eingerechnet; physische Karte bei Standard einmalig 10 €",
    requiresSalary: false,
    lastVerified: "2026-12-24",
  },
  {
    name: "Tria",
    curve: true,
    curveNote: "Curve: kompatibel (Visa Debit), nicht separat belegt",
    cardType: "Visa Debit (Rain)",
    url: "https://www.tria.so/",
    fundingOptions: [
      { label: "SEPA", pct: 0.0025, fixedEur: 1, note: "1 € + 0,25% je Einzahlung" },
      { label: "Krypto (Tria Wallet)", pct: 0, note: "kostenlos zzgl. Netzwerk/Swap", crypto: true },
    ],
    funding: "Self-custodiale Tria Wallet (Aufladung ohne Tria-Gebühr, Netzwerk/Swap des Providers möglich) · SEPA (Noah): 1 € + 0,25% je Einzahlung",
    sellsCrypto: false, // keine volatilen Coins
    sellsStablecoin: true, // zahlt aus Stablecoin-Balance der Self-Custody-Wallet (USDT/USDC)
    pricingUrl: "https://www.tria.so/",
    hasBands: true,
    bands: {
      Lite: [{ upto: 1000, rate: 0.015 }, { upto: Infinity, rate: 0.005 }],
      Pro: [{ upto: 1000, rate: 0.045 }, { upto: Infinity, rate: 0.01 }],
      Max: [{ upto: 2000, rate: 0.06 }, { upto: Infinity, rate: 0.01 }],
    },
    variants: [
      { tier: "Lite", path: "1,5% bis $1.000 Umsatz/Monat", minBalanceEur: 0, annualFeeUsd: 20 },
      { tier: "Pro", path: "4,5% bis $1.000 Umsatz/Monat", minBalanceEur: 0, annualFeeUsd: 109 },
      { tier: "Max", path: "6% bis $2.000 Umsatz/Monat", minBalanceEur: 0, annualFeeUsd: 250 },
    ],
    cashbackCurrency: "USDT",
    // Tria: Auszahlung in Batches, kein fester Termin (Claim-Fenster ca. 1 Woche)
    cashbackHoldingDays: 14,
    cashbackHoldingNote: "Distribution in Batches (kein fester Termin), danach im Claim-Fenster (ca. 1 Woche) abholen",
    usdDenominated: true, // Cashback in USDT (USD) -> Währungsrisiko gegen Euro
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.01, // 1% Visa-FX auf Nicht-USD-Käufe
    fxOnEur: true, // USD-Abrechnung: FX fällt bereits auf Euro-Käufe an (EUR→USD)
    spendFeePct: 0.005, // 0,5% Tria-Kaufgebühr auf jeden Umsatz (in Gebühren)
    interestAPY: 0,
    interestNote: "kein Zins (Earn separat, gebunden)",
    notes: "Self-custodiale Visa (Rain), Cashback in USDT; Mitgliedschaft nötig (Lite $20, Pro $109, Max $250/Jahr, Promo-Preise möglich); über dem Band 0,5/1%; pro Euro-Kauf 0,5% Tria-Gebühr + 1% Visa-FX (EUR→USD-Abrechnung) = 1,5% gesamt. Befristet (seit 15.12.2026): 10 $ Karten-Guthaben (TLP) für neue Mitglieder, die binnen 7 Tagen nach Kontoeröffnung eine Mitgliedschaft kaufen (nur Kartenkäufe, nicht auszahlbar) — nur Hinweis, nicht eingerechnet.",
    requiresSalary: false,
  },
  {
    name: "Plasma One",
    curve: true,
    curveNote: "Curve: kompatibel (Visa Debit/Kredit), nicht separat belegt",
    cardType: "Visa Signature (Standard/Premium), Visa Infinite (Platinum)",
    url: "https://www.plasma.org/personal",
    fundingOptions: [
      { label: "SEPA", pctByTier: { Standard: 0.001, Premium: 0.001, Platinum: 0 }, fixedEurByTier: { Standard: 0.5 / EUR_USD, Premium: 0.5 / EUR_USD, Platinum: 0 }, note: "0,10% + 0,50 $ (Platinum frei)" },
      { label: "Krypto (USDT/USDC u. a.)", pct: 0, note: "0,15–0,75% je Asset", crypto: true },
    ],
    funding: "SEPA in EUR 0,10% + 0,50 $ (Standard) · Krypto-Einzahlung 0,15–0,75% je Asset zzgl. Netzwerk",
    sellsCrypto: false, // keine volatilen Coins
    sellsStablecoin: true, // zahlt aus USD-Stablecoin-Balance (Cash-Konto)
    pricingUrl: "https://www.plasma.org/help/en/articles/15506768-cashback-rates-and-spend-bands-by-tier",
    hasBands: true,
    bands: {
      Standard: [{ upto: 500, rate: 0.01 }, { upto: Infinity, rate: 0.001 }],
      Premium: [{ upto: 1000, rate: 0.02 }, { upto: 2000, rate: 0.01 }, { upto: Infinity, rate: 0.0025 }],
      Platinum: [{ upto: 3000, rate: 0.03 }, { upto: 10000, rate: 0.02 }, { upto: Infinity, rate: 0.01 }],
    },
    fxPerTier: { Standard: 0.02, Premium: 0.005, Platinum: 0 },
    variants: [
      { tier: "Standard", path: "kostenlos", minBalanceEur: 0, annualFeeUsd: 0 },
      { tier: "Premium", path: "Abo ($600/Jahr)", minBalanceEur: 0, annualFeeUsd: 600 },
      { tier: "Premium", path: "XPL-Lock (40.000 XPL, 12 Monate)", minBalanceEur: 0, annualFeeUsd: 0, lock: { symbol: "XPL", amount: 40000, lockMonths: 12 }, depositNote: "40.000 XPL für 12 Monate gesperrt" },
      { tier: "Platinum", path: "Abo ($2.500/Jahr)", minBalanceEur: 0, annualFeeUsd: 2500 },
      { tier: "Platinum", path: "XPL-Lock (200.000 XPL, 12 Monate)", minBalanceEur: 0, annualFeeUsd: 0, lock: { symbol: "XPL", amount: 200000, lockMonths: 12 }, depositNote: "200.000 XPL für 12 Monate gesperrt" },
    ],
    cashbackCurrency: "XPL",
    // Plasma One: wöchentliche Auszahlung in XPL
    cashbackHoldingDays: 7,
    cashbackHoldingNote: "wöchentliche Auszahlung (bis zu 7 Tage Wartezeit)",
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.02,
    interestAPY: 0,
    interestNote: "Earn auf Cash-Balance separat (gebunden)",
    notes: "Cashback in XPL (Kurs schwankt, wöchentliche Auszahlung); Premium/Platinum wahlweise per Abo oder XPL-Lock (40.000 / 200.000 XPL für 12 Monate, Stand 05.12.2026); zeitlich begrenzte Boosts (z. B. eBay 10%, Apple/Reisen bis 20%) nicht eingerechnet; lokale Rewards 20% bei gewählten Händlern (Premium bis $10, Platinum bis $50/Monat) nicht eingerechnet; FX: Standard ~2%, Premium bis $3.000/Monat Ausland weitgehend frei, Platinum 0%",
    requiresSalary: false,
  },
  {
    name: "Invity",
    curve: true,
    curveNote: "Curve: kompatibel (Visa Debit), nicht separat belegt",
    cardType: "Visa Debit",
    url: "https://invity.io/de/invity-card",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos" },
      { label: "Bitcoin einzahlen", pct: 0, note: "nur Netzwerkgebühr", crypto: true },
    ],
    funding: "SEPA kostenlos · Bitcoin-Aufladung (Karte in EUR oder BTC zahlbar)",
    sellsCrypto: true, // optionaler BTC-Modus verkauft BTC (Umschalter in App); EUR-Modus ohne Verkauf
    pricingUrl: "https://invity.io/de/invity-card",
    variants: [
      { tier: "Basis", path: "ohne Investition", minBalanceEur: 0, rate: 0, annualFeeEur: 4 * 12, depositNote: "kein Cashback" },
      { tier: "Regelmäßig", path: "1%", minBalanceEur: 0, rate: 0.01, capEur: 5, annualFeeUsd: 0, depositNote: "ab 240 €/Monat Auto-Investment" },
      { tier: "Häufig", path: "1%", minBalanceEur: 0, rate: 0.01, capEur: 10, annualFeeUsd: 0, depositNote: "ab 480 €/Monat Auto-Investment" },
      { tier: "Extra", path: "1%", minBalanceEur: 0, rate: 0.01, capEur: 20, annualFeeUsd: 0, depositNote: "ab 960 €/Monat Auto-Investment" },
    ],
    cashbackCurrency: "BTC",
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0,
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "1% Cashback (die 1,5-%-Aktion lief nur bis 30.11.2026) nur bei Qualifikation (Karte + ≥240 € Monatsstrategie); Cashback in BTC auf Ausgaben bis 500/1.000/2.000 € je Stufe; physische Karte ab Dez 2026 (virtuell Q1 2027); Aufrundung optional ohne Cashback",
    requiresSalary: false,
  },
  {
    name: "SumUp",
    cardType: "Mastercard Debit",
    curve: true,
    curveNote: "Curve: kompatibel (Mastercard Debit), Cashback bleibt EUR",
    url: "https://www.sumup.com/de-de/privat/",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (aufs SumUp-Konto)" },
    ],
    funding: "SEPA aufs SumUp-E-Geld-Konto kostenlos",
    sellsCrypto: false,
    pricingUrl: "https://www.sumup.com/de-de/preise/",
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 0.005 },
    ],
    // 2% Supermärkte (anteilig über "Anteil Lebensmittel"); bis 5% bei teilnehmenden Händlern nur Hinweis
    groceryRate: 0.02,
    cashbackCurrency: "EUR (Cashback)",
    monthlyCapEur: 10, // max. 10 € Cashback je 30 Tage
    annualFee: 0,
    fxFee: 0, // kein eigenes FX-Entgelt laut Preisverzeichnis
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "0,5% sonstige Kartenzahlungen; 2% Supermärkte (über 'Anteil Lebensmittel' modelliert); bis 5% bei teilnehmenden SumUp-Händlern (nur Hinweis), Raten in App variabel; max. 10 € Cashback/30 Tage; kostenloses E-Geld-Konto (SumUp EU Payments UAB) ohne Einlagensicherung; 3× ATM/Monat kostenlos, Fremdwährungs-ATM danach 2%",
    requiresSalary: false,
  },
  {
    name: "Magenta Pay",
    cardType: "Visa Debit (virtuell)",
    curve: true,
    curveNote: "Curve: funktioniert; keine Coins nur bei Curve + PayPal (Magenta-Pay-Hilfe)",
    curveUrl: "https://de.support.magenta.pay/hc/de-de/articles/21741368752017-Bei-welchen-Transaktionen-kann-man-keine-Coins-verdienen",
    url: "https://www.telekom.de/hilfe/magenta-pay",
    logoDomain: "magenta.pay", // Favicon: Magenta Pay statt Telekom-Hauptseite
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos, bis 3 Werktage" },
      { label: "Karten-Aufladung", pct: 0, note: "kostenlos (Visa/Mastercard)" },
    ],
    funding: "Karten-Aufladung (Visa/Mastercard) kostenlos · SEPA kostenlos, bis 3 Werktage",
    sellsCrypto: false, // reine Fiat-Karte
    pricingUrl: "https://de.support.magenta.pay/hc/de-de/articles/21741368752017-Bei-welchen-Transaktionen-kann-man-keine-Coins-verdienen",
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 0.01 }, // 1 Coin je 1 €, 100 Coins = 1 €
    ],
    cashbackCurrency: "Coins (Telekom-intern, 100 = 1 €)",
    cashbackInternalCurrency: true, // kein Krypto-Coin, sondern Telekom-internes Guthaben (1:1 EUR)
    canRespend: false,
    monthlyCap: null, // kein Cap, nur Monatslimit 15.000 €
    annualFee: 0,
    fxFee: 0.025, // max. 7,50 € je Transaktion
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "1% ohne Cap; FX 2,5% (max. 7,50 €/Zahlung); nur virtuelle Karte, kein Bargeld im Ausland",
    requiresSalary: false,
  },
  {
    name: "Amex Gold",
    cardType: "American Express Gold (Charge-Karte)",
    curve: false,
    curveNote: "Curve: nicht unterstützt (Amex)",
    curveUrl: "https://kreditkartenheld.com/ratgeber/curve-karte-erfahrungen/",
    url: "https://www.americanexpress.com/de-de/kreditkarten/gold-card/",
    fundingOptions: [
      { label: "Monatsrechnung per Lastschrift", pct: 0, note: "kein Aufladen nötig" },
    ],
    funding: "kein Aufladen — Monatsrechnung per Lastschrift",
    pricingUrl: "https://www.americanexpress.com/de-de/kreditkarten/gold-card/",
    tiers: [
      { name: "Gold", minBalanceEur: 0, rate: 0.005 }, // 1 MR-Punkt je €, ~0,5% Gegenwert
    ],
    cashbackCurrency: "Membership Rewards",
    canRespend: false,
    monthlyCap: null,
    annualFeeEur: 240, // 240 €/Jahr
    fxFee: 0.02,
    interestAPY: 0,
    interestNote: "Charge-Karte, keine Zinsen",
    notes: "1 MR-Punkt je € (~0,5%); 240 €/Jahr — trägt sich nur über ~450 € Guthaben/Reisen; Punkte werden monatlich mit der Abrechnung gutgeschrieben",
    requiresSalary: false,
  },
  {
    name: "Instabank",
    cardType: "Visa Kreditkarte (Revolving)",
    curve: true,
    url: "https://instabank.de/kreditkarte",
    fundingOptions: [
      { label: "Monatsrechnung per SEPA", pct: 0, note: "kein Aufladen nötig" },
    ],
    pricingUrl: "https://instabank.de/vollstandige-preisliste",
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 0 }, // nur wechselnder Kategorie-Rabatt
    ],
    cashbackCurrency: "Rechnungsrabatt (Kategorie)",
    canRespend: false,
    monthlyCapEur: 50, // max. 50 €/Monat, zusätzlich 300 €/Jahr
    annualCapEur: 300,
    annualFee: 0,
    fxFee: 0.0249,
    interestAPY: 0,
    interestNote: "kein Guthabenzins",
    funding: "kein Aufladen; Monatsrechnung per SEPA · Auszahlung Kreditrahmen 2,69%",
    notes: "Rabatt nur auf wechselnde Monatskategorie (max. 50 €/Mon., 300 €/Jahr); 0 zinsfreie Tage, 18,9% ab Tag 1; Bargeld 2,69%",
    requiresSalary: false,
  },
  {
    name: "Amex Green",
    cardType: "American Express Green (Charge-Karte)",
    curve: false,
    curveNote: "Curve: nicht unterstützt (Amex)",
    curveUrl: "https://kreditkartenheld.com/ratgeber/curve-karte-erfahrungen/",
    url: "https://www.americanexpress.com/de/kreditkarten/green-card/",
    fundingOptions: [
      { label: "Monatsrechnung per Lastschrift", pct: 0, note: "kein Aufladen nötig" },
    ],
    funding: "kein Aufladen — Monatsrechnung per Lastschrift",
    sellsCrypto: false,
    pricingUrl: "https://www.americanexpress.com/de/kreditkarten/green-card/",
    tiers: [
      { name: "Green", minBalanceEur: 0, rate: 0.005 }, // 1 MR-Punkt je €, ~0,5% Gegenwert
    ],
    cashbackCurrency: "Membership Rewards",
    canRespend: false,
    monthlyCap: null,
    annualFeeEur: 55, // 55 €/Jahr
    fxFee: 0.02,
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "1 MR-Punkt je € (~0,5%); 55 €/Jahr; 2% nur bei Fremdwährung; Punkte werden monatlich mit der Abrechnung gutgeschrieben",
    requiresSalary: false,
  },
  {
    name: "OKX",
    cardType: "Mastercard Debit",
    curve: true,
    url: "https://www.okx.com/card",
    fundingOptions: [
      { label: "SEPA", pct: 0.001, note: "SEPA kostenlos, ~0,1% Spread EUR→USDG" },
      { label: "Krypto-Einzahlung", pct: 0, note: "Nur Netzwerkgebühr", crypto: true },
    ],
    funding: "SEPA auf OKX kostenlos, ~0,1% Spread EUR→USDG · Krypto-Einzahlung nur Netzwerkgebühr",
    sellsCrypto: false, // keine volatilen Coins
    sellsStablecoin: true, // Zahlung in USDG/USDC direkt vom OKX-Pay-Konto
    pricingUrl: "https://www.okx.com/help/okx-card-fees-and-limits",
    // Tiers nach Guthaben in EUR (VIP-Level des OKX-Kontos)
    tiers: [
      { name: "VIP 4+", minBalanceEur: 5000000, rate: 0.10, capEur: 1000 },
      { name: "VIP 3", minBalanceEur: 2000000, rate: 0.05, capEur: 1000 },
      { name: "VIP 2", minBalanceEur: 200000, rate: 0.045, capEur: 450 },
      { name: "VIP 1", minBalanceEur: 100000, rate: 0.04, capEur: 300 },
      { name: "Standard (Non-VIP)", minBalanceEur: 0, rate: 0.02, capEur: 50 }, // 2% bis 50 €/Monat
    ],
    cashbackCurrency: "USDG",
    usdDenominated: true, // Cashback in USDG (USD-Stablecoin) -> Währungsrisiko gegen Euro
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0,
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "Mastercard Debit (EEA via Monavate), Cashback nur auf USDG-Zahlungen, Auszahlung in USDG innerhalb 72h. Kein FX-Aufschlag, ~0,1% Stablecoin-Spread. Befristete EEA-Aktion bis 26.12.2026, 23:59 MEZ: +2% Extra-Cashback in USDG bis 20 € (Opt-in in der App) — nur Hinweis, nicht eingerechnet.",
    requiresSalary: false,
  },
  {
    name: "BitMart",
    cardType: "Visa Debit",
    curve: true,
    url: "https://www.bitmart.com/card",
    fundingOptions: [
      { label: "Krypto-Einzahlung auf Spot", pct: 0, note: "Nur Netzwerkgebühr (USDT/USDC)", crypto: true },
    ],
    funding: "Krypto-Einzahlung aufs Spot-Konto nur Netzwerkgebühr (USDT/USDC)",
    sellsCrypto: true, // optionale BTC/ETH-Zahlung verkauft Coins (siehe Hinweise)
    sellsStablecoin: true, // USDT/USDC-Zahlung direkt aus dem Spot-Konto
    pricingUrl: "https://www.bitmart.com/card",
    // Tiers nach Guthaben in USD (minBalance intern in EUR umgerechnet)
    tiers: [
      { name: "VIP 3", minBalanceEur: 50000 / EUR_USD, rate: 0.035, cap: 750 },
      { name: "VIP 2", minBalanceEur: 20000 / EUR_USD, rate: 0.025, cap: 200 },
      { name: "VIP 1", minBalanceEur: 8000 / EUR_USD, rate: 0.02, cap: 200 },
      { name: "Regular", minBalanceEur: 0, rate: 0.01, cap: 20 }, // 1% bis 20 $/Monat
    ],
    cashbackCurrency: "USDT",
    usdDenominated: true, // Guthaben-Tiers & Cashback in USDT (USD) -> Währungsrisiko gegen Euro
    usdMinBalance: true, // VIP-Mindesteinlage in USD/USDT-Guthaben
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.013, // 1,3% FX
    fxOnEur: true, // USD-Abrechnung: FX fällt bereits auf Euro-Zahlungen an (EUR→USD)
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "Visa Debit (EEA), virtuelle Karte kostenlos (physisch ~70 $), Cashback in USDT am 15. des Folgemonats ins Spot-Konto. Promo-Kategorien bis 5–5,5% nicht eingerechnet. 1,3% FX auf EUR-Zahlungen (USD-Abrechnung); Zahlung in BTC/ETH verkauft Coins, bei USDT/USDC greift § 23 EStG auf EUR/USD-Wechselkursschwankungen.",
    requiresSalary: false,
  },
  {
    name: "Bitget Wallet Card",
    cardType: "Mastercard Prepaid (virtuell, Self-Custody)",
    curve: false,
    curveNote: "Curve: Prepaidkarte, üblicherweise nicht unterstützt",
    url: "https://web3.bitget.com/de/card",
    logoDomain: "bitget.com",
    fundingOptions: [
      { label: "Krypto (Bitget Wallet)", pct: 0, note: "kostenlos, nur Netzwerkgebühr (USDT/USDC/ETH/SOL)", crypto: true },
    ],
    funding: "Krypto-Aufladung aus der Self-Custody-Bitget-Wallet kostenlos (nur Netzwerkgebühr); kein SEPA-Direktweg",
    sellsCrypto: true, // Karte wandelt Wallet-Guthaben (ETH/SOL …) bei der Zahlung in Fiat
    sellsStablecoin: true, // Wallet-Guthaben kann auch USDT/USDC sein
    usdDenominated: true, // Kartenwährung USD, Guthaben in Krypto -> Währungsrisiko gegen Euro
    pricingUrl: "https://web3.bitget.com/de/card",
    // 2% Basis-Assetback auf die ersten ~200 $/Monat (Cap 4 $/Monat).
    // 3% (Cap 6 $) nur für Neukunden bzw. ab Monatsschwelle -> nur Hinweis, nicht eingerechnet.
    tiers: [
      { name: "Base", minBalanceEur: 0, rate: 0.02, cap: 4 },
    ],
    cashbackCurrency: "USDC/BTC/Gold/US-Aktien (wahlweise)",
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.017, // 1,7% auf Nicht-USD-Zahlungen (veröffentlichte USD-Programme)
    fxOnEur: true, // USD-Abrechnung: FX fällt bereits auf Euro-Zahlungen an
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "Virtuelle Prepaid-Mastercard (EWR/UK; Herausgeber Immersve/Monavate, Self-Custody-Bitget-Wallet, kein Exchange-Konto nötig); Assetback 2% Basis auf die ersten ~200 $ Monatsumsatz (Cap ~4 $/Monat), 3% (Cap ~6 $) für Neukunden bzw. ab ~200 $ Monatsumsatz — nur Hinweis, nicht eingerechnet; Auszahlung in wählbarem Asset (USDC/BTC/Gold/XAUT/US-Aktien); 0 € Jahresgebühr, virtuelle Aktivierung 0,10 $ in 72 h, danach 10 $ (im Modell 10 $); 1,7% FX auf Nicht-USD-Zahlungen (EUR-Käufe) + Krypto-Umwandlung 0,05–0,2%; Willkommensbonus bis 20 $ (befristet, nicht eingerechnet); physische Karte nur APAC, in DE nur virtuell (Apple/Google Pay); Hinweis: Herausgeber ohne EU-Lizenz/MiCA-Zulassung, EWR-Bedingungen teils unklar",
    selfCustody: true,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "Ausweis/Reisepass/Führerschein + NFC-Selfie (EEA)",
    proofOfAddressRequirement: null,
    sourceOfFundsChecks: null,
    lifecycleStatus: "active",
    requiresSalary: false,
    issuanceFeeUsd: 10,
  },
  {
    name: "Pulsar Money",
    cardType: "Visa Debit (virtuell, Wirex)",
    curve: true,
    curveNote: "Curve: kompatibel (Visa Debit virtuell), nicht separat belegt",
    url: "https://pulsar.money",
    logoDomain: "pulsar.money",
    fundingOptions: [
      { label: "Stablecoin", pct: 0, note: "USDT/USDC (USD) bzw. EURC (EUR) 1:1, keine Pulsar-Gebühr" },
      { label: "SEPA (EUR-Konto)", pct: 0, note: "kostenlos (EUR-Konto, 29 EU-Länder)" },
    ],
    funding: "Stablecoins USD (USDT/USDC) / EUR (EURC) 1:1 ohne Pulsar-Gebühr · SEPA aufs EUR-Konto kostenlos (Netzwerk-/Exchange-Gebühren möglich)",
    sellsCrypto: false, // keine volatilen Coins
    sellsStablecoin: true, // zahlt aus Stablecoin-Konten USDT/USDC/EURC (SEPA EUR-Konto)
    pricingUrl: "https://pulsar.money",
    hasBands: true,
    // Basis-Raten (dauerhaft); Dezember-Kampagnen (Pro 4–5%, Arc bis 10%, Boni) nur in Hinweisen
    bands: {
      Free: [{ upto: 1000, rate: 0.005 }, { upto: Infinity, rate: 0.0025 }],
      Pro: [{ upto: Infinity, rate: 0.02 }],
      Ultra: [{ upto: 5000, rate: 0.05 }, { upto: 10000, rate: 0.02 }, { upto: Infinity, rate: 0 }],
    },
    variants: [
      { tier: "Free", path: "0,5% · 0 $/Jahr", minBalanceEur: 0, annualFeeUsd: 0 },
      { tier: "Pro", path: "2% · 120 $/Jahr", minBalanceEur: 0, annualFeeUsd: 120 },
      { tier: "Ultra", path: "bis 5% · 1.200 $/Jahr", minBalanceEur: 0, annualFeeUsd: 1200 },
    ],
    cashbackCurrency: "USDC (Pulsar Points)",
    // Pulsar: wöchentliche Gutschrift der Points, Einlösung als USDC-Erstattung
    cashbackHoldingDays: 7,
    cashbackHoldingNote: "wöchentliche Gutschrift, Einlösung als USDC-Erstattung",
    // 100-%-Erstattung kostet 125 statt 100 Points je 1 $ → 80 % Wert
    cashbackFactor: 0.8,
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.01, // 1% nur bei Währungsumrechnung; EUR aus EUR-Guthaben = 0%
    interestAPY: 0,
    interestNote: "Earn-Vaults variabel (nicht kartenverfügbar)",
    notes: "Virtuelle Visa (Herausgeber Wirex), USD-/EUR-Konto, Aufladung mit Stablecoins 1:1 ohne Pulsar-Gebühr; Cashback als Pulsar Points (Einlösung als USDC-Erstattung, Gültigkeit 30 Tage Free / 60 Tage Pro / 120 Tage Ultra, wöchentliche Gutschrift); Wert hier mit 100-%-Erstattung gerechnet (125 Points je 1 $ statt 100 → 80 % Wert); Basis-Raten: Free 0,5% (dann 0,25%), Pro 2%, Ultra 5% bis 5.000 $ / 2% bis 10.000 $ (Raten programmbasiert, monatlich neu); Dezember-Aktion (Pro 4–5% bis 1.500 $, Arc bis 10% bis 31.12., Ultra-Startbonus 400 $) = befristet, nur Hinweis, nicht eingerechnet; FX 1% nur bei Währungsumrechnung, ATM nicht verfügbar (nur virtuell)",
    requiresSalary: false,
  },
  {
    name: "Oobit",
    cardType: "Visa Debit (virtuell, Rain)",
    curve: true,
    curveNote: "Curve: kompatibel (Visa Debit virtuell), nicht separat belegt",
    url: "https://www.oobit.com",
    logoDomain: "oobit.com",
    fundingOptions: [
      { label: "Krypto (Wallet / Oobit)", pct: 0, note: "direkt aus dem Guthaben, kein separates Aufladen" },
    ],
    funding: "Direkt aus Krypto-Guthaben (eigene Wallet oder Oobit) — kein Aufladen nötig",
    sellsCrypto: true, // je Zahlung wird genau der Betrag verkauft (u. a. OOB/BTC/ETH)
    sellsStablecoin: true, // USDT-Zahlungsvariante (5%-Payout) verkauft USDT
    pricingUrl: "https://support.oobit.com/en/articles/17673770-what-are-oobit-s-fees",
    variants: [
      { tier: "OOB-Token", path: "10% (Auszahlung in OOB)", minBalanceEur: 0, rate: 0.10, cap: 100, annualFeeUsd: 0 },
    ],
    cashbackCurrency: "OOB",
    // Alle Payouts sind USD-denominiert (OOB, XAUT/Gold, USDT) -> EUR/USD-Währungsrisiko
    cashbackTokenSymbol: "OOB", // OOB-Token, kein Kurs gemessen -> Risiko-Abschlag 50%
    // Rewards sind 1–3 Tage pending (Bestätigung nach Zahlungsabschluss) und danach
    // bis zur nächsten Zahlung (1 Tag) gebunden: 3 + 1 = 4 Tage.
    cashbackHoldingDays: 4,
    // Haltefrist/Hinweis gilt nur für OOB (nicht in Fiat umtauschbar); XAUT ist
    // ein Gold-Token und jederzeit verkaufbar (T+1) -> Hinweis je Payout.
    payouts: [
      { label: "OOB · 10%", factor: 1, currency: "OOB", tokenSymbol: "OOB", usd: true, rate: 0.10, cap: 100,
        cashbackHoldingDays: 4, cashbackHoldingNote: "1–3 Tage pending bis zur Gutschrift + bis zur nächsten Zahlung (1 Tag); OOB nicht in Fiat umtauschbar, nur per Karte ausgebbar",
        note: "10% in OOB bei Zahlung mit OOB (erste 1.000 $/Monat, max 100 $ Cashback)" },
      { label: "XAUT · 5% (EEA)", factor: 1, currency: "XAUT", usd: true, rate: 0.05, cap: 10,
        cashbackHoldingDays: 4, cashbackHoldingNote: "1–3 Tage pending bis zur Gutschrift + bis zur nächsten Zahlung (1 Tag); Gold-Token, jederzeit verkaufbar (T+1)",
        note: "5% in Tether Gold bei Zahlung mit USDT (erste 200 $/Monat, max 10 $)" },
      { label: "USDT · 5% (US)", factor: 1, currency: "USDT", usd: true, rate: 0.05, cap: 10,
        note: "5% in USDT für US-Residents (erste 200 $/Monat, max 10 $); im EEA zahlt Oobit stattdessen XAUT" },
    ],
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.015, // bis 1,5% auf Nicht-USD-Zahlungen
    fxOnEur: true, // USD-Abrechnung: FX fällt bereits auf Euro-Zahlungen an
    spendFeePct: 0.01, // 1% Kartengebühr je Zahlung (min 0,25 $)
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "Virtuelle Visa (Rain), zahlt aus Krypto-Guthaben (eigene Wallet oder Oobit), 1% Kartengebühr je Zahlung (min 0,25 $); Reward-Währung wählbar: 10% in OOB bei Zahlung mit OOB (erste 1.000 $/Monat, max 100 $, OOB-Tokenrisiko ~50%) oder 5% bei Zahlung mit USDT (erste 200 $/Monat, max 10 $) — ausgezahlt in XAUT (EEA) bzw. USDT (US); Gutschrift erst nach Zahlungsabschluss (1–3 Tage pending), Rewards nicht auszahlbar (nur für Kartenzahlungen, ATM-Auszahlung 2,5%); bis 1,5% FX auf Nicht-USD, OOB-Swap 1,1% (vorher 3%); Black-Friday-Referral 50 $ endete 10.12.2026",
    requiresSalary: false,
  },
  {
    name: "Coinbase",
    cardType: "Visa Debit (Prepaid)",
    curve: true,
    url: "https://www.coinbase.com/card",
    fundingOptions: [
      { label: "SEPA", pct: 0, note: "kostenlos (EUR/USDC)" },
      { label: "Krypto-Verkauf", pct: 0.0249, note: "~2,49% Spread bei Krypto-Verkauf", crypto: true },
    ],
    funding: "SEPA (EUR/USDC) kostenlos · Krypto-Verkauf ~2,49% Spread",
    sellsCrypto: false, // EUR-Zahlung ohne Verkauf; USDC-Zahlung ist Stablecoin-Verkauf
    sellsStablecoin: true, // USDC-Zahlung aus dem Stablecoin-Guthaben
    pricingUrl: "https://help.coinbase.com/en/coinbase/trading-and-funding/coinbase-card/coinbase-card-for-the-eu-and-uk",
    tiers: [
      { name: "Standard (EU)", minBalanceEur: 0, rate: 0 },
    ],
    cashbackCurrency: "Kein Cashback (EU)",
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0,
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "In der EU/Deutschland aktuell KEIN Cashback (1–4% Rewards nur für US-Kunden). 0 € Jahresgebühr und Ausstellung, EUR/USDC-Zahlung gebührenfrei, Krypto-Verkauf mit ~2,49% Spread.",
    selfCustody: false,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "Identität, Einkommen und weitere Angaben",
    proofOfAddressRequirement: "required",
    sourceOfFundsChecks: null,
    lifecycleStatus: "active",
    requiresSalary: false,
    issuanceFeeUsd: 0,
  },
  {
    name: "Amex Platinum",
    cardType: "American Express Platinum (Charge-Karte)",
    curve: false,
    curveNote: "Curve: nicht unterstützt (Amex)",
    curveUrl: "https://kreditkartenheld.com/ratgeber/curve-karte-erfahrungen/",
    url: "https://www.americanexpress.com/de-de/kreditkarten/platinum-card/",
    fundingOptions: [
      { label: "Monatsrechnung per Lastschrift", pct: 0, note: "kein Aufladen nötig" },
    ],
    funding: "kein Aufladen — Monatsrechnung per Lastschrift",
    bonusEur: 425,
    bonusNote: "bis zu 85.000 MR-Punkte: 40.000 ab 6.000 € + 45.000 ab weiteren 4.000 € Umsatz in 6 Monaten (~0,5 ct/Punkt)",
    bonusDealUrl: "https://www.americanexpress.com/de-de/amexcited/benefits/amex-willkommensbonus-12517",
    sellsCrypto: false,
    pricingUrl: "https://www.americanexpress.com/de-de/kreditkarten/platinum-card/",
    tiers: [
      { name: "Platinum", minBalanceEur: 0, rate: 0.005 }, // 1 MR-Punkt je €, ~0,5% Gegenwert
    ],
    cashbackCurrency: "Membership Rewards",
    canRespend: false,
    monthlyCap: null,
    annualFeeEur: 720, // 720 €/Jahr (60 €/Monat)
    fxFee: 0.02,
    interestAPY: 0,
    interestNote: "Charge-Karte, keine Zinsen",
    notes: "1 MR-Punkt je € (~0,5%); 720 €/Jahr (60 €/Monat); 2% Fremdwährungsentgelt; Bargeld 4% (min. 5 €); Reise-/Versicherungsleistungen und Guthaben (200 € Online-Reiseguthaben, 150 € Restaurantguthaben, 200 € SIXT ride u. a., zusammen bis ~650–770 €/Jahr) nicht eingerechnet; Lounge-Zugang (Priority Pass), Hotel-/Mietwagenstatus, Reiseversicherungen, eine Platinum-Zusatzkarte inklusive",
    requiresSalary: false,
  },
  {
    name: "BBVA Kreditkarte",
    curve: true,
    curveNote: "Curve: kompatibel? (nicht belegt; Mastercard Kreditkarte, sollte technisch gehen)",
    cardType: "Mastercard Kreditkarte (zu BBVA Girokonto)",
    url: "https://www.bbva.de/allgemein/landings/freunde-werben.html",
    isRef: true,
    refCode: "77560315027517",
    logoDomain: "bbva.de",
    fundingOptions: [
      { label: "Monatsrechnung (BBVA Girokonto)", pct: 0, note: "DE-IBAN, kostenloses Konto" },
    ],
    funding: "Abrechnung über kostenloses BBVA-Girokonto (DE-IBAN)",
    sellsCrypto: false,
    pricingUrl: "https://www.bbva.de/",
    titleWarning: "5% nur auf Onlinezahlungen",
    variants: [
      { tier: "Standard", path: "5% Cashback", minBalanceEur: 0, rate: 0.05, annualFeeUsd: 0 },
    ],
    // 2 €/Monat Grundgebühr, wenn der Monatsumsatz 500 € nicht übersteigt
    // (erste 6 Monate frei; im Rechner als volles Jahr gerechnet)
    monthlyFeeBelow: { eur: 2, spendEur: 500 },
    cashbackCurrency: "EUR",
    canRespend: false,
    monthlyCapEur: 25,
    annualFee: 0,
    fxFee: 0,
    interestAPY: 0,
    interestNote: "Girokonto: 4,25% p. a. für 4 Monate bis 100.000 € (danach ~2,5% p. a.)",
    notes: "Echte Mastercard-Kreditkarte (dynamischer CVV); im Vergleich vereinfacht als 5% auf alle Ausgaben gerechnet (max. 25 €/Monat), tatsächlich gelten die 5% Cashback nur auf Online- & Reiseausgaben in den ersten 6 Monaten (max. 25 €/Monat = 150 € gesamt), danach 0% Basis-Cashback; Monatsgebühr 2 € nur unter 500 € Monatsumsatz (erste 6 Monate frei; entfällt auch in Monaten mit eingezogener Ratenzahlung, fällig bei Zahlungsverzug) — im Rechner ab ≤ 500 €/Monat Umsatz als 24 €/Jahr abgezogen, die 6 Freimonate sind nicht gegengerechnet; 0% FX weltweit; Voraussetzung i. d. R. mind. 6 Monate bestehendes BBVA-Girokonto (Debitkarte separat: 4,25% für 4 Monate, max. 60 €)",
    requiresSalary: false,
  },
  {
    name: "Ethena Pay",
    cardType: "Visa Kreditkarte (virtuell, Self-Custody)",
    unavailable: true,
    unavailableNote: "In DE/EU/UK/USA nicht verfügbar (Stand Dez 2026); EU/UK-Start angekündigt (Wirex, Q1 2027, erste Märkte ab Januar 2027)",
    curve: false,
    curveNote: "Curve: nicht verfügbar",
    url: "https://pay.ethena.fi/",
    fundingOptions: [
      { label: "USDe (Self-Custody)", pct: 0, note: "keine Aufladungsgebühr laut Anbieter" },
    ],
    funding: "USDe-Guthaben (Self-Custody) · keine Aufladungsgebühr laut Anbieter",
    sellsCrypto: false, // keine volatilen Coins (USDe ist Stablecoin)
    sellsStablecoin: true, // USDe-Stablecoin-Guthaben (ausgegraut/nicht verfügbar)
    pricingUrl: "https://pay.ethena.fi/pricing",
    hasBands: true,
    bands: {
      Standard: [{ upto: 2500, rate: 0.04 }, { upto: 4000, rate: 0.01 }, { upto: Infinity, rate: 0 }],
      Pro: [{ upto: 8000, rate: 0.045 }, { upto: 10000, rate: 0.02 }, { upto: 12000, rate: 0.01 }, { upto: Infinity, rate: 0.005 }],
      VIP: [{ upto: 20000, rate: 0.05 }, { upto: 30000, rate: 0.02 }, { upto: 40000, rate: 0.01 }, { upto: Infinity, rate: 0.005 }],
    },
    variants: [
      { tier: "Standard", path: "4% bis $2.500", minBalanceEur: 0, annualFeeUsd: 0 },
      { tier: "Pro", path: "4,5% bis $8.000 (ab 10 Empfehlungen)", minBalanceEur: 0, annualFeeUsd: 0, depositNote: "ab 10 qualifizierten Empfehlungen" },
      { tier: "VIP", path: "5% bis $20.000 (ab 50 Empfehlungen)", minBalanceEur: 0, annualFeeUsd: 0, depositNote: "ab 50 qualifizierten Empfehlungen" },
    ],
    cashbackCurrency: "AVAX",
    usdDenominated: true,
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.01, // ~1% Visa-FX bei Nicht-USD-Zahlungen (durchgereicht)
    fxOnEur: true,
    interestAPY: 0,
    interestNote: "Daily Boost 5% (Standard, bis 5.000 $) / 6% (Pro bis 100.000 $, VIP bis 1.000.000 $) auf USDe, nicht kartenverfügbar",
    earn: "Daily Boost: 5% APY (Standard) bzw. 6% (Pro/VIP) auf USDe bis zum Boost-Cap (5.000 / 100.000 / 1.000.000 $), mind. 1 Kartenzahlung pro Kalendermonat; nicht kartenverfügbar",
    notes: "In DE/EU/UK/USA aktuell NICHT verfügbar (Stand Dez 2026, MiCAR/BaFin; live in 48 Ländern v. a. Asien/LatAm/MENA). Angekündigt am 23.12.2026: Wirex-Partnerschaft für UK/EU/APAC — virtuelle/physische Karten, USD/EUR/GBP-Konten mit IBAN, lokale Banktransfers, Start Q1 2027 (erste Märkte ab Januar 2027), USDe bleibt Self-Custody auf Avalanche; EUR/GBP-Karten laut Wirex bis zu 2% FX-Ersparnis; Gebühren noch nicht veröffentlicht. Konditionen (Pricing-Stand 30.09.2026): virtuelle Self-Custody-Visa-Kreditkarte (USDe-Collateral), Cashback in AVAX (nach Settlement, Auszahlung 1x täglich); keine Jahres-/Monats-/Ausstellungsgebühr, kein Monats-, Jahres- oder Lifetime-Cap; ~1% Netzwerk-FX (durchgereicht, kein Aufschlag) bei Nicht-USD; ATM $1 + 0,65%, Käufe unter $1, ATM, Krypto/Stablecoins, Glücksspiel, Gutscheine und P2P ohne Cashback; AVAX-Kursrisiko",
    selfCustody: true,
    lastVerified: "2026-12-23",
    lifecycleStatus: "unavailable",
    requiresSalary: false,
  },
  {
    name: "Tangem Pay",
    cardType: "Visa (Basic: Platinum, Plus: Signature; herausgegeben von Rain)",
    unavailable: true,
    unavailableNote: "In DE/EU nicht verfügbar (US/LATAM/APAC/MEA/Afrika, Stand Dez 2026)",
    curve: true,
    curveNote: "Curve: kompatibel (Visa Debit), nicht separat belegt",
    url: "https://tangem.com/en/tangem-pay/?af_channel=tpay&onelink_id=MsTz&source_caller=ui&deep_link_value=tpay_for_new_year_2026&pid=socials&shortlink=eqeztwa4&deep_link_sub2=mob_wallet&c=tpay_for_new_year_2026&af_xp=social",
    fundingOptions: [
      { label: "Krypto (USDC/USDT)", pct: 0, note: "Polygon/Base/BNB/Arbitrum – nur Netzwerkgebühr", crypto: true },
    ],
    funding: "Krypto-Aufladung (USDC/USDT auf Polygon/Base/BNB/Arbitrum) nur Netzwerkgebühr · US-Bank: ACH $1 (Plus $0) / Wire $14 · Mexiko: SPEI MX$10 + 1% · EEA (nur bestehende Card-/USD-Kontoinhaber): neues EUR-Konto mit SEPA-Aufladung über MoonPay (App-Update 20.12.2026)",
    sellsCrypto: false, // keine volatilen Coins
    sellsStablecoin: true, // Zahlung bucht Stablecoins (USDC/USDT) vom Konto ab
    usdDenominated: true, // Karte in USD, Guthaben USDC/USDT, Cashback in USDC -> Währungsrisiko gegen Euro
    pricingUrl: "https://tangem.com/docs/en/tangem-visa-tariffs.pdf",
    variants: [
      { tier: "Basic", path: "kostenlos · 1%", minBalanceEur: 0, rate: 0.01, cap: 100, annualFeeUsd: 0 },
      { tier: "Plus", path: "$29,99/Monat · 2%", minBalanceEur: 0, rate: 0.02, cap: 300, annualFeeUsd: 29.99 * 12, depositNote: "frei ab $4.500 Umsatz/Monat oder $65.000 im Yield Mode" },
    ],
    cashbackCurrency: "USDC",
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.015, // Visa-Wechselkurs + 1,5% bei Nicht-USD-Zahlungen
    fxOnEur: true,
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "In DE/EU nicht verfügbar (US + ausgewählte Länder in LATAM/APAC/MEA/Afrika, Stand Dez 2026; Stand Tarife 30.10.2026). Visa von Rain/Paera LLC (USA), nur mit Tangem Wallet nutzbar; Guthaben USDC/USDT (Self-Custody), Zahlung in USD; Cashback in USDC: Basic 1% (Cap $100/Monat), Plus 2% (Cap $300/Monat, $29,99/Monat, frei ab $4.500 Umsatz/Monat oder $65.000 im Yield Mode); Prestige (4%, Cap $1.000/Monat, $999/Jahr) und Erst-Umsatz-Boost (5/10/15% auf die ersten $500) nur Waitlist/„coming soon“ — nicht eingerechnet; Willkommensbonus bis $75 nur „coming soon“ — nicht eingerechnet; FX Visa-Kurs + 1,5%; ATM 4% (Basic) / 2% (Plus); physische Karte $28,82–$79,94 (Plus erste frei); kein SEPA für die Karte, nur US-ACH/Wire, MXN-SPEI oder Krypto; EEA-Kontoinhaber (Card/USD) können seit App-Update 20.12.2026 ein EUR-Konto mit SEPA-Aufladung über MoonPay öffnen — Karte selbst weiterhin nicht in DE/EU; $30 Dispute-Gebühr; Casinos/Glücksspiel/Liquor-Shops gesperrt",
    selfCustody: true,
    lifecycleStatus: "unavailable",
    requiresSalary: false,
  },
  {
    name: "Kast",
    cardType: "Visa Credit (gesichert durch KAST-Guthaben)",
    curve: true,
    curveNote: "Curve: kompatibel (Visa Kredit), nicht separat belegt",
    url: "https://www.kast.xyz/en",
    logoDomain: "kast.xyz",
    fundingOptions: [
      { label: "KAST-Guthaben", pct: 0, note: "Aufladung 0% laut Quelle; sichert die Kreditlinie" },
    ],
    funding: "KAST-Guthaben (Aufladung 0%, sichert die Kreditlinie)",
    sellsCrypto: false,
    sellsStablecoin: false,
    usdDenominated: true, // Karte/Gutschrift in USD
    pricingUrl: "https://www.kast.xyz/en",
    variants: [
      { tier: "Standard", path: "1,5%", minBalanceEur: 0, rate: 0.015, cap: 30, annualFeeUsd: 0, issuanceFeeUsd: 90 },
      { tier: "Premium", path: "2%", minBalanceEur: 0, rate: 0.02, cap: 200, annualCap: 1000, annualFeeUsd: 1000, issuanceFeeUsd: 0 },
      { tier: "Private", path: "3%", minBalanceEur: 0, rate: 0.03, cap: 1200, annualCap: 10000, annualFeeUsd: 10000, issuanceFeeUsd: 0 },
    ],
    cashbackCurrency: "USD (Karten-Gutschrift)",
    canRespend: false,
    monthlyCap: null,
    annualFee: 0,
    fxFee: 0.0175, // 0,5–1,75% je Währung; hier Maximalwert
    fxOnEur: true, // USD-Abrechnung: EUR-Käufe fallen unter Non-USD-FX
    interestAPY: 0,
    interestNote: "kein Zins; 0% APR auf die besicherte Kreditlinie",
    notes: "Gesicherte Visa-Kreditkarte (0% APR, Kreditlinie durch KAST-Guthaben besichert); Cashback nur als Gutschrift auf künftige Kartenumsätze, nicht auszahlbar; Standard 1,5% bis 30 $/Monat (2.000 $ Umsatz) · Premium 2% bis 200 $/Monat (10.000 $ Umsatz) + 1% KAST Points, 1.000 $/Jahr · Private 3% bis 1.200 $/Monat (40.000 $ Umsatz) + 2% KAST Points, 10.000 $/Jahr; separate Reserve-Raten 8/10/12% (Aktion bis 1.7.2027) nicht eingerechnet; Ausstellung Standard physisch 90 $ (50 $ + 40 $ Versand), virtuell 2 $; Premium/Private inklusive; FX 0,5–1,75% (Maximum angesetzt); ATM 3 $ + 2%; Kleinbetrag <25 $ (non-USD) 0,10 $; abgelehnte Zahlung 0,50 $; KYC mit Ausweis, Adressnachweis bedingt, Mittelherkunft geprüft",
    requiresSalary: false,
    conditions: [
      "Kreditlinie durch hinterlegtes KAST-Guthaben besichert (0% APR)",
      "Cashback nur als Karten-Gutschrift, nicht auszahlbar",
      "KAST Points (1–2%) und Reserve-Programm (8–12%, bis 1.7.2027) nicht eingerechnet",
      "Ausstellung im Modell: physische Karte Standard 90 $ (50 $ + 40 $ Versand), virtuell 2 $; Premium/Private enthalten",
    ],
    otherFees: {
      "Aufladung": "0%",
      "ATM": "3 $ + 2% (max. 750 $/Tag, 250 $/Auszahlung)",
      "Kleinbetrag <25 $ (non-USD)": "0,10 $",
      "Abgelehnte Zahlung": "0,50 $",
    },
    selfCustody: false,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "amtlicher Lichtbildausweis",
    proofOfAddressRequirement: "conditional",
    sourceOfFundsChecks: true,
    lifecycleStatus: "active",
    lastVerified: "2026-12-20",
  },
  {
    name: "MetaMask Card",
    cardType: "Mastercard Debit (virtuell, Self-Custody)",
    curve: true,
    curveNote: "Curve: kompatibel (Mastercard Debit), nicht separat belegt",
    url: "https://metamask.io/card",
    logoDomain: "metamask.io",
    fundingOptions: [
      { label: "Krypto (eigene Wallet)", pct: 0, note: "Token-Freigabe aus der Self-Custody-Wallet (Linea/Base/Solana/Monad); Gas netzwerkabhängig", crypto: true },
    ],
    funding: "Krypto aus eigener Self-Custody-Wallet (Token-Allowance) · Gas netzwerkabhängig",
    sellsCrypto: true, // andere Kryptos werden beim Bezahlen umgewandelt (bis 0,875%)
    sellsStablecoin: true, // zahlt Stablecoins (mUSD/USDC) aus der eigenen Wallet
    pricingUrl: "https://metamask.io/card",
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 0.01 },
    ],
    cashbackCurrency: "mUSD",
    monthlyCap: null,
    annualFee: 0,
    issuanceFeeUsd: 0,
    fxFee: 0.01, // 1% Fremdwährungs-/Cross-Border-Gebühr
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "Virtuelle Mastercard-Debitkarte (Crypto Life/Baanx), gibt Token-Freigaben aus der eigenen Self-Custody-Wallet aus; 1% Cashback in mUSD (USD-Stablecoin); Reise-Hotel-Boni (4% extra über MetaMask Card Travel) und US-Dining (5X $FLY) nicht eingerechnet; 0 $ Ausstellung und Jahresgebühr; 1% Fremdwährungsgebühr; Stablecoin-Umrechnung 0–0,5% (andere Währung) bzw. 0–0,5% bei DeFi-/Yield-Token (bis 1.200 $/Monat frei), bis 0,875% bei anderen Kryptos + Netzwerk-Gas; ATM 2% (max. 1.000 $/Tag); Kauflimits 10.000 $/Transaktion, 15.000 $/Tag; KYC über Crypto Life; Neuanmeldungen in USA/UK pausiert, in DE verfügbar (Quelle geprüft 26.11.2026)",
    requiresSalary: false,
    conditions: [
      "KYC über Crypto Life erforderlich",
      "Zahlung per Token-Freigabe aus der eigenen Self-Custody-Wallet",
      "1% Cashback in mUSD; Reise- und Dining-Boni nicht eingerechnet",
      "Limits: 10.000 $/Transaktion, 15.000 $/Tag; ATM max. 1.000 $/Tag",
    ],
    otherFees: {
      "Krypto-Umwandlung": "0–0,5% (Stablecoins/DeFi-Token, bis 1.200 $/Monat frei) bzw. bis 0,875% (andere Kryptos)",
      "Netzwerk-Gas": "variabel, laut Quelle typ. ~0,01 $",
      "ATM": "2%",
      "Fremdwährung": "1%",
    },
    selfCustody: true,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "Crypto Life",
    proofOfAddressRequirement: null,
    sourceOfFundsChecks: null,
    lifecycleStatus: "active",
    lastVerified: "2026-11-26",
  },
  {
    name: "RedotPay Virtual Card",
    cardType: "Visa Debit (virtuell, USD-Karte)",
    curve: true,
    curveNote: "Curve: kompatibel (Visa Debit), nicht separat belegt",
    url: "https://www.redotpay.com/",
    logoDomain: "redotpay.com",
    fundingOptions: [
      { label: "Krypto (USD/USDT)", pct: 0, note: "Krypto-Umwandlungsgebühr nicht erfasst", crypto: true },
    ],
    funding: "Krypto-Aufladung (USD/USDT); Umwandlungsgebühr nicht erfasst",
    sellsCrypto: true,
    sellsStablecoin: true,
    usdDenominated: true,
    pricingUrl: "https://www.redotpay.com/",
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 0 },
    ],
    cashbackCurrency: "Kein Cashback",
    bonusEur: 5 / EUR_USD,
    bonusNote: "5 $ Willkommensbonus (einmalig)",
    monthlyCap: null,
    annualFee: 0,
    issuanceFeeUsd: 10,
    fxFee: null, // nicht erfasst
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "Virtuelle Visa-Debitkarte in USD; 0% Cashback, 5 $ Willkommensbonus (einmalig, in Jahr 1 eingerechnet); einmalige Ausstellungsgebühr 10 $ (nicht erstattbar); KYC mit Ausweis, Selfie und Adressnachweis erforderlich; FX- und ATM-Gebühren für die virtuelle Karte nicht erfasst; Ausgabe in 100+ Ländern, Online-Zahlung in Minuten, Apple/Google Pay",
    requiresSalary: false,
    conditions: [
      "KYC mit Ausweis, Selfie und Adressnachweis vor Kartenwahl",
      "Ausstellung 10 $ einmalig, nicht erstattbar",
      "0% Cashback; 5 $ Willkommensbonus einmalig",
    ],
    otherFees: { "FX": "nicht erfasst", "ATM": "nicht erfasst" },
    selfCustody: null, // Quelle: nicht erfasst
    kyc: true,
    kycLevel: "basic",
    kycDocs: "Ausweis (mind. 3 Monate gültig), Face-Scan, Adressnachweis",
    proofOfAddressRequirement: "required",
    sourceOfFundsChecks: false,
    lifecycleStatus: "active",
    lastVerified: "2026-12-22",
  },
  {
    name: "RedotPay Card",
    cardType: "Visa Debit (physisch, USD-Karte)",
    curve: true,
    curveNote: "Curve: kompatibel (Visa Debit), nicht separat belegt",
    url: "https://www.redotpay.com/",
    logoDomain: "redotpay.com",
    fundingOptions: [
      { label: "Krypto (USD/USDT)", pct: 0.01, note: "1% Krypto-Umwandlungsgebühr laut Quelle; Netzwerkgebühr extra", crypto: true },
    ],
    funding: "Krypto-Aufladung (1% Umwandlungsgebühr laut Quelle)",
    sellsCrypto: true,
    sellsStablecoin: true,
    usdDenominated: true,
    pricingUrl: "https://www.redotpay.com/",
    tiers: [
      { name: "Standard", minBalanceEur: 0, rate: 0 },
    ],
    cashbackCurrency: "Kein Cashback",
    bonusEur: 5 / EUR_USD,
    bonusNote: "5 $ Willkommensbonus (einmalig)",
    monthlyCap: null,
    annualFee: 0,
    issuanceFeeUsd: 100,
    fxFee: 0.012,
    fxOnEur: true, // USD-Karte: EUR-Zahlungen sind Fremdwährung
    interestAPY: 0,
    interestNote: "kein Zins",
    notes: "Physische Visa-Debitkarte in USD; 0% Cashback, 5 $ Willkommensbonus (einmalig, in Jahr 1 eingerechnet); einmalige Ausstellungsgebühr 100 $ (nicht erstattbar); 1,2% Fremdwährungsgebühr (EUR-Käufe auf USD-Karte), 1% Krypto-Umwandlungsgebühr beim Bezahlen; ATM 2% bis 10.000 $/Monat, darüber 3%; KYC mit Ausweis, Selfie und Adressnachweis; Apple/Google Pay",
    requiresSalary: false,
    conditions: [
      "KYC mit Ausweis, Selfie und Adressnachweis vor Kartenwahl",
      "Ausstellung 100 $ einmalig, nicht erstattbar",
      "0% Cashback; 5 $ Willkommensbonus einmalig",
      "Physische Karte nicht in jedem Land verfügbar",
    ],
    otherFees: {
      "ATM": "2% bis 10.000 $/Monat, darüber 3%",
      "Fremdwährung": "1,2%",
      "Krypto-Umwandlung": "1%",
    },
    selfCustody: null, // Quelle: nicht erfasst
    kyc: true,
    kycLevel: "basic",
    kycDocs: "Ausweis (mind. 3 Monate gültig), Face-Scan, Adressnachweis",
    proofOfAddressRequirement: "required",
    sourceOfFundsChecks: false,
    lifecycleStatus: "active",
    lastVerified: "2026-12-22",
  },
  {
    name: "Bitunix Visa Card",
    cardType: "Visa Debit (virtuell)",
    curve: false,
    curveNote: "Curve: nicht unterstützt (Nutzerbericht mydealz)",
    curveUrl: "https://www.mydealz.de/deals/bitunix-visa-card-8-cashback-auf-kartenzahlungen-bis-zu-30-usdt-5-usdt-uber-kwk-2902257#reply-60605443",
    url: "https://www.bitunix.com/card",
    logoDomain: "bitunix.com",
    fundingOptions: [
      { label: "Krypto-Einzahlung (USDT)", pct: 0, note: "Nur Netzwerkgebühr; Karte ausschließlich mit USDT nutzbar (z. B. USDC im Spot gegen USDT tauschen)", crypto: true },
    ],
    funding: "Ausschließlich USDT vom Bitunix-Spot-Konto (Krypto-Einzahlung nur Netzwerkgebühr; kein SEPA-Direktweg)",
    sellsCrypto: false,
    sellsStablecoin: true,
    usdDenominated: true,
    usdMinBalance: true,
    pricingUrl: "https://www.bitunix.com/card",
    tiers: [
      { name: "VIP 7", minBalanceEur: 3000000 / EUR_USD, rate: 0.06, cap: 600 },
      { name: "VIP 6", minBalanceEur: 2000000 / EUR_USD, rate: 0.06, cap: 400 },
      { name: "VIP 5", minBalanceEur: 1000000 / EUR_USD, rate: 0.04, cap: 200 },
      { name: "VIP 4", minBalanceEur: 200000 / EUR_USD, rate: 0.04, cap: 100 },
      { name: "VIP 3", minBalanceEur: 50000 / EUR_USD, rate: 0.02, cap: 36 },
      { name: "VIP 2", minBalanceEur: 10000 / EUR_USD, rate: 0.02, cap: 12 },
      { name: "VIP 1", minBalanceEur: 1000 / EUR_USD, rate: 0.01, cap: 4 },
      { name: "VIP 0", minBalanceEur: 0, rate: 0 },
    ],
    cashbackCurrency: "USDT",
    cashbackHoldingDays: 3,
    cashbackHoldingNote: "Gutschrift in USDT nach Händler-Settlement (1–3 Werktage pending)",
    bonusEur: 5 / EUR_USD,
    bonusNote: "5 USDT über KwK ab 100 $ Kartenumsatz in 30 Tagen nach Aktivierung (befristete Aktion 21.12.2026–03.01.2027: 8% bis 30 USDT auf erste 375 $ nicht eingerechnet)",
    bonusDealUrl: "https://www.mydealz.de/deals/bitunix-visa-card-8-cashback-auf-kartenzahlungen-bis-zu-30-usdt-5-usdt-uber-kwk-2902257",
    monthlyCap: null,
    annualFee: 0,
    issuanceFeeUsd: 0,
    fxFee: 0.015,
    fxOnEur: true,
    interestAPY: 0,
    interestNote: "kein Zins auf Karten-Guthaben",
    notes: "Virtuelle Visa-Debitkarte der Kryptobörse Bitunix (ausschließlich mit USDT nutzbar, kein SEPA-Direktweg, keine Einlagensicherung); reguläres Cashback in USDT je VIP-Level (VIP 0: 0%, VIP 1–7: 1–6% mit Cap 4–600 USDT/Monat; Qualifikation über Guthaben, Handelsvolumen oder Kartenumsatz ab 300 USDT/Monat; VIP 8 mit 8% / Cap 1.000 USDT erfordert hohes Handelsvolumen oder 40.000 USDT Monatsumsatz und ist nicht als Guthaben-Tier modelliert); befristete Aktion 21.12.2026–03.01.2027 (8% bis 30 USDT auf erste 375 $ für Neukunden/Erstnutzer, 10 USDT für Bestandskunden) nicht als dauerhafte Rate eingerechnet; 5 USDT KwK-Bonus ab 100 $ Umsatz in 30 Tagen in Jahr 1 berücksichtigt; 0 $ Jahres-/Ausstellungsgebühr (virtuell), 1,5% FX-Gebühr auf Nicht-USD-/EUR-Zahlungen (Nutzerbericht mydealz: real teils ~0,75% zusätzlicher Kursaufschlag über Visa-Kurs), 0,9% Cross-Border USD, 0,30 USDT Kleinbetragsgebühr unter 10 $ (erste 3/Monat frei); Curve laut mydealz-Nutzerbericht nicht unterstützt; ausgeschlossene MCCs u. a. Glücksspiel und Finanzdienstleistungen",
    conditions: [
      "Zahlung ausschließlich mit USDT vom Bitunix-Spot-Konto (z. B. USDC im Spot tauschen)",
      "VIP-Level richtet sich nach höchstem erfülltem Kriterium (Guthaben, Handelsvolumen oder Monatsumsatz)",
      "Aktion bis 03.01.2027: 8% bis 30 USDT (Neukunden, erste 375 $) bzw. 10 USDT (Bestandskunden) — zeitlich begrenzt, nicht eingerechnet",
      "KwK-Startbonus: 5 USDT ab 100 $ Kartenumsatz in 30 Tagen nach Aktivierung",
      "Curve laut Nutzerbericht (mydealz) nicht unterstützt; keine Einlagensicherung",
    ],
    otherFees: {
      "Fremdwährung (Nicht-USD / EUR)": "1,5% auf Visa-Kurs (mydealz-Erfahrung: real teils ~0,75% extra)",
      "Cross-Border (USD)": "0,9%",
      "Kleinbetrag < 10 $": "0,30 USDT (erste 3 Transaktionen/Monat frei)",
      "Krypto-Umwandlung": "0%",
      "ATM (physische Karte)": "2% (erste 100 $/Monat frei)",
    },
    selfCustody: false,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "Ausweis/Reisepass/Führerschein + Selfie (Sumsub); Level 2 mit Adressnachweis für höhere Limits",
    proofOfAddressRequirement: "conditional",
    sourceOfFundsChecks: null,
    lifecycleStatus: "active",
    lastVerified: "2026-12-29",
    requiresSalary: false,
  },
  {
    name: "Kolo EUR-Karte",
    cardType: "Visa Debit (virtuell, EUR-Karte; Emittent WIREX, Ltd. UK, BIN 442601)",
    curve: false,
    curveNote: "Curve: nicht bestätigt",
    url: "https://kolo.xyz/",
    logoDomain: "kolo.xyz",
    fundingOptions: [
      { label: "Krypto (USDT/USDC/BTC u. a.)", pct: 0, note: "nur Netzwerkgebühr; Mindest-Guthaben 12 USDT/USDC (wird als Kartenausstellungs-Bonus erstattet)", crypto: true },
    ],
    funding: "Krypto-Einzahlung kostenlos (7 Netzwerke: BTC, ETH, TRON, SOL, BSC, Polygon, Arbitrum); Mindest-Guthaben 12 USDT/USDC",
    sellsCrypto: true, // jede Zahlung rechnet ein beliebiges gehaltenes Coin zum POS ab
    sellsStablecoin: true,
    pricingUrl: "https://kolo.xyz/",
    tiers: [
      { name: "Standard", minBalanceEur: 12, rate: 0.005 },
    ],
    cashbackCurrency: "BTC",
    monthlyCap: 100, // 100 $ Äquivalent in BTC pro Monat
    annualFee: 0,
    issuanceFeeUsd: 0,
    spendFeePct: 0.01, // 1% Konversionsgebühr auf JEDE Kartenzahlung (auch Stablecoin)
    fxFee: 0.0135, // Fremdwährung: Visa-Rate + 0,55–1,35% (USD meist 1,35%; GBP/EUR-nahe Währungen 0,55–0,65%)
    interestAPY: 0,
    interestNote: "kein Zins auf Karten-Guthaben",
    notes: "Virtuelle Visa-Platinum-Debitkarte (Hybrid-MPC-Wallet + Telegram-Mini-App); neue EUR-Karten (Ausstellung ab 01.12.2026) 1% Cashback im ersten Monat, danach 0,5% in BTC, Cap 1 $ pro Transaktion (bei 0,5% effektiv nur bis 200 $/Tx) und 100 $/Monat; 1% Konversionsgebühr auf jede Kartenzahlung (auch bei Stablecoin-Zahlung — trotz Website-Aussage no extra fee); USD-Karte behält 2% (1. Monat)/1% für Bestandskunden; physische Karte erst 2027 geplant; ATM nur auf der USD-Karte; Limits 9.000 $/Tag und -Monat (Standard); Trustpilot ~3,2/5 mit Beschwerden zu blockierten Deposits/geschlossenen Accounts (Nov 2026) — nur Kleinguthaben",
    requiresSalary: false,
    conditions: [
      "Volles KYC über Sumsub (Ausweis + Adressnachweis, ~1 Minute)",
      "Mindest-Guthaben 12 USDT/USDC zur Kartenausstellung (erstattbar als Kartenausstellungs-Bonus)",
      "1% Konversionsgebühr auf jede Kartenzahlung, inklusive Stablecoin-Zahlungen",
      "Cashback-Caps: 1 $ pro Transaktion, 100 $ pro Monat (in BTC); 1% im ersten Monat, danach 0,5% (EUR-Karten ab 01.12.2026)",
      "Nicht verfügbar für Ansässige in Kuba, Iran, Nordkorea, Sudan, Syrien, Venezuela; USA ausgeschlossen",
    ],
    otherFees: {
      "Konversionsgebühr": "1% auf jede Kartenzahlung (auch Stablecoin)",
      "Fremdwährung": "Visa-Rate + 0,55–1,35% (USD meist 1,35%)",
      "Krypto-Einzahlung": "0% (nur Netzwerkgebühr)",
      "SEPA-Auszahlung": "1 € pro Überweisung",
      "ATM": "nicht verfügbar (nur USD-Karte)",
    },
    selfCustody: false,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "Ausweis + Adressnachweis (Sumsub)",
    proofOfAddressRequirement: "required",
    sourceOfFundsChecks: true, // Source-of-Funds-Unterlagen können das Tageslimit anheben
    lifecycleStatus: "active",
    lastVerified: "2027-01-01",
  },
  {
    name: "Kolo USD-Karte",
    cardType: "Visa Debit (virtuell, USD-Karte; Emittent Banco Popular de Puerto Rico, BIN 454905)",
    curve: false,
    curveNote: "Curve: nicht bestätigt",
    url: "https://kolo.xyz/",
    logoDomain: "kolo.xyz",
    fundingOptions: [
      { label: "Krypto (USDT/USDC/BTC u. a.)", pct: 0, note: "nur Netzwerkgebühr; Mindest-Guthaben ~10 USDC", crypto: true },
    ],
    funding: "Krypto-Einzahlung kostenlos (7 Netzwerke: BTC, ETH, TRON, SOL, BSC, Polygon, Arbitrum); Mindest-Guthaben ~10 USDC",
    sellsCrypto: true,
    sellsStablecoin: true,
    usdDenominated: true,
    usdMinBalance: true,
    pricingUrl: "https://kolo.xyz/",
    tiers: [
      { name: "Standard", minBalanceEur: 10, rate: 0.01 },
    ],
    cashbackCurrency: "BTC",
    monthlyCap: 100, // 100 $ Äquivalent in BTC pro Monat
    annualFee: 0,
    issuanceFeeUsd: 0,
    spendFeePct: 0.01, // 1% Konversionsgebühr auf JEDE Kartenzahlung (auch Stablecoin)
    fxFee: 0.01, // Nicht-USD-Zahlungen: Visa-Rate + 1%; zusätzlich +1% bei USD-Zahlung außerhalb der USA (in notes)
    fxOnEur: true, // USD-Karte: EUR-Zahlungen sind Fremdwährung
    interestAPY: 0,
    interestNote: "kein Zins auf Karten-Guthaben",
    notes: "Virtuelle Visa-Platinum-Debitkarte in USD; USD-Karte behält 2% Cashback (erster Monat)/1% danach in BTC, Cap 2 $/1 $ pro Transaktion und 100 $/Monat; 1% Konversionsgebühr auf jede Kartenzahlung; im Nicht-USD-Raum zusätzlich +1% über Visa-Rate, bei USD-Zahlung außerhalb der USA nochmals +1% (meist ~2% Gesamtkosten bei EUR-Käufen); einzige Karte mit ATM: 1 $ + 0,65%, 500 $/Abhebung, 3×/24 h, Kontostand-Check/Ablehnung 0,60 $; USD-Karte laut Nutzern auch in der Ukraine nicht akzeptiert; Trustpilot ~3,2/5 (Nov 2026) — nur Kleinguthaben",
    requiresSalary: false,
    conditions: [
      "Volles KYC über Sumsub (Ausweis + Adressnachweis, ~1 Minute)",
      "Mindest-Guthaben ~10 USDC zur Kartenausstellung",
      "1% Konversionsgebühr auf jede Kartenzahlung, inklusive Stablecoin-Zahlungen",
      "Cashback-Caps: 2 $ (1%-Phase 1 $) pro Transaktion, 100 $ pro Monat (in BTC); 2% im ersten Monat, danach 1%",
      "USA ausgeschlossen; USD-Karte laut Nutzern auch in der Ukraine nicht akzeptiert",
    ],
    otherFees: {
      "Konversionsgebühr": "1% auf jede Kartenzahlung (auch Stablecoin)",
      "Fremdwährung": "Visa-Rate + 1% (USD-Zahlung außerhalb der USA: +1% additional)",
      "Krypto-Einzahlung": "0% (nur Netzwerkgebühr)",
      "ATM": "1 $ + 0,65% (500 $/Abhebung, 3×/24 h); Kontostand-Check/Ablehnung 0,60 $",
      "SEPA-Auszahlung": "1 € pro Überweisung",
    },
    selfCustody: false,
    kyc: true,
    kycLevel: "basic",
    kycDocs: "Ausweis + Adressnachweis (Sumsub)",
    proofOfAddressRequirement: "required",
    sourceOfFundsChecks: true,
    lifecycleStatus: "active",
    lastVerified: "2027-01-01",
  },
];

  globalThis.CARDS = cards;
})();
