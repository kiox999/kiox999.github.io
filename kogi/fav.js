/* きょうの講義：お気に入りとグループ（一覧・講義・症例のページで共通）
   kogi-fav        … [{p,t,d,dept,n,c,at}]（p は /kogi/ からの道すじ）
   kogi-fav-groups … { id: {n:名前, t:作った時刻, m:{p:入れた時刻}} }。1本を何個のグループに入れてもよい
   どちらもログイン中は /common/ksync.js が引き継ぐ */
(function(){
  'use strict';
  var K='kogi-fav',G='kogi-fav-groups';
  function rd(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'?v:d}catch(e){return d}}
  function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function favs(){var a=rd(K,[]);return Array.isArray(a)?a.filter(function(x){return x&&x.p}):[]}
  function has(p){return favs().some(function(x){return x.p===p})}
  function add(it){if(has(it.p))return;it.at=Date.now();var a=favs();a.unshift(it);wr(K,a)}
  function raw(){var o=rd(G,{});return Array.isArray(o)?{}:o}
  function groups(){var o=raw();return Object.keys(o).map(function(id){return{id:id,n:o[id].n||'',t:o[id].t||0,m:o[id].m||{}}}).sort(function(a,b){return a.t-b.t})}
  function of(p){return groups().filter(function(g){return g.m[p]})}
  function remove(p){wr(K,favs().filter(function(x){return x.p!==p}));var o=raw(),ch=false;Object.keys(o).forEach(function(id){if(o[id].m&&o[id].m[p]){delete o[id].m[p];ch=true}});if(ch)wr(G,o)}
  function make(n){n=String(n||'').trim().slice(0,30);if(!n)return null;var hit=groups().filter(function(g){return g.n===n})[0];if(hit)return hit.id;
    var o=raw(),id='g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);o[id]={n:n,t:Date.now(),m:{}};wr(G,o);return id}
  function rename(id,n){n=String(n||'').trim().slice(0,30);var o=raw();if(!n||!o[id])return;o[id].n=n;wr(G,o)}
  function drop(id){var o=raw();delete o[id];wr(G,o)}
  function put(id,it,on){var o=raw();if(!o[id])return;o[id].m=o[id].m||{};if(on){add(it);o[id].m[it.p]=Date.now()}else delete o[id].m[it.p];wr(G,o)}

  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function dialog(title){
    var d=el('dialog','kdlg');d.setAttribute('aria-label',title);d.appendChild(el('h2','',title));document.body.appendChild(d);
    d.addEventListener('click',function(e){if(e.target===d)d.close()});
    d.addEventListener('close',function(){d.remove()});
    return d;
  }
  /* 1本をどのグループに入れるか選ぶ */
  function sheet(it,cb){
    var d=dialog('グループに入れる');d.appendChild(el('p','kd-t',it.t));
    var box=el('div','kd-l');d.appendChild(box);
    function draw(){box.textContent='';groups().forEach(function(g){
      var l=el('label'),c=el('input');c.type='checkbox';c.checked=!!g.m[it.p];l.appendChild(c);l.appendChild(el('span','',g.n));
      c.onchange=function(){put(g.id,it,c.checked);if(cb)cb()};box.appendChild(l)})}
    draw();
    var f=el('form','kd-n'),i=el('input'),b=el('button','','追加');i.type='text';i.maxLength=30;i.placeholder='新しいグループ名';i.setAttribute('aria-label','新しいグループ名');b.type='submit';f.appendChild(i);f.appendChild(b);
    f.onsubmit=function(e){e.preventDefault();var id=make(i.value);if(!id)return;put(id,it,true);i.value='';draw();if(cb)cb()};
    d.appendChild(f);
    var ok=el('button','kd-ok','閉じる');ok.type='button';ok.onclick=function(){d.close()};d.appendChild(ok);
    d.showModal();if(!groups().length)i.focus();
  }
  /* グループの名前をつける・変える */
  function name(title,v,cb){
    var d=dialog(title),f=el('form','kd-n'),i=el('input'),b=el('button','','決定');i.type='text';i.maxLength=30;i.value=v||'';i.setAttribute('aria-label','グループ名');b.type='submit';f.appendChild(i);f.appendChild(b);
    f.onsubmit=function(e){e.preventDefault();if(!i.value.trim())return;cb(i.value);d.close()};d.appendChild(f);d.showModal();i.focus();i.select();
  }
  /* 講義・症例のページのボタン */
  function button(){
    var p=location.pathname.replace(/^.*?\/kogi\//,''),acts=document.querySelector('.kacts');
    if(!acts){var h=document.querySelector('.khead');if(!h)return;acts=el('div','kacts');h.appendChild(acts)}
    var h1=document.querySelector('.khead h1'),ch=document.querySelector('.khead .kchip'),m=p.match(/(\d{4}-\d{2}-\d{2})/);
    var it={p:p,t:h1?h1.textContent.trim():document.title,d:m?m[1]:'',dept:document.body.dataset.dept||'',n:ch?ch.textContent.trim():'',c:/^shorei\//.test(p)?1:0};
    var b=el('button','kbtn ghost kfav'),g=el('button','kbtn ghost');b.type=g.type='button';
    function draw(){var f=has(p),n=of(p);b.textContent=f?'★ お気に入り済み':'☆ お気に入りに追加';b.setAttribute('aria-pressed',f);g.hidden=!f;g.textContent=n.length?'グループ：'+n.map(function(x){return x.n}).join('・'):'グループに入れる'}
    b.onclick=function(){if(has(p)){if(of(p).length&&!confirm('グループからも外れます。お気に入りをやめますか？'))return;remove(p)}else add(it);draw()};
    g.onclick=function(){sheet(it,draw)};
    draw();acts.appendChild(b);acts.appendChild(g);
    addEventListener('storage',function(e){if(e.key===K||e.key===G)draw()});
  }
  window.KFav={favs:favs,has:has,add:add,remove:remove,groups:groups,of:of,make:make,rename:rename,drop:drop,put:put,sheet:sheet,name:name,button:button};
})();
