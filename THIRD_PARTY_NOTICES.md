# Third-party notices

## L002 live media format adapter

L002 includes an ES5 translation of the WPNG decoder embedded in the public player at `https://main.uxsyplayer6859599e6c.click/dist/player.dda3be1b.js`. The captured decoder SHA-256 is `f98057587b6616cb5d228d147d77ba33c9a40b915b8a4a3b10ae586dcabb1d99`. Binaryen wasm2js 132.0.0 was used for compatibility with older TVs. The package's `THIRD_PARTY_NOTICE.txt` records provenance. The Film Merkezi MIT license applies to its surrounding adapter; it does not claim ownership of the third-party decoder. No remote JavaScript is executed by this adapter.

## Legacy R001 decoder

R001 decoder arithmetic and legacy variants were adapted from the HDFilmCehennemi Stremio Addon by enXov and its maintained Batuhan4 fork:

- https://github.com/enXov/hdfilmcehennemi-stremio
- https://github.com/Batuhan4/hdfilmcehennemi-stremio

Canonical decoder sources: `arsiv/kaynak/p001/decoder/`. Readable packaged sources: `arsiv/kaynak/cozumleyiciler/r001/resolver.js`. Site and resolver package MIT notices remain alongside their sources. No downloaded site scripts are executed.

```text
MIT License

Copyright (c) 2024 enXov

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
