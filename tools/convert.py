# One-off: turns the beta prototype into the release web app.
import re
src=open('/mnt/user-data/uploads/Насест.html',encoding='utf-8').read()
css=src.split('<style>\n/* Layout',1)[1]; css='/* Layout'+css.split('</style>',1)[0]
js=src.split('<script>\n',1)[1].split('</script>',1)[0]

def sub(a,b,count=1):
    global js
    assert js.count(a)>=1,('missing',a[:80])
    js=js.replace(a,b,count)
def cut(start,end,new):
    global js
    i=js.index(start); j=js.index(end)
    js=js[:i]+new+js[j:]

sub("var KEY='nasest-beta-1';","var KEY='nasest-v1', PKEY='nasest-v1-photos', VERSION='1.0.0';\nvar Native=window.NasestNative||null;")
sub("BUYBACK=40, BREED_COST=25, HOLD_MS=3000;","BUYBACK=40, BREED_COST=25, HOLD_MS=3000, DAY_SHIFT=4;")
for k in ['trip','shift','bed']:
    js=js.replace("],pro:1}","]}",1)

# state
cut("var S=null, photos={}","function esc(s)",
"""var S=null, photos={}, view='home', cur=null, al='home', sel=[], reveal=null, confirmReset=false, confirmRelease=false, onb=0, zoom=null;
/* the day (eggs and checklists alike) rolls over at 04:00, so night owls do not lose a day */
function today(){return base(DAY_SHIFT);}
function cday(){return today();}
""")
cut("function fresh(){","function status(e){",
"""function fresh(){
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

""")
sub("return S.premium?'LAMP':'COOLING';","return 'COOLING';")
sub("function trayCap(){return S.premium?10:4+(S.chickens.length>=3?2:0);}",
"""function trayCap(){var n=S.chickens.length; return n>=10?10:n>=6?8:n>=3?6:4;}""")
sub("var t=today(), cd=cday(), lim=S.premium?3:2;","var t=today(), cd=cday(), lim=2;")
sub("photos={}; S.checkDay=cd;","photos={}; savePhotos(); S.checkDay=cd;")

# top bar: tab name for the grain counter stays; home screen
sub("var lock=cap<10?'Лотки на 6, 8 и 10 яиц открываются по мере прогресса или с Premium'+(S.chickens.length<3&&!S.premium?' (6 откроется после третьей курицы)':'')+'.':'';",
"""var next=cap===4?[6,3]:cap===6?[8,6]:cap===8?[10,10]:null;
  var lock=!S.eggs.length?'Лоток пуст. Нажми на плюс и положи первое яйцо.':next?'Лоток на '+next[0]+' яиц откроется, когда в курятнике будет кур: '+next[1]+'.':'';""")
sub("lampSVG(S.premium)","lampSVG(warmed>0)")
sub("<small>'+(S.premium?'Лампа включена: страхует до 2 пропущенных дней':'Лампа выключена, она есть в Premium')+'</small></div></div>'",
    "<small>'+(warmed>0?'Лампа горит: сегодня тепло':'Согрей яйцо, и лампа загорится')+'</small></div></div>'")
sub("'Возвращайся завтра, яйцу нужно тепло раз в сутки.':'Держи палец на кнопке 3 секунды. Телефон будет биться как сердце.'",
    "'Возвращайся завтра, яйцу нужно тепло раз в сутки. Новый день начинается в 04:00.':'Держи палец на кнопке 3 секунды.'")
sub("var free=S.premium;\n  return","return")
cut("""   (free?'<button class="btn wide" data-a="buyback\"""","""   '<button class="btn alt wide" data-a="release\"""",
"""   '<button class="btn wide" data-a="buyback" data-id="'+e.id+'" '+(S.grains<BUYBACK?'disabled':'')+'>Взятка опеке: '+BUYBACK+' зёрен</button>'+
   (S.grains<BUYBACK?'<p class="note center">Не хватает '+(BUYBACK-S.grains)+' зёрен. Их дают привычки и чек-лист тревожника.</p>':'')+
""")

# checklist
sub("var l=S.lists[k], lk=l.pro&&!S.premium; return","var l=S.lists[k]; return")
sub("""+(lk?ic.lock:'')+esc(l.name)""","""+esc(l.name)""")
sub("""(ph?'<img class="thumb" alt="Фото: '+esc(i.text)+'" src="'+ph+'">':'')""",
    """(ph?'<button class="thumbbtn" data-a="zoom" data-id="'+i.id+'" aria-label="Открыть фото: '+esc(i.text)+'"><img class="thumb" alt="" src="'+ph+'"></button>':'')""")
sub("""'<p class="note">Фото хранится только до конца суток'+(S.premium?'':'. В бесплатной версии до 3 фото в день')+'.</p></div>'""",
    """'<p class="note">Фото лежат только на этом телефоне и удаляются в 04:00.</p></div>'""")

# coop
sub("""'<div class="coop">'+hens+'</div>'+""","""(S.chickens.length?'<div class="coop">'+hens+'</div>':'<div class="card center"><p style="margin:0">Пока пусто. Первая курица вылупится через 21 согретый день.</p></div>')+""")
sub("В бете метис появляется сразу, в полной версии он будет яйцом.","")

# friends and premium are not part of 1.0; tips becomes help + settings
cut("function vFriends(){","function vTips(){","")
cut("""   '<div class="card"><h3>Вибрация</h3>""","/* ---------- render ---------- */",
"""   '<div class="card"><h3>Вибрация</h3><p class="note" style="margin:0">Сердцебиение работает, если на телефоне включена вибрация. Без неё кнопка всё равно пульсирует.</p></div></div>';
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

""")
cut("var TABS=","/* ---------- hold to warm ---------- */",
"""var TABS=[['check','Чек-лист'],['coop','Курятник'],['tips','Советы'],['settings','Ещё']];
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

""")
sub("Отпустил слишком рано. Нужно держать целых 3 секунды.","Рано отпускаешь. Нужно держать целых 3 секунды.")
sub("и ты получил 20 зёрен.","а тебе начислено 20 зёрен.")
# actions
sub("var l=S.lists[b.getAttribute('data-k')]; if(l.pro&&!S.premium){toast('Дополнительные списки есть в Premium'); return;} al=","al=")
sub("if(!S.premium){ if(S.grains<BUYBACK) return; S.grains-=BUYBACK; }","if(S.grains<BUYBACK) return; S.grains-=BUYBACK;")
sub("toast(S.premium?'Амнистия! Яйцо вернулось с накопленными днями.':'Опека довольна. Яйцо вернулось с накопленными днями.');","toast('Опека довольна. Яйцо вернулось с накопленными днями.');")
sub("if(!photos[id]&&!S.premium&&Object.keys(photos).length>=3){toast('Больше 3 фото в день в Premium'); return;} ","")
sub("else if(a==='delitem'){ ","else if(a==='delitem'){ delete photos[id]; savePhotos(); ")
cut("  else if(a==='prem')","  save(); render();\n});",
"""  else if(a==='next'){ if(onb<ONB.length-1) onb++; else { S.onboarded=true; view='add'; } window.scrollTo(0,0); }
  else if(a==='zoom'){ zoom=id; }
  else if(a==='unzoom'){ zoom=null; }
  else if(a==='remind'){ setReminder(!S.remind.on); return; }
  else if(a==='export'){ copyText(JSON.stringify(S)); return; }
  else if(a==='import'){ var raw=document.getElementById('backup').value.trim(), o=null; try{o=JSON.parse(raw);}catch(e){}
    if(!valid(o)){toast('Это не похоже на копию «Насеста»'); return;} S=clean(o); photos={}; savePhotos(); view='home'; schedule(); toast('Копия восстановлена'); }
  else if(a==='reset'){ if(!confirmReset){confirmReset=true; render(); return;} S=fresh(); photos={}; savePhotos(); view='home'; sel=[]; onb=0; confirmReset=false; schedule(); }
""")
sub("var f=ev.target.files","var f=ev.target.files") 
sub("Math.min(1,160/Math.max","Math.min(1,900/Math.max")
sub("photos[id]=c.toDataURL('image/jpeg',.7); toast('Фото сохранено до конца суток'); render();",
    "photos[id]=c.toDataURL('image/jpeg',.65); toast(savePhotos()?'Фото сохранено до конца суток':'Нет места: фото пропадёт при закрытии'); render();")

sub("fr.readAsDataURL(f);\n});\nrender();",
"""fr.readAsDataURL(f);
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
  if(o.remind&&/^\\d\\d:\\d\\d$/.test(o.remind.time)) f.remind={on:!!o.remind.on,time:o.remind.time};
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
  if(ev.target.id==='rtime'&&/^\\d\\d:\\d\\d$/.test(ev.target.value)){S.remind.time=ev.target.value; save(); if(S.remind.on){schedule(); toast('Напомню в '+S.remind.time);}}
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
render();""")

# prototype bugs: CSS animation overrode the heart's position; every word of the date was capitalised
a="if(t>=5) s+='<path class=\"heart\" d=\"M0 4C-9-4-6-12 0-6C6-12 9-4 0 4Z\" transform=\"translate('+(cx-rx*.25)+' '+(by+4)+') scale(1.25)\" fill=\"#D8584E\"/>';"
sub(a,"if(t>=5) s+='<g transform=\"translate('+(cx-rx*.25)+' '+(by+4)+') scale(1.25)\"><path class=\"heart\" d=\"M0 4C-9-4-6-12 0-6C6-12 9-4 0 4Z\" fill=\"#D8584E\"/></g>';")
css=css.replace('line-height:1.1; text-transform:capitalize}','line-height:1.1}\n.daybox .hand::first-letter{text-transform:uppercase}')
# guard the few native-unsafe leftovers
js=js.replace("lamp=st==='LAMP'","lamp=false")
assert 'premium' not in js.lower(), [l for l in js.split('\n') if 'premium' in l.lower()]

fonts=''
for fam,ws in (('nunito',(400,600,800)),('neucha',(400,))):
    for w in ws:
        for sub_,rng in (('cyrillic','U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'),('latin','U+0000-00FF,U+2000-206F,U+2122,U+2191,U+2193,U+2212')):
            fonts+="@font-face{font-family:'%s';font-style:normal;font-weight:%d;font-display:swap;src:url(fonts/%s-%s-%d-normal.woff2) format('woff2');unicode-range:%s}\n"%(fam.title(),w,fam,sub_,w,rng)
base=""":root{color-scheme:light;box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;padding:0}
img{max-width:100%}
[hidden]{display:none!important}
"""
extra="""
/* release additions */
body{padding-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px))}
.app{min-height:calc(100vh - var(--safe-area-inset-top,env(safe-area-inset-top,0px)))}
.tabbar{padding-bottom:calc(10px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))}
#toast{bottom:calc(84px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))}
textarea{font:inherit;font-size:13px;width:100%;margin:10px 0;color:var(--ink);background:var(--paper);border:2px solid var(--ink);border-radius:12px;padding:10px;resize:vertical}
input[type=time]{font:inherit;color:var(--ink);background:var(--paper);border:2px solid var(--ink);border-radius:12px;padding:8px 12px}
a{color:inherit}
.thumbbtn{line-height:0}
.zoom{position:fixed;inset:0;z-index:30;background:rgba(20,14,8,.9);display:grid;place-items:center;padding:20px}
.zoom img{max-width:100%;max-height:90vh;border-radius:12px}
.reveal .stage{width:min(52vw,200px)}
.stage svg{display:block}
"""
open('www/app.css','w',encoding='utf-8').write(base+fonts+css+extra)
open('www/app.js','w',encoding='utf-8').write(js)
