const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const dir=path.resolve(__dirname,".."), source=fs.readFileSync(path.join(dir,"dist/myhs-entity-card.js"),"utf8"),defs=new Map();
let cssTheme="1";
const sb={HTMLElement:class{},window:{addEventListener(){}},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},console:{info(){}},setTimeout,clearTimeout,getComputedStyle:()=>({getPropertyValue:()=>cssTheme})};
vm.createContext(sb);vm.runInContext(source,sb);
function instance(type,raw={},popup=false){
 const C=defs.get("myhs-"+type+"-card"), c=new C(), classes=new Set(), hostClasses=new Set();
 c._raw=raw;c._c={...C.defaults,...raw};c._name=s=>s.attributes.friendly_name;
 c.classList={toggle:(k,on)=>on?hostClasses.add(k):hostClasses.delete(k),contains:k=>hostClasses.has(k)};
 c._card={classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k)}};
 if(popup)c.parentNode={localName:"myhs-popup-flaeche"};
 return {c,classes,hostClasses};
}
const state=(id,on)=>({entity_id:id,state:on?"on":"off",attributes:{friendly_name:"Test"}});
for(const [type,entity,color,expected] of [
 ["light","light.test",undefined,"yellow"],["toggle","light.test",undefined,"yellow"],["toggle","switch.nightlight","yellow","yellow"],["toggle","switch.test","green","green"],["toggle","input_boolean.test","orange","orange"],["toggle","switch.sonnenautomatik_ost","purple","purple"],["toggle","switch.test","blue","blue"],["toggle","switch.test","pink","pink"],["toggle","switch.test","red","red"],["toggle","switch.test","amber","amber"]]){
 const {c}=instance(type,{entity,color});c._syncReferenceStyle();
 assert(c.switchButton(state(entity,true)).toggleColor.includes("--custom_"+expected));
 assert(c.switchButton(state(entity,false)).toggleColor.includes("--custom_"+expected));
 assert.equal(c.switchButton(state(entity,false)).on,false);
}
const {c,classes,hostClasses}=instance("toggle",{entity:"light.test",layout:"horizontal",headline:"below"});
c._syncReferenceStyle();assert.equal(c._c.show_state,true);assert(classes.has("lx-reference"));assert(!hostClasses.has("lx-fill-host"));
const hidden=instance("toggle",{show_state:false});hidden.c._syncReferenceStyle();assert.equal(hidden.c._c.show_state,false);
const popup=instance("climate",{layout:"horizontal",uix:{style:"ha-card.row{height:var(--myhs-menu-bar,46px)!important}"}},true);
popup.c._syncReferenceStyle();assert(popup.classes.has("lx-reference-popup"));assert(popup.classes.has("lx-custom-toolbar"));assert(!popup.classes.has("lx-reference"));
const controls=instance("light",{uix:{style:"ha-card .buttons{display:none!important}"}});
controls.c._syncReferenceStyle();assert(controls.classes.has("lx-controls-hidden"));assert(controls.hostClasses.has("lx-fill-host"));
cssTheme="0";controls.c._syncReferenceStyle();assert(!controls.hostClasses.has("lx-fill-host"));
assert(source.includes('var(--lx-text-height,44px)'));assert(source.includes('--lx-text-height:24px'));assert(source.includes('--lx-action-height:0px'));
console.log("PASS: lighting and nightlight yellow, all other toggles use the configured palette, both states, state visibility preserved, special popup bars and hidden control groups detected, theme-specific grid stretching.");

const auto=instance("toggle",{entity:"switch.auto"}).c; auto._syncReferenceStyle();
assert(auto.switchButton(state("switch.auto",true)).toggleColor.includes("--state-switch-on-color"));
const purple=instance("toggle",{entity:"switch.sonnenautomatik_ost",color:"purple"},true).c; purple._syncReferenceStyle();
assert(purple.switchButton(state("switch.sonnenautomatik_ost",true)).toggleColor.includes("--custom_purple"));
const gone=purple.switchButton({entity_id:"switch.sonnenautomatik_ost",state:"unavailable",attributes:{friendly_name:"Test"}});
assert(gone.disabled && !gone.on);
assert(!source.includes("button.toggle.lx-light-toggle"));
const Ed=defs.get("kachel-karten-editor"), ed=new Ed();
ed.card=defs.get("myhs-light-card"); ed._hass={states:{}}; ed._config={type:"custom:myhs-light-card",entity:"light.test",color:"yellow",button_style:"gray",button_transparency:20,glow:true,glow_strength:18,icon:"local:add-1",custom_unknown:"keep"};
const names=(schema)=>schema.flatMap(f=>[f.name,...(f.schema?names(f.schema):[])]).filter(Boolean);
cssTheme="1";
let fields=names(ed._schema());
for(const k of ["button_style","button_transparency","compact","glow","glow_strength","light_strength"])assert(!fields.includes(k),k);
assert(!fields.includes("design_mode") && fields.includes("name_size") && fields.includes("use_toggle") && !fields.includes("button_icon"));
let data=ed._data();assert.equal(data.headline,"below");assert.equal(data.use_toggle,true);assert.equal(data.name_size,undefined);assert.equal(data.design_mode,undefined);
ed._render=()=>{};ed.dispatchEvent=()=>{}; sb.CustomEvent=class{constructor(a,b){this.type=a;this.detail=b.detail}};
ed._changed({...data,name:"Neue Bezeichnung"});
assert.equal(ed._config.name,"Neue Bezeichnung");
assert.equal(ed._config.button_style,"gray");assert.equal(ed._config.button_transparency,20);assert.equal(ed._config.glow,true);assert.equal(ed._config.glow_strength,18);assert.equal(ed._config.icon,"local:add-1");assert.equal(ed._config.custom_unknown,"keep");
assert(!("use_toggle" in ed._config));assert(!("name_size" in ed._config));assert(!("headline" in ed._config));
ed._changed({...ed._data(),use_toggle:false,name_size:20});
assert.equal(ed._config.use_toggle,false);assert.equal(ed._config.name_size,20);assert(names(ed._schema()).includes("button_icon"));
ed._config.reference_style=false;assert(names(ed._schema()).includes("button_transparency"));ed._changed({...ed._data(),name:"Alt"});assert.equal(ed._config.reference_style,false);
delete ed._config.reference_style;ed._changed({...ed._data(),name:"Theme"});assert(!("reference_style" in ed._config));assert(!names(ed._schema()).includes("button_transparency"));
console.log("PASS: dynamic toggle colors, disabled state, reference-aware editor, local icons and hidden legacy config preserved, explicit overrides and mode switching.");
const contrastCases = vm.runInContext(`({
  white: myhsToggleTone(myhsRGBA("#FFE647"),myhsRGBA("#FAFAFA"),true),
  dark: myhsToggleTone(myhsRGBA("#241A4B"),myhsRGBA("#171717"),false),
  bright: myhsToggleTone(myhsRGBA("#FFE647"),myhsRGBA("#171717"),false),
  invalid: myhsToggleTone(null,myhsRGBA("#171717"),false),
  blackWhite: myhsContrast(myhsRGBA("#000000"),myhsRGBA("#FFFFFF")),
  browserColor: myhsRGBA("color(srgb 0.5 0.1 0 / 0.8)")
})`,sb);
assert.equal(contrastCases.white.ink,"#181818");
assert.equal(contrastCases.dark.ring,"rgba(255,255,255,.60)");
assert.equal(contrastCases.bright.ring,null);
assert.equal(contrastCases.invalid,null);
assert.equal(contrastCases.blackWhite,21);
assert.equal(contrastCases.browserColor[0],127.5);
for(const ckey of ["white","light_blue","grey","neutral","brown","lime"]) {
  const {c}=instance("toggle",{entity:"switch.test",color:ckey});c._syncReferenceStyle();
  assert(c.switchButton(state("switch.test",true)).toggleColor.includes("--custom_"+ckey));
}
assert(source.includes("--myhs-card-control-size,44px"));
assert(source.includes("translateX(calc(var(--k-btn) - 23px))"));
assert(source.includes("--myhs-toggle-knob-ink"));
console.log("PASS: expanded palette, computed contrast choices and shared 44px geometry.");
cssTheme="1";
const central=instance("toggle",{layout:"horizontal"},true);
central.c.parentNode.getAttribute=k=>k==="data-myhs-popup-layout"?"central":null;
assert(central.c._syncReferenceStyle());assert(central.classes.has("myhs-central-row"));assert(!central.classes.has("lx-central-detail"));
central.c.parentNode.getAttribute=()=>"standard";assert(central.c._syncReferenceStyle());assert(!central.classes.has("myhs-central-row"));
const link=instance("toggle",{layout:"horizontal",reference_variant:"detail_link"},true);
link.c._syncReferenceStyle();assert(link.classes.has("myhs-central-row"));assert(link.classes.has("lx-central-detail"));
const nested=instance("toggle",{layout:"horizontal"},true);nested.c.parentNode={localName:"myhs-popup-flaeche",getAttribute:()=>"standard",parentNode:{localName:"myhs-popup-flaeche",getAttribute:()=>"central"}};
nested.c._syncReferenceStyle();assert(!nested.classes.has("myhs-central-row"));
cssTheme="0";central.c.parentNode.getAttribute=()=>"central";central.c._syncReferenceStyle();assert(!central.classes.has("myhs-central-row"));
assert.equal(vm.runInContext('preferredMyhsIcon("mdi:lightbulb-off-outline")',sb),"mdi:lightbulb-off-outline");
sb.window.customIcons={local:{}};
assert.equal(vm.runInContext('preferredMyhsIcon("mdi:lightbulb-off-outline")',sb),"mdi:lightbulb-off-outline");
assert.equal(vm.runInContext('preferredMyhsIcon("mdi:volume-plus")',sb),"local:volume-up");
assert.equal(vm.runInContext('preferredMyhsIcon("mdi:unknown")',sb),"mdi:unknown");
assert.equal(vm.runInContext('preferredMyhsIcon("mdi:plus",false)',sb),"mdi:plus");
console.log("PASS: central-list marker, legacy override, nearest nested popup, local icons and fallback.");
const editorFor=(type,config)=>{const a=new Ed();a.card=defs.get("myhs-"+type+"-card");a._hass={states:{}};a._config=config;a._render=()=>{};a.dispatchEvent=()=>{};return a;};
const vent=editorFor("ventilation",{entity:"fan.example",speed_controls:false,minus_icon:"local:minus"});
// The public ventilation alias may be named differently; check the registered class directly.
assert(!names(vent._schema()).includes("minus_icon"));vent._changed({...vent._data(),speed_controls:true});assert(names(vent._schema()).includes("minus_icon"));assert.equal(vent._config.minus_icon,"local:minus");
const centralEditor=editorFor("central",{type:"custom:myhs-central-card",entity:"light.group",buttons:[{icon:"local:add-1",show:"always"}],active_states:["on"]});
assert(names(centralEditor._schema()).includes("buttons"));assert(names(centralEditor._schema()).includes("domain"));
centralEditor._changed({...centralEditor._data(),buttons:[{icon:"local:add-1",show:"hidden"}]});assert.equal(centralEditor._config.buttons[0].show,"hidden");
const toolbar=defs.get("myhs-popup-toolbar-card");assert(toolbar.getConfigForm().schema.some(f=>f.name==="chips"));
const weather=defs.get("myhs-weather-card");assert(!weather.getConfigForm({show_forecast:false}).schema.some(f=>f.name==="daily_count"));
const audio=defs.get("myhs-audio-player-card");assert(!audio.getConfigForm({}).schema.some(f=>f.name==="group_switch_invert"));assert(audio.getConfigForm({group_switch:"switch.group"}).schema.some(f=>f.name==="group_switch_invert"));
console.log("PASS: new device-specific options, conditional fields and editable central button list.");
