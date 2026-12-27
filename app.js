(function () {
  'use strict';
  var S = window.Shadow, $ = function (id) { return document.getElementById(id); }, KEY = 'box-shadow-v1';
  var layers = JSON.parse(JSON.stringify(S.PRESETS['Soft card'])).map(function (l) { l.inset = !!l.inset; return l; });
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) layers = s; } catch (e) {}
  var shared = location.hash.length > 1 ? S.unpack(location.hash) : null; if (shared && shared.length) layers = shared;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var FIELDS = [['x', 'X', -100, 100, 1], ['y', 'Y', -100, 100, 1], ['blur', 'Blur', 0, 200, 1], ['spread', 'Spread', -100, 100, 1], ['alpha', 'Opacity', 0, 1, 0.01]];
  function drawLayers() {
    var box = $('layers'); box.textContent = '';
    layers.forEach(function (l, i) {
      var d = el('div', 'layer'), head = el('div', 'row'), body = el('div', 'row');
      head.appendChild(el('strong', null, 'Layer ' + (i + 1)));
      var inset = el('label'), ic = el('input'); ic.type = 'checkbox'; ic.checked = !!l.inset; ic.onchange = function () { l.inset = ic.checked; update(); }; inset.appendChild(ic); inset.appendChild(document.createTextNode(' inset')); head.appendChild(inset);
      var col = el('input'); col.type = 'color'; col.value = l.color; col.setAttribute('aria-label', 'Layer ' + (i + 1) + ' colour'); col.oninput = function () { l.color = col.value; update(); }; head.appendChild(col);
      [['↑', -1], ['↓', 1]].forEach(function (m) { var b = el('button', null, m[0]); b.type = 'button'; b.setAttribute('aria-label', 'Move layer ' + (m[1] < 0 ? 'up' : 'down')); b.disabled = (m[1] < 0 && i === 0) || (m[1] > 0 && i === layers.length - 1); b.onclick = function () { var j = i + m[1]; var t = layers[i]; layers[i] = layers[j]; layers[j] = t; update(true); }; head.appendChild(b); });
      var del = el('button', null, '✕'); del.type = 'button'; del.setAttribute('aria-label', 'Remove layer ' + (i + 1)); del.onclick = function () { layers.splice(i, 1); update(true); }; head.appendChild(del);
      FIELDS.forEach(function (f) {
        var lab = el('label', null, f[1] + ' '), r = el('input'), out = el('output', null, String(l[f[0]]));
        r.type = 'range'; r.min = f[2]; r.max = f[3]; r.step = f[4]; r.value = l[f[0]]; r.setAttribute('aria-label', 'Layer ' + (i + 1) + ' ' + f[1]); r.dataset.k = f[0]; r.dataset.i = i;
        r.oninput = function () { l[f[0]] = Number(r.value); out.textContent = r.value; update(); };
        lab.appendChild(r); lab.appendChild(out); body.appendChild(lab);
      });
      d.appendChild(head); d.appendChild(body); box.appendChild(d);
    });
  }
  function update(redraw) {
    try { localStorage.setItem(KEY, JSON.stringify(layers)); } catch (e) {}
    if (redraw) drawLayers();
    var css = S.toCss(layers), mode = $('mode').value, shown = $('hoverPrev').checked ? S.lift(layers) : layers;
    $('box').hidden = mode !== 'box'; $('txt').hidden = mode !== 'text'; $('icon').hidden = mode !== 'icon';
    $('txt').style.textShadow = S.toTextCss(shown); $('icon').style.filter = S.toDropShadow(shown);
    $('box').style.boxShadow = S.toCss(shown); $('box').style.background = $('boxBg').value; $('box').style.borderRadius = $('radius').value + 'px'; $('stage').style.background = $('pageBg').value;
    $('css').textContent = 'box-shadow: ' + css + ';'; $('tw').textContent = S.tailwind(layers);
    var ex = $('extra').value;
    $('extraOut').textContent = ex === 'text' ? 'text-shadow: ' + S.toTextCss(layers) + ';' : ex === 'drop' ? 'filter: ' + S.toDropShadow(layers) + ';' : ex === 'hover' ? S.hoverCss(layers, S.lift(layers)) : S.elevations({ distance: 24, blur: 36, alpha: 0.22, color: (layers[0] && layers[0].color) || '#0b1f33' });
  }
  $('add').onclick = function () { layers.push({ x: 0, y: 6, blur: 16, spread: 0, color: '#000000', alpha: 0.15, inset: false }); update(true); };
  $('smooth').onclick = function () { layers = S.smooth({ layers: +$('sN').value, distance: +$('sD').value, blur: +$('sB').value, alpha: +$('sA').value, color: $('sC').value }); update(true); };
  Object.keys(S.PRESETS).forEach(function (name) { var b = el('button', null, name); b.type = 'button'; b.onclick = function () { layers = JSON.parse(JSON.stringify(S.PRESETS[name])).map(function (l) { l.inset = !!l.inset; return l; }); if (name === 'Neumorphic') { $('pageBg').value = '#e0e5ec'; $('boxBg').value = '#e0e5ec'; } update(true); }; $('presets').appendChild(b); });
  $('import').addEventListener('change', function () { layers = S.parse($('import').value); update(true); });
  ['pageBg', 'boxBg', 'radius', 'mode', 'hoverPrev', 'extra'].forEach(function (k) { $(k).addEventListener('input', function () { update(); }); $(k).addEventListener('change', function () { update(); }); });
  $('light').addEventListener('input', function () {
    var a = Number($('light').value), dirs = ['above', 'upper right', 'the right', 'lower right', 'below', 'lower left', 'the left', 'upper left'];
    $('lightVal').textContent = dirs[Math.round(a / 45) % 8]; layers = S.fromLight(layers, a); update(true);
  });
  $('copyExtra').onclick = function () { copy('extraOut'); };
  $('share').onclick = function () { var url = location.href.split('#')[0] + '#' + S.pack(layers); if (navigator.clipboard) navigator.clipboard.writeText(url); };
  function copy(id) { if (navigator.clipboard) navigator.clipboard.writeText($(id).textContent); }
  $('copyCss').onclick = function () { copy('css'); }; $('copyTw').onclick = function () { copy('tw'); };
  update(true);
})();
