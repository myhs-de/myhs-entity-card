const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
class E {constructor(tag="host"){this.tagName=tag.toUpperCase();this.children=[];this.className="";this.attributes={};this.events=[];this.isConnected=true;}
  append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x} setAttribute(k,v){this.attributes[k]=v} addEventListener(k,v){this["on"+k]=v} dispatchEvent(e){this.events.push(e)} getElementById(id){this.nodes??={};return this.nodes[id]??=new E("div");}}
class H extends E {attachShadow(){this.shadowRoot=new E("shadow");return this.shadowRoot}}
const def=new Map(),sandbox={HTMLElement:H,CustomEvent:class{constructor(type,opts){this.type=type;Object.assign(this,opts)}},document:{createElement:t=>new E(t)},window:{addEventListener(){}},customElements:{get:k=>def.get(k),define:(k,v)=>def.set(k,v)},console:{info(){},warn(){}},setTimeout,clearTimeout,setInterval,clearInterval};
vm.createContext(sandbox);const code=fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8");vm.runInContext(code,sandbox);
const C=def.get("myhs-popup-toolbar-card"),card=new C(),calls=[],stops=[];
const power={type:"template",icon:"mdi:power",tap_action:{action:"perform-action",perform_action:"light.toggle",target:{entity_id:"light.a"}},hold_action:{action:"more-info"}};
const cond={type:"conditional",conditions:[{condition:"or",conditions:[{condition:"state",entity:"light.a",state:"on"},{condition:"and",conditions:[{condition:"state",entity:"light.b",state_not:["off","unavailable"]}]}]}],chip:{type:"template",icon:"mdi:snowflake",tap_action:{action:"navigate",navigation_path:"#test"}}};
const text={type:"template",entity:"light.a",content:"{{ 100 }}%",tap_action:{action:"none"}};
const css="{% if is_state('light.a','on') %}.chip-container>:nth-child(1){--color:green}{% endif %}";
const h={states:{"light.a":{state:"off"},"light.b":{state:"off"}},connection:{subscribeMessage:async(fn,m)=>{calls.push(m);fn({result:m.template===css?".chip-container>:nth-child(1){--color:green}":"100%"});return ()=>stops.push(m.template)}}};
(async()=>{
 card.setConfig({chips:[power,cond,text],toolbar_style:css});card.hass=h;await new Promise(r=>setTimeout(r,0));
 assert.equal(card._buttons[1].button.hidden,true);assert.equal(card._buttons[2].text.textContent,"100%");assert.equal(calls.length,2);
 assert(card._themeStyle.textContent.includes("--color:green"));
 card._buttons[0].button.onclick({stopPropagation(){}});assert.equal(card.events.at(-1).detail.config.tap_action.perform_action,"light.toggle");
 card.hass={...h,states:{...h.states,"light.a":{state:"on"}}};assert.equal(card._buttons[1].button.hidden,false);
 card._buttons[1].button.onclick({stopPropagation(){}});assert.equal(card.events.at(-1).detail.config.tap_action.navigation_path,"#test");
 card._buttons[0].button.onpointerdown({button:0,clientX:0,clientY:0});await new Promise(r=>setTimeout(r,520));card._buttons[0].button.onpointerup();card._buttons[0].button.onclick({stopPropagation(){}});assert.equal(card.events.at(-1).detail.action,"hold");
 card.disconnectedCallback();assert.equal(stops.length,2);
 sandbox.window.customIcons={local:{}};
 const central=new C();central.setConfig({toolbar_layout:"central",chips:[{type:"template",icon:"mdi:lightbulb-off-outline",tap_action:power.tap_action},cond]});
 assert.equal(central.attributes["central-layout"],"true");
 assert.equal(central._buttons[0].button.children[0].attributes.icon,"local:lightbulb-3-off");
 central._buttons[0].button.onclick({stopPropagation(){}});
 assert.equal(central.events.at(-1).detail.config.tap_action.perform_action,"light.toggle");
 const inherited=new C();inherited.parentNode={localName:"myhs-popup-flaeche",getAttribute:()=>"central"};
 inherited.setConfig({toolbar_layout:"equal",chips:[power]});assert.equal(inherited.attributes["central-layout"],"true");
 inherited.setConfig({toolbar_layout:"joined",chips:[power]});assert.equal(inherited.attributes["central-layout"],"false");

 assert(code.includes("place-content:center!important;place-items:center!important"));assert(code.includes("--k-name-d:var(--myhs-card-title-size,18px)!important;--k-btn-d:var(--myhs-card-control-size,44px)!important;--k-klein:var(--myhs-card-secondary-size,14px)!important"));
 console.log("PASS: native button geometry rules, original action payloads, hold action, nested state conditions, live template results and unsubscribe.");
})().catch(e=>{console.error(e);process.exit(1)});
