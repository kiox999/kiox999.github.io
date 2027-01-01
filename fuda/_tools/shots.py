import asyncio,sys,json
from playwright.async_api import async_playwright
# id:(人数, 条件, 示す所, 横幅)  条件は S と FD を見る式。盤面は実際に CPU 同士で進めたもの
C={
'fuse':(5,"S.phase==='trick'&&S.fuse.length<8&&S.trick.filter(x=>x.off).length===1&&S.trick.length>4",'.fzg'),
'spades':(4,"S.phase==='trick'&&S.got[0]>0&&S.trick[0].c>12&&S.trick[S.trick.findIndex(x=>x.s===0)].c<13&&S.win===0",'.trick'),
'gonin':(5,"S.phase==='trick'&&S.trick.some(x=>x.c===52)&&S.trick[0].c!==52&&S.trick.filter(x=>FD.kan.pic(x.c)).length>1",'.trick'),
'koikoi':(2,"S.phase==='play'&&S.turn===0&&S.cap[0].length>6",'.field'),
'hanaawase':(3,"S.phase==='play'&&S.turn===0&&S.cap[0].length>4&&S.field.length>5",'.field'),
'roppyaku':(2,"S.phase==='play'&&S.turn===0&&S.cap[0].length>4&&S.field.length>5",'.field'),
'tricks3':(4,"S.phase==='trick'&&S.got[0]>0",'.trick'),
'tanuki':(3,"S.phase==='trick'&&S.tn>3&&S.open",'.trick'),
'mstack':(4,"S.phase==='play'&&S.turn===0&&S.played>0",'.mss'),
'sheriff':(3,"S.phase==='trick'&&S.tn>1",'.trick'),
'kaito':(4,"S.phase==='trick'&&S.tn>0&&S.trick.some(x=>x.c===32)",'.trick'),
'skat':(3,"S.phase==='trick'&&S.used.length>5&&S.game<5",'.trick'),
'scopa':(3,"S.phase==='play'&&S.turn===0&&S.table.length>3&&S.cap[0].length>3",'.scp'),
'mushi':(2,"S.phase==='play'&&S.turn===0&&S.cap[0].length>4&&S.field.length>5",'.field'),
'oicho':(3,"S.phase==='end'",'.mid'),
'hachi':(3,"S.phase==='play'&&S.turn===0&&S.cap[0].length>2&&S.mul>1",'.field'),
'daifugo':(4,"S.phase==='play'&&S.turn===0&&S.pile.length>1&&S.pile[S.pile.length-1].c.length>1",'.pile'),
'shichi':(4,"S.phase==='play'&&S.turn===0&&S.hand[0].length<8",'.narabe'),
'baba':(4,"S.phase!=='end'&&S.hand[0].includes(52)&&S.hand[0].length>2&&S.hand[0].length<6",'.mid'),
'doubt':(4,"S.phase==='call'",'.mid'),
'shinkei':(3,"S.phase==='hit'&&S.gone.filter(x=>x>=0).length>9",'.mid>*'),
'speed':(2,"S.phase==='play'",'.speed'),
'seven':(4,"S.phase==='meld'&&S.turn===0&&S.meld.length>1",'.mid'),
'napoleon':(5,"S.phase==='trick'",'.mid'),
'hearts':(4,"S.phase==='trick'",'.mid'),
'page':(4,"S.phase==='play'&&S.pile.length>5",'.pgw'),
'fifty':(4,"S.turn===0&&S.phase==='play'&&S.round===1",'.mid'),
'gin':(2,"S.phase!=='end'&&S.turn===0",'.mid'),
'ofc':(2,"S.phase!=='end'&&FD.sum(S.row[0].map(r=>r.length))>10",'.mid>*'),
'canasta':(4,"S.phase!=='end'&&S.turn===0&&S.meld[0].length>2&&S.meld[1].length>1",'.mid'),
'barbu':(4,"S.phase==='trick'",'.mid'),
'bridge':(4,"S.phase==='trick'",'.mid'),
'tako':(3,"S.phase==='flip'&&S.turn===0&&S.u[0].filter(x=>x).length>4",'.tkg'),
'n99':(4,"S.phase==='play'&&S.turn===0&&S.t>80",'.n99'),
'golf':(3,"S.phase==='put'&&S.turn===0&&S.u[0].filter(x=>x).length>3",'.golf'),
'whist':(4,"S.phase==='trick'",'.trick'),
'ohhell':(4,"S.phase==='trick'&&S.k>2",'.trick'),
'buta':(4,"S.phase==='play'&&S.turn===0&&S.pile.length>2&&S.ring.filter(x=>x!=null).length<40",'.buta'),
'cricket':(2,"S.phase==='play'&&S.turn===0&&FD.sum(S.m[0])>12",'.crb'),
'usu':(4,"S.phase==='race'&&S.tk.length===1&&!S.tk.includes(0)",'.mid'),
'gwhist':(2,"S.phase==='trick'&&S.half===1",'.gwb'),
'dou':(3,"S.phase==='play'&&S.last&&S.last.c.length>4",'.dz'),
'cribbage':(2,"S.phase==='peg'&&S.run.length>1&&FD.sum(S.tot)>40",'.cbw'),
'durak':(3,"S.phase==='add'&&S.tb.length>1&&S.tb[1].d!=null",'.dur'),
'poker':(4,"S.phase==='bet'&&S.board&&S.board.length>3",'.pk'),
'blackjack':(1,"S.phase==='end'&&S.hands[0][0].c.length>2&&S.chip[0]>S.o.buy",'.mid'),
'highlow':(1,"S.phase!=='end'&&S.round>=1",'.mid'),
'bacc':(1,"S.phase==='end'",'.mid'),
'keiba':(1,"S.phase==='run'&&Math.max(...S.pos)>4",'.kr'),
'ooru':(4,"S.phase==='show'&&S.dr!=null&&S.hitn",'.oru'),
'dobon':(4,"S.phase==='boom'&&S.win.k==='do'",'.pgw'),
'indian':(4,"S.phase==='bet'&&S.turn===0&&S.rz>0",'.idn'),
}
ids=sys.argv[1].split(',') if len(sys.argv)>1 else list(C)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');sem=asyncio.Semaphore(4)
        async def one(g):
          async with sem:
            n,cond,sel=C[g];c=await b.new_context(viewport=dict(width=390,height={'mstack':560}.get(g,760)),device_scale_factor=2,service_workers='block');pg=await c.new_page();await pg.add_init_script("sessionStorage.setItem('fuda-in','1');Math.random=(()=>{let a=5;return()=>{a=(a*16807)%2147483647;return a/2147483647}})()")
            await pg.goto('http://localhost:8123/fuda/');await pg.click(f'[data-g={g}]')
            if await pg.locator('[data-a="d:cpu"]').count():await pg.click('[data-a="d:cpu"]')
            await pg.wait_for_timeout(500)
            r=await pg.evaluate("""([g,n,cond])=>{const H=FD.app.cur.H,G=FD.games[g],f=new Function('S','FD','try{return '+cond+'}catch(e){return false}');H.stop();
              for(let seed=1;seed<400;seed++){const S=FD.create(g,n,Object.assign({},H.o),seed*7+1,{hm:Array(n).fill(false)}),q={rs:seed},r=()=>FD.rnd(q);let t=0;while(!S.over&&t++<2500){if(f(S,FD)){S.ev=[];H.S=S;H.seats=H.seats.slice(0,1).concat(['まつ','うめ','さくら','ふじ','きく'].slice(0,n-1).map(x=>({k:'cpu',name:x})));H.dead=false;FD.app.cur.last=S.evn;FD.app.cur.key='';FD.app.cur.s={};document.querySelector('#tbl').innerHTML='';H.lim=null;H.push();return seed+'/'+t}
                if(S.phase==='end'){if(S.round>8)break;G.next(S);continue}const A=G.actors(S);if(A.length){const p=A[r()*A.length|0],m=G.cpu(G.view(S,p,true),p,r,1);if(!m)break;try{G.act(S,p,m)}catch(e){break}}else if(G.auto(S))G.step(S);else break}}return null}""",[g,n,cond])
            await pg.wait_for_timeout(700)
            await pg.add_style_tag(content='.bub,.splash,.cfx,.bfx:not(.keep),.gon,.usf:not(.keep),#sheet,#toast,.toast{display:none!important}*,*::before,*::after{animation:none!important}');await pg.wait_for_timeout(100)
            bb=await pg.evaluate("s=>{const e=document.querySelector('#tbl '+s);if(!e)return null;const r=e.getBoundingClientRect();return[r.left,r.top,r.width,r.height].map(Math.round)}",sel)
            if g in('dobon','doubt'):await pg.evaluate("g=>{const t=g==='dobon'?'ドボン！！':'ダウト！',e=document.createElement('div');e.className='bfx keep shout '+g;e.style.cssText='background:none;place-content:start center;padding-top:'+(g==='dobon'?210:176)+'px';e.innerHTML=`<div><small>${g==='dobon'?'あなた':'うめ'}</small><strong style=\"font-size:${(56/(t.length+.4)).toFixed(1)}vw\">${t}</strong></div>`;document.querySelector('#play').appendChild(e)}",g)
            # うすのろは、文字がつく瞬間の画面
            if g=='usu':await pg.evaluate("()=>{const e=document.createElement('div');e.className='usf keep';e.innerHTML=`<small>取りそこねた！</small><p>うめ</p><div>${[...'うすのろ'].map((l,i)=>`<b class=\"${i<2?'on':i===2?'on new':''}\">${l}</b>`).join('')}</div>`;document.querySelector('#play').appendChild(e)}")
            await pg.screenshot(path=f'sh/{g}.png');print(g,r,bb,flush=True);await c.close()
        await asyncio.gather(*[one(g) for g in ids],return_exceptions=False);await b.close()
SOL=(sys.argv[2].split(',') if len(sys.argv)>2 else ['klondike','freecell','spider','pyramid','tripeaks','golfs','acesup','montecarlo','montana','thieves','garden','clock','scoundrel','capture','multi','fantastic4'])
async def sol():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for g in SOL:
            c=await b.new_context(viewport=dict(width=390,height=700),device_scale_factor=2,service_workers='block');pg=await c.new_page();await pg.add_init_script("sessionStorage.setItem('fuda-in','1')");await pg.goto('http://localhost:8123/fuda/');await pg.click(f'[data-g={g}]');await pg.click('[data-a="d:sol"]');await pg.wait_for_function("document.body.dataset.v==='play'",timeout=30000);await pg.wait_for_timeout(5200);await pg.screenshot(path=f'sh/{g}.png');bb=await pg.evaluate("()=>{const L=[...document.querySelectorAll('#sb .c')].map(e=>e.getBoundingClientRect()),a=Math.min(...L.map(r=>r.left)),t=Math.min(...L.map(r=>r.top));return[a,t,Math.max(...L.map(r=>r.right))-a,Math.max(...L.map(r=>r.bottom))-t].map(Math.round)}");print(g,'sol',bb,flush=True);await c.close()
        await b.close()
if ids==['sol']:asyncio.run(sol())
else:asyncio.run(main())
