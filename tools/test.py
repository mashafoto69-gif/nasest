import asyncio, functools, http.server, threading, json, os
from playwright.async_api import async_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='www')
class Q(H.func):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(Q,directory='www'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
URL='http://127.0.0.1:8765/index.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        c=await b.new_context(viewport={'width':360,'height':640},device_scale_factor=3,has_touch=True,locale='ru-RU')
        await c.clock.install(time='2026-12-13T12:00:00')
        pg=await c.new_page(); errs=[]; outside=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
        pg.on('request',lambda r:r.url.startswith(('http://127.0.0.1','data:')) or outside.append(r.url))
        await pg.goto(URL)
        S=lambda: pg.evaluate("JSON.parse(localStorage.getItem('nasest-v1'))")
        click=lambda s: pg.click(s)
        for _ in range(3): await click('[data-a=next]')
        await click('[data-a=addp] >> nth=0'); await click('[data-a=addp] >> nth=0') if False else None
        async def warm():
            await click('.cell[data-a=egg] >> nth=0')
            await pg.hover('#hold'); await pg.mouse.down(); await pg.clock.run_for(3300); await pg.mouse.up(); await pg.clock.run_for(100)
        await warm()
        s=await S(); assert s['eggs'][0]['days']==1 and s['grains']==3, s
        await click('[data-a=go][data-v=home]'); await pg.clock.run_for(3000); await pg.screenshot(path='/tmp/x_first.png')
        # 20 more days: hatch
        for d in range(20):
            await pg.clock.fast_forward(24*3600*1000); await pg.reload(); await warm()
        s=await S(); assert len(s['chickens'])==1 and not s['eggs'] and s['grains']==83, s
        await pg.screenshot(path='/tmp/x_hatch.png')
        await click('[data-a=closeReveal]')
        # custody and buyback
        await click('.back'); await click('.cell.empty >> nth=0'); await click('[data-a=addp] >> nth=1')
        await pg.clock.fast_forward(72*3600*1000); await pg.reload()
        await click('.cell.taken'); await click('[data-a=buyback]'); s=await S(); assert s['grains']==43 and not s['eggs'][0]['custody'], s
        # checklist, photo persists, resets next day
        await click('[data-a=tab][data-v=check]')
        async with pg.expect_file_chooser() as fc: await click('[data-a=photo] >> nth=0')
        await (await fc.value).set_files('store/feature-1024x500.png'); await pg.wait_for_selector('.thumb')
        for i in range(5): await click(f'[data-a=tick] >> nth={i}')
        s=await S(); assert s['grains']==53, s['grains']
        await pg.reload(); await click('[data-a=tab][data-v=check]'); assert await pg.locator('.thumb').count()==1
        await click('.thumbbtn'); assert await pg.locator('.zoom').count()==1; await click('.zoom')
        await pg.clock.fast_forward(24*3600*1000); await pg.reload(); await click('[data-a=tab][data-v=check]')
        assert await pg.locator('.thumb').count()==0 and await pg.locator('.item.done').count()==0
        # custom text is escaped, backup round trip, hostile backup, wipe
        await pg.fill('#newitem','<img src=x onerror=alert(1)>'); await click('[data-a=additem]'); assert await pg.locator('.item img').count()==0
        await click('[data-a=tab][data-v=settings]')
        s=await S(); dump=json.dumps(s)
        await click('[data-a=reset]'); await click('[data-a=reset]'); assert (await S())['chickens']==[]
        for _ in range(3): await click('[data-a=next]')
        await click('[data-a=tab][data-v=settings]'); await pg.fill('#backup',dump); await click('[data-a=import]')
        assert len((await S())['chickens'])==1
        bad=json.loads(dump); bad['chickens'][0]['body']='"><img src=x onerror=1>'; bad['chickens'][0]['r']='9"'
        await click('[data-a=tab][data-v=settings]'); await pg.fill('#backup',json.dumps(bad)); await click('[data-a=import]')
        await click('[data-a=tab][data-v=coop]'); assert await pg.locator('.hen img').count()==0
        await click('.back'); await click('[data-a=tab][data-v=settings]'); await pg.fill('#backup','{}'); await click('[data-a=import]'); assert len((await S())['chickens'])==1
        # offline
        print('errors',errs); print('external requests',outside)
        for name,sc in (('settings','light'),):
            await pg.screenshot(path='/tmp/x_settings.png')
        await b.close()
asyncio.run(main()); print('ALL TESTS PASSED')
