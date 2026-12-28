/* Integration regression in Chromium. Run with: npm install --no-save playwright; node tests/browser/appearance.cjs */
const http=require('node:http'), fs=require('node:fs'),path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require('playwright');
const source=fs.readFileSync(path.resolve(__dirname,'../../dist/myhs-entity-card.js'),'utf8');
const colors=(dark)=>({'primary-background-color':dark?'#101010':'#ffffff','primary-text-color':dark?'#ffffff':'#111111','myhs-navigation-accent':dark?'#88ff77':'#2244cc','ha-card-background':dark?'#242424':'#fafafa','lovelace-background':dark?'#101010':'#fefefe'});
const themes={'MYHS LOXONE System':{modes:{light:colors(false),dark:colors(true)}},'MYHS LOXONE Light':colors(false),'MYHS LOXONE Dark':colors(true),'MYHS LOXONE Wallpaper':{modes:{light:colors(false),dark:colors(true)}}};
const html=`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><home-assistant></home-assistant><script>
const ha=document.querySelector('home-assistant');ha.hass={user:{id:"test-user"},themes:{themes:${JSON.stringify(themes)},theme:"MYHS LOXONE System"},selectedTheme:{theme:"MYHS LOXONE System"}};
</script><script src="/bundle.js"></script><script>window.c=document.createElement("myhs-appearance-card"); c.setConfig({title:"Darstellung",gallery:[]}); c.hass=ha.hass;ha.append(c);</script>`;
(async()=>{
  const server=http.createServer((req,res)=>{if(req.url==='/bundle.js'){res.writeHead(200,{'content-type':'application/javascript'});res.end(source);}else{res.writeHead(200,{'content-type':'text/html'});res.end(html);}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
    const ctx=await browser.newContext({viewport:{width:393,height:852},colorScheme:'dark'}),page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    const url='http://127.0.0.1:'+server.address().port;await page.goto(url);
    const val=key=>page.evaluate(k=>getComputedStyle(document.querySelector('home-assistant')).getPropertyValue(k).trim(),key);
    assert.equal(await val('--primary-background-color'),'#101010');
    assert.equal(await page.locator('myhs-appearance-card button.mode[aria-pressed=true]').innerText(),'System');
    await page.emulateMedia({colorScheme:'light'});await page.waitForFunction(()=>getComputedStyle(document.documentElement).getPropertyValue('--primary-background-color').trim()==='#ffffff');
    await page.getByRole('button',{name:'Dunkel',exact:true}).click();assert.equal(await val('--primary-background-color'),'#101010');
    await page.getByLabel('Suchbutton Farbmodus').selectOption('custom');await page.getByLabel('Suchbutton-Farbe',{exact:true}).evaluate(e=>{e.value='#03a9f4';e.dispatchEvent(new Event('change'));});
    assert.equal(await val('--myhs-appearance-header-accent'),'#03a9f4');
    await page.getByLabel('Navbar Farbmodus').selectOption('custom');await page.getByLabel('Navbar-Farbe',{exact:true}).evaluate(e=>{e.value='#ff5500';e.dispatchEvent(new Event('change'));});
    assert.equal(await val('--myhs-appearance-navbar-accent'),'#ff5500');
    await page.getByLabel('Suchbutton Farbmodus').selectOption('theme');assert.equal(await val('--myhs-appearance-header-accent'),'#88ff77');
    await page.getByRole('button',{name:'Akzentfläche',exact:true}).click();assert.equal(await val('--myhs-appearance-header-bg'),'#88ff77');
    await page.getByRole('button',{name:'Hintergrundbild',exact:true}).click();assert.equal(await val('--myhs-appearance-header-bg'),'');
    await page.getByRole('button',{name:'Abstrakt',exact:true}).click();await page.getByRole('button',{name:'Aurora',exact:true}).click();assert.match(await val('--lovelace-background'),/radial-gradient/);
    await page.getByRole('button',{name:'Eigene Bilder',exact:true}).click();
    const png=await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=20;canvas.height=20;canvas.getContext('2d').fillRect(0,0,20,20);return canvas.toDataURL('image/png').split(',')[1];});
    await page.locator('myhs-appearance-card input[type=file]').first().setInputFiles({name:'Test.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
    await page.waitForFunction(()=>getComputedStyle(document.documentElement).getPropertyValue('--lovelace-background').includes('blob:'));
    await page.reload();await page.waitForFunction(()=>getComputedStyle(document.documentElement).getPropertyValue('--lovelace-background').includes('blob:'));
    assert.equal(await val('--myhs-appearance-navbar-accent'),'#ff5500');
    const fresh=await browser.newContext({colorScheme:'light'}),p2=await fresh.newPage();await p2.goto(url);
    assert.equal(await p2.locator('myhs-appearance-card button.mode[aria-pressed=true]').innerText(),'System');
    assert.equal(await p2.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--primary-background-color').trim()),'#ffffff');await fresh.close();
    await page.getByRole('button',{name:'Entfernen',exact:true}).click();await page.waitForFunction(()=>!getComputedStyle(document.documentElement).getPropertyValue('--lovelace-background').includes('blob:'));
    await page.getByRole('button',{name:'Darstellung auf System zurücksetzen'}).click();assert.equal(await val('--primary-background-color'),'#ffffff');
    assert.equal(await val('--myhs-appearance-navbar-accent'),'#2244cc');
    // Visual editor persists dashboard config; it never sends or changes individual preferences.
    await page.evaluate(()=>{let e=c.constructor.getConfigElement();e.setConfig({title:'Darstellung'});document.body.append(e);e.addEventListener('config-changed',ev=>window.editorConfig=ev.detail.config);});
    await page.getByRole('button',{name:'Galeriebild hinzufügen'}).click();
    assert.equal((await page.evaluate(()=>window.editorConfig.gallery)).length,1);
    assert.deepEqual(errors,[]);
    if(process.env.MYHS_TEST_SCREENSHOT)await page.screenshot({path:process.env.MYHS_TEST_SCREENSHOT,fullPage:true});
    console.log("PASS: default system, actual CSS and OS switching, independent custom/theme accents, header mode, abstract wallpaper, upload/IndexedDB, reload, two isolated devices, delete, reset, editor.");
  }finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
