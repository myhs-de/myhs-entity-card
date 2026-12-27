const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
class E {
 constructor(tag=""){this.localName=tag;this.children=[];this.attributes={};this.events=[];this.isConnected=true;this.style={setProperty:(k,v)=>this.style[k]=v};this.scrollLeft=0;}
 attachShadow(){return this.shadowRoot=new E("shadow");}
 getElementById(id){this.nodes??={};return this.nodes[id]??=new E("div");}
 setAttribute(k,v){this.attributes[k]=String(v)} getAttribute(k){return this.attributes[k]??null;}
 append(...nodes){for(const node of nodes)node.parentNode=this;this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 querySelector(sel){return this.children.find(x=>sel[0]==="."&&String(x.className).split(" ").includes(sel.slice(1)))||null}
 addEventListener(k,f){this["on"+k]=f}
 dispatchEvent(e){this.events.push(e);return true;}
}
const defs=new Map(),sb={HTMLElement:E,window:{addEventListener(){},dispatchEvent(){},customIcons:{local:{}}},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},document:{createElement:t=>new E(t)},console:{info(){},error(){}},CustomEvent:class{constructor(type,opts){this.type=type;Object.assign(this,opts)}},Event:class{constructor(type,opts){this.type=type;Object.assign(this,opts)}},setTimeout,clearTimeout,setInterval,clearInterval};
vm.createContext(sb);vm.runInContext(fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8"),sb);
const C=defs.get("myhs-weather-card");
const card=new C(),calls=[],stops=[];
const weather={entity_id:"weather.test",state:"sunny",attributes:{temperature:12.8,temperature_unit:"°C",apparent_temperature:10.1,supported_features:3,precipitation_unit:"mm",friendly_name:"Wetter",attribution:"Test provider"}};
const temp={entity_id:"sensor.outside",state:"13.4",attributes:{unit_of_measurement:"°C"}},feels={entity_id:"sensor.feels",state:"11.1",attributes:{unit_of_measurement:"°C"}};
const getH=(s={})=>({...s,states:{...{"weather.test":weather,"sensor.outside":temp,"sensor.feels":feels},...s.states},locale:{language:"de-DE"},config:{unit_system:{temperature:"°C"},time_zone:"Europe/Berlin"},formatEntityState:s=>s.state==="sunny"?"Sonnig":s.state,connection:s.connection||connection});
const connection={subscribeMessage:async(fn,m)=>{calls.push({fn,m});return ()=>stops.push(m.forecast_type)}};
const config={name:"Zuhause",entity:"weather.test",temperature_entity:"sensor.outside",feels_like_entity:"sensor.feels",forecast_type:"hourly",hourly_count:4,forecast_action:{action:"navigate",navigation_path:"#details"}};
const tick=()=>new Promise(r=>setTimeout(r,0));
(async()=>{
 card.setConfig(config);card.hass=getH();await tick();
 assert.equal(card._e.number.textContent,"13");assert.equal(card._e.unit.textContent,"°C");assert.equal(card._e.condition.textContent,"Sonnig");assert.equal(card._e.icon.attributes.icon,"local:sun");assert.equal(card._e["feels-value"].textContent,"11°C");
 assert.equal(calls.length,1);assert.equal(calls[0].m.type,"weather/subscribe_forecast");assert.equal(calls[0].m.forecast_type,"hourly");
 const forecast=[{datetime:"2026-12-27T13:00:00+00:00",temperature:3,condition:"rainy",precipitation_probability:0},{datetime:"2026-12-27T12:00:00+00:00",temperature:2,condition:"sunny",precipitation_probability:70},{datetime:"bad",temperature:90}];
 calls[0].fn({type:"hourly",forecast});
 const row=card._e.data.children[0];assert.equal(row.className,"hourly");assert.equal(row.children.length,2);assert.equal(row.children[0].children[0].textContent,"13:00");assert.equal(row.children[0].children[2].textContent,"2°C");assert.equal(row.children[1].children.at(-1).textContent,"0 %");
 card._e.details.onclick();assert.equal(card.events.at(-1).detail.config.tap_action.navigation_path,"#details");card._e.feels.onclick();assert.equal(card.events.at(-1).detail.config.entity,"sensor.feels");
 card.hass=getH({states:{"sensor.outside":{...temp,state:"unavailable"}}});assert.equal(card._e.number.textContent,"13");assert.equal(calls.length,1);
 card._e.tabs.children.find(x=>x.textContent==="Täglich").onclick();await tick();
 assert.equal(stops[0],"hourly");assert.equal(calls.length,2);assert.equal(calls[1].m.forecast_type,"daily");
 calls[0].fn({type:"hourly",forecast});assert.equal(card._forecast,null);
 calls[1].fn({type:"daily",forecast:[{datetime:"2026-12-28T07:00:00+00:00",temperature:4,templow:-2,condition:"cloudy",precipitation:1.5}]});
 const d=card._e.data.children[0];assert.equal(d.className,"daily");assert.equal(d.children[0].children[2].children[0].textContent,"-2°C / ");assert.equal(d.children[0].children[3].textContent,"1,5 mm");
 card.hass=getH({states:{"weather.test":{...weather,state:"unavailable"},"sensor.outside":{...temp,state:"unavailable"}}});assert.equal(card._e.number.textContent,"–");assert.equal(card._e.unit.textContent,"");assert.equal(card._status,"unavailable");assert.equal(stops[1],"daily");
 card.hass=getH({states:{"weather.test":{...weather,attributes:{...weather.attributes,supported_features:1}}}});await tick();assert.equal(card._mode,"daily");assert.equal(card._e.tabs.hidden,true);assert.equal(calls.length,3);
 card.disconnectedCallback();assert.equal(stops.at(-1),"daily");
 card.connectedCallback();await tick();assert.equal(calls.length,4);card.disconnectedCallback();
 assert(C.getConfigForm().schema.some(s=>s.name==="temperature_entity"));assert.throws(()=>card.setConfig({entity:"sensor.test"}));
 const fail=new C();fail.setConfig(config);fail.hass=getH({connection:{subscribeMessage:async()=>{throw Error("unsupported");}}});await tick();assert.equal(fail._status,"unavailable");assert.equal(fail._e.data.children[1].textContent,"Erneut versuchen");fail.disconnectedCallback();
 assert.equal(vm.runInContext('myhsWeatherNumber(0)',sb),0);assert.equal(vm.runInContext('myhsWeatherNumber("")',sb),null);
 console.log("PASS: live station temperature, weather conditions, alternate sensors and fallback, locale/timezone, zero rainfall, hourly/daily mode, subscriptions and cleanup, missing data, retry, forecast and sensor navigation, visual-editor form.");
})().catch(e=>{console.error(e);process.exit(1)});
