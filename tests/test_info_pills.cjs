const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
class E {
 constructor(tag=""){this.localName=tag;this.children=[];this.attributes={};this.events=[];this.isConnected=true;this.style={setProperty:(k,v)=>this.style[k]=v};this.classes=new Set();this.classList={toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k),contains:k=>this.classes.has(k)};this.scrollLeft=0;}
 attachShadow(){return this.shadowRoot=new E("shadow");}
 getElementById(id){this.nodes??={};return this.nodes[id]??=new E("div");}
 setAttribute(k,v){this.attributes[k]=String(v)} getAttribute(k){return this.attributes[k]??null;}
 append(...nodes){for(const node of nodes)node.parentNode=this;this.children.push(...nodes)}
 prepend(...nodes){for(const n of nodes)n.parentNode=this;this.children.unshift(...nodes)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(c=>c!==this)}
 addEventListener(k,f){this["on"+k]=f}
 dispatchEvent(e){this.events.push(e);return true;}
}
const defs=new Map([["ha-form",E]]),b={HTMLElement:E,window:{addEventListener(){},dispatchEvent(){},customIcons:{local:{}}},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},document:{createElement:t=>new E(t)},console:{info(){},error(){}},CustomEvent:class{constructor(type,opts){this.type=type;Object.assign(this,opts)}},Event:class{constructor(type,opts){this.type=type;Object.assign(this,opts)}},setTimeout,clearTimeout,setInterval,clearInterval};
vm.createContext(b);vm.runInContext(fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8"),b);
const weather={entity_id:"weather.test",state:"sunny",attributes:{temperature:12.8,temperature_unit:"°C",friendly_name:"Wetter"}},sensor={entity_id:"sensor.outside",state:"13.4",attributes:{unit_of_measurement:"°C"}},news={entity_id:"sensor.news",state:"2",attributes:{title:"Neue Nachricht",friendly_name:"News"}};
const hass={states:{"weather.test":weather,"sensor.outside":sensor,"sensor.news":news},locale:{language:"de-DE"},config:{unit_system:{temperature:"°C"}},formatEntityState:s=>s.state==="sunny"?"Sonnig":s.state};
const card=new (defs.get("myhs-info-pills-card"))();
const pills=[{name:"Wetter",entity:"weather.test",mode:"weather",value_entity:"sensor.outside",decimals:0,show_condition:true,tap_action:{action:"navigate",navigation_path:"#weather"}},{name:"News",entity:"sensor.news",mode:"attribute",attribute:"title",icon:"local:bubble-chat",tap_action:{action:"navigate",navigation_path:"#news"}},{entity:"sensor.missing",mode:"state",hide_unavailable:true},{name:"Info",mode:"custom",value:"Hallo",tap_action:{action:"none"}}];
card.setConfig({pills});assert.equal(card.style["--pill-height"],"40px");assert.equal(card.style["--pill-top"],"0px");
card.setConfig({pills,layout:"scroll",height:44,top_spacing:14,haptic:false});card.hass=hass;
assert.equal(card.style["--pill-height"],"44px");assert.equal(card.style["--pill-top"],"14px");
assert.equal(card._entries.length,4);assert.equal(card._entries[0].value.textContent,"13°C");assert.equal(card._entries[0].condition.textContent,"Sonnig");assert.equal(card._entries[0].icon.attributes.icon,"local:sun");assert.equal(card._entries[1].value.textContent,"Neue Nachricht");assert(card._entries[2].b.hidden);assert(card._entries[3].b.disabled);
card._entries[0].b.onclick({stopPropagation(){}});assert.equal(card.events.at(-1).detail.config.tap_action.navigation_path,"#weather");
card._entries[1].b.onclick({stopPropagation(){}});assert.equal(card.events.at(-1).detail.config.tap_action.navigation_path,"#news");
const btn=card._entries[0].b;
card.hass={...hass,states:{...hass.states,"sensor.outside":{...sensor,state:"unavailable"},"weather.test":{...weather,state:"rainy",attributes:{...weather.attributes,temperature:8.2}}}};
assert.equal(card._entries[0].value.textContent,"8°C");assert.equal(card._entries[0].b,btn);assert.equal(card._entries[0].icon.attributes.icon,"local:umbrella-open");
card.hass={...hass,states:{}};assert.equal(card._entries[0].value.textContent,"–");
assert.equal(card.getGridOptions().columns,12);assert.throws(()=>card.setConfig({pills:[null]}));
assert.equal(vm.runInContext('myhsPillColor("invalid:color")',b),"var(--primary-text-color)");
assert.equal(vm.runInContext('myhsPillColor("#ffaa00")',b),"#ffaa00");
(async()=>{
 const editor=new (defs.get("myhs-info-pills-editor"))();
 editor.setConfig({type:"custom:myhs-info-pills-card",pills:pills.slice(0,2)});editor.hass=hass;await new Promise(r=>setTimeout(r,0));
 assert.equal(editor._forms.length,3);
 assert.equal(editor._forms[0].data.height,40);assert.equal(editor._forms[0].data.top_spacing,0);
 const spacing=editor._forms[0].schema.find(x=>x.name==="top_spacing").selector.number;
 assert.equal(spacing.mode,"slider");assert.equal(spacing.min,0);assert.equal(spacing.max,48);
 editor._forms[0]["onvalue-changed"]({stopPropagation(){},detail:{value:{...editor._forms[0].data,top_spacing:19}}});
 assert.equal(editor.events.at(-1).detail.config.top_spacing,19);assert(editor._forms[1].schema.some(x=>x.name==="value_entity"));assert(!editor._forms[1].schema.some(x=>x.name==="attribute"));
 assert(editor._forms[2].schema.some(x=>x.name==="attribute"));assert(!editor._forms[2].schema.some(x=>x.name==="value_entity"));
 editor._move(0,1);assert.equal(editor.events.at(-1).detail.config.pills[0].name,"News");await new Promise(r=>setTimeout(r,0));
 const before=editor._c.pills.length;editor._root.children.at(-2).onclick();assert.equal(editor._c.pills.length,before+1);
 await new Promise(r=>setTimeout(r,0));editor._root.children[1].children[0].children.at(-1).onclick();assert.equal(editor._c.pills.length,before);
 await new Promise(r=>setTimeout(r,0));
 // Changing the selected mode rebuilds conditional fields and preserves unknown data.
 const form=editor._forms[1],data={...form.data,mode:"custom",value:"custom text"};
 form["onvalue-changed"]({stopPropagation(){},detail:{value:data}});await new Promise(r=>setTimeout(r,0));assert(editor._forms[1].schema.some(x=>x.name==="value"));assert(!editor._forms[1].schema.some(x=>x.name==="value_entity"));
 console.log("PASS: live weather and fallback, news attribute, visibility, navigation, icon selection, visual editor conditional fields, add/remove/reorder.");
})().catch(e=>{console.error(e);process.exit(1)});
