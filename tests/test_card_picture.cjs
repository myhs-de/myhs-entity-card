const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
class N{constructor(t){this.tag=t;this.a={};this.l={};this.style={};this.children=[];}
  get firstChild(){return this.children[0]}get src(){return this.a.src}set src(v){this.a.src=v}getAttribute(k){return this.a[k]??null}setAttribute(k,v){this.a[k]=v}
  addEventListener(k,f){this.l[k]=f}replaceChildren(...x){this.children=x}}
let now=1000;const timers=[],def=new Map(),D=class extends Date{static now(){return now}};
const sb={HTMLElement:class{},Date:D,document:{createElement:t=>new N(t)},window:{addEventListener(){}},customElements:{get:k=>def.get(k),define:(k,v)=>def.set(k,v)},console:{info(){}},setTimeout:(f,ms)=>{timers.push([f,ms]);return timers.length},clearTimeout(){}};
vm.createContext(sb);vm.runInContext(fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8"),sb);
const C=def.get("myhs-media-player-card"),card=Object.create(C.prototype),h={hassUrl:v=>"http://ha"+v};
let list=["/local.jpg","/proxy.jpg"];
Object.assign(card,{_e:{icon:new N("div")},_c:{},_hass:h,isConnected:true});
card._update=()=>{const p=card._picture(list,h);if(p)card._icon("img",{src:p});else card._icon("ha-icon",{icon:"mdi:music"});};
const el=()=>card._e.icon.firstChild;
card._update();assert.equal(el().src,"http://ha/local.jpg");
const first=el();first.l.error();assert.equal(el().src,"http://ha/proxy.jpg");
first.l.error();assert.equal(el().src,"http://ha/proxy.jpg");           // late event of a replaced element is ignored
el().l.error();assert.equal(el().tag,"ha-icon");assert.equal(el().icon,"mdi:music");
list=["/next.jpg"];card._update();assert.equal(el().src,"http://ha/next.jpg"); // new track loads at once
list=["/local.jpg"];card._update();assert.equal(el().tag,"ha-icon");
assert.equal(timers.at(-1)[1],5050);now+=5050;timers.at(-1)[0]();assert.equal(el().src,"http://ha/local.jpg");
el().l.error();assert.equal(el().tag,"ha-icon");assert.equal(timers.at(-1)[1],30050);
console.log("PASS: broken card pictures fall back to the next picture or the icon and are retried.");
