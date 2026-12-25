(()=>{
 const $=id=>document.getElementById(id);
 const data=[
 {title:'ビッグファイブ性格診断',short:'Big5診断',tag:'自分を知る',desc:'10問から、自分の性格の傾向を知る。無料・登録不要です。',url:'https://bigfive.jr-genius.jp/start.html'},
 {title:'かんじモンRPG',short:'かんじモン',tag:'漢字と冒険する',desc:'読みクイズで戦って、仲間を集めるブラウザゲーム。',url:'https://kanjimon.jr-genius.jp/'},
 {title:'記憶の宮殿',short:'記憶の宮殿',tag:'覚え方を試す',desc:'覚えたいことを頭の中の場所と結びつける。記憶術の体験へ。',url:'https://kioku.jr-genius.jp/'},
 {title:'性格で変わる物語',short:'性格物語',tag:'性格で物語を変える',desc:'登場人物の性格を決めて、物語の流れや結末の変化を楽しもう。',url:'https://big5story.jr-genius.jp/'},
 {title:'電車を作ろう',short:'電車を作ろう',tag:'電車と街をつくる',desc:'自分だけの電車で、小さな街へ。',url:'https://rail.jr-genius.jp/'},
 {title:'ふわポコ（ぽこ・ふわ）',short:'ふわポコ',tag:'声まねとお世話',desc:'ぽこ・ふわと、声まねやお世話で遊ぶペットゲーム。',url:'https://pokofuwa.jr-genius.jp/'},
 {title:'カード工場',short:'カード工場',tag:'つくって集める',desc:'写真や絵から、自分だけのカードをつくって集めよう。',url:'https://cards.jr-genius.jp/'},
 {title:'イージーとふしぎな科学博物館',short:'科学博物館',tag:'理科を遊ぶ',desc:'小学3〜6年生の理科を、夜の博物館で実験しながら学べる無料ゲーム。',url:'https://rika.jr-genius.jp/'}
 ];
 const storageKey='junior-genius-corridor-return-v1';let restored=null;try{restored=JSON.parse(sessionStorage.getItem(storageKey))}catch{}
 function save(){api?.cancelTour();try{sessionStorage.setItem(storageKey,JSON.stringify({pose:api?.pose(),list:document.body.classList.contains('list-mode'),reduced}))}catch{}}
 addEventListener('pagehide',save);
 let api=null,selection=-1,failed=false;let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function tourChange(active){dispatchEvent(new CustomEvent('gallery-phase',{detail:{touring:active}}));document.body.classList.toggle('auto-walking',active);document.querySelectorAll('[data-move],#look-left,#look-right,#entrance').forEach(b=>b.disabled=active);$('hint').textContent=active?'ホールへ自動で進んでいます · 展示や奥をタップできます':'行きたい方向を押し続けて進む · ドラッグで見回す';document.querySelector('.scene-title p').textContent=active?'円形ホールへご案内。気になる展示は途中でも選べます。':'展示を1回で開く。自由に歩いて見回せます。';}
 function setMotion(){document.body.classList.toggle('reduced',reduced);$('motion').setAttribute('aria-pressed',String(reduced));$('motion').textContent=reduced?'動き抑制：ON':'動きを抑える';api?.setReduced(reduced)}
 function list(open){document.body.classList.toggle('list-mode',open);$('works').hidden=!open;$('list-toggle').setAttribute('aria-expanded',String(open));$('list-toggle').textContent=open?'回廊を見る':'作品一覧';api?.setVisible(!open);if(open)$('works').scrollIntoView({behavior:'instant',block:'start'});else{scrollTo({top:0,behavior:'instant'});api?.resize()}}
 function select(i){if(data[i]?.url){save();location.assign(data[i].url);return}document.body.classList.add('viewing-exhibit');selection=i;const d=data[i];$('detail').hidden=false;$('detail-title').textContent=d.title;$('detail-description').textContent=d.desc;$('detail-kicker').textContent=d.tag;$('enter').hidden=!d.url;$('not-ready').hidden=!!d.url;if(d.url)$('enter').href=d.url;else $('enter').removeAttribute('href');document.querySelectorAll('[data-door]').forEach(b=>b.classList.toggle('active',+b.dataset.door===i));document.querySelectorAll('.portal-label').forEach((b,j)=>b.classList.toggle('selected',j===i));$('hint').textContent=d.short+'の接続先を準備しています';api?.focus(i)}
 function back(){if(selection<0)return;document.body.classList.remove('viewing-exhibit');selection=-1;$('detail').hidden=true;document.querySelectorAll('.active,.selected').forEach(b=>b.classList.remove('active','selected'));$('hint').textContent='行きたい方向を押し続けて進む · ドラッグで見回す';api?.reset()}
 function fallback(reason){if(failed)return;failed=true;document.body.classList.add('fallback-mode');$('loading').hidden=true;$('fallback').hidden=false;$('works').hidden=false;$('hint').textContent='通常一覧から作品を選べます';window.roomStatus={state:'fallback',reason};api?.dispose()}
 data.forEach((d,i)=>{const b=document.createElement('button');b.className='portal-label';b.dataset.door=String(i);b.setAttribute('aria-label',d.short+(d.url?'を開く':'の準備状況を見る'));const title=document.createElement('strong');title.textContent=d.short;const sub=document.createElement('small');sub.textContent=d.tag+(d.url?' ↗':'');b.append(title,sub);b.onclick=()=>select(i);$('labels').append(b)});
 document.querySelectorAll('.door-nav [data-door]').forEach(b=>b.onclick=()=>select(+b.dataset.door));$('back').onclick=back;$('motion').onclick=()=>{reduced=!reduced;setMotion()};$('list-toggle').onclick=()=>list(!document.body.classList.contains('list-mode'));$('list-close').onclick=()=>list(false);$('fallback-list').onclick=() =>list(true);$('loading-list').onclick=()=>list(true);$('skip-hall').onclick=()=>{back();api?.hall()};$('entrance').onclick=()=>{back();api?.entrance()};$('look-left').onclick=()=>api?.look(-.16);$('look-right').onclick=()=>api?.look(.16);
 addEventListener('keydown',e=>{if(e.key==='Escape')back();if(document.activeElement===$('canvas')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();api?.look(e.key==='ArrowLeft'?-.12:.12)}});
 const media=matchMedia('(prefers-reduced-motion: reduce)');media.addEventListener('change',e=>{reduced=e.matches;setMotion()});setMotion();
 window.roomUI={data,select,back,fallback,get reduced(){return reduced},get selection(){return selection}};
 document.querySelectorAll('#works a').forEach(a=>{a.removeAttribute('target');const i=data.findIndex(d=>d.url===a.href);a.onclick=e=>{if(i>=0){e.preventDefault();select(i)}else save()}});
 const timer=setTimeout(()=>fallback('initialization timeout'),18000);
 import('./room.js?v=gallery-10').then(async m=>{api=await m.createRoom({canvas:$('canvas'),labels:[...document.querySelectorAll('.portal-label')],select,reduced,onError:fallback,onTourChange:tourChange});if(failed){api.dispose();return}clearTimeout(timer);$('loading').hidden=true;window.roomStatus={state:'ready'};window.roomDebug=api.debug;if(restored){api.restore(restored.pose);tourChange(false);if(restored.reduced!==undefined){reduced=restored.reduced;setMotion()}if(restored.list)list(true)}else{api.startTour()}window.roomStatus.readyMs=Math.round(performance.now());api.setVisible(!document.body.classList.contains('list-mode'))}).catch(e=>{clearTimeout(timer);fallback(String(e.message||'asset or renderer initialization failed'))});
})();
