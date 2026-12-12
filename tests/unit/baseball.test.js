import { describe, it, expect } from 'vitest';
import {
  nbScore,
  buildBaseballInitState,
  getNbTurnId,
  nbBotGuess
} from '../../src/games/baseball.js';

describe('number baseball (숫자야구) game logic', () => {
  it('scores strikes, balls and outs', () => {
    expect(nbScore([1, 2, 3], [1, 2, 3])).toEqual({ s: 3, b: 0, o: 0 });
    expect(nbScore([1, 2, 3], [3, 1, 2])).toEqual({ s: 0, b: 3, o: 0 });
    expect(nbScore([1, 2, 3], [1, 3, 9])).toEqual({ s: 1, b: 1, o: 1 });
    expect(nbScore([1, 2, 3, 4], [5, 6, 7, 8])).toEqual({ s: 0, b: 0, o: 4 });
  });

  it('builds init state with unique secret digits and a target excluded from guess order', () => {
    const pIds = ['p1', 'p2', 'p3', 'p4'];
    const st = buildBaseballInitState(pIds, 3, 8);
    expect(st.digits).toBe(3);
    expect(st.maxTries).toBe(8);
    expect(st.secret).toHaveLength(3);
    expect(new Set(st.secret).size).toBe(3);
    st.secret.forEach((d) => {
      expect(d).toBeGreaterThanOrEqual(0);
      expect(d).toBeLessThanOrEqual(9);
    });
    expect(pIds).toContain(st.targetId);
    expect(st.order).not.toContain(st.targetId);
    expect([...st.order].sort()).toEqual(pIds.filter((id) => id !== st.targetId).sort());
    expect(st.guesses).toEqual([]);
    expect(st.result).toBeNull();
    expect(st.loserId).toBeNull();
  });

  it('defaults to 4 digits and 10 tries', () => {
    const st = buildBaseballInitState(['a', 'b'], 5, 0);
    expect(st.digits).toBe(4);
    expect(st.secret).toHaveLength(4);
    expect(st.maxTries).toBe(10);
  });

  it('rotates guess turns and skips players who left', () => {
    const st = { order: ['a', 'b', 'c'], guesses: [] };
    expect(getNbTurnId(st)).toBe('a');
    st.guesses = [{}];
    expect(getNbTurnId(st, { a: {}, b: {}, c: {} })).toBe('b');
    expect(getNbTurnId(st, { a: {}, c: {} })).toBe('c');
    expect(getNbTurnId(st, {})).toBeNull();
  });

  it('bot guesses are consistent with all previous hints', () => {
    const secret = [4, 7, 1];
    const st = { digits: 3, guesses: [] };
    for (let i = 0; i < 12; i++) {
      const g = nbBotGuess(st);
      expect(g).toHaveLength(3);
      expect(new Set(g).size).toBe(3);
      st.guesses.forEach((h) => {
        const sc = nbScore(g, Object.values(h.g));
        expect(sc.s).toBe(h.s);
        expect(sc.b).toBe(h.b);
      });
      const sc = nbScore(secret, g);
      st.guesses.push({ g: { ...g }, s: sc.s, b: sc.b });
      if (sc.s === 3) break;
    }
    expect(st.guesses.at(-1).s).toBe(3);
  });
});
