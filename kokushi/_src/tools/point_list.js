/* 暗記ポイントを箇条書きにする。
   「見出し：本文」の見出しは太字で上に出し、本文は文（。）ごとに1項目。
   1つの文が「、」で3つ以上の短い項目を並べているだけなら、その項目ごとに分ける
   （「治療は」「原因は」のような書き出しがあれば、それを親にして子の箇条書きにする）。
   かっこ（）〈〉｢｣の中の「。」「、」では切らない。 */
function topSplit(s, sep){
  var out = [], d = 0, cur = '';
  for(var i=0;i<s.length;i++){
    var ch = s[i];
    if('（(〈「｢『【'.indexOf(ch)>=0) d++;
    else if('）)〉」｣』】'.indexOf(ch)>=0) d = Math.max(0, d-1);
    if(d===0 && ch===sep){ out.push(cur); cur=''; continue; }
    cur += ch;
  }
  if(cur) out.push(cur);
  return out.map(function(x){ return x.trim(); }).filter(Boolean);
}
function pointItems(sent){
  var segs = topSplit(sent, '、');
  if(segs.length < 3) return [esc(sent)];
  var lead = '', first = segs[0];
  var m = /^(.{1,16}?(?:は|：|:))(?=.)/.exec(first);
  var pairs = segs.slice(1).some(function(x){ return /^[^（(]{1,14}は/.test(x); });
  if(m && !pairs && topSplit(m[1],'、').length===1){ lead = m[1]; segs[0] = first.slice(m[1].length).trim(); }
  if(!segs.every(function(x){ return x.length <= 60; })) return [esc(sent)];
  var sub = '<ul>'+segs.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>';
  return lead ? ['<span class="plead">'+esc(lead.replace(/[：:]$/,''))+'</span>'+sub] : segs.map(esc);
}
function pointBody(t){
  t = String(t||'').trim();
  var title = '', m = /^([^：。、]{2,30})：/.exec(t);
  if(m){ title = m[1]; t = t.slice(m[0].length); }
  var sents = topSplit(t, '。'), items = [];
  sents.forEach(function(s){ items = items.concat(pointItems(s)); });
  if(!title && items.length < 2) return '<p>'+esc(String(arguments[0]||''))+'</p>';
  return (title ? '<p class="ptitle">'+esc(title)+'</p>' : '') + '<ul class="plist">'+items.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul>';
}
