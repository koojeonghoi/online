import { shuffleArray } from '../utils/random.js';

// 숫자야구 (술래 숫자 맞히기)
// 점수: 숫자+자리 일치 = 스트라이크(s), 숫자만 일치 = 볼(b), 나머지 = 아웃(o)
export function nbScore(secret, guess) {
  let s = 0;
  let b = 0;
  guess.forEach((d, i) => {
    if (secret[i] === d) s++;
    else if (secret.includes(d)) b++;
  });
  return { s, b, o: guess.length - s - b };
}

export function buildBaseballInitState(pIds, digits, maxTries, rng = Math.random) {
  const n = digits === 3 ? 3 : 4;
  const secret = shuffleArray([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], rng).slice(0, n);
  const targetId = pIds[Math.floor(rng() * pIds.length)];
  const order = shuffleArray(pIds.filter((id) => id !== targetId), rng);
  return {
    digits: n,
    maxTries: maxTries || 10,
    secret,
    targetId,
    order,
    guesses: [],
    result: null,
    loserId: null
  };
}

// 지금 추리할 차례인 사람 (나간 사람은 건너뜀)
export function getNbTurnId(st, players) {
  const order = st.order || [];
  const start = (st.guesses || []).length;
  for (let k = 0; k < order.length; k++) {
    const id = order[(start + k) % order.length];
    if (!players || players[id]) return id;
  }
  return null;
}

// 봇: 지금까지의 힌트와 모순 없는 숫자 중 하나를 랜덤으로 선택
export function nbBotGuess(st) {
  const n = st.digits || 3;
  const hist = (st.guesses || []).map((x) => ({ g: Object.values(x.g), s: x.s, b: x.b }));
  const cands = [];
  const build = (cur) => {
    if (cur.length === n) {
      if (hist.every((h) => { const sc = nbScore(cur, h.g); return sc.s === h.s && sc.b === h.b; })) cands.push(cur.slice());
      return;
    }
    for (let d = 0; d <= 9; d++) {
      if (!cur.includes(d)) { cur.push(d); build(cur); cur.pop(); }
    }
  };
  build([]);
  if (!cands.length) return shuffleArray([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n);
  return cands[Math.floor(Math.random() * cands.length)];
}
