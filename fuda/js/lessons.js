/* 「遊んで覚える」の場面集。形は lesson.js の先頭を参照 */
(function(){
'use strict';
const FD=globalThis.FD,{range,suit,rank,month}=FD;
/* C('S5 H10')→札の番号。JK=ジョーカー */
const c1=x=>x==='JK'?52:'SHDC'.indexOf(x[0])*13+['A','2','3','4','5','6','7','8','9','10','J','Q','K'].indexOf(x.slice(1)),C=s=>s?s.split(' ').map(c1):[];
/* 残りの札から、ほかの人の手札を適当につくる */
const deal=(N,used,ks)=>{const p=FD.shuffle({rs:77},range(N).filter(c=>!used.includes(c)));return ks.map(k=>p.splice(0,k).sort((a,b)=>a-b)).concat([p])};
const mk=(id,n,o,x)=>Object.assign(FD.create(id,n,o,5,{hm:range(n,i=>i===0)}),x);
const S_=FD.SU;

/* ================= 花札 ================= */
const hana=(id,n,o,x)=>()=>{const h=x.hand,used=[...h,...x.field,...(x.cap||[]).flat(),...(x.top||[])],k=x.k||h.length,r=deal(48,used,range(n-1,()=>x.last?0:k)),dk=r.pop();
  return mk(id,n,o,{hand:[h.slice()].concat(r),field:x.field.slice(),deck:(x.last?[]:dk.slice(0,12)).concat((x.top||[]).slice().reverse()),cap:range(n,q=>(x.cap&&x.cap[q]||[]).slice()),hot:[],drawn:null,turn:0,dealer:0,phase:'play'},x.S||{})};
const K3={len:3};
const LES={
koikoi:[
 {say:'手札の1枚で、場にある<b>同じ月</b>の札を取ります。松で、松に鶴を取ってみよう。',S:hana('koikoi',2,K3,{hand:[2,21,25,33,38],field:[0,13,30,46],top:[34]}),a:['c:2','go'],act:{t:'play',c:2},done:'出した札と、取った札の両方がもらえます。そのあと山札が1枚めくれて、合う札がなければ場に残ります。'},
 {say:'同じ月が場に2枚あるときは、<b>どちらを取るか</b>選びます。いちばん値打ちのある「桜に幕」をもらおう。',S:hana('koikoi',2,K3,{hand:[10,21,25,33],field:[8,11,30,46],top:[34]}),a:['c:10','to:8'],act:{t:'play',c:10,to:8},no:'カスより「桜に幕」のほうが、役になりやすい札です',done:'桜に幕は「光」。5枚しかない、いちばん強い札です。'},
 {say:'めくった山札でも取れます。菖蒲を出して、そのあとを見ていて。',S:hana('koikoi',2,K3,{hand:[18,22,34],field:[16,28,3,45],top:[29]}),a:['c:18','go'],act:{t:'play',c:18},done:'めくった雁が、場の「芒に月」と合いました。1回の番で、2組取れることもあります。'},
 {say:'合う札がないときは、1枚<b>捨てて</b>場に置きます。どれを捨てる？',S:hana('koikoi',2,K3,{hand:[6,28,38],field:[0,13,46,17],top:[34]}),a:['c:6','go'],want:a=>a.c===6||a.c===38,no:'「芒に月」は光。相手に取られるともったいない札です',q:1,done:'捨てた札は、相手に取られるかもしれません。値打ちのないカスから捨てます。'},
 {say:'取った札で<b>役</b>をつくるのが目的です。いま萩に猪と、紅葉に鹿を持っています。あと1枚で「猪鹿蝶」。',S:hana('koikoi',2,K3,{hand:[22,3,10],field:[20,13,46,17],cap:[[24,36,26,38],[5,7]],top:[34]}),a:['c:22','go'],act:{t:'play',c:22},no:'牡丹に蝶を取ると、役ができます',done:'「猪鹿蝶」ができました。役ができると、ここで2つに1つを選びます。'},
 {keep:1,say:'<b>あがる</b>と5文もらって終わり。<b>こいこい</b>は、続けてもっと大きな点をねらいます。ただし、先に相手があがると0文。ここはあがろう。',a:['koi:0'],act:{t:'koi',go:false},no:'まずは、あがって点をもらってみよう',done:'これで5文。何か月か続けて、合計の多いほうが勝ちです。ほかの役は「ルール」でいつでも見られます。'}],
hanaawase:[
 {say:'取り方は、<b>同じ月</b>を合わせるだけ。芒で、芒に月を取ろう。',S:hana('hanaawase',3,K3,{hand:[30,21,25,33],field:[28,13,46,2],top:[38]}),a:['c:30','go'],act:{t:'play',c:30},done:'花合わせは、手札がなくなるまで取り合って、<b>取った札の点</b>で勝負します。'},
 {say:'点は、光が20、タネが10、短冊が5、カスが1。場に2枚ある梅のうち、点の高いほうは？',S:hana('hanaawase',3,K3,{hand:[6,21,25],field:[4,5,46,2],top:[38]}),q:1,a:['c:6','to:4'],act:{t:'play',c:6,to:4},no:'鶯はタネで10点、短冊は5点です',done:'梅に鶯はタネなので10点。短冊より5点多く取れました。'},
 {say:'赤い短冊を2枚持っています。「あかよろし」の松の短冊を取ると、役の<b>赤短</b>。',S:hana('hanaawase',3,K3,{hand:[3,21],field:[1,13,46,29],cap:[[5,9,6,10],[4],[8]],top:[38]}),a:['c:3','go'],act:{t:'play',c:3},done:'赤短は、ほかの全員から40点ずつもらえます。役ができても、最後まで続きます。'},
 {say:'最後の1枚。出すと、この月の点が決まります。',S:hana('hanaawase',3,K3,{last:1,hand:[44],field:[45],cap:[[0,3,8,11,20,22,1,5,9,33,34,30,28,16,18],[12,13,14,4,6,24,25,26,40,42],[36,37,38,39,32,35,41,43,2,7]],top:[46]}),a:['c:44','go'],act:{t:'play',c:44},done:'取った点が、人数で割った平均を超えた分だけプラスになります。3人なら88点が分かれ目です。'}],
mushi:[
 {say:'むしは、牡丹と萩を抜いた2人用の花合わせ。まずは同じ月で取ろう。',S:hana('mushi',2,K3,{hand:[2,33,38],field:[0,13,30,46],top:[34]}),a:['c:2','go'],act:{t:'play',c:2},done:'光は20点、タネは10点、短冊は5点、カスは1点。115点を超えた分がプラスです。'},
 {say:'柳のカスは<b>鬼札</b>。場の<b>どの札でも</b>1枚取れます。いちばん点の高い札は？',S:hana('mushi',2,K3,{hand:[43,33,38],field:[8,13,31,5],top:[34]}),a:['c:43','to:8'],act:{t:'play',c:43,to:8},no:'桜に幕は光で20点。これがいちばん高い札です',done:'月がちがっても取れました。最後まで場に残った札も、鬼札を使った人がもらえます。'},
 {say:'役は4つだけ。松と桜の光に、<b>梅に鶯</b>がそろうと「三光」で25点。',S:hana('mushi',2,K3,{hand:[6,33,38],field:[4,13,31,46],cap:[[0,2,8,10],[16,18]],top:[34]}),a:['c:6','go'],act:{t:'play',c:6},done:'三光ができました。ほかに五光、藤4枚の藤島、桐4枚の桐島があります。'}],
oicho:[
 {say:'札の月を足して、<b>一の位が9に近い</b>ほうの勝ち。場の4枚から、賭ける札を選びます。桜（3）に10賭けて勝負しよう。',S:()=>mk('oicho',1,{buy:100,stake:false},{col:[[5],[10],[26],[37]],bank:[18],deck:[23,19,27,31,2,9,15,22,1,6,14],bets:[null],who:[-1,-1,-1,-1],phase:'bet',at:-1}),a:['unit:10','col:1','go'],want:a=>a.t==='bet'&&a.b[1]>0,no:'桜の列に賭けてみよう',done:'それぞれの列に、2枚目が配られました。桜（3）に梅（2）で、いま5。'},
 {keep:1,say:'4〜6のときは、もう1枚<b>引くか</b>選べます。5はちょっと弱い。引こう。',a:['hit:1'],act:{t:'hit',d:true},no:'5では心細い。引いてみよう',done:'3＋2＋4で<b>9</b>。いちばん強い「カブ」です。親は8だったので勝ち。賭けた分がもらえました。'},
 {say:'10を超えたら、一の位だけを見ます。菊（9）と菖蒲（5）なら14で、4。菊の列に賭けて、3枚目を引いてみよう。',S:()=>mk('oicho',1,{buy:100,stake:false},{bank:[18],bets:[[0,0,10,0]],who:[-1,-1,0,-1],col:[[5,14],[10,6],[34,17],[37,1]],phase:'ask',at:2,deck:[23,27,31,2,9,14]}),a:['hit:1'],want:a=>a.t==='hit',done:'9＋5で14だから4、そこに藤の4を足して8。3枚目を引かずに止めてもかまいません。'}]
};

/* ================= トランプ ================= */
const df=(hand,field,x={},o)=>()=>{const h=FD.dfSort(C(hand)),f=C(field),used=h.concat(f),r=deal(54,used,x.k||[6,5,7]);r.pop();const S=mk('daifugo',4,Object.assign({len:3},o),{hand:[h].concat(r.map(FD.dfSort)),phase:'play',turn:0,last:-1});if(f.length){S.pile=[{s:3,c:f}];S.last=3;S.field={t:'set',n:f.length,v:(rank(f[0])+10)%13}}if(x.pass)S.pass=[false,true,true,false];return S};
const P3=[[1,{t:'pass'}],[2,{t:'pass'}],[3,{t:'pass'}]];
Object.assign(LES,{
daifugo:[
 {say:'前の人より<b>強い札</b>を出していきます。場は5。9を出してみよう。',S:df('S3 D4 H9 CJ SK HA','S5'),a:['c:'+c1('H9'),'play'],want:a=>a.t==='play'&&a.c.length===1,no:'5より強い札を1枚出します',then:P3,done:'弱い順に 3、4、5…K、A、2。いちばん強いのはジョーカーです。みんながパスしたので場が流れて、また自分から始められます。'},
 {say:'2枚で出されたら、<b>2枚で返します</b>。同じ数字のペアを探そう。',S:df('S3 D4 H9 S9 CK HA','S6 H6'),q:1,a:['c:'+c1('H9'),'c:'+c1('S9'),'play'],act:{t:'play',c:C('H9 S9')},no:'6より強い、同じ数字の2枚を出します',then:P3,done:'枚数は、最初に出した人が決めます。自分から始めるときは、弱いペアを片づけるチャンス。'},
 {say:'同じマークの続きが3枚以上なら<b>階段</b>。ハートの4・5・6をまとめて出そう。',S:df('H4 H5 H6 CK SA','',{}),a:['c:'+c1('H4'),'c:'+c1('H5'),'c:'+c1('H6'),'play'],act:{t:'play',c:C('H4 H5 H6')},no:'♥4、♥5、♥6を選んで出します',done:'階段には、もっと強い階段でしか返せません。弱い札をまとめて減らせます。'},
 {say:'8には特別な力があります。場の7に、8を出してみよう。',S:df('S3 D8 CK SA','S7'),a:['c:'+c1('D8'),'play'],act:{t:'play',c:C('D8')},done:'8を出すと、その場で流れて、続けて自分から出せます。こういう特別な札は、始める前に選べます。'},
 {say:'同じ数字を4枚出すと<b>革命</b>。4を4枚そろえて出そう。',S:df('S4 H4 D4 C4 H3 S5','',{}),a:['c:'+c1('S4'),'c:'+c1('H4'),'c:'+c1('D4'),'c:'+c1('C4'),'play'],act:{t:'play',c:C('S4 H4 D4 C4')},no:'4を4枚選んで出します',done:'強さが逆になりました。今度は3がいちばん強く、2が弱い札です。弱い手札のときの逆転の手。'},
 {say:'最後の1枚。これを出せば<b>あがり</b>です。',S:df('SA','DQ'),a:['c:'+c1('SA'),'play'],act:{t:'play',c:C('SA')},done:'先になくした順に、大富豪・富豪・貧民・大貧民。次の回は、大貧民が強い札を2枚、大富豪に渡して始まります。'}],
shichi:(()=>{const bd=(h,b,x={})=>()=>{const H=C(h),B=C(b),r=deal(52,H.concat(B),x.k||[5,4,6]);const rest=r.pop(),S=mk('shichi',4,{len:3},{hand:[H.sort((a,b)=>a-b)].concat(r),turn:0,ps:[0,0,0,0]});S.board=Array(52).fill(0);B.forEach(c=>S.board[c]=1);return S};return[
 {say:'7から左右へ、順に札を並べます。7の<b>となり</b>になる札を置こう。',S:bd('H8 S4 D2 CK','S7 H7 D7 C7'),a:['c:'+c1('H8'),'go'],act:{t:'play',c:c1('H8')},done:'♥8を置いたので、次は♥9が置けます。先に手札をなくした人の勝ち。'},
 {say:'置けるのは、つながっている所だけ。この中で置ける札は？',S:bd('S5 H10 D9 C4','S7 S6 H7 H8 D7 C7 C6'),q:1,a:['c:'+c1('S5'),'go'],act:{t:'play',c:c1('S5')},no:'間があいている札は、まだ置けません',done:'♥10は♥9が、♦9は♦8が、♣4は♣5が出るまで置けません。'},
 {say:'♦8を止めているのは自分だけ。出さないと、♦9から先を持っている人が困ります。置けても<b>パス</b>してみよう。',S:bd('D8 S2 HK','S7 H7 D7 C7 S6'),a:['pass'],act:{t:'pass'},no:'ここは、がまんしてパス',done:'パスは決まった回数まで。使いきって置けなくなると脱落なので、がまんのしすぎに注意。'}]})(),
baba:(()=>{const bb=(me,from,x={})=>()=>{const h=C(me),f=C(from),r=deal(52,h.concat(f),[4,5]);r.pop();return mk('baba',4,{},{hand:[h,f].concat(r),dead:[],fin:[],turn:0,from:1,got:null,pair:null,phase:'play',off:null})};return[
 {say:'となりの人の手札から、裏向きのまま<b>1枚引きます</b>。どれでもいいよ。',S:bb('S5 HK D9','H5 CK S9'),a:['dr:1'],want:a=>a.t==='draw',done:'同じ数字が2枚そろうと捨てられます。手札がなくなれば、あがり。'},
 {say:'自分がジョーカーを持っています。次は、となりの人が引く番。引いてくれるかな。',S:()=>Object.assign(bb('S5 JK D9','H5 CK S2')(),{turn:3,from:0}),watch:'引いてもらう',a:[],then:[[3,S=>({t:'draw',i:S.hand[0].indexOf(52)})]],done:'まつさんがジョーカーを引いていきました。最後までジョーカーを持っていた人の負け。顔に出さないのがコツです。'}]})(),
doubt:(()=>{const dt=(me,x,pile=6)=>()=>{const h=C(me),r=deal(52,h,[8,7,9]),p=r.pop();return mk('doubt',4,{},Object.assign({hand:[h].concat(r),pile:p.slice(0,pile),turn:0,last:null,open:null,phase:'play'},x(p)))};return[
 {say:'A、2、3…と、順番に<b>その数字だと言って</b>裏向きに出します。いまは5の番。5を2枚とも出そう。',S:dt('S5 H5 D9 CK',()=>({num:5})),a:['c:'+c1('S5'),'c:'+c1('H5'),'play'],act:{t:'play',c:C('S5 H5')},no:'5を2枚選んで出します',then:[1,2,3].map(q=>[q,{t:'call',d:false}]),done:'「5が2枚」と言って出しました。誰も疑わなければ、そのまま場にたまります。'},
 {say:'次は9の番。でも9を持っていません。こんなときは、別の札を<b>9のふり</b>をして出します。',S:dt('S3 H5 DQ CK',()=>({num:9})),a:['c:'+c1('S3'),'play'],want:a=>a.t==='play',then:[[1,{t:'call',d:true}]],done:'うそがばれると、場の札を全部引き取ります。逆に本当だったら、疑った人が引き取ります。'},
 {say:'まつさんが「Kが3枚」と言って出しました。でも、自分もKを2枚持っています。',S:dt('SK HK D4 C6',p=>{const L=p.slice(6,9);return{num:13,phase:'call',last:{s:1,k:3,num:13},lc:L,pile:p.slice(0,9),ans:[null,null,null,null],turn:1}}),q:1,a:['dbt'],act:{t:'call',d:true},no:'同じ数字は4枚しかありません。2枚＋3枚だと……？',done:'2枚と3枚で5枚。同じ数字は4枚しかないので、必ずうそです。まつさんが全部引き取りました。'}]})(),
shinkei:(()=>{const pos=C('S3 HK D8 C5 SQ H3 DK S8 H5 CQ D3 SK C8 S5 HQ C3 CK H8 D5 DQ'),st=x=>()=>mk('shinkei',2,{k:20},Object.assign({pos:pos.slice(),gone:Array(20).fill(-1),open:[],seen:{},turn:0,phase:'play'},x));return[
 {say:'1枚めくってみよう。光っている札をどうぞ。',S:st({}),a:['f:0'],act:{t:'flip',i:0},done:'♠3でした。もう1枚めくって、同じ数字なら取れます。'},
 {keep:1,say:'もう1枚。3はどこにあるかな。ためしに、光っている札を。',a:['f:5'],act:{t:'flip',i:5},done:'同じ数字がそろうと取れて、続けてもう1回めくれます。'},
 {say:'今度はまつさんの番。何が出るか、<b>場所を覚えて</b>。',S:st({turn:1}),watch:'見る',a:[],then:[[1,{t:'flip',i:7}],[1,{t:'flip',i:11}]],done:'8とKが見えて、また裏に戻りました。いま見えた場所が、次の番の手がかりです。'},
 {say:'♦8が1枚めくれています。さっき見えた、もう1枚の8はどこ？',S:st({open:[2],seen:{2:1,7:2,11:3},k:3}),q:1,a:['f:7'],act:{t:'flip',i:7},no:'さっき8が見えたのは……',done:'ほかの人がめくった札もよく見ておくと、ぐんと取りやすくなります。'}]})(),
speed:(()=>{const sp=(h,p,x={})=>()=>{const H=C(h).slice(),r=deal(52,H.concat(C(p)),[4,16,16]);const S=mk('speed',2,{},{hand:[H,r[0]],stock:[r[1],r[2]],pile:C(p).map(c=>[c]),phase:'play',wait:0});return Object.assign(S,x)};return[
 {say:'中央の札と<b>1つちがい</b>の札を出します。中央は6とJ。5をタップしてみよう。',S:sp('H5 H9 DA D2','C6 SJ'),a:['c:0'],act:{t:'put',i:0},no:'6と1つちがうのは5です',done:'マークは関係なし。出すと、山札から自動で1枚足されます。本番は順番なしの早い者勝ち。'},
 {say:'KとAもつながっています。中央はKと8。出せる札は？',S:sp('DA D4 H5 H3','CK S8'),q:1,a:['c:0'],act:{t:'put',i:0},no:'Kの次はAに戻ります',done:'Kには、QとAのどちらも出せます。手札と山札を先になくしたほうの勝ち。'}]})(),
seven:(()=>{const sv=(h,x,k=[7,7,7])=>()=>{const H=C(h),r=deal(52,H.concat((x.dis||[]),(x.meld||[]).flatMap(m=>m.c),(x.top||[]),(x.own||[])),k),d=r.pop();const y=Object.assign({},x);delete y.top;delete y.own;return mk('seven',4,{},Object.assign({hand:[H].concat(r),deck:d.concat(x.top||[]),dis:[d[0]],meld:[],claim:null,first:9,got:null,turn:0},y))};return[
 {say:'番が来たら、まず山札から<b>1枚引きます</b>。',S:sv('S5 H5 D9 D10 CK S2 HQ',{phase:'draw',top:C('C5')}),a:['draw'],act:{t:'draw'},done:'♣5を引きました。5が3枚そろっています。'},
 {keep:1,say:'同じ数字が3枚以上か、同じマークの続きが3枚以上で<b>組</b>になります。5を3枚選んで出そう。',a:['c:'+c1('S5'),'c:'+c1('H5'),'c:'+c1('C5'),'meld'],act:{t:'meld',c:C('S5 H5 C5')},no:'♠5、♥5、♣5を選んで出します',done:'組を出すと、手札が一気に減ります。'},
 {keep:1,say:'最後に、いらない札を<b>1枚捨てて</b>番が終わります。高い札は残すと損なので、Kを捨てよう。',a:['c:'+c1('CK'),'drop'],want:a=>a.t==='drop',done:'誰かが手札をなくすと、残った札が失点になります。K・Q・Jは10点。合計の少ない人が勝ちです。'},
 {say:'♠9が捨てられました。9を2枚持っているので、<b>ポン</b>でもらえます。',S:sv('H9 D9 S2 CK H3',{phase:'claim',turn:1,dis:C('S9'),claim:{can:[[{k:'pon',c:C('H9 D9')}],null,null,null],ans:[null,null,null,null]}}),a:['take:0'],want:a=>a.t==='claim'&&!!a.c,no:'「ポン」でもらってみよう',done:'もらった札は、そのまま組になります。続きの札でもらうのは「チー」。前の人の捨て札だけです。'},
 {say:'一度組を出したら、場の組に札を<b>付けられます</b>。♦Jを、♦8・9・10につなげよう。',S:sv('DJ CK',{phase:'meld',meld:[{s:0,c:C('S5 H5 C5')},{s:2,c:C('D8 D9 D10')}],own:C('CK')}),a:['c:'+c1('DJ'),'lay:1'],act:{t:'lay',c:c1('DJ'),m:1},no:'♦Jを選んで、光った組をタップ',done:'ほかの人の組にも付けられます。のこり1枚。'},
 {keep:1,say:'最後の1枚を捨てれば<b>あがり</b>です。',a:['c:'+c1('CK'),'drop'],act:{t:'drop'},done:'ちなみに、7は1枚だけでも組として出せます。7を持っていたら大事に。'}]})(),
napoleon:(()=>{const H0=C('HA HK HQ H9 H8 SA SK CA D4 C6'),bl=C('H10 D2 C3'),np=()=>{const r=deal(53,H0.concat(bl,C('HJ')),[9,10,10,10]);r.pop();return mk('napoleon',5,{},{hand:[H0.slice(),r[0].concat(c1('HJ')),r[1],r[2],r[3]],blind:bl.slice(),high:null,no:Array(5).fill(false),turn:0,phase:'bid',dealer:4})};
 const pl=(h,tr,x)=>()=>{const H=C(h),T=tr.map(([s,c])=>({s,c:c1(c)})),oth=x.oth||{},ks=[1,2,3,4].map(q=>oth[q]?0:H.length-1+(T.some(t=>t.s===q)?0:1)),r=deal(53,H.concat(T.map(t=>t.c),Object.values(oth).flatMap(C),C('HJ D2 C3 D5')),ks);r.pop();return mk('napoleon',5,{},{hand:[H].concat([1,2,3,4].map(q=>oth[q]?C(oth[q]):r[q-1])),blind:[],high:{s:0,n:13,su:1},no:Array(5).fill(false),adj:c1('HJ'),adjS:-1,holder:1,solo:false,buried:C('D2 C3 D5'),up:[],trick:T,used:[],tn:4,got:range(5,()=>[]),turn:0,phase:'play'})};return[
 {say:'A・K・Q・J・10の<b>絵札20枚</b>を取り合います。まず「切り札をこのマークにして、何枚取る」と宣言。ハートが強いので、♥で13枚。',S:np,a:['su:1','bid'],want:a=>a.t==='bid'&&a.su===1,no:'ハートを選んで宣言しよう',then:[1,2,3,4].map(q=>[q,{t:'pass'}]),done:'いちばん高く宣言した人がナポレオン。1人で13枚は大変なので、味方を1人つけます。'},
 {keep:1,say:'味方の<b>副官</b>は、札で指名します。持っていない、いちばん強い札は「切り札のJ」。♥Jを持っている人にお願いしよう。',a:['pick:'+c1('HJ'),'call'],act:{t:'call',c:c1('HJ')},no:'自分の持っていない♥Jを選ぼう',done:'♥Jを持っている人が副官です。その札が出るまで、誰なのかは本人しか知りません。'},
 {keep:1,say:'場の3枚をもらったので、<b>いらない3枚</b>を捨てます。絵札と切り札は残そう。',a:['c:'+c1('D4'),'c:'+c1('C6'),'c:'+c1('D2'),'bury'],want:a=>a.t==='bury'&&a.c.every(c=>suit(c)!==1&&rank(c)>1&&rank(c)<10),no:'絵札と♥は残しておこう',done:'準備ができました。ここから1枚ずつ出し合い、10回くり返します。'},
 {say:'最初に出た札と<b>同じマーク</b>を出す決まりです。♣Kに、♣Aを重ねて取ろう。',S:pl('CA HK SK D8',[[3,'CK'],[4,'C5']],{oth:{1:'C4 S9 D10 HJ',2:'C7 S3 D9 S4'}}),a:['c:'+c1('CA'),'go'],act:{t:'play',c:c1('CA')},then:[[1,{t:'play',c:c1('C4')}],[2,{t:'play',c:c1('C7')}]],done:'いちばん強い札の人が、5枚とも取ります。絵札のAとKで2枚取れました。'},
 {say:'今度はクラブを持っていません。そんなときは何でも出せます。<b>切り札</b>のハートなら勝てる。',S:pl('H9 SK D8',[[3,'CK'],[4,'CQ']],{oth:{1:'C4 S9 D10',2:'C7 S3 D9'}}),q:1,a:['c:'+c1('H9'),'go'],act:{t:'play',c:c1('H9')},no:'切り札は、ほかのマークのAより強い',then:[[1,{t:'play',c:c1('C4')}],[2,{t:'play',c:c1('C7')}]],done:'切り札は9でもKに勝てます。もっと強いのが、♠A、切り札のJ、同じ色のもう1つのJ。宣言した枚数だけ取れば、ナポレオン側の勝ちです。'}]})(),
hearts:(()=>{const pl=(h,tr,oth,x={})=>()=>{const H=C(h),T=tr.map(([s,c])=>({s,c:c1(c)})),used=H.concat(T.map(t=>t.c),Object.values(oth).flatMap(C)),r=deal(52,used,[1,2,3].map(q=>oth[q]?0:H.length-(T.some(t=>t.s===q)?1:0)));r.pop();return mk('hearts',4,{},Object.assign({hand:[H].concat([1,2,3].map(q=>oth[q]?C(oth[q]):r[q-1])),trick:T,used:[],tn:5,pt:[0,0,0,0],brk:true,turn:0,phase:'play',recv:null,vd:range(4,()=>[0,0,0,0])},x))};return[
 {say:'ハーツは<b>点を取らない</b>ゲーム。♥が1枚1点、♠Qは13点。最初に、いらない3枚をとなりへ渡します。',S:()=>{const h=C('SQ HA HK S4 S7 D3 D6 D9 C5 C8 CJ H2 H5'),r=deal(52,h,[13,13,13]);r.pop();return mk('hearts',4,{},{hand:[h].concat(r),dir:1,phase:'pass',sel:Array(4).fill(null)})},a:['c:'+c1('SQ'),'c:'+c1('HA'),'c:'+c1('HK'),'give'],want:a=>a.t==='give'&&a.c.includes(c1('SQ')),no:'13点の♠Qは手放しておきたい',then:[[1,'cpu'],[2,'cpu'],[3,'cpu']],done:'強い札ほど、点を押しつけられやすくなります。持っていると危ない札から渡しましょう。'},
 {say:'最初に出たマークがあれば、必ずそれを出します。いま強いのは♣K。<b>取らずに済む</b>のはどっち？',S:pl('C4 CA D5 H2',[[2,'C9'],[3,'CK']],{1:'C7 S2 S3 D4'}),q:1,a:['p:'+c1('C4'),'go'],act:{t:'play',c:c1('C4')},no:'Aを出すと、いちばん強くなって4枚とも引き取ることに',then:[[1,{t:'play',c:c1('C7')}]],done:'いちばん強い札を出した人が、4枚とも引き取ります。小さい札で逃げるのが基本。'},
 {say:'ダイヤを1枚も持っていません。こんなときは何でも捨てられます。<b>♠Q</b>を押しつけよう。',S:pl('SQ H9 C4',[[1,'D10'],[2,'DK'],[3,'D3']],{}),a:['p:'+c1('SQ'),'go'],act:{t:'play',c:c1('SQ')},no:'13点の♠Qを捨てる絶好のチャンス',done:'♦Kを出していた、うめさんに13点。26点を全部1人で取ると、逆に、ほかの3人が26点になります。'}]})(),
page:(()=>{const pg=(h,top,oth,x={})=>()=>{const H=C(h).sort((a,b)=>a-b),t=c1(top),used=H.concat(t,Object.values(oth||{}).flatMap(C),x.top||[]),r=deal(52,used,[1,2,3].map(q=>oth&&oth[q]?0:5)),d=r.pop(),y=Object.assign({},x);delete y.top;return mk('page',4,{},Object.assign({hand:[H].concat([1,2,3].map(q=>oth&&oth[q]?C(oth[q]):r[q-1])),pile:[t],top:t,su:suit(t),deck:d.concat(x.top||[]),dir:1,pen:0,dr:null,stk:0,turn:0},y))};return[
 {say:'場の札と、<b>同じマークか同じ数字</b>の札を重ねます。場は♥7。出せる札は？',S:pg('H3 S7 CK DJ','H7'),a:['c:'+c1('H3'),'go'],want:a=>a.t==='play',done:'♥3でも♠7でも出せました。先に手札をなくした人の勝ちです。'},
 {say:'<b>8</b>はいつでも出せて、次のマークを決められます。スペードをたくさん持っているので、♠にしよう。',S:pg('D8 S3 S9 SK','C4'),a:['c:'+c1('D8'),'su:0'],act:{t:'play',c:c1('D8'),su:0},no:'8を出して、♠を選ぼう',done:'次の人は♠しか出せません。ただし8が手もとに残ると、失点は50点。'},
 {say:'<b>2</b>を出すと、次の人が2枚引くことになります。',S:pg('S2 H5 CK','S9',{1:'D4 H6 CJ'}),a:['c:'+c1('S2'),'go'],act:{t:'play',c:c1('S2')},then:[[1,{t:'draw'}]],done:'2を持っている人は、2を重ねて次の人へ回せます。そのたびに4枚、6枚と増えていきます。'},
 {say:'場は♦Q。出せる札がありません。山札から<b>1枚引こう</b>。',S:pg('S3 C5 H9','DQ',null,{top:C('D6')}),a:['draw'],act:{t:'draw'},done:'♦6を引きました。同じマークなので出せます。引いても出せないときは、パスになります。'},
 {keep:1,say:'引いた札が出せるときは、そのまま出してかまいません。',a:['c:'+c1('D6'),'go'],act:{t:'play',c:c1('D6')},done:'Jは1人とばし、Qは逆回り。残りが1枚になると「ページワン！」です。'}]})(),
fifty:(()=>{const ff=(h,f,oth,x={})=>()=>{const H=C(h).sort((a,b)=>a-b),F=C(f),O=oth.map(C),r=deal(52,H.concat(F,O.flat()),[]);return mk('fifty',4,{},Object.assign({hand:[H].concat(O),field:F,deck:r[0],dis:[],lap:0,stop:-1,fl:false,hot:[],turn:0,first:0},x))},O=['S2 S4 D6 C9 H3','D3 D10 S6 C4 H5','C8 C10 S5 D9 H6'];return[
 {say:'<b>同じマーク</b>の札を足した数で勝負します。いまハートが3枚で30。♠3を、場の♥Qと替えよう。',S:ff('HA HK H9 S3 C6','HQ S8 D4 C2 DK',O),a:['c:'+c1('S3'),'t:'+c1('HQ')],act:{t:'swap',c:c1('S3'),to:c1('HQ')},no:'♠3を選んでから、場の♥Qをタップ',then:[[1,{t:'pass'}],[2,{t:'pass'}],[3,{t:'pass'}]],done:'Aは11、絵札と10は10。♥だけで 11＋10＋10＋9＝40になりました。'},
 {keep:1,say:'40ならなかなか強い。<b>ストップ</b>と言うと、ほかの人があと1回ずつ替えて勝負になります。',a:['stop'],act:{t:'stop'},no:'ストップで勝負してみよう',then:[[1,{t:'pass'}],[2,{t:'pass'}],[3,{t:'pass'}]],done:'いちばん高い人の勝ち。A・K・Q・J・10がそろった51なら、その場で勝てます。'}]})(),
gin:(()=>{const gn=(h,op,x)=>()=>{const H=C(h),O=C(op),r=deal(52,H.concat(O,x.dis||[]),[]);return mk('gin',2,{},Object.assign({hand:[H,O],deck:r[0].slice(0,24),dis:[],tk:[[],[]],got:null,fr:'',turn:0,phase:'draw'},x))},op='S7 S8 S9 HA H2 D8 D9 CQ CJ H10';return[
 {say:'同じ数字3枚か、同じマークの続き3枚で<b>組</b>。捨て札の♣5を拾うと、5が3枚になります。',S:gn('S5 H5 D2 D3 D4 C8 C9 C10 HK S2',op,{dis:C('C5')}),a:['dis'],act:{t:'draw',f:'dis'},no:'捨て札の♣5を拾おう',done:'組が3つできました。余っているのは♥Kと♠2だけ。'},
 {keep:1,say:'余りの合計が<b>10以下</b>になるように捨てると、「ノック」で勝負できます。♥Kを捨ててノック。',a:['c:'+c1('HK'),'knock'],act:{t:'drop',c:c1('HK'),k:true},no:'♥Kを選んで「ノック」',done:'自分の余りは2。相手の余りのほうが多かったので、その差が点になりました。相手のほうが少ないと、負けになるので注意。'},
 {say:'今度は、♠2を捨てれば10枚全部が組になります。これが<b>ジン</b>。',S:gn('S5 H5 C5 D2 D3 D4 C8 C9 C10 CJ S2',op.replace('CJ','C3'),{phase:'drop',fr:'deck',dis:C('DK')}),q:1,a:['c:'+c1('S2'),'knock'],act:{t:'drop',c:c1('S2'),k:true},no:'組になっていない♠2を捨てよう',done:'余り0であがると、相手の余りに25点のおまけがつきます。50点を先に取った人の勝ち。'}]})(),
poker:(()=>{const pk=x=>()=>{const b={btn:1,on:[true,true,true,true],fold:[false,false,false,false],chip:[100,100,99,98],bet:[0,0,1,2],in:[0,0,1,2],acted:Array(4).fill(false),say:['','','SB','BB'],cur:2,minr:2,bb:2,street:0,board:[],muck:[],turn:0,phase:'bet',sw:Array(4).fill(null)};return mk('poker',4,{type:'holdem',buy:100,stake:false},Object.assign(b,x()))};return[
 {say:'手札2枚と、このあと場に開く5枚で役をつくります。Aのペアは最高の手。まず<b>コール</b>で、前の人と同じだけ出そう。',S:pk(()=>({hole:[C('SA HA'),C('D7 C2'),C('H9 H6'),C('SK S9')],deck:C('DA C7 H2 CK D3 S4 S5')})),a:['call'],act:{t:'call'},no:'まずはコールで参加しよう',then:[[1,{t:'fold'}],[2,{t:'call'}],[3,{t:'call'}],[2,{t:'call'}],[3,{t:'call'}]],done:'1人降りて、場に3枚開きました。♦AがあるのでAが3枚。スリーカードです。'},
 {keep:1,say:'強い手なので、<b>ベット</b>で賭けをつり上げよう。',a:['open','raise'],want:a=>a.t==='raise',no:'「ベット」を押して、数を決めて出そう',then:[[2,{t:'fold'}],[3,{t:'call'}],[3,{t:'call'}]],done:'1人が降りて、1人がついてきました。場の賭け金（ポット）が増えています。'},
 {keep:1,say:'誰も賭けていないときは、<b>チェック</b>で何も出さずに回せます。',a:['call'],act:{t:'call'},no:'ここはチェックで回してみよう',then:[[3,{t:'call'}]],done:'場に5枚そろいました。次が最後の賭けです。'},
 {keep:1,say:'もう一度チェックして、手札を見せ合おう。',a:['call'],act:{t:'call'},no:'チェックで勝負！',done:'スリーカードがワンペアに勝って、ポットを総取り。役の強さは「ルール」で見られます。'},
 {say:'今度の手札は7と2。相手が20も賭けてきました。勝てそうにないときは<b>降りる</b>。',S:pk(()=>({hole:[C('S7 D2'),C('SA SK'),C('H9 H6'),C('CQ C9')],deck:C('DA C8 HJ CK D3'),bet:[2,20,0,0],in:[2,20,1,0],chip:[98,80,99,100],cur:20,minr:18,say:['コール','レイズ 20','降り','降り'],fold:[false,false,true,true]})),a:['fold'],act:{t:'fold'},no:'この手で20は高すぎる',done:'出した2だけの損で済みました。弱い手で早く降りるのも、ポーカーの腕のうち。'}]})(),
blackjack:[
 {say:'<b>21を超えない</b>ように、ディーラーより21に近づけます。10賭けて始めよう。',S:()=>mk('blackjack',1,{buy:100,stake:false},{shoe:Array(90).fill(0).map((_,i)=>i%52).concat(C('H9 D7 C6 HK S4 D8'))}),a:['go'],act:{t:'bet'},done:'配られたのは8と4で12。ディーラーは10点の札が見えています。'},
 {keep:1,say:'12ではまだ弱い。<b>ヒット</b>で1枚引こう。',a:['m:hit'],act:{t:'hit'},no:'もう1枚引いてみよう',done:'7が来て19。絵札は10、Aは1か11の得なほうで数えます。'},
 {keep:1,say:'19なら十分。ここで引くと、21を超えそうです。',q:1,a:['m:stand'],act:{t:'stand'},no:'21を超えたら、その場で負け',done:'ディーラーは16以下だと必ず引く決まり。16から9を引いて25になり、超えてしまいました。'}],
highlow:[
 {say:'次の札が、いまの札より<b>上か下か</b>を当てます。まず10賭けて始めよう。',S:()=>mk('highlow',1,{buy:100,stake:false},{deck:C('D5 C8 SK H9'),hist:C('S3')}),a:['go'],act:{t:'bet'},done:'いまの札は3。2がいちばん弱く、Aがいちばん強い札です。'},
 {keep:1,say:'3より上の札のほうが、ずっと多い。',a:['hi'],act:{t:'guess',hi:true},no:'3より下は、2しかありません',done:'♥9でした。当たりやすいほうはほとんど増えず、当たりにくいほうはたくさん増えます。'},
 {keep:1,say:'次は9。上は10・J・Q・K・A。下のほうが多いけれど、上に賭けて大きくねらおう。',a:['hi'],act:{t:'guess',hi:true},no:'今回は「上」に賭けてみよう',done:'♠Kでした。賭けた10が、ここまで増えています。'},
 {keep:1,say:'続けてはずれると、全部なくなります。ここで<b>受け取ろう</b>。',a:['cash'],act:{t:'cash'},no:'欲ばらずに受け取ろう',done:'どこでやめるかが、このゲームのすべてです。'}],
bacc:[]
});
/* バカラは配る順を決めて、説明と合わせる（P,B,P,B,…） */
LES.bacc=[
 {say:'プレイヤーとバンカー、<b>9に近いのはどちら</b>かに賭けます。自分で札は引きません。バンカーに10賭けよう。',S:()=>mk('bacc',1,{buy:100,stake:false},{deck:C('D2 C3 S8 HK D6 H9 S7'),side:[[],[]],bets:[null],log:[1,0,1]}),a:['unit:10','col:1','go'],want:a=>a.t==='bet'&&a.b[1]>0,no:'バンカーに賭けてみよう',done:'プレイヤーは7＋6で13だから3。バンカーは9＋0で9。足した数の一の位で比べます。10と絵札は0です。'},
 {say:'最初の2枚が小さいときは、決まりどおりに3枚目が配られます。今度はプレイヤーに賭けて、見ていよう。',S:()=>mk('bacc',1,{buy:100,stake:false},{deck:C('D2 S3 H6 C2 DQ SJ H2'),side:[[],[]],bets:[null],log:[1,0,1,1]}),a:['unit:10','col:0','go'],want:a=>a.t==='bet'&&a.b[0]>0,no:'プレイヤーに賭けてみよう',done:'プレイヤーは5以下なら3枚目を引きます。引き分けは9倍ですが、めったに出ません。'}];

/* ================= ソリティア ================= */
const col=(s,up=99)=>{const a=C(s);return a.map((c,i)=>({c,u:i>=a.length-up}))},sol=(k,x,o={})=>()=>Object.assign({k,o,seed:0,mv:0,t0:0,f:range(4,()=>[]),w:[],st:[],cell:range(4,()=>null),done:[]},x());
const up=(s,r)=>range(r,i=>s*13+i),SP=(s,n)=>C(s).map(c=>c+100*n);
/* いちばん下の段だけ決めて、上は残りの札でうめる */
const pyr=(low,x)=>()=>{const L=C(low),n=28-L.length,r=deal(52,L.concat(x.w||[],x.st||[],C('H9 S4 C4')),[n])[0],p=FD.shuffle({rs:9},r).concat(L);return Object.assign({pyr:p,t:[],f:range(4,()=>[]),w:[],st:[],lap:0,cell:[],done:[]},x)};
Object.assign(LES,{
klondike:[
 {say:'列の札は、<b>赤と黒を交互に</b>、1つ小さい札を重ねていきます。♠6をタップして、♥7に重ねよう。',S:sol('klondike',()=>({t:[col('H7'),col('D9 S6',1),col('C4 CK',1),col('S9 H2 S3',1),col('D8 DJ',1),col('CQ',1),col('H9 S10',1)],st:C('D3 C8 HQ')}),{dr:1}),a:[c1('S6')],act:{t:'go',c:c1('S6')},no:'♠6を動かしてみよう',done:'裏の札が表になりました。列の裏の札を、全部開けていくのが目標です。'},
 {say:'Aが出たら、右上に送ります。右上には、マークごとに<b>A、2、3…K</b>と積みます。',S:sol('klondike',()=>({t:[col('H7 S6'),col('D9 DA',1),col('C4 CK',1),col('S9 H2 S3',1),col('DJ',1),col('CQ',1),col('H9 S10',1)],st:C('D3 C8 HQ')}),{dr:1}),a:[c1('DA')],act:{t:'go',c:c1('DA'),to:'f'},no:'♦Aをタップ',done:'4つのマークを全部Kまで積めば完成です。'},
 {say:'動かせる札がなくなったら、左上の<b>山札</b>をめくります。',S:sol('klondike',()=>({t:[col('H7 S6'),col('D9',1),col('C4 CK',1),col('S9 H2 S3',1),col('DJ',1),col('CQ',1),col('H9 H4',1)],f:[[],[],up(2,1),[]],st:C('D3 C8 D2')}),{dr:1}),a:['flip'],act:{t:'flip'},no:'左上の山札をタップ',done:'♦2が出ました。右上の♦Aに積めます。山札は何周でもめくれます。'},
 {keep:1,say:'めくった札も、列や右上に動かせます。♦2を右上へ。',a:[c1('D2')],act:{t:'go',c:c1('D2'),to:'f'},no:'♦2をタップ',done:'列だけでなく、山札の中からも使える札を探しましょう。'},
 {say:'列が1つ空きました。空いた所に置けるのは<b>Kだけ</b>。♥Kを動かそう。',S:sol('klondike',()=>({t:[[],col('D9 S4 HK',1),col('C4 CJ',1),col('S9 H2 S3',1),col('DJ',1),col('C9',1),col('H9 S10',1)],st:C('D3 C8 HQ')}),{dr:1}),q:1,a:[c1('HK')],act:{t:'go',c:c1('HK')},no:'空いた列に置けるのはKだけ',done:'その下の裏の札が開きました。空いた列は貴重なので、使いどころを考えて。'}],
freecell:[
 {say:'全部の札が見えています。列には<b>赤と黒を交互に</b>、1つ小さい札を重ねます。♣8を♦9へ。',S:sol('freecell',()=>({t:[col('S3 D9'),col('HK C8'),col('SQ HJ'),col('C5 DK'),col('S10 H4'),col('CJ S6'),col('D2 HQ'),col('H8 CK')]})),a:[c1('C8')],act:{t:'go',c:c1('C8')},no:'♣8をタップ',done:'めくる運はありません。順番を考えるゲームです。'},
 {say:'左上の4つは<b>仮置き場</b>。じゃまな札を1枚ずつ置けます。♥Jをどかして、下の♠Aを出そう。',S:sol('freecell',()=>({t:[col('S3 D9'),col('HK C8'),col('SA HJ'),col('C5 DK'),col('S10 H4'),col('CJ S6'),col('D2 HQ'),col('H8 CK')]})),a:[c1('HJ')],act:{t:'go',c:c1('HJ')},no:'♥Jをタップすると、仮置き場へ',done:'仮置き場がうまると、動きが取れなくなります。使ったら早めに戻すのがコツ。'},
 {keep:1,say:'♠Aが出ました。Aからは、<b>右上</b>に積みます。',a:[c1('SA')],act:{t:'go',c:c1('SA'),to:'f'},no:'♠Aをタップ',done:'列も1つ空きました。空いた列には何でも置けます。4つのマークをKまで積めば完成。'}],
spider:(()=>{const x=(a,b)=>col(a).map(q=>({c:q.c+100*b,u:q.u})),sp=(T,o={})=>sol('spider',()=>Object.assign({t:range(10,i=>T[i]||x(['HK','D9','CK','DK','H9','CQ','DJ','HJ','D4','H2'][i],7)),st:[]},o),{su:1});return[
 {say:'列には、<b>1つ小さい札</b>を重ねます。♠5を♠6へ動かそう。',S:sp({0:x('SK S6',0),1:x('SJ S5',1)}),a:[c1('S5')],act:{t:'go',c:c1('S5')},no:'♠5をタップ',done:'マークがちがっても重ねられます。でも、同じマークで重ねておくと、もっといいことがあります。'},
 {say:'<b>同じマークの続き</b>は、まとめて動かせます。♠8と♠7を、いっしょに♠9へ。8のほうをタップ。',S:sp({0:x('SK S9',0),1:x('SJ S8 S7',1)}),a:[c1('S8')],act:{t:'go',c:c1('S8')},no:'続きの上にある♠8をタップ',done:'2枚いっしょに動きました。マークがちがう続きは、まとめて動かせません。'},
 {say:'Kから2まで並んでいます。Aをつなげると……',S:sp({0:x('SK SQ SJ S10 S9 S8 S7 S6 S5 S4 S3 S2',0),1:x('H7',1).concat(x('SA',1))}),a:[c1('SA')],act:{t:'go',c:c1('SA')},no:'♠Aをタップ',done:'KからAまで同じマークでそろうと、場から消えます。8組消せば完成です。'},
 {say:'動かす手がなくなったら、右下の<b>山札</b>をめくります。全部の列に1枚ずつ配られます。',S:sp({0:x('SK S6',0)},{st:SP('S2 S4 S7 S9 SJ SQ S3 S5 S8 S10',3)}),a:['flip'],act:{t:'flip'},no:'右下の山札をタップ',done:'空いた列があるとめくれません。めくると列がふさがるので、できるだけ動かしてから。'}]})(),
pyramid:[
 {say:'<b>足して13</b>になる2枚を取っていきます。5と8をタップしてみよう。',S:sol('pyramid',pyr('H5 C8 DJ S9 DQ C3 H6',{st:C('D3 C2')}),{ps:3}),a:[c1('H5'),c1('C8')],act:{t:'rm',c:C('H5 C8')},no:'足して13になるのは、5と8',done:'取れるのは、上に札が重なっていないものだけ。Jは11、Qは12で数えます。'},
 {say:'Kは13なので、<b>1枚だけ</b>で取れます。',S:sol('pyramid',pyr('DK C7 DJ S9 H5 C3 DQ',{st:C('D3 C2')}),{ps:3}),a:[c1('DK')],act:{t:'rm',c:C('DK')},no:'♦Kをタップ',done:'下の札をどかすと、上の札が取れるようになります。'},
 {say:'場に合う札がないときは、<b>山札</b>をめくります。',S:sol('pyramid',pyr('H9 C8 DJ C7 S3 DQ D8',{st:C('D3 C4')}),{ps:3}),a:['flip'],act:{t:'flip'},no:'左の山札をタップ',done:'♣4が出ました。めくった札も、場の札と組にできます。'},
 {keep:1,say:'めくった4と組んで13になるのは、どの札？',q:1,a:[c1('C4'),c1('H9')],act:{t:'rm',c:C('C4 H9')},no:'4と足して13になる数は……',done:'山札は3周までめくれます。場のピラミッドが全部なくなれば完成。'}],
tripeaks:[
 {say:'めくってある札と<b>1つちがい</b>の札を取ります。6なので、取れるのは5か7。',S:sol('tripeaks',pyr('C10 DJ H7 S3 HQ D2 CK S9 H4 DA',{w:C('S6'),st:C('D3 C2 HQ')})),a:[c1('H7')],act:{t:'rm',c:C('H7')},no:'6と1つちがう札は？',done:'取った♥7が、次の土台になります。今度は6か8が取れる番。'},
 {say:'KとAもつながっています。Kの次に取れるのは？',S:sol('tripeaks',pyr('C10 D5 S3 H7 HA D2 C8 S9 H4 D6',{w:C('SK'),st:C('D3 C7 S8')})),q:1,a:[c1('HA')],act:{t:'rm',c:C('HA')},no:'Kの次は、Aに戻ります',done:'A、2、3…と続けて長くつなげると、一気に減らせます。'},
 {say:'取れる札がないときは、左の<b>山札</b>をめくります。',S:sol('tripeaks',pyr('HJ C10 D5 S3 H7 D8 CQ S9 H4 D6',{w:C('SA'),st:C('D3 C7 H6')})),a:['flip'],act:{t:'flip'},no:'山札をタップ',done:'♥6が出ました。♦5が取れます。山札は1周だけなので、めくる前に取り残しがないか確かめて。'}]
});
FD.LES=LES;FD.lesC=C;
/* 最後に必ず出す「何をしたら勝ちか・負けか」 */
FD.GOAL={
koikoi:['役をつくって先にあがり、決めた月数の合計文数が相手より多い','合計文数が相手より少ない。こいこいのあと先にあがられると、その月は0文'],
hanaawase:['取った札の点の合計が、いちばん多い','ほかの人より少ない。平均に届かない分はマイナス'],
mushi:['取った札の点と役で、相手より多く取る（115点が分かれ目）','相手より少ない'],
oicho:['一の位が、親より9に近い。賭けた分がもらえる','親より9から遠い。賭けた分を失う'],
daifugo:['いちばん先に手札をなくす（大富豪）','最後まで手札が残る（大貧民）'],
shichi:['先に手札を全部置く','手札が残る。パスを使いきって置けないと脱落'],
baba:['手札を全部なくす','最後までジョーカーを持っている'],
doubt:['先に手札をなくす','手札が残る。うそを見破られたり、本当を疑ったりすると、場の札を引き取る'],
shinkei:['取った札がいちばん多い','取った札が少ない'],
speed:['手札と山札を、相手より先に出しきる','先に出しきられる'],
seven:['失点の合計がいちばん少ない。手札をなくせば、その回は失点なし','手もとに残った札の点がたまり、合計がいちばん多い'],
napoleon:['ナポレオンと副官は、宣言した枚数の絵札を取る。ほかの3人は、それを止める','ナポレオン側は、宣言に届かない。ほかの3人は、宣言どおり取られる'],
hearts:['点（♥と♠Q）がいちばん少ない','点がいちばん多い'],
page:['先に手札をなくし、失点の合計がいちばん少ない','残った札が失点になり、合計がいちばん多い'],
fifty:['同じマークの合計が51に近く、いちばん高い','ほかの人より低い'],
gin:['余りの札を減らして先にあがり、50点を先に取る','先にあがられて、余りの差を取られる'],
poker:['最後に残った人の中で、役がいちばん強い。または、全員を降ろす','役が弱い、または降りる。賭けた分を失う'],
blackjack:['21を超えずに、ディーラーより21に近い','21を超える、またはディーラーのほうが21に近い'],
highlow:['当てつづけて、はずれる前に受け取る','1回でもはずれる。賭けた分も、増えた分も失う'],
bacc:['賭けたほうが、9に近い','賭けたほうが、9から遠い'],
klondike:['4つのマークを、AからKまで全部積む','動かせる札がなくなる、または時間切れ'],
freecell:['4つのマークを、AからKまで全部積む','動かせる札がなくなる、または時間切れ'],
spider:['同じマークのKからAまでを8組つくる','動かせる札がなくなる、または時間切れ'],
pyramid:['ピラミッドの28枚を全部取る','取れる組がないまま山札を使いきる、または時間切れ'],
tripeaks:['3つの山を全部取る','取れる札がないまま山札を使いきる、または時間切れ']};
})();
