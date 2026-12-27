/* box-shadow model. Browser: window.Shadow. Node: require('./shadow.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Shadow = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function rgba(hex, a) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
    var n = parseInt(m[1], 16), al = Math.round((a == null ? 1 : a) * 1000) / 1000;
    return al >= 1 ? '#' + m[1].toLowerCase() : 'rgba(' + (n >> 16 & 255) + ', ' + (n >> 8 & 255) + ', ' + (n & 255) + ', ' + al + ')';
  }
  function px(v) { v = Math.round(Number(v) * 100) / 100; return v === 0 ? '0' : v + 'px'; }
  /** layer: {x,y,blur,spread,color(hex),alpha,inset} */
  function layer(l) { return (l.inset ? 'inset ' : '') + px(l.x) + ' ' + px(l.y) + ' ' + px(l.blur) + ' ' + px(l.spread) + ' ' + rgba(l.color, l.alpha); }
  function toCss(layers) { return layers.length ? layers.map(layer).join(', ') : 'none'; }
  function tailwind(layers) { return 'shadow-[' + toCss(layers).replace(/,\s*/g, ',').replace(/\s+/g, '_') + ']'; }
  function splitTop(s) { var out = [], d = 0, cur = ''; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += c; } if (cur.trim()) out.push(cur.trim()); return out; }
  function toHex(color) {
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color);
    if (m) { var h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]; return { color: '#' + h.toLowerCase(), alpha: 1 }; }
    m = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+%?))?\s*\)$/i.exec(color);
    if (m) return { color: '#' + [m[1], m[2], m[3]].map(function (v) { return (+v).toString(16).padStart(2, '0'); }).join(''), alpha: m[4] == null ? 1 : /%$/.test(m[4]) ? parseFloat(m[4]) / 100 : +m[4] };
    var named = { black: '#000000', white: '#ffffff', transparent: '#000000' };
    if (named[color.toLowerCase()]) return { color: named[color.toLowerCase()], alpha: color.toLowerCase() === 'transparent' ? 0 : 1 };
    return { color: '#000000', alpha: 1 };
  }
  /** parse a box-shadow value back to layers */
  function parse(css) {
    var s = String(css || '').trim().replace(/^box-shadow\s*:\s*/i, '').replace(/;$/, '');
    if (!s || s === 'none') return [];
    return splitTop(s).map(function (part) {
      var toks = part.match(/(?:rgba?|hsla?)\([^)]*\)|\S+/gi) || [], nums = [], color = '#000', inset = false;
      toks.forEach(function (t) { if (/^inset$/i.test(t)) inset = true; else if (/^-?[\d.]+(px|em|rem)?$/i.test(t)) nums.push(parseFloat(t)); else color = t; });
      var c = toHex(color);
      return { x: nums[0] || 0, y: nums[1] || 0, blur: nums[2] || 0, spread: nums[3] || 0, color: c.color, alpha: c.alpha, inset: inset };
    });
  }
  /** soft, realistic shadow made of n eased layers */
  function smooth(o) {
    var n = Math.max(1, Math.min(10, o.layers || 5)), out = [], ease = function (t) { return t * t; };
    for (var i = 1; i <= n; i++) {
      var t = ease(i / n);
      out.push({ x: 0, y: Math.round(o.distance * t * 100) / 100, blur: Math.round(o.blur * t * 100) / 100, spread: 0, color: o.color || '#000000', alpha: Math.round((o.alpha / n) * (1.5 - i / n) * 1000) / 1000, inset: false });
    }
    return out;
  }
  var PRESETS = {
    'Soft card': [{ x: 0, y: 1, blur: 3, spread: 0, color: '#0b1f33', alpha: 0.08 }, { x: 0, y: 8, blur: 24, spread: -4, color: '#0b1f33', alpha: 0.12 }],
    'Material 2': [{ x: 0, y: 3, blur: 1, spread: -2, color: '#000000', alpha: 0.2 }, { x: 0, y: 2, blur: 2, spread: 0, color: '#000000', alpha: 0.14 }, { x: 0, y: 1, blur: 5, spread: 0, color: '#000000', alpha: 0.12 }],
    'Floating': [{ x: 0, y: 24, blur: 48, spread: -12, color: '#0b1f33', alpha: 0.35 }],
    'Glow (blue)': [{ x: 0, y: 0, blur: 24, spread: 4, color: '#1e9fe6', alpha: 0.55 }],
    'Inset well': [{ x: 0, y: 2, blur: 6, spread: 0, color: '#000000', alpha: 0.2, inset: true }],
    'Neumorphic': [{ x: 8, y: 8, blur: 16, spread: 0, color: '#a3b1c6', alpha: 0.7 }, { x: -8, y: -8, blur: 16, spread: 0, color: '#ffffff', alpha: 0.9 }],
    'Hard offset': [{ x: 6, y: 6, blur: 0, spread: 0, color: '#0b1f33', alpha: 1 }]
  };

  /** text-shadow value: no spread or inset. */
  function toTextCss(layers) { var l = layers.filter(function (x) { return !x.inset; }); return l.length ? l.map(function (x) { return px(x.x) + ' ' + px(x.y) + ' ' + px(x.blur) + ' ' + rgba(x.color, x.alpha); }).join(', ') : 'none'; }
  /** filter: drop-shadow() chain, which follows the shape of transparent PNGs and SVG icons. */
  function toDropShadow(layers) { var l = layers.filter(function (x) { return !x.inset; }); return l.length ? l.map(function (x) { return 'drop-shadow(' + px(x.x) + ' ' + px(x.y) + ' ' + px(x.blur / 2) + ' ' + rgba(x.color, x.alpha) + ')'; }).join(' ') : 'none'; }
  /** Move the light: keep each layer's distance, point every shadow away from the light at `angle` degrees (0 = light above). */
  function fromLight(layers, angle) {
    var a = (Number(angle) || 0) * Math.PI / 180;
    return layers.map(function (l) {
      var d = Math.sqrt(l.x * l.x + l.y * l.y), r = function (v) { return Math.round(v * 100) / 100 + 0; };
      return Object.assign({}, l, { x: r(-Math.sin(a) * d), y: r(Math.cos(a) * d) });
    });
  }
  /** Five shadow sizes for a design system, as CSS variables. */
  function elevations(o) {
    var names = ['sm', 'md', 'lg', 'xl', '2xl'], mult = [0.25, 0.5, 1, 1.6, 2.4], color = o.color || '#000000';
    var lines = names.map(function (n, i) { return '  --shadow-' + n + ': ' + toCss(smooth({ layers: Math.max(2, Math.round((o.layers || 4) * (0.6 + i * 0.15))), distance: (o.distance || 24) * mult[i], blur: (o.blur || 36) * mult[i], alpha: o.alpha || 0.2, color: color })) + ';'; });
    return ':root {\n' + lines.join('\n') + '\n}';
  }
  /** CSS with a stronger shadow on hover and a smooth change. */
  function hoverCss(base, hover, selector) {
    var sel = selector || '.card';
    return sel + ' {\n  box-shadow: ' + toCss(base) + ';\n  transition: box-shadow .25s ease, transform .25s ease;\n}\n' + sel + ':hover {\n  box-shadow: ' + toCss(hover) + ';\n  transform: translateY(-2px);\n}';
  }
  /** A bigger, softer version of the same shadow, for hover. */
  function lift(layers, k) { k = k || 1.6; return layers.map(function (l) { return l.inset ? l : Object.assign({}, l, { y: Math.round(l.y * k * 100) / 100, blur: Math.round(l.blur * k * 100) / 100, alpha: Math.min(1, Math.round(l.alpha * 1.15 * 1000) / 1000) }); }); }
  function pack(layers) { return encodeURIComponent(toCss(layers)); }
  function unpack(h) { try { var s = decodeURIComponent(String(h).replace(/^#/, '')); return /^[\w\s#().,%\-]+$/.test(s) ? parse(s) : null; } catch (e) { return null; } }

  return { toTextCss: toTextCss, toDropShadow: toDropShadow, fromLight: fromLight, elevations: elevations, hoverCss: hoverCss, lift: lift, pack: pack, unpack: unpack, toCss: toCss, tailwind: tailwind, parse: parse, smooth: smooth, rgba: rgba, PRESETS: PRESETS };
});
