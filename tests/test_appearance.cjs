const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').resolve(__dirname,'../dist/myhs-entity-card.js'),'utf8');
const feature=source.slice(source.indexOf('/* MYHS Appearance — independent client preferences; no backend theme writes. */'));
const instrumented=feature.replace(/\}\)\(\);\s*$/,'window.testAPI={runtime,makeTheme,accentFromPixels,ink,parsePrefs,serverItems,variantUrl};})();');
const db={};
function createDevice(storage={},adopted=false){
 const defs=new Map(), listeners={}, mediaListeners=[], props={}, timers=new Map(), frames=new Map();
 let counter=0,nativeWrites=0,ruleWrites=0,styleWrites=0,events=0,scans=0,frontendWrites=0,nativeApplies=0,profileEvents=0;
 const animations=[];const location={origin:"http://example.test",pathname:"/dashboard/home"};
 class Element{
   constructor(tag){this.tagName=tag;this.nodeType=1;this.children=[];this.handlers={};this.parentNode=null;
     const values=new Map();
     let cssText="";
     this.style={get cssText(){return cssText||[...values].map(([k,[v,p]])=>k+":"+v+(p?" !"+p:"")+";").join("")},set cssText(v){cssText=String(v)},setProperty:(k,v,p="")=>{if(tag==="span"){ruleWrites++;props[k]=String(v);}else nativeWrites++;values.set(k,[String(v),p]);},getPropertyValue:k=>values.get(k)?.[0]||"",getPropertyPriority:k=>values.get(k)?.[1]||"",removeProperty:k=>{nativeWrites++;values.delete(k);}};
     if(tag==="span")for(const key of Object.keys(props))delete props[key];
     if(tag==="style"){const css={setProperty:(k,v)=>{props[k]=v;ruleWrites++;},removeProperty:k=>{delete props[k];ruleWrites++;},get cssText(){return Object.entries(props).map(([k,v])=>k+":"+v+" !important;").join("")}};
       this.sheet={cssRules:[{style:css}],insertRule(){}};
       let content="";Object.defineProperty(this,"textContent",{get:()=>content,set(v){styleWrites++;content=String(v);}});
     }
   }
   matches(selector){return String(this.className||"").split(/\s+/).some(c=>selector.split(",").includes("."+c));}
   animate(frames,options){animations.push({element:this,frames,options});}
   getBoundingClientRect(){return {width:180,height:124,top:40,bottom:164};}
   append(...args){for(const node of args){if(node.parentNode)node.remove();node.parentNode=this;this.children.push(node);}}
   remove(){if(this.parentNode){this.parentNode.children=this.parentNode.children.filter(x=>x!==this);this.parentNode=null;}this.removed=true;}
   querySelectorAll(){scans++;return this.children.flatMap(n=>[n,...(n.querySelectorAll?.()||[])]);}
   replaceChildren(...args){for(const child of [...this.children])child.remove();this.append(...args);}
   setAttribute(k,v){this[k]=v} addEventListener(k,v){this.handlers[k]=v} attachShadow(){this.shadowRoot=new Element("shadow");if(adopted)this.shadowRoot.adoptedStyleSheets=[];return this.shadowRoot} dispatchEvent(e){this.handlers[e.type]?.(e)}
 }
 const ha=new Element("HOME-ASSISTANT"),main=new Element("HOME-ASSISTANT-MAIN"),drawer=new Element("HA-DRAWER"),resolver=new Element("PARTIAL-PANEL-RESOLVER"),panel=new Element("HA-PANEL-LOVELACE"),view=new Element("HUI-VIEW-BACKGROUND");ha.attachShadow().append(main);main.attachShadow().append(drawer);drawer.attachShadow().append(resolver);resolver.attachShadow().append(panel);panel.attachShadow().append(view);view.attachShadow();view.style.setProperty("position","absolute");
 const container=new Element("HUI-VIEW-CONTAINER"),layout=new Element("HUI-SECTIONS-VIEW");panel.shadowRoot.append(container);container.attachShadow().append(layout);layout.attachShadow();layout.style.setProperty("animation","existing-fade");
 const doc={querySelector:selector=>selector==="home-assistant"?ha:null,querySelectorAll:()=>[ha],head:new Element("head"),body:new Element("body"),createElement:tag=>defs.has(tag)?new(defs.get(tag))():new Element(tag)};
 const media={matches:false,addEventListener:(e,fn)=>mediaListeners.push(fn)},orientationListeners=[],orientation={matches:false,addEventListener:(e,fn)=>orientationListeners.push(fn)},motion={matches:false};
 const w={document:doc,customCards:[],matchMedia:q=>q.includes("orientation")?orientation:q.includes("reduced-motion")?motion:media,addEventListener:(e,fn)=>listeners[e]=fn,dispatchEvent(){events++;},
   setTimeout:(fn,delay)=>{const id=++counter;timers.set(id,{fn,delay});return id;},clearTimeout:id=>timers.delete(id),
   requestAnimationFrame:fn=>{const id=++counter;frames.set(id,fn);return id;}};
 class ForbiddenObserver{constructor(){throw Error("Appearance must not create a MutationObserver")}}
 class MockSheet{replaceSync(css){this.css=css;styleWrites++;}}
 const box={window:w,HTMLElement:Element,CSSStyleSheet:adopted?MockSheet:undefined,MutationObserver:ForbiddenObserver,document:doc,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location,customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},URL,CustomEvent:class{constructor(type,opts){this.type=type;Object.assign(this,opts);}},console};
 vm.createContext(box);vm.runInContext(instrumented,box);
 ha._updateHass=function(patch){assert(["themes","selectedTheme"].includes(Object.keys(patch)[0]));assert.equal(Object.keys(patch).length,1);frontendWrites++;this.hass={...this.hass,...patch};w.testAPI.runtime.sync(this.hass);};
 ha._applyTheme=function(osDark){nativeApplies++;const selected=this.hass.selectedTheme||{};this._updateHass({themes:{...this.hass.themes,theme:selected.theme,darkMode:selected.dark===undefined?!!osDark:selected.dark}});};
 // Test the local profile event separately from remote state updates.
 const chooseNative=detail=>{profileEvents++;ha.handlers.settheme?.({detail});ha._updateHass({selectedTheme:{...ha.hass.selectedTheme,...detail}});ha._applyTheme(media.matches);};
 return {api:w.testAPI,defs,props,storage,ha,main,drawer,resolver,panel,view,container,layout,animations,makeElement:tag=>new Element(tag),chooseNative,motion,timers,frames,stats:()=>({nativeWrites,ruleWrites,styleWrites,events,scans,frontendWrites,nativeApplies,profileEvents}),
   flushFrames(){const current=[...frames];frames.clear();for(const [,fn] of current)fn();},finishTimers(){const current=[...timers];for(const [id,t] of current){if(timers.delete(id))t.fn();}},navigate(path){if(path)location.pathname=path;listeners["location-changed"]?.();},
   rotate(wide){orientation.matches=wide;orientationListeners.forEach(fn=>fn());},os(dark){media.matches=dark;mediaListeners.forEach(fn=>fn());}};
}
const themes={"MYHS LOXONE System":{modes:{light:{"primary-background-color":"#ffffff","myhs-navigation-accent":"#2244cc"},dark:{"primary-background-color":"#101010","myhs-navigation-accent":"#88ff77"}}},"MYHS LOXONE Light":{"primary-background-color":"#ffffff"},"MYHS LOXONE Dark":{"primary-background-color":"#101010"},"MYHS LOXONE Wallpaper":{modes:{light:{"primary-background-color":"#ffffff"},dark:{"primary-background-color":"#101010"}}}};
const hass=id=>({user:{id},themes:{themes,theme:"MYHS LOXONE System"},selectedTheme:{theme:"MYHS LOXONE System"}});
const a=createDevice(db),r=a.api.runtime;
a.ha.hass=hass("a");r.sync(a.ha.hass);assert.equal(r.prefs.mode,"system");assert.equal(a.props["--primary-background-color"],"#ffffff");
a.os(true);assert.equal(a.props["--primary-background-color"],"#101010");
r.save({mode:"light"});assert.equal(a.props["--primary-background-color"],"#ffffff");
assert.equal(a.ha.hass.themes.theme,"MYHS LOXONE System");assert.equal(a.ha.hass.themes.darkMode,false);
assert.equal(a.ha.hass.selectedTheme.theme,"MYHS LOXONE System");assert.equal(a.ha.hass.selectedTheme.dark,false);assert.equal(JSON.parse(db.selectedTheme).dark,false);assert.equal(a.stats().nativeApplies,1);assert.equal(a.stats().profileEvents,0);
assert.match(r.shadowLayers.get(a.container).css,/--primary-background-color:#ffffff !important/);
assert.match(r.shadowLayers.get(a.drawer).css,/--primary-background-color:#ffffff !important/);
assert.equal(a.stats().frontendWrites,2);
r.save({headerSource:"custom",headerColor:"#03a9f4",navbarSource:"custom",navbarColor:"#ff5500"});
assert.equal(a.props["--myhs-appearance-header-accent"],"#03a9f4");assert.equal(a.props["--myhs-appearance-navbar-accent"],"#ff5500");assert.equal(a.stats().frontendWrites,2);
r.save({mode:"wallpaper",wallpaper:"abstract:aurora",headerSource:"auto",navbarSource:"custom"});
assert.equal(a.props["--myhs-appearance-header-accent"],"#8ac9d3");assert.equal(a.props["--myhs-appearance-navbar-accent"],"#ff5500");assert.match(a.props["--lovelace-background"],/radial-gradient/);
r.save({wallpaper:"abstract:ember",navbarSource:"theme"});assert.equal(a.props["--myhs-appearance-header-accent"],"#eda299");assert.equal(a.props["--myhs-appearance-navbar-accent"],"var(--myhs-navbar-accent,var(--myhs-navigation-accent,#8DFF70))");
r.save({header:"accent"});assert.equal(a.props["--myhs-appearance-header-bg"],undefined);
r.save({mode:"system"});assert.equal(a.props["--myhs-appearance-header-bg"],"#88ff77");
const again=createDevice(db);again.api.runtime.sync(hass("a"));assert.equal(again.api.runtime.prefs.header,"accent");
const newDevice=createDevice();newDevice.api.runtime.sync(hass("a"));assert.equal(newDevice.api.runtime.prefs.mode,"system");assert.equal(newDevice.api.runtime.prefs.header,"neutral");
a.ha.hass=hass("different-user");r.sync(a.ha.hass);assert.equal(r.prefs.mode,"system");assert.equal(r.prefs.header,"neutral");
a.ha.hass=hass("a");r.sync(a.ha.hass);assert.equal(r.prefs.header,"accent");r.reset();assert.equal(r.prefs.mode,"system");assert.equal(r.prefs.headerSource,"auto");assert.equal(r.prefs.navbarSource,"auto");
const variants={portrait:"/local/wallpapers/city/cities-01%20-%20Los%20Angeles%20-%20portrait.jpg",landscape:"/local/wallpapers/city/cities-01%20-%20Los%20Angeles%20-%20landscape.jpg"};
const city=a.api.serverItems([{id:"cities/cities-01 - los angeles",name:"Los Angeles",category:"cities",variants}])[0];
assert(city);assert.equal(a.api.serverItems([{id:"bad",category:"cities",variants:{portrait:"https://another.test/a.jpg"}}]).length,0);
r.serverImages=[city];r.save({mode:"wallpaper",wallpaper:city.id,variants:city.variants});
assert.match(a.props["--lovelace-background"],/portrait\.jpg/);
const layer=node=>r.shadowLayers.get(node);
assert.match(layer(a.ha).css,/--primary-background-color:#101010 !important/);
assert.match(layer(a.view).css,/position:fixed!important/);
assert.match(layer(a.layout).css,/animation:none!important;opacity:1!important;transition:none!important/);
assert.match(layer(a.container).css,/--primary-background-color:#101010 !important/);
assert.equal(a.view.style.getPropertyValue("position"),"absolute");
assert.equal(a.layout.style.getPropertyValue("animation"),"existing-fade");
assert.equal(layer(a.layout).veil,undefined);
assert(!layer(a.layout).css.includes("myhs-appearance-veil"));
assert.equal(a.animations.length,0);
r.syncLayers();assert.equal(a.animations.length,0);
// Native HA keeps complete ownership of its inline styles. The MYHS shadow
// rule is independent and requires no attribute rewrite on theme change.
a.container.style.setProperty("--primary-background-color","#badbad");const afterNative=a.stats().nativeWrites;
r.syncLayers();assert.equal(a.container.style.getPropertyValue("--primary-background-color"),"#badbad");assert.equal(a.stats().nativeWrites,afterNative);
assert.match(layer(a.container).css,/--primary-background-color:#101010 !important/);
const next=a.makeElement("HUI-MASONRY-VIEW");next.attachShadow();a.container.shadowRoot.append(next);
const cardIn=(parent,cls)=>{
 const host=a.makeElement("MYHS-ENTITY-CARD"),card=a.makeElement("HA-CARD"),content=a.makeElement("DIV");content.className=cls;card.append(content);host.attachShadow().append(card);parent.append(host);return {host,card,content};
};
const newCard=cardIn(next.shadowRoot,"content"),newControl=cardIn(next.shadowRoot,"in");
const fixedNav=a.makeElement("MYHS-NAVIGATION-BAR");next.shadowRoot.append(fixedNav);
const excluded=cardIn(fixedNav.attachShadow(),"content");
for(let i=0;i<100;i++)a.navigate("/dashboard/rooms");assert.equal(a.frames.size,1);
a.flushFrames();assert.match(layer(next).css,/animation:none!important;opacity:1!important;transition:none!important/);assert.equal(layer(next).veil,undefined);
assert.equal(a.animations.length,2);
assert(a.animations.some(x=>x.element===newCard.content));assert(a.animations.some(x=>x.element===newControl.content));
assert(a.animations.every(x=>x.element!==newCard.card&&x.element!==newControl.card&&x.element!==excluded.content));
for(const animation of a.animations){
 assert.equal(animation.options.duration,150);assert.equal(animation.options.fill,"none");assert.equal(animation.options.delay,undefined);
 assert.equal(JSON.stringify(animation.frames),JSON.stringify([{translate:"0 2px"},{translate:"0 0px"}]));
}
a.finishTimers();a.flushFrames();assert.equal(a.animations.length,2);
a.navigate();a.flushFrames();assert.equal(a.animations.length,2); // same path, no new animation
a.motion.matches=true;const reducedCard=cardIn(next.shadowRoot,"content");a.navigate("/dashboard/reduced");a.flushFrames();
assert.equal(a.animations.length,2);a.motion.matches=false;
assert.equal(next.shadowRoot.children.some(n=>n["data-myhs-view-transition"]!==undefined),false);
assert.match(layer(a.view).css,/background-attachment:scroll!important/);
a.rotate(true);assert.match(a.props["--lovelace-background"],/landscape\.jpg/);assert.match(layer(a.view).css,/landscape\.jpg/);
const saved=createDevice(db);saved.rotate(true);saved.api.runtime.sync(hass("a"));assert.match(saved.props["--lovelace-background"],/landscape\.jpg/);
r.save({wallpaperScheme:"light"});assert.equal(a.props["--primary-background-color"],"#ffffff");assert.match(a.props["--lovelace-background"],/landscape\.jpg/);
a.os(true);assert.equal(a.props["--primary-background-color"],"#ffffff");
r.save({wallpaperScheme:"dark"});assert.equal(a.props["--primary-background-color"],"#101010");
a.os(false);assert.equal(a.props["--primary-background-color"],"#101010");
r.save({wallpaperScheme:"system"});assert.equal(a.props["--primary-background-color"],"#ffffff");
a.ha.style.setProperty("--primary-background-color","#badbad");r.syncLayers();assert.equal(a.ha.style.getPropertyValue("--primary-background-color"),"#badbad");
r.save({mode:"dark"});assert.equal(a.layout.style.getPropertyValue("animation"),"existing-fade");assert.equal(a.view.style.getPropertyValue("position"),"absolute");assert(!layer(a.view).css.includes("position:fixed!important"));
// Repeated state notifications and native profile changes must not repeatedly rebuild CSS or rewrite DOM attributes.
const many=Object.fromEntries(Array.from({length:550},(_,i)=>["test-variable-"+i,"#abcdef"]));
const fullThemes=JSON.parse(JSON.stringify(themes));
Object.assign(fullThemes["MYHS LOXONE System"].modes.dark,many,{"uix-theme":"do not reapply","uix-root-yaml":"fake YAML definition","card-mod-root":"fake override"});
const fullHass=()=>({...hass("a"),themes:{themes:JSON.parse(JSON.stringify(fullThemes)),theme:"MYHS LOXONE Dark"}});
r.sync(fullHass());assert.equal(a.props["--test-variable-549"],"#abcdef");assert.equal(a.props["--uix-root-yaml"],undefined);assert.equal(a.props["--card-mod-root"],undefined);
const beforeStress=a.stats();
for(let i=0;i<1000;i++){const h=hass("a");h.themes={themes:JSON.parse(JSON.stringify(fullThemes)),theme:i%2?"MYHS LOXONE Light":"MYHS LOXONE Dark",darkMode:!!(i%2)};h.selectedTheme={theme:h.themes.theme};r.sync(h);}
const afterStress=a.stats();assert.equal(afterStress.nativeWrites,beforeStress.nativeWrites);assert.equal(afterStress.ruleWrites,beforeStress.ruleWrites);assert.equal(afterStress.styleWrites,beforeStress.styleWrites);assert.equal(afterStress.events,beforeStress.events);assert.equal(afterStress.frontendWrites,beforeStress.frontendWrites);assert.equal(afterStress.nativeApplies,beforeStress.nativeApplies);assert.equal(afterStress.profileEvents,beforeStress.profileEvents);
// Repeated explicit changes remain bounded with no overlay or visual blocking.
const beforeSwitch=a.stats().nativeWrites;
for(let i=0;i<30;i++)r.save({mode:i%2?"light":"dark"});
assert.equal(a.stats().nativeWrites,beforeSwitch);assert(a.timers.size<=4);
a.finishTimers();assert.equal(layer(a.layout).veil,undefined);
a.motion.matches=true;r.save({mode:"wallpaper",wallpaper:"abstract:aurora"});assert.equal(layer(a.layout).veil,undefined);
r.reset();
// Adopted stylesheet path (modern Safari/Chromium) is updated in place,
 // not just after a fresh view mounts.
const modern=createDevice({},true), mr=modern.api.runtime;
modern.ha.hass=hass("a");mr.sync(modern.ha.hass);
const adoptedRule=mr.shadowLayers.get(modern.container).adopted;
assert(modern.container.shadowRoot.adoptedStyleSheets.includes(adoptedRule));
mr.save({mode:"dark"});assert.equal(modern.ha.hass.themes.darkMode,true);
assert.match(adoptedRule.css,/--primary-background-color:#101010 !important/);
mr.save({mode:"light"});assert.equal(mr.shadowLayers.get(modern.container).adopted,adoptedRule);
assert.match(adoptedRule.css,/--primary-background-color:#ffffff !important/);
assert.equal(modern.container.shadowRoot.adoptedStyleSheets.length,1);
// Full native Auto/Light/Dark loop, no event sent by MYHS and isolated devices.
const phone=createDevice(), tablet=createDevice();
for(const d of [phone,tablet]){d.ha.hass=hass("same-account");d.api.runtime.sync(d.ha.hass);}
const pr=phone.api.runtime,tr=tablet.api.runtime;
pr.save({mode:"dark"});assert.equal(phone.ha.hass.selectedTheme.theme,"MYHS LOXONE System");assert.equal(phone.ha.hass.selectedTheme.dark,true);assert.equal(phone.ha.hass.themes.darkMode,true);
assert.equal(tablet.ha.hass.selectedTheme.dark,undefined);assert.equal(tr.prefs.mode,"system");assert.equal(tablet.stats().nativeApplies,0);assert.equal(tablet.storage.selectedTheme,undefined);
pr.save({mode:"system"});assert.equal(phone.ha.hass.selectedTheme.dark,undefined);assert.equal(Object.hasOwn(JSON.parse(phone.storage.selectedTheme),"dark"),false);
pr.save({mode:"wallpaper",wallpaper:"abstract:aurora",wallpaperScheme:"dark"});assert.equal(phone.ha.hass.selectedTheme.theme,"MYHS LOXONE Wallpaper");assert.equal(phone.ha.hass.selectedTheme.dark,true);
pr.save({wallpaperScheme:"light"});assert.equal(phone.ha.hass.selectedTheme.dark,false);
const beforeNative=phone.stats().nativeApplies;
phone.chooseNative({dark:undefined});phone.finishTimers();assert.equal(pr.prefs.mode,"wallpaper");assert.equal(pr.prefs.wallpaperScheme,"system");assert.equal(pr.prefs.wallpaper,"abstract:aurora");assert.equal(phone.stats().nativeApplies,beforeNative+1);
phone.chooseNative({theme:"MYHS LOXONE System",dark:true});phone.finishTimers();assert.equal(pr.prefs.mode,"dark");assert.equal(phone.stats().nativeApplies,beforeNative+2);
assert.equal(tablet.ha.hass.selectedTheme.dark,undefined);
const explicit=phone.stats().nativeApplies;pr.save({mode:"dark"});assert.equal(phone.stats().nativeApplies,explicit+1); // explicit press re-applies once even if selected
const fallback=createDevice();fallback.ha.hass=hass("fallback");fallback.ha._applyTheme=undefined;fallback.api.runtime.sync(fallback.ha.hass);fallback.api.runtime.save({mode:"dark"});assert.equal(fallback.ha.hass.themes.darkMode,true);assert.equal(fallback.stats().nativeApplies,0);assert.equal(fallback.storage.selectedTheme,undefined);
const pixels=new Uint8ClampedArray(Array.from({length:50},()=>[36,90,200,255]).flat());const c=a.api.accentFromPixels(pixels);assert.match(c,/^#[a-f0-9]{6}$/);assert(parseInt(c.slice(5,7),16)>parseInt(c.slice(1,3),16));assert.equal(a.api.accentFromPixels(new Uint8ClampedArray([216,216,216,255])),"");
assert.equal(a.api.parsePrefs('{"mode":"bad","headerColor":"url(evil)"}').mode,"system");
assert.equal(a.api.parsePrefs('{"mode":"bad","headerColor":"url(evil)"}').headerColor,"");
assert.equal(a.api.ink("#000000"),"#ffffff");assert.equal(a.api.ink("#ffffff"),"#000000");
const Card=a.defs.get("myhs-appearance-card"),card=new Card("custom");card.setConfig({title:"Darstellung"});assert(card.shadowRoot.children.length);const editor=Card.getConfigElement();editor.setConfig({title:"Darstellung"});assert(editor.shadowRoot.children.length);
console.log("PASS: system default/OS switch, device and user isolation, independent custom/theme/automatic wallpaper colors, wallpaper theme, neutral header, reset, invalid prefs, color extraction and visual editor registration, server variant resolution, rotation/reload, wallpaper system/light/dark, fixed layer and restoration, atomic live CSS, native local apply, Auto/Light/Dark profile sync, wallpaper scheme, no server settheme event, two-device isolation and safe fallback, nested HA shell, no observer, 1000 cloned HA updates/native profile changes, bounded navigation scheduling, no veils, steady glass/view opacity, 150ms foreground-only movement without delay, fixed nav and reduced-motion protection, restoration.");
