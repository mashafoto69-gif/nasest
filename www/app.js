(function(){
'use strict';
var KEY='nasest-v1', PKEY='nasest-v1-photos', VERSION='1.0.0';
var Native=window.NasestNative||null;

/* ---------- reference data ---------- */
var CATS={
  sport:{n:'Спорт',breed:'Бройлер-атлет',body:'#F0D79F',wing:'#E2BE77'},
  study:{n:'Учёба и чтение',breed:'Курица в очках',body:'#CFE0C4',wing:'#B3CCA5'},
  sleep:{n:'Сон',breed:'Лавандовая сонная клуша',body:'#D4C8EA',wing:'#B9A9DA'},
  quit:{n:'Отказ от вредного',breed:'Курица-феникс',body:'#F3BE97',wing:'#E79C74'},
  home:{n:'Быт и здоровье',breed:'Домовая несушка',body:'#F6E6C9',wing:'#E6CFA6'}
};
var PRESETS=[
  {t:'Пить воду',c:'home',tip:'Поставь стакан воды рядом с зубной щёткой. Выпиваешь его сразу после чистки зубов.'},
  {t:'Закрывать крышку унитаза',c:'home',tip:'Привяжи к смыву: нажал кнопку, закрыл крышку. Одно движение тянет за собой другое.'},
  {t:'Бросить курить',c:'quit',tip:'Заранее реши, чем заменишь первую сигарету дня: стакан воды или пять глубоких вдохов. Срыв не обнуляет путь, просто согрей яйцо завтра.'},
  {t:'Зарядка 10 минут',c:'sport',tip:'Расстели коврик с вечера на видном месте. Начни с двух минут, остальное приложится.'},
  {t:'Читать 10 страниц',c:'study',tip:'Клади книгу на подушку. Сначала страницы, потом телефон.'},
  {t:'Ложиться до 23:00',c:'sleep',tip:'Поставь будильник на отбой за час до сна. В это время гасим экраны и приглушаем свет.'}
];
var DAYS=[
 '1 день. Всё только начинается: крошечная клетка уже знает, что делать. А ты знаешь, зачем тебе эта привычка?',
 '2 день. Появляются первые сосуды. Снаружи ничего не видно, но работа идёт.',
 '3 день. Формируется голова. Твоя привычка тоже понемногу обретает форму.',
 '4 день. Растут зачатки крылышек. Маленькие шаги дают большой рост.',
 '5 день. У цыплёнка появилось сердце ❤️ А у тебя закрепилась привычка?',
 '6 день. Сердечко бьётся увереннее. Слышишь этот ритм? Он твой.',
 '7 день. Первая неделя позади. Цыплёнок уже похож на птичку, а ты на человека с привычкой.',
 '8 день. Появляются зачатки перьев. Красивое растёт не сразу.',
 '9 день. Формируется клюв. Скоро цыплёнок сможет сказать тебе спасибо.',
 '10 день. Клюв и коготки на месте. Ты уже в середине пути.',
 '11 день. Тельце покрывается пушком. Привычка становится мягче и теплее.',
 '12 день. Цыплёнок учится двигаться внутри скорлупы. Пропуск не страшен, главное вернуться.',
 '13 день. На лапках появляются чешуйки. Деталей всё больше, как и опыта у тебя.',
 '14 день. Две недели! Цыплёнок меняет позу и готовится к выходу.',
 '15 день. Пух стал густым. Хорошо, что ты греешь это яйцо.',
 '16 день. Перья почти закрыли тело. Осталось совсем немного.',
 '17 день. Цыплёнку становится тесно. Значит, он растёт.',
 '18 день. Он поворачивается к тупому концу яйца. Скоро-скоро.',
 '19 день. Остатки желтка втягиваются внутрь. Идёт подготовка к выходу.',
 '20 день. Цыплёнок начинает постукивать клювом. Завтра встреча.',
 '21 день. Скорлупа трещит. Привычка вылупилась!'
];
var LBL={WARM:'Согрето сегодня',WAIT:'Ждёт тепла',COOLING:'Остывает',LAMP:'Под лампой',TAKEN:'Изъято'};
var RAR=['Обычная','Редкая','Эпическая','Легендарная'];
var BUYBACK=40, BREED_COST=25, HOLD_MS=3000, DAY_SHIFT=4;
var LISTS={
  home:{name:'Выход из дома',items:['Утюг выключен','Входная дверь закрыта','Вода перекрыта','Плита выключена','Ключи и кошелёк взяты']},
  trip:{name:'В отпуск',items:['Окна закрыты','Холодильник проверен','Цветы политы','Документы и билеты','Зарядки взяты']},
  shift:{name:'Закрытие смены',items:['Касса закрыта','Свет выключен','Оборудование выключено','Дверь заперта']},
  bed:{name:'Перед сном',items:['Дверь закрыта','Плита выключена','Будильник поставлен','Телефон на зарядке']}
};

/* ---------- state ---------- */
var uidn=0; function uid(){uidn++; return 'x'+Date.now().toString(36)+uidn;}
function base(sh){var n=new Date(); return Math.floor((n.getTime()-sh*36e5-n.getTimezoneOffset()*60000)/864e5);}
var S=null, photos={}, view='home', cur=null, al='home', sel=[], reveal=null, confirmReset=false, confirmRelease=false, onb=0, zoom=null;
/* the day (eggs and checklists alike) rolls over at 04:00, so night owls do not lose a day */
function today(){return base(DAY_SHIFT);}
function cday(){return today();}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

function mkChicken(cats,r,ids){
  var a=CATS[cats[0]], b=CATS[cats[cats.length-1]];
  return {id:uid(),cats:cats,r:r,body:a.body,wing:b.wing,
    name:cats.length>1?'Метис: '+CATS[cats[0]].breed.split(' ')[0]+' × '+CATS[cats[1]].breed.split(' ')[0]:a.breed};
}
function fresh(){
  var L={};
  Object.keys(LISTS).forEach(function(k){
    L[k]={name:LISTS[k].name,items:LISTS[k].items.map(function(x){return {id:uid(),text:x,done:false,time:null,custom:false};})};
  });
  return {v:1,grains:0,checkDay:today(),rewardDay:null,lists:L,eggs:[],chickens:[],onboarded:false,remind:{on:false,time:'20:00'}};
}
function valid(o){return !!(o&&o.v===1&&Array.isArray(o.eggs)&&Array.isArray(o.chickens)&&o.lists&&o.lists.home&&typeof o.grains==='number');}
function load(){try{var r=localStorage.getItem(KEY); var o=r?JSON.parse(r):null; return valid(o)?o:null;}catch(e){return null;}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){toast('Не получилось сохранить: на телефоне нет места');}}
function loadPhotos(){try{var o=JSON.parse(localStorage.getItem(PKEY)); return o&&o.day===today()?o.items:{};}catch(e){return {};}}
function savePhotos(){try{localStorage.setItem(PKEY,JSON.stringify({day:today(),items:photos})); return true;}catch(e){return false;}}
S=load()||fresh(); photos=loadPhotos();

function status(e){
  if(e.custody) return 'TAKEN';
  var t=today(); if(e.lastWarm===t) return 'WARM';
  var m=t-e.lastWarm-1; if(m<=0) return 'WAIT';
  return 'COOLING';
}
function dayShown(e){return Math.min(21, status(e)==='WARM'?e.days:e.days+1);}
function trayCap(){var n=S.chickens.length; return n>=10?10:n>=6?8:n>=3?6:4;}
function sync(){
  var t=today(), cd=cday(), lim=2;
  S.eggs.forEach(function(e){ if(!e.custody && t-e.lastWarm-1>=lim) e.custody=true; });
  if(S.checkDay!==cd){
    Object.keys(S.lists).forEach(function(k){S.lists[k].items.forEach(function(i){i.done=false;i.time=null;});});
    photos={}; savePhotos(); S.checkDay=cd;
  }
  save();
}
var tt=0;
function toast(m){var el=document.getElementById('toast'); el.textContent=m; el.classList.add('show'); clearTimeout(tt); tt=setTimeout(function(){el.classList.remove('show');},2600);}
function buzz(p){try{if(navigator.vibrate) navigator.vibrate(p);}catch(e){}}

/* ---------- icons ---------- */
var ic={
 house:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16 16 5l12 11"/><path d="M7 14v13h18V14"/><path d="M13 27v-8h6v8"/></svg>',
 iron:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18c0-6-4-10-9-10H8c-3 0-5 2-5 5z"/><path d="M8 13h8"/></svg>',
 grain:'<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="5" ry="9" fill="#E3B95A" stroke="#4B3A2C" stroke-width="1.6" transform="rotate(25 12 12)"/><path d="M9 7l6 10" stroke="#4B3A2C" stroke-width="1.2"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 4v16M4 12h16"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="#2E3B2B" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
 cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
};
function lampSVG(on){
  return '<svg class="lamp'+(on?' on':'')+'" viewBox="0 0 100 90" aria-label="'+(on?'Тепловая лампа включена':'Тепловая лампа выключена')+'">'+
   (on?'<ellipse class="bulb" cx="50" cy="70" rx="40" ry="18" fill="var(--yolk)" opacity=".5"/>':'')+
   '<path d="M50 4v12" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>'+
   '<path d="M20 52C20 30 34 18 50 18s30 12 30 34z" fill="'+(on?'var(--yolk)':'var(--pit)')+'" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>'+
   '<ellipse cx="50" cy="54" rx="22" ry="7" fill="'+(on?'#FFF3C4':'var(--line)')+'" stroke="var(--ink)" stroke-width="2.5"/>'+
   (on?'<path d="M34 66l-4 10M50 68v12M66 66l4 10" stroke="var(--yolk)" stroke-width="3" stroke-linecap="round"/>':'')+'</svg>';
}

/* ---------- drawings ---------- */
var EGG='M100 10C150 10 185 90 185 150C185 210 148 250 100 250C52 250 15 210 15 150C15 90 50 10 100 10Z';
function embryo(d){
  var s='', t=Math.min(d,21), cx=100;
  if(t<=17){
    var yr=Math.max(14,36-t*1.1);
    s+='<circle cx="'+cx+'" cy="178" r="'+yr+'" fill="#F5D27A" opacity=".85"/>';
  }
  if(t>=2&&t<=12){
    var n=Math.min(8,t+1);
    for(var i=0;i<n;i++){var a=(i/n)*Math.PI*2; s+='<path d="M100 170 L'+(100+Math.cos(a)*(26+t*2.4))+' '+(170+Math.sin(a)*(24+t*2))+'" stroke="#D6736B" stroke-width="1.4" opacity=".55" fill="none"/>';}
  }
  if(t<=2){ s+='<circle cx="'+cx+'" cy="168" r="'+(3+t*2)+'" fill="#D6736B"/>'; return s; }
  var rx=Math.min(34,6+t*2.1), ry=Math.min(46,8+t*2.6), fur=t>=11?'#F6D56B':'#EBA79C';
  var by=170;
  if(t>=4){var wr=Math.min(16,3+t*.8), wh=Math.min(26,6+t*1.3);
    s+='<ellipse cx="'+(cx-rx*.85)+'" cy="'+(by+2)+'" rx="'+wr+'" ry="'+wh+'" fill="'+fur+'" stroke="#B9645C" stroke-width="1.2" transform="rotate(12 '+(cx-rx*.85)+' '+by+')"/>';
    s+='<ellipse cx="'+(cx+rx*.85)+'" cy="'+(by+2)+'" rx="'+wr+'" ry="'+wh+'" fill="'+fur+'" stroke="#B9645C" stroke-width="1.2" transform="rotate(-12 '+(cx+rx*.85)+' '+by+')"/>';}
  s+='<ellipse cx="'+cx+'" cy="'+by+'" rx="'+rx+'" ry="'+ry*.8+'" fill="'+fur+'" stroke="#B9645C" stroke-width="1.4"/>';
  var hr=Math.min(21,5+t*.9), hy=by-ry*.8+2;
  s+='<circle cx="'+cx+'" cy="'+hy+'" r="'+hr+'" fill="'+fur+'" stroke="#B9645C" stroke-width="1.4"/>';
  if(t>=6) s+='<circle cx="'+(cx+hr*.35)+'" cy="'+(hy-1)+'" r="'+Math.max(2,hr*.14)+'" fill="#3B2A22"/>';
  if(t>=9) s+='<path d="M'+(cx+hr*.85)+' '+(hy+1)+' l'+(hr*.55)+' '+(hr*.2)+' l-'+(hr*.55)+' '+(hr*.28)+'z" fill="#F0A640" stroke="#B9645C" stroke-width="1"/>';
  if(t>=11) for(var k=0;k<5;k++) s+='<path d="M'+(cx-rx*.6+k*rx*.3)+' '+(by-8+(k%2)*8)+' q4 6 0 12" stroke="#E0B040" stroke-width="1.5" fill="none" opacity=".8"/>';
  if(t>=5) s+='<g transform="translate('+(cx-rx*.25)+' '+(by+4)+') scale(1.25)"><path class="heart" d="M0 4C-9-4-6-12 0-6C6-12 9-4 0 4Z" fill="#D8584E"/></g>';
  return s;
}
function eggSVG(e,st,big){
  var d=dayShown(e), id='g'+e.id, fr=st==='COOLING', lamp=false;
  var o='<svg viewBox="-24 0 248 262" role="img" aria-label="Яйцо, день '+d+'">'+
   '<defs><radialGradient id="'+id+'" cx="50%" cy="58%" r="62%"><stop offset="0" style="stop-color:var(--yolk)" stop-opacity=".95"/><stop offset=".55" style="stop-color:#F8E6AE"/><stop offset="1" style="stop-color:var(--sky)"/></radialGradient>'+
   '<pattern id="f'+id+'" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v12" stroke="#fff" stroke-width="1.6" opacity=".7"/></pattern></defs>'+
   '<path d="'+EGG+'" fill="url(#'+id+')" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/>';
  if(st==='TAKEN') return o+'</svg>';
  o+=embryo(d);
  if(lamp) o+='<path d="'+EGG+'" fill="none" stroke="var(--yolk)" stroke-width="9" opacity=".55"/>';
  if(fr) o+='<path d="'+EGG+'" fill="url(#f'+id+')" stroke="#fff" stroke-width="5" opacity=".9"/><path d="M60 40l10 14M140 34l-8 16M170 120l-14 6M30 130l14 4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
  o+='<path d="M52 60C62 38 80 26 96 22" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/>';
  if(big) o+='<polyline class="ecg" points="-22,150 -12,150 -8,138 -2,166 4,146 8,150 14,150" fill="none" stroke="var(--danger)" stroke-width="2.4" stroke-linejoin="round"/><polyline class="ecg" points="222,150 212,150 208,138 202,166 196,146 192,150 186,150" fill="none" stroke="var(--danger)" stroke-width="2.4" stroke-linejoin="round"/>';
  return o+'</svg>';
}
function chickenSVG(c){
  var acc=c.cats, s='<svg viewBox="0 0 120 120" role="img" aria-label="'+esc(c.name)+'">';
  if(acc.indexOf('quit')>=0) s+='<path d="M30 62C14 56 10 38 16 24c4 10 12 14 18 16-4-8-2-16 4-22 0 14 10 22 14 28z" fill="#EF9A56" stroke="#B5522F" stroke-width="2"/><path d="M26 56c-6-6-4-14 0-20 2 8 8 10 10 14z" fill="#F6D064"/>';
  else s+='<path d="M32 66C16 62 10 50 12 38c8 4 14 8 20 12z" fill="'+c.wing+'" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/>';
  s+='<path d="M52 98v14M68 98v14M46 113h12M62 113h12" stroke="#D99A3B" stroke-width="3.2" stroke-linecap="round"/>';
  s+='<ellipse cx="58" cy="74" rx="34" ry="28" fill="'+c.body+'" stroke="var(--ink)" stroke-width="2.6"/>';
  s+='<path d="M36 76c4 14 22 16 32 6-2-10-10-16-20-14z" fill="'+c.wing+'" stroke="var(--ink)" stroke-width="2"/>';
  if(c.r>=2) s+='<g fill="#fff" opacity=".6"><circle cx="70" cy="86" r="3"/><circle cx="44" cy="62" r="2.6"/><circle cx="78" cy="68" r="2"/><circle cx="52" cy="88" r="2"/></g>';
  s+='<circle cx="84" cy="44" r="17" fill="'+c.body+'" stroke="var(--ink)" stroke-width="2.6"/>';
  s+='<path d="M74 29c0-8 8-9 8-2 0-8 10-8 9 0 3-5 9-2 7 4" fill="#E36B63" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>';
  s+='<path d="M99 44l10 4-10 5z" fill="#F0A640" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/><ellipse cx="96" cy="58" rx="3.4" ry="5" fill="#E36B63"/>';
  s+='<circle cx="89" cy="42" r="2.6" fill="#2B1F18"/>';
  if(acc.indexOf('sport')>=0) s+='<path d="M68 38c10-6 28-6 32 2l-1 5c-10-5-22-5-31-2z" fill="#D9675C" stroke="var(--ink)" stroke-width="1.8"/>';
  if(acc.indexOf('study')>=0) s+='<circle cx="90" cy="42" r="8" fill="none" stroke="var(--ink)" stroke-width="2.2"/><path d="M82 42l-12-3" stroke="var(--ink)" stroke-width="2"/>';
  if(acc.indexOf('sleep')>=0) s+='<path d="M68 32c4-14 22-20 36-10-10 0-18 4-24 14z" fill="#8E7CC3" stroke="var(--ink)" stroke-width="2"/><circle cx="105" cy="22" r="4.5" fill="#fff" stroke="var(--ink)" stroke-width="1.6"/><text x="100" y="14" font-size="13" font-family="Neucha,cursive" fill="var(--ink)">z</text>';
  if(acc.indexOf('home')>=0) s+='<path d="M60 70c-6-9-16-3-10 6l10 9 10-9c6-9-4-15-10-6z" fill="#E8A99D" stroke="var(--ink)" stroke-width="1.6" transform="translate(0 4) scale(.9) translate(6 6)"/>';
  if(c.r>=3) s+='<g fill="#F1C65B" stroke="var(--ink)" stroke-width="1"><path d="M14 90l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M104 84l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>';
  return s+'</svg>';
}

/* ---------- views ---------- */
function topbar(){
  return '<div class="top"><button class="bubble" data-a="go" data-v="coop" aria-label="Курятник, выведено '+S.chickens.length+'">'+ic.house+'<span class="n">'+S.chickens.length+'</span></button>'+
   '<div class="right"><button class="quick" data-a="go" data-v="check">'+ic.iron+'<span>Утюг / Дверь</span></button><span class="grain" aria-label="Зёрна: '+S.grains+'">'+ic.grain+'<span>'+S.grains+'</span></span></div></div>';
}
function dateLabel(){
  return new Date(today()*864e5).toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
}
function vHome(){
  var cap=trayCap(), cols=cap<=4?2:cap<=6?3:cap<=8?4:5, cells='';
  var warmed=S.eggs.filter(function(e){return status(e)==='WARM';}).length;
  S.eggs.forEach(function(e){
    var st=status(e);
    if(st==='TAKEN'){
      cells+='<button class="cell taken" data-a="custody" data-id="'+e.id+'" aria-label="Яйцо «'+esc(e.name)+'» изъято"><span class="stamp">Изъято службой Куриной опеки за халатное высиживание</span></button>';
    } else {
      cells+='<button class="cell'+(st==='WARM'?' warm':'')+'" data-a="egg" data-id="'+e.id+'" aria-label="'+esc(e.name)+', день '+dayShown(e)+', '+LBL[st]+'"><span class="eggsvg">'+eggSVG(e,st,false)+'</span><span class="dn">'+dayShown(e)+'/21</span><span class="st">'+LBL[st]+'</span></button>';
    }
  });
  for(var i=S.eggs.length;i<cap;i++) cells+='<button class="cell empty" data-a="go" data-v="add" aria-label="Добавить привычку">'+ic.plus+'</button>';
  var next=cap===4?[6,3]:cap===6?[8,6]:cap===8?[10,10]:null;
  var lock=!S.eggs.length?'Лоток пуст. Нажми на плюс и положи первое яйцо.':next?'Лоток на '+next[0]+' яиц откроется, когда в курятнике будет кур: '+next[1]+'.':'';
  return '<div class="pad">'+topbar()+
   '<div class="scene">'+lampSVG(warmed>0)+'<div class="daybox"><div class="hand">'+esc(dateLabel())+'</div><small>Согрето сегодня: '+warmed+' из '+S.eggs.length+'</small><small>'+(warmed>0?'Лампа горит: сегодня тепло':'Согрей яйцо, и лампа загорится')+'</small></div></div>'+
   '<div class="tray" style="grid-template-columns:repeat(' + cols + ',1fr)">'+cells+'</div>'+
   '<p class="hint">'+lock+'</p></div>';
}
function vEgg(){
  var e=S.eggs.find(function(x){return x.id===cur;}); if(!e){view='home'; return vHome();}
  var st=status(e), d=dayShown(e), w=st==='WARM';
  return '<div class="pad"><div class="sub"><button class="back" data-a="go" data-v="home">'+ic.back+'<span>Инкубатор</span></button><span class="chip '+st+'">'+LBL[st]+'</span></div>'+
   '<h1 class="hand">'+esc(e.name)+'</h1>'+
   '<div class="candle"><div class="glow"></div><div class="stage" id="stage">'+eggSVG(e,st,true)+'</div></div>'+
   '<p class="copy center">'+esc(DAYS[d-1])+'</p>'+
   '<div class="holdwrap"><button id="hold" class="hold" '+(w?'disabled':'')+' aria-label="Согреть яйцо: удерживай 3 секунды">'+
   '<svg viewBox="0 0 150 150"><circle class="ring-bg" cx="75" cy="75" r="68"/><circle id="ringArc" class="ring" cx="75" cy="75" r="68" stroke-dasharray="427.3" stroke-dashoffset="'+(w?0:427.3)+'"/></svg>'+
   '<span id="holdLbl">'+(w?'Согрето':'Согреть яйцо')+'</span></button>'+
   '<p class="hint center" id="holdHint">'+(w?'Возвращайся завтра, яйцу нужно тепло раз в сутки. Новый день начинается в 04:00.':'Держи палец на кнопке 3 секунды.')+'</p></div>'+
   '<div class="card tip"><h3>Как встроить в рутину</h3><div>'+esc(e.tip||'Привяжи привычку к тому, что уже делаешь каждый день.')+'</div></div>'+
   '<div class="card"><div class="row" style="justify-content:space-between"><span class="note">Дней согрето: '+e.days+' из 21 · +3 зерна за каждый прогрев</span>'+
   '<button class="mini'+(confirmRelease?' warn':'')+'" data-a="release" data-id="'+e.id+'">'+(confirmRelease?'Точно отпустить?':'Отпустить яйцо')+'</button></div></div></div>';
}
function vCustody(){
  var e=S.eggs.find(function(x){return x.id===cur;}); if(!e){view='home'; return vHome();}
  return '<div class="pad"><div class="sub"><button class="back" data-a="go" data-v="home">'+ic.back+'<span>Инкубатор</span></button><span class="chip TAKEN">Изъято</span></div>'+
   '<div class="card" style="transform:rotate(-1.2deg);margin-top:18px"><div class="stamp" style="display:inline-block;font-size:18px">Повестка</div>'+
   '<h1 class="hand" style="margin-top:10px">Яйцо «'+esc(e.name)+'» изъято службой Куриной опеки</h1>'+
   '<p>Причина: халатное высиживание. Яйцо цело и хранится на складе вместе с '+e.days+' накопленными днями. Всё поправимо.</p></div>'+
   '<div class="stack" style="margin-top:16px">'+
   '<button class="btn wide" data-a="buyback" data-id="'+e.id+'" '+(S.grains<BUYBACK?'disabled':'')+'>Взятка опеке: '+BUYBACK+' зёрен</button>'+
   (S.grains<BUYBACK?'<p class="note center">Не хватает '+(BUYBACK-S.grains)+' зёрен. Их дают привычки и чек-лист тревожника.</p>':'')+
   '<button class="btn alt wide" data-a="release" data-id="'+e.id+'">'+(confirmRelease?'Точно отказаться от яйца?':'Отказаться от яйца')+'</button></div></div>';
}
function vAdd(){
  var cap=trayCap(), full=S.eggs.length>=cap;
  var names=S.eggs.map(function(e){return e.name;});
  var pr=PRESETS.map(function(p,i){return '<button class="preset" data-a="addp" data-i="'+i+'" '+(full||names.indexOf(p.t)>=0?'disabled':'')+'><b>'+esc(p.t)+'</b><small>'+CATS[p.c].n+' · вылупится '+CATS[p.c].breed+'</small></button>';}).join('');
  var opts=Object.keys(CATS).map(function(k){return '<option value="'+k+'">'+CATS[k].n+'</option>';}).join('');
  return '<div class="pad"><div class="sub"><button class="back" data-a="go" data-v="home">'+ic.back+'<span>Инкубатор</span></button></div>'+
   '<h1 class="hand">Новое яйцо</h1><p class="note">'+(full?'Лоток полон. Дождись, пока что-нибудь вылупится.':'Одно яйцо за раз проще, чем пять сразу. Выбери привычку:')+'</p>'+
   '<div class="presets" style="margin-top:10px">'+pr+'</div>'+
   '<div class="card"><h3>Своя привычка</h3><div class="stack"><input type="text" id="cname" maxlength="40" placeholder="Например, пить витамины" '+(full?'disabled':'')+'><select id="ccat" '+(full?'disabled':'')+'>'+opts+'</select>'+
   '<button class="btn" data-a="addc" '+(full?'disabled':'')+'>Положить в лоток</button></div></div></div>';
}
function vCheck(){
  var L=S.lists[al], n=L.items.length, d=L.items.filter(function(i){return i.done;}).length;
  var tabs=Object.keys(S.lists).map(function(k){var l=S.lists[k]; return '<button class="lst'+(k===al?' on':'')+'" data-a="list" data-k="'+k+'">'+esc(l.name)+'</button>';}).join('');
  var items=L.items.map(function(i){
    var ph=photos[i.id];
    return '<div class="item'+(i.done?' done':'')+'"><button class="box" data-a="tick" data-id="'+i.id+'" aria-label="'+esc(i.text)+(i.done?', отмечено':'')+'">'+ic.check+'</button>'+
     '<div><div class="t">'+esc(i.text)+'</div><div class="ts">'+(i.done?'Проверено сегодня в '+i.time:'Ещё не проверено')+'</div></div>'+
     '<div class="row" style="gap:6px;flex-wrap:nowrap">'+(ph?'<button class="thumbbtn" data-a="zoom" data-id="'+i.id+'" aria-label="Открыть фото: '+esc(i.text)+'"><img class="thumb" alt="" src="'+ph+'"></button>':'')+
     '<button class="cam" data-a="photo" data-id="'+i.id+'" aria-label="Сфотографировать: '+esc(i.text)+'">'+ic.cam+'</button>'+
     (i.custom?'<button class="mini" data-a="delitem" data-id="'+i.id+'" aria-label="Удалить пункт">×</button>':'')+'</div></div>';
  }).join('');
  var rewarded=S.rewardDay===cday();
  return '<div class="pad"><div class="sub"><button class="back" data-a="go" data-v="home">'+ic.back+'<span>Инкубатор</span></button><span class="grain">'+ic.grain+'<span>'+S.grains+'</span></span></div>'+
   '<h1 class="hand">Чек-лист тревожника</h1><p class="note">Время отметки фиксируется до минуты, чтобы не путать сегодня со вчера. Всё сбрасывается в 04:00.</p>'+
   '<div class="lists">'+tabs+'</div>'+
   '<div class="card" style="margin-top:0"><div class="row" style="justify-content:space-between;margin-bottom:8px"><b>Выполнено '+d+' из '+n+'</b><span class="note">'+(rewarded?'+10 зёрен получено сегодня':'+10 зёрен за полный список')+'</span></div><div class="progress"><i style="width:'+(n?d/n*100:0)+'%"></i></div>'+items+
   '<div class="form"><input type="text" id="newitem" maxlength="40" placeholder="Свой пункт, например, фен выключен"><button class="btn" data-a="additem">Добавить</button></div></div>'+
   '<p class="note">Фото лежат только на этом телефоне и удаляются в 04:00.</p></div>';
}
function vCoop(){
  var hens=S.chickens.map(function(c){return '<button class="hen'+(sel.indexOf(c.id)>=0?' sel':'')+'" data-a="hen" data-id="'+c.id+'" aria-pressed="'+(sel.indexOf(c.id)>=0)+'">'+chickenSVG(c)+'<b>'+esc(c.name)+'</b><span class="rar r'+c.r+'">'+RAR[c.r]+'</span></button>';}).join('');
  return '<div class="pad"><div class="sub"><button class="back" data-a="go" data-v="home">'+ic.back+'<span>Инкубатор</span></button><span class="grain">'+ic.grain+'<span>'+S.grains+'</span></span></div>'+
   '<h1 class="hand">Курятник</h1><p class="note">Куры сыты сами: корм и вода приходят от твоих привычек и чек-листа. Ничего кликать не нужно.</p>'+
   (S.chickens.length?'<div class="coop">'+hens+'</div>':'<div class="card center"><p style="margin:0">Пока пусто. Первая курица вылупится через 21 согретый день.</p></div>')+
   '<div class="card"><h3>Лаборатория селекции</h3><p class="note" style="margin:0 0 10px">Выбери двух кур, и получится метис с шансом на редкую породу. </p>'+
   '<button class="btn wide" data-a="breed" '+(sel.length<2||S.grains<BREED_COST?'disabled':'')+'>Скрестить: '+BREED_COST+' зёрен ('+sel.length+'/2)</button></div></div>';
}
function vReveal(){
  var c=reveal.c;
  return '<div class="pad reveal"><div class="stamp" style="font-size:16px">'+esc(reveal.kicker)+'</div><svg class="big crack" viewBox="0 0 120 120"></svg>'+
   '<h1 class="hand">'+esc(c.name)+'</h1><span class="rar r'+c.r+'">'+RAR[c.r]+'</span><p class="note">'+esc(reveal.text)+'</p>'+
   '<button class="btn" data-a="closeReveal">В курятник</button></div>';
}
function vTips(){
  var c=PRESETS.map(function(p){return '<div class="card tip"><h3>'+esc(p.t)+'</h3><div>'+esc(p.tip)+'</div></div>';}).join('');
  return '<div class="pad"><div class="sub"><button class="back" data-a="go" data-v="home">'+ic.back+'<span>Инкубатор</span></button></div>'+
   '<h1 class="hand">Советы и справка</h1>'+
   '<div class="card"><h3>Как это работает</h3><p style="margin:0">Каждая привычка это яйцо. Раз в сутки согрей его, удерживая кнопку 3 секунды. Через 21 день вылупится курица. Если пропустить день, яйцо остынет. Если пропустить два, его заберёт Куриная опека, но выкупить его можно.</p></div>'+c+
   '<div class="card"><h3>Вибрация</h3><p class="note" style="margin:0">Сердцебиение работает, если на телефоне включена вибрация. Без неё кнопка всё равно пульсирует.</p></div></div>';
}
function vSettings(){
  var r=S.remind;
  var rem=Native?'<div class="card"><div class="switch"><div><b>Напоминание каждый день</b><div class="note">«Яйца ждут тепла»</div></div><button class="tog'+(r.on?' on':'')+'" data-a="remind" role="switch" aria-checked="'+r.on+'" aria-label="Напоминание"><i></i></button></div>'+
    '<div class="row" style="margin-top:10px"><label class="note" for="rtime">Время</label><input type="time" id="rtime" value="'+esc(r.time)+'"></div></div>':'';
  return '<div class="pad"><div class="sub"><button class="back" data-a="go" data-v="home">'+ic.back+'<span>Инкубатор</span></button></div>'+
   '<h1 class="hand">Настройки</h1>'+rem+
   '<div class="card"><h3>Резервная копия</h3><p class="note" style="margin-top:0">Всё хранится только на этом телефоне. Перед сменой телефона скопируй копию и сохрани её в заметках или отправь себе.</p>'+
   '<button class="btn wide" data-a="export">Скопировать копию</button>'+
   '<textarea id="backup" rows="3" placeholder="Вставь сюда сохранённую копию" aria-label="Текст резервной копии"></textarea>'+
   '<button class="btn alt wide" data-a="import">Восстановить из копии</button></div>'+
   '<div class="card"><h3>О приложении</h3><p class="note" style="margin-top:0">Насест '+VERSION+'. Это игра для поддержки привычек, а не медицинское приложение: оно не диагностирует и не лечит.</p>'+
   '<p style="margin:0"><a href="privacy.html">Политика конфиденциальности</a></p></div>'+
   '<button class="btn danger wide" style="margin-top:12px" data-a="reset">'+(confirmReset?'Точно стереть всё? Это навсегда':'Стереть все данные')+'</button></div>';
}
var ONB=[
  ['Привычка это яйцо','Согревай его раз в день: удерживай кнопку 3 секунды. Через 21 согретый день вылупится курица.'],
  ['Пропуск не конец','Пропустишь день, яйцо остынет. Пропустишь два, его заберёт Куриная опека. Яйцо и накопленные дни не пропадают: их можно вернуть за зёрна.'],
  ['А утюг выключен?','В чек-листе отметка сохраняется с точным временем, и можно приложить фото. Всё остаётся только на твоём телефоне.']
];
function vOnb(){
  var o=ONB[onb], e={id:'onb',days:[3,9,17][onb],lastWarm:today(),custody:false};
  return '<div class="pad reveal"><div class="stage">'+eggSVG(e,'WARM',false)+'</div><h1 class="hand">'+o[0]+'</h1><p>'+o[1]+'</p>'+
   '<p class="note">'+(onb+1)+' из '+ONB.length+'</p><button class="btn wide" data-a="next">'+(onb<ONB.length-1?'Дальше':'Положить первое яйцо')+'</button></div>';
}

/* ---------- render ---------- */
var TABS=[['check','Чек-лист'],['coop','Курятник'],['tips','Советы'],['settings','Ещё']];
var VIEWS={home:vHome,egg:vEgg,custody:vCustody,add:vAdd,check:vCheck,coop:vCoop,tips:vTips,settings:vSettings,reveal:vReveal};
var lastView=null;
function render(){
  sync();
  var app=document.getElementById('app');
  if(!S.onboarded){ app.innerHTML=vOnb(); return; }
  var body=(VIEWS[view]||vHome)();
  var tabs='<nav class="tabbar" aria-label="Разделы">'+TABS.map(function(t){return '<button class="tab'+(view===t[0]?' on':'')+'" data-a="tab" data-v="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</nav>';
  var z=zoom&&photos[zoom]?'<button class="zoom" data-a="unzoom" aria-label="Закрыть фото"><img src="'+photos[zoom]+'" alt="Фото из чек-листа"></button>':'';
  app.innerHTML=body+tabs+z;
  if(view==='reveal'){ var sv=document.querySelector('.reveal svg.big'); sv.outerHTML=chickenSVG(reveal.c).replace('<svg','<svg class="big crack"'); }
  if(view==='egg') bindHold();
  lastView=view;
}

/* ---------- hold to warm ---------- */
function bindHold(){
  var btn=document.getElementById('hold'); if(!btn||btn.disabled) return;
  var arc=document.getElementById('ringArc'), lbl=document.getElementById('holdLbl'), hint=document.getElementById('holdHint'), stage=document.getElementById('stage');
  var C=427.3, t0=0, raf=0, vib=0, on=false, id=cur;
  function frame(){
    if(!on) return;
    var p=Math.min(1,(performance.now()-t0)/HOLD_MS);
    arc.style.strokeDashoffset=C*(1-p);
    lbl.textContent=p<1?'Грею… '+Math.ceil((1-p)*HOLD_MS/1000):'Готово';
    if(p>=1){ done(); return; }
    raf=requestAnimationFrame(frame);
  }
  function start(ev){
    if(on) return; on=true; t0=performance.now();
    if(ev&&ev.pointerId!=null){try{btn.setPointerCapture(ev.pointerId);}catch(e){}}
    stage.classList.add('holding'); buzz([40,100,70]); vib=setInterval(function(){buzz([40,100,70]);},850);
    hint.textContent='Держи, яйцо согревается…'; raf=requestAnimationFrame(frame);
  }
  function stop(){
    if(!on) return; on=false; clearInterval(vib); cancelAnimationFrame(raf); buzz(0);
    stage.classList.remove('holding'); arc.style.transition='stroke-dashoffset .4s'; arc.style.strokeDashoffset=C;
    lbl.textContent='Согреть яйцо'; hint.textContent='Рано отпускаешь. Нужно держать целых 3 секунды.';
    setTimeout(function(){arc.style.transition='';},450);
  }
  function done(){ on=false; clearInterval(vib); stage.classList.remove('holding'); buzz([90,60,180]); warm(id); }
  btn.addEventListener('pointerdown',start);
  btn.addEventListener('pointerup',stop); btn.addEventListener('pointercancel',stop); btn.addEventListener('pointerleave',stop);
  btn.addEventListener('contextmenu',function(e){e.preventDefault();});
  btn.addEventListener('keydown',function(e){if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault(); start();}});
  btn.addEventListener('keyup',function(e){if(e.key===' '||e.key==='Enter') stop();});
}
function warm(id){
  var e=S.eggs.find(function(x){return x.id===id;}); if(!e||status(e)==='WARM'||e.custody) return;
  e.days++; e.lastWarm=today(); S.grains+=3;
  if(e.days>=21){
    S.eggs=S.eggs.filter(function(x){return x.id!==id;});
    var c=mkChicken([e.cat],roll([60,25,12,3])); S.chickens.push(c); S.grains+=20;
    reveal={c:c,kicker:'Вылупилось!',text:'Привычка «'+e.name+'» закрепилась. Курица переехала в курятник, а тебе начислено 20 зёрен.'};
    view='reveal'; buzz([100,60,100,60,220]);
  } else { toast('Согрето! +3 зерна'); }
  save(); render();
}
function roll(w){var t=w.reduce(function(a,b){return a+b;},0), r=Math.random()*t; for(var i=0;i<w.length;i++){r-=w[i]; if(r<0) return i;} return 0;}

/* ---------- actions ---------- */
function find(arr,id){return arr.find(function(x){return x.id===id;});}
function allItems(){var a=[]; Object.keys(S.lists).forEach(function(k){a=a.concat(S.lists[k].items);}); return a;}
var pendingPhoto=null;
document.getElementById('app').addEventListener('click',function(ev){
  var b=ev.target.closest('[data-a]'); if(!b) return;
  var a=b.getAttribute('data-a'), id=b.getAttribute('data-id'), v=b.getAttribute('data-v');
  if(a!=='reset') confirmReset=false; if(a!=='release') confirmRelease=false;
  if(a==='go'||a==='tab'){ view=(a==='tab'&&view===v)?'home':v; window.scrollTo(0,0); }
  else if(a==='egg'){ cur=id; view='egg'; window.scrollTo(0,0); }
  else if(a==='custody'){ cur=id; view='custody'; window.scrollTo(0,0); }
  else if(a==='addp'){ var p=PRESETS[+b.getAttribute('data-i')]; S.eggs.push({id:uid(),name:p.t,cat:p.c,tip:p.tip,days:0,lastWarm:today()-1,custody:false}); view='home'; toast('Яйцо в лотке. Согрей его сегодня.'); }
  else if(a==='addc'){ var nm=document.getElementById('cname').value.trim(); if(!nm){toast('Напиши название привычки'); return;} S.eggs.push({id:uid(),name:nm,cat:document.getElementById('ccat').value,tip:'',days:0,lastWarm:today()-1,custody:false}); view='home'; toast('Яйцо в лотке. Согрей его сегодня.'); }
  else if(a==='buyback'){ var e=find(S.eggs,id); if(!e) return; if(S.grains<BUYBACK) return; S.grains-=BUYBACK; e.custody=false; e.lastWarm=today()-1; view='home'; toast('Опека довольна. Яйцо вернулось с накопленными днями.'); }
  else if(a==='release'){ if(!confirmRelease){confirmRelease=true; render(); return;} S.eggs=S.eggs.filter(function(x){return x.id!==id;}); confirmRelease=false; view='home'; toast('Яйцо отпущено. Начать заново можно в любой момент.'); }
  else if(a==='list'){ al=b.getAttribute('data-k'); }
  else if(a==='tick'){ var it=find(allItems(),id); it.done=!it.done; if(it.done){var n=new Date(); it.time=('0'+n.getHours()).slice(-2)+':'+('0'+n.getMinutes()).slice(-2); buzz(30);} else it.time=null;
    var L=S.lists[al]; if(L.items.length&&L.items.every(function(i){return i.done;})&&S.rewardDay!==cday()){ S.rewardDay=cday(); S.grains+=10; toast('Всё проверено. +10 зёрен для курятника!'); } }
  else if(a==='additem'){ var inp=document.getElementById('newitem'), tx=inp.value.trim(); if(!tx){toast('Напиши пункт'); return;} S.lists[al].items.push({id:uid(),text:tx,done:false,time:null,custom:true}); }
  else if(a==='delitem'){ delete photos[id]; savePhotos(); S.lists[al].items=S.lists[al].items.filter(function(i){return i.id!==id;}); }
  else if(a==='photo'){ pendingPhoto=id; document.getElementById('photoIn').click(); return; }
  else if(a==='hen'){ var i=sel.indexOf(id); if(i>=0) sel.splice(i,1); else { if(sel.length>=2) sel.shift(); sel.push(id); } }
  else if(a==='breed'){ if(sel.length<2||S.grains<BREED_COST) return; var A=find(S.chickens,sel[0]), B=find(S.chickens,sel[1]);
    var cats=A.cats[0]===B.cats[0]?[A.cats[0]]:[A.cats[0],B.cats[0]]; var r=Math.min(3,Math.max(roll([40,32,20,8]),Math.max(A.r,B.r)-1)); var c=mkChicken(cats,r); S.grains-=BREED_COST; S.chickens.push(c); sel=[];
    reveal={c:c,kicker:'Гибридное яйцо проклюнулось',text:'Новая порода получилась из двух ваших кур.'}; view='reveal'; buzz([60,40,60]); }
  else if(a==='closeReveal'){ view='coop'; reveal=null; }
  else if(a==='next'){ if(onb<ONB.length-1) onb++; else { S.onboarded=true; view='add'; } window.scrollTo(0,0); }
  else if(a==='zoom'){ zoom=id; }
  else if(a==='unzoom'){ zoom=null; }
  else if(a==='remind'){ setReminder(!S.remind.on); return; }
  else if(a==='export'){ copyText(JSON.stringify(S)); return; }
  else if(a==='import'){ var raw=document.getElementById('backup').value.trim(), o=null; try{o=JSON.parse(raw);}catch(e){}
    if(!valid(o)){toast('Это не похоже на копию «Насеста»'); return;} S=clean(o); photos={}; savePhotos(); view='home'; schedule(); toast('Копия восстановлена'); }
  else if(a==='reset'){ if(!confirmReset){confirmReset=true; render(); return;} S=fresh(); photos={}; savePhotos(); view='home'; sel=[]; onb=0; confirmReset=false; schedule(); }
  save(); render();
});
document.getElementById('photoIn').addEventListener('change',function(ev){
  var f=ev.target.files&&ev.target.files[0]; ev.target.value=''; if(!f||!pendingPhoto) return;
  var id=pendingPhoto, fr=new FileReader();
  fr.onload=function(){ var im=new Image(); im.onload=function(){
    var c=document.createElement('canvas'), k=Math.min(1,900/Math.max(im.width,im.height)); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height); photos[id]=c.toDataURL('image/jpeg',.65); toast(savePhotos()?'Фото сохранено до конца суток':'Нет места: фото пропадёт при закрытии'); render(); };
    im.src=fr.result; };
  fr.readAsDataURL(f);
});

/* ---------- backup, reminders, lifecycle ---------- */
/* a backup is user-supplied text: keep only known fields with safe values */
function clean(o){
  var f=fresh();
  function str(s,n){return String(s==null?'':s).slice(0,n);}
  function num(x){return Math.max(0,Math.floor(Number(x))||0);}
  function color(c){return /^#[0-9A-Fa-f]{6}$/.test(c)?c:'#F6E6C9';}
  function cat(c){return Object.prototype.hasOwnProperty.call(CATS,c)?c:'home';}
  f.grains=num(o.grains); f.onboarded=true;
  f.rewardDay=o.rewardDay==null?null:num(o.rewardDay);
  f.eggs=o.eggs.slice(0,10).map(function(e){return {id:uid(),name:str(e.name,40),cat:cat(e.cat),tip:str(e.tip,300),days:Math.min(20,num(e.days)),lastWarm:num(e.lastWarm),custody:!!e.custody};});
  f.chickens=o.chickens.slice(0,500).map(function(c){var cs=(Array.isArray(c.cats)?c.cats:[]).slice(0,2).map(cat); if(!cs.length) cs=['home'];
    return {id:uid(),cats:cs,r:Math.min(3,num(c.r)),body:color(c.body),wing:color(c.wing),name:str(c.name,60)};});
  Object.keys(f.lists).forEach(function(k){var l=o.lists[k]; if(l&&Array.isArray(l.items)) f.lists[k].items=l.items.slice(0,50).map(function(i){return {id:uid(),text:str(i.text,40),done:false,time:null,custom:!!i.custom};});});
  if(o.remind&&/^\d\d:\d\d$/.test(o.remind.time)) f.remind={on:!!o.remind.on,time:o.remind.time};
  return f;
}
function copyText(t){
  var box=document.getElementById('backup');
  function manual(){box.value=t; box.focus(); box.select(); toast('Выдели текст и скопируй вручную');}
  try{navigator.clipboard.writeText(t).then(function(){toast('Копия в буфере обмена');},manual);}catch(e){manual();}
}
function schedule(){
  if(!Native) return Promise.resolve(true);
  return Native.remind(S.remind.on?S.remind.time:null).catch(function(){return false;});
}
function setReminder(on){
  S.remind.on=on; save();
  schedule().then(function(ok){
    if(!ok){S.remind.on=false; save(); toast('Разреши уведомления для «Насеста» в настройках телефона');}
    else toast(on?'Напомню в '+S.remind.time:'Напоминание выключено');
    render();
  });
}
document.getElementById('app').addEventListener('change',function(ev){
  if(ev.target.id==='rtime'&&/^\d\d:\d\d$/.test(ev.target.value)){S.remind.time=ev.target.value; save(); if(S.remind.on){schedule(); toast('Напомню в '+S.remind.time);}}
});
/* the app may stay open overnight: refresh when the person comes back */
document.addEventListener('visibilitychange',function(){
  if(!document.hidden){ if(S.checkDay!==today()) photos={}; if(view!=='add'&&view!=='check'&&view!=='settings') render(); else if(S.checkDay!==today()) render(); }
});
if(Native) Native.onBack(function(){
  if(zoom){zoom=null; render(); return true;}
  if(S.onboarded&&view!=='home'){view='home'; reveal=null; render(); return true;}
  return false;
});
render();
})();
