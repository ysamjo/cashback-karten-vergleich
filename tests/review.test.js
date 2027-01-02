// Tests zu den Review-Punkten (§3–§12, §15.1). Ausführen: node --test tests/review.test.js
// Die reinen Helper werden aus dem PURE_HELPERS-Block in index.html
// extrahiert (keine DOM-Abhängigkeit), RISK_PROFILES aus dem Token-Risiko-Abschnitt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
// Kartendaten liegen in data/cards.js (vor dem Hauptskript geladen)
const cardsSrc = readFileSync(join(root, 'data/cards.js'), 'utf8');

function extractBetween(text, startMarker, endMarker) {
  const a = text.indexOf(startMarker);
  const b = text.indexOf(endMarker, a);
  assert.ok(a >= 0 && b > a, `Marker fehlt: ${startMarker}`);
  return text.slice(a, b);
}

const ctx = {
  Intl, console, setTimeout, clearTimeout,
  TOKEN_RISK: {},
  EUR_USD: 1.16,
  TOKEN_PRICES: {
    FUSE: { id: 'fuse-network-token', usd: 0.00676 },
    ETHFI: { id: 'ether-fi', usd: 0.355 },
    WPAY: { id: 'wpay', usd: 0.955 },
    NEXO: { id: 'nexo', usd: 0.525 },
    CRO: { id: 'crypto-com-chain', usd: 0.0355 },
    XPL: { id: 'plasma', usd: 0.02436 },
  },
  DATA_VERIFIED_DEFAULT: '2026-12-24',
  __TEST_PROFILE: 'balanced',
};
vm.createContext(ctx);
vm.runInContext(
  extractBetween(html, 'const TOKEN_RISK_FALLBACK', 'function currentRiskProfile()') +
  extractBetween(html, 'function currentRiskProfile()', '// Token-Menge') +
  extractBetween(html, '// === PURE_HELPERS_BEGIN ===', '// === PURE_HELPERS_END ==='),
  ctx,
);
// Test-Helper zum Umschalten des Risikoprofils ohne DOM
ctx.currentRiskProfile = () => ctx.__TEST_PROFILE;
const {
  isEligible, getBestCard, getRecommendations, isHiddenBySaleFilter, breakEvenTokenDrop,
  cashbackKind, isHiddenByCashbackFilter,
  generateLockScenarios, calculateLongTermReturns, calculateReturnMetrics,
  validateSpendingShares, categoryAdjustedRate, debounce, readNumber, fmtEur, fmtPct,
  calculateRiskDiscount, scaleRiskInputPct, calcFxMarketSpread,
  riskCategoryLabel, tokenRiskDefaultPct, tokenRiskDiscount, cashbackTokenFromCurrency,
  holdingDaysFromMonths, holdingPeriodVol, holdingPeriodLabel,
  chooseComboStep, getComboObjectiveValue, optimizeCardCombination,
  fixedLockEur, requiredCapitalEur,
  clampSettingNumber, buildSettingsQuery,
  resolveIssuanceFee, resolveAnnualFeeEur, resolveLock, resolveFundingFee,
  calcCard, selectTier,
  isUsdPayoutCurrency, formatDateDe, changeBadgesHtml, activeBands, activeSpendFeePct, upcomingBandChanges,
} = ctx;

// URL-Parameter der Einstellungen
test('clampSettingNumber: klemmt auf min/max, ungültig -> null', () => {
  assert.equal(clampSettingNumber('2500', { min: 0, max: 500000 }), 2500);
  assert.equal(clampSettingNumber('999999', { min: 0, max: 500000 }), 500000);
  assert.equal(clampSettingNumber('-5', { min: 0, max: 100 }), 0);
  assert.equal(clampSettingNumber('1,5', { min: 0, max: 100 }), 1.5);
  assert.equal(clampSettingNumber('', { min: 0, max: 100 }), null);
  assert.equal(clampSettingNumber('abc', { min: 0, max: 100 }), null);
  assert.equal(clampSettingNumber(null, { min: 0, max: 100 }), null);
});
test('buildSettingsQuery: nur von Default abweichende Werte, sauber kodiert', () => {
  const defaults = { portfolio: '0', spending: '1000', cashtax: '1', q: '' };
  assert.equal(buildSettingsQuery(defaults, defaults), '');
  assert.equal(buildSettingsQuery({ ...defaults, portfolio: '5000' }, defaults), '?portfolio=5000');
  assert.equal(buildSettingsQuery({ ...defaults, cashtax: '0', q: 'N26' }, defaults), '?cashtax=0&q=N26');
  assert.ok(buildSettingsQuery({ ...defaults, q: 'a b' }, defaults).includes('q=a%20b'));
});
test('formatDateDe: ISO-Datum -> deutsches Format, ungültig -> nicht erfasst', () => {
  assert.equal(formatDateDe('2026-12-23'), '23.12.2026');
  assert.equal(formatDateDe(''), 'nicht erfasst');
  assert.equal(formatDateDe(null), 'nicht erfasst');
  assert.equal(formatDateDe('23.12.2026'), 'nicht erfasst');
});
test('isUsdPayoutCurrency: erkennt USD, Stablecoins und mUSD', () => {
  for (const cur of ['USD', 'USDC', 'USDT', 'USDG', 'mUSD', 'USD (Karten-Gutschrift)', 'usdc']) {
    assert.equal(isUsdPayoutCurrency(cur), true, cur);
  }
  for (const cur of ['EUR', 'EURC', 'BTC', 'CRO', 'Kein Cashback (5 $ Startbonus)', '', null]) {
    assert.equal(isUsdPayoutCurrency(cur), false, String(cur));
  }
});
test('resolveIssuanceFee: Variante vor Tier vor Karte, 0 ist erfasst, null nicht', () => {
  const fee = (card, tier, variant) => {
    const r = resolveIssuanceFee(card, tier, variant);
    return [r.recorded, r.usd];
  };
  assert.deepEqual(fee({ issuanceFeeUsd: 5 }, { issuanceFeeUsd: 7 }, { issuanceFeeUsd: 9 }), [true, 9]);
  assert.deepEqual(fee({ issuanceFeeUsd: 5 }, { issuanceFeeUsd: 7 }, {}), [true, 7]);
  assert.deepEqual(fee({ issuanceFeeUsd: 5 }, {}, {}), [true, 5]);
  assert.deepEqual(fee({ issuanceFeeUsd: 5 }, { issuanceFeeUsd: 0 }, {}), [true, 0]);
  assert.deepEqual(fee({ issuanceFeeUsd: 0 }, {}, {}), [true, 0]);
  assert.deepEqual(fee({}, {}, null), [false, 0]);
  assert.deepEqual(fee({ issuanceFeeUsd: -3 }, {}, null), [true, 0]);
});
test('URL-Parameter: Einstellungen werden beim Laden gelesen und bei Änderung geschrieben', () => {
  assert.ok(html.includes("applySettingsFromUrl(location.search)"));
  assert.ok(html.includes("history.replaceState(null, '', location.pathname + qs + location.hash)"));
  assert.ok(html.includes("document.addEventListener('input', syncSettingsToUrl)"));
  assert.ok(html.includes("document.addEventListener('change', syncSettingsToUrl)"));
  for (const id of ['portfolio', 'spending', 'riskProfile', 'saleFilter', 'cashtax', 'noFees', 'salaryAmount', 'comboObjective']) {
    assert.ok(html.includes(`'${id}'`), `URL-Setting ${id} fehlt`);
  }
});

// §3.1 Eligibility
test('isEligible: unter Mindestbetrag nicht erreichbar', () => {
  assert.equal(isEligible({ minEur: 5000, maxEur: null }, 4999), false);
});
test('isEligible: exakter Mindestbetrag erreichbar', () => {
  assert.equal(isEligible({ minEur: 5000, maxEur: null }, 5000), true);
});
test('isEligible: Maximalbetrag ausgeschlossen', () => {
  assert.equal(isEligible({ minEur: 0, maxEur: 5000 }, 5000), false);
  assert.equal(isEligible({ minEur: 0, maxEur: 5000 }, 4999), true);
});
test('isEligible: generische Option ohne Minimum immer erreichbar', () => {
  assert.equal(isEligible({ minEur: 0, maxEur: null }, 0), true);
});
test('isEligible: keine 0,5-€-Toleranz mehr', () => {
  assert.equal(isEligible({ minEur: 5000, maxEur: null }, 4999.6), false);
});

// §3.1b Kapitalbasis & Lock-Eligibility (Lock wird aus dem Portfolio finanziert)
test('fixedLockEur & requiredCapitalEur: lockEurValue, Token-Lock, max(minBalanceEur, lockEur)', () => {
  const prices = { FUSE: { usd: 0.0058 }, COCA: { usd: 0 } };
  assert.equal(fixedLockEur(null, prices, 1.16), 0);
  assert.equal(fixedLockEur({ lockEurValue: 4500 }, prices, 1.16), 4500);
  assert.ok(Math.abs(fixedLockEur({ lock: { symbol: 'FUSE', amount: 1000000 } }, prices, 1.16) - 5000) < 1e-9);
  // Fallback auf lock.priceUsd, wenn Live-Preis fehlt/0
  assert.ok(Math.abs(fixedLockEur({ lock: { symbol: 'COCA', amount: 1000, priceUsd: 1.16 } }, prices, 1.16) - 1000) < 1e-9);
  assert.equal(fixedLockEur({ lock: { symbol: 'UNKNOWN', amount: 100 } }, prices, 1.16), 0);
  assert.equal(fixedLockEur({ lock: { symbol: 'FUSE', amount: 0 } }, prices, 1.16), 0);
  assert.equal(fixedLockEur({ lock: { symbol: 'FUSE', amount: 1000000 } }, prices, 0), 0);
  assert.equal(requiredCapitalEur(null, prices, 1.16), 0);
  assert.equal(requiredCapitalEur({ minBalanceEur: 0, lockEurValue: 4500 }, prices, 1.16), 4500);
  assert.equal(requiredCapitalEur({ minBalanceEur: 10000, lockEurValue: 4500 }, prices, 1.16), 10000);
  assert.equal(requiredCapitalEur({ minBalanceEur: 2000, lock: { symbol: 'FUSE', amount: 1000000 } }, prices, 1.16), 5000);
  assert.equal(requiredCapitalEur({ minBalanceEur: 2000 }, prices, 1.16), 2000);
  assert.equal(requiredCapitalEur({ minBalanceEur: 0 }, prices, 1.16), 0);
});
test('Kapitalbasis: max(Portfolio, Lock), keine Doppelzählung mehr', () => {
  assert.ok(html.includes('const capitalBaseEur = Math.max(portfolio, tokenLockEur);'));
  assert.ok(!html.includes('externalLockEur'), 'externalLockEur sollte entfernt sein');
  assert.ok(!html.includes('lockFromPortfolio'), 'lockFromPortfolio sollte entfernt sein');
  assert.ok(html.includes('davon Lock'));
  assert.ok(!html.includes('+ Lock ${eur0'));
  assert.ok(html.includes('portfolio >= requiredCapitalEur(p, TOKEN_PRICES, EUR_USD)'));
  assert.ok(html.includes('minEur: requiredCapitalEur(v, TOKEN_PRICES, EUR_USD)'));
});

// §3.2 Beste Karte unabhängig von Reihenfolge/Sortierung
const row = (netY1, extra = {}) => ({ netY1, unavailable: false, eligible: true, ...extra });
test('getBestCard: höchstes positives Netto gewinnt, Reihenfolge egal', () => {
  const rows = [row(100), row(546), row(300)];
  assert.equal(getBestCard(rows).netY1, 546);
  assert.equal(getBestCard([...rows].reverse()).netY1, 546);
});
test('getBestCard: schliesst unavailable/ineligible/nicht-positive aus', () => {
  const rows = [row(999, { unavailable: true }), row(888, { eligible: false }), row(-5), row(0), row(42)];
  assert.equal(getBestCard(rows).netY1, 42);
});
test('getBestCard: null wenn keine profitable sichtbare Karte', () => {
  assert.equal(getBestCard([row(-1), row(0)]), null);
  assert.equal(getBestCard([]), null);
});

// §3.3 Empfehlungen je Kategorie
test('getRecommendations: Kategorien aus sichtbaren Zeilen', () => {
  const rows = [
    row(500, { annualFeeEur: 100, tokenLockEur: 1000, curve: false }),
    row(400, { annualFeeEur: 0, tokenLockEur: 1000, curve: true }),
    row(300, { annualFeeEur: 0, tokenLockEur: 0, curve: false, sellsCrypto: true }),
    row(250, { annualFeeEur: 0, tokenLockEur: 0, curve: false, sellsStablecoin: true }),
    row(200, { annualFeeEur: 0, tokenLockEur: 0, curve: true, riskTotalEur: 0 }),
  ];
  const recs = getRecommendations(rows);
  assert.equal(recs.overall.netY1, 500);
  assert.equal(recs.noAnnualFee.netY1, 400);
  assert.equal(recs.noTokenLock.netY1, 300);
  assert.equal(recs.curve.netY1, 400);
  assert.equal(recs.noCryptoSale.netY1, 500);
  assert.equal(recs.lowRiskDeduction.netY1, 200);
});
test('isHiddenBySaleFilter: Dropdown-Optionen schließen getrennt oder zusammen aus', () => {
  const clean = { sellsCrypto: false, sellsStablecoin: false };
  const cryptoOnly = { sellsCrypto: true, sellsStablecoin: false };
  const stableOnly = { sellsCrypto: false, sellsStablecoin: true };
  const both = { sellsCrypto: true, sellsStablecoin: true };
  for (const filter of ['all', undefined, 'unknown']) {
    for (const r of [clean, cryptoOnly, stableOnly, both]) {
      assert.equal(isHiddenBySaleFilter(filter, r), false);
    }
  }
  assert.equal(isHiddenBySaleFilter('noCrypto', cryptoOnly), true);
  assert.equal(isHiddenBySaleFilter('noCrypto', both), true);
  assert.equal(isHiddenBySaleFilter('noCrypto', stableOnly), false);
  assert.equal(isHiddenBySaleFilter('noStablecoin', stableOnly), true);
  assert.equal(isHiddenBySaleFilter('noStablecoin', both), true);
  assert.equal(isHiddenBySaleFilter('noStablecoin', cryptoOnly), false);
  for (const r of [cryptoOnly, stableOnly, both]) {
    assert.equal(isHiddenBySaleFilter('strict', r), true);
  }
  assert.equal(isHiddenBySaleFilter('strict', clean), false);
});
test('Filter: Dropdown Coin-Verkauf bei Zahlung plus DAC8-Hinweis (was/wann) verdrahtet', () => {
  assert.ok(html.includes('id="saleFilter"'), 'Dropdown saleFilter fehlt');
  assert.ok(html.includes('<label for="saleFilter">Coin-Verkauf bei Zahlung</label>'));
  for (const id of ['taxSimple', 'noCryptoSale', 'noStablecoinSale']) {
    assert.ok(!html.includes(`id="${id}"`), `alte Checkbox ${id} sollte entfernt sein`);
  }
  for (const value of ['all', 'noCrypto', 'noStablecoin', 'strict']) {
    assert.ok(html.includes(`<option value="${value}"`), `Option ${value} fehlt`);
  }
  assert.ok(html.includes('Kryptocoins ausblenden (BTC, ETH …)'));
  assert.ok(html.includes('Stablecoins ausblenden (USDC, EURC …)'));
  assert.ok(html.includes('Beide ausblenden (steuer-einfach)'));
  assert.ok(html.includes("document.getElementById('saleFilter').addEventListener('change', safeRender)"));
  assert.ok(html.includes('isHiddenBySaleFilter(saleFilter, r)'));
  assert.ok(html.includes('deren EUR-Bestand EURC ist'));
  const note = html.match(/<p class="filter-note">[\s\S]*?<\/p>/);
  assert.ok(note, 'filter-note fehlt');
  assert.ok(note[0].includes('DAC8-Meldung'));
  assert.ok(note[0].includes('Steuer-ID'));
  assert.ok(note[0].includes('Käufe, Verkäufe, Tausch, Bezahlen mit Krypto und Transfers'));
  assert.ok(note[0].includes('31.07.2027'));
  assert.ok(note[0].includes('30.09.2027'));
  assert.ok(!note[0].includes('MiCA'), 'MiCA-Hinweis sollte ersetzt sein');
});
test('CoinGecko-Links: kanonischer EN-Pfad (WPAY /de/ war Page not found)', () => {
  assert.ok(html.includes('https://www.coingecko.com/en/coins/${p.id}'));
  assert.ok(!html.includes('https://www.coingecko.com/de/coins/${p.id}'));
});

// §4 Risikoprofile, Break-even, Szenarien
test('calculateRiskDiscount: Profile als Szenariofaktoren', () => {
  const approx = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
  approx(calculateRiskDiscount(0.80, 'balanced'), 0.40);
  approx(calculateRiskDiscount(0.80, 'conservative'), 0.60);
  assert.equal(calculateRiskDiscount(0.80, 'none'), 0);
  approx(calculateRiskDiscount(0.80, 'optimistic'), 0.20);
  approx(calculateRiskDiscount(0.80, 'stress'), 0.80);
  assert.equal(calculateRiskDiscount(2, 'stress'), 1); // Deckel 100 %
  assert.equal(calculateRiskDiscount(NaN, 'balanced'), null);
  assert.equal(calculateRiskDiscount(-1, 'balanced'), null);
});
test('breakEvenTokenDrop: 480 € auf 1000 € Lock = 48 %', () => {
  assert.equal(breakEvenTokenDrop(480, 1000), 48);
  assert.equal(breakEvenTokenDrop(-10, 1000), 0);
  assert.equal(breakEvenTokenDrop(480, 0), null);
});
test('generateLockScenarios: Lock isoliert, sonst konstant', () => {
  const s = generateLockScenarios(480, 1000);
  assert.equal(s.length, 7);
  const zero = s.find(x => x.change === 0);
  assert.equal(zero.lockResult, 0);
  assert.equal(zero.netResult, 480);
  assert.equal(s.find(x => x.change === -0.5).netResult, -20);
  assert.equal(s.find(x => x.change === 0.5).netResult, 980);
});

// §5 Jahr 1 vs. Folgejahre
test('calculateLongTermReturns: Startbonus nur in Jahr 1', () => {
  const r = calculateLongTermReturns(420, 300);
  assert.equal(r.year1, 420);
  assert.equal(r.recurringNet, 120);
  assert.equal(r.total3Years, 660);
  assert.equal(r.total5Years, 900);
  assert.equal(r.average3Years, 220);
});

test('calculateLongTermReturns: Lock schrumpft mit dem Risikoabschlag (Jahr 2/3)', () => {
  // Jahr 1: 480 (inkl. −500 Risiko, +50 Lock-Ertrag).
  // Jahr 2: Restwert 500 → Risiko −250 (+250 Ersparnis), Lock-Ertrag +25 (−25 weniger) → 480 + 250 − 25 = 705
  // Jahr 3: Restwert 250 → Risiko −125 (+375 Ersparnis), Lock-Ertrag +12,5 (−37,5 weniger) → 480 + 375 − 37,5 = 817,5
  const r = calculateLongTermReturns(480, 0, 1000, 0.5, 0.1);
  assert.ok(Math.abs(r.year2 - 705) < 1e-9, `year2=${r.year2}`);
  assert.ok(Math.abs(r.year3 - 817.5) < 1e-9, `year3=${r.year3}`);
  assert.ok(Math.abs(r.total3Years - 2002.5) < 1e-9, `total3Years=${r.total3Years}`);
  // Jahr 1 ist unverändert netY1
  assert.equal(r.year1, 480);
  // Bei höherem Risiko als Ertrag muss Jahr 2 besser sein als Jahr 1
  assert.ok(r.year2 > r.year1 && r.year3 > r.year2);
});
test('calculateLongTermReturns: Startbonus nur Jahr 1, auch mit Lock', () => {
  // Jahr 2: 480 − 100 Bonus + (500 − 250) Risikoersparnis = 630
  const r = calculateLongTermReturns(480, 100, 1000, 0.5, 0);
  assert.ok(Math.abs(r.year2 - 630) < 1e-9, `year2=${r.year2}`);
});
test('calculateLongTermReturns: Ausstellungsgebühr mindert nur Jahr 1', () => {
  // netY1 = 100 (nach 12 € Ausstellungsgebühr); ab Jahr 2 entfällt die Einmalgebühr → 112
  const r = calculateLongTermReturns(100, 0, 0, 0, 0, 12);
  assert.equal(r.year1, 100);
  assert.equal(r.netRecurringEur, 112);
  assert.equal(r.year2, 112);
  assert.equal(r.total3Years, 324);
  assert.equal(r.total5Years, 548);
});
test('calculateLongTermReturns: Startbonus + Ausstellungsgebühr zusammen', () => {
  // netY1 = 80 inkl. 50 Bonus und 12 Gebühr; ab Jahr 2: 80 − 50 + 12 = 42
  const r = calculateLongTermReturns(80, 50, 0, 0, 0, 12);
  assert.equal(r.year1, 80);
  assert.equal(r.netRecurringEur, 42);
});
test('calcCard: Ausstellungsgebühr ist in Jahr 1 und im 3-Jahres-Wert verdrahtet', () => {
  assert.ok(html.includes('const issuance = resolveIssuanceFee(card, tier, variant, EUR_USD);'));
  assert.ok(html.includes('const totalFeesEur = totalAnnualFeeEur + issuanceFeeEur +'));
  assert.ok(html.includes('calculateLongTermReturns(netY1Eur, bonusEur, tokenLockEur, lockRiskPct, lockYieldPct, issuanceFeeEur)'));
  assert.ok(html.includes('const payoutUsd = payoutOpt && payoutOpt.usd != null'));
  assert.ok(html.includes('isUsdPayoutCurrency(payoutCur)'));
  assert.ok(html.includes("detail('Ausstellung (einmalig)', issuanceHtml)"));
});

// §4 FX-Basis skaliert mit dem Risikoprofil (Ausgewogen = Basis)
test('scaleRiskInputPct: Ausgewogen = Basis, Stress = 2x, Ohne = 0, gekappt 100', () => {
  assert.equal(scaleRiskInputPct(3, 'balanced'), 3);
  assert.equal(scaleRiskInputPct(3, 'stress'), 6);
  assert.equal(scaleRiskInputPct(3, 'none'), 0);
  assert.equal(scaleRiskInputPct(3, 'conservative'), 4.5);
  assert.equal(scaleRiskInputPct(3, 'custom'), 3);
  assert.equal(scaleRiskInputPct(80, 'stress'), 100);
  assert.equal(scaleRiskInputPct(NaN, 'balanced'), 0);
});
test('XAUT ist Gold: nur gemessene Goldpreis-Volatilität, kein Emittenten-/Peg-Aufschlag', () => {
  // 365 Tage Gold/XAUT-Tageskurse, annualisiert: 29,9 % × 0,5 → 15 % Default
  assert.equal(tokenRiskDefaultPct('XAUT'), 15);
  assert.equal(tokenRiskDefaultPct('AKTIEN'), 8);
  assert.equal(riskCategoryLabel('XAUT'), 'Gold-Risiko');
  assert.equal(riskCategoryLabel('AKTIEN'), 'Aktien-Risiko');
  assert.equal(riskCategoryLabel('BTC'), 'Tokenrisiko');
  assert.ok(html.includes('XAUT: { vol: 0.299'));
  assert.ok(html.includes("assetLabel: 'Gold (XAUT)'"));
  assert.ok(!html.includes('Goldpreis + kleines Emittenten-/Peg-Risiko'));
});

test('Haltefrist skaliert Volatilität: Vol(H) = Vol p.a. × √(H/365)', () => {
  const approx = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
  assert.equal(holdingDaysFromMonths(12), 365);
  assert.equal(holdingDaysFromMonths(1), 30);
  assert.equal(holdingDaysFromMonths(0), 0);
  approx(holdingPeriodVol(0.299, 365), 0.299);
  approx(holdingPeriodVol(0.299, 1), 0.299 * Math.sqrt(1 / 365));
  approx(holdingPeriodVol(0.299, 30), 0.299 * Math.sqrt(30 / 365));
  assert.equal(holdingPeriodVol(0.299, 0), 0);
  assert.equal(holdingPeriodLabel(1), '1 Tag');
  assert.equal(holdingPeriodLabel(30), '1 Monat');
  assert.equal(holdingPeriodLabel(365), '12 Monate');
  // 365 Tage = bisheriges Verhalten; 1 Tag XAUT (Oobit) = 1 % statt 15 %
  assert.equal(tokenRiskDefaultPct('XAUT'), 15);
  assert.equal(tokenRiskDefaultPct('XAUT', 365), 15);
  assert.equal(tokenRiskDefaultPct('XAUT', 1), 1);
  assert.equal(tokenRiskDefaultPct('XAUT', 30), 4);
  assert.equal(tokenRiskDefaultPct('AKTIEN', 365), 8);
  assert.equal(tokenRiskDefaultPct('AKTIEN', 1), 0);
  approx(tokenRiskDiscount('XAUT', 42, 1), 0.42); // Override bleibt Override
});
test('WPAY-Menge + Haltefrist ohne Ausklappen auf der Karte, Haltedauer je Coin', () => {
  assert.ok(html.includes('class="lock-visible"'), 'sichtbare Lock-/Pflichtbestand-Zeile fehlt');
  assert.ok(html.includes('Haltefrist bis Umwandlung:'), 'Haltefrist auf der Karte fehlt');
  assert.ok(html.includes('lockHoldingDays'));
  assert.ok(html.includes('lockHoldingVolPct'));
  assert.ok(html.includes('cashbackHoldingDays'));
  assert.ok(html.includes('cashbackHoldingNote'));
  assert.ok(html.includes('lockHoldingNote'));
  // StockBack: monatliche Gutschrift (30 Tage) + 12 Monate Sperre = 395 Tage
  assert.ok(cardsSrc.includes('cashbackHoldingDays: 395'), 'eToro 12 Monate Sperre fehlt');
  assert.ok(cardsSrc.includes('StockBack wird monatlich gutgeschrieben'));
  assert.ok(html.includes('nicht in Fiat umtauschbar'));
  assert.ok(html.includes('Vol(H) = Vol p. a. × √(H/365)'), 'Formel in Hilfe/README fehlt');
  assert.ok(html.includes('WPAY-Pflicht'), 'WPAY-Pflicht Label in Hilfe fehlt');
});

// §6 Kennzahlen getrennt
test('calculateReturnMetrics: Umsatz- und Kapitalrendite getrennt', () => {
  const m = calculateReturnMetrics({ annualNet: 360, annualSpending: 12000, capital: 1000 });
  assert.equal(m.spendingReturnPct, 3);
  assert.equal(m.capitalReturnPct, 36);
  assert.equal(m.monthlyNet, 30);
  assert.equal(calculateReturnMetrics({ annualNet: 1, annualSpending: 0, capital: 0 }).capitalReturnPct, null);
});

// §7 Debounce
test('debounce: führt erst nach Verzögerung aus, nur letzter Aufruf', async () => {
  let calls = 0;
  const fn = debounce(() => { calls++; }, 20);
  fn(); fn(); fn();
  assert.equal(calls, 0);
  await new Promise(r => setTimeout(r, 40));
  assert.equal(calls, 1);
});

// §8 Validierung
test('readNumber: klemmt auf min/max, Fallback bei leer/ungültig', () => {
  const doc = { getElementById: id => ({ portfolio: { value: '-500' }, spending: { value: '12,5' }, other: { value: 'abc' } }[id] || null) };
  assert.equal(readNumber('portfolio', { max: 500000 }, doc), 0);
  assert.equal(readNumber('spending', {}, doc), 12.5);
  assert.equal(readNumber('other', { fallback: 7 }, doc), 7);
  assert.equal(readNumber('missing', { fallback: 3 }, doc), 3);
  const big = { getElementById: () => ({ value: '999999' }) };
  assert.equal(readNumber('x', { max: 100 }, big), 100);
});
test('readNumber: geklemmter Wert wird ins Feld geschrieben (sichtbar)', () => {
  const node = { value: '999999' };
  const doc = { getElementById: () => node };
  assert.equal(readNumber('portfolio', { max: 500000 }, doc), 500000);
  assert.equal(node.value, '500000');
  const okNode = { value: '1234' };
  readNumber('portfolio', {}, { getElementById: () => okNode });
  assert.equal(okNode.value, '1234');
});
test('validateSpendingShares: KI + Amazon + Lebensmittel > 100 % ungültig', () => {
  assert.equal(validateSpendingShares({ aiShare: 50, amazonShare: 80 }).valid, false);
  const ok = validateSpendingShares({ aiShare: 20, amazonShare: 30 });
  assert.equal(ok.valid, true);
  assert.equal(ok.remaining, 50);
  assert.equal(validateSpendingShares({ aiShare: 40, amazonShare: 30, groceryShare: 40 }).valid, false);
  const okCat = validateSpendingShares({ aiShare: 10, amazonShare: 5, groceryShare: 20 });
  assert.equal(okCat.valid, true);
  assert.equal(okCat.remaining, 65);
});
test('categoryAdjustedRate: Kategorie-Budget im Gesamtumsatz, Rest Basisrate', () => {
  const approx = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
  const cats = [{ share: 0.2, rate: 0.02 }];
  // Einzelkarte: 20% des Umsatzes zur Bonusrate, 80% Basis
  approx(categoryAdjustedRate(0.005, cats, 1000, 1000), 0.8 * 0.005 + 0.2 * 0.02);
  // Kombination: nur bis zum Budget (200 € von 1000 €) gibt es die Bonusrate
  approx(categoryAdjustedRate(0.005, cats, 200, 1000), 0.02);
  approx(categoryAdjustedRate(0.005, cats, 100, 1000), 0.02);
  approx(categoryAdjustedRate(0.005, cats, 300, 1000), (200 * 0.02 + 100 * 0.005) / 300);
  // Keine Kategorie oder Anteil 0 -> Basisrate
  approx(categoryAdjustedRate(0.01, [], 500, 1000), 0.01);
  approx(categoryAdjustedRate(0.01, [{ share: 0, rate: 0.05 }], 500, 1000), 0.01);
});

// §9 Formatierung: 0 != null, de-DE-Dezimalkomma
test('fmtEur: 0 € ist nicht „—“, null ist „—“', () => {
  assert.match(fmtEur(0), /0\s*€/);
  assert.match(fmtEur(null), /—/);
  assert.match(fmtEur(undefined), /—/);
  assert.match(fmtEur(-50), /50/);
  assert.match(fmtEur(1234.56), /1\.235\s*€/);
});
test('fmtPct: deutsches Dezimalkomma über Intl', () => {
  assert.match(fmtPct(0.025), /2,50\s*%/);
  assert.match(fmtPct(0), /0,00\s*%/);
  assert.match(fmtPct(null), /—/);
});

// §11/§13 statische Garantien in index.html
test('kein innerHTML mit rohem Suchtext, safeRender ohne Fehlertext-Interpolation', () => {
  assert.ok(!html.includes('Keine Karte gefunden${searchText'), 'Suchtext darf nicht in innerHTML');
  assert.ok(html.includes('showEmptyResults(main, searchText)'));
  assert.ok(!html.includes('Fehler beim Aufbau: ${'), 'safeRender darf keine Fehlermeldung einbetten');
});
test('calcCard wird mit Objektparameter aufgerufen', () => {
  assert.ok(html.includes('function calcCard(cfg)'));
  assert.ok(html.includes('calcCard({\n      card, portfolio,'));
});
test('Eingaben laufen über readNumber statt parseFloat', () => {
  assert.ok(!html.includes("parseFloat(document.getElementById('portfolio')"));
  assert.ok(html.includes("readNumber('portfolio', { max: 500000 })"));
});
test('Tier-Schwellen heißen minBalanceEur (EUR), keine USD-Rohwerte mehr', () => {
  assert.ok(!/\bminBalance:/.test(cardsSrc), 'minBalance (USD-unklar) darf nicht mehr vorkommen');
  assert.ok(cardsSrc.includes('minBalanceEur: 50000, rate: 0.02'));
  assert.ok(html.includes('selectTier(card, portfolio)'));
  assert.ok(html.includes('portfolio >= tier.minBalanceEur'));
});
test('FX-Risiko wird am Profil skaliert', () => {
  assert.ok(html.includes('scaleRiskInputPct(fxRiskInput, riskProfile)'));
});
test('calcFxMarketSpread: USD-Karte auf Umsatz, USD-Cashback auf Cashback, keine Doppelzählung', () => {
  // USD-Karte ohne explizite EUR->USD FX-Gebühr (z. B. Wirex One, OKX)
  const wirex = calcFxMarketSpread({ usdCard: true, fxOnEur: false, payoutUsd: true, cryptoCashbackToken: false, spendEur: 36000, cashbackEur: 1800, spreadPct: 0.2 });
  assert.equal(wirex.base, 'spend');
  assert.ok(Math.abs(wirex.amountEur - 72) < 1e-9);
  // USD-Karte mit expliziter EUR->USD FX-Gebühr (z. B. MiniPay, Tria, BitMart, Bitget)
  const tria = calcFxMarketSpread({ usdCard: true, fxOnEur: true, payoutUsd: true, cryptoCashbackToken: false, spendEur: 36000, cashbackEur: 1080, spreadPct: 0.2 });
  assert.equal(tria.amountEur, 0);
  assert.equal(tria.base, null);
  // Nicht-USD-Karte mit USD-Stablecoin-Cashback (z. B. Bleap USDC, Bybit USDC)
  const bleap = calcFxMarketSpread({ usdCard: false, fxOnEur: false, payoutUsd: true, cryptoCashbackToken: false, spendEur: 36000, cashbackEur: 720, spreadPct: 0.2 });
  assert.equal(bleap.base, 'cashback');
  assert.ok(Math.abs(bleap.amountEur - 1.44) < 1e-9);
  // Token-Cashback (wird bereits über tokenConvPct abgerechnet), auch bei USD-Flag
  const token = calcFxMarketSpread({ usdCard: false, fxOnEur: false, payoutUsd: true, cryptoCashbackToken: true, spendEur: 36000, cashbackEur: 1000, spreadPct: 0.2 });
  assert.equal(token.amountEur, 0);
  // Klemmen / 0%
  assert.equal(calcFxMarketSpread({ usdCard: true, fxOnEur: false, payoutUsd: true, cryptoCashbackToken: false, spendEur: 10000, cashbackEur: 500, spreadPct: 0 }).amountEur, 0);
  assert.equal(calcFxMarketSpread({ usdCard: true, fxOnEur: false, payoutUsd: true, cryptoCashbackToken: false, spendEur: 10000, cashbackEur: 500, spreadPct: 150 }).amountEur, 10000);
});
test('Wechselkurs-Markt-Spread Eingabefeld und Verdrahtung vorhanden', () => {
  assert.ok(html.includes('id="fxspread"'));
  assert.ok(html.includes("readNumber('fxspread', { max: 100 })"));
  assert.ok(html.includes('fxMarketSpreadPct: fxSpread'));
});
test('Risikoprofil-Select und Ineligible-Filter vorhanden, kein Sortier-Select', () => {
  assert.ok(html.includes('id="riskProfile"'));
  assert.ok(html.includes('<label for="riskProfile">Coin-Risiko</label>'));
  assert.ok(html.includes('class="risk-hint"'), 'Risiko-Hinweis-Kasten fehlt');
  assert.ok(html.includes('Szenario-Summe Risikoabschlag (fiktiver Wertverlust aus dem gewählten Coin-Risiko'));
  assert.ok(html.includes('<span class="risk-hint-tag">Hinweis</span>'));
  assert.ok(html.includes('id="showIneligible"'));
  assert.ok(html.includes('getBestCard(shown)'));
  assert.ok(!html.includes('id="sort"'), 'Sortier-Select ist entfernt');
  assert.ok(!html.includes('sortKey'), 'Sortier-Zustand ist entfernt');
});
test('Kapitalrendite steht nur in Details & Hinweise, nicht im Kopf rechts oben', () => {
  assert.ok(!html.includes('net-big-pct'), 'net-big-pct darf nicht mehr vorhanden sein');
  assert.ok(!html.includes('returnBigPctHtml'), 'returnBigPctHtml darf nicht mehr vorhanden sein');
  assert.ok(html.includes("detail('Return aufs Kapital/Jahr'"), 'Detail-Zeile für Kapitalrendite muss vorhanden sein');
});

// §15.1 Kombinationsrechner
test('chooseComboStep: Raster bleibt bei höchstens ~400 Einheiten', () => {
  assert.equal(chooseComboStep(1000), 5);
  assert.equal(chooseComboStep(2000), 5);
  assert.equal(chooseComboStep(2001), 10);
  assert.equal(chooseComboStep(4000), 10);
  assert.equal(chooseComboStep(4001), 25);
  assert.equal(chooseComboStep(10000), 25);
  assert.equal(chooseComboStep(10001), 50);
  assert.equal(chooseComboStep(20000), 50);
  assert.equal(chooseComboStep(0), 5);
  assert.equal(chooseComboStep(NaN), 5);
});
test('getComboObjectiveValue: Startboni im Kombinationsrechner ignoriert', () => {
  const r = { netY1: 500, bonusEur: 150, netRecurringEur: 320, net3YearsEur: 1200, net5YearsEur: 2000 };
  assert.equal(getComboObjectiveValue(r, 'netY1NoBonus'), 350);
  assert.equal(getComboObjectiveValue(r, 'netRecurringEur'), 320);
  assert.equal(getComboObjectiveValue(r, 'net3YearsNoBonus'), 1050);
  assert.equal(getComboObjectiveValue(r, 'net5YearsNoBonus'), 1850);
  assert.ok(Number.isNaN(getComboObjectiveValue(null, 'netY1NoBonus')));
  assert.ok(Number.isNaN(getComboObjectiveValue({ netY1: NaN }, 'netY1NoBonus')));
});
test('optimizeCardCombination: teilt Umsatz bei Cap sinnvoll auf zwei Karten', () => {
  const U = 8;
  const a = [0, 10, 20, 30, 40, 50, 50, 50, 50]; // 10/Einheit bis 5, danach 0
  const b = [0, 8, 16, 24, 32, 40, 48, 56, 64]; // 8/Einheit unbegrenzt
  const res = optimizeCardCombination([
    { id: 'A', variants: [{ id: 'A1', values: a }] },
    { id: 'B', variants: [{ id: 'B1', values: b }] },
  ], U, 2);
  assert.equal(res.total, 74);
  assert.equal(res.parts.length, 2);
  const byId = Object.fromEntries(res.parts.map(p => [p.variantId, p.units]));
  assert.deepEqual(byId, { A1: 5, B1: 3 });
  assert.equal(res.parts.reduce((s, p) => s + p.units, 0), U);
});
test('optimizeCardCombination: höchstens eine Variante je Karte (Gruppe)', () => {
  const U = 4;
  const res = optimizeCardCombination([
    { id: 'Solid', variants: [
      { id: 'Abo', values: [0, 10, 20, 30, 40] },
      { id: 'Lock', values: [0, 9, 18, 27, 36] },
    ] },
    { id: 'Other', variants: [{ id: 'O', values: [0, 1, 2, 3, 4] }] },
  ], U, 2);
  // Abo + Lock desselben Anbieters darf nicht kombiniert werden.
  assert.equal(res.parts.length, 1);
  assert.equal(res.parts[0].variantId, 'Abo');
  assert.equal(res.total, 40);
});
test('optimizeCardCombination: verteilt auf drei Karten mit Caps', () => {
  const v = [0, 6, 12, 12, 12, 12, 12]; // 6/Einheit bis 2 Einheiten
  const res = optimizeCardCombination([
    { id: 'A', variants: [{ id: 'A', values: v }] },
    { id: 'B', variants: [{ id: 'B', values: v }] },
    { id: 'C', variants: [{ id: 'C', values: v }] },
  ], 6, 3);
  assert.equal(res.total, 36);
  assert.deepEqual(Array.from(res.parts.map(p => p.units)), [2, 2, 2]);
  // maxCards = 2 begrenzt auf zwei Karten
  const res2 = optimizeCardCombination([
    { id: 'A', variants: [{ id: 'A', values: v }] },
    { id: 'B', variants: [{ id: 'B', values: v }] },
    { id: 'C', variants: [{ id: 'C', values: v }] },
  ], 6, 2);
  assert.equal(res2.parts.length, 2);
  assert.equal(res2.total, 24);
});
test('optimizeCardCombination: verteilt auf vier Karten (maxCards=4)', () => {
  // Vier Karten mit Cap je 100 Einheiten-€: je 2 Einheiten à 50 € (100 € Cap) bei 8 %,
  // danach 1 %. Bei 8 Einheiten muss die 4er-Kombination gewinnen.
  const v = [0];
  for (let i = 1; i <= 8; i++) v.push(i <= 2 ? 8 * i : 16 + 1 * (i - 2));
  const groups = ['A', 'B', 'C', 'D'].map(id => ({ id, variants: [{ id, values: v }] }));
  const res4 = optimizeCardCombination(groups, 8, 4);
  assert.equal(res4.parts.length, 4);
  assert.deepEqual(Array.from(res4.parts.map(p => p.units)), [2, 2, 2, 2]);
  const res3 = optimizeCardCombination(groups, 8, 3);
  assert.equal(res3.parts.length, 3);
  assert.ok(res4.total > res3.total);
});

test('optimizeCardCombination: Gleichstand bevorzugt weniger Karten, k=1 = volle Summe', () => {
  const flat = [0, 5, 10, 15, 20];
  const res = optimizeCardCombination([
    { id: 'A', variants: [{ id: 'A', values: flat }] },
    { id: 'B', variants: [{ id: 'B', values: flat }] },
  ], 4, 2);
  assert.equal(res.parts.length, 1);
  assert.equal(res.total, 20);
  assert.equal(res.parts[0].units, 4);
});
test('optimizeCardCombination: wählt beste Variante je Gruppe und begrenzt nicht unter maxCards', () => {
  const res = optimizeCardCombination([
    { id: 'A', variants: [
      { id: 'A1', values: [0, 10, 20, 30] },
      { id: 'A2', values: [0, 20, 30, 30] }, // 20 für Einheit 1, danach 10
    ] },
    { id: 'B', variants: [{ id: 'B1', values: [0, 12, 24, 36] }] },
  ], 3, 3);
  assert.equal(res.total, 44);
  const parts = Array.from(res.parts, p => ({ variantId: p.variantId, units: p.units }));
  assert.deepEqual(parts, [
    { variantId: 'A2', units: 1 },
    { variantId: 'B1', units: 2 },
  ]);
});
test('optimizeCardCombination: leere Eingabe/0 Umsatz/keine Variante -> null', () => {
  assert.equal(optimizeCardCombination([], 10, 2), null);
  assert.equal(optimizeCardCombination([{ id: 'A', variants: [{ id: 'A', values: [0, 1] }] }], 0, 2), null);
  assert.equal(optimizeCardCombination([{ id: 'A', variants: [{ id: 'A', values: [0, 1] }] }], 1, 0), null);
  assert.equal(optimizeCardCombination([{ id: 'A', variants: [{ id: 'A', values: [0, -Infinity] }] }], 1, 2), null);
});
test('Kombinationsrechner: UI, DP und calcCard-Verdrahtung vorhanden', () => {
  assert.ok(html.includes('id="comboRun"'));
  assert.ok(html.includes('id="comboObjective"'));
  assert.ok(html.includes('id="comboMaxCards"'));
  assert.ok(html.includes('id="comboResult"'));
  assert.ok(html.includes('r.comboCfg = {'));
  assert.ok(html.includes('rows: results.filter(r => r && !r.unavailable && r.eligible !== false && r.comboCfg'));
  assert.ok(html.includes('optimizeCardCombination([...groups.values()], units, maxCards, maxCapitalEur)'));
  assert.ok(html.includes('calcCard({ ...row.comboCfg, monthlySpending: a * sliceEur })'));
});

// §Karten-Daten: Struktur-/Konsistenzprüfung aller Einträge (fängt Fehler beim
// Ergänzen neuer Karten ab — z. B. fehlende Raten, falsche Cap-Einheiten).
function loadCards() {
  const src = readFileSync(join(root, 'data/cards.js'), 'utf8');
  assert.ok(src.includes('globalThis.CARDS = cards'), 'data/cards.js exportiert CARDS nicht');
  const cardsCtx = { Infinity, Math };
  cardsCtx.globalThis = cardsCtx;
  vm.createContext(cardsCtx);
  vm.runInContext(src, cardsCtx);
  return cardsCtx.CARDS;
}
const cards = loadCards();

test('Karten-Daten liegen in data/cards.js und index.html laedt sie', () => {
  assert.match(html, /<script src="data\/cards\.js"><\/script>/);
  assert.match(html, /const cards = globalThis\.CARDS \|\| \[\]/);
  // EUR_USD hat genau eine Quelle: data/cards.js exportiert globalThis.EUR_USD, index.html übernimmt ihn
  assert.match(cardsSrc, /globalThis\.EUR_USD = EUR_USD;/);
  assert.match(html, /const EUR_USD = globalThis\.EUR_USD \|\| 1\.16;/);
});

test('Karten-Daten: Schema (Pflichtfelder, Typen, erlaubte Werte)', () => {
  for (const c of cards) {
    // Pflichtfelder
    for (const f of ['name', 'cardType', 'url']) {
      assert.ok(c[f] !== undefined && c[f] !== null, `${c.name}: Feld ${f} fehlt`);
    }
    assert.equal(typeof c.name, 'string');
    assert.equal(typeof c.url, 'string');
    assert.match(c.url, /^https?:\/\//, `${c.name}: url muss http(s) sein`);
    // sellsCrypto/sellsStablecoin: optional, aber wenn gesetzt boolean
    for (const f of ['sellsCrypto', 'sellsStablecoin', 'requiresSalary', 'cashbackInternalCurrency', 'isRef']) {
      if (c[f] !== undefined) assert.equal(typeof c[f], 'boolean', `${c.name}: ${f} muss boolean sein`);
    }
    if (c.refCode !== undefined) {
      assert.ok(typeof c.refCode === 'string' && c.refCode.trim().length > 0, `${c.name}: refCode muss nicht-leerer string sein`);
    }
    // curve: true | false (fehlend = nicht geprueft, aber im UI wie kompatibel behandelt)
    if (c.curve !== undefined) {
      assert.ok([true, false].includes(c.curve), `${c.name}: curve muss true/false sein (kein String)`);
    }
    // Raten/Tarife: entweder tiers oder variants, nicht beides
    const hatTiers = Array.isArray(c.tiers) && c.tiers.length > 0;
    const hatVariants = Array.isArray(c.variants) && c.variants.length > 0;
    assert.ok(hatTiers || hatVariants, `${c.name}: keine tiers und keine variants`);
    assert.ok(!(hatTiers && hatVariants), `${c.name}: tiers und variants gleichzeitig`);
    for (const t of (c.tiers || c.variants || [])) {
      assert.ok(t.rate == null || (typeof t.rate === 'number' && t.rate >= 0 && t.rate <= 0.2),
        `${c.name}: rate unplausibel (${t.rate})`);
    }
    // Caps in Euro bzw. Dollar: nur eine der beiden Einheiten je Karte
    assert.ok(!(c.monthlyCap != null && c.monthlyCapEur != null), `${c.name}: monthlyCap und monthlyCapEur gesetzt`);
    // Monatsgebuehr unter Umsatzschwelle: vollstaendig oder gar nicht
    if (c.monthlyFeeBelow !== undefined) {
      assert.equal(typeof c.monthlyFeeBelow.eur, 'number', `${c.name}: monthlyFeeBelow.eur fehlt`);
      assert.equal(typeof c.monthlyFeeBelow.spendEur, 'number', `${c.name}: monthlyFeeBelow.spendEur fehlt`);
    }
    // Interne Anbieter-Waehrung braucht keinen Krypto-Token
    if (c.cashbackInternalCurrency) {
      assert.ok(!c.cashbackTokenSymbol, `${c.name}: interne Waehrung + Token-Symbol schliessen sich aus`);
    }
  }
});

test('Karten: Liste geladen, eindeutige Namen, Pflichtfelder', () => {
  assert.ok(Array.isArray(cards) && cards.length >= 30, 'zu wenige Karten');
  const names = cards.map(c => c.name);
  for (const c of cards) {
    assert.equal(typeof c.name, 'string');
    assert.ok(c.name.trim().length > 0, 'Kartenname leer');
    assert.equal(typeof c.cardType, 'string', `${c.name}: cardType fehlt`);
    // Jede Karte braucht eine Rate-Quelle (Tiers, Variants oder Bänder)
    const hasRate = (Array.isArray(c.tiers) && c.tiers.length) ||
      (Array.isArray(c.variants) && c.variants.length) || c.hasBands === true;
    assert.ok(hasRate, `${c.name}: keine Tiers/Variants/Bänder`);
    assert.equal(typeof c.cashbackCurrency, 'string', `${c.name}: cashbackCurrency fehlt`);
  }
  assert.equal(new Set(names).size, names.length, 'doppelte Kartennamen');
});

test('Karten: Raten 0–1, Caps >= 0, Bänder aufsteigend', () => {
  const inUnit = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
  const nonNeg = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
  for (const c of cards) {
    for (const t of c.tiers || []) {
      if (t.rate != null) assert.ok(inUnit(t.rate), `${c.name}/${t.name}: Rate ${t.rate}`);
      for (const cap of [t.cap, t.capEur]) if (cap != null) assert.ok(nonNeg(cap), `${c.name}/${t.name}: Cap ${cap}`);
    }
    for (const v of c.variants || []) {
      assert.ok(Number.isFinite(v.minBalanceEur) && v.minBalanceEur >= 0, `${c.name}/${v.tier || v.name}: minBalanceEur`);
      if (v.rate != null) assert.ok(inUnit(v.rate), `${c.name}/${v.tier || v.name}: Rate ${v.rate}`);
      for (const cap of [v.cap, v.capEur]) if (cap != null) assert.ok(nonNeg(cap), `${c.name}/${v.tier || v.name}: Cap ${cap}`);
    }
    for (const cap of [c.monthlyCap, c.monthlyCapEur]) if (cap != null) assert.ok(nonNeg(cap), `${c.name}: monthlyCap ${cap}`);
    for (const fee of [c.annualFee, c.fxFee, c.spendFeePct]) if (fee != null) assert.ok(nonNeg(fee), `${c.name}: Gebühr ${fee}`);
    if (c.spendFeePct != null) assert.ok(inUnit(c.spendFeePct), `${c.name}: spendFeePct ${c.spendFeePct}`);
    if (c.spendFeePerTier != null) {
      for (const [tk, tv] of Object.entries(c.spendFeePerTier)) {
        assert.ok(inUnit(tv), `${c.name}: spendFeePerTier.${tk} ${tv}`);
      }
    }
    if (c.hasBands) {
      const keys = Object.keys(c.bands || {});
      assert.ok(keys.length > 0, `${c.name}: hasBands ohne bands`);
      for (const k of keys) {
        const arr = c.bands[k];
        assert.ok(Array.isArray(arr) && arr.length > 0, `${c.name}/${k}: leeres Band`);
        let prev = -Infinity;
        for (const b of arr) {
          assert.ok(inUnit(b.rate), `${c.name}/${k}: Band-Rate ${b.rate}`);
          assert.ok(b.upto > prev, `${c.name}/${k}: Bänder nicht aufsteigend`);
          prev = b.upto;
        }
      }
    }
    if (c.bandChanges != null) {
      assert.ok(Array.isArray(c.bandChanges), `${c.name}: bandChanges muss Array sein`);
      for (const ch of c.bandChanges) {
        assert.match(ch.from, /^\d{4}-\d{2}-\d{2}$/, `${c.name}: bandChanges.from`);
        if (ch.spendFeePct != null) assert.ok(inUnit(ch.spendFeePct), `${c.name}: bandChanges.spendFeePct ${ch.spendFeePct}`);
        if (ch.spendFeePerTier != null) {
          for (const [tk, tv] of Object.entries(ch.spendFeePerTier)) {
            assert.ok(inUnit(tv), `${c.name}: bandChanges.spendFeePerTier.${tk} ${tv}`);
          }
        }
        if (ch.tiers != null) {
          for (const [k, arr] of Object.entries(ch.tiers)) {
            assert.ok(Array.isArray(arr) && arr.length > 0, `${c.name}/bandChanges/${ch.from}/${k}: leeres Band`);
            let prev = -Infinity;
            for (const b of arr) {
              assert.ok(inUnit(b.rate), `${c.name}/bandChanges/${ch.from}/${k}: Band-Rate ${b.rate}`);
              assert.ok(b.upto > prev, `${c.name}/bandChanges/${ch.from}/${k}: Bänder nicht aufsteigend`);
              prev = b.upto;
            }
          }
        }
      }
    }
  }
});

test('Karten: neue Einträge (Bitget, Pulsar, Oobit) korrekt modelliert', () => {
  const byName = (n) => cards.find(c => c.name === n);
  const bitget = byName('Bitget Wallet Card');
  assert.ok(bitget, 'Bitget fehlt');
  assert.equal(bitget.tiers[0].rate, 0.02);
  const pulsar = byName('Pulsar Money');
  assert.ok(pulsar, 'Pulsar fehlt');
  assert.equal(pulsar.bands.Pro[0].rate, 0.02, 'Pulsar Pro muss Basisrate 2 % sein (Kampagne nur Hinweis)');
  const oobit = byName('Oobit');
  assert.ok(oobit, 'Oobit fehlt');
  assert.equal(oobit.cashbackTokenSymbol, 'OOB');
  assert.equal(oobit.variants[0].rate, 0.10);
  // Deblock bewusst nicht aufgenommen (kein Cashback)
  assert.equal(byName('Deblock'), undefined, 'Deblock sollte nicht als Karte existieren');
});

test('Karten: SumUp Lebensmittel-Rate (2%) modelliert', () => {
  const sumup = cards.find(c => c.name === 'SumUp');
  assert.ok(sumup, 'SumUp fehlt');
  assert.equal(sumup.groceryRate, 0.02);
  assert.equal(sumup.monthlyCapEur, 10);
});
test('Default: Anteil Lebensmittel 20%', () => {
  assert.ok(html.includes('id="groceryshare" value="20"'));
});

test('isHiddenByCashbackFilter: volatile Coins und Stablecoins getrennt ausblendbar', () => {
  assert.ok(html.includes("const CASHBACK_FILTERS = ['all', 'noCrypto', 'noStablecoin', 'strict']"));
  // Klassifikation aus der Zeilen-Währung (vm-Objekte -> einfache Arrays)
  const kind = r => { const k = cashbackKind(r); return [k.cryptoCoin, k.stablecoin]; };
  assert.deepEqual(kind({ cashbackCurrency: 'ETHFI' }), [true, false]);
  assert.deepEqual(kind({ cashbackCurrency: 'USDT' }), [false, true]);
  assert.deepEqual(kind({ cashbackCurrency: 'USDC/BTC/Gold/US-Aktien (wahlweise)' }), [true, true]);
  assert.deepEqual(kind({ cashbackCurrency: 'EUR (Cashback)' }), [false, false]);
  assert.deepEqual(kind({ cashbackCurrency: 'Punkte (1 P. = 1 ct)' }), [false, false]);
  assert.deepEqual(kind({ cashbackCurrency: 'Sparplan (Wertpapiere)' }), [false, false]);
  assert.deepEqual(kind({ cashbackCurrency: 'Aktien (StockBack)', cashbackToken: 'AKTIEN' }), [false, false]);
  assert.deepEqual(kind({ cashbackCurrency: 'USD (Karten-Gutschrift)' }), [false, false]);
  assert.deepEqual(kind({ cashbackCurrency: 'Stablecoins (USD/EUR)' }), [false, true]);
  // Token-Symbol schlägt die Anzeige-Währung
  assert.deepEqual(kind({ cashbackCurrency: 'Coin', cashbackToken: 'CRO' }), [true, false]);
  // Filter
  const coin = { cashbackCurrency: 'ETHFI' };
  const stable = { cashbackCurrency: 'USDT' };
  const fiat = { cashbackCurrency: 'EUR (Cashback)' };
  for (const f of ['all', undefined, 'quatsch']) {
    for (const r of [coin, stable, fiat]) assert.equal(isHiddenByCashbackFilter(f, r), false);
  }
  assert.equal(isHiddenByCashbackFilter('noCrypto', coin), true);
  assert.equal(isHiddenByCashbackFilter('noCrypto', stable), false);
  assert.equal(isHiddenByCashbackFilter('noStablecoin', stable), true);
  assert.equal(isHiddenByCashbackFilter('noStablecoin', coin), false);
  assert.equal(isHiddenByCashbackFilter('strict', coin), true);
  assert.equal(isHiddenByCashbackFilter('strict', stable), true);
  assert.equal(isHiddenByCashbackFilter('strict', fiat), false);
});

test('Filter-Wording vereinheitlicht: beide Dropdowns „Alle Karten anzeigen“ + „Kryptocoins ausblenden“', () => {
  assert.ok(html.includes('Kryptocoins ausblenden (BTC, ETHFI …)'));
  assert.ok(!html.includes('Volatile Coins ausblenden'), 'alte Formulierung im Verkaufsfilter entfernt');
  assert.ok(!html.includes('Alle Währungen anzeigen'), 'Cashback-Filter nutzt dieselbe Startoption');
  const selects = html.match(/<select id="(saleFilter|cashbackFilter)">[\s\S]*?<\/select>/g) || [];
  assert.equal(selects.length, 2, 'beide Dropdowns fehlen');
  for (const s of selects) {
    assert.ok(s.includes('<option value="all" selected>Alle Karten anzeigen</option>'), 'gleiche Startoption');
    assert.ok(s.includes('<option value="noCrypto">Kryptocoins ausblenden'), 'gleiche Coin-Option');
    assert.ok(s.includes('<option value="noStablecoin">Stablecoins ausblenden'), 'gleiche Stablecoin-Option');
    assert.ok(s.includes('<option value="strict">Beide ausblenden'), 'gleiche Beide-Option');
  }
});

test('Checkbox „Krypto halten möglich“: Standard an, aus => beide Dropdowns auf „strict“ und deaktiviert', () => {
  assert.ok(html.includes('<input type="checkbox" id="holdCrypto" checked>'));
  assert.ok(html.includes('Krypto halten möglich'));
  assert.ok(html.includes("holdCrypto"), 'Checkbox-ID fehlt');
  assert.ok(html.includes("const holdCrypto = isChecked('holdCrypto');"));
  assert.ok(html.includes('el.disabled = !holdCrypto;'));
  assert.ok(html.includes("el.value = 'strict';"));
  assert.ok(html.includes("!holdCrypto ? 'strict' :"));
  assert.ok(html.includes("box.classList.toggle('is-off', !holdCrypto)"));
  assert.ok(html.includes('el.dataset.prev'), 'vorherige Auswahl wird gemerkt');
  assert.ok(html.includes('id="saleFilterBox"') && html.includes('id="cashbackFilterBox"'));
  assert.ok(html.includes("document.getElementById('holdCrypto').addEventListener('change'"));
  assert.ok(html.includes("'riskProfile', 'holdCrypto', 'saleFilter', 'cashbackFilter'"), 'URL-Parameter fehlt');
  assert.ok(html.includes('.filter-select select:disabled{'), 'Disabled-Style fehlt');
});

test('Krypto-Filter in eigenem, einklappbarem Kasten mit Status-Pill', () => {
  const m = html.match(/<details class="crypto-box" id="cryptoFilterBox">[\s\S]*?<\/details>/);
  assert.ok(m, 'cryptoFilterBox details-Element fehlt');
  const box = m[0];
  assert.ok(!/^<details[^>]*\bopen\b/.test(box), 'Krypto-Box soll standardmäßig eingeklappt sein');
  assert.ok(box.includes('id="cryptoSummary"'), 'Live-Status-Pill fehlt');
  for (const id of ['saleFilter', 'cashbackFilter', 'noStaking']) {
    assert.ok(box.includes(`id="${id}"`), `${id} sollte in der Krypto-Box liegen`);
  }
  // Der uebergreifende Schalter sitzt in der Kopfzeile der Krypto-Box (ohne Aufklappen sichtbar)
  const summary = box.match(/<summary>[\s\S]*?<\/summary>/);
  assert.ok(summary, 'summary der Krypto-Box fehlt');
  assert.ok(summary[0].includes('id="holdCrypto"'), 'holdCrypto muss in der Kopfzeile (summary) stehen');
  assert.ok(summary[0].includes('event.stopPropagation()'), 'Klick auf den Schalter darf die Box nicht aufklappen');
  assert.ok(!/id="holdCrypto"[^>]*>/.test(box.replace(summary[0], '')), 'holdCrypto darf nicht doppelt in der Box liegen');
  assert.ok(html.includes('.crypto-master-head'), 'Style fuer den Schalter in der Kopfzeile fehlt');
  assert.ok(box.includes('DAC8-Meldung'), 'DAC8-Hinweis sollte in der Krypto-Box liegen');
  assert.ok(html.includes("document.getElementById('cryptoSummary')"), 'Status-Pill wird nicht aktualisiert');
  assert.ok(box.includes('id="noStakingBox"'), 'noStakingBox ID fehlt für Ausgrauen');
  assert.ok(html.includes('noStakingEl.disabled = !holdCrypto;'), 'noStaking muss bei Krypto aus deaktiviert werden');
  assert.ok(html.includes('noStakingEl.checked = true;'), 'noStaking muss bei Krypto aus gesetzt werden');
  assert.ok(html.includes("noStakingBox.classList.toggle('is-off', !holdCrypto)"), 'noStakingBox muss ausgegraut werden');
  assert.ok(html.includes('stakingEl.checked = stakingEl.dataset.prev === \'true\';'), 'vorheriger Staking-Status wird wiederhergestellt');
});

test('Zwei gleich gestaltete, eingeklappte Kästen: Krypto-Filter und zusammengefasste Sonstige/Erweiterte', () => {
  for (const id of ['cryptoFilterBox', 'otherFilterBox']) {
    const re = new RegExp(`<details class="crypto-box[^"]*" id="${id}">`);
    assert.ok(re.test(html), `${id} sollte als gleich gestalteter .crypto-box Kasten eingeklappt sein`);
  }
  assert.ok(!html.includes('id="advancedInputsBox"'), 'advancedInputsBox sollte in otherFilterBox zusammengefasst sein');
  const mc = html.match(/<details class="crypto-box" id="cryptoFilterBox">[\s\S]*?<\/details>/);
  assert.ok(mc, 'cryptoFilterBox fehlt');
  for (const id of ['slippage', 'riskProfile', 'tokenconv', 'tokentax']) {
    assert.ok(mc[0].includes(`id="${id}"`), `${id} sollte in cryptoFilterBox liegen`);
  }
  const m = html.match(/<details class="crypto-box" id="otherFilterBox">[\s\S]*?<\/details>/);
  assert.ok(m, 'otherFilterBox fehlt');
  for (const id of ['cashtax', 'noFees', 'highshare', 'fxrisk', 'fxspread']) {
    assert.ok(m[0].includes(`id="${id}"`), `${id} sollte in otherFilterBox liegen`);
  }
  assert.ok(html.includes("cryptoInputsBox.classList.toggle('is-off', !holdCrypto)"), 'cryptoInputsBox muss bei Krypto aus ausgegraut werden');
  assert.ok(html.indexOf('id="cryptoFilterBox"') < html.indexOf('id="otherFilterBox"'), 'Reihenfolge: Krypto zuerst, dann Sonstige/Erweiterte');
  assert.ok(html.includes("document.getElementById('otherSummary')"), 'otherSummary wird nicht aktualisiert');
});

test('„Krypto halten möglich" aus: Coin-Risiko-Dropdowns (außer AKTIEN) und Token-Lock-Zeile entfallen', () => {
  assert.ok(html.includes('function cryptoHoldAllowed()'));
  assert.ok(html.includes("const showCrypto = cryptoHoldAllowed();"));
  assert.ok(html.includes("const visibleCoinRisk = (r.coinRisk || []).filter(c => showCrypto || c.symbol === 'AKTIEN');"), 'Krypto-Coin-Risiko-Selects aus, AKTIEN bleibt');
  assert.ok(html.includes('const lockVisibleHtml = showCrypto && r.tokenLockEur > 0'), 'Token-Lock-Zeile nur mit Krypto');
  assert.ok(html.includes('const hasCoinRiskSelect = visibleCoinRisk.length > 0;'));
});

test('Risiko-Hinweis sitzt in der Coin-Risiko-Spalte statt als Vollbreiten-Balken', () => {
  // Der Kasten wird in den Select-Block des Coin-Risiko-Dropdowns eingesetzt
  assert.ok(html.includes("selects[last] = selects[last].replace(/<\\/div>$/, `${riskHintHtml}</div>`)"));
  assert.ok(html.includes("riskHintHtml && !hasCoinRiskSelect ? riskHintHtml : ''"), 'Fallback ohne Coin-Risiko-Spalte');
  // Der alte Vollbreiten-Balken (breakdown breakdown-risk) ist entfernt
  assert.ok(!html.includes('breakdown breakdown-risk'), 'alter Vollbreiten-Risikobalken darf nicht mehr existieren');

});

test('Ohne Staking: Grenze 1 Monat, COCA (30 Tage Cooldown) fällt mit hinein', () => {
  assert.ok(html.includes('const STAKING_MIN_MONTHS = 1'), 'Staking-Grenze 1 Monat');
  assert.ok(html.includes('r.lockMonths >= STAKING_MIN_MONTHS'), 'Filter nutzt die 1-Monats-Grenze');
  const coca = cards.find(c => c.name === 'COCA');
  assert.ok(coca, 'COCA fehlt');
  const cocaLocks = coca.variants.filter(v => v.lock || v.lockMonths != null);
  assert.ok(cocaLocks.length >= 4, 'COCA-Lock-Tarife fehlen');
  for (const v of cocaLocks) {
    const months = v.lockMonths != null ? v.lockMonths : (v.lock.lockMonths || 0);
    assert.ok(months >= 1, `COCA ${v.tier}: Lock-Monate ${months}`);
  }
  assert.equal(coca.variants.find(v => v.tier === 'Starter').lock, undefined, 'COCA Starter bleibt ohne Lock');
  // Pflichtbestände ohne Lockup bleiben draußen
  for (const name of ['Nexo', 'Wirex One', 'ether.fi']) {
    const c = cards.find(x => x.name === name);
    assert.ok(c, `${name} fehlt`);
    const months = (c.tiers || []).flatMap(t => [t.lockMonths || 0, (t.lock && t.lock.lockMonths) || 0])
      .concat((c.variants || []).map(v => v.lockMonths || 0));
    assert.ok(months.every(m => m < 1), `${name} sollte ohne Lockup bleiben`);
  }
  // 12-Monats-Locks bleiben erfasst
  const solid = cards.find(c => c.name === 'Solid');
  assert.ok(solid.tiers.some(t => (t.paths || []).some(p => p.lock && p.lock.lockMonths >= 1)));
});

test('Karten: Krypto- und Stablecoin-Verkauf getrennt markiert', () => {
  const byName = n => cards.find(c => c.name === n);
  // Stablecoin-Karten (auch wenn sie wie EUR aussehen): Solid (EURC), MiniPay, Bleap, Tangem
  for (const name of ['Solid', 'MiniPay', 'Bleap', 'Tria', 'OKX', 'Tangem Pay', 'Ethena Pay', 'ether.fi']) {
    const c = byName(name);
    assert.ok(c, `${name} fehlt`);
    assert.equal(c.sellsStablecoin, true, `${name} sollte sellsStablecoin sein`);
    assert.notEqual(c.sellsCrypto, true, `${name} sollte kein sellsCrypto sein`);
  }
  // Volatile Coins: Wirex One, Bitpanda, Invity; Trade Republic nur die Krypto-Variante
  for (const name of ['Wirex One', 'Bitpanda Card', 'Invity']) {
    const c = byName(name);
    assert.equal(c.sellsCrypto, true, `${name} sollte sellsCrypto sein`);
    assert.notEqual(c.sellsStablecoin, true, `${name} sollte kein sellsStablecoin sein`);
  }
  const trKrypto = byName('Trade Republic').variants.find(v => v.path === 'Saveback (Krypto)');
  assert.equal(trKrypto.sellsCrypto, true);
  assert.notEqual(trKrypto.sellsStablecoin, true);
  const trEuro = byName('Trade Republic').variants.find(v => v.path === 'Saveback (Euro)');
  assert.notEqual(trEuro.sellsCrypto, true);
  // Beleihung ohne Verkauf
  for (const name of ['Nexo']) {
    const c = byName(name);
    assert.notEqual(c.sellsCrypto, true);
    assert.notEqual(c.sellsStablecoin, true);
  }
});

test('ether.fi: Cashback nur ETHFI mit 7-Tage-Lock, kein Stablecoin-Cashback', () => {
  const c = cards.find(x => x.name === 'ether.fi');
  assert.ok(c, 'ether.fi fehlt');
  assert.equal(c.cashbackCurrency, 'ETHFI');
  assert.equal(c.cashbackHoldingDays, 7);
  assert.match(c.cashbackHoldingNote, /7 Tage Lock/);
  assert.equal(c.sellsStablecoin, true, 'Direct Pay gibt Stablecoins aus');
  assert.notEqual(c.sellsCrypto, true, 'Borrow Mode verkauft keine volatilen Coins');
});

test('Karten: neue DE-Karten (Kast, MetaMask, RedotPay) modelliert', () => {
  const byName = n => cards.find(c => c.name === n);
  const kast = byName('Kast');
  assert.ok(kast, 'Kast fehlt');
  assert.equal(kast.variants.length, 3);
  assert.deepEqual(Array.from(kast.variants, v => v.rate), [0.015, 0.02, 0.03]);
  assert.deepEqual(Array.from(kast.variants, v => v.cap), [30, 200, 1200]);
  assert.deepEqual(Array.from(kast.variants, v => v.annualFeeUsd), [0, 1000, 10000]);
  assert.deepEqual(Array.from(kast.variants, v => v.issuanceFeeUsd), [90, 0, 0]);
  assert.equal(kast.fxFee, 0.0175);
  assert.equal(kast.cashbackCurrency, 'USD (Karten-Gutschrift)');
  assert.equal(kast.canRespend, false);
  assert.equal(kast.selfCustody, false);
  assert.equal(kast.kyc, true);
  assert.equal(kast.proofOfAddressRequirement, 'conditional');
  assert.equal(kast.sourceOfFundsChecks, true);
  assert.equal(kast.lastVerified, '2026-12-20');

  const mm = byName('MetaMask Card');
  assert.ok(mm, 'MetaMask Card fehlt');
  assert.equal(mm.tiers[0].rate, 0.01);
  assert.equal(mm.cashbackCurrency, 'mUSD');
  assert.equal(mm.issuanceFeeUsd, 0);
  assert.equal(mm.fxFee, 0.01);
  assert.equal(mm.selfCustody, true);
  assert.equal(mm.kyc, true);
  assert.equal(mm.lastVerified, '2026-11-26');

  const rv = byName('RedotPay Virtual Card');
  assert.ok(rv, 'RedotPay Virtual Card fehlt');
  assert.equal(rv.tiers[0].rate, 0);
  assert.equal(rv.issuanceFeeUsd, 10);
  assert.equal(rv.fxFee, null);
  assert.ok(Math.abs(rv.bonusEur - 5 / 1.16) < 1e-9, 'RedotPay Virtual: 5 $ Startbonus einrechnen');
  assert.equal(rv.kyc, true);
  assert.equal(rv.proofOfAddressRequirement, 'required');
  assert.equal(rv.url, 'https://www.redotpay.com/');
  assert.notEqual(rv.isRef, true);
  assert.equal(rv.lastVerified, '2026-12-22');

  const rc = byName('RedotPay Card');
  assert.ok(rc, 'RedotPay Card fehlt');
  assert.equal(rc.issuanceFeeUsd, 100);
  assert.equal(rc.fxFee, 0.012);
  assert.equal(rc.fxOnEur, true);
  assert.ok(Math.abs(rc.bonusEur - 5 / 1.16) < 1e-9, 'RedotPay Card: 5 $ Startbonus einrechnen');
  assert.equal(rc.lastVerified, '2026-12-22');
});

test('Karten: Ausstellungsgebühren, Status und KYC-Felder der Bestandskarten', () => {
  const byName = n => cards.find(c => c.name === n);
  assert.equal(byName('Krak (Kraken)').issuanceFeeUsd, 0);
  assert.equal(byName('Coinbase').issuanceFeeUsd, 0);
  assert.equal(byName('ether.fi').issuanceFeeUsd, 0);
  assert.equal(byName('COCA').issuanceFeeUsd, 0);
  assert.equal(byName('Bitget Wallet Card').issuanceFeeUsd, 10);
  const cdc = byName('Crypto.com');
  const midnight = cdc.variants.find(v => v.tier === 'Midnight' && v.annualFeeEur === 0);
  assert.ok(midnight, 'Crypto.com Midnight fehlt');
  assert.equal(midnight.issuanceFeeEur, 4.99);
  for (const v of cdc.variants.filter(v => v.tier !== 'Midnight')) {
    assert.equal(v.issuanceFeeEur, 24.99, `${v.tier}: ${v.issuanceFeeEur}`);
  }
  assert.equal(cdc.sourceOfFundsChecks, true);
  assert.equal(cdc.proofOfAddressRequirement, 'required');
  assert.equal(byName('Ethena Pay').lifecycleStatus, 'unavailable');
  assert.equal(byName('Tangem Pay').lifecycleStatus, 'unavailable');
  assert.equal(byName('Krak (Kraken)').lifecycleStatus, 'active');
  // Struktur-Konvention für alle Karten: bekannte Werte haben gültige Typen.
  const statuses = new Set(['active', 'paused', 'closed', 'unavailable']);
  for (const c of cards) {
    if (c.lifecycleStatus != null) assert.ok(statuses.has(c.lifecycleStatus), `${c.name}: Status ${c.lifecycleStatus}`);
    if (c.issuanceFeeUsd != null) assert.ok(Number.isFinite(c.issuanceFeeUsd) && c.issuanceFeeUsd >= 0, `${c.name}: issuanceFeeUsd`);
    if (c.issuanceFeeEur != null) assert.ok(Number.isFinite(c.issuanceFeeEur) && c.issuanceFeeEur >= 0, `${c.name}: issuanceFeeEur`);
    if (c.kyc != null) assert.equal(typeof c.kyc, 'boolean', `${c.name}: kyc`);
    if (c.selfCustody != null) assert.equal(typeof c.selfCustody, 'boolean', `${c.name}: selfCustody`);
    if (c.sourceOfFundsChecks != null) assert.equal(typeof c.sourceOfFundsChecks, 'boolean', `${c.name}: sourceOfFundsChecks`);
    if (c.proofOfAddressRequirement != null) {
      assert.ok(['required', 'conditional', false].includes(c.proofOfAddressRequirement), `${c.name}: POA ${c.proofOfAddressRequirement}`);
    }
    if (c.lastVerified != null) assert.match(c.lastVerified, /^\d{4}-\d{2}-\d{2}$/, `${c.name}: lastVerified`);
  }
});

test('Solid: Core-Band 250 $ sowie datumsgesteuerte Bänder & Kaufgebühr ab 04.01.2027', () => {
  const solid = cards.find(c => c.name === 'Solid');
  assert.ok(solid, 'Solid fehlt');
  const before = Date.parse('2027-01-03T23:59:59');
  const after = Date.parse('2027-01-04T00:00:00');
  const plain = bands => Array.from(bands, b => ({ upto: b.upto, rate: b.rate }));
  // Vor 04.01.2027: Bänder 3/4/5% bis 250/2.000/4.000 $, darüber 1%, Kaufgebühr 0%
  assert.deepEqual(plain(activeBands(solid, 'Core', null, before)), [{ upto: 250, rate: 0.03 }, { upto: Infinity, rate: 0.01 }]);
  assert.deepEqual(plain(activeBands(solid, 'Prime', null, before)), [{ upto: 2000, rate: 0.04 }, { upto: Infinity, rate: 0.01 }]);
  assert.deepEqual(plain(activeBands(solid, 'Ultra', null, before)), [{ upto: 4000, rate: 0.05 }, { upto: Infinity, rate: 0.01 }]);
  assert.equal(activeSpendFeePct(solid, 'Core', null, before), 0);
  assert.equal(activeSpendFeePct(solid, 'Prime', null, before), 0);
  assert.equal(activeSpendFeePct(solid, 'Ultra', null, before), 0);
  // Ab 04.01.2027: Bänder 2/3/5% bis 250/1.250/3.000 $, darüber 0,5%, Kaufgebühr Core/Prime 0,5% (Ultra 0%)
  assert.deepEqual(plain(activeBands(solid, 'Core', null, after)), [{ upto: 250, rate: 0.02 }, { upto: Infinity, rate: 0.005 }]);
  assert.deepEqual(plain(activeBands(solid, 'Prime', null, after)), [{ upto: 1250, rate: 0.03 }, { upto: Infinity, rate: 0.005 }]);
  assert.deepEqual(plain(activeBands(solid, 'Ultra', null, after)), [{ upto: 3000, rate: 0.05 }, { upto: Infinity, rate: 0.005 }]);
  assert.equal(activeSpendFeePct(solid, 'Core', null, after), 0.005);
  assert.equal(activeSpendFeePct(solid, 'Prime', null, after), 0.005);
  assert.equal(activeSpendFeePct(solid, 'Ultra', null, after), 0);
});

test('Solid E2E calcCard: Core, Prime, Ultra vor vs. ab 04.01.2027', () => {
  const solid = cards.find(c => c.name === 'Solid');
  assert.ok(solid, 'Solid fehlt');
  const before = Date.parse('2027-01-03T23:59:59');
  const after = Date.parse('2027-01-04T00:00:00');
  const monthlySpending = 2000;
  const annualSpend = monthlySpending * 12;
  const eurPayout = solid.payouts[0]; // 90% EUR (soEURC)
  const run = (tierName, nowMs, opts = {}) => {
    const t = solid.tiers.find(x => x.name === tierName);
    const variant = t.paths ? { ...t.paths.find(p => /Abo/.test(p.path)), tier: t.name } : t;
    return calcCard({
      card: solid,
      portfolio: 0,
      monthlySpending: opts.monthlySpending != null ? opts.monthlySpending : monthlySpending,
      salaryChecked: false,
      variant,
      foreignPct: 0,
      highSharePct: 0,
      salary: 0,
      fundingOpt: solid.fundingOptions[1], // Krypto (Fuse) 0%
      aiSharePct: 0,
      fxRiskPct: 0,
      cashbackTaxPct: 0,
      includeBonus: false,
      slippagePct: 0,
      payoutOpt: eurPayout,
      reSpend: !!opts.reSpend,
      tokenConvPct: 0,
      tokenTaxPct: 0,
      nowMs,
    });
  };
  const approx = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-4, `${msg}: ${a} != ${b}`);

  // Core
  const coreB = run('Core', before);
  const coreA = run('Core', after);
  assert.equal(coreB.spendFeePct, 0);
  assert.equal(coreB.spendFeeYearEur, 0);
  assert.equal(coreB.monthlyRateEq.spendFeeEur, 0);
  assert.deepEqual(Array.from(coreB.upcomingChanges, u => u.from), ['2027-01-04']);
  assert.equal(coreA.spendFeePct, 0.005);
  approx(coreA.spendFeeYearEur, annualSpend * 0.005, 'coreA spendFeeYearEur');
  approx(coreA.monthlyRateEq.spendFeeEur, monthlySpending * 0.005, 'coreA monthly spendFeeEur');
  assert.equal(coreA.upcomingChanges.length, 0);
  approx(coreB.cashbackBruttoEur, ((250 * 0.03 + (2000 * 1.16 - 250) * 0.01) / 1.16) * 12 * 0.9, 'coreB cashback');
  approx(coreA.cashbackBruttoEur, ((250 * 0.02 + (2000 * 1.16 - 250) * 0.005) / 1.16) * 12 * 0.9, 'coreA cashback');
  approx(coreB.monthlyRateEq.realPct, 3 * 0.9, 'coreB realPct');
  approx(coreA.monthlyRateEq.realPct, 2 * 0.9 - 0.5, 'coreA realPct');

  // Prime
  const primeB = run('Prime', before);
  const primeA = run('Prime', after);
  assert.equal(primeB.spendFeePct, 0);
  assert.equal(primeB.spendFeeYearEur, 0);
  assert.equal(primeB.monthlyRateEq.spendFeeEur, 0);
  assert.deepEqual(Array.from(primeB.upcomingChanges, u => u.from), ['2027-01-04']);
  assert.equal(primeA.spendFeePct, 0.005);
  approx(primeA.spendFeeYearEur, annualSpend * 0.005, 'primeA spendFeeYearEur');
  approx(primeA.monthlyRateEq.spendFeeEur, monthlySpending * 0.005, 'primeA monthly spendFeeEur');
  assert.equal(primeA.upcomingChanges.length, 0);
  approx(primeB.cashbackBruttoEur, ((2000 * 0.04 + (2000 * 1.16 - 2000) * 0.01) / 1.16) * 12 * 0.9, 'primeB cashback');
  approx(primeA.cashbackBruttoEur, ((1250 * 0.03 + (2000 * 1.16 - 1250) * 0.005) / 1.16) * 12 * 0.9, 'primeA cashback');
  approx(primeB.monthlyRateEq.realPct, 4 * 0.9, 'primeB realPct');
  approx(primeA.monthlyRateEq.realPct, 3 * 0.9 - 0.5, 'primeA realPct');

  // Ultra (Kaufgebühr bleibt 0%)
  const ultraB = run('Ultra', before);
  const ultraA = run('Ultra', after);
  assert.equal(ultraB.spendFeePct, 0);
  assert.equal(ultraB.spendFeeYearEur, 0);
  assert.equal(ultraB.monthlyRateEq.spendFeeEur, 0);
  assert.deepEqual(Array.from(ultraB.upcomingChanges, u => u.from), ['2027-01-04']);
  assert.equal(ultraA.spendFeePct, 0);
  assert.equal(ultraA.spendFeeYearEur, 0);
  assert.equal(ultraA.monthlyRateEq.spendFeeEur, 0);
  assert.equal(ultraA.upcomingChanges.length, 0);
  approx(ultraB.cashbackBruttoEur, 2000 * 0.05 * 12 * 0.9, 'ultraB cashback');
  approx(ultraA.cashbackBruttoEur, 2000 * 0.05 * 12 * 0.9, 'ultraA cashback');
  approx(ultraB.monthlyRateEq.realPct, 5 * 0.9, 'ultraB realPct');
  approx(ultraA.monthlyRateEq.realPct, 5 * 0.9, 'ultraA realPct');

  // Ultra bei 4.000 €/Monat (= 4.640 $): Bandkürzung 4.000 -> 3.000 $ & Überschussrate 1% -> 0,5%
  const ultra4kB = run('Ultra', before, { monthlySpending: 4000 });
  const ultra4kA = run('Ultra', after, { monthlySpending: 4000 });
  approx(ultra4kB.cashbackBruttoEur, ((4000 * 0.05 + (4000 * 1.16 - 4000) * 0.01) / 1.16) * 12 * 0.9, 'ultra4kB cashback');
  approx(ultra4kA.cashbackBruttoEur, ((3000 * 0.05 + (4000 * 1.16 - 3000) * 0.005) / 1.16) * 12 * 0.9, 'ultra4kA cashback');
  assert.equal(ultra4kA.spendFeePct, 0);
  assert.equal(ultra4kA.spendFeeYearEur, 0);

  // Core mit Re-Spending ab 04.01.2027: Kaufgebühr auf volles spendBaseEur inkl. Re-Spend-Umsatz
  const coreReSpend = run('Core', after, { reSpend: true });
  assert.ok(coreReSpend.spendBaseEur > annualSpend, 'Re-Spend sollte spendBaseEur erhöhen');
  approx(coreReSpend.spendFeeYearEur, coreReSpend.spendBaseEur * 0.005, 'coreReSpend spendFeeYearEur');
});

test('activeSpendFeePct: unsortierte bandChanges, Top-Level spendFeePerTier und bandKey->tierName Fallback', () => {
  const mock = {
    spendFeePct: 0.01,
    spendFeePerTier: { Luxe: 0.002, 'Luxe (199 $/J)': 0.003 },
    bandChanges: [
      { from: '2027-06-01', spendFeePerTier: { Luxe: 0.007 } },
      { from: '2027-02-01', spendFeePct: 0.005, spendFeePerTier: { 'Luxe (199 $/J)': 0.004 } },
    ],
  };
  const vBand = { bandKey: 'Luxe (199 $/J)' };
  const vFallback = { bandKey: 'Luxe (Einlage)' }; // kein Eintrag in spendFeePerTier -> Fallback auf tierName 'Luxe'
  // Vor allen Wechseln: Top-Level
  assert.equal(activeSpendFeePct(mock, 'Luxe', vBand, Date.parse('2027-01-01T00:00:00')), 0.003);
  assert.equal(activeSpendFeePct(mock, 'Luxe', vFallback, Date.parse('2027-01-01T00:00:00')), 0.002);
  assert.equal(activeSpendFeePct(mock, 'Core', null, Date.parse('2027-01-01T00:00:00')), 0.01);
  // Ab 01.02.2027 (unsortierter zweiter Eintrag im Array)
  assert.equal(activeSpendFeePct(mock, 'Luxe', vBand, Date.parse('2027-03-01T00:00:00')), 0.004);
  assert.equal(activeSpendFeePct(mock, 'Luxe', vFallback, Date.parse('2027-03-01T00:00:00')), 0.005);
  // Ab 01.06.2027: chronologisch letzter Eintrag greift trotz umgekehrter Array-Reihenfolge
  assert.equal(activeSpendFeePct(mock, 'Luxe', vBand, Date.parse('2027-07-01T00:00:00')), 0.007);
  assert.equal(activeSpendFeePct(mock, 'Luxe', vFallback, Date.parse('2027-07-01T00:00:00')), 0.007);
});

test('upcomingBandChanges: nur zukünftige Wechsel, chronologisch, Hinweis je Datum', () => {
  const efi = cards.find(c => c.name === 'ether.fi');
  const before = Date.parse('2026-12-24T00:00:00');
  const up = upcomingBandChanges(efi, before);
  assert.deepEqual(Array.from(up, u => u.from), ['2027-01-08', '2027-02-08']);
  assert.match(up[0].note, /Luxe/);
  assert.match(up[1].note, /Core/);
  // nach dem ersten Datum bleibt nur der zweite Wechsel übrig
  const mid = upcomingBandChanges(efi, Date.parse('2027-01-08T00:00:00'));
  assert.deepEqual(Array.from(mid, u => u.from), ['2027-02-08']);
  // nach allen Wechseln: leer; Karten ohne bandChanges: leer
  assert.equal(upcomingBandChanges(efi, Date.parse('2027-03-01T00:00:00')).length, 0);
  assert.equal(upcomingBandChanges(cards.find(c => c.name === 'SumUp'), before).length, 0);
  assert.deepEqual(Array.from(upcomingBandChanges({ bandChanges: [{ from: '2027-05-01', tiers: {} }, { from: '2027-05-01', note: 'doppelt', tiers: {} }] }, before), u => u.from), ['2027-05-01']);
});

test('ether.fi: EUR-Bänder ab 08.01.2027 (Luxe/Pinnacle) und Core 2 % ab 08.02.2027', () => {
  const efi = cards.find(c => c.name === 'ether.fi');
  assert.ok(efi, 'ether.fi fehlt');
  const before = Date.parse('2027-01-07T23:59:59');
  const jan = Date.parse('2027-01-08T00:00:00');
  const feb = Date.parse('2027-02-08T00:00:00');
  // heute (vor 08.01.2027): Pinnacle 16.000/26.000, Luxe 3.000
  assert.deepEqual(Array.from(activeBands(efi, 'Pinnacle (Einlage)', null, before), b => b.upto), [16000, 26000, Infinity]);
  assert.equal(activeBands(efi, 'Luxe (Einlage)', null, before)[0].upto, 3000);
  // ab 08.01.2027
  assert.deepEqual(Array.from(activeBands(efi, 'Pinnacle (Einlage)', null, jan), b => b.upto), [12000, 20000, Infinity]);
  assert.deepEqual(Array.from(activeBands(efi, 'Pinnacle (999 $/J)', null, jan), b => b.upto), [12000, 20000, Infinity]);
  assert.deepEqual(Array.from(activeBands(efi, 'Luxe (199 $/J)', null, jan), b => b.upto), [2500, 6000, Infinity]);
  assert.deepEqual(Array.from(activeBands(efi, 'Luxe (Einlage)', null, jan), b => b.upto), [2500, 6000, Infinity]);
  // Core: Schwellen bleiben, Rate im ersten Band ab 08.02.2027 auf 2 %
  assert.equal(activeBands(efi, 'Core', null, jan)[0].rate, 0.03);
  assert.equal(activeBands(efi, 'Core', null, feb)[0].rate, 0.02);
  assert.equal(activeBands(efi, 'Core', null, feb)[0].upto, 800);
  // VIP unverändert
  assert.deepEqual(
    Array.from(activeBands(efi, 'VIP', null, feb)),
    Array.from(activeBands(efi, 'VIP', null, before)),
  );
});

test('Solid: EUR-Auszahlung ohne Währungsrisiko USD, USD-Option markiert', () => {
  const solid = cards.find(c => c.name === 'Solid');
  assert.ok(solid);
  assert.equal(solid.usdDenominated, undefined);
  assert.equal(solid.payouts[0].usd, false);
  assert.equal(solid.payouts.find(p => /USD/.test(p.label)).usd, true);
  assert.equal(isUsdPayoutCurrency(solid.payouts[0].currency), false);
});

test('Payout-Optionen: gemischte USD/EUR-Labels haben explizites usd-Flag', () => {
  for (const c of cards) {
    for (const p of c.payouts || []) {
      const s = `${p.label} ${p.currency}`;
      if (/USD/.test(s) && /EUR/.test(s)) {
        assert.equal(typeof p.usd, 'boolean', `${c.name}: ${p.label} braucht usd-Flag`);
      }
    }
  }
  assert.ok(!cards.some(c => c.name === 'Advanzia Mastercard Gold'), 'Advanzia ohne Cashback muss entfernt sein');
});

test('Karten ohne Cashback (Advanzia, TF Bank) sind entfernt', () => {
  assert.ok(!cards.some(c => /Advanzia|TF Bank/.test(c.name)));
});

test('Oobit: Haltefrist-Hinweis je Payout (OOB nicht verkaufbar, XAUT schon)', () => {
  const oobit = cards.find(c => c.name === 'Oobit');
  assert.ok(oobit, 'Oobit fehlt');
  const oob = oobit.payouts.find(p => /OOB/.test(p.currency));
  const xaut = oobit.payouts.find(p => /XAUT/.test(p.currency));
  assert.match(oob.cashbackHoldingNote, /nicht in Fiat umtauschbar/);
  assert.match(xaut.cashbackHoldingNote, /verkaufbar/);
  assert.equal(oobit.cashbackHoldingNote, undefined, 'Hinweis darf nicht mehr kartenweit gelten');
  // 1–3 Tage pending bis zur Gutschrift + bis zur nächsten Zahlung (1 Tag) = 4 Tage
  assert.equal(oobit.cashbackHoldingDays, 4);
  assert.equal(oob.cashbackHoldingDays, 4);
  assert.equal(xaut.cashbackHoldingDays, 4);
  assert.match(oob.cashbackHoldingNote, /1–3 Tage pending/);
  assert.match(xaut.cashbackHoldingNote, /1–3 Tage pending/);
});

test('Oobit: OOB-Cashback bekommt Risiko-Abschlag (Tokenrisk, Fallback 50 % p.a. über Haltefrist)', () => {
  assert.equal(cashbackTokenFromCurrency('OOB'), 'OOB');
  assert.equal(cashbackTokenFromCurrency('XAUT'), 'XAUT');
  assert.equal(cashbackTokenFromCurrency('USDT'), null);
  // 4 Tage Haltefrist: 50 % p. a. × √(4/365) × 0,5 = 5,2 % → gerundet 5 %
  assert.equal(tokenRiskDefaultPct('OOB', 4), 5);
});

test('Reale Rate / Monat: Cap wird nicht in realPct eingerechnet, sondern separat ausgewiesen (echtes calcCard)', () => {
  // UI-Verdrahtung: Cap sitzt in der Titelzeile, nicht mehr als Verlust-Chip in der Rate-Zeile
  assert.doesNotMatch(html, /capBandLossEur > 0\.5/);
  assert.match(html, /const capTitleHtml = capTitleTxt \? `<span class="tier-name">· \$\{capTitleTxt\}<\/span>` : '';/);
  const etoro = cards.find(c => c.name === 'eToro Visa');
  const plat = etoro.variants.find(v => v.tier === 'Platinum');
  const res = calcCard({
    card: etoro,
    portfolio: 50000,
    monthlySpending: 4000,
    salaryChecked: false,
    variant: plat,
    foreignPct: 0,
    highSharePct: 0,
    salary: 0,
    fundingOpt: etoro.fundingOptions[0],
    aiSharePct: 0,
    fxRiskPct: 0,
    cashbackTaxPct: 26.375,
    includeBonus: false,
    slippagePct: 0,
    payoutOpt: null,
    reSpend: false,
  });
  const m = res.monthlyRateEq;
  assert.ok(m, 'monthlyRateEq ist null');
  // 3,00 % × (1 − 0,26375) = 2,20875 % (nicht durch das 25-$-Cap gedrückt)
  assert.ok(Math.abs(m.realPct - 2.20875) < 0.01, `realPct sollte ~2,21 % sein, ist ${m.realPct}`);
  assert.ok(Math.abs((m.cashbackTaxEur / m.spendEur) * 100 - 0.79125) < 0.01, `Steuer sollte ~0,79 % sein, ist ${(m.cashbackTaxEur / m.spendEur) * 100}`);
  // Cap-Verlust wird separat geführt (120 € ungedeckelt − 25/1,16 € gecappt)
  assert.ok(Math.abs(m.capBandLossEur - (120 - 25 / 1.16)) < 0.01, `capBandLossEur unerwartet: ${m.capBandLossEur}`);
  assert.equal(m.capBandLabel, 'Cap');
});

// === Neue Regressionstests (Logikfehler & Normalisierung) ===

test('Unbekannte Coins (COCA, OOB) skalieren mit dem Risikoprofil', () => {
  const prev = ctx.__TEST_PROFILE;
  try {
    ctx.__TEST_PROFILE = 'none';
    assert.equal(tokenRiskDefaultPct('COCA', 30), 0);
    assert.equal(tokenRiskDefaultPct('OOB', 4), 0);
    ctx.__TEST_PROFILE = 'balanced';
    assert.equal(tokenRiskDefaultPct('COCA', 30), 14);
    assert.equal(tokenRiskDefaultPct('OOB', 4), 5);
    ctx.__TEST_PROFILE = 'stress';
    assert.equal(tokenRiskDefaultPct('COCA', 30), 29);
    assert.equal(tokenRiskDefaultPct('OOB', 4), 10);
  } finally {
    ctx.__TEST_PROFILE = prev;
  }
});

test('Re-Spending: FX/Kaufgebühr auf volles Re-Spend-Volumen, keine Einzahlungsgebühr darauf', () => {
  const mockCard = {
    name: 'TestRespend',
    cardType: 'Debit',
    url: 'https://example.com',
    tiers: [{ name: 'Std', minBalanceEur: 0, rate: 0.02 }],
    cashbackCurrency: 'EUR',
    fxFee: 0.03,
    fxOnEur: true,
    spendFeePct: 0.01,
    interestAPY: 0,
  };
  const fundingOpt = { label: 'SEPA', pct: 0.02 };
  const baseCfg = {
    card: mockCard, portfolio: 0, monthlySpending: 1000, salaryChecked: false,
    variant: null, foreignPct: 0, highSharePct: 0, salary: 0, fundingOpt,
    aiSharePct: 0, fxRiskPct: 0, cashbackTaxPct: 0, includeBonus: false,
    slippagePct: 0, payoutOpt: null,
  };
  const off = calcCard({ ...baseCfg, reSpend: false });
  const on = calcCard({ ...baseCfg, reSpend: true });
  // Ohne Re-Spending: 2 % Cashback (240 €), aber 3 % FX + 1 % Kaufgebühr + 2 % Einzahlung = 6 % (720 €)
  // Mit Re-Spending: das wieder ausgegebene Cashback (~244,90 €) zahlt 4 % FX+Kaufgebühr (~9,80 €), NICHT nur 4 % auf ~4,90 € Delta!
  // Einzahlungskosten bleiben exakt 240 € (keine erneute SEPA-Einzahlung nötig).
  assert.ok(Math.abs(off.fundingCostEur - 240) < 1e-6);
  assert.ok(Math.abs(on.fundingCostEur - 240) < 1e-6, `fundingCostEur sollte nicht steigen: ${on.fundingCostEur}`);
  assert.ok(Math.abs(on.spendBaseEur - (12000 + on.cashbackBruttoEur)) < 1e-4);
  assert.ok(on.fxOnlyYearEur > off.fxOnlyYearEur + 7, `FX auf Re-Spend zu klein: ${on.fxOnlyYearEur - off.fxOnlyYearEur}`);
  // Karte mit Kosten (4 %) > Cashback (2 %) darf durch Re-Spending NICHT besser werden
  assert.ok(on.netY1 < off.netY1, `Re-Spending bei negativer Marge muss schlechter sein: ${on.netY1} vs ${off.netY1}`);
});

test('resolveLock & resolveFundingFee & resolveAnnualFeeEur & resolveIssuanceFee', () => {
  const prices = { FUSE: { usd: 0.0058 }, WPAY: { usd: 1.16 } };
  // amount
  const lAmt = resolveLock({ lock: { symbol: 'FUSE', amount: 1000000, yieldPct: 0.1, yieldEstimated: true, lockMonths: 12 } }, 50000, prices, 1.16);
  assert.ok(Math.abs(lAmt.eur - 5000) < 1e-9);
  assert.equal(lAmt.yieldEstimated, true);
  assert.equal(lAmt.lockMonths, 12);
  // eurValue
  const lEur = resolveLock({ lock: { symbol: 'CRO', eurValue: 4500, lockMonths: 12 } }, 10000, { CRO: { usd: 0.058 } }, 1.16);
  assert.equal(lEur.eur, 4500);
  assert.equal(lEur.isFixedEur, true);
  assert.equal(lEur.amount, 90000);
  // portfolioPct
  const lPct = resolveLock({ lock: { symbol: 'WPAY', portfolioPct: 0.03, lockMonths: 0 } }, 10000, prices, 1.16);
  assert.equal(lPct.eur, 300);
  assert.equal(lPct.amount, 300);
  // pctByTier & fixedEurByTier (spread wegen VM-Realm-Prototyp)
  const fOpt = { pctByTier: { Core: 0.005, Prime: 0.0025, Ultra: 0 }, fixedEurByTier: { Core: 0.5, Ultra: 0 } };
  assert.deepEqual({ ...resolveFundingFee(fOpt, 'Core') }, { pct: 0.005, fixedEur: 0.5 });
  assert.deepEqual({ ...resolveFundingFee(fOpt, 'Ultra') }, { pct: 0, fixedEur: 0 });
  // annualFeeEur vor annualFeeUsd vor legacy annualFee
  assert.equal(resolveAnnualFeeEur({ annualFee: 116 }, null, { annualFeeEur: 29 }, 1.16), 29);
  assert.equal(resolveAnnualFeeEur({ annualFee: 116 }, null, { annualFeeUsd: 116 }, 1.16), 100);
  // issuanceFeeEur & issuanceFeeUsd
  const iEur = resolveIssuanceFee({}, {}, { issuanceFeeEur: 24.99 }, 1.16);
  assert.equal(iEur.recorded, true);
  assert.equal(iEur.eur, 24.99);
  const iUsd = resolveIssuanceFee({ issuanceFeeUsd: 116 }, {}, {}, 1.16);
  assert.equal(iUsd.recorded, true);
  assert.equal(iUsd.eur, 100);
});

test('Kast Jahres-Cap (1.000 $ / 10.000 $) und Instabank Jahres-Cap (300 €) greifen', () => {
  const kast = cards.find(c => c.name === 'Kast');
  const prem = kast.variants.find(v => v.tier === 'Premium');
  const priv = kast.variants.find(v => v.tier === 'Private');
  const baseCfg = {
    card: kast, portfolio: 0, monthlySpending: 30000, salaryChecked: false,
    foreignPct: 0, highSharePct: 0, salary: 0, fundingOpt: kast.fundingOptions[0],
    aiSharePct: 0, fxRiskPct: 0, cashbackTaxPct: 0, includeBonus: false,
    slippagePct: 0, payoutOpt: null, reSpend: false,
  };
  const rPrem = calcCard({ ...baseCfg, variant: prem });
  const rPriv = calcCard({ ...baseCfg, variant: priv });
  assert.ok(Math.abs(rPrem.cashbackBruttoEur - 1000 / 1.16) < 0.05, `Kast Premium Cap verletzt: ${rPrem.cashbackBruttoEur}`);
  assert.ok(Math.abs(rPriv.cashbackBruttoEur - 10000 / 1.16) < 0.05, `Kast Private Cap verletzt: ${rPriv.cashbackBruttoEur}`);
  // Instabank monthlyCapEur
  const insta = cards.find(c => c.name === 'Instabank');
  assert.equal(insta.monthlyCapEur, 50);
  assert.equal(insta.annualCapEur, 300);
});

test('usdMinBalanceEur nutzt tier.minBalanceEur (nicht totes tier.minBalance)', () => {
  const wirex = cards.find(c => c.name === 'Wirex One');
  const res = calcCard({
    card: wirex, portfolio: 5000, monthlySpending: 0, salaryChecked: false,
    variant: null, foreignPct: 0, highSharePct: 0, salary: 0,
    fundingOpt: wirex.fundingOptions[0], aiSharePct: 0, fxRiskPct: 3,
    cashbackTaxPct: 0, includeBonus: false, slippagePct: 0, payoutOpt: null, reSpend: false,
  });
  // Elite tier minBalanceEur = 2500 / 1.16 ≈ 2155,17 €
  assert.ok(Math.abs(res.usdMinBalanceEur - 2500 / 1.16) < 0.01, `usdMinBalanceEur=${res.usdMinBalanceEur}`);
});

test('optimizeCardCombination: teilt gemeinsames Kapitalbudget (maxCapitalEur)', () => {
  // Zwei Karten mit je 15.000 € Kapitalbindung und eine ohne Kapitalbindung.
  const a = [0, 10, 20, 30, 40];
  const b = [0, 10, 20, 30, 40];
  const c = [0, 4, 8, 12, 16];
  const groups = [
    { id: 'A', variants: [{ id: 'A1', values: a, capitalEur: 15000 }] },
    { id: 'B', variants: [{ id: 'B1', values: b, capitalEur: 15000 }] },
    { id: 'C', variants: [{ id: 'C1', values: c, capitalEur: 0 }] },
  ];
  // Budget 15.000 €: A + B zusammen (30.000 €) ist unzulässig!
  const constrained = optimizeCardCombination(groups, 4, 2, 15000);
  assert.ok(constrained.totalCapitalEur <= 15000);
  assert.equal(constrained.total, 40);
  assert.equal(constrained.parts.length, 1);
  // Budget 30.000 €: auch hier nicht nötig weil keine Caps, also testen wir mit Caps:
  const aCap = [0, 10, 20, 20, 20];
  const bCap = [0, 10, 20, 20, 20];
  const cappedGroups = [
    { id: 'A', variants: [{ id: 'A1', values: aCap, capitalEur: 15000 }] },
    { id: 'B', variants: [{ id: 'B1', values: bCap, capitalEur: 15000 }] },
    { id: 'C', variants: [{ id: 'C1', values: c, capitalEur: 0 }] },
  ];
  const res15 = optimizeCardCombination(cappedGroups, 4, 2, 15000);
  assert.equal(res15.totalCapitalEur, 15000);
  assert.equal(res15.total, 28); // A(2)=20 + C(2)=8
  const res30 = optimizeCardCombination(cappedGroups, 4, 2, 30000);
  assert.equal(res30.totalCapitalEur, 30000);
  assert.equal(res30.total, 40); // A(2)=20 + B(2)=20
  // Unbeschränkt (Infinity): totalCapitalEur und parts[].capitalEur müssen trotzdem stimmen
  const unl = optimizeCardCombination(cappedGroups, 4, 2);
  assert.equal(unl.total, 40);
  assert.equal(unl.totalCapitalEur, 30000);
  assert.ok(unl.parts.every(p => p.capitalEur === 15000));
  // maxCards = 1 erzwungen (Stage 2 wenn K2 === 1 nicht auslöst, aber Korrektheit)
  const k1 = optimizeCardCombination(cappedGroups, 4, 1, 15000);
  assert.equal(k1.parts.length, 1);
  assert.equal(k1.total, 20);
  assert.equal(k1.totalCapitalEur, 15000);
  // XAUT bei 4 Tagen Haltefrist (Oobit) = 2 % Default (29,9 % × √(4/365) × 0,5 ≈ 1,56 % → 2 %)
  assert.equal(tokenRiskDefaultPct('XAUT', 4), 2);
});

test('Smoke-Test: alle Karten × Tarife/Varianten/Pfade × Portfolios × Risikoprofile ohne NaN', () => {
  const prevProfile = ctx.__TEST_PROFILE;
  let checked = 0;
  try {
    for (const profile of ['none', 'balanced', 'stress']) {
      ctx.__TEST_PROFILE = profile;
      for (const portfolio of [0, 5000, 15000, 100000]) {
        for (const card of cards) {
          const variantList = card.variants
            ? card.variants
            : card.tiers.flatMap(t => (t.paths && t.paths.length)
              ? t.paths.map(p => ({ ...p, tier: t.name, path: p.path }))
              : [t]);
          for (const v of variantList) {
            const res = calcCard({
              card, portfolio, monthlySpending: 1500, salaryChecked: true,
              variant: v, foreignPct: 10, highSharePct: 20, salary: 3500,
              fundingOpt: card.fundingOptions && card.fundingOptions[0],
              aiSharePct: 5, amazonSharePct: 5, grocerySharePct: 20,
              fxRiskPct: 3, fxMarketSpreadPct: 0.2, cashbackTaxPct: 26.375,
              includeBonus: true, slippagePct: 0.2,
              payoutOpt: card.payouts && card.payouts[0],
              reSpend: true, tokenConvPct: 1, tokenTaxPct: 0,
            });
            for (const key of ['netY1', 'netRecurringEur', 'net3YearsEur', 'net5YearsEur', 'feesEur', 'cashbackBruttoEur']) {
              assert.ok(Number.isFinite(res[key]), `${card.name}/${v.tier || v.name}/${profile}/${portfolio}: ${key}=${res[key]}`);
            }
            checked++;
          }
        }
      }
    }
  } finally {
    ctx.__TEST_PROFILE = prevProfile;
  }
  assert.ok(checked > 500, `zu wenig Kombinationen geprüft: ${checked}`);
});

test('data/cards.js: keine Altlasten (tokenLockPct/tokenName/wpayPct/nexoPct/lockEurValue)', () => {
  assert.ok(!/\b(tokenLockPct|tokenName|wpayPct|nexoPct|lockEurValue|lockYieldPct)\s*:/.test(cardsSrc));
  assert.ok(cardsSrc.includes('yieldEstimated: true'), 'Solid FUSE yieldEstimated fehlt');
  assert.ok(cardsSrc.includes('pctByTier: { Core: 0.005'), 'Solid pctByTier Objekt fehlt');
  assert.ok(cardsSrc.includes('pctByTier: { Standard: 0.001, Premium: 0.001, Platinum: 0 }'), 'Plasma One pctByTier fehlt');
});

test('Haltedauer Token-Cashback: Pending- und Claim-Fristen gesetzt, kein Lock daraus', () => {
  const byName = Object.fromEntries(cards.map(c => [c.name, c]));
  const erwartet = {
    'Solid': 14,        // 14 Tage Pending, dann Claim rewards
    'COCA': 14,         // 14 Tage Pending (Refund-/Anti-Fraud-Check)
    'ether.fi': 7,      // 7 Tage Lock nach Clearing, dann claimbar
    'Plasma One': 7,    // wöchentliche Auszahlung
    'Pulsar Money': 7,  // wöchentliche Gutschrift
    'MiniPay': 45,      // Cashback nach 30-60 Tagen
    'Tria': 14,         // Batch-Distributionen, kein fester Termin
    'Oobit': 4,         // 1-3 Tage pending + Zahltag
  };
  for (const [name, days] of Object.entries(erwartet)) {
    assert.equal(byName[name].cashbackHoldingDays, days, `${name}: Haltedauer`);
    const note = byName[name].cashbackHoldingNote || (byName[name].payouts || []).map(p => p.cashbackHoldingNote).find(Boolean);
    assert.ok(note, `${name}: Hinweistext zur Haltedauer fehlt`);
  }
  // Haltedauer des Cashbacks ist kein Token-Lock: der FUSE-Lock fuer Prime/Ultra bleibt 12 Monate
  const solid = byName['Solid'];
  const fuseLock = solid.tiers.flatMap(t => t.paths || []).find(p => p.lock && p.lock.symbol === 'FUSE');
  assert.ok(fuseLock, 'Solid FUSE-Lock-Pfad fehlt');
  assert.equal(fuseLock.lock.lockMonths, 12);
  assert.ok(solid.cashbackHoldingDays < 365, 'Cashback-Haltedauer darf den Lock nicht ersetzen');
});

test('changeBadgesHtml: leer/null -> ""', () => {
  assert.equal(changeBadgesHtml([]), '');
  assert.equal(changeBadgesHtml(null), '');
  assert.equal(changeBadgesHtml(undefined), '');
});

test('changeBadgesHtml: Custom-Tooltip mit ARIA, deutschem Datum, escaptem Text und ohne title', () => {
  const out = changeBadgesHtml([{ from: '2027-01-21', note: 'Fee <1% & "neu"' }], 'tip-ch-7');
  assert.ok(out.includes('class="net-tip change-tip"'));
  assert.ok(out.includes('tabindex="0"'));
  assert.ok(out.includes('aria-label="ab 21.01.2027"'));
  assert.ok(out.includes('aria-describedby="tip-ch-7-0"'));
  assert.ok(out.includes('id="tip-ch-7-0" class="net-derive" role="tooltip"'));
  assert.ok(out.includes('<span class="change-badge">ab 21.01.2027</span>'));
  assert.ok(out.includes('<span class="d-title">Änderung ab 21.01.2027</span>'));
  assert.ok(out.includes('<span class="d-body">Fee &lt;1% &amp; &quot;neu&quot;</span>'));
  assert.ok(!/\btitle=/.test(out), 'kein natives title-Attribut erlaubt');
});

test('changeBadgesHtml: fehlende note nutzt Fallback-Text', () => {
  const out = changeBadgesHtml([{ from: '2027-02-01' }], 'tip-ch-1');
  assert.ok(out.includes('<span class="d-body">Anstehende Konditionsänderung laut Anbieter</span>'));
});

test('changeBadgesHtml: mehrere Einträge erzeugen eindeutige IDs', () => {
  const out = changeBadgesHtml([
    { from: '2027-01-15', note: 'Änderung A' },
    { from: '2027-03-01', note: 'Änderung B' },
  ], 'tip-ch-42');
  const ids = [...out.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const described = [...out.matchAll(/\baria-describedby="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids, ['tip-ch-42-0', 'tip-ch-42-1']);
  assert.deepEqual(described, ['tip-ch-42-0', 'tip-ch-42-1']);
});

test('index.html: change-badge Tooltip ist verdrahtet (kein natives title, clamp + Escape)', () => {
  assert.ok(html.includes('changeBadgesHtml(r.upcomingChanges,'));
  assert.ok(!html.includes('<span class="change-badge" title='));
  assert.ok(html.includes('function clampTooltipPosition(tip)'));
  assert.ok(html.includes('tip-dismissed'));
  assert.ok(html.includes("e.key === 'Escape'"));
  assert.ok(html.includes('.net-tip.is-open .net-derive'));
});

test('Bitunix Visa Card: USDT-Debit, VIP-Tiers, 1,5% EUR-FX, kein Curve, 5 USDT KwK-Bonus', () => {
  const c = cards.find(x => x.name === 'Bitunix Visa Card');
  assert.ok(c, 'Bitunix Visa Card fehlt in data/cards.js');
  assert.equal(c.curve, false);
  assert.ok(c.curveUrl && c.curveUrl.includes('#reply-60605443'));
  assert.equal(c.sellsCrypto, false);
  assert.equal(c.sellsStablecoin, true);
  assert.equal(c.usdDenominated, true);
  assert.equal(c.usdMinBalance, true);
  assert.equal(c.cashbackCurrency, 'USDT');
  assert.equal(c.cashbackHoldingDays, 3);
  assert.equal(c.fxFee, 0.015);
  assert.equal(c.fxOnEur, true);
  assert.equal(c.issuanceFeeUsd, 0);
  assert.equal(c.annualFee, 0);
  assert.equal(c.selfCustody, false);
  assert.equal(c.kyc, true);
  assert.equal(c.lifecycleStatus, 'active');
  assert.ok(Math.abs(c.bonusEur - 5 / ctx.EUR_USD) < 1e-9);
  assert.equal(c.tiers.length, 8);
  const vip0 = c.tiers.find(t => t.name === 'VIP 0');
  const vip2 = c.tiers.find(t => t.name === 'VIP 2');
  assert.equal(vip0.rate, 0);
  assert.equal(vip2.rate, 0.02);
  assert.equal(vip2.cap, 12);

  // Rechenprüfung VIP 2 bei 1.000 €/Monat Umsatz (1,5% EUR->USD FX = 180 €/Jahr, kein doppelter Markt-Spread)
  const r = calcCard({
    card: c,
    tier: vip2,
    portfolio: 10000,
    monthlySpending: 1000,
    foreignPct: 0,
    highPurchasePct: 0,
    aiPct: 0,
    amazonPct: 0,
    groceryPct: 0,
    tokenTaxPct: 0,
    tokenConvPct: 1,
    fxRiskPct: 3,
    fxMarketSpreadPct: 0.2,
    cryptoSlippagePct: 0,
    applyTax: false,
    includeBonus: true,
    includeRespend: false,
    salaryEur: 0,
  });
  assert.ok(Math.abs(r.capEurPerMonth - 12 / ctx.EUR_USD) < 1e-6);
  assert.ok(Math.abs(r.fxOnlyYearEur - 180) < 1e-6);
  assert.equal(r.fxMarketSpreadYearEur, 0);
});

test('Kolo EUR-/USD-Karte: 1% Konversionsgebühr auf jede Zahlung, BTC-Cashback mit 100-$-Cap', () => {
  const eur = cards.find(x => x.name === 'Kolo EUR-Karte');
  const usd = cards.find(x => x.name === 'Kolo USD-Karte');
  assert.ok(eur, 'Kolo EUR-Karte fehlt in data/cards.js');
  assert.ok(usd, 'Kolo USD-Karte fehlt in data/cards.js');
  for (const c of [eur, usd]) {
    assert.equal(c.curve, false);
    assert.equal(c.sellsCrypto, true);
    assert.equal(c.sellsStablecoin, true);
    assert.equal(c.cashbackCurrency, 'BTC');
    assert.equal(c.monthlyCap, 100); // USD pro Monat
    assert.equal(c.spendFeePct, 0.01); // Konversionsgebühr auf jede Zahlung
    assert.equal(c.issuanceFeeUsd, 0);
    assert.equal(c.annualFee, 0);
    assert.equal(c.selfCustody, false);
    assert.equal(c.kyc, true);
    assert.equal(c.lifecycleStatus, 'active');
    assert.match(c.lastVerified, /^\d{4}-\d{2}-\d{2}$/);
  }
  // EUR-Karte: neue Kohorte ab 01.12.2026 danach 0,5%, EUR-Zahlung ist Hauswährung
  assert.equal(eur.tiers[0].rate, 0.005);
  assert.equal(eur.fxOnEur, undefined);
  assert.ok(eur.fxFee >= 0.0055 && eur.fxFee <= 0.0135);
  // USD-Karte: 1% danach, USD-Float mit Mindesteinlage, EUR-Zahlung = Fremdwährung
  assert.equal(usd.tiers[0].rate, 0.01);
  assert.equal(usd.usdDenominated, true);
  assert.equal(usd.usdMinBalance, true);
  assert.equal(usd.fxFee, 0.01);
  assert.equal(usd.fxOnEur, true);

  // Rechenprüfung EUR-Karte: 500 €/Monat, 0% Ausland -> Cashback 0,5%, Kaufgebühr 1%
  const r = calcCard({
    card: eur,
    portfolio: 100,
    monthlySpending: 500,
    foreignPct: 0,
    highPurchasePct: 0,
    aiPct: 0,
    amazonPct: 0,
    groceryPct: 0,
    tokenTaxPct: 0,
    tokenConvPct: 1,
    fxRiskPct: 3,
    fxMarketSpreadPct: 0.2,
    cryptoSlippagePct: 0,
    applyTax: false,
    includeBonus: false,
    includeRespend: false,
    salaryEur: 0,
  });
  assert.ok(Math.abs(r.spendFeePct - 0.01) < 1e-9);
  assert.ok(Math.abs(r.capEurPerMonth - 100 / ctx.EUR_USD) < 1e-6);
  assert.ok(Math.abs(r.fxOnlyYearEur) < 1e-6, 'EUR-Zahlung auf EUR-Karte ohne FX');
  // Cashback brutto: 0,5% auf 500 €/Monat, aber Cap 100 $/Monat greift erst ab 20.000 $
  assert.ok(Math.abs(r.cashbackBruttoEur - 500 * 12 * 0.005) < 1e-6);
});

test('BBVA Kreditkarte: Referral-Link, refCode und Copy-Button in index.html', () => {
  const c = cards.find(card => card.name === 'BBVA Kreditkarte');
  assert.ok(c, 'BBVA Kreditkarte fehlt');
  assert.equal(c.url, 'https://www.bbva.de/allgemein/landings/freunde-werben.html');
  assert.equal(c.isRef, true);
  assert.equal(c.refCode, '77560315027517');
  assert.equal(c.logoDomain, 'bbva.de');

  // Laufzeit-Prüfung von calcCard: refCode/isRef durchgereicht, Berechnung unverändert
  const r = calcCard({
    card: c,
    variant: c.variants[0],
    portfolio: 0,
    monthlySpending: 500,
    foreignPct: 0,
    highPurchasePct: 0,
    aiPct: 0,
    amazonPct: 0,
    groceryPct: 0,
    tokenTaxPct: 0,
    tokenConvPct: 1,
    fxRiskPct: 3,
    fxMarketSpreadPct: 0.2,
    cryptoSlippagePct: 0,
    applyTax: false,
    includeBonus: true,
    includeRespend: false,
    salaryEur: 0,
  });
  assert.equal(r.isRef, true);
  assert.equal(r.url, 'https://www.bbva.de/allgemein/landings/freunde-werben.html');
  assert.equal(r.refCode, '77560315027517');
  assert.equal(r.bonusEur, 0);
  assert.equal(r.cashbackBruttoEur, 300); // 25 €/Monat Cap × 12
  assert.equal(r.feesEur, 24); // ≤ 500 €/Monat -> 2 €/Monat Grundgebühr

  assert.ok(html.includes('refCode: card.refCode || null,'), 'calcCard reicht refCode nicht durch');
  assert.ok(html.includes('escHtml(r.refCode)'), 'refCode wird nicht escaped gerendert');
  assert.ok(html.includes('command="--copy"'), 'Copy-Button command="--copy" fehlt');
  assert.ok(html.includes('role="status"'), 'Copy-Status-Tooltip role="status" fehlt');
  assert.ok(html.includes("'CommandEvent' in window && 'commandForElement' in HTMLButtonElement.prototype"), 'CommandEvent-Prüfung fehlt');
  assert.ok(html.includes("document.addEventListener('command'"), 'Command-Listener fehlt');
  assert.ok(html.includes('legacyCopy(text)'), 'Fallback legacyCopy fehlt');
});
