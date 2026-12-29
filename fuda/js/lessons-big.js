/* 「遊んで覚える」：オープンフェイス・カナスタ・バルビュ・コントラクトブリッジ */
(function(){
'use strict';
const FD=globalThis.FD,{range,suit,rank}=FD,C=FD.lesC,c1=x=>C(x)[0],LES=FD.LES,G=FD.GOAL;
const mk=(id,n,o,x)=>Object.assign(FD.create(id,n,o,5,{hm:range(n,i=>i===0)}),x);
/* 使っていない札を、足りない枚数だけ配る */
const fill=(H,used,k,seed)=>{const p=FD.shuffle({rs:seed||77},range(52).filter(c=>!used.includes(c)));return H.map((h,q)=>h||p.splice(0,Array.isArray(k)?k[q]:k)).concat([p])};
const hv=c=>rank(c)===1?14:rank(c),desc=a=>a.slice().sort((x,y)=>hv(y)-hv(x)||x-y);

/* ---- オープンフェイス ---- */
/* 置きたい形 plan どおりに、次に押す所を出す */
const lay=plan=>(s,S)=>{const row=c=>plan.findIndex(r=>r.includes(c)),g=S.get[0],pl=s.pl||{},bad=g.find(c=>pl[c]!=null&&pl[c]!==row(c));if(bad!=null)return['u:'+bad];if(s.c!=null)return['r:'+row(s.c)];const n=g.find(c=>pl[c]==null);return n!=null?['c:'+n]:['go']};
const ofc=(rows,get,st)=>()=>{const r=rows.map(C),g=desc(C(get)),used=r.flat().concat(g),p=FD.shuffle({rs:31},range(52).filter(c=>!used.includes(c))),S=mk('ofc',3,{len:3},{st,phase:'put',fan:[false,false,false],set:[null,null,null]}),k=r.map(x=>x.length);S.row=range(3,q=>q?k.map(n=>p.splice(0,n)):r);S.get=range(3,q=>q?desc(p.splice(0,g.length)):g);S.deck=p;return S};
const A1=[C('H3'),C('D9 C6'),C('SK HK')],B1=[C('C5'),C('HA S2'),C('H6')],C1=[C('CQ'),C('H4 D2'),C('DK')],same=(r,p)=>r.every((x,i)=>x.length===p[i].length&&x.every(c=>p[i].includes(c)));
LES.ofc=[
 {say:'13枚を、<b>上3枚・中5枚・下5枚</b>に置いていきます。下の段ほど強くするのが決まり。Kのペアを下に置いてみよう。',S:ofc(['','',''],'SK HK D9 C6 H3',0),a:lay(A1),want:a=>[12,25].every(c=>a.r[2].includes(c)),no:'いちばん強いKのペアは、下の段へ',then:[[1,'cpu'],[2,'cpu']],done:'全員が置くと、いっせいに表になります。このあと4枚、もう4枚と配られて完成です。一度決めた札は動かせません。'},
 {say:'最後の4枚。上にAがあるけれど、ここで<b>Aのペア</b>にすると、中の10のペアより強くなってしまう。どう置く？',S:ofc(['SA C8','S10 H10 D3','SQ HQ C6 D4'],'HA H6 C5 S2',2),q:1,a:lay(B1),want:(a,S)=>!FD.ofc.foul(S.row[0].map((r,i)=>r.concat(a.r[i]))),no:'下 ≧ 中 ≧ 上 の順にならないと、バーストです',then:[[1,'cpu'],[2,'cpu']],done:'Aを中に逃がして、セーフ。順番が崩れるとバーストで、全員に6点ずつ払います。'},
 {say:'今度は大きくねらえます。上にQを足してペアに。中と下も、それより強くできる？',S:ofc(['HQ C7','S9 H9 C4','SK HK D5 S5'],'CQ DK H4 D2',2),a:lay(C1),want:a=>same(a.r,C1)||'Qは上、4は中、Kは下に置くと、きれいに並びます',then:[[1,'cpu'],[2,'cpu']],done:'下はKと5のフルハウス、中は9と4のツーペア、上はQのペア。段ごとに勝つと1点、3段とも勝つと6点。強い役には、おまけの点もつきます。上がQのペア以上だと、次の回は13枚をいちどに並べられます。'}];
G.ofc=['段ごとの勝ち点と役のおまけを集めて、合計がいちばん多い','合計が少ない。順番が崩れるとバーストで、全員に6点ずつ払う'];

/* ---- カナスタ ---- */
const cna=(h,x={})=>()=>{const H=C2(h),m=(x.meld||['','']).map(s=>s?s.split('/').map(t=>{const[r,cs]=t.split(':');return{r:+r,c:C2(cs)}}):[]),d=C2(x.dis||'C9'),used=new Set([].concat(H,d,m.flat().map(y=>y.c).flat())),p=FD.shuffle({rs:41},range(54).concat(range(54,i=>100+i)).filter(c=>!used.has(c)&&!FD.can.red(c))),S=mk('canasta',2,{goal:0},{red:[[],[]],meld:m,mel:m.map(y=>y.length>0),hand:[H.slice(),[]],dis:d,new:[],turn:0,phase:x.ph||'meld',big:0,fresh:false});S.hand[1]=p.splice(0,x.k||12);S.deck=(p.splice(0,40)).concat(C(x.top||'S5 H5').reverse());S.hand.forEach(z=>z.sort((a,b)=>ord(b)-ord(a)||a%100-b%100));return S};
/* 同じ札の2枚目は + をつける */
function C2(s){return s.split(' ').map(t=>t.endsWith('+')?c1(t.slice(0,-1))+100:c1(t))}
const ord=c=>c%100>51?20:rank(c)===2?19:hv(c);
const CK='SK HK DK SQ C9 H8 D8 C8 S7 H6 D5',csel=(L,b)=>L.map(c=>'c:'+c).concat(b);
LES.canasta=[
 {say:'トランプ2組とジョーカー4枚を使います。まずは<b>山札から2枚</b>引こう。',S:cna(CK,{ph:'draw',top:'S4 H4'}),a:['draw'],act:{t:'draw'},done:'同じ数字を3枚以上そろえて、場に出していくゲームです。マークは関係ありません。'},
 {say:'Kが3枚、8が3枚あります。<b>はじめて出すとき</b>は、合わせて50点以上が必要。K・8は1枚10点です。',S:cna(CK),a:csel(C('SK HK DK H8 D8 C8'),'meld'),want:a=>a.t==='meld',no:'Kを3枚と8を3枚選んで「組を出す」',done:'60点で出せました。2回目からは、何点でも出せます。'},
 {say:'場にKが5枚。手札のKと、<b>2</b>を足してみよう。2とジョーカーは、どの数字の代わりにもなります。',S:cna('H2 CK S9 H7 D5 C4',{meld:['13:SK HK DK SK+ HK+','']}),a:csel(C('H2 CK'),'meld'),want:a=>a.t==='meld'&&a.g.length===1&&a.g[0].r===13&&a.g[0].c.length===2,no:'Kと2を、両方選びます',done:'7枚そろって<b>カナスタ</b>、300点。2やジョーカーなしの7枚なら500点です。'},
 {say:'捨て山のいちばん上は♥9。手札に9が2枚あるので、<b>捨て山を全部</b>取れます。',S:cna('S9 C9+ SA H6 D5 C4',{ph:'draw',dis:'S6 D7 CJ HA S4 H9',meld:['13:SK HK DK SK+','12:SQ HQ DQ']}),a:['take'],act:{t:'take'},no:'山札ではなく、捨て山を取ってみよう',done:'9の組ができて、残りの札は手札に入りました。札が一気に増えるので、取りどころが勝負の分かれ目です。'},
 {say:'最後に1枚捨てます。相手の場にはQの組。どれを捨てる？',S:cna('SQ C3 HA DA H8 D8',{meld:['13:SK HK DK SK+','12:HQ DQ CQ'],dis:'S6 D7 CJ HK+'}),q:1,a:['c:'+c1('C3'),'drop'],want:a=>a.t==='drop'&&a.c===c1('C3')||(a.c===c1('SQ')?'Qを捨てると、相手に山ごと取られます':'Aと8は、もう1枚で組になる札です'),done:'黒い3が上にあると、次の人は山を取れません。困ったときの守りの札です。'},
 {say:'カナスタが2つできました。残りの6を3枚とも出せば、<b>あがり</b>です。',S:cna('S6 H6 D6',{meld:['13:SK HK DK CK SK+ HK+ DK+/8:S8 H8 D8 C8 S8+ H8+ D2','12:SQ HQ DQ CQ/9:S9 H9 D9'],dis:'S5 D7 CJ'}),a:csel(C('S6 H6 D6'),'meld'),want:a=>a.t==='meld'&&a.g[0].c.length===3,no:'6を3枚とも選びます',done:'2人のときはカナスタ2つ、4人のときは1つで、あがれます。手札に残った札の点は引かれます。'}];
G.canasta=['場に出した札とカナスタの点を集めて、相手より多い','相手より少ない。手札に残った札の点は引かれる'];

/* ---- バルビュ ---- */
const bb=(h,x={})=>()=>{const H=C(h),T=(x.tr||[]).map(([s,c])=>({s,c:c1(c)})),oth=[1,2,3].map(q=>x.o&&x.o[q]?C(x.o[q]):0),used=H.concat(T.map(t=>t.c),oth.filter(Boolean).flat(),x.used?C(x.used):[]),n=H.length,r=fill([0,0,0].map((_,i)=>oth[i]),used,[1,2,3].map(q=>n-(T.some(t=>t.s===q)?1:0)),x.seed);r.pop();
  return mk('barbu',4,{len:1,dbl:false},{hand:[H].concat(r),k:x.k==null?-1:x.k,su:x.su==null?null:x.su,rk:x.rk||0,trick:T,used:[],pt:[0,0,0,0],got:[0,0,0,0],vd:range(4,()=>[0,0,0,0]),bd:x.bd||[null,null,null,null],fin:[],tn:x.tn||0,turn:0,dl:x.dl||0,can:range(7),phase:x.ph||'play',log:[],hot:null})};
const NT='S2 S4 S7 H3 H5 H6 D2 D4 D8 C3 C5 C6 C9';
LES.barbu=[
 {say:'回ごとに、<b>親が種目を選びます</b>。手札は小さい札ばかり。1組も取らないほうがいい「ノートリック」を選ぼう。',S:bb(NT,{ph:'pick'}),a:['k:0','pick'],act:{t:'pick',k:0},no:'小さい札ばかりなら、取らない種目が有利です',done:'種目は7つ。5つは「取ると減点」、2つは「取ると得点」です。同じ種目は1回しか選べません。'},
 {say:'ノートリックは、取るたびに−2点。最初に出た♠を出します。取らずに済むのは？',S:bb('S5 SK D7 H4',{k:0,tr:[[2,'S9'],[3,'SJ']],tn:9,dl:2}),q:1,a:['p:'+c1('S5'),'go'],act:{t:'play',c:c1('S5')},no:'♠Kを出すと、いちばん強くて取ってしまいます',then:[[1,'cpu']],done:'同じマークでいちばん強い札の人が、4枚とも取ります。小さい札で逃げるのが基本です。'},
 {say:'種目は「バルビュ」。<b>♥K</b>を取ると−20点です。♦を持っていないので、何でも出せます。',S:bb('HK S6 C4',{k:4,tr:[[1,'D9'],[2,'DA'],[3,'D3']],tn:10,dl:1}),a:['p:'+c1('HK'),'go'],act:{t:'play',c:c1('HK')},no:'危ない♥Kを、押しつけるチャンスです',done:'♦Aを出した、うめさんが−20点。持っていないマークのときが、押しつけどきです。'},
 {say:'「トランプ」は、1組取るごとに＋5点。切り札は♠です。♥がないとき、勝てる切り札は<b>必ず出します</b>。',S:bb('S8 D3 C10',{k:5,su:0,tr:[[1,'HA'],[2,'H4'],[3,'H9']],tn:10,dl:1}),a:['p:'+c1('S8'),'go'],act:{t:'play',c:c1('S8')},no:'切り札の♠を出します',done:'切り札は、ほかのマークのAより強い札。＋5点です。'},
 {say:'「ドミノ」は、つながる札を置いて、先に手札をなくす種目。8から始まっています。<b>となりの数字</b>を置こう。',S:bb('S9 H3 DK CQ',{k:6,rk:8,bd:[[8,8],[7,8],null,null],dl:3,seed:5}),a:['p:'+c1('S9'),'go'],act:{t:'play',c:c1('S9')},done:'あがった順に ＋45、＋20、＋5、最後は−5点。置ける札がなければパスです。'}];
G.barbu=['取りたくない種目で逃げ、取りたい種目でかせいで、全部の回の合計がいちばん多い','合計がほかの人より少ない'];

/* ---- コントラクトブリッジ ---- */
const B=FD.br.B,br=(H,x={})=>()=>{const h=[0,1,2,3].map(q=>H[q]?C(H[q]):0),T=(x.tr||[]).map(([s,c])=>({s,c:c1(c)})),used=h.filter(Boolean).flat().concat(T.map(t=>t.c)),n=h[0].length,r=fill(h,used,[0,1,2,3].map(q=>n-(T.some(t=>t.s===q)?1:0)),x.seed);r.pop();const S=mk('bridge',4,{len:4,auto:false},{hand:r.map(a=>a.sort((a,b)=>[0,1,3,2].indexOf(suit(a))-[0,1,3,2].indexOf(suit(b))||hv(b)-hv(a))),bids:(x.bids||[]).map(([s,b])=>({s,b})),dealer:x.dealer||0,turn:x.turn||0,phase:x.b==null?'bid':'play',b:x.b==null?-1:x.b,x:0,dc:x.dc==null?-1:x.dc,dm:x.dc==null?-1:(x.dc+2)%4,su:x.su==null?null:x.su,dn:x.b==null?0:1,trick:T,used:[],gone:Array(52).fill(0),pl:[[],[],[],[]],vd:range(4,()=>[0,0,0,0]),got:x.got||[0,0],tn:13-n,vul:[0,0],lastT:null});if(x.bids&&x.b==null&&x.bids.length)S.b=Math.max(-1,...x.bids.map(y=>y[1]));
  /* 出ていない札は、もう出たことにする */
  if(n<13)range(52).forEach(c=>{if(!S.hand.flat().includes(c))S.gone[c]=1});return S};
const S4=B(4,3),d4=[[0,B(1,3)],[1,-1],[2,S4],[3,-1],[0,-1],[1,-1]];
LES.bridge=[
 {say:'向かいのうめさんと組です。まず<b>ビッド</b>で、何組取るかを約束します。A＝4点、K＝3点、Q＝2点、J＝1点。いま14点で♠が5枚。「1♠」と言おう。',S:br(['SA SK SJ S7 S4 HK H8 H5 DQ D6 C9 C5 CJ']),a:['lv:1','b:'+B(1,3),'bid'],act:{t:'bid',b:B(1,3)},no:'レベル1、♠ を選びます',done:'「1♠」は「12点以上あって、♠が5枚以上」という合図。CPUのビッドの意味も、画面に出ます。'},
 {say:'今度は、うめさんが「1♥」と言いました。あなたは14点で♥が4枚。2人で26点ほどあるので、<b>ゲーム</b>の「4♥」をめざせます。',S:br(['HK HQ H7 H4 SA S8 S3 DK D9 D5 CQ C7 C2'],{dealer:2,bids:[[2,B(1,2)],[3,-1]]}),a:['lv:4','b:'+B(4,2),'bid'],act:{t:'bid',b:B(4,2)},no:'レベル4、♥ を選びます',done:'「4♥」は、♥を切り札にして6＋4＝10組取る約束。2人で25点くらいあれば、ねらえます。'},
 {say:'約束は「4♠」で、あなたが<b>攻め手</b>。うめさんは「ダミー」になり、手札を全部見せます。ダミーの手からも、あなたが出します。まつさんの♦5に、♦Aで勝とう。',S:br(['SA SK SQ S10 S4 HK H6 H3 D9 D4 CA C8 C5',0,'SJ S9 S6 S2 HA H9 H4 DA D7 D3 CK C9 C2',0],{b:S4,dc:0,su:0,turn:2,bids:d4,tr:[[1,'D5']]}),a:['p:'+c1('DA'),'go'],act:{t:'play',c:c1('DA')},no:'ダミーの♦Aを選びます',then:[[3,S=>({t:'play',c:FD.br.legal(S).slice().sort((a,b)=>hv(a)-hv(b))[0]})],[0,{t:'play',c:c1('D4')}]],done:'同じマークを出すのが決まり。いちばん強い札の組が取ります。'},
 {say:'次は、相手の<b>切り札をなくす</b>番。残しておくと、あなたのAを切られてしまいます。♠Aから出そう。',S:br(['SA SK SQ S10 S4 HK H6 H3 D9 CA C8 C5',0,'SJ S9 S6 S2 HA H9 H4 D7 D3 CK C9 C2',0],{b:S4,dc:0,su:0,turn:0,bids:d4,got:[1,0]}),a:['p:'+c1('SA'),'go'],want:a=>suit(a.c)===0,no:'切り札の♠を出します',then:[[1,'cpu'],[0,S=>({t:'play',c:c1('S2')})],[3,'cpu']],done:'相手の切り札が出なくなるまで続けると、あとは安心してAやKで取れます。'},
 {say:'♦を持っていません。相手の♦Kを、<b>切り札</b>で切れます。',S:br(['S10 S4 CA C8',0,'SJ H9 D7 C9',0],{b:S4,dc:0,su:0,turn:0,bids:d4,got:[7,2],tr:[[1,'DK'],[2,'D3'],[3,'D8']]}),a:['p:'+c1('S4'),'go'],want:a=>suit(a.c)===0,no:'♠を出せば、♦Kに勝てます',done:'小さい切り札でも、ほかのマークのKに勝ちます。これで8組。'},
 {say:'今度は<b>守り</b>。相手の約束を止めます。うめさんの♥3に、右のさくらさんは♥5。強い札で取りにいこう。',S:br(['HK H8 S6 D9 C4',0,'HQ H10 S3 D5',0],{b:S4,dc:1,su:0,turn:0,bids:[[1,B(1,3)],[2,-1],[3,S4],[0,-1],[1,-1],[2,-1]],got:[2,6],tr:[[2,'H3'],[3,'H5']],seed:9}),q:1,a:['p:'+c1('HK'),'go'],act:{t:'play',c:c1('HK')},no:'3番目に出す人は、強い札が基本です',then:[[1,S=>({t:'play',c:FD.br.legal(S).slice().sort((a,b)=>hv(a)-hv(b))[0]})]],done:'約束に1組でも届かせなければ、守りの組に点が入ります。'}];
G.bridge=['攻める側は、約束した数の組を取る。守る側は、それを止める。全部の回の合計が多い組の勝ち','攻める側は、約束に届かない。守る側は、約束を果たされる'];
})();
