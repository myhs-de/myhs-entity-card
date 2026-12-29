const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8"),defs=new Map();
const sb={window:{addEventListener(){},customIcons:{local:{}}},HTMLElement:class{},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},console:{info(){}},setTimeout,clearTimeout,setInterval,clearInterval};
function node(tag){
 const classes=new Set();
 return {localName:tag,classList:{contains:k=>classes.has(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)},set className(value){classes.clear();for(const k of value.split(/\s+/))classes.add(k);},get className(){return [...classes].join(" ");},attrs:{},style:{},setAttribute(k,v){this.attrs[k]=v},children:[],replaceChildren(...nodes){this.children=nodes;},set textContent(value){this._text=value;this.children=[];},get textContent(){return this.children.length?this.children.map(n=>n.textContent||"").join(""):this._text||"";}};
}
sb.document={createElement:node};
vm.createContext(sb);vm.runInContext(source,sb);
const Card=defs.get("myhs-climate-card"),card=new Card();
card._c={...vm.runInContext("myhsIconDefaults(KachelKlima.defaults)",sb),show_action:true};
assert.equal(card._c.heat_icon,"mdi:fire");assert.equal(card._c.ok_icon,"mdi:check-circle");
card._e={name:node("div"),state:node("div")};
const state=action=>({entity_id:"climate.test",state:"heat",attributes:{current_temperature:20,temperature:22.5,hvac_action:action}});
for(const [action,icon,color] of [["heating","mdi:fire","orange"],["idle","mdi:check-circle","green"],["cooling","mdi:snowflake","blue"]]){
 let mark=card.stateIcon(state(action));assert.equal(mark.icon,icon);assert.equal(mark.color,color);
 card._renderLabels("Heizung Pascal","Komfort",mark);
 assert(card._e.state.classList.contains("myhs-marked"));assert.equal(card._e.state.children.length,2);
 const status=card._e.state.children[0],label=card._e.state.children[1];
 assert.equal(status.icon,icon);assert(status.classList.contains("myhs-state-mark"));assert.equal(label.textContent,"Komfort");
 card.shadowRoot={querySelectorAll:()=>[status]};card._applyReferenceIcons();
 assert.equal(status.icon,icon); // Prevent aliases and masks for the dedicated status mark.
}
card._c.heat_icon="local:flame-2";card._c.ok_icon="local:check-circle-2";assert.equal(card.stateIcon(state("heating")).icon,"mdi:fire");assert.equal(card.stateIcon(state("idle")).icon,"mdi:check-circle");
card._c.heat_icon="local:thermometer";assert.equal(card.stateIcon(state("heating")).icon,"local:thermometer");
card._renderLabels("Heizung Pascal","Aus",undefined);assert(!card._e.state.classList.contains("myhs-marked"));assert.equal(card._e.state.textContent,"Aus");
assert(source.includes(".state.myhs-marked{display:flex;align-items:center;gap:6px;min-width:0}"));
assert(source.includes("width:16px!important;height:16px!important;margin:0!important"));
console.log("PASS: filled climate status icons, legacy selection recovery, custom choices preserved, mark isolation and fixed center slot.");
