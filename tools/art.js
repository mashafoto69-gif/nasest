const {chromium}=require('playwright'), fs=require('fs');
const egg=(x)=>`<path d="M100 10C150 10 185 90 185 150C185 210 148 250 100 250C52 250 15 210 15 150C15 90 50 10 100 10Z" ${x}/>`;
const mark=`<g transform="translate(0 0)">${egg('fill="#FBF0CE" stroke="#4B3A2C" stroke-width="9"')}
<path d="M42 92C54 58 74 36 96 30" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>
<circle cx="100" cy="182" r="48" fill="#F6D56B" stroke="#B9645C" stroke-width="4"/><circle cx="100" cy="128" r="35" fill="#F6D56B" stroke="#B9645C" stroke-width="4"/>
<circle cx="88" cy="122" r="5.5" fill="#3B2A22"/><circle cx="112" cy="122" r="5.5" fill="#3B2A22"/><path d="M91 135h18l-9 13z" fill="#F0A640" stroke="#B9645C" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M100 204C78 190 85 168 100 182C115 168 122 190 100 204Z" fill="#D8584E"/></g>`;
const svg=(w,h,bg,s,extra='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bg}<g transform="translate(${w/2-100*s} ${h/2-130*s}) scale(${s})">${mark}</g>${extra}</svg>`;
(async()=>{
  const b=await chromium.launch(), p=await b.newPage();
  async function shot(file,w,h,body,transparent){ await p.setViewportSize({width:w,height:h}); await p.setContent(`<style>body{margin:0}svg{display:block}</style>${body}`); await p.evaluate(()=>document.fonts.ready); fs.mkdirSync(require('path').dirname(file),{recursive:true}); await p.screenshot({path:file,omitBackground:!!transparent}); }
  const fill=(w,h,r=0)=>`<rect width="${w}" height="${h}" rx="${r}" fill="#F1C65B"/>`;
  const icon=(n,s,r=0)=>svg(n,n,fill(n,n,r),n*s/260);
  for(const n of [180,192,512]) await shot(`www/icon-${n}.png`,n,n,icon(n,.8));
  await shot('www/icon-maskable-512.png',512,512,icon(512,.62));
  await shot('store/icon-512.png',512,512,icon(512,.8));
  const res='android/app/src/main/res';
  for(const [d,k] of Object.entries({mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4})){
    const n=48*k, f=108*k;
    await shot(`${res}/mipmap-${d}/ic_launcher.png`,n,n,icon(n,.8,n*.18),true);
    await shot(`${res}/mipmap-${d}/ic_launcher_round.png`,n,n,icon(n,.72,n/2),true);
    await shot(`${res}/mipmap-${d}/ic_launcher_foreground.png`,f,f,svg(f,f,'',f*.52/260),true);
    const s=24*k; await shot(`${res}/drawable-${d}/ic_stat_egg.png`,s,s,`<svg width="${s}" height="${s}" viewBox="0 0 200 260">${egg('fill="#fff"')}</svg>`,true);
  }
  // splash screens: same sizes as the template files
  for(const dir of fs.readdirSync(res)){ const f=`${res}/${dir}/splash.png`; if(!fs.existsSync(f)) continue;
    const buf=fs.readFileSync(f), w=buf.readUInt32BE(16), h=buf.readUInt32BE(20);
    await shot(f,w,h,svg(w,h,`<rect width="${w}" height="${h}" fill="#E2D0AE"/>`,Math.min(w,h)*.3/260)); }
  const font=fs.readFileSync('www/fonts/neucha-cyrillic-400-normal.woff2').toString('base64');
  await shot('store/feature-1024x500.png',1024,500,`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500"><style>@font-face{font-family:N;src:url(data:font/woff2;base64,${font})}text{font-family:N;fill:#4B3A2C}</style><rect width="1024" height="500" fill="#E2D0AE"/><g transform="translate(90 95) scale(1.2)">${mark}</g><text x="420" y="230" font-size="140">Насест</text><text x="424" y="305" font-size="46">Высиди свою привычку</text><text x="424" y="365" font-size="36">и проверь, выключен ли утюг</text></svg>`);
  await b.close();
})();
