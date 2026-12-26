/* 夕方の症例：<script id="case"> の JSON から、順番に解いていく症例ページを組み立てる */
(function(){
  var C=JSON.parse(document.getElementById('case').textContent);
  var KEY='shorei:'+C.date, root=document.getElementById('steps'), end=document.getElementById('end');
  var st; try{st=JSON.parse(localStorage.getItem(KEY))}catch(e){} if(!st||!Array.isArray(st.a))st={a:[]};
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
  var L='ABCDEFGHIJ';
  function same(a,b){a=a.slice().sort();b=b.slice().sort();return a.length===b.length&&a.every(function(x,i){return x===b[i]})}
  // 症例提示：見出しごとに箱へ分け、PC では1枚のカルテに並べる
  var AREA={'患者':'pt','主訴':'cc','現病歴':'hx','バイタルサイン':'vt','身体所見':'ex','アレルギー':'s1','既往歴':'s2','内服薬':'s3','嗜好歴・生活':'s4'};
  (function(){
    var pres=document.getElementById('case0');if(!pres)return;
    var chart=el('div','chart'),box=null;
    Array.prototype.slice.call(pres.childNodes).forEach(function(n){
      if(n.nodeName==='H2')return;
      if(n.nodeName==='H3'){box=el('div','cbox '+(AREA[n.textContent.trim()]||'xx'));chart.appendChild(box)}
      if(n.nodeType===1&&!box)chart.appendChild(n);else if(box)box.appendChild(n);
    });
    pres.appendChild(chart);
    chart.querySelectorAll('.ex li').forEach(function(li){
      var t=li.firstChild,m=t&&t.nodeType===3&&/^\s*([^：:（）()、。]{1,9})[：:]/.exec(t.data);
      if(!m)return;
      t.data=t.data.slice(m[0].length);
      var b=el('span','ev');while(li.firstChild)b.appendChild(li.firstChild);
      li.className='kv';li.appendChild(el('span','ek'));li.firstChild.textContent=m[1];li.appendChild(b);
    });
    // 症例が画面から外れたら、上の帯から開き直せる
    var bar=document.querySelector('.kbar .wrap');
    if(!bar||!window.HTMLDialogElement||!window.IntersectionObserver)return;
    var o=el('button','kcase','症例を見る');o.type='button';o.hidden=true;bar.appendChild(o);
    o.onclick=function(){
      var d=el('dialog','cdlg'),x=el('button','cx','閉じる'),c=pres.cloneNode(true);
      c.removeAttribute('id');x.type='button';x.onclick=function(){d.close()};d.setAttribute('aria-label','症例');
      d.appendChild(x);d.appendChild(c);document.body.appendChild(d);
      d.addEventListener('click',function(e){if(e.target===d)d.close()});
      d.addEventListener('close',function(){d.remove()});d.showModal();
    };
    new IntersectionObserver(function(es){o.hidden=es[es.length-1].isIntersecting}).observe(pres);
  })();
  function rows(html,first,letters){
    var src=el('div',null,html),out=el('div','rows'),body=null;
    function row(lab){var r=el('div','row'),l=el('div','rl');if(lab)l.appendChild(lab);body=el('div','rb');r.appendChild(l);r.appendChild(body);out.appendChild(r)}
    function head(t){return el('h3',null,t)}
    var re=/^\s*([A-J](?:[・、,][A-J])*)[：:]\s*/;
    Array.prototype.slice.call(src.childNodes).forEach(function(n){
      if(n.nodeType!==1){if(n.nodeType===3&&n.data.trim()){if(!body)row(first);body.appendChild(n)}return}
      var one=n.children.length===1&&/^(B|STRONG)$/.test(n.children[0].nodeName)&&n.children[0].textContent.trim()===n.textContent.trim();
      if(n.nodeName==='H3'||(n.nodeName==='P'&&!n.className&&one&&n.textContent.trim().length<=40&&!/。$/.test(n.textContent.trim()))){
        if(!body&&first){row(first);out.lastChild.className+=' vonly'}
        row(head(n.nodeName==='H3'?n.innerHTML:n.children[0].innerHTML));return;
      }
      // 段落の頭の短い太字（「入院先：ICU。」など）も見出しにする
      var f=n.firstChild,ft=first&&n.nodeName==='P'&&!n.className&&f&&f.nodeName==='B'?f.textContent.trim():'';
      if(ft.length>2&&ft.length<=24&&/。$/.test(ft)&&!re.test(ft)&&n.textContent.trim()!==ft){
        if(!body){row(first);out.lastChild.className+=' vonly'}
        f.remove();var h1=f.innerHTML.trim().replace(/。$/,'');row(head(h1));body.appendChild(n);return;
      }
      var hit=letters&&n.nodeName==='P'&&!n.className&&Array.prototype.some.call(n.children,function(b){return b.nodeName==='B'&&re.test(b.textContent)});
      if(!hit){if(!body)row(first);body.appendChild(n);return}
      var p=null;
      Array.prototype.slice.call(n.childNodes).forEach(function(c){
        var m=c.nodeName==='B'&&re.exec(c.textContent);
        if(m){
          if(!body&&first){row(first);out.lastChild.className+=' vonly'}
          var rest=c.textContent.slice(m[0].length).trim(),h=el('h3'),long=rest.length>34;
          m[1].split(/[・、,]/).forEach(function(x){h.appendChild(el('span','lt',x))});
          if(rest&&!long)h.appendChild(document.createTextNode(rest.replace(/。$/,'')));
          row(h);p=el('p');body.appendChild(p);
          if(long){var w=el('b');w.textContent=rest;p.appendChild(w)}
        }else{if(!p){if(!c.textContent.trim())return;if(!body)row(first);p=el('p');body.appendChild(p)}p.appendChild(c)}
      });
    });
    return out;
  }
  function jump(id,sel){var n=document.getElementById(id);if(n&&sel)n=n.querySelector(sel);if(n)n.scrollIntoView({behavior:'smooth',block:'start'})}
  function answer(i,v){st.a[i]=v;save();render();jump('q'+(i+1),'.res')}
  // 答えたあと：考え方と「次へ」
  function result(s,i){
    var open=s.type==='open',ok=!open&&same(st.a[i],s.answer),r=el('div','res');
    r.appendChild(rows(s.explain,el('p','v '+(open?'':ok?'ok':'ng'),open?'考え方':ok?'正解':'正解は '+s.answer.map(function(x){return L[x]}).join('・')),!open));
    if(i<C.steps.length-1&&(st.open==null||st.open<=i)){var nx=el('button','kbtn next','次の設問へ');nx.type='button';nx.onclick=function(){st.open=i+1;save();render();jump('q'+(i+2))};r.appendChild(nx)}
    return r;
  }
  function stepQ(s,i){
    if(s.type==='open')return openQ(s,i);
    var multi=s.answer.length>1,done=st.a[i]!=null,pick=done?st.a[i].slice():[];
    var q=el('div','qcard');
    q.appendChild(el('span','qn','設問 '+(i+1)+' / '+C.steps.length));
    q.appendChild(el('p','qt',s.q));
    if(multi)q.appendChild(el('p','hint',s.answer.length+'つ選ぶ'));
    var ul=el('ul','ch'),bs=[];
    s.choices.forEach(function(c,k){
      var li=el('li'),b=el('button',null,'<span class="l">'+L[k]+'</span><span>'+c+'</span>');b.type='button';
      b.setAttribute('aria-pressed',pick.indexOf(k)>=0);
      if(done){b.disabled=true;if(s.answer.indexOf(k)>=0)b.className='ok';else if(pick.indexOf(k)>=0)b.className='ng'}
      else b.onclick=function(){
        if(multi){var j=pick.indexOf(k);if(j>=0)pick.splice(j,1);else pick.push(k)}else pick=[k];
        bs.forEach(function(x,m){x.setAttribute('aria-pressed',pick.indexOf(m)>=0)});go.disabled=multi?pick.length!==s.answer.length:!pick.length;
      };
      bs.push(b);li.appendChild(b);ul.appendChild(li);
    });
    q.appendChild(ul);
    if(!done){
      var go=el('button','kbtn go','答える');go.type='button';go.disabled=true;
      go.onclick=function(){answer(i,pick)};
      q.appendChild(go);
    }
    return q;
  }
  // 「次へ」を押すまで次の設問は出さない
  function render(){
    root.innerHTML='';end.innerHTML='';
    var last=-1;for(var i=0;i<C.steps.length;i++){if(st.a[i]!=null)last=i;else break}
    var show=Math.min(C.steps.length-1,(st.open!=null?Math.max(st.open,last):last<0?0:last));
    for(var i=0;i<=show;i++){
      var s=C.steps[i],w=el('section','step'),g=el('div','sq');w.id='q'+(i+1);
      if(s.info){var f=el('div','cinfo',s.info);if(i>0)f.insertBefore(el('p','more','そのあと'),f.firstChild);g.appendChild(f)}
      g.appendChild(stepQ(s,i));w.appendChild(g);
      if(st.a[i]!=null)w.appendChild(result(s,i));
      if(i<show){ // 終わった設問は1行に畳む
        var d=el('details','past'),m=el('summary'),o=s.type==='open',k=!o&&same(st.a[i],s.answer);
        m.appendChild(el('span','qn','設問 '+(i+1)));m.appendChild(el('span','pt',s.q));
        m.appendChild(el('span','pm'+(o?'':k?' ok':' ng'),o?'済':k?'正解':'不正解'));
        d.appendChild(m);d.appendChild(w);root.appendChild(d);
      }else root.appendChild(w);
    }
    if(st.a.length>=C.steps.length&&st.a.every(function(x){return x!=null}))finish();
  }
  function openQ(s,i){
    var done=st.a[i]!=null,q=el('div','qcard');
    q.appendChild(el('span','qn','設問 '+(i+1)+' / '+C.steps.length));
    q.appendChild(el('p','qt',s.q));
    var ta=el('textarea','memo');ta.rows=4;ta.placeholder='自分の考えをメモ（この端末だけに残ります）';
    ta.value=(st.m&&st.m[i])||'';ta.oninput=function(){st.m=st.m||{};st.m[i]=ta.value;save()};
    q.appendChild(ta);
    if(!done){var go=el('button','kbtn go','答えを見る');go.type='button';go.onclick=function(){answer(i,[])};q.appendChild(go)}
    return q;
  }
  function finish(){
    var n=0,m=0;C.steps.forEach(function(s,i){if(s.type==='open')return;m++;if(same(st.a[i],s.answer))n++});
    var b=el('div','score');
    b.appendChild(el('div','big',m?n+' / '+m:'おつかれさま'));
    if(m&&m<C.steps.length)b.appendChild(el('p','sub','選択式の設問'));
    var ag=el('button','kbtn ghost again','もう一度');ag.type='button';ag.onclick=function(){st={a:[],m:st.m};save();render();window.scrollTo({top:0,behavior:'smooth'})};
    b.appendChild(ag);end.appendChild(b);
    if(C.discuss){var d=el('section','discuss');d.innerHTML='<h2>解説</h2>';d.appendChild(rows(C.discuss));end.appendChild(d)}
    if(C.course){var g=el('section','discuss');g.innerHTML='<h2>症例の経過</h2>';g.appendChild(rows(C.course));end.appendChild(g)}
    var t=el('section','k-take');t.innerHTML='<h2>Take home message</h2><ol>'+C.take.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ol>';end.appendChild(t);
    var s=el('section','k-src');s.innerHTML='<h2>参考文献・資料</h2><ol>'+C.src.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ol>';end.appendChild(s);
    if(!st.fin){st.fin=n;save();try{localStorage.setItem('shorei-done',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('shorei-done')||'{}'),(function(o){o[C.date]=m?n+'/'+m:'済';return o})({}))))}catch(e){}}
  }
  render();
  addEventListener('beforeprint',function(){document.querySelectorAll('details.past').forEach(function(d){d.open=true})});
})();

/* お気に入りとグループ（中身は fav.js） */
(function(){var s=document.createElement('script');s.src='/kogi/fav.js';s.onload=function(){window.KFav.button()};document.head.appendChild(s)})();

/* アプリ（オフラインで読み返す）用 */
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',function(){navigator.serviceWorker.register('/kogi/sw.js',{scope:'/kogi/'}).catch(function(){})});
