/* 「遊んで覚える」：闘地主・クリベッジ・ドゥラーク・八八 */
(function(){
'use strict';
const FD=globalThis.FD,{range,suit,rank}=FD,C=FD.lesC,c1=x=>C(x)[0],LES=FD.LES,G=FD.GOAL;
const mk=(id,n,o,x)=>Object.assign(FD.create(id,n,o,5,{hm:range(n,i=>i===0)}),x);
const rest=(N,used,seed)=>FD.shuffle({rs:seed||77},range(N).filter(c=>!used.includes(c)));
const pick=(L,go)=>s=>{const x=C(L).filter(c=>!(s.x||[]).includes(c));return x.length?['c:'+x[0]]:[go]};

/* ---- 闘地主 ---- */
const dz=(h,x)=>()=>{const w=FD.dou.w,so=a=>a.sort((p,q)=>w(q)-w(p)||suit(p)-suit(q)),H=h.map(C),k=C(x.kit||'S3 H3 D3'),last=x.lc?C(x.lc):null;return mk('dou',3,{len:1},Object.assign({hand:H.map(so),kit:k,dead:[],lord:1,bid:[0,2,0],top:2,last:last?{s:x.ls,c:last,t:FD.dou.cls(last)}:null,act:last?range(3,q=>q===x.ls?last:null):[null,null,null],pl:[1,2,1],mul:1,turn:0,phase:'play'},x,{lc:undefined,ls:undefined,kit:k}))};
LES.dou=[
 {pre:["1人の<b>地主</b>と、2人の<b>農民</b>に分かれます。先に手札を出しきった側の勝ちです。",["今回はまつさんが地主です。うめさんは味方です。<b>どちらか1人が先になくなれば、2人とも勝ちです</b>。",'.seats'],"強さは、3がいちばん弱くて、K、A、<b>2</b>、ジョーカーの順です。{{t S3 SK SA S2 JR JK}}",["うめさんが9のペアを出しました。続けて出せるのは、<b>もっと強いペア</b>だけです。",'.pile']],say:"うめさんは味方です。でも地主に回る前に、Jのペアで少し上げておきましょう。",
  S:dz(['SJ HJ S5 H6 D7 C8 S9 D4','SK HQ DQ C10 S10 D6 C5 H4','SA H7 C7 D8 H3'],{lc:'D9 C9',ls:2}),a:pick('SJ HJ','play'),act:{t:'play',c:C('SJ HJ')},no:'Jを2枚選んで、出しましょう',then:[[1,{t:'pass'}],[2,{t:'pass'}]],done:["地主も、うめさんもパスです。全員がパスしたので、<b>次は好きな形で</b>出せます。"]},
 {keep:1,pre:["いろいろな形があります。<b>5枚以上の連番</b>は、まとめて出せます。マークはばらばらでかまいません。{{t S5 H6 D7 C8 S9}}","ほかに、3枚＋1枚、3枚＋ペア、ペアの連番などです。くわしくはルールにあります。"],say:"5・6・7・8・9を選んで、まとめて出しましょう。",a:pick('S5 H6 D7 C8 S9','play'),act:{t:'play',c:C('S5 H6 D7 C8 S9')},no:'5から9までの5枚を選びましょう',then:[[1,{t:'pass'}],[2,{t:'pass'}]],done:"残りは4が1枚だけです。みんなパスなので、これを出せば終わりです。"},
 {keep:1,say:"最後の1枚を出しましょう。",a:pick('D4','play'),act:{t:'play',c:C('D4')},no:'4を出しましょう',done:["農民の勝ち！ うめさんも一緒に勝ちです。","はじめに言った点がもらえます。地主は2人分なので、勝つと大きく、負けても大きいです。"]},
 {pre:["同じ数字4枚は<b>爆弾です</b>。どんな形にも勝てます。{{t S6 H6 D6 C6}}","ジョーカー2枚は<b>ロケットです</b>。いちばん強い組です。{{t JK JR}}"],say:"地主が、強いAのペアを出してきました。6の爆弾で止めましょう。",S:dz(['S6 H6 D6 C6 S9 D10','SK HQ DQ C10','S7 H7 C8 D8 H3'],{lc:'SA HA',ls:1}),a:pick('S6 H6 D6 C6','play'),act:{t:'play',c:C('S6 H6 D6 C6')},no:'6を4枚とも選びましょう',then:[[1,{t:'pass'}],[2,{t:'pass'}]],done:"爆弾やロケットが出るたびに、<b>この回の点が2倍</b>になります。勝てそうなときに使うと大きいです。"}];
G.dou=['先に手札を出しきった側。農民は、どちらか1人が出しきれば2人とも勝ちです','相手の側に、先に出しきられた側'];

/* ---- クリベッジ ---- */
const cb=(h,x)=>()=>{const H=h.map(C),cut=x.cut?c1(x.cut):null,cr=C(x.crib||''),run=C(x.run||''),kp=x.kp?x.kp.map(C):H.map(a=>a.slice()),U=[H.flat(),kp.flat(),cr,run,cut==null?[]:[cut]].flat(),d=rest(52,U,17);if(x.top)d.push(c1(x.top));return mk('cribbage',2,{goal:61},Object.assign({bk:[0,0],tot:[0,0],dl:1,sel:[true,true],go:[false,false],lst:null,sum:null,cnt:0,by:[],turn:0,phase:'peg'},x,{hand:H,deck:d,crib:cr,cut,run,pd:kp.flat().filter(c=>!H.flat().includes(c)),kp,top:undefined}))};
LES.cribbage=[
 {pre:[["2人で点を取り合い、<b>ピンを先にゴールまで進めた人の勝ちです</b>。黄色が自分のピンです。",'.cbb'],["手札は6枚です。まず、<b>2枚を選んで手放します</b>。2人の手放した4枚が「クリブ」で、<b>親の点</b>になります。",'.hand'],"今回の親は、まつさんです。つまり、相手にあげることになります。","残す4枚は、<b>足して15</b>になる組、ペア、連番ができるように選びます。J・Q・Kは10と数えます。"],say:"5・5・10・Jは、5と10で15がたくさんできます。残りの2とKを手放しましょう。",S:cb(['H2 S5 H5 D10 CJ SK','S3 D4 H8 C9 D7 S7'],{sel:[false,false],kp:['',''],phase:'lay',turn:0,top:'HQ'}),a:pick('H2 SK','lay'),act:{t:'lay',c:C('H2 SK')},no:'2とKを選びましょう',then:[[1,{t:'lay',c:C('S3 C9')}]],done:["山札から1枚めくれました。この札は、<b>最後に2人とも自分の札として数えられます</b>。"]},
 {pre:[["次は<b>出し合いです</b>。交互に1枚ずつ出して、数を足していきます。<b>31は超えられません</b>。",'.cbp'],"出したときに<b>合計がちょうど15か31</b>なら2点です。<b>直前と同じ数字</b>なら2点です。連番になれば、その枚数だけ点が入ります。"],say:"相手が10を出しました。5を出せば、ちょうど15！",S:cb(['S5 H5 DJ CJ','S7 D4 H8'],{cut:'HQ',crib:'H2 SK S3 C9',run:'S10',by:[1],cnt:10,kp:['S5 H5 DJ CJ','S10 S7 D4 H8']}),a:s=>s.c===c1('S5')?['go']:['c:'+c1('S5')],act:{t:'play',c:c1('S5')},no:'10に足して15になるのは？',then:[],done:["15で2点です。ピンが2つ進みました。","31を超える札しかなくなったら「ゴー」です。相手が出せるだけ出し、最後に出した人に1点です。そのあとは、また0から数えます。"]},
 {pre:["手札を出し終わったら、<b>手札4枚と、めくった1枚</b>の5枚で点を数えます。出し合いとは別の点です。","5が2枚、10とJ、めくった札はQです。5と10の組が6通りで、15が6組です。ペアも1つあります。{{t S5 H5 D10 CJ HQ}}"],say:"最後の1枚を出して、手札の点を見てみましょう。",S:cb(['CJ',''],{cut:'HQ',crib:'H2 SK S3 C9',cnt:0,tot:[8,6],bk:[6,4],kp:['S5 H5 D10 CJ','S7 D4 H8 D7']}),a:s=>s.c===c1('CJ')?['go']:['c:'+c1('CJ')],act:{t:'play',c:c1('CJ')},no:'Jを出しましょう',done:["15が6組で12点、ペアで2点です。それと、10・J・Qの連番で3点です。最後の1枚の1点も入って、一気に進みました。","数える順番は、子の手札、親の手札、親のクリブです。親は毎回交代します。"]}];
G.cribbage=['先にゴールの点まで進んだほう','相手に先にゴールされたほう'];

/* ---- ドゥラーク ---- 切り札は♠ */
const du=(h,x)=>()=>{const H=h.map(C),tb=(x.tb||[]).map(([a,d,s])=>({a:c1(a),d:d?c1(d):null,s})),D=range(4,s=>[0,5,6,7,8,9,10,11,12].map(r=>s*13+r)).flat(),U=H.flat().concat(tb.flatMap(y=>y.d==null?[y.a]:[y.a,y.d])),tc=c1(x.tc||'S8'),p=FD.shuffle({rs:3},D.filter(c=>!U.includes(c)&&c!==tc));return mk('durak',3,{},Object.assign({su:0,atk:2,dfn:0,lim:6,ps:[],tk:false,res:'',fin:[],round:3},x,{hand:H,tb,tc,deck:x.dk===0?[]:[tc].concat(p.slice(0,x.dk||9)),dead:x.dk===0?p:p.slice(x.dk||9)}))};
LES.durak=[
 {pre:["手札をなくした人から抜けていき、<b>最後まで札が残った1人が負けです</b>。",["今回は、うめさんが攻めて、自分が守ります。うめさんが♥8を出しました。",'.dub'],"守れるのは、<b>同じマークのもっと強い札</b>か、<b>切り札です</b>。Aがいちばん強く、6がいちばん弱いです。",["切り札は♠です。ほかのどのマークにも勝てるので、できれば残しておきたい札です。",'.dud']],say:"♥Qで守りましょう。",S:du(['HQ S7 D9 CK D6 C10','S9 DQ H6 CJ DK C9','S10 C6 DJ H10 DA'],{tb:[['H8',null,2]],turn:0,phase:'def'}),a:s=>s.c===c1('HQ')?['go']:['c:'+c1('HQ')],act:{t:'play',c:c1('HQ')},no:'切り札は残して、♥Qで守りましょう',then:[[1,{t:'play',c:c1('DQ')}]],done:["ところが、まつさんが♦Qを追加です。<b>場に出ている数字と同じ札</b>なら、守っている人以外の誰でも足せます。"]},
 {keep:1,say:"♦Qは、♦のKかA、または切り札でしか止められません。♠7を使いましょう。",a:s=>s.c===c1('S7')?['go']:['c:'+c1('S7')],act:{t:'play',c:c1('S7')},no:'♠7なら止められます',then:[],done:["守りきりました。場の札は捨てて、全員が6枚になるまで山札から引きます。<b>守りきった人が、次に攻めます</b>。"]},
 {pre:["守れないとき、守りたくないときは、<b>全部引き取る</b>こともできます。"],say:"♣Aには、切り札の♠Kでしか勝てません。山札はまだ多いので、♠Kは残して引き取りましょう。",S:du(['SK H7 D9 C10 D6 H9','S9 DQ H6 C8 DK C7','SQ C6 DJ H10 CJ'],{tb:[['CA',null,2]],turn:0,phase:'def',dk:12}),a:['take'],act:{t:'take'},no:'今回は引き取ってみましょう',then:[],done:["札は増えましたが、強い切り札と♣Aが手もとに残りました。引き取ると、次に攻める番は飛ばされます。"]},
 {pre:["今度は自分が攻める番です。山札はもうなく、手札は1枚です。"],say:"最後の1枚で攻めましょう。",S:du(['SA','S9 DQ','SQ C6'],{turn:0,atk:0,dfn:1,phase:'atk',dk:0,lim:2}),a:s=>s.c===c1('SA')?['go']:['c:'+c1('SA')],act:{t:'play',c:c1('SA')},no:'♠Aを出しましょう',then:[[1,{t:'take'}]],done:"あがり！ 残った2人の勝負が続きます。<b>最後まで札が残った人が負け</b>です。"}];
G.durak=['最後の1人になる前に、手札をなくした人','最後まで手札が残った1人'];

/* ---- 八八 ---- */
const h8=(h,f,x)=>()=>{const cp=x.cap||[[],[],[]],U=h.concat(f,cp.flat(),x.top||[]),p=rest(48,U,29),n=h.length,o=[p.splice(0,x.last?0:n),p.splice(0,x.last?0:n)];const S=mk('hachi',3,{len:3},{});return Object.assign(S,{hand:[h.slice()].concat(o.map(a=>a.sort((a,b)=>a-b))),field:f.slice(),cap:cp.map(c=>c.slice()),deck:p.concat((x.top||[]).slice().reverse()),hot:[],drawn:null,out:null,mul:1,cq:[],te:[[],[],[]],open:[[],[],[]],sg:[[],[],[]],had:[[],[],[]],td:[0,0,0],tot:[0,0,0],g0:[0,0,0],four:false,dealer:0,turn:0,phase:'play'},x,{cap:cp.map(c=>c.slice()),top:undefined,last:undefined})};
const T8=[2,3,7,12,16,17,25];
LES.hachi=[
 {pre:["3人で、同じ月の札を合わせて取っていきます。取った札の点は、光20、タネ10、短冊5、カス1です。{{h 28 4 5 6}}","全部で264点です。3人で割ると<b>88点です</b>。88点より多く取れた分だけもらえ、足りない分だけ払います。これが名前の由来です。",["まず、配られた7枚でできる<b>手役です</b>。遊び始める前に、2人から点をもらえます。",'.hht'],"今回は、短冊1枚とカス6枚の「短一」で3貫です。<b>12文で1貫</b>と数えます。"],say:"手役の点が動くところを見てみましょう。",watch:'見る',S:h8([2,3,7,14,18,17,26],[29,13,46,34,38,9],{phase:'te',te:[[['短一',3,[2,3,7,14,18,26]]],[],[]],open:[[2,3,7,14,18,26],[],[]],td:[72,-36,-36],tot:[72,-36,-36]}),a:[],done:"2人から3貫ずつで、6貫のプラスです。手役は隠さず、みんなに見せます。役に使った札は、出すまで見えたままです。"},
 {pre:["取り方は、こいこいや花合わせと同じです。手札を1枚出して、同じ月があれば取り、そのあと山札を1枚めくります。",["場に光がある月は、点が大きくなります。<b>松・桜・芒なら大場で2倍、柳・桐なら絶場で4倍です</b>。",'.low .chips']],say:"場に「芒に月」があるので、今月は大場です。手札の芒で、20点を取りましょう。",S:h8([30,21,25,33],[28,13,46,2],{mul:2,top:[38]}),a:['c:30','go'],act:{t:'play',c:30},no:'芒（8月）の札を出しましょう',done:"20点の札が取れました。今月は、払うのももらうのも2倍です。"},
 {pre:["遊んでいるあいだに札がそろうと<b>出来役です</b>。赤短、青短、四光、五光、七短の5つです。","<b>赤短</b>は、字の入った赤い短冊3枚です。7貫になります。{{h 1 5 9}}"],say:"松の短冊を取って、赤短をつくりましょう。",S:h8([3,21,30],[1,13,46,29],{cap:[[5,9,6,10],[4],[8]],top:[38]}),a:['c:3','go'],act:{t:'play',c:3},no:'松（1月）の札を出しましょう',done:"赤短ができました。ここで、続けるかどうかを選べます。"},
 {keep:1,pre:["<b>勝負</b>なら、そこで終わりです。2人から7貫ずつもらえます。","<b>サゲ</b>なら、続けて別の役もねらえます。ただし、先に<b>ほかの人が役をつくったら、2人分を1人で払う</b>ことになります。"],say:"欲ばらずに、勝負しましょう。",a:['koi:0'],act:{t:'koi',go:false},no:'今回は「勝負」を選びましょう',done:["7貫ずつ、合わせて14貫です。役で終わったときは、88点との差は数えません。","誰も役をつくらずに手札がなくなったら、取った札の点を数えて、88点との差をやりとりします。"]}];
G.hachi=['役と札の点で、合計をいちばん増やした人','役をつくられたり、88点に届かなかったりすると払います'];
})();
