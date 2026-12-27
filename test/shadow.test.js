const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../shadow.js');

test('css output', () => {
  assert.equal(S.toCss([{ x: 0, y: 4, blur: 12, spread: 0, color: '#0B1F33', alpha: 0.25 }, { x: 2, y: 2, blur: 0, spread: 1, color: '#ff0000', alpha: 1, inset: true }]), '0 4px 12px 0 rgba(11, 31, 51, 0.25), inset 2px 2px 0 1px #ff0000');
  assert.equal(S.toCss([]), 'none');
  assert.equal(S.tailwind([{ x: 0, y: 1, blur: 2, spread: 0, color: '#000000', alpha: 0.5 }]), 'shadow-[0_1px_2px_0_rgba(0,0,0,0.5)]');
});

test('parse round trip', () => {
  for (const [name, p] of Object.entries(S.PRESETS)) {
    const css = S.toCss(p.map(l => Object.assign({ inset: false }, l)));
    assert.equal(S.toCss(S.parse(css)), css, name);
  }
  const l = S.parse('box-shadow: inset 0 0 0 1px rgba(0,0,0,.1), 3px 3px #fff;');
  assert.equal(l.length, 2); assert.equal(l[0].inset, true); assert.equal(l[0].spread, 1); assert.equal(l[0].alpha, 0.1);
  assert.deepEqual([l[1].x, l[1].y, l[1].color], [3, 3, '#ffffff']);
  assert.deepEqual(S.parse('none'), []);
});

test('smooth shadow', () => {
  const s = S.smooth({ layers: 5, distance: 40, blur: 60, alpha: 0.3, color: '#000000' });
  assert.equal(s.length, 5); assert.equal(s[4].y, 40); assert.equal(s[4].blur, 60);
  assert.ok(s[0].y < s[1].y && s[0].alpha > s[4].alpha);
});

test('text shadow, drop shadow', () => {
  const l = [{ x: 0, y: 4, blur: 12, spread: 2, color: '#000000', alpha: 0.3 }, { x: 0, y: 0, blur: 0, spread: 1, color: '#ffffff', alpha: 1, inset: true }];
  assert.equal(S.toTextCss(l), '0 4px 12px rgba(0, 0, 0, 0.3)');
  assert.equal(S.toDropShadow(l), 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3))');
  assert.equal(S.toTextCss([]), 'none');
});

test('light direction, elevations, hover, share', () => {
  const lit = S.fromLight([{ x: 0, y: 10, blur: 20, spread: 0, color: '#000000', alpha: 0.2 }], 90); // light from the right: shadow goes left
  assert.deepEqual([lit[0].x, lit[0].y], [-10, 0]);
  assert.deepEqual([S.fromLight([{ x: 3, y: 4 }], 0)[0].x, S.fromLight([{ x: 3, y: 4 }], 0)[0].y], [0, 5]);
  const e = S.elevations({ distance: 24, blur: 36, alpha: 0.2 });
  assert.deepEqual((e.match(/--shadow-(\w+):/g) || []).map(x => x.slice(9, -1)), ['sm', 'md', 'lg', 'xl', '2xl']);
  const base = [{ x: 0, y: 4, blur: 10, spread: 0, color: '#000000', alpha: 0.2 }];
  assert.deepEqual(S.lift(base, 2)[0], { x: 0, y: 8, blur: 20, spread: 0, color: '#000000', alpha: 0.23 });
  assert.match(S.hoverCss(base, S.lift(base)), /\.card:hover \{\n  box-shadow: 0 6\.4px 16px 0 rgba\(0, 0, 0, 0\.23\);/);
  assert.equal(S.toCss(S.unpack('#' + S.pack(base))), S.toCss(base));
  assert.equal(S.unpack('#%3Cscript%3E'), null);
});
