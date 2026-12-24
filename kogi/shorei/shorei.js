/* 夕方の症例：<script id="case"> の JSON から、順番に解いていく症例ページを組み立てる */
(function(){
  var C=JSON.parse(document.getElementById('case').textContent);
  var KEY='shorei:'+C.date, root=document.getElementById('steps'), end=document.getElementById('end');
  var st; try{st=JSON.parse(localStorage.getItem(KEY))}catch(e){} if(!st||!Array.isArray(st.a))st={a:[]};
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
  var L='ABCDEFGHIJ';
  function same(a,b){a=a.slice().sort();b=b.slice().sort();return a.length===b.length&&a.every(function(x,i){return x===b[i]})}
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
      go.onclick=function(){st.a[i]=pick;save();render();var n=document.getElementById('q'+(i+1));n&&n.querySelector('.res').scrollIntoView({behavior:'smooth',block:'nearest'})};
      q.appendChild(go);
    }else{
      var ok=same(pick,s.answer),r=el('div','res');
      r.appendChild(el('p','v '+(ok?'ok':'ng'),ok?'正解':'正解は '+s.answer.map(function(x){return L[x]}).join('・')));
      r.appendChild(el('div',null,s.explain));q.appendChild(r);
      if(i<C.steps.length-1&&(st.open==null||st.open<=i)){var nx=el('button','kbtn ghost next','次へ');nx.type='button';nx.onclick=function(){st.open=i+1;save();render();var n=document.getElementById('q'+(i+2));n&&n.scrollIntoView({behavior:'smooth',block:'start'})};q.appendChild(nx)}
    }
    return q;
  }
  // 「次へ」を押すまで次の設問は出さない
  function render(){
    root.innerHTML='';end.innerHTML='';
    var last=-1;for(var i=0;i<C.steps.length;i++){if(st.a[i]!=null)last=i;else break}
    var show=Math.min(C.steps.length-1,(st.open!=null?Math.max(st.open,last):last<0?0:last));
    for(var i=0;i<=show;i++){
      var s=C.steps[i],w=el('section','step');w.id='q'+(i+1);
      if(s.info){if(i>0)w.appendChild(el('p','more','そのあと'));w.appendChild(el('div','cinfo',s.info))}
      w.appendChild(stepQ(s,i));root.appendChild(w);
    }
    if(st.a.length>=C.steps.length&&st.a.every(function(x){return x!=null}))finish();
  }
  function openQ(s,i){
    var done=st.a[i]!=null,q=el('div','qcard');
    q.appendChild(el('span','qn','設問 '+(i+1)+' / '+C.steps.length));
    q.appendChild(el('p','qt',s.q));
    var ta=el('textarea','memo');ta.rows=3;ta.placeholder='自分の考えをメモ（この端末だけに残ります）';
    ta.value=(st.m&&st.m[i])||'';ta.oninput=function(){st.m=st.m||{};st.m[i]=ta.value;save()};
    q.appendChild(ta);
    if(!done){var go=el('button','kbtn go','答えを見る');go.type='button';go.onclick=function(){st.a[i]=[];save();render();var n=document.getElementById('q'+(i+1));n&&n.querySelector('.res').scrollIntoView({behavior:'smooth',block:'nearest'})};q.appendChild(go)}
    else{
      var r=el('div','res');r.appendChild(el('p','v','考え方'));r.appendChild(el('div',null,s.explain));q.appendChild(r);
      if(i<C.steps.length-1&&(st.open==null||st.open<=i)){var nx=el('button','kbtn ghost next','次へ');nx.type='button';nx.onclick=function(){st.open=i+1;save();render();var n=document.getElementById('q'+(i+2));n&&n.scrollIntoView({behavior:'smooth',block:'start'})};q.appendChild(nx)}
    }
    return q;
  }
  function finish(){
    var n=0,m=0;C.steps.forEach(function(s,i){if(s.type==='open')return;m++;if(same(st.a[i],s.answer))n++});
    var b=el('div','score');
    b.appendChild(el('div','big',m?n+' / '+m:'おつかれさま'));
    if(m&&m<C.steps.length)b.appendChild(el('p','sub','選択式の設問'));
    var ag=el('button','kbtn ghost again','もう一度');ag.type='button';ag.onclick=function(){st={a:[],m:st.m};save();render();window.scrollTo({top:0,behavior:'smooth'})};
    b.appendChild(ag);end.appendChild(b);
    if(C.discuss){var d=el('section','discuss');d.innerHTML='<h2>解説</h2>'+C.discuss;end.appendChild(d)}
    if(C.course){var g=el('section','discuss');g.innerHTML='<h2>症例の経過</h2>'+C.course;end.appendChild(g)}
    var t=el('section','k-take');t.innerHTML='<h2>Take home message</h2><ol>'+C.take.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ol>';end.appendChild(t);
    var s=el('section','k-src');s.innerHTML='<h2>参考文献・資料</h2><ol>'+C.src.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ol>';end.appendChild(s);
    if(!st.fin){st.fin=n;save();try{localStorage.setItem('shorei-done',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('shorei-done')||'{}'),(function(o){o[C.date]=m?n+'/'+m:'済';return o})({}))))}catch(e){}}
  }
  render();
})();

/* お気に入りとグループ（中身は fav.js） */
(function(){var s=document.createElement('script');s.src='/kogi/fav.js';s.onload=function(){window.KFav.button()};document.head.appendChild(s)})();

/* アプリ（オフラインで読み返す）用 */
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',function(){navigator.serviceWorker.register('/kogi/sw.js',{scope:'/kogi/'}).catch(function(){})});
