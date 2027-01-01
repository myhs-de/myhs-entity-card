const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const source=fs.readFileSync(path.resolve(__dirname,'../../dist/myhs-entity-card.js'),'utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 for(const dark of [true,false]){
 const page=await browser.newPage({viewport:{width:393,height:852}});
 await page.setContent('<style>body{margin:14px}myhs-popup-toolbar-card{display:block;width:100%}ha-icon{display:inline-block}</style>');
 await page.evaluate(dark=>{const s=document.documentElement.style;s.setProperty('--primary-text-color',dark?'#fff':'#111');s.setProperty('--ha-card-background',dark?'#222':'#fff');s.setProperty('--myhs-popup-toolbar-height','54px');s.setProperty('--myhs-popup-toolbar-width','57px');},dark);
 await page.addScriptTag({content:source});
 await page.evaluate(()=>{
 const id='climate.test',cover='cover.test';window.calls=[];
 const control=(entity,native_control,slot,icon,action)=>({entity,native_control,slot,icon,tap_action:action});
 window.state={states:{[id]:{state:'cool',attributes:{temperature:22,target_temp_step:0.5,min_temp:18,max_temp:28}},[cover]:{state:'opening',attributes:{current_position:35}}},callService(...args){window.calls.push(args)},connection:{subscribeMessage:async(fn,m)=>{fn({result:'active:blue'});return ()=>{}}}};
 const make=(layout,chips)=>{let c=document.createElement('myhs-popup-toolbar-card');document.body.append(c);c.setConfig({toolbar_layout:layout,chips});c.hass=window.state;return c};
 window.climate=make('joined',[{icon:'mdi:power',slot:'start',appearance:'{{ 1 }}',tap_action:{action:'none'}},control(id,'climate_down','decrease','mdi:minus'),control(id,'climate_value','value'),control(id,'climate_up','increase','mdi:plus'),{type:'conditional',conditions:[{condition:'state',entity:id,state:'cool'}],chip:{slot:'end',icon:'mdi:snowflake'}},{type:'conditional',conditions:[{condition:'state',entity:id,state:'off'}],chip:{slot:'end',icon:'mdi:snowflake',appearance:'muted'}}]);
 window.cover=make('state',[control(cover,'cover_up','start','mdi:arrow-up'),control(cover,'cover_value','value'),control(cover,'cover_down','end','mdi:arrow-down')]);
 const a=document.createElement('myhs-audio-player-card');document.body.append(a);
 a.setConfig({entities:['media_player.a','media_player.b'],animate_player:false});
 a.hass={states:{'media_player.a':{state:'playing',attributes:{friendly_name:'Test A',media_title:'Song',volume_level:.4}},'media_player.b':{state:'paused',attributes:{friendly_name:'Test B',volume_level:.2}}},entities:{},services:{},callWS:async()=>({children:[]}),callService:async()=>{}};
 window.audio=a;
 });
 for(const width of [320,393,430,768]){
 await page.setViewportSize({width,height:852});
 const rows=await page.evaluate(()=>[window.climate,window.cover].map(c=>{const bs=Array.from(c.shadowRoot.querySelectorAll('button')).filter(b=>!b.hidden);return bs.map(b=>{const r=b.getBoundingClientRect(),i=b.querySelector('ha-icon')?.getBoundingClientRect(),s=getComputedStyle(b);return {x:r.x,w:r.width,y:r.y,h:r.height,center:!i||Math.abs(i.x+i.width/2-r.x-r.width/2)<1&&Math.abs(i.y+i.height/2-r.y-r.height/2)<1,bg:s.backgroundColor}})}));
 assert.equal(rows[0].length,5);assert.equal(rows[1].length,3);
 for(const row of rows){assert(row.every(r=>r.h===54&&r.center&&r.w>0&&r.x+r.w<=width));assert.equal(row[0].w,row.at(-1).w);assert.equal(row[0].w,66);}
 assert.equal(rows[0][1].bg,rows[0][2].bg);assert.equal(rows[0][2].bg,rows[0][3].bg);
 const sizes=await page.evaluate(()=>{
   const a=window.audio;const box=sel=>{const el=a.shadowRoot.querySelector(sel),r=el.getBoundingClientRect();return [r.width,r.height,r.y]};
   a._go('now');const left=box('.now-head .round'),source=box('.now-head .home-search'),right=box('.now-head .round:last-child'),group=box('.group-pill');
   a._go('home');const search=box('.home-search'),choice=box('.choice');
   return {left,source,right,group,search,choice};
 });
 assert.equal(sizes.left[0],66);assert.equal(sizes.right[0],66);assert(sizes.group[0]>=66);
 for(const k of ['left','source','right','group','search','choice'])assert.equal(sizes[k][1],54,k);
 assert.equal(sizes.left[2],sizes.search[2]);assert(sizes.choice[2]>=sizes.search[2]+sizes.search[1]);
 const detailSizes=await page.evaluate(()=>{
   const a=window.audio; a.style.setProperty('--myhs-audio-available-height','560px');
   a.setAttribute('popup-screen','');
   const box=sel=>{const el=a.shadowRoot.querySelector(sel),r=el.getBoundingClientRect();return [r.width,r.height,r.y]};
   const before=box('.home-search');a._openSearch();
   const field=box('.search-field');a._closeSearch();
   a._queueOpen=true;a._render();const queue=box('.queue-panel .audio-head .round');
   a._queueOpen=false;a._groupOpen=true;a._render();const group=box('.group-panel .audio-head .round'),action=box('.group-actions .round');
   a._groupOpen=false;a._render();a.removeAttribute('popup-screen');a.style.removeProperty('--myhs-audio-available-height');
   return {before,field,queue,group,action};
 });
 assert.equal(detailSizes.before[2],detailSizes.field[2]);assert.equal(detailSizes.before[1],detailSizes.field[1]);
 for(const k of ['queue','group','action'])assert.deepEqual(detailSizes[k].slice(0,2),[54,54],k);
 }
 await page.locator('myhs-popup-toolbar-card').first().locator('[data-slot=increase]').click();
 assert.deepEqual(await page.evaluate(()=>window.calls.at(-1).slice(0,3)),['climate','set_temperature',{temperature:22.5}]);
 await page.locator('myhs-popup-toolbar-card').nth(1).locator('[data-slot=start]').click();
 assert.equal(await page.evaluate(()=>window.calls.at(-1)[1]),'stop_cover');
 await page.evaluate(()=>{window.state.states['climate.test'].state='off';window.climate.hass=window.state;});
 assert.equal(await page.locator('myhs-popup-toolbar-card').first().locator('[data-slot=value]').innerText(),'Aus');
 assert(await page.locator('myhs-popup-toolbar-card').first().locator('[data-slot=decrease]').isDisabled());
 await page.close();
 }
 console.log('PASS native toolbar: mobile/tablet sizes, centered icons, matching surfaces, conditional modes, climate step & off state, cover stop, light/dark.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
