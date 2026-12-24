/* きょうの講義：流し聴き。何本かの講義の台本を続けて読む（端末の読み上げ機能を使う）
   KPlay.open(曲名のかわりの見出し, [{p,t,n,dept}], {key, from}) */
(function(){
  'use strict';
  var synth=window.speechSynthesis,ok=!!(synth&&window.SpeechSynthesisUtterance);
  function pref(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}}
  function setPref(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  var P='kogi-play',ui=null,T=[],ti=0,li=0,parts=[],pi=0,token=0,pos=0,pend=false,playing=false,key='',voices=[],lock=null,cache={},misses=0;
  function rank(v){var n=v.name;if(/Google/i.test(n))return 0;if(/Natural|Online|Neural/i.test(n))return 1;if(/Premium|Enhanced|拡張|Kyoko|Otoya|O-ren|Hattori/i.test(n))return 2;if(/Haruka|Ayumi|Ichiro|Sayaka/i.test(n))return 4;return 3}
  function loadVoices(){voices=synth.getVoices().filter(function(v){return /^ja/i.test(v.lang)}).sort(function(a,b){return rank(a)-rank(b)});if(!ui)return;
    ui.vc.textContent='';voices.forEach(function(v,i){var o=document.createElement('option');o.value=i;o.textContent=v.name.replace(/Microsoft |Google /,'').slice(0,18);ui.vc.appendChild(o)});
    ui.vc.hidden=voices.length<2;var w=pref('kogi-voice',''),k=voices.findIndex(function(v){return v.name===w});ui.vc.value=String(k>=0?k:0)}
  function chunks(t){var out=[],buf='';String(t).split(/(?<=[。！？!?])/).forEach(function(s){if((buf+s).length>45&&buf){out.push(buf);buf=s}else buf+=s});if(buf.trim())out.push(buf);return out}
  function load(p){if(cache[p])return cache[p];return cache[p]=fetch(p).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(h){
      var s=new DOMParser().parseFromString(h,'text/html').getElementById('k-say'),a=s?JSON.parse(s.textContent):[];
      a=a.map(function(x){return typeof x==='string'?x:x.t}).filter(Boolean);if(!a.length)throw 0;return a}).catch(function(e){delete cache[p];throw e})}
  /* 聴いているあいだは画面を消さない（消えると読み上げが止まる端末があるため） */
  function awake(on){if(!on){if(lock){lock.release().catch(function(){});lock=null}return}
    if(!lock&&navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').then(function(l){if(!playing){l.release();return}lock=l;l.addEventListener('release',function(){if(lock===l)lock=null})}).catch(function(){})}
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&playing)awake(true)});

  function build(){
    var d=document.createElement('section');d.className='kpl';d.setAttribute('aria-label','流し聴き');
    d.innerHTML='<div class="h"><b></b><button type="button" class="ls" aria-expanded="false">一覧</button><button type="button" class="x" aria-label="閉じる">✕</button></div><ol hidden></ol>'+
      '<div class="tt"><span class="kchip"></span><a></a></div><p class="now"></p><div class="pg"><i></i></div>'+
      '<div class="c"><button type="button" class="pt" aria-label="前の講義"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M5 5h3v14H5zM20 5v14L9 12z"/></svg></button><button type="button" class="pl" aria-label="前の段落"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 5v14L3 12zM21 5v14l-9-7z"/></svg></button><button type="button" class="main" aria-label="一時停止">❚❚</button><button type="button" class="nl" aria-label="次の段落"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 5v14l9-7zM3 5v14l9-7z"/></svg></button><button type="button" class="nt" aria-label="次の講義"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M16 5h3v14h-3zM4 5v14l11-7z"/></svg></button></div>'+
      '<div class="o"><label>速さ <input type="range" min="0.5" max="2" step="0.1"><output></output></label><button type="button" class="rp" aria-pressed="false">くり返し</button><select aria-label="声" hidden></select></div>';
    document.body.appendChild(d);
    var q=function(s){return d.querySelector(s)};
    ui={d:d,h:q('.h b'),ls:q('.ls'),ol:q('ol'),chip:q('.tt .kchip'),a:q('.tt a'),now:q('.now'),bar:q('.pg i'),main:q('.main'),sp:q('input'),sv:q('output'),rp:q('.rp'),vc:q('select')};
    ui.sp.value=pref('kogi-rate','1');rate();ui.rp.setAttribute('aria-pressed',pref('kogi-play-rep','')==='1');
    q('.x').onclick=close;ui.main.onclick=toggle;
    q('.pt').onclick=function(){go(li>0?ti:Math.max(0,ti-1),0)};q('.nt').onclick=function(){nextTrack(true)};
    q('.pl').onclick=function(){go(ti,Math.max(0,li-1))};q('.nl').onclick=function(){go(ti,li+1)};
    ui.ls.onclick=function(){ui.ol.hidden=!ui.ol.hidden;ui.ls.setAttribute('aria-expanded',!ui.ol.hidden);var c=ui.ol.querySelector('.on');if(c)ui.ol.scrollTop=c.offsetTop-60};
    ui.ol.onclick=function(e){var b=e.target.closest('button');if(b)go(+b.dataset.i,0)};
    ui.sp.oninput=rate;ui.sp.onchange=function(){setPref('kogi-rate',ui.sp.value);if(playing)pend=true};
    ui.rp.onclick=function(){var on=ui.rp.getAttribute('aria-pressed')!=='true';ui.rp.setAttribute('aria-pressed',on);setPref('kogi-play-rep',on?'1':'')};
    ui.vc.onchange=function(){var v=voices[+ui.vc.value];if(v)setPref('kogi-voice',v.name);if(playing)pend=true};
    loadVoices();synth.addEventListener?synth.addEventListener('voiceschanged',loadVoices):synth.onvoiceschanged=loadVoices;
  }
  function rate(){var v=+ui.sp.value||1;ui.sv.textContent=v.toFixed(1)+'×';ui.sp.style.setProperty('--p',(v-.5)/1.5*100+'%')}
  function state(on){playing=on;ui.main.textContent=on?'❚❚':'▶';ui.main.setAttribute('aria-label',on?'一時停止':'再生');awake(on)}
  function save(){setPref(P,JSON.stringify({key:key,p:T[ti]?T[ti].p:'',i:li,at:Date.now()}))}
  function show(){var t=T[ti];ui.d.dataset.dept=t.dept||'';ui.chip.textContent=t.n||'';ui.a.textContent=t.t;ui.a.href=t.p;
    [].forEach.call(ui.ol.children,function(x,i){x.className=i===ti?'on':'';if(i===ti)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')})}
  function speak(my){
    if(my!==token)return;
    if(pi>=parts.length){go(ti,li+1);return}
    var u=new SpeechSynthesisUtterance(parts[pi]);pos=0;pend=false;u.lang='ja-JP';var v=voices[+ui.vc.value||0];if(v)u.voice=v;u.rate=+ui.sp.value||1;
    u.onboundary=function(e){if(my!==token||!(e.charIndex>pos))return;pos=e.charIndex;if(pend)again()};
    u.onend=u.onerror=function(){if(my!==token)return;pi++;speak(my)};
    synth.speak(u);
  }
  function again(){token++;synth.cancel();if(pos>0&&parts[pi])parts[pi]=parts[pi].slice(pos);pos=0;var my=token;setTimeout(function(){speak(my)},60)}
  function toggle(){if(playing){token++;synth.cancel();state(false)}else if(parts.length&&pi<parts.length){state(true);again()}else go(ti,li)}
  function nextTrack(hand){
    if(ti+1<T.length)go(ti+1,0,!hand);
    else if(ui.rp.getAttribute('aria-pressed')==='true'&&misses<T.length)go(0,0,!hand);
    else{token++;synth.cancel();state(false);parts=[];ti=0;li=0;setPref(P,'');ui.now.textContent=misses>=T.length?'読み込めませんでした。':'最後まで聴きました。';ui.bar.style.width='100%'}
  }
  function go(t,l,gap){
    token++;synth.cancel();var my=token,moved=t!==ti;ti=t;li=l;state(true);show();if(moved||l===0)ui.bar.style.width='0';
    load(T[ti].p).then(function(a){if(my!==token)return;misses=0;
      if(li>=a.length){nextTrack(false);return}
      ui.now.textContent=a[li];ui.bar.style.width=(li+1)/a.length*100+'%';save();
      parts=chunks(a[li].replace(/～/g,'から'));pi=0;setTimeout(function(){speak(my)},gap?900:60);
      if(T[ti+1])load(T[ti+1].p).catch(function(){});
    }).catch(function(){if(my!==token)return;misses++;nextTrack(false)});
  }
  function close(){token++;if(ok)synth.cancel();state(false);ui.d.remove();ui=null;document.body.classList.remove('kpl-on');dispatchEvent(new Event('kplay-close'))}
  /* 前に途中まで聴いた続きがあれば返す */
  function resume(k,list){var s;try{s=JSON.parse(pref(P,'')||'null')}catch(e){}if(!s||s.key!==k)return null;var i=list.findIndex(function(x){return x.p===s.p});return i<0||(i===0&&!s.i)?null:{t:i,i:s.i||0}}
  function open(title,list,o){
    if(!ok||!list.length)return;o=o||{};
    if(ui)close();synth.cancel();synth.speak(new SpeechSynthesisUtterance(''));
    build();T=list;key=o.key||'';misses=0;parts=[];ti=-1;ui.h.textContent=title;document.body.classList.add('kpl-on');
    T.forEach(function(t,i){var x=document.createElement('li'),b=document.createElement('button');b.type='button';b.dataset.i=i;b.textContent=(t.n?t.n+'　':'')+t.t;x.appendChild(b);ui.ol.appendChild(x)});
    var r=o.from||{t:0,i:0};go(r.t,r.i);
  }
  addEventListener('pagehide',function(){if(ok)synth.cancel()});
  window.KPlay={ok:ok,open:open,resume:resume};
})();
