import asyncio, functools, http.server, threading, json
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(Q,directory='www'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        c=await b.new_context(viewport={'width':360,'height':640},device_scale_factor=3,locale='ru-RU',has_touch=True)
        await c.clock.install(time='2026-12-13T12:00:00')
        pg=await c.new_page(); await pg.goto('http://127.0.0.1:8766/index.html')
        await pg.evaluate("""()=>{const t=Math.floor((Date.now()-4*36e5-new Date().getTimezoneOffset()*60000)/864e5);
          const s=JSON.parse(localStorage.getItem('nasest-v1'))||null; const l=(n,a)=>({name:n,items:a.map((x,i)=>({id:'i'+n+i,text:x,done:i<3,time:i<3?'08:4'+i:null,custom:false}))});
          const h=(id,cats,r,body,wing,name)=>({id,cats,r,body,wing,name});
          localStorage.setItem('nasest-v1',JSON.stringify({v:1,grains:85,checkDay:t,rewardDay:null,onboarded:true,remind:{on:false,time:'20:00'},
          lists:{home:l('Выход из дома',['Утюг выключен','Входная дверь закрыта','Вода перекрыта','Плита выключена','Ключи и кошелёк взяты']),trip:l('В отпуск',['Окна закрыты']),shift:l('Закрытие смены',['Касса закрыта']),bed:l('Перед сном',['Дверь закрыта'])},
          eggs:[{id:'e1',name:'Пить воду',cat:'home',tip:'Поставь стакан воды рядом с зубной щёткой.',days:4,lastWarm:t,custody:false},{id:'e2',name:'Зарядка 10 минут',cat:'sport',tip:'Расстели коврик с вечера.',days:12,lastWarm:t-1,custody:false},{id:'e3',name:'Читать 10 страниц',cat:'study',tip:'Клади книгу на подушку.',days:17,lastWarm:t,custody:false}],
          chickens:[h('c1',['sport'],0,'#F0D79F','#E2BE77','Бройлер-атлет'),h('c2',['study'],1,'#CFE0C4','#B3CCA5','Курица в очках'),h('c3',['sleep'],2,'#D4C8EA','#B9A9DA','Лавандовая сонная клуша'),h('c4',['quit'],3,'#F3BE97','#E79C74','Курица-феникс')]}))}""")
        await pg.reload(); await pg.evaluate("document.fonts.ready")
        async def shot(n): await pg.wait_for_timeout(300); await pg.screenshot(path=f'store/screenshot-{n}.png')
        await shot('1-incubator')
        await pg.click('.cell[data-a=egg] >> nth=1'); await shot('2-egg')
        await pg.click('[data-a=tab][data-v=check]'); await shot('3-checklist')
        await pg.click('[data-a=tab][data-v=coop]'); await shot('4-coop')
        await b.close()
asyncio.run(main())
