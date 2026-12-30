const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)], mb=n=>(n/1048576).toFixed(1).replace('.',',')+' МБ';
const cams=all('[data-p]'),colors=all('[data-m]');
const notes={Rokot:'Проверьте поддержки под клювом, кулаками и длинными перьями хвоста.',Aksi:'Берегите кончики жабр и хвоста при снятии поддержек.',Ten:'Особенно важны опоры для шарфа, рук и ножен.',Klep:'Проверьте лапы, хвост и выступающие края очков.',Vega:'Обратите внимание на антенны и раскрытую кисть.',Cispy:'Отдельно проверьте козырёк, антенны и наушники.',Skoba:'Проверьте опоры под клешнями и между лапами.',Nit:'Снимайте поддержки аккуратно, чтобы сохранить кончики всех восьми лап.',Runa:'Обратите внимание на маховые перья и посох.'};
Object.assign(notes,{"Skoba": "Клешни различаются по конструкции. Проверьте опоры под обеими клешнями, глазами и корпусом между лапами.", "Nit": "Нити у полотна утолщены. Снимайте поддержки аккуратно под рамкой, восемью лапами и катушками.", "Batis": "Проверьте шланги, обод шлема, манометр и перекрытия у баллонов.", "Orbit": "Летящая поза адаптирована для опоры на обе ступни. Проверьте раскрытую кисть, пальцы и сопла ранца.", "Titan": "Одна кисть раскрыта, вторая сжата. Проверьте боковые кристаллы и рельефные фигуры на доспехах.", "Kern": "Узор повторяет кривизну панциря. Проверьте нависание панциря сзади и угольник в лапе.", "Runa": "Посох удлинён до стола как дополнительная опора. Проверьте перья, край плаща, посох и поля шляпы.", "Shift": "Проверьте кончики шлема, раскрытую кисть и плавники голеней.", "Shpunt": "Проверьте опоры под когтями, инструментом и полями каски.", "Taran": "Проверьте оба рога, зазор под кулаками и кончики ушей."});
Object.assign(notes,{
 Pufik:'Проверьте поддержки под плавниками, шипами и животом.',
 Zavitok:'Проверьте прилегание хвоста к столу и поддержки под мордочкой, плавником и внутри завитка.',
 Medushka:'Проверьте поддержки под краями купола и между изогнутыми щупальцами.',
 Osmik:'Проверьте места под бровями и в завитках щупалец.',
 Varezhka:'Проверьте опоры под ушами, подбородком и пушистым хвостом.'
});
Object.assign(notes,{
 Reverse:'Проверьте опоры под наплечниками и кистями.',
 Shlak:'Проверьте опоры под кулаками и стволами за плечами.',
 Mika:'Проверьте опоры под перчатками и прядями волос.',
 Gran:'Проверьте опоры под хвостом и посохом.',
 Rif:'Проверьте опоры под челюстью, плавником и хвостом.',
 Echo:'Поддержите концы крыльев и уши.',
 Lumen:'Особенно бережно снимайте поддержки с усиков и фонаря.',
 Klin:'Проверьте опоры под серпами и усиками.',
 Vector:'Поддержите хвост по всей длине.',
 Zip:'Проверьте опоры под поднятой лапой и рюкзаком.',
 Drake:'Поддержите крылья и хвост. Берегите рога при снятии опор.',
 Prisma:'Проверьте ширину стола и поддержки под крайними перьями.',
 Crown:'Проверьте опоры под мечом и складками плаща.',
 Nox:'Проверьте клинок и рога шлема в слайсере.',
 Aster:'Проверьте опоры под гривой, рогом и поднятым копытом.',
 Rivet:'Проверьте антенну и платформу под кистями.',
 Peremot:'Проверьте опоры под наушниками и кистями.',
 Palych:'Трость подогнана под высоту подставки. Берегите очки и ручку кружки.',
 Trek:'Проверьте опоры под хвостом и подбородком.',
 LinYun:'Поддержите волосы, меч и полы одежды.',
 Glushitel:'Проверьте опоры под наплечниками и пальцами.',
 Nol:'Секции соединены центральной опорой. Проверьте зазоры между ними и поддержки под руками.',
 Asterion:'Проверьте опоры под щитом, лезвием и кристаллами.',
 Archont:'Проверьте опоры под обеими руками и выступами брони.'
});
const variants=all('[data-v]');
let chosen,mode='8',ready=false,seq=0,inGame=false;
const gameId=h=>h.id+'-game';
const artwork=h=>'art/'+(h.illustration||(h.art||h.name)+'.webp');
$('#gameCount').textContent=heroes.filter(h=>h.game).length;
$('#game').onclick=()=>{
 if(!inGame)location.hash=gameId(chosen.game?chosen:heroes.find(h=>h.name==='Block'));
};
$('#figures').onclick=()=>{if(inGame)location.hash=chosen.id};
$('#count').textContent=heroes.length;
const list=$('.list');
for(const h of heroes){
 const a=document.createElement('a');a.href='#'+h.id;a.innerHTML='<img loading="lazy" src="art/'+h.name+'-3d.webp'+(h.revision?'?v='+h.revision:'')+'" alt=""><span>'+h.title+'</span>';list.append(a);
}
const toggle=(set,v,k)=>set.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[k]===v)));
const url=(obj,key)=>{let [file,size]=chosen.files[key];obj.href='files/'+file+(chosen.revision?'?v='+chosen.revision:'');obj.download=file;obj.querySelector('span').textContent=mb(size)};
function display(){
 if(inGame){url($('#glb'),'glb');return}
 toggle(colors,mode,'m');$('#swatches').innerHTML=(mode==='0'?['#dadee5']:chosen.palettes[mode]).map(c=>'<i style="background:'+c+'" title="'+c+'"></i>').join('');
 url($('#primary'),mode);url($('#mono'),'stl');
 if(ready)H.paint(mode)
}
function preset(k){if(ready){compare(false);H.pose(k);toggle(cams,k,'p')}}
function compare(active){
 endSplit();
 const img=$('#fallback');$('.stage').classList.toggle('original',active);
 $('#art').setAttribute('aria-pressed',String(active));$('#art').textContent=active?'Вернуться к 3D':'Оригинал';
 img.hidden=!active;if(active)img.src=artwork(chosen);img.alt='Иллюстрация героя '+chosen.title;
}
$('#art').onclick=()=>compare(!$('.stage').classList.contains('original'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ready)compare(false)});
async function select(){
 let n=++seq; ready=false;
 clearTimeout(timer);$('#share span').textContent='Скопировать ссылку';
 const hash=location.hash.slice(1);
 const base=heroes.find(o=>o.id===hash||o.loop?.id===hash||(o.game && gameId(o)===hash))||heroes[0];
 inGame=!!base.game && hash===gameId(base);
 $('#figures').setAttribute('aria-pressed',String(!inGame));
 $('#game').setAttribute('aria-pressed',String(inGame));
 $('#printPanel').hidden=inGame;
 $('#gamePanel').hidden=!inGame;
 const change=$('#switchView');
 change.hidden=!base.game;
 if(base.game){
  change.href='#'+(inGame?base.id:gameId(base));
  change.textContent=inGame?'Для печати · 3MF и STL':'Модель из игры · GLB';
 }
 all('.list a').forEach((a,i)=>{
  const h=heroes[i];
  a.hidden=inGame&&!h.game;
  a.href='#'+(inGame&&h.game?gameId(h):h.id);
 });
 const loop=base.loop?.id===hash;
 const h=chosen=loop?base.loop:base;
 $('#variants').hidden=!base.loop;
 toggle(variants,loop?'loop':'body','v');
 for(const b of variants)b.onclick=()=>{location.hash=b.dataset.v==='loop'?base.loop.id:base.id};
 $('h1').textContent=h.title;document.title=h.title+' · 3D-коллекция Heroes of Blocks';
 $('#origin').href=(inGame||base.base)?'https://heroesofblocks.ru/':'https://heroesofblocks.ru/universe?hero='+base.id;
 $('#origin').textContent=(inGame||base.base)?'Играть ↗':'В игре ↗';
 $('.sizes').innerHTML=h.print_mm.map((x,i)=>'<div><small>'+['Ширина','Глубина','Высота'][i]+'</small><strong>'+String(x).replace('.',',')+' <em>мм</em></strong></div>').join('');
 $('#supports').textContent=(base.base?'Высота указана вместе с подставкой. ':'')+(notes[base.name]||'Проверьте поддержки под руками, аксессуарами и выступающими элементами.')+(loop?' Высота фигурки 50 мм, с петлёй 57,46 мм. Отверстие рассчитано под кольцо или шнур, номинальный просвет 4,68 мм. Проверьте проход в слайсере.':'');
 all('.list a').forEach((a,i)=>{a.setAttribute('aria-current',String(heroes[i]===base));if(heroes[i]===base){let dx=a.offsetLeft-list.offsetLeft,dy=a.offsetTop-list.offsetTop;if(list.scrollWidth>list.clientWidth)list.scrollLeft=dx-list.clientWidth/2+a.clientWidth/2;else if(dy<list.scrollTop||dy+a.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=dy-list.clientHeight/2+a.clientHeight/2;}});
 $('canvas').style.visibility='hidden';$('.message').textContent='Загружаем модель…';$('#fallback').hidden=true;
 $('.stage').classList.remove('static');compare(false);display();toggle(cams,'home','p');
 try{if(!window.H||!await H.load(h.name,inGame))throw Error('load');if(n!==seq)return;
 ready=true;display();preset('home');$('canvas').style.visibility='visible';$('.message').textContent='';
 }catch(err){if(n!==seq)return;$('.stage').classList.add('static');compare(false);$('#fallback').src=artwork(base);$('#fallback').hidden=false;$('.message').textContent='3D недоступно. Файлы можно скачать.'}
}
document.addEventListener('manualRotate',()=>toggle(cams,'','p'));
window.addEventListener('hashchange',select);cams.forEach(b=>b.onclick=()=>preset(b.dataset.p));colors.forEach(b=>b.onclick=()=>{mode=b.dataset.m;if(ready)compare(false);display()});
$('#plus').onclick=()=>ready&&H.zoomBy(1.2);$('#minus').onclick=()=>ready&&H.zoomBy(1/1.2);$('#reset').onclick=()=>preset('home');
$('canvas').onkeydown=e=>{if(!ready)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();H.turn(e.key==='ArrowRight'?.2:-.2);toggle(cams,'','p')}else if(e.key==='+'||e.key==='=')H.zoomBy(1.18);else if(e.key==='-')H.zoomBy(1/1.18);else if(e.key==='Home')preset('home')};
let timer;$('#share').onclick=async()=>{const link=location.href.split('#')[0]+'#'+(inGame?gameId(chosen):chosen.id);try{await navigator.clipboard.writeText(link);$('#share span').textContent='Ссылка скопирована';clearTimeout(timer);timer=setTimeout(()=>$('#share span').textContent='Скопировать ссылку',2300)}catch{prompt('Ссылка на фигурку',link)}};
const bounds={"Rokot": [194, 5, 701, 532, 959, 540], "Vega": [266, 12, 645, 505, 959, 540], "Block": [225, 8, 724, 531, 959, 540], "Klep": [134, 8, 818, 529, 959, 540], "Bastion": [115, 14, 840, 523, 959, 540], "Ten": [29, 10, 901, 530, 959, 540], "Cispy": [216, 10, 742, 527, 959, 540], "Aksi": [185, 61, 772, 478, 959, 540], "Skoba": [32, 20, 933, 510, 959, 540], "Nit": [145, 8, 821, 515, 959, 540], "Batis": [273, 6, 684, 533, 959, 540], "Orbit": [207, 10, 763, 530, 960, 540], "Titan": [104, 5, 840, 534, 960, 540], "Kern": [233, 11, 779, 523, 959, 540], "Runa": [69, 3, 862, 539, 959, 540], "Shift": [290, 6, 666, 532, 959, 540], "Shpunt": [188, 12, 784, 524, 959, 540], "Taran": [220, 5, 694, 532, 959, 540]};
Object.assign(bounds,{"Pufik": [282, 90, 704, 439, 959, 540], "Zavitok": [387, 36, 669, 502, 959, 540], "Medushka": [261, 59, 695, 506, 959, 540], "Osmik": [210, 40, 726, 487, 959, 540], "Varezhka": [265, 41, 693, 496, 959, 540]});
function fitArtwork(){
 if(!chosen)return;
 const [l,t,r,b,w,h]=chosen.bounds||bounds[chosen.art||chosen.name],img=$('#fallback'),sw=img.parentElement.clientWidth,sh=img.parentElement.clientHeight;
 let k=Math.min(sw*.89/(r-l),sh*.74/(b-t));
 img.style.width=k*w+'px';img.style.height=k*h+'px';img.style.left=(sw-k*(l+r))/2+'px';img.style.top=(sh*.95-k*(t+b))/2+'px';
}
new ResizeObserver(fitArtwork).observe($('.field'));
new MutationObserver(fitArtwork).observe($('#fallback'),{attributeFilter:['src','hidden']});
const overlay=$('#overlay'),wipe=$('#overlay input'),splitBtn=$('#split');
function endSplit(){
 overlay.hidden=true;
 splitBtn.setAttribute('aria-pressed','false');
 splitBtn.textContent='Сравнить';
 $('.stage').classList.remove('split');
}
function placeSplit(){
 if(overlay.hidden||!chosen)return;
 const [l,top,r,b,w,h]=chosen.bounds||bounds[chosen.art||chosen.name],img=$('#overlay img'),canvas=$('canvas');
 const t=chosen.art?top-(b-top)*.1492:top;
 const vw=canvas.clientWidth,vh=canvas.clientHeight;
 const k=Math.min(vw/(r-l),vh/(b-t))/1.17;
 Object.assign(img.style,{width:k*w+'px',height:k*h+'px',left:(canvas.offsetLeft+(vw-k*(l+r))/2)+'px',top:(canvas.offsetTop+(vh-k*(t+b))/2)+'px'});
}
function cutAt(value){
 wipe.value=value;
 overlay.style.setProperty('--pos',wipe.value+'%');
 wipe.setAttribute('aria-valuetext',Math.round(wipe.value)+' % оригинала');
}
splitBtn.onclick=()=>{
 if(!ready||!overlay.hidden){endSplit();return}
 preset('home');
 const img=$('#overlay img');
 img.src=artwork(chosen);img.alt='Оригинал · '+chosen.title;
 overlay.hidden=false;splitBtn.setAttribute('aria-pressed','true');splitBtn.textContent='Вернуться к 3D';
 $('.stage').classList.add('split');
 cutAt(50);placeSplit();wipe.focus({preventScroll:true});
};
wipe.oninput=()=>cutAt(wipe.value);
new ResizeObserver(placeSplit).observe($('canvas'));
select();
