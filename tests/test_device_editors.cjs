const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
const defs=new Map(),sb={HTMLElement:class{attachShadow(){return this.shadowRoot={getElementById:()=>({addEventListener(){},setAttribute(){},style:{}})}}},window:{addEventListener(){}},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},console:{info(){}},setTimeout,clearTimeout,CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts.detail;}},getComputedStyle:()=>({getPropertyValue:()=>"1"})};
sb.document={createElement:tag=>new(defs.get(tag)||class{})()};
vm.createContext(sb);vm.runInContext(fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8"),sb);
const plain=v=>JSON.parse(JSON.stringify(v));
const st=(id,state="on",a={})=>({entity_id:id,state,attributes:{friendly_name:id,...a}});
const h={states:{},formatEntityState:s=>String(s.state)+(s.attributes.unit_of_measurement?" "+s.attributes.unit_of_measurement:""),locale:{language:"de"},entities:{},areas:{},devices:{}};
for(const state of [st("sensor.battery","42",{unit_of_measurement:"%",device_class:"battery"}),st("sensor.co2","1400",{unit_of_measurement:"ppm",device_class:"carbon_dioxide"}),st("sensor.temp","21",{unit_of_measurement:"°C",device_class:"temperature"}),st("vacuum.robot","docked",{supported_features:8192|4|8|16,battery_level:75}),st("switch.test"),st("light.test"),st("media_player.test","playing",{source_list:["Radio"]}),st("climate.test","heat",{hvac_modes:["heat","off"],temperature:22}),st("binary_sensor.test"),st("calendar.test"),st("camera.test"),st("timer.test"),st("cover.test"),st("lock.test"),st("alarm_control_panel.test","disarmed"),st("fan.test"),st("update.test","off"),st("person.test","home"),st("select.test","A",{options:["A","B"]})])h.states[state.entity_id]=state;
const allFields=fields=>fields.flatMap(f=>[...(f.name?[f]:[]),...(f.schema?allFields(f.schema):[])]);
const names=schema=>allFields(schema).map(f=>f.name);
const editor=(type,cfg)=>{const C=defs.get("myhs-"+type+"-card"),e=C.getConfigElement();e.card=C;e._hass=h;e._config={type:"custom:myhs-"+type+"-card",...cfg};e._render=()=>{};e.dispatchEvent=()=>{};return e;};
const generic=[];
for(const data of sb.window.customCards.filter(x=>x.type.startsWith("myhs-"))){
 const C=defs.get(data.type),e=C.getConfigElement();
 assert(e,data.type+" editor factory");
 if(e._schema){
  generic.push(data.type);
  const domain=C.domains?.[0],id=Object.keys(h.states).find(x=>x.startsWith(domain+"."))||"sensor.battery";
  for(const reference_style of [true,false])for(const layout of ["vertical","horizontal"]){
   e._hass=h;e._config={type:"custom:"+data.type,entity:id,reference_style,layout,custom_unknown:"preserve"};e._render=()=>{};e.dispatchEvent=()=>{};
   const schema=e._schema();assert(Array.isArray(schema)&&schema.length>0,data.type);
   const fields=names(schema);
   assert.equal(new Set(fields).size,fields.length,data.type+" duplicates: "+fields.filter((f,i)=>fields.indexOf(f)!==i));
   assert(allFields(schema).every(f=>f.selector||f.schema||f.type),data.type+" invalid field");
   const value=e._data();e._changed({...value,...(fields.includes("name")?{name:"Visueller Test"}:{})});
   assert.equal(e._config.custom_unknown,"preserve",data.type+" hidden YAML");
   if(fields.includes("name"))assert.equal(e._config.name,"Visueller Test",data.type+" name");
  }
 }else if(C.getConfigForm){
  const schema=C.getConfigForm({}).schema;
  assert(schema.length>0,data.type+" adaptive editor");
  assert.equal(new Set(names(schema)).size,names(schema).length,data.type+" duplicate adaptive fields");
 }
}
const devices=["vehicle","appliance","vacuum","system","waste","parcel","traffic","battery","network","plant"];
for(const type of devices){
 const id=type==="vacuum"?"vacuum.robot":"sensor.battery",e=editor(type,{entity:id,primary_icon:"mdi:star",info_entities:["sensor.temp"]});
 assert(!names(e._schema()).includes("primary_icon"));
 e._changed({...e._data(),primary_action:{action:"more-info"}});assert(names(e._schema()).includes("primary_icon"));assert.equal(e._config.primary_icon,"mdi:star");
 const C=e.card,c=new C();c._hass=h;c._c={...C.defaults,entity:id,info_entities:["sensor.temp","sensor.battery"]};
 assert.equal(c._details(h.states[id]).filter(x=>x.id==="sensor.temp").length,1);
 assert(!c._details(h.states[id]).some(x=>x.id===id));
 assert.equal(c._actions(h.states[id]).length,0);
 c._c.primary_action={action:"more-info"};let calls=[];c.action=(...a)=>calls.push(a);c._actions(h.states[id])[0].tap();assert.equal(calls.length,1);
}
const V=defs.get("myhs-vacuum-card"),v=new V();v._hass=h;v._c={...V.defaults,entity:"vacuum.robot"};let calls=[];v.call=(...a)=>calls.push(plain(a));
const robot=h.states["vacuum.robot"];
assert.equal(v.level(robot),75);assert(v.buttons(robot).find(b=>b.id==="vacuum-return_to_base").disabled);
const start=v.buttons(robot).find(b=>b.id==="vacuum-start");assert(!start.disabled);start.tap();assert.equal(calls.pop()[0],"vacuum.start");
robot.state="cleaning";start.tap();assert.equal(calls.length,0);v.buttons(robot).find(b=>b.id==="vacuum-pause").tap();assert.equal(calls.pop()[0],"vacuum.pause");
robot.state="unavailable";assert(v.buttons(robot).every(b=>b.disabled));assert.equal(v.level(robot),undefined);robot.state="docked";
const A=defs.get("myhs-air-quality-card"),a=new A();a._hass=h;a._c={...A.defaults,entity:"sensor.co2",info_entities:[]};assert.equal(a._level(),1);assert(a._at(h.states["sensor.co2"])>33);
const air=editor("air-quality",{entity:"sensor.co2",layout:"horizontal",show_scale:false,show_scale_in_row:true});assert(!names(air._schema()).includes("show_scale_in_row"));air._changed({...air._data(),show_scale:true});assert(names(air._schema()).includes("show_scale_in_row"));assert.equal(air._config.show_scale_in_row,true);
const hid=editor("sensor",{entity:"sensor.temp",show_state:false,state_content:["state"],reference_style:false,glow:false,glow_strength:12,button_icon:"mdi:arrow-right"});for(const field of ["state_content","state_entities","state_size","glow_strength","light_strength","button_icon"])assert(!names(hid._schema()).includes(field),field);
hid._changed({...hid._data(),show_state:true,glow:true,button_action:{action:"more-info"}});for(const field of ["state_content","state_entities","state_size","glow_strength","button_icon"])assert(names(hid._schema()).includes(field),field);
assert.equal(hid._config.glow_strength,12);assert.equal(hid._config.button_icon,"mdi:arrow-right");
console.log("PASS: "+sb.window.customCards.filter(x=>x.type.startsWith("myhs-")).length+" editor factories, "+generic.length+" generic editors across themes/layouts; adaptive schemas, field uniqueness, configuration round-trips, hidden YAML, device metrics/actions, vacuum capability, air scale.");
