# Box Shadow Maker

Design layered CSS `box-shadow` values with a live preview and copy the code. Stack as many layers as you like, generate a smooth realistic shadow in one click, or paste an existing shadow to tweak it.

**Live demo:** https://itsmefaijas.github.io/box-shadow-maker/

## Features

- Layers with X/Y offset, blur, spread, colour, opacity and inset; reorder or remove
- Smooth-shadow generator: several eased layers for a soft, natural depth
- Presets: soft card, Material, floating, glow, inset well, neumorphic, hard offset
- Paste any `box-shadow` value (with `rgba()`, hex, named colours, `inset`) to edit it
- Change page and box colours and corner radius to test the look
- Copy CSS or a Tailwind arbitrary class like `shadow-[0_1px_2px_0_rgba(0,0,0,0.5)]`

## Use it in code

```js
const Shadow = require('./shadow.js');
Shadow.toCss([{ x: 0, y: 8, blur: 24, spread: -4, color: '#0b1f33', alpha: 0.12 }]);
Shadow.parse('inset 0 0 0 1px rgba(0,0,0,.1)');
Shadow.smooth({ layers: 5, distance: 32, blur: 48, alpha: 0.25 });
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
