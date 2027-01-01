'use strict';
// ───── game ─────
// 한 푼만 줍쇼: 숫자와 돈 계산. 화면은 ui.js에 있어요.

// 아주 큰 수. [m, e]는 m × 10^e 이고 1 ≤ m < 10. 0은 [0, 0].
// 보통 숫자는 10^308에서 막히지만 이 방식은 사실상 끝이 없어요.
const B = {
  fix(m, e) {
    if (!(m > 0)) return [0, 0];
    const k = Math.floor(Math.log10(m));
    if (k) { m /= 10 ** k; e += k; }
    if (m >= 10) { m /= 10; e++; }
    if (m < 1) { m *= 10; e--; }
    return [m, e];
  },
  of: x => B.fix(x, 0),
  num: a => a[0] * 10 ** a[1],
  log: a => a[0] ? Math.log10(a[0]) + a[1] : -Infinity,
  exp(l) { const e = Math.floor(l); return B.fix(10 ** (l - e), e); },
  cmp(a, b) {
    if (!a[0] || !b[0]) return Math.sign(a[0] - b[0]);
    return Math.sign(a[1] - b[1] || a[0] - b[0]);
  },
  add(a, b) {
    if (!a[0]) return b;
    if (!b[0]) return a;
    if (a[1] < b[1]) [a, b] = [b, a];
    const d = a[1] - b[1];
    return d > 17 ? a : B.fix(a[0] + b[0] / 10 ** d, a[1]);
  },
  sub(a, b) {
    if (B.cmp(a, b) <= 0) return [0, 0];
    const d = a[1] - b[1];
    return d > 17 ? a : B.fix(a[0] - b[0] / 10 ** d, a[1]);
  },
  mul: (a, b) => B.fix(a[0] * b[0], a[1] + b[1]),
  times: (a, k) => B.mul(a, B.of(k)),
  // 작은 수는 딱 떨어지는 정수로 맞춘다
  ceil: a => a[1] < 15 ? B.of(Math.ceil(B.num(a) - 1e-6)) : a,
  floor: a => a[1] < 15 ? B.of(Math.floor(B.num(a) + 1e-6)) : a
};

// ── 돈 세는 말 ── 100푼이 1냥. 만 냥부터는 네 자리마다 이름이 바뀐다
const BIG = ['', '만', '억', '조', '경', '해', '자', '양', '구', '간', '정', '재', '극', '항하사', '아승기', '나유타', '불가사의', '무량대수'];
// 숫자를 한글로: 2 → 이, 21 → 이십일, 3000 → 삼천
function hangul(n) {
  if (n >= 1e4) return hangul(Math.floor(n / 1e4)) + '만' + (n % 1e4 ? hangul(n % 1e4) : '');
  return [[1000, '천'], [100, '백'], [10, '십'], [1, '']].map(([v, w]) => { const k = Math.floor(n / v) % 10; return k ? (k > 1 || v === 1 ? ' 일이삼사오육칠팔구'[k] : '') + w : ''; }).join('');
}
// 무량대수 다음은 육십갑자로 센다: 갑자, 을축 … 계해, 그다음은 이갑자, 이을축 … 삼천갑자
function unit(i) {
  if (i < BIG.length) return BIG[i];
  i -= BIG.length;
  return (i >= 60 ? hangul(Math.floor(i / 60) + 1) : '') + '갑을병정무기경신임계'[i % 10] + '자축인묘진사오미신유술해'[i % 12];
}

// 돈 a(푼)를 [숫자, 단위, 숫자, 단위]로 나눈다. 가진 것보다 많아 보이지 않게 늘 내림
function split(a, small) {
  if (a[1] < 2) { const n = B.num(a); return ['', '', String(small ? Math.floor(n * 10 + 1e-6) / 10 : Math.floor(n + 1e-6)), '푼']; }
  if (a[1] < 6) {
    const n = Math.floor(B.num(a) + 1e-6), y = Math.floor(n / 100);
    return y < 100 ? [String(y), '냥', String(n % 100), '푼'] : ['', '', String(y), '냥'];
  }
  const k = a[1] - 2, r = k % 4, d = Math.max(0, 2 - r);
  return [(Math.floor(a[0] * 10 ** r * 10 ** d + 5e-11) / 10 ** d).toFixed(d), unit(Math.floor(k / 4)), '', '냥'];
}
// 한 줄로: 57푼, 12냥 34푼, 1.23만 냥. 소수 끝의 0은 떼고, 이름이 긴 항하사부터는 whole일 때만 냥을 붙인다
function coin(a, small, whole) {
  const [n, u, m, v] = split(a, small), gap = '\u202f';
  if (u === '냥') return n + u + (m === '0' ? '' : gap + m + v);
  if (!u) return m + v;
  const k = n.includes('.') ? n.replace(/\.?0+$/, '') : n;
  return u.length > 1 ? k + gap + u + (whole ? ' ' + v : '') : k + u + gap + v;
}

const GEN = [
  ['깨진 바가지', '혼자서도 벌어요'],
  ['각설이 타령', '작년에 왔던 냥이예요'],
  ['수상한 서찰', '끝까지 읽어 줘요'],
  ['양반집 대문', '이리 오너라!'],
  ['통째로 사재기', '허생처럼 다 사요'],
  ['한푼 주막', '국밥보다 북어가 인기'],
  ['한푼 전당포', '도장은 발바닥'],
  ['한푼 신기전', '하늘 부자 찾아요'],
  ['대동강 물장수', '봉이한테 배웠어요'],
  ['도깨비방망이', '금 나와라 뚝딱']
];

const PLACE = ['초가집 마을', '나루터', '장터', '서당', '한양', '제주 바다', '금강산', '달나라', '수원 화성', '하늘나라'];

// 이사하자마자 한푼이가 하는 말
const ARRIVE = ['', '다음 배 타죠, 뭐', '장날이래요! 한 푼만', '하늘 천 땅 지 한 푼', '궁에도 고양이가 사네요?', '섬라는 저쪽인데…', '호랑이님도 한 푼만', '떡 말고 한 푼만 줍쇼', '그 화성이 아니네요?', '옥황상제님, 한 푼만'];

// 앉는 자리. 언제 바뀌는지는 화면에서 알려 주지 않는다
const SEAT = ['멍석', '방석', '보료', '용상'];

// 옷: 이름, 한마디, 입는 곳(머리, 얼굴, 목, 몸). 이사해도 남는다. 저장에는 번호로 남으니 새 옷은 맨 뒤에만 더한다
const WEAR = [
  ['삿갓', '김삿갓 아니에요', 'head'],
  ['빨간 목도리', '길에서 주웠어요', 'neck'],
  ['오수경', '눈빛은 비밀이에요', 'face'],
  ['엽전 목걸이', '이건 안 쓸 거예요', 'neck'],
  ['갓', '양반은 못 돼요', 'head'],
  ['비단 도포', '이불 아니에요', 'body'],
  ['장군 투구', '겁이 많아서 썼어요', 'head'],
  ['익선관', '그래도 한 푼만', 'head'],
  ['두정갑', '무거워서 못 일어나요', 'body'],
  ['곤룡포', '용이 좀 졸려 보여요', 'body']
];

// 세트: 이름, 효과 한 줄, 함께 입어야 하는 옷, 효과, 한푼이의 한마디. 다 입고 있는 동안만 효과가 있다
const SET = [
  ['나그네 세트', '터치 돈 2배', [0, 1], { tap: 2 }, '이제 좀 불쌍해 보이죠?'],
  ['거상 세트', '서찰과 가마 돈 3배', [2, 3, 4], { gift: 3 }, '장사 좀 하게 생겼죠?'],
  ['선비 세트', '저절로 버는 돈 2배', [2, 4, 5], { idle: 2 }, '공자 왈, 한 푼만'],
  ['장군 세트', '피버타임 2배 길게', [6, 8], { fever: 2 }, '나를 따르라! 한 푼만'],
  ['임금님 세트', '모든 돈 3배', [7, 9], { all: 3 }, '짐에게 한 푼만 줍쇼']
];

// 스킬: 이름, 하는 일, 다시 쓸 때까지 걸리는 초. 이사해도 남는다
const SKILL = [
  ['북어 한 입', '바로 피버타임!', 8 * 60],
  ['비눗방울 후', '하트 방울 5개', 5 * 60],
  ['안 먹었는데요', '다른 스킬을 또 써요', 30 * 60]
];

// 숫자 조절은 여기서만 한다
const T = {
  tapCost: 10, tapUp: 1.6, tapShare: 0.02,  // 터치: 첫 값, 값이 느는 배수, 1초에 버는 돈에서 가져오는 몫
  genCost: 20, genStep: 11,                 // 능력: 첫 값, 다음 능력이 몇 배 비싼지
  genRate: 0.5, rateStep: 7.5,              // 능력: 1초에 버는 돈, 다음 능력이 몇 배 버는지
  genUp: 1.15,                              // 같은 능력을 살 때마다 비싸지는 배수
  move: 6, need: 6, needStep: 5,            // 이사: 버는 돈 배수, 첫 이사 10^6, 그다음은 10^5배씩
  rain: 1.5,                                // 비 올 때 터치로 버는 돈의 배수
  hearts: 5, fever: 15,                     // 피버: 모아야 하는 하트, 이어지는 초
  feverMul: 5, feverCost: 300, feverUp: 6,  // 피버 수입: 1초에 버는 돈의 몇 배, 첫 값, 값이 느는 배수
  skill: i => [2, 4 + 5 * i],               // 스킬 값: 200냥, 그다음은 10^5배씩
  wear: 1.5, wearCost: i => [5, 5 + 5 * i], // 옷: 버는 돈 배수, 값은 5000냥, 그다음은 10^5배씩
  seat: [0, 2, 6],                          // 방석, 보료, 용상이 생기는 동네 (이사까지 100분의 1 남았을 때)
  away: 8 * 3600                            // 꺼 둔 동안 쌓이는 최대 시간(초)
};

const G = {
  S: null, heat: 0, on: [],   // on: 지금 효과를 받는 세트
  rainy: false, rest: 0,   // 비가 오는지, 비 덕분에 더 받을 돈 중 아직 못 준 1푼 미만

  fresh: () => ({ v: 1, m: [0, 0], run: [0, 0], best: [0, 0], tap: 1, g: [], k: 0, taps: 0, t: Date.now(), ...G.extra({}) }),

  // 나중에 생긴 값. 예전 저장에 없거나 이상하면 처음 값으로 채운다
  // h 하트, f 남은 피버 초, fl 피버 수입 레벨, fn 피버 횟수, sk 가진 스킬 수, cd 스킬이 다시 준비될 때까지, c 가진 옷 수, w 입은 옷, s 지금 자리
  extra(o) {
    const n = (x, hi, d = 0) => Number.isInteger(x) && x >= d && x <= hi ? x : d, sec = (x, hi) => Number.isFinite(x) && x > 0 ? Math.min(x, hi) : 0;
    const c = n(o.c, WEAR.length);
    return {
      h: n(o.h, T.hearts - 1), f: sec(o.f, 60), fl: n(o.fl, 1e6, 1), fn: n(o.fn, 1e9), sk: n(o.sk, SKILL.length), cd: SKILL.map((k, i) => sec(o.cd?.[i], k[2])),
      c, w: Array.isArray(o.w) ? [...new Set(o.w)].filter(i => Number.isInteger(i) && i >= 0 && i < c) : [], s: n(o.s, SEAT.length - 1)
    };
  },

  // 저장된 것이 이상하면 버리고 새로 시작한다
  load(o) {
    const big = a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite) && a[0] >= 0 && a[0] < 10;
    const int = (n, lo) => Number.isInteger(n) && n >= lo;
    const ok = o && o.v === 1 && big(o.m) && big(o.run) && big(o.best) && int(o.tap, 1) && int(o.k, 0) && int(o.taps, 0) &&
      Array.isArray(o.g) && o.g.every(n => int(n, 0)) && Number.isFinite(o.t);
    G.S = ok ? { v: 1, m: o.m, run: o.run, best: o.best, tap: o.tap, g: o.g.slice(), k: o.k, taps: o.taps, t: o.t, ...G.extra(o) } : G.fresh();
    G.heat = 0; G.calc();
    return !!ok;
  },

  name: i => GEN[i] ? GEN[i][0] : `용궁 ${i - GEN.length + 1}호점`,
  desc: i => GEN[i] ? GEN[i][1] : '토끼 간은 안 팔아요',
  place: k => PLACE[k] || `하늘 ${k - PLACE.length + 1}번지`,

  // 10, 25, 50, 75, 100 …레벨마다 두 배
  steps: n => (n >= 10 ? 1 : 0) + Math.floor(n / 25),
  next: n => n < 10 ? 10 : (Math.floor(n / 25) + 1) * 25,
  prev: n => n < 10 ? 0 : n < 25 ? 10 : Math.floor(n / 25) * 25,

  // 입고 있는 세트 가운데 그 효과가 몇 배인지
  bonus: key => G.on.reduce((a, n) => a * (SET[n][3][key] || 1), 1),
  // 이사와 옷은 버는 돈 전체를 늘린다
  boost: () => B.exp(G.S.k * Math.log10(T.move) + G.S.c * Math.log10(T.wear) + Math.log10(G.bonus('all'))),
  rate(i, n) {
    if (!n) return [0, 0];
    return B.mul(B.exp(Math.log10(T.genRate) + i * Math.log10(T.rateStep) + Math.log10(n * G.bonus('idle')) + G.steps(n) * Math.log10(2)), G.boost());
  },
  // 레벨만큼 벌고, 능력으로 버는 돈이 커지면 터치도 같이 커진다
  tapAt: (n, set = G.bonus('tap')) => B.times(B.floor(B.add(B.times(G.boost(), n), B.times(G.cps, T.tapShare * Math.sqrt(n)))), set),
  calc() {
    G.on = SET.flatMap((s, n) => s[2].every(i => G.S.w.includes(i)) ? [n] : []);
    G.cps = G.S.g.reduce((a, n, i) => B.add(a, G.rate(i, n)), [0, 0]);
    G.tapBase = G.tapAt(G.S.tap); G.tapBare = G.tapAt(G.S.tap, 1);   // 피버와 선물은 터치 세트를 빼고 센다
  },

  // i가 -1이면 터치 힘, 0부터는 능력. n개를 한꺼번에 살 때의 값
  level: i => i < 0 ? G.S.tap : G.S.g[i] || 0,
  logCost: i => i < 0 ? Math.log10(T.tapCost) + (G.S.tap - 1) * Math.log10(T.tapUp)
    : Math.log10(T.genCost) + i * Math.log10(T.genStep) + G.level(i) * Math.log10(T.genUp),
  cost(i, n) {
    const u = i < 0 ? T.tapUp : T.genUp;
    return B.ceil(B.exp(G.logCost(i) + Math.log10((u ** n - 1) / (u - 1))));
  },
  most(i) {
    if (!G.S.m[0]) return 0;
    const u = i < 0 ? T.tapUp : T.genUp, d = B.log(G.S.m) - G.logCost(i);
    let n = Math.min(500, Math.floor((d > 15 ? d + Math.log10(u - 1) : Math.log10(1 + (u - 1) * 10 ** d)) / Math.log10(u) + 1e-6));
    while (n > 0 && B.cmp(G.cost(i, n), G.S.m) > 0) n--;
    return n;
  },
  gain(i, n) {
    const l = G.level(i);
    return i < 0 ? B.sub(G.tapAt(l + n), G.tapAt(l)) : B.sub(G.rate(i, l + n), G.rate(i, l));
  },
  buy(i, n) {
    const c = G.cost(i, n);
    if (n < 1 || B.cmp(c, G.S.m) > 0) return false;
    G.S.m = B.sub(G.S.m, c);
    if (i < 0) G.S.tap += n;
    else { while (G.S.g.length <= i) G.S.g.push(0); G.S.g[i] += n; }
    G.calc();
    return true;
  },

  earn(a) {
    const s = G.S;
    s.m = B.add(s.m, a); s.run = B.add(s.run, a);
    if (B.cmp(s.m, s.best) > 0) s.best = s.m;
  },

  // 화면에 보여 주는 터치 돈. 비 올 때는 늘어난 만큼 보인다
  shown: a => G.rainy ? B.times(a, T.rain) : a,

  // 빨리 누를수록 신남이 올라 한 번에 최대 세 배
  tap() {
    G.S.taps++;
    G.heat = G.S.f > 0 ? 1 : Math.min(1, G.heat + 0.045);
    let a = B.floor(B.times(G.tapBase, 1 + 2 * G.heat));
    if (G.rainy) {
      const more = B.add(B.times(a, T.rain - 1), B.of(G.rest)), pay = B.floor(more);
      G.rest = more[1] < 15 ? Math.max(0, B.num(more) - B.num(pay)) : 0;
      a = B.add(a, pay);
    }
    G.earn(a);
    return a;
  },
  tick(dt) {
    const hot = Math.min(dt, G.S.f);
    G.heat = hot > 0 ? 1 : Math.max(0, G.heat - dt * (0.12 + 0.35 * G.heat));
    if (!(dt > 0)) return;
    G.earn(G.made(dt, hot)); G.cool(dt);
  },
  // dt초 동안 저절로 번 돈. 그중 hot초는 피버타임이었다
  made: (dt, hot) => { const a = B.times(G.cps, dt); return hot > 0 ? B.add(a, B.times(G.feverRate(), hot)) : a; },
  cool(dt) { G.S.f = Math.max(0, G.S.f - dt); G.S.cd = G.S.cd.map(c => Math.max(0, c - dt)); },
  // 꺼 둔 동안 번 돈
  away(now) {
    const all = Math.max(0, (now - G.S.t) / 1000), s = Math.min(T.away, all);
    G.S.t = now;
    const a = s ? G.made(s, Math.min(s, G.S.f)) : [0, 0];
    G.earn(a); G.cool(all);
    return { s, a };
  },
  gift: s => { const a = B.times(G.cps, s), b = B.times(G.tapBare, 40); return B.floor(B.times(B.cmp(a, b) > 0 ? a : b, G.bonus('gift'))); },

  // ── 피버타임 ── 하트를 모으면 저절로 시작한다
  feverAt(l) { const a = G.cps, b = B.times(G.tapBare, 2); return B.times(B.cmp(a, b) > 0 ? a : b, T.feverMul * Math.sqrt(l)); },
  feverRate: () => G.feverAt(G.S.fl),
  // 로그로 구하면 30억쯤부터 1푼이 어긋나서, 보통 숫자로 되는 동안은 그대로 곱한다
  feverPrice() {
    const x = T.feverCost * T.feverUp ** (G.S.fl - 1);
    return x < 1e300 ? B.of(x) : B.exp(Math.log10(T.feverCost) + (G.S.fl - 1) * Math.log10(T.feverUp));
  },
  start() { G.S.f = Math.min(60, G.S.f + T.fever * G.bonus('fever')); G.S.fn++; G.heat = 1; },
  pop() {
    if (++G.S.h < T.hearts) return false;
    G.S.h = 0; G.start();
    return true;
  },

  // 값을 치르면 true
  pay(c) { if (B.cmp(c, G.S.m) > 0) return false; G.S.m = B.sub(G.S.m, c); return true; },
  hotter: () => G.pay(G.feverPrice()) && !!++G.S.fl,
  learn: () => G.S.sk < SKILL.length && G.pay(T.skill(G.S.sk)) && !!++G.S.sk,
  ready1: i => i < G.S.sk && !(G.S.cd[i] > 0) && (i < 2 || G.S.cd[0] > 0 || G.S.cd[1] > 0),
  use(i) {
    if (!G.ready1(i)) return false;
    G.S.cd[i] = SKILL[i][2];
    if (i === 0) G.start();
    if (i === 2) G.S.cd[0] = G.S.cd[1] = 0;
    return true;
  },

  // ── 옷과 자리 ──
  sew() {
    if (G.S.c >= WEAR.length || !G.pay(T.wearCost(G.S.c))) return false;
    const i = G.S.c++, n = SET.findIndex(s => s[2].includes(i) && G.owned(s));
    // 마지막 한 벌을 사면 세트로 갈아입는다. 지금 입은 세트가 깨지는 옷은 옷장에 넣어 둔다
    if (n >= 0) G.suit(n);
    else if (G.on.some(s => SET[s][2].some(j => WEAR[j][2] === WEAR[i][2]))) G.calc();
    else G.wear(i);
    return true;
  },
  owned: s => s[2].every(i => i < G.S.c),
  // 입고 있으면 벗고, 아니면 같은 곳에 입은 것을 벗고 입는다
  wear(i) {
    const on = G.S.w.includes(i);
    G.S.w = G.S.w.filter(j => j !== i && WEAR[j][2] !== WEAR[i][2]);
    if (!on) G.S.w.push(i);
    G.calc();
  },
  // 세트를 한 번에 입는다. 이미 다 입었으면 한 번에 벗는다
  suit(n) {
    if (!SET[n] || !G.owned(SET[n])) return false;
    const all = SET[n][2], on = G.on.includes(n);
    for (const i of all) if (G.S.w.includes(i) === on) G.wear(i);
    return true;
  },
  seat: () => T.seat.filter(k => G.S.k > k || (G.S.k === k && B.log(G.S.run) >= B.log(G.need()) - 2)).length,

  need: () => B.exp(T.need + T.needStep * G.S.k),
  ready: () => B.cmp(G.S.run, G.need()) >= 0,
  move() {
    if (!G.ready()) return false;
    const s = G.S;
    s.k++; s.m = [0, 0]; s.run = [0, 0]; s.tap = 1; s.g = []; s.fl = 1; s.f = 0; G.heat = 0;
    G.calc();
    return true;
  }
};

// ───── sky ─────
// 사는 동네의 시간과 날씨. 배경 색은 land.js의 look()이 여기 값을 받아 정해요.

// 조선 때 이름, 위도, 경도, 다르면 지금 이름
const TOWN = [
  ['한양', 37.57, 126.98, '서울'], ['제물포', 37.46, 126.71, '인천'], ['수원', 37.26, 127.03], ['춘천', 37.88, 127.73], ['강릉', 37.75, 128.88],
  ['청주', 36.64, 127.49], ['연기', 36.48, 127.29, '세종'], ['회덕', 36.35, 127.38, '대전'], ['전주', 35.82, 127.15], ['광주', 35.16, 126.85],
  ['무안', 34.81, 126.39, '목포'], ['좌수영', 34.76, 127.66, '여수'], ['대구', 35.87, 128.6], ['영일', 36.02, 129.34, '포항'], ['울산', 35.54, 129.31],
  ['동래', 35.18, 129.08, '부산'], ['창원', 35.23, 128.68], ['탐라', 33.5, 126.53, '제주']
];
const AIR = { clear: '맑음', cloud: '흐림', rain: '비', snow: '눈', storm: '천둥' };

const Sky = {
  town: null,    // TOWN의 한 줄, 안 골랐으면 null
  force: '',     // 날씨를 직접 고른 경우
  real: null,    // { n: 동네, at: 받은 시각, w: 날씨, c: 기온 }
  failed: false,

  load() {
    try {
      const t = JSON.parse(localStorage.getItem('jupsyo:town')) || {};
      Sky.town = TOWN.find(x => x[0] === t.n || x[3] && x[3] === t.n) || null;   // 예전에는 지금 이름으로 저장했다
      Sky.force = AIR[t.w] ? t.w : '';
      const a = JSON.parse(localStorage.getItem('jupsyo:air'));
      if (a && AIR[a.w] && Number.isFinite(a.at) && Number.isFinite(a.c)) Sky.real = a;
    } catch {}
  },
  save() {
    try {
      localStorage.setItem('jupsyo:town', JSON.stringify({ n: Sky.town?.[0] || '', w: Sky.force }));
      if (Sky.real) localStorage.setItem('jupsyo:air', JSON.stringify(Sky.real));
    } catch {}
  },

  // 동네를 안 골랐으면 기기의 시간대로 어림한다
  at() {
    if (Sky.town) return [Sky.town[1], Sky.town[2]];
    const m = -new Date().getTimezoneOffset();
    return m === 540 ? [37.57, 126.98] : [37, m / 4];
  },

  // 해의 높이(도)와 오전인지. 천문 계산식이라 인터넷이 없어도 된다
  sun(ms, lat, lon) {
    const R = Math.PI / 180, d = (ms - 946728000000) / 86400000;
    const g = (357.529 + 0.98560028 * d) * R, q = 280.459 + 0.98564736 * d;
    const l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = 23.439 * R;
    const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dec = Math.asin(Math.sin(e) * Math.sin(l));
    const h = ((18.697374558 + 24.06570982441908 * d) % 24 * 15 + lon) * R - ra;
    return { alt: Math.asin(Math.sin(lat * R) * Math.sin(dec) + Math.cos(lat * R) * Math.cos(dec) * Math.cos(h)) / R, am: Math.sin(h) < 0 };
  },
  phase(ms = Date.now()) {
    const s = Sky.sun(ms, ...Sky.at());
    return s.alt > 8 ? 'day' : s.alt < -6 ? 'night' : s.am ? 'dawn' : 'dusk';
  },

  fresh: () => Sky.real && Sky.town && Sky.real.n === Sky.town[0] && Math.abs(Date.now() - Sky.real.at) < 3 * 3600e3 ? Sky.real : null,
  weather: () => Sky.force || Sky.fresh()?.w || 'clear',
  now: () => ({ p: Sky.phase(), w: Sky.weather() }),

  // 세계기상기구 날씨 번호를 다섯 가지로 줄인다
  kind: c => c >= 95 ? 'storm' : c >= 71 && c <= 77 || c === 85 || c === 86 ? 'snow' : c >= 51 ? 'rain' : c >= 2 ? 'cloud' : 'clear',

  // 밖으로 나가는 것은 고른 도시의 좌표뿐이다
  async ask() {
    const t = Sky.town;
    if (!t) return;
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${t[1]}&longitude=${t[2]}&current=temperature_2m,weather_code`, { referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(9000) });
      const c = (await r.json()).current;
      if (!Number.isFinite(c.temperature_2m) || !Number.isFinite(c.weather_code)) throw 0;
      Sky.failed = false;
      Sky.real = { n: t[0], at: Date.now(), w: Sky.kind(c.weather_code), c: c.temperature_2m };
      Sky.save();
    } catch { if (Sky.town === t) Sky.failed = true; }
  },

  // ── 비와 눈, 종이 꽃가루 ── 캔버스 한 칸이 큰 도트 하나다. 캔버스 크기는 ui.js의 fit()이 정한다
  drops: [], bits: [], mode: '', flash: 0, next: 9,
  // 꽃가루를 (x, y)에서 n장 터뜨린다. soft는 위에서 살살 떨어지는 것
  toss(x, y, n, soft) {
    for (let i = 0; i < n && Sky.bits.length < 220; i++) { const a = Math.random() * 6.28, v = soft ? 0 : 40 + Math.random() * 210; Sky.bits.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v - (soft ? 0 : 60), a: Math.random() * 6, s: .7 + Math.random() * .6, c: ['#e23d32', '#ffd24a', '#3a57b8', '#ffffff', '#3fa35a', '#f5527f'][Math.random() * 6 | 0] }); }
  },
  draw(cv, w, dt, still) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, kind = w === 'storm' ? 'rain' : w, key = [kind, W, H].join();
    if (Sky.mode !== key) {
      Sky.mode = key;
      const n = kind === 'rain' ? Math.min(150, W * H / 135) : kind === 'snow' ? Math.min(110, W * H / 200) : kind === 'petal' ? Math.min(34, W * H / 588) : 0;
      Sky.drops = Array.from({ length: n | 0 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: .6 + Math.random() * .8, a: Math.random() * 6 }));
      g.clearRect(0, 0, W, H);
    } else if (still) return;
    if (!Sky.drops.length && !Sky.bits.length) { if (Sky.messy) { Sky.messy = false; g.clearRect(0, 0, W, H); } return; }
    Sky.messy = true; g.clearRect(0, 0, W, H);
    dt = Math.min(dt, .1);
    const box = (x, y, w, h) => g.fillRect(Math.round(x), Math.round(y), w, h);
    if (kind === 'rain') {
      g.fillStyle = '#e6f4ff';
      for (const p of Sky.drops) {
        p.y += 220 * p.s * dt; p.x -= 35 * p.s * dt;
        if (p.y > H) { p.y = -6; p.x = Math.random() * (W + 24); }
        const l = Math.round(2 * p.s);
        g.globalAlpha = p.s > 1 ? .7 : .45; box(p.x, p.y, 1, l); box(p.x - 1, p.y + l, 1, l);
      }
    } else if (kind === 'petal') {
      for (const [i, p] of Sky.drops.entries()) {
        p.y += 9 * p.s * dt; p.a += dt * (.8 + p.s * .5); p.x += (Math.sin(p.a) * 7 + 4) * dt;
        if (p.y > H + 2 || p.x > W + 3) { p.y = Math.random() < .6 ? -2 : Math.random() * H * .5; p.x = Math.random() * W - 6; }
        // 팔랑거리며 가로로 누웠다 섰다 한다
        const turn = (p.a * 1.3 | 0) % 3;
        g.fillStyle = i % 3 ? '#ffb3ca' : '#fff0f4';
        if (turn === 0) box(p.x, p.y, 2, 1); else if (turn === 1) { box(p.x, p.y, 1, 1); box(p.x + 1, p.y - 1, 1, 1); } else box(p.x, p.y, 1, 2);
      }
    } else if (kind === 'snow') {
      g.fillStyle = '#fff'; g.globalAlpha = .95;
      for (const p of Sky.drops) {
        p.y += 14 * p.s * dt; p.a += dt; p.x += Math.sin(p.a) * 4 * dt;
        if (p.y > H + 2) { p.y = -2; p.x = Math.random() * W; }
        box(p.x, p.y, p.s > 1.1 ? 2 : 1, p.s > 1.1 ? 2 : 1);
      }
    }
    // 꽃가루: 튀어 나갔다가 팔랑팔랑 떨어진다
    g.globalAlpha = 1;
    for (const p of Sky.bits) {
      const k = Math.exp(-3.2 * dt); p.u *= k; p.v = p.v * k + 62 * p.s * dt; p.a += dt * (3 + p.s * 2);
      p.x += (p.u + Math.sin(p.a * .8) * 7) * dt; p.y += p.v * dt;
      const turn = (p.a | 0) % 3; g.fillStyle = p.c; box(p.x, p.y, turn === 0 ? 2 : 1, turn === 1 ? 2 : 1);
    }
    if (Sky.bits.length) Sky.bits = Sky.bits.filter(p => p.y < H + 2);
    // 번개는 9~20초에 한 번만 옅게
    if (w === 'storm' && !still) {
      if ((Sky.next -= dt) < 0) { Sky.next = 9 + Math.random() * 11; Sky.flash = .3; }
      if (Sky.flash > 0) { g.globalAlpha = Sky.flash; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); Sky.flash -= dt * .9; }
    }
    g.globalAlpha = 1;
  }
};

// ───── pic ─────
// 그림마다 [왼쪽, 바닥에서의 높이, 가로, 세로]. 400x250 칸으로 센 수이고, 큰 도트 하나가 두 칸이다. '게임 그림도구/pack.py'가 만든다
const PIC = {"seat0":[-80,-4,158,30],"lap0":[-48,-2,98,26],"cap0":[-48,18,98,8],"seat1":[-84,-4,168,32],"lap1":[-48,-2,98,26],"cap1":[-48,18,98,8],"seat2":[-94,0,186,118],"lap2":[-48,-2,98,26],"cap2":[-48,18,98,8],"seat3":[-84,-6,168,134],"lap3":[-48,-2,98,26],"cap3":[-48,18,98,8],"umbrella":[2,-100,96,98],"prop1":[-18,-2,36,28],"prop2":[-16,-2,32,18],"prop3":[-12,-2,24,22],"prop4":[-22,-24,44,66],"prop5":[-32,-2,64,40],"prop6":[-22,-2,44,34],"prop7":[-16,-2,32,50],"prop8":[-20,-34,40,84],"prop9":[-12,-2,24,28],"propdoor":[-12,0,24,28],"can":[-20,-2,40,22],"coin":[-4,-4,10,8],"coin1":[0,0,12,12],"crown":[-8,-2,16,10],"car":[0,-44,112,42],"bub":[0,0,40,40],"spark":[0,0,10,10],"bang":[0,0,192,168],"gourd":[0,0,888,104],"flags":[-200,0,400,52],"jackpot":[0,0,26,62],"bags":[0,0,36,12]};
const CLOUD = {"clear":[[-166,126,64,36],[116,128,58,32]],"dull":[[-184,172,120,66],[60,156,130,72],[-88,134,72,40],[32,134,58,32]]};
// 하늘 그림 맨 윗줄의 색. 화면이 그림보다 높으면 이 색으로 잇는다
const SKYTOP = {"sky_7":"#0b1030","sky_8":"#f2a477","sky_9":"#2b1650","sky_dawn":"#cfc3de","sky_day":"#8ecbcd","sky_dusk":"#43285c","sky_night":"#10173a","skyd_dawn":"#c7c0cf","skyd_day":"#aec5cc","skyd_dusk":"#433854","skyd_night":"#252c44"};
// cat.webp에 담긴 칸의 순서. 한 줄에 여섯 칸, 한 칸은 큰 도트 63개
const CELL = ["tail0","tail1","tail2","body","head","ribbon","face0","face1","face2","face3","face4","face5","head0","neck1","glass2","neck3","head4","body5","back6","head6","head7","body8","body9","nap","naphead","naphat0","bed1","naphat2","bed3","naphat4","bed5","naphat6","naphat7","bed8","bed9"];

// ───── land ─────
// 동네 배경. '게임 그림도구'에서 조선 민화를 도트로 찍어 둔 그림을 하늘, 해와 달, 구름, 땅 순서로 겹친다.

const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');

// 동네의 낮 색: 먼 산, 벽이나 물, 지붕, 바닥, 아래쪽 화면
const LAND = [
  { kind: 'village', far: '#4f9186', wall: ['#ecd3a2', '#dfbd8b'], roof: ['#e3b04c', '#cf9a3f'], soil: '#e6cb98', ground: '#402a20' },
  { kind: 'ferry', far: '#5f9da0', wall: ['#8cc7c4', '#3d8c9b'], roof: ['#cf9a3f'], soil: '#dcc597', ground: '#183d42' },
  { kind: 'market', far: '#7f9fa8', wall: ['#ead5ae', '#dcb98c'], roof: ['#cb4631', '#2f807a', '#e5a93c', '#3f5f9e'], soil: '#dbba8f', ground: '#42211f' },
  { kind: 'school', far: '#7fae94', wall: ['#f3e6c8', '#e5d0a6'], roof: ['#53646f'], soil: '#e8d2a5', ground: '#2b3728' },
  { kind: 'palace', far: '#4f8f8a', wall: ['#c0442f', '#2f8071'], roof: ['#465c68'], soil: '#dcd3be', ground: '#1d2c46' },
  { kind: 'sea', far: '#6b9dac', wall: ['#5fb3bd', '#22769a'], roof: [], soil: '#ecdcae', ground: '#0f3b57' },
  { kind: 'peaks', far: '#8fb0bd', wall: ['#eef1ea', '#a9c3c8'], roof: [], soil: '#c7cda6', ground: '#27404a' }
];
// 시간의 색: 하늘 네 단계, 해나 달, 번지는 빛, 그림에 섞는 색과 정도, 해의 자리(가로, 세로, 크기), 흐릴 때 섞는 색, 글자, 먹선
const HOUR = {
  dawn: { sky: ['#cfc3de', '#efcfd0', '#fae0bf', '#fbf0da'], sun: '#f08a6c', glow: '#ffe2c0', tint: '#9a84b4', t: .17, at: [212, 260, 38], grey: '#c5bfcb', ink: '#2c1622', line: '#3f2c38' },
  day: { sky: ['#8ecbcd', '#bfe0d6', '#e9ead2', '#f8f0dc'], sun: '#e2452f', glow: '#ffe3bd', tint: '#ffffff', t: 0, at: [600, 112, 38], grey: '#b6c4cc', ink: '#2c1622', line: '#3a2a2a' },
  dusk: { sky: ['#43285c', '#8b3d62', '#dd6a50', '#f6b76e'], sun: '#ff6a3f', glow: '#ffc27a', tint: '#5a2450', t: .34, at: [596, 260, 44], grey: '#4e4660', ink: '#fff3dc', line: '#2c1428' },
  night: { sky: ['#10173a', '#19244f', '#27366a', '#3d4d85'], sun: '#fff1c4', glow: '#c9d2ff', tint: '#111a46', t: .48, at: [604, 128, 36], grey: '#2a3146', ink: '#fff3dc', line: '#0a0e26' }
};
// 여기에는 날씨도 낮밤도 없다
const SPACE = [
  { kind: 'moon', sky: ['#0b1030', '#131b46', '#202b62', '#37427f'], far: '#8d93ba', near: '#b9bedb', soil: '#ced2e6', ground: '#3a3d55', ink: '#fff3dc', line: '#12152f' },
  { kind: 'fort', sky: ['#f2a477', '#f8bf8e', '#fcd9a9', '#fdebca'], far: '#c9684a', near: '#b04e36', roof: ['#4f6470'], soil: '#d4805a', ground: '#431a14', ink: '#431a14', line: '#43201c' },
  { kind: 'heaven', sky: ['#2b1650', '#552a7c', '#a04f96', '#f0a5b4'], far: '#8a6bb8', near: '#c79fd2', roof: ['#3f8f86'], soil: '#f3dbe6', ground: '#2c1444', ink: '#fff3dc', line: '#35184c' }
];
// 하늘나라를 지나면 달나라와 하늘나라가 번갈아 나온다
const spot = k => k < LAND.length ? k : k < LAND.length + 3 ? k : LAND.length + (k - LAND.length - 3) % 2 * 2;

// 동네 k가 지금 어떤 색인지. now는 { p: 시간, w: 날씨 }
function look(k, now) {
  if (k >= LAND.length) {
    const S = SPACE[spot(k) - LAND.length];
    return { ...S, sky: S.sky[0], stops: S.sky, p: 'space', w: 'clear', stars: S.kind !== 'fort', lamp: 0, paint: c => c, bloom: c => c };
  }
  const A = LAND[k], H = HOUR[now.p], w = now.w, night = now.p === 'night';
  const dull = { clear: 0, cloud: .45, rain: .8, snow: .55, storm: .95 }[w];
  const paint = c => mix(mix(c, H.tint, H.t), H.grey, dull * .34), stops = H.sky.map((c, i) => mix(c, mix(H.grey, '#ffffff', now.p === 'day' || now.p === 'dawn' ? i * .1 : i * .05), dull));
  return {
    kind: A.kind, sky: stops[0], stops, sun: H.sun, glow: H.glow, at: H.at, ink: H.ink, line: H.line, p: now.p, w, paint,
    // 꽃은 밤에도 불빛을 받아 덜 어두워진다
    bloom: c => mix(mix(c, H.tint, H.t * .5), H.grey, dull * .3),
    far: mix(paint(A.far), stops[now.p === 'dusk' ? 1 : 2], now.p === 'dusk' ? .35 : .15), wall: A.wall.map(paint), roof: A.roof.map(paint), soil: paint(w === 'snow' ? '#f6fafd' : A.soil),
    ground: mix(A.ground, night || now.p === 'dusk' ? '#0a0c1c' : '#ffffff', night ? .5 : now.p === 'dusk' ? .2 : 0),
    stars: night && w === 'clear', lamp: night ? .78 : now.p === 'dusk' ? .6 : now.p === 'dawn' ? .22 : 0
  };
}

const Land = {
  // 800×500 밑그림의 자리를 400×250 칸으로 바꿔 놓는다. 큰 도트 하나가 두 칸이라 밑그림 자리는 모두 4의 배수다
  img: (n, x = 0, y = 0, w = 800, h = 500, cls = '', more = '') => dot(n, [x / 2 - 200, 250 - (y + h) / 2, w / 2, h / 2], cls, more),

  // 동네 k의 하늘 그림 이름
  sky: (k, now) => k >= LAND.length ? 'sky_' + spot(k) : (now.w === 'clear' ? 'sky_' : 'skyd_') + now.p,
  // 그림 위로 이어지는 하늘색. 천둥 칠 때는 .world.storm만큼 어둡게
  top: (k, now) => mix(SKYTOP[Land.sky(k, now)], '#000000', k < LAND.length && now.w === 'storm' ? .24 : 0),

  back(k, now) {
    const L = look(k, now), img = Land.img, p = L.p, w = L.w, space = p === 'space', n = spot(k);
    let o = img(Land.sky(k, now));
    if (L.stars) o += dot('stars', [-200, 250, 400, 250], 'stars high');
    if (!space) {
      if (L.stars) o += img('stars', 0, 0, 800, 500, 'stars');
      if (w === 'clear' || w === 'cloud') { const [x, y] = L.at; o += img(p === 'night' ? 'moon' : 'sun_' + p, x - 200, y - 200, 400, 400, p === 'day' || p === 'night' ? 'orb' : '', w === 'cloud' ? 'opacity:.4' : ''); }
      // 가운데는 돈 글자 자리라 구름을 두지 않는다
      const t = w === 'clear' ? p : p === 'day' || p === 'dawn' ? 'dull' : 'dark';
      if (t !== 'night') CLOUD[w === 'clear' ? 'clear' : 'dull'].forEach((c, i) => { o += dot(`cloud_${t}${i}`, c, i % 2 ? 'drift slow' : 'drift'); });
      if (t !== 'night') CLOUD[w === 'clear' ? 'clear' : 'dull'].slice(0, 2).forEach(([, , cw, ch], i) => { o += dot(`cloud_${t}${i}`, [i ? 108 - cw : -108, 0, cw, ch], (i ? 'drift ' : 'drift slow ') + (w === 'clear' ? 'high' : 'high big'), `bottom:calc(var(--dot)*${i ? `(var(--h2) - ${ch})` : 'var(--h1)'})`); });
    }
    // 땅은 아래로 뒤집어 한 장 더 이어 붙인다. 화면이 길 때 보인다
    const g = space ? 'land_' + n : `${w === 'snow' ? 'snow' : 'land'}_${n}_${p}`;
    o += img(g, 0, 0, 800, 500, 'land') + img(g, 0, 500, 800, 500, 'land under');
    if (L.kind === 'ferry') o += img('ferry_' + p, 0, 240, 128, 116, 'ferry') + img('dock_' + p, 28, 236, 772, 176, 'land');
    if (L.kind === 'sea') o += img('boat_' + p, 112, 300, 64, 72, 'sail') + img('wave_' + p, -60, 372, 920, 44, 'wave') + img('front_' + p, 160, 256, 640, 164, 'land');
    if (L.kind === 'peaks') o += img('mist_' + p, -120, 240, 1040, 88, 'drift slow');
    if (L.kind === 'market') o += img('steam', 0, 0, 800, 500, 'steam');
    if (L.kind === 'heaven') o += img('island', 612, 168, 200, 132, 'sail');
    if (w === 'rain' || w === 'storm') o += img('pool_' + p, 100, 424, 420, 64);
    return `<div class="world ${w}">${o}</div>`;
  }
};

// ───── art ─────
// 한푼이와 옷, 자리, 물건, 아이콘. 그림은 '게임 그림도구'에서 도트로 찍어 pic 폴더에 담아 두었다.
// 세상은 400×250 칸이고 그림의 큰 도트 하나는 두 칸이다. 그래서 자리와 크기는 모두 짝수다. 한 칸의 크기(--dot)는 ui.js의 fit()이 정한다.

// 그림 한 장을 [왼쪽, 바닥에서의 높이, 가로, 세로] 칸에 놓는다. 기준은 화면 가운데 바닥
const dot = (n, [x, y, w, h], cls = '', more = '') => `<img class="d ${cls}" src="${pic(`${n}`)}" alt="" draggable="false" style="--x:${x};--y:${y};--w:${w};--h:${h};${more}">`;

// ── 자리 ── 바닥은 화면 아래에서 FLOOR칸 위. LIFT는 자리마다 한푼이가 앉는 높이
const FLOOR = 12, LIFT = [8, 14, 26, 28];

// ── 산 능력이 옆에 놓이는 물건 ── 바닥 가운데의 자리
const SPOT = { 5: [-92, 38], 7: [-62, 44], 4: [98, 60], 6: [98, 34], 8: [72, 68], 1: [-100, 14], 2: [-78, 10], 3: [-58, 8], 9: [104, 12] };

// cat.webp에서 한 칸을 오려 쓴다
const at = n => { const i = CELL.indexOf(n); return [i % 6, i / 6 | 0]; };
const cell = (n, cls = '') => { const [c, r] = at(n); return c < 0 ? '' : `<i class="c ${cls}" style="--c:${c};--r:${r}"></i>`; };

const Art = {
  wide: 1,   // 화면이 넓으면 물건을 옆으로 벌려 놓는다

  // 몸, 옷, 머리를 층으로 겹쳐서 옷이 팔과 귀 사이로 자연스럽게 들어간다. h는 숨 쉴 때 같이 움직이는 머리 쪽
  cat(w, nap) {
    const on = (s, cls) => w.map(i => cell(s + i, cls)).join('');
    if (nap) return cell('nap') + on('bed') + cell('naphead', 'h') + on('naphat', 'h');
    const neck = on('neck'), body = on('body');
    return on('back', 'h') + cell('tail0', 'tail') + cell('body') + body + neck + cell('head', 'h') + cell('face0', 'h face') + (neck || body ? '' : cell('ribbon')) + on('glass', 'h') + on('head', 'h');
  },

  // 바가지 안의 엽전은 번 돈의 자릿수만큼 쌓인다
  can(n) {
    let c = '';
    for (let i = 0; i < Math.min(n, 21); i++) {
      const row = i < 6 ? 0 : i < 11 ? 1 : i < 15 ? 2 : i < 18 ? 3 : i < 20 ? 4 : 5, first = [0, 6, 11, 15, 18, 20][row], many = [6, 5, 4, 3, 2, 1][row];
      c += dot('coin', [2 * Math.floor((i - first - (many - 1) / 2) * 3 - 2), 14 + row * 4, 10, 8]);
    }
    return c + dot('can', PIC.can);
  },

  // 한푼이 옆에 쌓이는 물건. 25레벨이면 왕관, 100레벨이면 반짝이가 붙는다. 작은 것들은 한푼이 앞쪽 바닥에 놓인다
  props(g, fresh, front) {
    const one = (n, x, y, lv, i) => {
      const [l, b, w, h] = PIC[n], X = 2 * Math.round(x * Art.wide / 2), top = y + b + h;
      const crown = lv >= 25 ? dot('crown', [X - 8, top - 2, 16, 10]) : '';
      const shine = lv >= 100 ? [[l - 4, h * .8], [l + w - 6, h * .5], [l + 2, h * .15]].map(([a, c], k) => dot('spark', [X + a, 2 * Math.round((y + b + c) / 2), 10, 10], 'shine', `animation-delay:${-k * .6}s`)).join('') : '';
      return `<div${fresh?.has(i) ? ' class="new"' : ''}>${dot(n, [X + l, y + b, w, h])}${crown}${shine}</div>`;
    };
    const o = (front ? [1, 2, 3, 9] : [7, 5, 8, 4, 6]).filter(i => g[i]).map(i => one('prop' + i, ...SPOT[i], g[i], i));
    // 용궁은 문으로 열린다. 세 개까지만 보인다
    if (!front) [[-100, 94], [104, 128], [-84, 116]].forEach(([x, y], n) => { const i = 10 + n; if (g[i]) o.push(one('propdoor', x, y, g[i], i)); });
    return o.join('');
  },

  chair: (s, front) => front ? dot('lap' + s, PIC['lap' + s], 'sign') + dot('cap' + s, PIC['cap' + s], 'cap') : dot('seat' + s, PIC['seat' + s]),
  cloth: i => `<img src="${pic(`cloth${i}`)}" alt="">`,
  skill: i => `<img src="${pic(`skill${i}`)}" alt="">`,
  icon: i => `<img src="${pic(`icon${Math.min(i, 10)}`)}" alt="">`,
  // 곧 쓸 그림을 미리 받아 둔다
  warm(s) { for (const n of ['coin', 'coin1', 'bub', 'gourd', 'flags', 'jackpot', 'bang', 'bags', 'car', 'umbrella', 'crown', 'icon2', 'hp1', 'hp0', ...[s, s + 1].filter(x => x < 4).flatMap(x => ['seat' + x, 'lap' + x])]) new Image().src = `${pic(`${n}`)}`; }
};

// ───── song ─────
// 배경 음악과 효과음. 녹음 파일 없이 그 자리에서 연주한다.
// 멜로디는 정해져 있고, 악기와 반주와 쉬는 자리가 매번 달라져서 똑같이 되풀이되지 않는다.

const hz = n => 440 * 2 ** ((n - 69) / 12);

// 도 레 파 솔 라, 다섯 음만 쓴다. 어떤 음이 겹쳐도 부딪히지 않는다
// 화음: [낮은 줄, 위에 쌓는 음]. 숫자는 피아노 건반 번호(가운데 도 = 60)
const CHORD = {
  F: [41, [60, 65, 69, 72]], Dm: [38, [57, 62, 65, 69]], C: [36, [60, 62, 67, 72]], Am: [33, [57, 60, 62, 67]], Gs: [43, [55, 62, 65, 67]]
};

// 여덟 도막 덩어리. 한 도막은 여섯 자리(굿거리장단의 절반), 화음은 도막마다 하나. 가락은 [자리, 음]
const PART = {
  A: { c: 'F C Dm Dm F Dm C F', m: [
    [0, 69], [2, 72], [3, 74], [5, 72], [6, 69], [9, 67], [12, 65], [14, 67], [15, 69], [17, 67], [18, 62],
    [24, 69], [26, 72], [27, 74], [29, 77], [30, 74], [32, 72], [33, 69], [36, 67], [38, 69], [39, 72], [41, 69], [42, 67], [45, 65]] },
  B: { c: 'Dm F Dm Am Dm F Gs F', m: [
    [0, 77], [3, 74], [5, 72], [6, 74], [9, 72], [12, 69], [14, 72], [15, 74], [17, 72], [18, 69], [21, 67],
    [24, 77], [26, 79], [27, 77], [29, 74], [30, 72], [32, 74], [33, 69], [36, 67], [38, 69], [39, 72], [41, 67], [42, 65]] },
  E: { c: 'Dm Dm Gs Dm Dm Am Gs Dm', m: [
    [0, 69], [3, 74], [6, 72], [8, 74], [9, 69], [12, 67], [14, 69], [15, 65], [18, 62],
    [24, 65], [26, 67], [27, 69], [30, 72], [32, 69], [33, 67], [36, 65], [38, 67], [39, 62], [42, 62]] },
  // 대금 독주: 길게 부는 음
  S: { c: 'F F Dm C F Dm Am C', solo: 1, m: [[0, 74], [5, 77], [6, 72], [12, 69], [15, 72], [18, 67], [24, 65], [27, 69], [30, 74], [36, 72], [39, 69], [42, 67]] },
  // 숨 고르기: 가락 없이 반주와 가끔 떨어지는 음만
  R: { c: 'F F Dm Dm F C Dm Gs', m: [] }
};
const FORM = ['A', 'A', 'B', 'S', 'R', 'E', 'B', 'R', 'S', 'A', 'E', 'R'];

// 시간마다 다른 분위기: 빠르기(한 박은 세 자리), 조옮김, 가락 악기, 반주, 장구, 깔리는 소리
const MOOD = {
  dawn: { bpm: 47, key: 0, lead: 'flute', comp: 'arp', drum: 0, pad: 1 },
  day: { bpm: 57, key: 2, lead: 'string', comp: 'beat', drum: .8, pad: .7 },
  dusk: { bpm: 50, key: -2, lead: 'string', comp: 'arp', drum: .5, pad: .9 },
  night: { bpm: 43, key: -3, lead: 'flute', comp: 'arp', drum: 0, pad: 1.1 },
  space: { bpm: 41, key: -5, lead: 'string', comp: 'thin', drum: 0, pad: .9 }
};

const Song = {
  ctx: null, music: .6, effect: .5,
  mood: 'day', air: 'clear', spot: '', hot: false,
  at: 0, step: 0, part: -1, shift: 0, take: null, log: null,

  load() { try { const o = JSON.parse(localStorage.getItem('jupsyo:sound')); for (const k of ['music', 'effect']) if (o?.[k] >= 0 && o[k] <= 1) Song[k] = o[k]; } catch {} },
  save() { try { localStorage.setItem('jupsyo:sound', JSON.stringify({ music: Song.music, effect: Song.effect })); } catch {} },
  // 귀는 작은 소리에 민감해서 제곱으로 맞춘다
  level() { if (!Song.ctx) return; const t = Song.ctx.currentTime; Song.bus.gain.setTargetAtTime(Song.music ** 2 * 1.5, t, .08); Song.fx.gain.setTargetAtTime(Song.effect ** 2 * 1.8, t, .05); },

  // 브라우저는 사람이 한 번 누른 뒤에만 소리를 허락한다
  wake() {
    if (document.hidden) return;
    if (!Song.ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      try { Song.open(new A({ latencyHint: 'interactive' })); } catch { return; }
      Song.level(); setInterval(() => Song.run(), 60);
    }
    // 멈추는 중일 때는 아직 'running'이라서, 상태를 보지 않고 늘 켠다
    Song.ctx.resume().catch(() => {});
  },
  rest() { Song.ctx?.suspend().catch(() => {}); },

  open(c) {
    Song.ctx = c;
    const gain = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    const end = c.createDynamicsCompressor();
    end.threshold.value = -14; end.ratio.value = 5; end.attack.value = .004; end.release.value = .25; end.connect(c.destination);
    Song.bus = gain(0, end); Song.fx = gain(0, end);
    // 비 오는 날은 창문 너머처럼 부드럽게 들린다
    Song.soft = c.createBiquadFilter(); Song.soft.type = 'lowpass'; Song.soft.frequency.value = 7000; Song.soft.connect(Song.bus);
    // 울림: 잦아드는 잡음을 겹쳐 작은 방처럼
    const n = c.sampleRate * 2.6 | 0, b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let last = 0; for (let i = 0; i < n; i++) { last += ((Math.random() * 2 - 1) - last) * .35; d[i] = last * (1 - i / n) ** 3.2; } }
    const room = c.createConvolver(); room.buffer = b; room.connect(Song.soft);
    Song.room = gain(.5, room); Song.dry = gain(.8, Song.soft);
    const echo = c.createDelay(2), back = gain(.3, echo); echo.delayTime.value = .42; echo.connect(back); echo.connect(gain(.5, Song.soft)); echo.connect(gain(.35, room));
    Song.echo = gain(.35, echo);
    // 배경 소리(비, 파도, 바람)
    const z = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = z.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    Song.noise = z;
    const src = c.createBufferSource(); src.buffer = z; src.loop = true;
    Song.hiss = c.createBiquadFilter(); Song.hiss.type = 'lowpass'; Song.hiss.frequency.value = 900;
    Song.bed = gain(0, Song.bus); src.connect(Song.hiss); Song.hiss.connect(Song.bed); src.start();
    Song.string_(c);
    Song.at = c.currentTime + .15; Song.step = 0; Song.part = -1; Song.wind = -1; Song.bird = Song.at + 5;
  },

  // ── 악기 ──
  ring(t, f, vol, list, out) {
    for (const [m, v, len] of list) {
      if (f * m > 9000) continue;
      const o = Song.ctx.createOscillator(), g = Song.ctx.createGain();
      o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .005); g.gain.exponentialRampToValueAtTime(.00008, t + len);
      o.connect(g); for (const x of out) g.connect(x);
      o.start(t); o.stop(t + len + .02);
    }
  },
  // 가야금 줄: 뜯은 줄이 스스로 잦아드는 모습을 계산해 둔다. 높이가 다른 다섯 줄
  string_(c) {
    Song.silk = [45, 53, 60, 67, 74].map(n => {
      const R = c.sampleRate, N = Math.round(R / hz(n) - .5), len = R * 2.6 | 0, b = c.createBuffer(1, len, R), d = b.getChannelData(0), cut = N * .14 | 0;
      let seed = n * 7919, a = 0, top = 0; const r = () => (seed = (seed * 48271 + 11) % 2147483647) / 1073741823.5 - 1;
      for (let i = 0; i < N; i++) { a += ((i < cut ? 1 : -cut / (N - cut)) + r() * .22 - a) * .5; d[i] = a; }
      const g = 10 ** (-3 * N / (R * (3.1 - (n - 45) * .035)));
      for (let i = N; i < len; i++) d[i] = g * .5 * (d[i - N] + d[Math.max(0, i - N - 1)]);
      for (const x of d) top = Math.max(top, Math.abs(x));
      for (let i = 0; i < len; i++) d[i] = d[i] / top * Math.min(1, i / 24, (len - i) / (R * .3));
      return [R / (N + .5), b];
    });
  },
  // 뜯기. len이 길면 손으로 줄을 흔들어(농현) 음이 떨리고, 0보다 작으면 바로 짚어 짧게 끊는다
  string(t, n, v, out, len = 0) {
    const c = Song.ctx, f = hz(n), [f0, b] = Song.silk.reduce((a, x) => Math.abs(Math.log(x[0] / f)) < Math.abs(Math.log(a[0] / f)) ? x : a), s = c.createBufferSource(), g = c.createGain(), end = len < 0 ? .75 : 2.5 * f0 / f;
    s.buffer = b; s.playbackRate.value = f / f0; g.gain.value = v * 1.5; s.connect(g); for (const x of out) g.connect(x);
    if (len < 0) g.gain.setTargetAtTime(0, t + .1, .11);
    s.detune?.setValueAtTime(14, t); s.detune?.linearRampToValueAtTime(0, t + .06);
    if (len > .8 && s.detune) {
      const w = c.createOscillator(), d = c.createGain(); w.frequency.value = 4.6; d.gain.setValueAtTime(0, t + .22); d.gain.linearRampToValueAtTime(26, t + .6); d.gain.linearRampToValueAtTime(8, t + Math.min(end, len + .6));
      w.connect(d); d.connect(s.detune); w.start(t); w.stop(t + end);
    }
    s.start(t); s.stop(t + end);
  },
  // 대금: 숨소리가 섞이고, 아래에서 밀어 올린 뒤 천천히 떤다
  flute(t, n, v, out, len = .9) {
    const c = Song.ctx, f = hz(n), g = c.createGain(), q = c.createBiquadFilter(), w = c.createOscillator(), d = c.createGain(), air = c.createBufferSource(), aq = c.createBiquadFilter(), ag = c.createGain(), on = Math.max(.35, len * .96), end = t + on + .34;
    q.type = 'lowpass'; q.frequency.value = Math.min(5200, f * 4.5); q.connect(g); for (const x of out) g.connect(x);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .62, t + .09); g.gain.linearRampToValueAtTime(v * .5, t + on * .6); g.gain.setTargetAtTime(0, t + on, .085);
    w.frequency.value = 4.9; d.gain.setValueAtTime(0, t); d.gain.setValueAtTime(0, t + Math.min(.4, on * .5)); d.gain.linearRampToValueAtTime(on > .7 ? 24 : 7, t + on); w.connect(d); w.start(t); w.stop(end);
    for (const [m, a, type] of [[1, 1, 'sine'], [2, .2, 'sine'], [1, .22, 'triangle'], [3, .06, 'sine']]) {
      const o = c.createOscillator(), h = c.createGain(); o.type = type; o.frequency.value = f * m; h.gain.value = a; o.detune.setValueAtTime(-65, t); o.detune.linearRampToValueAtTime(0, t + .13); d.connect(o.detune); o.connect(h); h.connect(q); o.start(t); o.stop(end);
    }
    air.buffer = Song.noise; aq.type = 'bandpass'; aq.frequency.value = f * 2; aq.Q.value = 1.6; ag.gain.setValueAtTime(.34, t); ag.gain.linearRampToValueAtTime(.12, t + .16); air.connect(aq); aq.connect(ag); ag.connect(q); air.start(t, Math.random() * 1.2, end - t); air.stop(end);
  },
  // 방울과 편종
  box(t, n, v, out) { Song.ring(t, hz(n + 12), v * .8, [[1, 1, 2.1], [2, .2, 1.1], [2.76, .12, .7], [5.4, .04, .2]], out); },
  // 징
  gong(t, v, out) { Song.ring(t, 138, v, [[1, 1, 3], [1.52, .5, 2.2], [2.02, .42, 1.8], [2.74, .26, 1.2], [3.9, .12, .7]], out); },
  pad(t, notes, len, v) {
    const c = Song.ctx, g = c.createGain(), q = c.createBiquadFilter();
    q.type = 'lowpass'; q.frequency.value = 760; q.connect(g); g.connect(Song.room); g.connect(Song.dry);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(1.3, len * .5)); g.gain.setValueAtTime(v, t + len); g.gain.linearRampToValueAtTime(0, t + len + 1.4);
    for (const n of notes) for (const d of [-5, 5]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(n); o.detune.value = d; o.connect(q); o.start(t); o.stop(t + len + 1.45); }
  },
  bass(t, n, len, v) {
    const c = Song.ctx, o = c.createOscillator(), h = c.createOscillator(), hg = c.createGain(), g = c.createGain();
    o.frequency.value = hz(n); h.frequency.value = hz(n + 12); hg.gain.value = .3; h.connect(hg); hg.connect(g); o.connect(g); g.connect(Song.dry);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(v * .4, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len);
    for (const x of [o, h]) { x.start(t); x.stop(t + len + .02); }
  },
  hush(t, type, f, len, v, out = Song.dry) {
    const c = Song.ctx, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain();
    s.buffer = Song.noise; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(q); q.connect(g); g.connect(out); s.start(t, Math.random() * 2); s.stop(t + len + .02);
  },
  slide(t, a, b, len, v, out, type = 'sine') {
    const c = Song.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.012, len / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); for (const x of out) g.connect(x); o.start(t); o.stop(t + len + .02);
  },

  // ── 연주 ── 앞으로 0.35초 안에 칠 음을 미리 적어 둔다
  run() {
    const c = Song.ctx;
    if (c.state !== 'running') return;
    if (!Song.music) { Song.at = c.currentTime + .1; return; }
    // 멈췄다 돌아오면 밀린 음을 한꺼번에 치지 않는다
    if (Song.at < c.currentTime - .2) Song.at = c.currentTime + .1;
    while (Song.at < c.currentTime + .35) Song.beat();
    Song.nature(c.currentTime);
  },
  // 여덟 도막마다 이번에는 어떻게 칠지 새로 정한다
  deal() {
    const M = Song.M = MOOD[Song.mood], pick = a => a[Math.random() * a.length | 0];
    Song.part = (Song.part + 1) % FORM.length;
    if (Song.part === 0) Song.shift = pick([0, 0, 2, -2, 3]);
    Song.take = {
      lead: PART[FORM[Song.part]].solo ? 'flute' : Math.random() < .7 ? M.lead : pick(['string', 'string', 'flute']), comp: Math.random() < .7 ? M.comp : pick(['arp', 'beat', 'thin']),
      third: Math.random() < .35, skip: pick([0, .06, .14]), drum: Math.random() < .75, late: Math.random() * .014, grace: pick([.08, .16, .26]),
      arp: pick([[0, 2, 3, 1, 3, 2], [0, 1, 2, 3, 2, 1], [0, 2, 1, 3, 1, 2]])
    };
  },
  beat() {
    if (Song.step % 48 === 0) Song.deal();
    // 시간이 바뀌어도 부르던 덩어리는 끝까지 부르고 바꾼다
    const M = Song.M, k = Song.take, P = PART[FORM[Song.part]], s = Song.step % 48, e = s % 6, j = s % 12, hot = Song.hot;
    P.list ??= P.c.split(' ');
    const name = P.list[s / 6 | 0], [root, up] = CHORD[name], key = M.key + Song.shift, unit = 20 / (M.bpm * (hot ? 1.5 : 1));
    const human = () => Math.random() * .014, t = Song.at, V = () => .85 + Math.random() * .3;
    const wide = [Song.dry, Song.room], far = [Song.dry, Song.room, Song.echo];
    Song.now = [name, key];
    const note = (who, how, at, n, v, out, len) => { Song[how](at, n + key, v, out, len); Song.log?.push([who, at, n, name, n + key]); };

    // 낮은 줄과 깔리는 소리
    if (e === 0) {
      if (s === 0 || P.list[s / 6 | 0] !== P.list[(s / 6 | 0) - 1]) Song.pad(t, up.map(n => n + key), (P.list[(s / 6 | 0) + 1] === name ? 12 : 6) * unit, .02 * M.pad);
      const low = root + key + (root < 38 ? 12 : 0); Song.string(t, low, .15 * V(), wide); Song.bass(t, low, unit * 5, .06);
      Song.log?.push(['bass', t, root, name, root + key]);
    }

    // 반주: 줄을 차례로 뜯거나, 장단에 맞춰 짧게
    if (k.comp === 'arp' || hot) { if (e || hot) note('comp', 'string', t + human(), up[k.arp[e]] + (hot ? 12 : 0), .055 * V(), wide); }
    else if (k.comp === 'beat') { if (e === 2 || e === 3 || (e === 5 && Math.random() < .5)) [up[1], up[2]].forEach((n, i) => note('comp', 'string', t + i * .03 + human(), n, (e === 3 ? .055 : .04) * V(), wide)); }
    else if (e === 3) note('comp', 'string', t + human(), up[Math.random() * 4 | 0], .05 * V(), far);

    const i = P.m.findIndex(x => x[0] === s), m = P.m[i];
    if (m && (e === 0 || Math.random() >= k.skip)) {
      const len = ((P.m[i + 1]?.[0] ?? 48) - s) * unit, v = (k.lead === 'flute' ? .15 : .21) * V() * (e % 3 ? .84 : 1), at = t + k.late + human();
      // 꾸밈음: 윗음을 살짝 스치고 내려온다
      if (k.lead === 'string' && e % 3 === 0 && Math.random() < k.grace) { const g = { 62: 65, 65: 67, 67: 69, 69: 72, 72: 74, 74: 77, 77: 79, 79: 81 }[m[1]]; note('grace', 'string', at, g, v * .45, wide); note('lead', 'string', at + .085, m[1], v, far, len); }
      else note('lead', k.lead, at, m[1], v, far, Math.min(len, 2.6));
      // 가끔 아래에 화음 하나를 겹쳐 둘이 부르게
      if (k.third && e === 0) { const low = up.filter(n => m[1] - n >= 3 && m[1] - n <= 12).pop(); if (low) note('lead', 'string', t + k.late + .03, low, v * .45, wide); }
    }
    // 쉬는 덩어리에서는 방울이 별처럼 드문드문
    if (!P.m.length && Math.random() < .2) note('star', Math.random() < .5 ? 'box' : 'string', t + human(), up[Math.random() * 4 | 0] + (Math.random() < .4 ? 12 : 0), .07 * V(), far);

    // 장구: 덩 기덕 쿵 더러러러
    if ((M.drum && k.drum) || hot) {
      const d = hot ? 1.3 : M.drum, low = v => Song.slide(t, 128, 66, .24, v * d, [Song.dry, Song.room]), high = (at, v) => { Song.hush(at, 'bandpass', 1500, .075, v * d, Song.room); Song.slide(at, 430, 330, .05, v * .5 * d, [Song.dry]); };
      if (j === 0) { low(.15); high(t, .06); }
      if (j === 3) { high(t - .07 > Song.ctx.currentTime ? t - .07 : t, .03); high(t + .01, .055); }
      if (j === 6) low(.12);
      if (j === 9 || (j > 9 && (hot || Math.random() < .55))) high(t, j === 9 ? .045 : .026);
      if (hot && j % 3 === 2) low(.07);
    }
    Song.at += unit; Song.step++;
  },

  // ── 자연 소리 ── 비, 파도, 바람은 계속 깔리고 새와 풀벌레는 가끔
  nature(t) {
    const wet = Song.air === 'rain' || Song.air === 'storm', sea = Song.spot === 'sea' || Song.spot === 'ferry', cold = Song.spot === 'peaks' || Song.air === 'snow', space = Song.mood === 'space';
    const want = space ? 0 : wet ? .05 : sea ? .04 + .03 * Math.sin(t * .55) : cold ? .02 + .012 * Math.sin(t * .4) : 0;
    Song.bed.gain.setTargetAtTime(want, t, .8);
    Song.hiss.frequency.setTargetAtTime(wet ? 2300 : sea ? 520 + 260 * Math.sin(t * .55) : 420, t, .8);
    Song.soft.frequency.setTargetAtTime(wet ? 3200 : 7000, t, 1.5);
    if (t < Song.bird) return;
    const out = [Song.room, Song.dry];
    if (space || wet || cold || Song.hot) { Song.bird = t + 6; return; }
    if (Song.mood === 'night' || Song.mood === 'dusk') {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) Song.slide(t + .1 + i * .34 + j * .045, 4150, 4300, .03, .0042, out);
      Song.bird = t + 3 + Math.random() * 6;
    } else {
      const f = 2100 + Math.random() * 900, n = 2 + Math.random() * 3 | 0;
      for (let i = 0; i < n; i++) Song.slide(t + .1 + i * .17, f * (1 + i * .06), f * (i % 2 ? .82 : 1.25), .09, .009, out);
      Song.bird = t + 9 + Math.random() * 14;
    }
  },

  // ── 효과음 ── 누르는 소리도 지금 흐르는 코드의 음이라 음악과 어울린다
  last: 0, walk: 3,
  tune(i) { const [name, key] = Song.now || ['F', 2], up = CHORD[name][1]; return up[(i % 4 + 4) % 4] + 12 * Math.floor(i / 4) + key; },
  play(what) {
    const c = Song.ctx;
    if (!c || c.state !== 'running' || !Song.effect) return;
    const t = c.currentTime + .004, out = [Song.fx], up = (list, gap, v, how = 'string') => list.forEach((n, i) => Song[how](t + i * gap, Song.tune(n), v, out));
    if (what === 'tap') {
      if (t - Song.last < .055) return;
      Song.last = t; Song.walk = Math.max(3, Math.min(9, Song.walk + (Math.random() * 3 | 0) - 1));
      Song.string(t, Song.tune(Song.walk), .1, out, -1);
    } else if (what === 'buy') up([4, 7], .07, .16);
    else if (what === 'pop') { Song.slide(t, 380, 1250, .09, .16, out); up([8, 9, 11], .06, .09, 'box'); }
    else if (what === 'coin') { for (const [at, f] of [[0, 2600], [.07, 3150], [.13, 2850], [.22, 3400]]) Song.ring(t + at, f, .028, [[1, 1, .16], [1.48, .6, .1], [2.3, .3, .06]], out); up([4, 6, 7, 9, 10], .06, .11); }
    else if (what === 'fever') { Song.gong(t, .09, out); up([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], .05, .11); }
    else if (what === 'joy') { up([4, 5, 6, 8], .13, .11, 'box'); up([0, 2, 4], .05, .12); }
    else if (what === 'ring') up([8, 9, 8, 10], .16, .075, 'box');
  }
};

// ───── ui ─────
{
  const $ = id => document.getElementById(id);
  const KEY = 'jupsyo:v1';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const app = $('app'), scene = $('scene'), cat = $('cat'), fx = $('fx'), box = $('box');
  const put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const pick = a => a[Math.random() * a.length | 0];
  let many = 1, tab = 'gen', shown = '', rows = [], idle = 0, slow = 0, saved = 0, seen = 0;

  // ── 도트 칸 ── 세상 한 칸(--dot)이 기기 화소 몇인지 정한다. 그림의 큰 도트는 두 칸이니 반 칸 단위로 떨어지면 또렷하다
  const root = document.documentElement, FONT = { have: 12, unit: 12, title: 12, place: 10, say: 10, name: 10, cost: 10, tab: 10, text: 15, long: 10 };
  function type() {
    // 글꼴이 그려진 크기의 배수에 가까우면 거기에 맞춘다
    const css = getComputedStyle(root), z = devicePixelRatio || 1;
    for (const [k, n] of Object.entries(FONT)) {
      const want = parseFloat(css.getPropertyValue('--w-' + k)), got = Math.max(1, Math.round(want * z / n)) * n / z;
      root.style.setProperty('--' + k, (Math.abs(got / want - 1) <= .13 ? got : want) + 'px');
    }
  }
  const gourd = { x: 0, y: 0, u: 2, left: 0, t: -1, n: 0 };   // 피버타임의 박: 자리와, 나온 뒤 흐른 시간
  function fit() {
    type();
    const z = devicePixelRatio || 1, r = scene.getBoundingClientRect(), W = r.width, H = r.height;
    if (!W || !H) return;
    scene.classList.remove('squat');
    let room = (H - $('speed').getBoundingClientRect().bottom + r.top) * z; const full = Math.max(W / 400, H / 250) * z;   // 한푼이 머리 위로 글자 자리를 비운다
    const low = W * z / 400, high = Math.min(room / 164, W * z / (app.classList.contains('wide') ? 216 : 230));   // 그림 폭이 모자라지 않게, 한푼이와 물건이 안 잘리게
    if (low * 164 > room) { scene.classList.add('squat'); room = (H - 4) * z; }   // 폭을 채우면 한푼이가 글자에 닿는 화면(눕힌 폰)
    let d = Math.max(Math.min(Math.round(full * 2), Math.floor(high * 2)), Math.ceil(low * 2 - .01), 1) / 2;
    if (d > Math.max(high, .5) || d < Math.min(full, high) * .78) d = Math.max(low, Math.min(full, high));   // 딱 떨어지는 크기가 없으면 소수로
    const px = d / z, ox = Math.round((r.left + W / 2) * z) / z - r.left, base = r.bottom - Math.round(r.bottom * z) / z, u = px * 2, left = Math.ceil(ox / u), cv = $('fall');
    // 위아래로 길면 땅을 넓혀 한푼이를 조금 올리고, 그래도 남는 하늘에는 구름이나 별을 띄운다
    const tall = H / px, lift = Math.max(0, Math.min(26, 2 * Math.floor((tall - 290) * .08))), free = Math.floor(tall - lift - 250 - (H - room / z) / px);
    for (const [k, v] of [['--dot', px], ['--ox', ox], ['--base', base], ['--oy', base + lift * px], ['--head', H - room / z]]) scene.style.setProperty(k, v + 'px');
    scene.classList.toggle('tall', free >= 50); scene.classList.toggle('taller', free >= 100);
    scene.style.setProperty('--h1', 250 + 2 * Math.round(free * .05)); scene.style.setProperty('--h2', 244 + 2 * (free >> 1));
    const cols = left + Math.ceil((W - ox) / u), lines = Math.ceil(H / u) + 1;
    if (cv.width !== cols || cv.height !== lines) { cv.width = cols; cv.height = lines; }
    cv.style.left = ox - left * u + 'px'; cv.style.width = cols * u + 'px'; cv.style.height = lines * u + 'px';
    const half = W / px / 2;   // 넓게 보일 때는 해와 달을 글자에서 떼어 놓고, 좁고 길면 잘리지 않게 안으로 들인다
    scene.style.setProperty('--far', free >= 50 ? Math.min(0, 2 * Math.round(half / 2 - 63)) : Math.max(0, 2 * Math.round((half - 120) * .275)));
    const wide = Math.max(1, Math.min(1.45, (W / px / 2 - 22) / 93));
    // 박을 매다는 줄: 글자 바로 밑에서 늘어진다. 위가 좁으면(옆으로 넓은 화면) 박을 한푼이 옆으로 비킨다
    const top = 2 * Math.floor((room / z / px - lift) / 2), x = top < 204 ? -2 * Math.round(Math.max(0, Math.min(78, half - 64)) / 2) * (scene.classList.contains('squat') ? -1 : 1) : 0;
    gourd.x = x; gourd.y = top - 2 * Math.round(Math.max(8, Math.min(36, top - 228)) / 2 + Math.max(0, top - 300) * .1); gourd.u = u; gourd.left = left;
    for (const [k, v] of [['--gx', x], ['--gy', gourd.y], ['--rope', gourd.y + 2 * Math.round(72 * (x + 200) / 400 * (200 - x) / 400)]]) scene.style.setProperty(k, v);
    if (Math.abs(wide - Art.wide) > .01) { Art.wide = wide; if (G.S) { pile = null; props(); } }
  }

  // ── 저장 ──
  let other = false;   // 다른 창에서 이 기록으로 놀고 있는지
  const save = () => { if (other) return; G.S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(G.S)); } catch {} };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };

  // ── 창 ──
  function ask(title, text, yes, no, rumor, sound) {
    $('sound').hidden = !sound;
    box.querySelector('h2').textContent = title;
    box.querySelector('p').textContent = text;
    $('rumor').hidden = !rumor; $('rumor').textContent = rumor || '';
    const [n, y] = box.querySelectorAll('button');
    n.textContent = no || ''; n.hidden = !no; y.textContent = yes;
    if (box.open) return Promise.resolve(false);
    box.showModal(); y.focus();
    return new Promise(done => {
      n.onclick = () => box.close('no'); y.onclick = () => box.close('yes');
      box.onclose = () => done(box.returnValue === 'yes');
      box.returnValue = '';
    });
  }

  // ── 소리 ── 처음 누를 때부터 난다. 화면을 가리면 멈춘다
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) addEventListener(e, () => Song.wake(), { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Song.rest(); else if (Song.ctx) Song.wake(); });
  for (const k of ['music', 'effect']) $(k).oninput = () => { Song[k] = $(k).value / 100; Song.level(); Song.save(); if (k === 'effect') Song.play('tap'); };

  // ── 한푼이 ──
  let mood = '', until = 0;
  let nap = false, faceNow = '', tailNow = '';
  const swap = (el, n) => { if (!el) return; const [c, r] = at(n); el.style.setProperty('--c', c); el.style.setProperty('--r', r); };
  function face(n, mad) {
    if (nap) { nap = false; clothes(); }
    cat.classList.toggle('mad', !!mad);
    if (n !== faceNow) { faceNow = n; swap(cat.querySelector('.face'), 'face' + n); }
  }
  function clothes() {
    cat.innerHTML = Art.cat(G.S.w, nap); faceNow = tailNow = '';
    $('suits').innerHTML = G.on.map(n => `<small>${SET[n][0]}</small>`).join('');
    scene.style.setProperty('--hat', G.S.w.some(i => WEAR[i][2] === 'head') && !nap ? 18 : 0);
  }
  function feel(m, ms) { mood = m; until = performance.now() + ms; }
  function look1(now) {
    if (mood && now > until) mood = '';
    if (!$('ring').hidden) face(now % 900 > 600 ? 5 : 4, true);
    else if (mood === 'joy' || G.S.f > 0) face(now % 360 < 240 ? 3 : 2);
    else if (mood === 'smile') face(2);
    else if (idle > 25) { if (!nap) { nap = true; cat.classList.remove('mad'); clothes(); } }
    else face(now % 4200 < 170 ? 1 : now % 9000 > 7600 ? 2 : 0);
    // 꼬리는 가끔 살랑, 신나면 계속 흔든다
    if (nap || calm) return;
    const fast = mood === 'joy' || G.S.f > 0, t = fast || now % 5200 < 1360 ? [0, 1, 0, 2][(now / (fast ? 110 : 170) | 0) % 4] : 0;
    if (t !== tailNow) { tailNow = t; swap(cat.querySelector('.tail'), 'tail' + t); }
  }
  let sayT = 0;
  function say(t, ms = 2200) { const s = $('say'); s.textContent = t; s.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => s.classList.remove('on'), ms); }

  // ── 튀는 글자와 동전 ──
  function fly(text, x, y, big) {
    if (fx.childElementCount > 46) return;
    const e = document.createElement('span');
    e.textContent = text; if (big) e.className = 'big';
    fx.append(e);
    const w = e.offsetWidth, W = scene.clientWidth;
    e.style.left = Math.max(4, Math.min(W - w - 4, x - w / 2)) + 'px'; e.style.top = y - 34 + 'px';
    e.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-24px)', opacity: 1, offset: .2 }, { transform: `translateY(${calm ? -14 : -84}px)`, opacity: 0 }], { duration: big ? 1500 : 850, easing: 'ease-out' }).onfinish = () => e.remove();
  }
  function coins(x, y, n) {
    if (calm) return;
    for (let i = 0; i < n && fx.childElementCount < 46; i++) {
      const e = document.createElement('i'), a = Math.random() * 2 - 1;
      fx.append(e); e.style.left = x - e.offsetWidth / 2 + 'px'; e.style.top = y - e.offsetHeight / 2 + 'px';
      e.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${a * 60}px,${-60 - Math.random() * 60}px)`, easing: 'ease-in' }, { transform: `translate(${a * 110}px,120px)`, opacity: .2 }], { duration: 600 + Math.random() * 250, easing: 'ease-out' }).onfinish = () => e.remove();
    }
  }

  // ── 누르기 ── 손가락 여러 개도 하나씩 센다
  function tap(x, y) {
    const woke = idle > 25;
    const got = G.tap(); Song.play('tap');
    idle = 0;
    feel(G.heat > .45 ? 'joy' : 'smile', 420);
    if (woke) say('깼어요! 다시 줍쇼');
    if (!calm) cat.animate([[2, 0], [-4, .3], [-2, .6], [0, .85], [0, 1]].map(([y, offset]) => ({ transform: `translateY(calc(var(--dot)*${y}))`, offset, easing: 'step-end' })), 190);
    fly('+' + coin(got), x + Math.random() * 56 - 28, y); coins(x, y, G.heat > .6 ? 2 : 1);
    head();
  }
  const hit = $('hit');
  hit.addEventListener('pointerdown', e => { if (e.button) return; const r = scene.getBoundingClientRect(); tap(e.clientX - r.left, e.clientY - r.top); });
  hit.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) tap(scene.clientWidth / 2, scene.clientHeight * .55); if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); });
  scene.addEventListener('contextmenu', e => e.preventDefault());

  // ── 하트 방울 ── 왼쪽에서 떠올라 오른쪽으로 사라진다
  let next = 12;
  function bubble(delay = 0) {
    const b = document.createElement('button'), W = scene.clientWidth, H = scene.clientHeight;
    b.type = 'button'; b.className = 'bub'; b.setAttribute('aria-label', '하트 방울 터뜨리기');
    b.innerHTML = '<i></i>'; b.style.top = H * (.34 + Math.random() * .2) + 'px';
    $('bubs').append(b);
    const w = b.offsetWidth, x = Math.random() * (W - w) | 0, still = [0, 1, 1, 0].map(o => ({ transform: `translateX(${x}px)`, opacity: o }));
    const go = b.animate(calm ? still : [{ transform: `translateX(${-w}px)` }, { transform: `translateX(${W}px)` }], { duration: Math.max(9000, Math.min(15000, W * 26)), delay, fill: 'backwards' });
    go.onfinish = () => b.remove();
    let done = false;
    b.onpointerdown = b.onclick = e => {
      // 손을 뗄 때 따라오는 click은 뒤에 겹친 방울을 또 터뜨리므로, 키보드로 누른 것만 받는다
      if (done || e.button || (e.type === 'click' && e.detail)) return;
      done = true; go.pause(); b.classList.add('pop'); setTimeout(() => b.remove(), 280);
      const q = b.getBoundingClientRect(), s = scene.getBoundingClientRect(), first = !G.S.fn;
      idle = 0; feel('joy', 700);
      const hot = G.pop(); Song.play('pop');
      fly('하트 +1', q.left - s.left + w / 2, q.top - s.top + 30);
      if (first && !hot) say(G.S.h === 1 ? `하트를 ${T.hearts}개 모으면…?` : `하트 ${G.S.h}개!`);
      hearts(); heat();
      if (e.type === 'click') hit.focus({ preventScroll: true });
    };
  }
  function hearts() {
    const el = $('hearts'), n = G.S.h;
    el.hidden = !n && !G.S.fn;
    if (el.dataset.n === String(n)) return;
    el.dataset.n = n; el.setAttribute('aria-label', `하트 ${T.hearts}개 중 ${n}개`);
    el.innerHTML = Array.from({ length: T.hearts }, (_, i) => `<img src="${pic(`hp${i < n ? 1 : 0}`)}" alt=""${i < n ? ' class="on"' : ''}>`).join('');
  }

  // ── 피버타임 ──
  let hot = false, rain = 0, rate = 0;
  function heat() {
    const on = G.S.f > 0;
    if (on === hot) return;
    hot = on; scene.classList.toggle('fever', on);
    Song.hot = on;
    if (on) { scene.classList.remove('boom'); rain = rate = 0; gourd.t = 0; gourd.n = 0; setTimeout(() => { if (hot) say('마구 누르세요!', 2600); }, calm ? 0 : 2700); } else { gourd.t = 0; say('후, 또 하트를 모아요'); }
    all();
  }
  // 박 터뜨리기: 만국기 줄에 박이 내려오고, 콩주머니 세 개에 금이 가다가 펑 터진다. 끝나면 줄째 올라간다
  const DROP = [-120, -84, -48, -20, 6, -4, 0], HIT = [420, 700, 980], BOOM = 1060;
  const shell = (n, x = 0, y = 0) => { $('shell').style.setProperty('--f', n); $('gourd').style.setProperty('--sx', x); $('bak').style.setProperty('--dy', y); };
  function bag(k) {
    const e = document.createElement('b'), H = scene.clientHeight, d = gourd.u / 2, side = k % 2 ? 1 : -1, x = scene.clientWidth / 2, y1 = H - (gourd.y - 52) * d - parseFloat(scene.style.getPropertyValue('--oy'));
    e.style.setProperty('--f', k); fx.append(e);
    const to = x + (gourd.x + side * 14) * d - 6 * d, from = x + side * 70 * d;
    e.animate([{ transform: `translate(${from}px,${H * .86}px)` }, { transform: `translate(${to}px,${y1}px)`, offset: .62 }, { transform: `translate(${to + side * 46 * d}px,${y1 + 60 * d}px)` }], { duration: 430, easing: 'steps(12)' }).onfinish = () => e.remove();
  }
  function party(dt) {
    if (gourd.t < 0) return;
    const was = gourd.t, t = gourd.t += dt * 1000, el = $('bak'), pass = a => was < a && t >= a;
    if (!hot) {   // 걷어 올리기
      const y = calm ? 400 : 2 * Math.round(t * t / 900);
      shell(5, 0, -y);
      if (y > 300) { el.hidden = true; gourd.t = -1; scene.classList.remove('boom'); }
      return;
    }
    el.hidden = false;
    if (calm) { if (!gourd.n) { gourd.n = 9; shell(5); scene.classList.add('boom'); Song.play('fever'); } gourd.t = 1; return; }
    HIT.forEach((h, k) => { if (pass(h - 266)) bag(k); if (pass(h)) Song.play('tap'); });
    const n = HIT.filter(h => t >= h).length, since = n ? t - HIT[n - 1] : 999;
    if (t < BOOM) return shell(Math.max(0, n - 1), since < 130 ? (since / 33 | 0) % 2 ? 4 : -4 : 0, DROP[Math.min(6, t / 45 | 0)]);
    if (gourd.n !== 9) {
      gourd.n = 9; scene.classList.add('boom'); Song.play('fever');
      const X = gourd.left + gourd.x / 2, Y = $('fall').height - (gourd.y - 50) / 2 - parseFloat(scene.style.getPropertyValue('--oy')) / gourd.u;
      Sky.toss(X, Y, 180); coins(scene.clientWidth / 2 + gourd.x * gourd.u / 2, scene.clientHeight - parseFloat(scene.style.getPropertyValue('--oy')) - (gourd.y - 40) * gourd.u / 2, 18);
    }
    $('bang').classList.toggle('on', t < BOOM + 150);
    shell(t < BOOM + 90 ? 3 : t < BOOM + 200 ? 4 : 5);
    if (Math.random() < dt * 26) Sky.toss(Math.random() * $('fall').width, -3, 1, true);
  }
  function shower(dt) {
    idle = 0;
    if ((rate += dt) > .6) { fly('+' + coin(G.made(rate, rate)), scene.clientWidth * (.2 + Math.random() * .6), scene.clientHeight * (.45 + Math.random() * .2)); rate = 0; }
    if (calm || gourd.n !== 9 || (rain += dt) < .09 || fx.childElementCount > 28) return;
    rain = 0;
    const e = document.createElement('i'), H = scene.clientHeight;
    e.style.left = Math.random() * (scene.clientWidth - 20) + 'px'; e.style.top = '-30px'; fx.append(e);
    e.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${H + 30}px)` }], { duration: 900 + Math.random() * 500, easing: 'ease-in' }).onfinish = () => e.remove();
  }

  // ── 옆에 쌓이는 물건, 앉는 자리 ──
  let pile = null, chair = -1;
  function props() {
    const now = G.S.g.map(n => n ? 1 + (n >= 25) + (n >= 100) : 0), key = now.join();
    if (pile?.key === key) return;
    const was = pile; pile = { key, now };
    const fresh = was && new Set(now.flatMap((n, i) => n > (was.now[i] || 0) ? [i] : []));
    $('props').innerHTML = Art.props(G.S.g, fresh); $('toys').innerHTML = Art.props(G.S.g, fresh, true);
  }
  function sit(s) {
    if (s === chair) return;
    chair = s; $('seat').innerHTML = Art.chair(s); $('lap').innerHTML = Art.chair(s, true);
    scene.style.setProperty('--lift', LIFT[s]);
  }
  const SEATED = ['', '방석이 생겼어요!', '비단 보료에 앉았어요!', '용상에 앉았어요! 한 푼만…'];
  function seat() {
    const s = G.seat();
    if (s > G.S.s) {
      G.S.s = s; Song.play('joy'); feel('joy', 3000); idle = 0; say(SEATED[s], 4200); save();
      coins(scene.clientWidth / 2, scene.clientHeight * .7, 16);
      if (!calm) $('pet').animate([[-44, 0], [-26, .2], [-10, .36], [4, .5], [-6, .64], [-2, .78], [0, .9], [0, 1]].map(([y, offset]) => ({ transform: `translateY(calc(var(--dot)*${y}))`, offset, easing: 'step-end' })), 560);
    }
    sit(G.S.s);
  }

  // ── 게임 방법 ── 아직 못 찾은 것은 소문으로만 알려 준다
  let told = 0;
  $('help').onclick = () => {
    const s = G.S, r = [s.s < 3 && '용상에 앉힐 수 있을지도?', !s.fn && '하트를 모으면 난리가 날지도?', '섬라에서 배 타고 왔다던데?', !s.c && '비싼 옷을 입으면 더 벌지도?', kits().length < SET.length && '옷을 어울리게 입으면 좋은 일이?', !s.sk && '북어를 먹으면 힘이 날지도?', '비를 맞으면 더 불쌍해 보일지도?', '뱃삯은 벌써 다 모았다던데?', '끝을 본 고양이는 아직 없대요'].filter(Boolean);
    ask('어떻게 해요?', '빨리 누를수록 더 벌어요.\n능력을 사면 저절로 벌어요.\n많이 모으면 이사 갈 수 있어요.', '알겠어요', '', r[told++ % r.length]);
  };

  // ── 수상한 서찰과 지나가는 양반 가마 ──
  const SPAM = ['급전 쓰라는 서찰이었어요', '산삼 팔아 준대요, 정말요?', '사촌이라는데 처음 봐요', '행운의 서찰이래요', '답장했더니 돈이 왔어요'];
  const RICH = ['한 냥쯤은 엿값이래요', '엽전이 무겁다며 줬어요', '귀엽다고 주머니째 줬어요', '가마 창을 열고 웃었어요'];
  let wait = 18, carA = null;
  document.querySelector('#ring .pic').innerHTML = Art.icon(2);
  function event() {
    if (!$('ring').hidden || !$('car').hidden || box.open || $('town').open) return;
    if (Math.random() < .5) { $('ring').hidden = false; Song.play('ring'); clearTimeout(event.t); event.t = setTimeout(() => { $('ring').hidden = true; }, 12000); }
    else {
      const c = $('car'); c.hidden = false;
      const W = scene.clientWidth, w = c.offsetWidth;
      carA = c.animate([{ transform: `translateX(${-w}px)` }, { transform: `translateX(${W}px)` }], { duration: Math.max(7000, W * 9), easing: 'linear' });
      carA.onfinish = () => { c.hidden = true; };
    }
  }
  function gift(line, sec, x, y) {
    const a = G.gift(sec); G.earn(a); idle = 0; Song.play('coin');
    fly('+' + coin(a), x, y, true); coins(x, y, 14); say(line, 3000); head(); list();
  }
  $('ring').onclick = () => { $('ring').hidden = true; clearTimeout(event.t); feel('joy', 1800); gift(pick(SPAM), 60, scene.clientWidth / 2, scene.clientHeight * .5); hit.focus({ preventScroll: true }); };
  $('car').onclick = () => {
    const r = $('car').getBoundingClientRect(), s = scene.getBoundingClientRect();
    carA?.cancel(); $('car').hidden = true; feel('joy', 1800);
    gift(pick(RICH), 90, r.left - s.left + r.width / 2, r.top - s.top + 20); hit.focus({ preventScroll: true });
  };

  // 처음 100푼을 모으면 냥을 알려 준다
  let most = 9, teach = false;
  function first() {
    const e = G.S.best[1];
    if (most < 2 && e >= 2) teach = true;
    most = e;
    if (teach && !$('say').classList.contains('on')) { teach = false; say('100푼이 모여 1냥이 됐어요!', 3000); }
  }

  // ── 이사 ──
  // 남은 시간은 올림, 지난 시간은 내림
  const time = (s, f = Math.ceil) => s < 60 ? `${Math.max(1, f(s))}초` : s < 3600 ? `${f(s / 60)}분` : s < 86400 ? `${f(s / 3600)}시간` : '하루 넘게';
  let worn = '', air = 'clear', petal = false;
  function dress(soft) {
    const k = G.S.k, now = Sky.now(), l = look(k, now), r = document.documentElement.style;
    worn = [k, now.p, now.w].join(); air = l.w; petal = l.kind === 'school' && (air === 'clear' || air === 'cloud');
    Song.mood = l.kind === 'fort' ? 'day' : l.p; Song.air = air; Song.spot = l.kind;
    r.setProperty('--sky', Land.top(k, now)); r.setProperty('--ground', l.ground); r.setProperty('--on', l.ink);
    scene.classList.toggle('wet', air === 'rain' || air === 'storm'); scene.classList.toggle('snowy', air === 'snow');
    const b = $('back'), n = document.createElement('div');
    n.innerHTML = Land.back(k, now); n.style.opacity = 0; b.append(n);
    const clean = () => { if (n.isConnected) while (b.firstElementChild !== n) b.firstElementChild.remove(); };
    // 그림을 다 받은 뒤에 바꿔서, 반만 그려진 동네가 보이지 않게 한다
    Promise.all([...n.querySelectorAll('img')].map(i => i.decode().catch(() => {}))).then(() => {
      if (!n.isConnected) return;
      n.style.opacity = '';
      if (b.firstElementChild !== n && soft && !calm) n.animate([{ opacity: 0 }, { opacity: 1 }], 1500).onfinish = clean; else clean();
    });
    put($('place'), G.place(k)); chip();
  }

  // ── 사는 동네의 시간과 날씨 ──
  const HELLO = { rain: '비 맞으니 더 불쌍하죠?', storm: '천둥 무서워요, 한 푼만', snow: '눈 오니까 두 푼만 줍쇼', dawn: '첫 손님, 한 푼만 줍쇼', dusk: '해 지기 전에 한 푼만', night: '밤에도 문 열었어요' };
  function chip() {
    const f = Sky.fresh(), t = Sky.town?.[0];
    G.rainy = air === 'rain' && !Sky.force; $('plus').hidden = !G.rainy;   // 직접 고른 비는 구경만, 진짜 비에만 더 준다
    put($('chip'), !t && !Sky.force ? '고을 고르기' : [t, Sky.force ? AIR[Sky.force] : f && `${AIR[f.w]} ${Math.round(f.c)}°`].filter(Boolean).join(' '));
  }
  function sky(hello) {
    const n = Sky.now(), was = worn.split(',');
    chip();
    if (worn === [G.S.k, n.p, n.w].join()) return;
    dress(true);
    if (hello && air !== 'clear' && n.w !== was[2] && HELLO[n.w]) say(HELLO[n.w], 3000);
    else if (hello && n.p !== was[1] && HELLO[n.p] && G.S.k < LAND.length) say(HELLO[n.p], 3000);
  }
  let askAt = 0;
  async function news(force) {
    if (!Sky.town || (!force && Date.now() < askAt)) return;
    askAt = Date.now() + 5 * 60e3;
    await Sky.ask();
    if (!Sky.failed) askAt = Date.now() + 30 * 60e3;
    sky(true); towns();
  }
  function towns() {
    $('towns').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === Sky.town?.[0]));
    $('airs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === Sky.force));
    const f = Sky.fresh(), t = Sky.town?.[0];
    $('hint').textContent = !t ? '' : f ? `${t}은(는) 지금 ${AIR[f.w]}, ${Math.round(f.c)}도예요.`.replace('은(는)', tail(t) ? '은' : '는') : Sky.failed ? '날씨를 못 가져와서 시간만 맞췄어요.' : '날씨를 가져오고 있어요.';
  }
  const tail = w => { const c = w.charCodeAt(w.length - 1); return c >= 44032 && (c - 44032) % 28 > 0; };
  async function settle(t) { Sky.town = t; Sky.failed = false; Sky.save(); towns(); sky(); await news(true); }
  $('towns').innerHTML = TOWN.map(t => `<button type="button" data-n="${t[0]}">${t[0]}${t[3] ? `<small>${t[3]}</small>` : ''}</button>`).join('');
  $('airs').innerHTML = [['', '진짜 날씨'], ...Object.entries(AIR)].map(([w, n]) => `<button type="button" data-w="${w}">${n}</button>`).join('');
  $('towns').onclick = e => { const n = e.target.closest('button')?.dataset.n, t = n && TOWN.find(x => x[0] === n); if (t) settle(t); };
  $('airs').onclick = e => { if (e.target.dataset.w === undefined) return; Sky.force = e.target.dataset.w; Sky.save(); towns(); sky(); };
  $('chip').onclick = () => { if (box.open) return; towns(); $('town').showModal(); };
  $('shut').onclick = () => $('town').close();
  $('umb').innerHTML = dot('umbrella', [-62, -8, ...PIC.umbrella.slice(2)]); $('flags').innerHTML = dot('flags', [-200, 0, ...PIC.flags.slice(2)]);
  $('plus').textContent = `터치 ${T.rain}배`;
  function moveBar() {
    const go = G.ready(), b = $('move'), to = G.place(G.S.k + 1);
    b.classList.toggle('go', go);
    if (go) return put(b.lastElementChild, `${to}${ro(to.at(-1))} 이사 가기`);
    const part = G.S.run[0] ? Math.min(1, 10 ** (B.log(G.S.run) - B.log(G.need()))) : 0;
    b.firstElementChild.style.transform = `scaleX(${part.toFixed(4)})`;
    const left = G.cps[0] ? 10 ** (B.log(B.sub(G.need(), G.S.run)) - B.log(G.cps)) : Infinity;
    put(b.lastElementChild, `${to}까지 ${coin(B.sub(G.need(), G.S.run), false, true)}` + (left < 86400 ? `, 가만히 두면 ${time(left)}` : ''));
  }
  // 받침이 없거나 ㄹ이면 '로', 아니면 '으로'
  const ro = c => { const n = (c.charCodeAt(0) - 44032) % 28; return n === 0 || n === 8 ? '로' : '으로'; };
  $('move').onclick = async () => {
    const to = G.place(G.S.k + 1);
    if (!G.ready()) return say('돈을 더 모으면 이사 갈 수 있어요');
    if (!await ask(`${to}${ro(to.at(-1))} 이사 갈까요?`, `앞으로 버는 돈이 계속 ${T.move}배예요.\n대신 돈과 능력은 처음부터 다시 모아요.${G.S.c || G.S.sk ? '\n옷과 스킬은 그대로예요.' : ''}`, '이사 가기', '조금 더 있기')) return;
    if (!G.move()) return;
    Song.play('joy');
    dress(); build(); heat(); all(); save(); feel('joy', 2500); say(ARRIVE[G.S.k] || `${to}에서 한 푼만 줍쇼`, 3600); $('list').scrollTop = 0;
  };

  // ── 살 것 목록 ── 능력, 스킬, 옷장
  const top = () => G.S.g.reduce((a, n, i) => n ? i : a, -1);
  const count = i => many || Math.max(1, G.most(i));
  const rich = c => B.cmp(c, G.S.m) <= 0;
  const clock = s => s >= 60 ? `${Math.floor(s / 60)}분 ${Math.floor(s % 60)}초` : `${Math.ceil(s)}초`;
  // 한 줄에 넣을 것: 켜짐, 잠김, 이름, 레벨, 설명, 단추 글, 작은 글, 아래 막대
  const kits = () => SET.flatMap((s, n) => G.owned(s) ? [n] : []);   // 다 모은 세트
  const LIST = {
    gen: {
      size: () => top() + 4,   // 터치 + 가진 것 + 다음 것 + 잠긴 것
      pic: n => Art.icon(n - 1),
      row(n) {
        const i = n - 1, shut = i > top() + 1, k = count(i), c = G.cost(i, k), lv = G.level(i);
        return [!shut && rich(c), shut, i < 0 ? '불쌍한 눈빛' : G.name(i), lv && `${lv}단`,
          i < 0 ? `누르면 ${coin(G.shown(G.tapBase), true)}` : lv ? `1초에 ${coin(G.rate(i, lv), true)}` : G.desc(i),
          coin(c), `${k > 1 ? k + '개' : i < 0 ? '터치' : '초당'} +${coin(i < 0 ? G.shown(G.gain(i, k)) : G.gain(i, k), true)}`,
          i < 0 ? 0 : (lv - G.prev(lv)) / (G.next(lv) - G.prev(lv))];
      },
      go(n) {
        const i = n - 1, was = G.steps(G.level(i));
        if (i > top() + 1 || !G.buy(i, count(i))) return;
        if (i >= 0 && G.steps(G.level(i)) > was) { say(`${G.name(i)} ${G.prev(G.level(i))}단, 두 배!`); feel('joy', 1200); }
      }
    },
    skill: {
      size: () => 1 + Math.min(SKILL.length, G.S.sk + 2),
      pic: n => Art.skill(n),
      row(n) {
        const l = G.S.fl, i = n - 1;
        if (!n) return [rich(G.feverPrice()), false, '피버 수입', `${l}단`, `1초에 ${coin(G.feverRate(), true)} 더`, coin(G.feverPrice()), `초당 +${coin(B.sub(G.feverAt(l + 1), G.feverAt(l)), true)}`, 0];
        const [name, does, cd] = SKILL[i], left = G.S.cd[i];
        if (i < G.S.sk) return [G.ready1(i), false, name, '', does, left > 0 ? clock(left) : '쓰기', left > 0 ? '뒤에 또' : G.ready1(i) ? '지금 돼요' : '아직은 아껴요', left > 0 ? 1 - left / cd : 0];
        return [i === G.S.sk && rich(T.skill(i)), i > G.S.sk, name, '', does, coin(T.skill(i)), '배우기', 0];
      },
      go(n) {
        const i = n - 1;
        if (!n) return G.hotter();
        if (i > G.S.sk) return;
        if (i === G.S.sk) { if (G.learn()) { say(`${SKILL[i][0]}, 배웠어요!`); feel('joy', 1200); } return; }
        if (!G.use(i)) return;
        if (i === 1) for (let k = 0; k < 5; k++) bubble(k * 1500);
        if (i === 2) say('북어요? 안 먹었는데요');
        heat();
      }
    },
    // 다 모은 세트가 맨 위에 생긴다. 모으기 전에는 세트가 있는지도 알려 주지 않는다
    wear: {
      mark: () => kits().join(),
      size: () => kits().length + Math.min(WEAR.length, G.S.c + 2),
      pic(n) { const k = kits(); return n < k.length ? `<span class="mini">${Art.cat(SET[k[n]][2])}</span>` : Art.cloth(n - k.length); },
      row(n) {
        const k = kits(), i = n - k.length, own = i < G.S.c, c = T.wearCost(i);
        if (i < 0) { const on = G.on.includes(k[n]); return [true, false, SET[k[n]][0], '', SET[k[n]][1], on ? '벗기' : '입기', on ? '효과 받는 중' : '한 번에', 0]; }
        return [own || (i === G.S.c && rich(c)), i > G.S.c, WEAR[i][0], '', own ? WEAR[i][1] : `버는 돈 계속 ${T.wear}배`, own ? G.S.w.includes(i) ? '벗기' : '입기' : coin(c), own ? `${T.wear}배 받는 중` : '사기', 0];
      },
      go(n) {
        const k = kits(), i = n - k.length, was = G.on, x = scene.clientWidth / 2, H = scene.clientHeight;
        if (i < 0) G.suit(k[n]);
        else if (i < G.S.c) G.wear(i);
        else {
          if (i > G.S.c || !G.sew()) return;
          feel('joy', 2000); coins(x, H * .6, 14); say(G.S.w.includes(i) ? WEAR[i][1] : `${WEAR[i][0]}, 옷장에 넣었어요`, 3000);
        }
        clothes();
        const done = G.on.find(s => !was.includes(s));
        if (done === undefined) return;
        if (i < G.S.c - 1 || i < 0) Song.play('joy');
        feel('joy', 2600); coins(x, H * .6, 14); $('say').classList.remove('on'); fly(`${SET[done][0]} 완성!`, x, H * .5, true); setTimeout(() => say(SET[done][4], 3400), 1100);
      }
    }
  };
  function row(n) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'buy';
    b.innerHTML = `<span class="pic">${LIST[tab].pic(n)}</span><span><b><span></span><small></small></b><p></p></span><em><span></span><small></small></em><i></i>`;
    const q = s => b.querySelector(s);
    b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true' && LIST[tab].row(n)[0] !== true) return; idle = 0; const m = G.S.m, c = G.S.c; LIST[tab].go(n); if (G.S.m !== m) Song.play(G.S.c > c ? 'joy' : 'buy'); build(); all(); };
    $('list').append(b);
    return { b, name: q('b span'), lv: q('b small'), desc: q('p'), cost: q('em span'), plus: q('em small'), bar: b.lastElementChild };
  }
  function build() {
    const need = LIST[tab].size(), id = tab + (LIST[tab].mark?.() ?? '');
    if (shown !== id || rows.length > need) { shown = id; rows = []; $('list').textContent = ''; }
    while (rows.length < need) rows.push(row(rows.length));
  }
  function list() {
    rows.forEach((o, n) => {
      let [can, shut, name, lv, desc, cost, plus, bar] = LIST[tab].row(n);
      const long = /\u202f[가-힣]{2}/.test([cost, plus, desc].join());   // 항하사처럼 긴 단위는 자리가 모자라 군말을 뺀다
      if (long) { plus = plus.replace(/^(초당|터치) /, ''); desc = desc.replace(/ 더$/, ''); }
      o.b.classList.toggle('can', can); o.b.classList.toggle('shut', shut); o.b.setAttribute('aria-disabled', !can);
      put(o.name, shut ? '아직 몰라요' : name); put(o.lv, shut ? '' : lv || ''); put(o.desc, shut ? '앞의 것부터 사요' : desc);
      put(o.cost, cost); o.b.classList.toggle('long', long); put(o.plus, shut ? '' : plus); o.bar.style.transform = `scaleX(${shut ? 0 : bar})`;
    });
  }

  // 스킬은 첫 피버타임 뒤에, 옷장은 돈이 좀 모이면 나타난다
  const tabs = [...document.querySelectorAll('#tabs [data-t]')];
  const OPEN = { gen: () => true, skill: () => G.S.fn > 0 || G.S.sk > 0, wear: () => G.S.c > 0 || G.S.k > 0 || B.log(G.S.run) >= 5 };
  const NEWS = { skill: () => rich(T.skill(G.S.sk)) && G.S.sk < SKILL.length || G.ready1(0) || G.ready1(1), wear: () => G.S.c < WEAR.length && rich(T.wearCost(G.S.c)) };
  function tabbar(quiet) {
    for (const b of tabs) {
      const t = b.dataset.t, open = OPEN[t]() && !(hot && b.hidden && !quiet);   // 새 탭은 피버가 끝난 뒤에
      if (open && b.hidden && !quiet) say(t === 'skill' ? '스킬을 배울 수 있어요' : '옷장이 생겼어요', 3000);
      b.hidden = !open; b.setAttribute('aria-pressed', t === tab); b.classList.toggle('dot', t !== tab && !!NEWS[t]?.());
    }
    $('many').hidden = tab !== 'gen';
  }
  const turn = t => { tab = t; build(); $('list').scrollTop = 0; list(); tabbar(); };
  tabs.forEach(b => { b.onclick = () => turn(b.dataset.t); });
  $('many').onclick = () => { many = { 1: 10, 10: 0, 0: 1 }[many]; $('many').textContent = many ? `${many}개씩 사기` : '최대로 사기'; list(); };

  // ── 능력 창 접기 ── 접어 둔 것은 다음에 열 때도 그대로
  const WIDE = 'jupsyo:wide';
  function fold(on) {
    app.classList.toggle('wide', on);
    $('fold').setAttribute('aria-expanded', !on); $('fold').setAttribute('aria-label', on ? '능력 창 펴기' : '능력 창 접기');
    fit();
  }
  $('fold').onclick = () => { const on = !app.classList.contains('wide'); fold(on); try { localStorage.setItem(WIDE, on ? 1 : ''); } catch {} };

  // ── 위쪽 숫자 ──
  let coinsNow = -1;
  function head() {
    const [n, u, m, v] = split(G.S.m);
    put($('have'), n); put($('unit'), u); put($('rest'), m); put($('last'), v);
    $('money').classList.toggle('long', u.length > 1);
    const c = G.S.m[0] ? Math.min(21, 1 + Math.floor(Math.max(0, B.log(G.S.run)) * 2.6 % 21)) : 0;
    if (c !== coinsNow) { coinsNow = c; $('can').innerHTML = Art.can(c); }
  }
  function all() { head(); list(); moveBar(); props(); hearts(); put($('speed'), G.S.f > 0 ? `피버타임! 1초에 ${coin(G.made(1, 1), true)}` : G.cps[0] ? `가만히 있어도 1초에 ${coin(G.cps, true)}` : G.S.taps < 15 ? '한푼이를 눌러 보세요' : '돈을 모아 능력을 사 보세요'); }

  $('gear').onclick = async () => {
    const s = G.S; $('music').value = Song.music * 100; $('effect').value = Song.effect * 100;
    const reset = !await ask('한푼이의 기록', `누른 횟수: ${s.taps.toLocaleString('ko')}번\n가장 많이 가진 돈: ${coin(s.best, false, true)}\n이사한 횟수: ${s.k}번${s.fn ? `\n피버타임: ${s.fn.toLocaleString('ko')}번` : ''}\n\n100푼이 1냥이에요.`, '계속하기', '처음부터 다시', '', true);
    if (!reset || box.returnValue !== 'no') return;
    if (await ask('정말 처음부터 할까요?', '모은 것이 모두 사라지고 되돌릴 수 없어요.', '모두 지우기', '아니요')) { G.load(null); next = 12; tab = 'gen'; pile = null; dress(); build(); heat(); clothes(); sit(0); all(); tabbar(true); save(); }
  };

  new ResizeObserver(fit).observe(scene); addEventListener('resize', fit); document.fonts?.ready.then(fit);

  // ── 돌리기 ──
  function back() {
    const r = G.away(Date.now());
    if (r.s > 60 && r.a[0] && !box.open) { all(); ask('다녀왔어요?', `${time(r.s, Math.floor)} 동안 한푼이가\n${coin(r.a, false, true)}을 모았어요.`, '받기'); }
  }
  function frame(now) {
    // 번 돈은 저장된 시각 하나로만 잰다. 멈췄다 돌아와도 빠지거나 두 번 세지 않게
    const t = Date.now(), dt = Math.max(0, (t - G.S.t) / 1000);
    if (dt > 5) back();
    else { G.tick(dt); G.S.t = t; idle += dt; if (!box.open && (wait -= dt) < 0) { wait = 35 + Math.random() * 35; event(); }
      if (!box.open && !$('town').open && !hot && (next -= dt) < 0) { next = 25 + Math.random() * 20; bubble(); } }
    heat(); if (hot) shower(Math.min(dt, .2)); party(Math.min(dt, .1));
    look1(now); head(); Sky.draw($('fall'), petal ? 'petal' : air, dt, calm);
    if (now - seen > 20000) { seen = now; sky(true); news(); }
    $('heat').firstElementChild.style.transform = `scaleX(${(hot ? Math.min(1, G.S.f / T.fever) : G.heat).toFixed(3)})`;
    $('heat').classList.toggle('on', G.heat > .01);
    put($('heat').lastElementChild, hot ? '피버타임' : `터치 ${(1 + 2 * G.heat).toFixed(1)}배`);
    if (now - slow > 200) { slow = now; all(); tabbar(); seat(); first(); }
    if (now - saved > 5000) { saved = now; save(); }
    requestAnimationFrame(frame);
  }
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else follow(); });
  // 앱과 브라우저에 같이 켜 두면, 안 보고 있는 쪽은 저장을 멈추고 돌아올 때 새 기록을 이어받는다
  addEventListener('storage', e => { if (e.key === KEY && e.newValue && !document.hasFocus()) other = true; });
  addEventListener('focus', follow);
  function follow() {
    const d = read();
    if (!d || !other && !(d.t > G.S.t + 1500)) return;
    other = false; G.load(d); pile = null; next = 12; dress(); build(); heat(); clothes(); sit(G.S.s); all(); tabbar(true);
  }

  function start(d) {
    const old = G.load(read() || d?.s); Sky.load(); Song.load(); try { if (localStorage.getItem(WIDE)) fold(true); } catch {} $('car').innerHTML = dot('car', [0, 0, ...PIC.car.slice(2)]); fit();
    dress(); build(); sit(G.S.s); clothes(); heat(); back(); all(); tabbar(true);
    // 받은 지 30분이 안 됐으면 그대로 쓴다
    Art.warm(G.S.s);
    if (Sky.fresh()) askAt = Sky.real.at + 30 * 60e3;
    if (!old) say('섬라로 돌아갈 뱃삯 한 푼만…', 6000);
    news();
    window.claude?.hot?.snapshot?.(() => ({ s: G.S }));
    requestAnimationFrame(frame);
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}

// 앱으로 받기, 인터넷이 없어도 열리기, 새 버전 받기. 공개하는 곳에만 들어간다
{
  const $ = id => document.getElementById(id), ua = navigator.userAgent, KEY = 'jupsyo:get';
  const app = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;   // 이미 앱으로 연 것인지
  const ios = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const inside = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(|Line\/|DaumApps/i.test(ua);              // 다른 앱 안에서 열린 것인지
  const here = location.origin + location.pathname;
  let offer = null;

  const how = (title, text) => { $('how').querySelector('h2').textContent = title; $('how').querySelector('p').textContent = text; if ($('box').open) $('box').close(); $('how').showModal(); };
  const go = async () => {
    if (offer) { const o = offer; offer = null; await o.prompt(); const r = await o.userChoice.catch(() => 0); if (r?.outcome !== 'accepted') offer = o; return draw(); }
    if (/KAKAOTALK/i.test(ua)) location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(here);
    else if (inside && /Android/.test(ua)) location.href = `intent://${here.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;
    else if (inside) how('앱으로 받기', "메뉴에서 '다른 브라우저로 열기'를\n먼저 눌러 주세요.");
    else if (ios) how('앱으로 받기', "1. 사파리의 공유 단추를 눌러요.\n2. '홈 화면에 추가'를 눌러요.\n\n기록은 앱에서 새로 시작해요.");
  };
  function draw() {
    const can = !app && (offer || ios || inside);
    $('get').hidden = !can || localStorage.getItem(KEY) === 'no';
    $('getin').hidden = !can;
    $('get').querySelector('p').textContent = inside ? '다른 브라우저로 열어야 해요' : '인터넷 없이도 열려요';
    $('getgo').textContent = offer ? '받기' : inside ? '열기' : '방법';
  }
  $('getgo').onclick = $('getin').onclick = go;
  $('getno').onclick = () => { try { localStorage.setItem(KEY, 'no'); } catch {} $('get').hidden = true; };
  $('howok').onclick = () => $('how').close();
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; draw(); });
  addEventListener('appinstalled', () => { offer = null; $('get').hidden = $('getin').hidden = true; });
  try { draw(); } catch {}

  // 폰 맨 윗줄을 하늘색에 맞춘다
  const bar = document.querySelector('meta[name=theme-color]'), root = document.documentElement;
  const tint = () => { const c = root.style.getPropertyValue('--sky').trim(); if (c && bar.content !== c) bar.content = c; };
  new MutationObserver(tint).observe(root, { attributes: true, attributeFilter: ['style'] }); tint();

  // 앱으로 쓰면 브라우저가 기록을 함부로 지우지 않게 부탁한다
  if (app) navigator.storage?.persist?.().catch(() => {});

  // 한 번 열면 기기에 담아 두고, 새 버전은 뒤에서 받아 화면을 안 볼 때 바꾼다
  const sw = navigator.serviceWorker;
  if (sw && /^https?:$/.test(location.protocol)) {
    const had = !!sw.controller; let fresh = false, asked = Date.now();
    const turn = () => { if (fresh && document.hidden) location.reload(); };
    sw.addEventListener('controllerchange', () => { if (had) { fresh = true; turn(); } });
    sw.register('sw.js').then(r => document.addEventListener('visibilitychange', () => {
      turn();
      if (!document.hidden && Date.now() - asked > 3600e3) { asked = Date.now(); r.update().catch(() => {}); }
    })).catch(() => {});
  }
}
