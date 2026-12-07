/* 昼休みダービー：走る人の絵（右向き、ゼッケンつき）。window.DerbySprite(id, 枠色, 文字色, 馬番) で SVG を返す */
(function () {
  'use strict';
  var SKIN = '#f2c7a1', SHOE = '#2b2b30';
  /* top：上の服 / pants：ズボン / coat：白衣を着る / hair：髪 / acc：小物 */
  var LOOK = {
    ken:    { top: '#3b7dd8', pants: '#3b7dd8', coat: true,  hair: '#2a2420', acc: ['phs'] },
    ns:     { top: '#24467a', pants: '#24467a', coat: false, hair: '#5b3a24', acc: ['bun'] },
    geka:   { top: '#2f8f6a', pants: '#2f8f6a', coat: false, hair: '#2a2420', acc: ['cap', 'mask'] },
    yaku:   { top: '#6b7a8c', pants: '#4b5563', coat: true,  hair: '#3a2f2a', acc: ['glasses'] },
    kensa:  { top: '#7b61c9', pants: '#7b61c9', coat: true,  hair: '#1f1f22', acc: [] },
    jimu:   { top: '#f4f4f6', pants: '#2f3e57', coat: false, hair: '#3a2f2a', acc: ['vest'] },
    rad:    { top: '#1f5f8b', pants: '#1f5f8b', coat: false, hair: '#2a2420', acc: [] },
    pt:     { top: '#e2742b', pants: '#2a2a2e', coat: false, hair: '#2a2420', acc: ['band'] },
    shicho: { top: '#18233f', pants: '#18233f', coat: false, hair: '#8b8b92', acc: ['bun'] },
    naika:  { top: '#3b7dd8', pants: '#3b7dd8', coat: true,  hair: '#2a2420', acc: ['bags', 'messy'] },
    me:     { top: '#2a9d8f', pants: '#2a2a2e', coat: false, hair: '#3a2f2a', acc: [] },
    eiyo:   { top: '#ffffff', pants: '#3a3a40', coat: false, hair: '#5b3a24', acc: ['apron', 'bandana'] },
    incho:  { top: '#2a2a33', pants: '#2a2a33', coat: false, hair: '#c9c9cf', acc: ['tie'] },
    kyoju:  { top: '#6b6b74', pants: '#3a3a40', coat: true,  hair: '#d6d6db', acc: ['glasses'] }
  };
  function has(l, a) { return l.acc.indexOf(a) >= 0; }
  function sprite(id, color, ink, gate) {
    var l = LOOK[id] || LOOK.ken;
    var sleeve = l.coat ? '#ffffff' : (has(l, 'vest') ? '#f4f4f6' : l.top);
    var o = '<svg class="spr" viewBox="0 0 44 54" aria-hidden="true">';
    o += '<ellipse cx="22" cy="51" rx="12" ry="2.6" fill="#000" opacity=".2"/>';
    o += '<g class="bd">';
    /* 奥の脚と腕 */
    o += '<g class="lg lgB"><path d="M22 33 L20 46" stroke="' + l.pants + '" stroke-width="5" stroke-linecap="round" opacity=".78"/><path d="M18 47 h5" stroke="' + SHOE + '" stroke-width="3.2" stroke-linecap="round"/></g>';
    o += '<g class="ar arB"><path d="M22 22 L16 30" stroke="' + sleeve + '" stroke-width="4" stroke-linecap="round" opacity=".85"/><circle cx="16" cy="30.5" r="1.9" fill="' + SKIN + '"/></g>';
    /* 胴 */
    o += '<rect x="15.5" y="19" width="13" height="16" rx="5" fill="' + l.top + '" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>';
    if (l.coat) o += '<path d="M14.5 20 Q22 17 29.5 20 L30.5 38 L13.5 38 Z" fill="#fbfbfd" stroke="#c9ced6" stroke-width=".9"/><path d="M21 20 L22.8 30 L24.6 20 Z" fill="' + l.top + '"/>';
    if (has(l, 'vest')) o += '<path d="M15.5 21 Q22 19 28.5 21 L28.5 34 L15.5 34 Z" fill="#2f3e57"/>';
    if (has(l, 'apron')) o += '<path d="M17 21 h10 v15 q-5 2 -10 0 z" fill="#f2f2f2" stroke="#d2d2d6" stroke-width=".8"/>';
    if (has(l, 'tie')) o += '<path d="M21.6 20 L22.4 20 L23.2 27 L22 29 L20.8 27 Z" fill="#c8302a"/>';
    /* ゼッケン */
    o += '<rect x="16.6" y="24" width="11" height="8.6" rx="1.6" fill="' + color + '" stroke="#18181b" stroke-width=".9"/>';
    o += '<text x="22.1" y="30.7" font-size="7.2" font-weight="900" text-anchor="middle" fill="' + ink + '" font-family="system-ui,sans-serif">' + gate + '</text>';
    /* 手前の脚と腕 */
    o += '<g class="lg lgF"><path d="M22 33 L24 46" stroke="' + l.pants + '" stroke-width="5" stroke-linecap="round"/><path d="M22.5 47 h5.5" stroke="' + SHOE + '" stroke-width="3.4" stroke-linecap="round"/></g>';
    o += '<g class="ar arF"><path d="M22 22 L28 29.5" stroke="' + sleeve + '" stroke-width="4.2" stroke-linecap="round" stroke-opacity="1"/><circle cx="28.4" cy="30.2" r="2" fill="' + SKIN + '"/>' + (has(l, 'phs') ? '<rect x="27.6" y="27" width="3" height="5" rx=".8" fill="#e6e6ea" stroke="#333" stroke-width=".5"/>' : '') + '</g>';
    /* 頭 */
    if (has(l, 'bun')) o += '<circle cx="16.2" cy="9.5" r="3.4" fill="' + l.hair + '"/>';
    o += '<circle cx="23" cy="12" r="7.2" fill="' + SKIN + '"/>';
    if (has(l, 'cap')) o += '<path d="M15.4 11.2 a7.7 7.7 0 0 1 15.3 -1.2 Q23 8.6 15.4 11.2 Z" fill="#3aa57a"/><path d="M15.4 11.2 a7.7 7.7 0 0 1 15.3 -1.2" fill="#46b98a"/>';
    else if (has(l, 'bandana')) o += '<path d="M15.6 10.8 a7.5 7.5 0 0 1 15 -1 L15.6 10.8 Z" fill="#e35d5b"/><path d="M15.8 10.6 l-3 2.6 l3.8 -.4 z" fill="#e35d5b"/>';
    else o += '<path d="M15.8 12.6 Q15.2 4.4 23.6 4.6 Q30.6 5 30.4 10.2 Q26 7.6 21.6 9.2 Q19 10.2 17.8 13.4 Z" fill="' + l.hair + '"/>' +
      (has(l, 'messy') ? '<path d="M18 5.6 l-1.6 -2.2 M22 4.6 l.2 -2.6 M26 5 l1.6 -2" stroke="' + l.hair + '" stroke-width="1.4" stroke-linecap="round"/>' : '');
    if (has(l, 'band')) o += '<path d="M16 9.4 Q23 6.4 30.4 9" stroke="#fff" stroke-width="1.8" fill="none"/>';
    o += '<circle cx="26.6" cy="12.2" r="1" fill="#222"/><path d="M28.2 15.6 q-1.2 .9 -2.6 .5" stroke="#a5604a" stroke-width=".8" fill="none" stroke-linecap="round"/>';
    if (has(l, 'glasses')) o += '<rect x="24.6" y="10.3" width="4.6" height="3.4" rx="1.2" fill="none" stroke="#222" stroke-width=".8"/><path d="M24.6 11.6 h-3" stroke="#222" stroke-width=".7"/>';
    if (has(l, 'bags')) o += '<path d="M25.4 13.9 q1.2 .8 2.4 0" stroke="#8a5a8c" stroke-width=".8" fill="none"/>';
    if (has(l, 'mask')) o += '<path d="M24.2 14 L30 13.2 L29.6 17.4 L24.6 17.2 Z" fill="#bfe6d4" stroke="#8cc7ad" stroke-width=".5"/>';
    o += '</g></svg>';
    return o;
  }
  window.DerbySprite = sprite;
})();
