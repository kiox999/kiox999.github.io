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

  function S(d){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="'+d+'"/></svg>'}
  var I={play:S('M7 4.5v15l12-7.5z'),pause:S('M6.5 5h4v14h-4zM13.5 5h4v14h-4z'),pt:S('M5 5h2.6v14H5zM20 5v14L9 12z'),nt:S('M16.4 5H19v14h-2.6zM4 5v14l11-7z'),pl:S('M12 5.5v13L3.5 12zM20.5 5.5v13L12 12z'),nl:S('M12 5.5v13l8.5-6.5zM3.5 5.5v13L12 12z'),
    x:S('M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z'),rp:S('M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z')};
  function B(c,l,i){return '<button type="button" class="'+c+'" aria-label="'+l+'">'+i+'</button>'}
  function build(){
    var d=document.createElement('section');d.className='kpl';d.setAttribute('aria-label','流し聴き');
    d.innerHTML='<div class="pg"><i></i></div>'+
      '<div class="mini"><button type="button" class="op" aria-expanded="false" aria-label="くわしく"><small></small><b></b></button>'+B('main','一時停止',I.pause)+B('nt','次の講義',I.nt)+B('x','閉じる',I.x)+'</div>'+
      '<div class="full" hidden><p class="now"></p><div class="c">'+B('pt','前の講義',I.pt)+B('pl','前の段落',I.pl)+B('main','一時停止',I.pause)+B('nl','次の段落',I.nl)+B('nt','次の講義',I.nt)+'</div>'+
      '<div class="o"><input type="range" min="0.5" max="2" step="0.1" aria-label="速さ"><output></output><select aria-label="声" hidden></select>'+B('rp','くり返し',I.rp)+'</div><ol></ol></div>';
    document.body.appendChild(d);
    var q=function(s){return d.querySelector(s)};
    var all=function(c,f){[].forEach.call(d.querySelectorAll('.'+c),function(b){b.onclick=f})};
    ui={d:d,op:q('.op'),h:q('.op small'),a:q('.op b'),full:q('.full'),ol:q('ol'),now:q('.now'),bar:q('.pg i'),mains:d.querySelectorAll('.main'),sp:q('input'),sv:q('output'),rp:q('.rp'),vc:q('select')};
    ui.sp.value=pref('kogi-rate','1');rate();ui.rp.setAttribute('aria-pressed',pref('kogi-play-rep','')==='1');
    q('.x').onclick=close;all('main',toggle);all('nt',function(){nextTrack(true)});
    q('.pt').onclick=function(){go(li>0?ti:Math.max(0,ti-1),0)};q('.pl').onclick=function(){go(ti,Math.max(0,li-1))};q('.nl').onclick=function(){go(ti,li+1)};
    ui.op.onclick=function(){var o=ui.full.hidden;ui.full.hidden=!o;d.classList.toggle('open',o);ui.op.setAttribute('aria-expanded',o);var c=ui.ol.querySelector('.on');if(o&&c)ui.ol.scrollTop=c.offsetTop-8};
    ui.ol.onclick=function(e){var b=e.target.closest('button');if(b)go(+b.dataset.i,0)};
    ui.sp.oninput=rate;ui.sp.onchange=function(){setPref('kogi-rate',ui.sp.value);if(playing)pend=true};
    ui.rp.onclick=function(){var on=ui.rp.getAttribute('aria-pressed')!=='true';ui.rp.setAttribute('aria-pressed',on);setPref('kogi-play-rep',on?'1':'')};
    ui.vc.onchange=function(){var v=voices[+ui.vc.value];if(v)setPref('kogi-voice',v.name);if(playing)pend=true};
    loadVoices();synth.addEventListener?synth.addEventListener('voiceschanged',loadVoices):synth.onvoiceschanged=loadVoices;
  }
  function rate(){var v=+ui.sp.value||1;ui.sv.textContent=v.toFixed(1)+'×';ui.sp.style.setProperty('--p',(v-.5)/1.5*100+'%')}
  function state(on){playing=on;[].forEach.call(ui.mains,function(b){b.innerHTML=on?I.pause:I.play;b.setAttribute('aria-label',on?'一時停止':'再生')});awake(on)}
  function save(){setPref(P,JSON.stringify({key:key,p:T[ti]?T[ti].p:'',i:li,at:Date.now()}))}
  function show(){var t=T[ti];ui.d.dataset.dept=t.dept||'';ui.h.textContent=(t.n||'')+(T.length>1?'　'+(ti+1)+' / '+T.length:'');ui.a.textContent=t.t;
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
    else{token++;synth.cancel();state(false);parts=[];ti=0;li=0;setPref(P,'');ui.h.textContent=ui.now.textContent=misses>=T.length?'読み込めませんでした':'最後まで聴きました';ui.bar.style.width='100%'}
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
    build();T=list;key=o.key||'';misses=0;parts=[];ti=-1;ui.d.setAttribute('aria-label','流し聴き：'+title);document.body.classList.add('kpl-on');
    T.forEach(function(t,i){var x=document.createElement('li'),b=document.createElement('button');b.type='button';b.dataset.i=i;var k=document.createElement('small');k.textContent=t.n||'';x.dataset.dept=t.dept||'';b.appendChild(k);b.appendChild(document.createTextNode(t.t));x.appendChild(b);ui.ol.appendChild(x)});
    var r=o.from||{t:0,i:0};go(r.t,r.i);
  }
  addEventListener('pagehide',function(){if(ok)synth.cancel()});
  window.KPlay={ok:ok,open:open,resume:resume};
})();
