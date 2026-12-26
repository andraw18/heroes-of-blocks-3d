const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)], mb=n=>(n/1048576).toFixed(1).replace('.',',')+' МБ';
const cams=all('[data-p]'),colors=all('[data-m]');
const notes={Rokot:'Проверьте поддержки под клювом, кулаками и длинными перьями хвоста.',Aksi:'Берегите кончики жабр и хвоста при снятии поддержек.',Ten:'Особенно важны опоры для шарфа, рук и ножен.',Klep:'Проверьте лапы, хвост и выступающие края очков.',Vega:'Обратите внимание на антенны и раскрытую кисть.',Cispy:'Отдельно проверьте козырёк, антенны и наушники.',Skoba:'Проверьте опоры под клешнями и между лапами.',Nit:'Снимайте поддержки аккуратно, чтобы сохранить кончики всех восьми лап.',Runa:'Обратите внимание на маховые перья и посох.'};
let chosen,mode='8',ready=false,seq=0;
$('#count').textContent=heroes.length;
const list=$('.list');
for(const h of heroes){
 const a=document.createElement('a');a.href='#'+h.id;a.innerHTML='<img loading="lazy" src="art/'+h.name+'-3d.webp" alt=""><span>'+h.title+'</span>';list.append(a);
}
const toggle=(set,v,k)=>set.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[k]===v)));
const url=(obj,key)=>{let [file,size]=chosen.files[key];obj.href='files/'+file;obj.download=file;obj.querySelector('span').textContent=mb(size)};
function display(){
 toggle(colors,mode,'m');$('#swatches').innerHTML=(mode==='0'?['#dadee5']:chosen.palettes[mode]).map(c=>'<i style="background:'+c+'" title="'+c+'"></i>').join('');
 url($('#primary'),mode);url($('#mono'),'stl');
 if(ready)H.paint(mode)
}
function preset(k){if(ready){H.pose(k);toggle(cams,k,'p')}}
async function select(){
 let n=++seq; const h=chosen=heroes.find(o=>o.id===decodeURI(location.hash.slice(1)))||heroes[0];ready=false;
 $('h1').textContent=h.title;document.title=h.title+' · 3D-коллекция Heroes of Blocks';
 $('#origin').href='https://heroesofblocks.ru/universe?hero='+h.id;
 $('.sizes').innerHTML=h.print_mm.map((x,i)=>'<div><small>'+['Ширина','Глубина','Высота'][i]+'</small><strong>'+String(x).replace('.',',')+' <em>мм</em></strong></div>').join('');
 $('#supports').textContent=notes[h.name]||'Проверьте поддержки под руками, аксессуарами и выступающими элементами.';
 all('.list a').forEach((a,i)=>{a.setAttribute('aria-current',String(heroes[i]===h));if(heroes[i]===h){let dx=a.offsetLeft-list.offsetLeft,dy=a.offsetTop-list.offsetTop;if(list.scrollWidth>list.clientWidth)list.scrollLeft=dx-list.clientWidth/2+a.clientWidth/2;else if(dy<list.scrollTop||dy+a.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=dy-list.clientHeight/2+a.clientHeight/2;}});
 $('canvas').style.visibility='hidden';$('.message').textContent='Загружаем модель…';$('#fallback').hidden=true;
 $('.stage').classList.remove('static');display();toggle(cams,'home','p');
 try{if(!window.H||!await H.load(h.name))throw Error('load');if(n!==seq)return;
 ready=true;display();preset('home');$('canvas').style.visibility='visible';$('.message').textContent='';
 }catch(err){if(n!==seq)return;$('.stage').classList.add('static');$('#fallback').src='art/'+h.name+'.webp';$('#fallback').hidden=false;$('.message').textContent='3D недоступно. Файлы можно скачать.'}
}
document.addEventListener('manualRotate',()=>toggle(cams,'','p'));
window.addEventListener('hashchange',select);cams.forEach(b=>b.onclick=()=>preset(b.dataset.p));colors.forEach(b=>b.onclick=()=>{mode=b.dataset.m;display()});
$('#plus').onclick=()=>ready&&H.zoomBy(1.2);$('#minus').onclick=()=>ready&&H.zoomBy(1/1.2);$('#reset').onclick=()=>preset('home');
$('canvas').onkeydown=e=>{if(!ready)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();H.turn(e.key==='ArrowRight'?.2:-.2);toggle(cams,'','p')}else if(e.key==='+'||e.key==='=')H.zoomBy(1.18);else if(e.key==='-')H.zoomBy(1/1.18);else if(e.key==='Home')preset('home')};
let timer;$('#share').onclick=async()=>{const link=location.href.split('#')[0]+'#'+chosen.id;try{await navigator.clipboard.writeText(link);$('#share span').textContent='Ссылка скопирована';clearTimeout(timer);timer=setTimeout(()=>$('#share span').textContent='Скопировать ссылку',2300)}catch{prompt('Ссылка на фигурку',link)}};
select();
