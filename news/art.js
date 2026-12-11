/* けさの医療ニュース：挿絵
   雑誌の挿絵ふう。生成りの地、網点、ずれ刷り（版ずれ）の影。
   NewsArt(key) → <svg>（viewBox 480x200。サムネは中央 200x200 を使う） */
(function () {
  'use strict';
  // [地, 中間, 墨, 差し色]
  var P = {
    virus:   ['#f6e7dc', '#efc7b3', '#2a1d1a', '#e0401c'],
    heart:   ['#f7e4e2', '#eab7b4', '#2b1a1d', '#c8263f'],
    brain:   ['#ece6f3', '#cfc2e6', '#221d33', '#6a4bc4'],
    lungs:   ['#e3eef0', '#b9d6dc', '#16292e', '#2a8fa3'],
    kidney:  ['#f3e6da', '#e2c2a6', '#2a1d14', '#a4512a'],
    gut:     ['#f5eadb', '#e8cfa6', '#2b2216', '#c8811a'],
    pill:    ['#e4eaf3', '#bfcde4', '#17213a', '#2c55b8'],
    syringe: ['#e3efe9', '#b8d9c8', '#132a20', '#1f8a5a'],
    dna:     ['#e9eaf4', '#c5c8e6', '#1b1d33', '#4b57c8'],
    child:   ['#fbefd6', '#f3d595', '#2d2412', '#d98a10'],
    hospital:['#e4efe8', '#bcd9c6', '#152a1d', '#1f8a4c'],
    coin:    ['#f4ecd6', '#e3cf97', '#2b2412', '#b07d0a'],
    factory: ['#eae9ee', '#c9c7d4', '#1e1d27', '#5b5f75'],
    scalpel: ['#e6ecef', '#c3d0d6', '#182226', '#3d7182'],
    monitor: ['#e2ebe8', '#b6cfc7', '#0f1f1b', '#11a37f'],
    pollen:  ['#f3f0d8', '#e2dc9e', '#262412', '#a9a019'],
    cell:    ['#f4e4ec', '#e4bcd0', '#2b1823', '#b43c7c'],
    paper:   ['#efebe2', '#d9d2c2', '#24221d', '#e0401c']
  };
  var uid = 0;
  function dots(id, c, r, gap) {
    return '<pattern id="' + id + '" width="' + gap + '" height="' + gap + '" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="' + gap / 2 + '" cy="' + gap / 2 + '" r="' + r + '" fill="' + c + '"/></pattern>';
  }
  function lines(id, c, w, gap) {
    return '<pattern id="' + id + '" width="' + gap + '" height="' + gap + '" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="' + w + '" height="' + gap + '" fill="' + c + '"/></pattern>';
  }
  /* 版ずれの影：同じ形を差し色で少しずらして下に敷く */
  function mis(shape, col, dx, dy) {
    return '<g transform="translate(' + (dx || 5) + ' ' + (dy || 4) + ')" fill="' + col + '" stroke="none" opacity=".9">' + shape + '</g>';
  }

  var D = {
    virus: function (c, id) {
      var spikes = '', i, a, x1, y1, x2, y2;
      for (i = 0; i < 14; i++) {
        a = i / 14 * Math.PI * 2;
        x1 = 240 + 52 * Math.cos(a); y1 = 100 + 52 * Math.sin(a);
        x2 = 240 + 74 * Math.cos(a); y2 = 100 + 74 * Math.sin(a);
        spikes += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/><circle cx="' + x2.toFixed(1) + '" cy="' + y2.toFixed(1) + '" r="7"/>';
      }
      var body = '<circle cx="240" cy="100" r="54"/>';
      return '<circle cx="330" cy="58" r="92" fill="url(#d' + id + ')" opacity=".55"/>' +
        mis('<circle cx="240" cy="100" r="54"/>', c[3], 8, 6) +
        '<g stroke="' + c[2] + '" stroke-width="5" fill="' + c[2] + '">' + spikes + '</g>' +
        '<g fill="' + c[0] + '">' + body + '</g><circle cx="240" cy="100" r="54" fill="url(#l' + id + ')"/>' +
        '<circle cx="240" cy="100" r="54" fill="none" stroke="' + c[2] + '" stroke-width="5"/>' +
        '<path d="M212 84c10-8 26-10 38-4M222 118c12 6 30 4 40-6M206 102c4-2 10-2 14 0" fill="none" stroke="' + c[3] + '" stroke-width="5" stroke-linecap="round"/>' +
        '<g fill="' + c[2] + '" opacity=".85"><circle cx="102" cy="58" r="16"/><circle cx="388" cy="150" r="22"/><circle cx="140" cy="158" r="9"/></g>' +
        '<g fill="' + c[3] + '"><circle cx="96" cy="54" r="16" opacity=".55"/><circle cx="382" cy="146" r="22" opacity=".55"/></g>';
    },
    heart: function (c, id) {
      var h = '<path d="M240 172c-58-36-86-66-86-100a44 44 0 0 1 86-14a44 44 0 0 1 86 14c0 34-28 64-86 100z"/>';
      return '<rect x="0" y="110" width="480" height="90" fill="url(#d' + id + ')" opacity=".5"/>' +
        mis(h, c[3], 9, 7) + '<g fill="' + c[2] + '">' + h + '</g>' +
        '<path d="M202 58c10-14 30-16 38-2" fill="none" stroke="' + c[0] + '" stroke-width="6" stroke-linecap="round" opacity=".8"/>' +
        '<path d="M232 40v-22M252 42c4-14 14-22 26-24M218 44c-6-12-16-18-28-18" fill="none" stroke="' + c[2] + '" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M0 116h120l14-30 18 62 16-46 10 14h60" fill="none" stroke="' + c[3] + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path d="M330 116h22l12-26 16 56 14-40 8 10h80" fill="none" stroke="' + c[3] + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
    },
    brain: function (c, id) {
      var b = '<path d="M170 120c-22-6-26-36-8-48c-6-26 18-46 40-36c12-18 42-20 56-4c22-10 50 4 50 28c22 8 26 38 6 50c4 24-20 40-42 32c-14 14-40 14-54 0c-22 8-46-4-48-22z"/>';
      return '<circle cx="250" cy="96" r="96" fill="url(#d' + id + ')" opacity=".5"/>' +
        mis(b, c[3], 8, 6) + '<g fill="' + c[2] + '">' + b + '</g>' +
        '<path d="M244 46c-6 18 8 30-2 48s6 34 0 50M200 70c14 4 20 16 16 28M290 70c-14 6-18 18-12 30M196 122c14-4 28 2 34 14M296 120c-12-2-24 6-28 18" fill="none" stroke="' + c[0] + '" stroke-width="5" stroke-linecap="round" opacity=".85"/>' +
        '<g fill="' + c[3] + '"><circle cx="110" cy="64" r="6"/><circle cx="128" cy="88" r="4"/><circle cx="372" cy="70" r="6"/><circle cx="356" cy="140" r="4"/></g>' +
        '<path d="M110 64l18 24M372 70l-16 70" stroke="' + c[3] + '" stroke-width="2.5"/>';
    },
    lungs: function (c, id) {
      var l = '<path d="M228 56c-30-6-62 34-66 80c-2 24 10 36 30 30l36-14zM252 56c30-6 62 34 66 80c2 24-10 36-30 30l-36-14z"/>';
      return '<rect x="0" y="0" width="480" height="200" fill="url(#l' + id + ')" opacity=".35"/>' +
        mis(l, c[3], 8, 6) + '<g fill="' + c[2] + '">' + l + '</g>' +
        '<path d="M240 20v50M240 70c-10 10-18 20-30 26M240 70c10 10 18 20 30 26M210 96c-10 8-14 22-14 34M270 96c10 8 14 22 14 34" fill="none" stroke="' + c[0] + '" stroke-width="6" stroke-linecap="round"/>' +
        '<g fill="none" stroke="' + c[3] + '" stroke-width="4" stroke-linecap="round"><path d="M84 70c20-10 40 10 60 0"/><path d="M76 96c24-10 44 10 68 0"/><path d="M336 70c20 10 40-10 60 0"/><path d="M336 96c24 10 44-10 68 0"/></g>';
    },
    kidney: function (c, id) {
      var k = '<path d="M190 34c-36 0-52 34-52 62s16 64 52 64c24 0 28-20 20-36s-8-32 0-50s4-40-20-40z"/><path d="M290 34c36 0 52 34 52 62s-16 64-52 64c-24 0-28-20-20-36s8-32 0-50s-4-40 20-40z"/>';
      return '<circle cx="240" cy="200" r="130" fill="url(#d' + id + ')" opacity=".5"/>' +
        mis(k, c[3], 8, 6) + '<g fill="' + c[2] + '">' + k + '</g>' +
        '<path d="M204 100c14 0 22 14 28 40v60M276 100c-14 0-22 14-28 40v60" fill="none" stroke="' + c[2] + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M168 70c-8 12-8 40 0 54M312 70c8 12 8 40 0 54" fill="none" stroke="' + c[0] + '" stroke-width="5" stroke-linecap="round" opacity=".8"/>' +
        '<g fill="' + c[3] + '"><path d="M96 60c6 10 10 16 10 22a10 10 0 0 1-20 0c0-6 4-12 10-22z"/><path d="M384 108c6 10 10 16 10 22a10 10 0 0 1-20 0c0-6 4-12 10-22z"/></g>';
    },
    gut: function (c, id) {
      var st = '<path d="M214 30c-2 26 6 44 26 54c26 12 32 36 18 54c-14 18-46 16-62 4c-10-8-22-2-18 10c6 22 38 36 70 30c46-8 74-48 62-88c-8-30-34-42-48-60c-6-8-8-14-8-22z"/>';
      return '<rect x="0" y="0" width="480" height="200" fill="url(#d' + id + ')" opacity=".4"/>' +
        mis(st, c[3], 8, 6) + '<g fill="' + c[2] + '">' + st + '</g>' +
        '<path d="M224 26v-24" stroke="' + c[2] + '" stroke-width="16" stroke-linecap="round"/>' +
        '<path d="M262 72c18 10 28 26 30 44M210 160c18 8 40 8 56 0" fill="none" stroke="' + c[0] + '" stroke-width="5" stroke-linecap="round" opacity=".8"/>' +
        '<g fill="' + c[3] + '"><circle cx="110" cy="70" r="10"/><circle cx="128" cy="100" r="6"/><circle cx="368" cy="132" r="12"/></g>';
    },
    pill: function (c, id) {
      var cap = function (x, y, r, s) {
        return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')"><rect x="-50" y="-17" width="100" height="34" rx="17" fill="' + c[2] + '"/><path d="M0 -17h33a17 17 0 0 1 0 34h-33z" fill="' + c[0] + '"/><rect x="-50" y="-17" width="100" height="34" rx="17" fill="none" stroke="' + c[2] + '" stroke-width="4"/><path d="M-38 -8h22" stroke="' + c[0] + '" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>';
      };
      var blister = '<rect x="138" y="44" width="150" height="112" rx="14"/>';
      return '<rect x="0" y="0" width="480" height="200" fill="url(#l' + id + ')" opacity=".3"/>' +
        mis(blister, c[3], 8, 6) + '<g fill="' + c[1] + '" stroke="' + c[2] + '" stroke-width="4">' + blister + '</g>' +
        '<g fill="' + c[0] + '" stroke="' + c[2] + '" stroke-width="3">' +
        [0, 1, 2].map(function (i) { return [0, 1].map(function (j) { return '<circle cx="' + (174 + i * 40) + '" cy="' + (78 + j * 46) + '" r="15"/>'; }).join(''); }).join('') + '</g>' +
        '<circle cx="254" cy="124" r="15" fill="' + c[3] + '"/>' +
        cap(318, 70, -32, 1) + cap(340, 140, 18, .8) + cap(96, 150, -60, .7);
    },
    syringe: function (c, id) {
      var s = '<g transform="rotate(-24 240 100)"><rect x="150" y="80" width="150" height="40" rx="6"/><rect x="300" y="92" width="40" height="16"/><rect x="120" y="70" width="14" height="60" rx="3"/><rect x="132" y="94" width="20" height="12"/></g>';
      return '<circle cx="240" cy="100" r="90" fill="url(#d' + id + ')" opacity=".5"/>' + mis(s, c[3], 8, 6) +
        '<g fill="' + c[2] + '">' + s + '</g>' +
        '<g transform="rotate(-24 240 100)"><rect x="200" y="86" width="96" height="28" fill="' + c[3] + '"/><path d="M216 80v12M236 80v12M256 80v12M276 80v12" stroke="' + c[0] + '" stroke-width="4"/><path d="M340 100h58" stroke="' + c[2] + '" stroke-width="4"/></g>' +
        '<g fill="' + c[3] + '"><path d="M392 52c6 10 10 16 10 22a10 10 0 0 1-20 0c0-6 4-12 10-22z"/></g>';
    },
    dna: function (c, id) {
      var a = '', b = '', r = '', i, x, y1, y2;
      for (i = 0; i <= 48; i++) {
        x = 60 + i * 7.5;
        y1 = 100 + 46 * Math.sin(i / 48 * Math.PI * 3);
        y2 = 100 - 46 * Math.sin(i / 48 * Math.PI * 3);
        a += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y1.toFixed(1);
        b += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y2.toFixed(1);
        if (i % 3 === 0) r += '<line x1="' + x.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + (i % 6 ? c[3] : c[2]) + '"/>';
      }
      return '<rect x="0" y="0" width="480" height="200" fill="url(#d' + id + ')" opacity=".35"/>' +
        '<g stroke-width="6" stroke-linecap="round">' + r + '</g>' +
        '<path d="' + a + '" fill="none" stroke="' + c[3] + '" stroke-width="11" stroke-linecap="round" transform="translate(5 4)" opacity=".8"/>' +
        '<path d="' + a + '" fill="none" stroke="' + c[2] + '" stroke-width="10" stroke-linecap="round"/><path d="' + b + '" fill="none" stroke="' + c[2] + '" stroke-width="10" stroke-linecap="round"/>';
    },
    child: function (c, id) {
      var big = '<circle cx="214" cy="62" r="26"/><path d="M168 186c0-56 20-86 46-86s46 30 46 86z"/>';
      var sm = '<circle cx="290" cy="104" r="18"/><path d="M258 186c0-38 14-58 32-58s32 20 32 58z"/>';
      return '<circle cx="250" cy="120" r="100" fill="url(#d' + id + ')" opacity=".55"/>' +
        mis(big + sm, c[3], 7, 5) + '<g fill="' + c[2] + '">' + big + '</g><g fill="' + c[2] + '" opacity=".75">' + sm + '</g>' +
        '<path d="M60 170c40-6 70-30 100-70M330 170c40-10 60-40 90-90" fill="none" stroke="' + c[3] + '" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/>' +
        '<path d="M386 40l7 14 15 2-11 10 3 15-14-8-14 8 3-15-11-10 15-2z" fill="' + c[3] + '"/>';
    },
    hospital: function (c, id) {
      var w = '', i, j;
      for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) w += '<rect x="' + (166 + i * 26) + '" y="' + (82 + j * 28) + '" width="14" height="16" rx="2"/>';
      var bld = '<rect x="150" y="66" width="180" height="134"/><rect x="200" y="28" width="80" height="48"/>';
      return '<rect x="0" y="150" width="480" height="50" fill="url(#l' + id + ')" opacity=".5"/>' +
        mis(bld, c[3], 9, 6) + '<g fill="' + c[2] + '">' + bld + '</g>' +
        '<g fill="' + c[0] + '" opacity=".9">' + w + '</g>' +
        '<rect x="226" y="36" width="28" height="28" rx="4" fill="' + c[0] + '"/><path d="M240 41v18M231 50h18" stroke="' + c[3] + '" stroke-width="6"/>' +
        '<rect x="222" y="168" width="36" height="32" fill="' + c[3] + '"/>' +
        '<circle cx="96" cy="60" r="26" fill="' + c[3] + '" opacity=".35"/>';
    },
    coin: function (c, id) {
      var coins = '', i;
      for (i = 0; i < 5; i++) coins += '<ellipse cx="176" cy="' + (160 - i * 14) + '" rx="44" ry="13"/><rect x="132" y="' + (147 - i * 14) + '" width="88" height="13"/>';
      var bars = '<rect x="262" y="124" width="26" height="60"/><rect x="298" y="98" width="26" height="86"/><rect x="334" y="64" width="26" height="120"/>';
      return '<rect x="0" y="0" width="480" height="200" fill="url(#d' + id + ')" opacity=".35"/>' +
        mis(coins + bars, c[3], 7, 5) + '<g fill="' + c[2] + '">' + coins + bars + '</g>' +
        '<ellipse cx="176" cy="90" rx="44" ry="13" fill="' + c[1] + '" stroke="' + c[2] + '" stroke-width="4"/>' +
        '<text x="176" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="' + c[2] + '" font-family="sans-serif">¥</text>' +
        '<path d="M250 110l36-26 34 14 54-52" fill="none" stroke="' + c[3] + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M356 44h22v22" fill="none" stroke="' + c[3] + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
    },
    factory: function (c, id) {
      var f = '<path d="M150 186V94l40 24V94l40 24V94l40 24V46h30v140z"/><rect x="316" y="104" width="34" height="82" rx="6"/>';
      return '<rect x="0" y="0" width="480" height="200" fill="url(#l' + id + ')" opacity=".3"/>' +
        mis(f, c[3], 8, 6) + '<g fill="' + c[2] + '">' + f + '</g>' +
        '<g fill="' + c[0] + '"><rect x="164" y="150" width="16" height="14"/><rect x="204" y="150" width="16" height="14"/><rect x="244" y="150" width="16" height="14"/></g>' +
        '<path d="M300 104h16M300 140h16" stroke="' + c[2] + '" stroke-width="6"/>' +
        '<g fill="' + c[1] + '"><circle cx="288" cy="30" r="12"/><circle cx="306" cy="16" r="8"/><circle cx="322" cy="8" r="5"/></g>' +
        '<g transform="translate(92 70)"><path d="M0 0h24v30l16 36a8 8 0 0 1-7 12H-9a8 8 0 0 1-7-12L0 30z" fill="' + c[0] + '" stroke="' + c[2] + '" stroke-width="4"/><path d="M-10 60h44l-6-14h-32z" fill="' + c[3] + '"/></g>';
    },
    scalpel: function (c, id) {
      var s = '<g transform="rotate(-18 240 100)"><rect x="120" y="92" width="150" height="18" rx="9"/><path d="M270 92h40c30 0 60 10 70 20c-30 0-80 0-110-2z"/></g>';
      return '<circle cx="250" cy="100" r="96" fill="url(#d' + id + ')" opacity=".45"/>' + mis(s, c[3], 8, 6) +
        '<g fill="' + c[2] + '">' + s + '</g>' +
        '<g transform="rotate(-18 240 100)"><path d="M270 96h40c24 0 48 8 60 14" fill="none" stroke="' + c[0] + '" stroke-width="3" opacity=".8"/></g>' +
        '<path d="M110 160c30-8 60-8 90 0" fill="none" stroke="' + c[3] + '" stroke-width="5" stroke-dasharray="10 8" stroke-linecap="round"/>';
    },
    monitor: function (c, id) {
      var m = '<rect x="140" y="36" width="200" height="128" rx="14"/>';
      return '<rect x="0" y="0" width="480" height="200" fill="url(#d' + id + ')" opacity=".35"/>' +
        mis(m, c[3], 8, 6) + '<g fill="' + c[2] + '">' + m + '</g>' +
        '<path d="M154 108h40l10-24 14 52 14-40 8 12h40l8-14 8 14h38" fill="none" stroke="' + c[3] + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<text x="324" y="68" text-anchor="end" font-size="22" font-weight="900" fill="' + c[0] + '" font-family="sans-serif">72</text>' +
        '<rect x="216" y="164" width="48" height="22" fill="' + c[2] + '"/>';
    },
    pollen: function (c, id) {
      var g = '', i, a;
      for (i = 0; i < 18; i++) { a = i / 18 * Math.PI * 2; g += '<circle cx="' + (240 + 52 * Math.cos(a)).toFixed(1) + '" cy="' + (100 + 52 * Math.sin(a)).toFixed(1) + '" r="9"/>'; }
      return '<rect x="0" y="0" width="480" height="200" fill="url(#d' + id + ')" opacity=".4"/>' +
        mis('<circle cx="240" cy="100" r="58"/>', c[3], 8, 6) + '<g fill="' + c[2] + '"><circle cx="240" cy="100" r="54"/>' + g + '</g>' +
        '<circle cx="240" cy="100" r="34" fill="url(#l' + id + ')"/>' +
        '<g fill="' + c[3] + '"><circle cx="108" cy="58" r="12"/><circle cx="380" cy="148" r="16"/><circle cx="140" cy="150" r="7"/><circle cx="360" cy="50" r="6"/></g>';
    },
    cell: function (c, id) {
      var cell = '<path d="M180 70c20-36 90-46 120-10c34 6 46 52 20 78c-10 36-70 46-100 26c-40 0-60-50-40-94z"/>';
      return '<circle cx="250" cy="100" r="98" fill="url(#d' + id + ')" opacity=".45"/>' +
        mis(cell, c[3], 8, 6) + '<g fill="' + c[2] + '">' + cell + '</g>' +
        '<circle cx="248" cy="104" r="26" fill="' + c[3] + '"/><circle cx="242" cy="98" r="8" fill="' + c[0] + '" opacity=".8"/>' +
        '<g fill="' + c[0] + '" opacity=".8"><circle cx="206" cy="86" r="5"/><circle cx="296" cy="80" r="4"/><circle cx="290" cy="140" r="6"/><circle cx="210" cy="136" r="4"/></g>' +
        '<g stroke="' + c[2] + '" stroke-width="5" stroke-linecap="round"><path d="M110 60l22 10M106 92h24M370 70l-22 12M374 120h-24"/></g>';
    },
    paper: function (c, id) {
      var p = '<rect x="170" y="28" width="140" height="160" rx="8"/>';
      return '<rect x="0" y="0" width="480" height="200" fill="url(#l' + id + ')" opacity=".3"/>' +
        mis(p, c[3], 8, 6) + '<g fill="' + c[0] + '" stroke="' + c[2] + '" stroke-width="5">' + p + '</g>' +
        '<rect x="188" y="48" width="70" height="16" fill="' + c[2] + '"/><path d="M188 82h104M188 100h104M188 118h80M188 136h104M188 154h60" stroke="' + c[2] + '" stroke-width="6" opacity=".55"/>';
    }
  };
  var ALIAS = { pills: 'pill', drug: 'pill', baby: 'child', ecg: 'monitor', money: 'coin', allergy: 'pollen', cancer: 'cell', gene: 'dna', vaccine: 'syringe', surgery: 'scalpel' };

  window.NewsArt = function (key, big, shift) {
    key = ALIAS[key] || key;
    var c = P[key] || P.paper, d = D[key] || D.paper, id = 'na' + (++uid);
    var vb = big ? '0 0 480 200' : '100 -20 280 240';
    return '<svg viewBox="' + vb + '" preserveAspectRatio="xMidYMid ' + (big ? 'slice' : 'meet') + '" aria-hidden="true"><defs>' +
      dots('d' + id, c[2], 1.6, 7) + lines('l' + id, c[2], 1.2, 6) + '</defs>' +
      '<rect x="-200" y="-200" width="880" height="600" fill="' + c[0] + '"/>' +
      '<circle cx="' + (big ? 120 : 200) + '" cy="40" r="80" fill="' + c[1] + '" opacity=".75"/>' +
      (shift ? '<g transform="translate(' + shift + ' 0)">' + d(c, id) + '</g>' : d(c, id)) + '</svg>';
  };
  window.NewsArt.keys = Object.keys(P);
  window.NewsArt.bg = function (key) { return (P[ALIAS[key] || key] || P.paper)[0]; };
})();
