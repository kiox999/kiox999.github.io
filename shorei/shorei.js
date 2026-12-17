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
  function finish(){
    var n=0;C.steps.forEach(function(s,i){if(same(st.a[i],s.answer))n++});
    var b=el('div','score');
    b.appendChild(el('div','big',n+' / '+C.steps.length));
    b.appendChild(el('p','dx','<small>この症例は</small>'+C.dx));
    var ag=el('button','kbtn ghost again','もう一度');ag.type='button';ag.onclick=function(){st={a:[]};save();render();window.scrollTo({top:0,behavior:'smooth'})};
    b.appendChild(ag);end.appendChild(b);
    var t=el('section','k-take');t.innerHTML='<h2>Take home message</h2><ol>'+C.take.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ol>';end.appendChild(t);
    var s=el('section','k-src');s.innerHTML='<h2>参考文献・資料</h2><ol>'+C.src.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ol>';end.appendChild(s);
    if(!st.fin){st.fin=n;save();try{localStorage.setItem('shorei-done',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('shorei-done')||'{}'),(function(o){o[C.date]=n+'/'+C.steps.length;return o})({}))))}catch(e){}}
  }
  render();
})();
