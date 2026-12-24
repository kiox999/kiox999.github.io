/* きょうの講義：台本の読み上げ（端末の読み上げ機能を使う。録音ファイルは使わない） */
(function(){
  'use strict';
  var data=document.getElementById('k-say');
  var btn=document.getElementById('k-listen');
  if(!data||!btn)return;
  var lines=[];try{lines=JSON.parse(data.textContent)}catch(e){}
  if(!lines.length){btn.hidden=true;return}
  lines=lines.map(function(x){return typeof x==='string'?{t:x}:x});
  var ck=document.querySelector('.kchk');
  if(ck&&!ck.classList.contains('ok'))lines.unshift({t:ck.classList.contains('part')?'この講義には、確認中の箇所があります。':'この講義は、まだチェック前です。'});
  var synth=window.speechSynthesis;
  if(!synth||!window.SpeechSynthesisUtterance){btn.hidden=true;return}

  /* 台本の一覧 */
  var box=document.getElementById('k-script');
  if(box){box.innerHTML='<summary>台本を見る（'+lines.length+'段落）</summary><ol>'+lines.map(function(l,i){return '<li data-i="'+i+'"></li>'}).join('')+'</ol>';
    Array.prototype.forEach.call(box.querySelectorAll('li'),function(li,i){li.textContent=lines[i].t;li.style.cursor='pointer';li.addEventListener('click',function(){play(i)})})}

  /* 操作バー */
  var bar=document.createElement('div');bar.className='kplay';bar.setAttribute('role','region');bar.setAttribute('aria-label','読み上げ');
  bar.innerHTML='<button class="main" type="button" aria-label="一時停止">❚❚</button><span class="now" aria-live="polite"></span><button class="nx" type="button" aria-label="次の段落">⏭</button><span class="spd"><small>0.5</small><input class="sp" type="range" min="0.5" max="2" step="0.1" value="1" aria-label="速さ"><small>2.0</small><button class="sv" type="button" aria-label="速さを1.0倍に戻す">1.0×</button></span><select class="vc" aria-label="声" hidden></select><button class="x" type="button" aria-label="閉じる">✕</button>';
  document.body.appendChild(bar);
  var bMain=bar.querySelector('.main'),now=bar.querySelector('.now'),sp=bar.querySelector('.sp'),sv=bar.querySelector('.sv'),vc=bar.querySelector('.vc');
  function pref(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}}
  function setPref(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function drawRate(){var v=+sp.value||1;sv.textContent=v.toFixed(1)+'×';sp.setAttribute('aria-valuetext',v.toFixed(1)+'倍');sp.style.setProperty('--p',(v-.5)/1.5*100+'%')}
  sp.value=pref('kogi-rate','1');drawRate();

  /* 声：自然に聞こえるものから順に */
  var voices=[];
  function rank(v){var n=v.name;if(/Google/i.test(n))return 0;if(/Natural|Online|Neural/i.test(n))return 1;if(/Premium|Enhanced|拡張|Kyoko|Otoya|O-ren|Hattori/i.test(n))return 2;if(/Haruka|Ayumi|Ichiro|Sayaka/i.test(n))return 4;return 3}
  function loadVoices(){voices=synth.getVoices().filter(function(v){return /^ja/i.test(v.lang)}).sort(function(a,b){return rank(a)-rank(b)});
    vc.innerHTML=voices.map(function(v,i){return '<option value="'+i+'">'+v.name.replace(/Microsoft |Google /,'').slice(0,18)+'</option>'}).join('');
    vc.hidden=voices.length<2;var want=pref('kogi-voice','');var k=voices.findIndex(function(v){return v.name===want});vc.value=String(k>=0?k:0)}
  loadVoices();synth.onvoiceschanged=loadVoices;

  /* 長い段落は文で区切って読む（ブラウザによっては長文が途中で止まるため） */
  function chunks(t){var out=[],buf='';String(t).split(/(?<=[。！？!?])/).forEach(function(s){if((buf+s).length>45&&buf){out.push(buf);buf=s}else buf+=s});if(buf.trim())out.push(buf);return out}
  var idx=-1,parts=[],pi=0,paused=false,playing=false,token=0,pos=0,pend=false;
  function mark(i){
    Array.prototype.forEach.call(document.querySelectorAll('.saying'),function(e){e.classList.remove('saying')});
    if(i<0)return;
    var l=lines[i];now.textContent=l.t;
    if(box){var li=box.querySelector('li[data-i="'+i+'"]');if(li)li.classList.add('saying')}
    if(l.at){var s=document.getElementById(l.at);if(s){s.classList.add('saying');var r=s.getBoundingClientRect();if(r.top<60||r.top>innerHeight*.6)s.scrollIntoView({behavior:'smooth',block:'start'})}}
  }
  function speakPart(my){
    if(my!==token)return;
    if(pi>=parts.length){next();return}
    var u=new SpeechSynthesisUtterance(parts[pi]);pos=0;pend=false;
    u.lang='ja-JP';var v=voices[+vc.value||0];if(v)u.voice=v;u.rate=+sp.value||1;u.pitch=1;
    /* 速さ・声の変更は、次の語の頭で切り替える。語の位置を返さない端末では次の文から。どちらも前には戻らない */
    u.onboundary=function(e){if(my!==token||!(e.charIndex>pos))return;pos=e.charIndex;if(pend)again()};
    u.onend=function(){if(my!==token)return;pi++;speakPart(my)};
    u.onerror=function(){if(my!==token)return;pi++;speakPart(my)};
    synth.speak(u);
  }
  function play(i){
    token++;synth.cancel();bar.classList.add('on');playing=true;paused=false;bMain.textContent='❚❚';bMain.setAttribute('aria-label','一時停止');
    idx=i;if(idx>=lines.length){stop(true);return}
    mark(idx);parts=chunks(lines[idx].t.replace(/～/g,'から'));pi=0;var my=token;setTimeout(function(){speakPart(my)},60);
  }
  /* 止まったところ（わからなければその文の頭）から続ける */
  function again(){token++;synth.cancel();if(pos>0&&parts[pi])parts[pi]=parts[pi].slice(pos);pos=0;var my=token;setTimeout(function(){speakPart(my)},60)}
  function next(){play(idx+1)}
  function stop(done){token++;synth.cancel();playing=false;paused=false;mark(-1);if(done){now.textContent='最後まで読みました';bMain.textContent='▶';idx=-1}}
  btn.addEventListener('click',function(){if(playing&&!paused){return}play(idx>=0?idx:0)});
  bMain.addEventListener('click',function(){
    if(!playing){play(idx>=0?idx:0);return}
    if(paused){paused=false;bMain.textContent='❚❚';bMain.setAttribute('aria-label','一時停止');again()}
    else{paused=true;bMain.textContent='▶';bMain.setAttribute('aria-label','再開');token++;synth.cancel()}
  });
  bar.querySelector('.nx').addEventListener('click',function(){play(idx+1)});
  bar.querySelector('.x').addEventListener('click',function(){stop(false);bar.classList.remove('on');idx=-1});
  function setRate(){drawRate();setPref('kogi-rate',sp.value);if(playing&&!paused)pend=true}
  sp.addEventListener('input',drawRate);
  sp.addEventListener('change',setRate);
  sv.addEventListener('click',function(){if(+sp.value===1)return;sp.value='1';setRate()});
  vc.addEventListener('change',function(){var v=voices[+vc.value];if(v)setPref('kogi-voice',v.name);if(playing&&!paused)pend=true});
  addEventListener('pagehide',function(){synth.cancel()});
})();

/* お気に入り（この端末に保存。一覧の「お気に入り」タブに出る） */
(function(){
  var K='kogi-fav',p=location.pathname.replace(/^.*?\/kogi\//,'');
  function get(){try{return JSON.parse(localStorage.getItem(K)||'[]')}catch(e){return[]}}
  function put(a){try{localStorage.setItem(K,JSON.stringify(a))}catch(e){}}
  var acts=document.querySelector('.kacts');
  if(!acts){acts=document.createElement('div');acts.className='kacts';var h=document.querySelector('.khead');if(!h)return;h.appendChild(acts)}
  var b=document.createElement('button');b.type='button';b.className='kbtn ghost kfav';
  function on(){return get().some(function(x){return x.p===p})}
  function draw(){var f=on();b.textContent=f?'★ お気に入り済み':'☆ お気に入りに追加';b.setAttribute('aria-pressed',f)}
  b.onclick=function(){
    var a=get().filter(function(x){return x.p!==p});
    if(!on()){var h1=document.querySelector('.khead h1'),ch=document.querySelector('.khead .kchip'),m=p.match(/(\d{4}-\d{2}-\d{2})/);
      a.unshift({p:p,t:h1?h1.textContent.trim():document.title,d:m?m[1]:'',dept:document.body.dataset.dept||'',n:ch?ch.textContent.trim():'',c:/^shorei\//.test(p)?1:0,at:Date.now()})}
    put(a);draw();
  };
  draw();acts.appendChild(b);
})();

/* 広い画面で使う目次（本文の見出しから作る。表示するかどうかは kogi.css が決める） */
(function(){
  'use strict';
  var main=document.querySelector('main.wrap'),body=document.querySelector('.kbody');
  if(!main||!body)return;
  var hs=[].slice.call(body.querySelectorAll('section > h2'));
  if(hs.length<3)return;
  var nav=document.createElement('nav');nav.className='ktoc';nav.setAttribute('aria-label','目次');
  var ol=document.createElement('ol'),links=[];
  hs.forEach(function(h,i){var sec=h.parentNode;if(!sec.id)sec.id='ksec'+(i+1);
    var li=document.createElement('li'),a=document.createElement('a');a.href='#'+sec.id;a.textContent=h.textContent.trim();
    li.appendChild(a);ol.appendChild(li);links.push({a:a,sec:sec})});
  var b=document.createElement('b');b.textContent='目次';nav.appendChild(b);nav.appendChild(ol);
  main.insertBefore(nav,main.firstChild);document.body.classList.add('k-toc');
  var cur=null;
  function mark(){var y=90,on=links[0];links.forEach(function(l){if(l.sec.getBoundingClientRect().top<=y)on=l});
    if(links[0].sec.getBoundingClientRect().top>y)on=null;
    if(on===cur)return;cur=on;links.forEach(function(l){l.a.classList.toggle('on',l===on)})}
  var tick=false;addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;mark()})},{passive:true});
  mark();
})();

/* アプリ（オフラインで読み返す）用 */
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',function(){navigator.serviceWorker.register('/kogi/sw.js',{scope:'/kogi/'}).catch(function(){})});
