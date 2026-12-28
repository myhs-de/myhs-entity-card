const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').resolve(__dirname,'../dist/myhs-entity-card.js'),'utf8');
const feature=source.slice(source.indexOf('/* MYHS Appearance — independent client preferences; no backend theme writes. */'));
const instrumented=feature.replace(/\}\)\(\);\s*$/,'window.testAPI={runtime,makeTheme,accentFromPixels,ink,parsePrefs,serverItems,variantUrl};})();');
const db={};
function createDevice(storage={}){
 const defs=new Map(), listeners={}, mediaListeners=[], props={};
 class Element{constructor(tag){this.tagName=tag;this.nodeType=1;this.children=[];this.handlers={};const values=new Map();this.style={cssText:"",setProperty:(k,v,p="")=>values.set(k,[String(v),p]),getPropertyValue:k=>values.get(k)?.[0]||"",getPropertyPriority:k=>values.get(k)?.[1]||"",removeProperty:k=>values.delete(k)};if(tag==="style"){const css={setProperty:(k,v)=>props[k]=v,removeProperty:k=>delete props[k]};this.sheet={cssRules:[{style:css}],insertRule(){}};Object.defineProperty(this,"textContent",{set(v){if(v==="")for(const k of Object.keys(props))delete props[k];}});}}
 append(...args){this.children.push(...args)} animate(frames,options){this.animationOptions=options;return {finished:new Promise(()=>{}),cancel:()=>{this.cancelled=true}}} remove(){this.removed=true} querySelectorAll(){return this.children.flatMap(n=>[n,...(n.querySelectorAll?.()||[])])} replaceChildren(...args){this.children=args} setAttribute(k,v){this[k]=v} addEventListener(k,v){this.handlers[k]=v} attachShadow(){return this.shadowRoot=new Element("shadow")} dispatchEvent(e){this.handlers[e.type]?.(e)}
 }
 const ha=new Element("HOME-ASSISTANT"),view=new Element("HUI-VIEW-BACKGROUND");ha.attachShadow().append(view);view.attachShadow();view.style.setProperty("position","absolute");
 const container=new Element("HUI-VIEW-CONTAINER"),layout=new Element("HUI-SECTIONS-VIEW");ha.shadowRoot.append(container);container.attachShadow().append(layout);layout.attachShadow();layout.style.setProperty("animation","existing-fade");
 const doc={querySelectorAll:()=>[ha],head:new Element("head"),body:new Element("body"),createElement:tag=>defs.has(tag)?new(defs.get(tag))():new Element(tag)};
 const media={matches:false,addEventListener:(e,fn)=>mediaListeners.push(fn)},orientationListeners=[],orientation={matches:false,addEventListener:(e,fn)=>orientationListeners.push(fn)};
 const motion={matches:false};
 const w={document:doc,customCards:[],matchMedia:q=>q.includes("orientation")?orientation:q.includes("reduced-motion")?motion:media,addEventListener:(e,fn)=>listeners[e]=fn,dispatchEvent(){}};
 let observer;class Observer {constructor(callback){this.callback=callback;observer=this} observe(){} disconnect(){}}
 const box={window:w,HTMLElement:Element,MutationObserver:Observer,document:doc,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{origin:"http://example.test"},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},URL,CustomEvent:class{constructor(type,opts){this.type=type;Object.assign(this,opts);}},console};
 vm.createContext(box);vm.runInContext(instrumented,box);
 return {api:w.testAPI,defs,props,storage,ha,view,container,layout,makeElement:tag=>new Element(tag),mutation:records=>observer.callback(records),motion,rotate(wide){orientation.matches=wide;orientationListeners.forEach(fn=>fn());},os(dark){media.matches=dark;mediaListeners.forEach(fn=>fn());}};
}
const themes={"MYHS LOXONE System":{modes:{light:{"primary-background-color":"#ffffff","myhs-navigation-accent":"#2244cc"},dark:{"primary-background-color":"#101010","myhs-navigation-accent":"#88ff77"}}},"MYHS LOXONE Light":{"primary-background-color":"#ffffff"},"MYHS LOXONE Dark":{"primary-background-color":"#101010"},"MYHS LOXONE Wallpaper":{modes:{light:{"primary-background-color":"#ffffff"},dark:{"primary-background-color":"#101010"}}}};
const hass=id=>({user:{id},themes:{themes,theme:"MYHS LOXONE System"},selectedTheme:{theme:"MYHS LOXONE System"}});
const a=createDevice(db),r=a.api.runtime;
r.sync(hass("a"));assert.equal(r.prefs.mode,"system");assert.equal(a.props["--primary-background-color"],"#ffffff");
a.os(true);assert.equal(a.props["--primary-background-color"],"#101010");
r.save({mode:"light"});assert.equal(a.props["--primary-background-color"],"#ffffff");
r.save({headerSource:"custom",headerColor:"#03a9f4",navbarSource:"custom",navbarColor:"#ff5500"});
assert.equal(a.props["--myhs-appearance-header-accent"],"#03a9f4");assert.equal(a.props["--myhs-appearance-navbar-accent"],"#ff5500");
r.save({mode:"wallpaper",wallpaper:"abstract:aurora",headerSource:"auto",navbarSource:"custom"});
assert.equal(a.props["--myhs-appearance-header-accent"],"#8ac9d3");assert.equal(a.props["--myhs-appearance-navbar-accent"],"#ff5500");assert.match(a.props["--lovelace-background"],/radial-gradient/);
r.save({wallpaper:"abstract:ember",navbarSource:"theme"});assert.equal(a.props["--myhs-appearance-header-accent"],"#eda299");assert.equal(a.props["--myhs-appearance-navbar-accent"],"var(--myhs-navbar-accent,var(--myhs-navigation-accent,#8DFF70))");
r.save({header:"accent"});assert.equal(a.props["--myhs-appearance-header-bg"],undefined);
r.save({mode:"system"});assert.equal(a.props["--myhs-appearance-header-bg"],"#88ff77");
const again=createDevice(db);again.api.runtime.sync(hass("a"));assert.equal(again.api.runtime.prefs.header,"accent");
const newDevice=createDevice();newDevice.api.runtime.sync(hass("a"));assert.equal(newDevice.api.runtime.prefs.mode,"system");assert.equal(newDevice.api.runtime.prefs.header,"neutral");
r.sync(hass("different-user"));assert.equal(r.prefs.mode,"system");assert.equal(r.prefs.header,"neutral");
r.sync(hass("a"));assert.equal(r.prefs.header,"accent");r.reset();assert.equal(r.prefs.mode,"system");assert.equal(r.prefs.headerSource,"auto");assert.equal(r.prefs.navbarSource,"auto");
const variants={portrait:"/local/wallpapers/city/cities-01%20-%20Los%20Angeles%20-%20portrait.jpg",landscape:"/local/wallpapers/city/cities-01%20-%20Los%20Angeles%20-%20landscape.jpg"};
const city=a.api.serverItems([{id:"cities/cities-01 - los angeles",name:"Los Angeles",category:"cities",variants}])[0];
assert(city);assert.equal(a.api.serverItems([{id:"bad",category:"cities",variants:{portrait:"https://another.test/a.jpg"}}]).length,0);
r.serverImages=[city];r.save({mode:"wallpaper",wallpaper:city.id,variants:city.variants});
assert.match(a.props["--lovelace-background"],/portrait\.jpg/);
assert.equal(a.ha.style.getPropertyValue("--primary-background-color"),"#101010");
assert.equal(a.view.style.getPropertyValue("position"),"fixed");
assert.equal(a.layout.style.getPropertyValue("animation"),"none");
assert.equal(a.container.style.getPropertyValue("--primary-background-color"),"#101010");
const veil=r.liveLayers.get(a.layout).veil;
assert(veil);assert.equal(veil.element.animationOptions.delay,150);assert.equal(veil.element.animationOptions.duration,150);assert.equal(veil.element.animationOptions.easing,"ease-out");
const sameVeil=r.liveLayers.get(a.layout).veil;r.syncLayers();assert.equal(r.liveLayers.get(a.layout).veil,sameVeil);
// HA rewrites the theme wrapper during navigation; reconcile without a refresh.
a.container.style.setProperty("--primary-background-color","#badbad");a.mutation([{type:"attributes",target:a.container}]);assert.equal(a.container.style.getPropertyValue("--primary-background-color"),"#101010");
// A newly mounted view gets the stable wallpaper and veil before the timer.
const next=a.makeElement("HUI-MASONRY-VIEW");next.attachShadow();a.container.shadowRoot.append(next);a.mutation([{type:"childList",addedNodes:[next],removedNodes:[]}]);assert.equal(next.style.getPropertyValue("animation"),"none");assert(r.liveLayers.get(next).veil);
assert.equal(a.view.style.getPropertyValue("background-attachment"),"scroll");
a.rotate(true);assert.match(a.props["--lovelace-background"],/landscape\.jpg/);assert.match(a.view.style.getPropertyValue("background-image"),/landscape\.jpg/);
const saved=createDevice(db);saved.rotate(true);saved.api.runtime.sync(hass("a"));assert.match(saved.props["--lovelace-background"],/landscape\.jpg/);
r.save({wallpaperScheme:"light"});assert.equal(a.props["--primary-background-color"],"#ffffff");assert.match(a.props["--lovelace-background"],/landscape\.jpg/);
a.os(true);assert.equal(a.props["--primary-background-color"],"#ffffff");
r.save({wallpaperScheme:"dark"});assert.equal(a.props["--primary-background-color"],"#101010");
a.os(false);assert.equal(a.props["--primary-background-color"],"#101010");
r.save({wallpaperScheme:"system"});assert.equal(a.props["--primary-background-color"],"#ffffff");
a.ha.style.setProperty("--primary-background-color","#badbad");r.syncLayers();assert.equal(a.ha.style.getPropertyValue("--primary-background-color"),"#ffffff");
r.save({mode:"dark"});assert.equal(a.layout.style.getPropertyValue("animation"),"existing-fade");assert.equal(a.view.style.getPropertyValue("position"),"absolute");assert.equal(a.view.style.getPropertyValue("background-image"),"");
a.motion.matches=true;r.save({mode:"wallpaper",wallpaper:"abstract:aurora"});assert.equal(r.liveLayers.get(a.layout).veil,null);
r.reset();
const pixels=new Uint8ClampedArray(Array.from({length:50},()=>[36,90,200,255]).flat());const c=a.api.accentFromPixels(pixels);assert.match(c,/^#[a-f0-9]{6}$/);assert(parseInt(c.slice(5,7),16)>parseInt(c.slice(1,3),16));assert.equal(a.api.accentFromPixels(new Uint8ClampedArray([216,216,216,255])),"");
assert.equal(a.api.parsePrefs('{"mode":"bad","headerColor":"url(evil)"}').mode,"system");
assert.equal(a.api.parsePrefs('{"mode":"bad","headerColor":"url(evil)"}').headerColor,"");
assert.equal(a.api.ink("#000000"),"#ffffff");assert.equal(a.api.ink("#ffffff"),"#000000");
const Card=a.defs.get("myhs-appearance-card"),card=new Card("custom");card.setConfig({title:"Darstellung"});assert(card.shadowRoot.children.length);const editor=Card.getConfigElement();editor.setConfig({title:"Darstellung"});assert(editor.shadowRoot.children.length);
console.log("PASS: system default/OS switch, device and user isolation, independent custom/theme/automatic wallpaper colors, wallpaper theme, neutral header, reset, invalid prefs, color extraction and visual editor registration, server variant resolution, rotation/reload, wallpaper system/light/dark, fixed layer and restoration, immediate HA theme-wrapper reconciliation, original 150ms + 150ms transition, wallpaper backdrop-safe veil, reduced motion and transition restoration.");
