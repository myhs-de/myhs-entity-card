const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
const sb={window:{},HTMLElement:class{},customElements:{get(){},define(){}},console:{info(){}},setTimeout,clearTimeout};
const code=fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8");sb.domainOf=id=>id.split(".")[0];vm.createContext(sb);vm.runInContext(code.slice(code.indexOf("const MYHS_LOCAL_ALIASES"),code.indexOf("class KachelBase extends")),sb);
const icon=(name)=>vm.runInContext("preferredMyhsIcon("+JSON.stringify(name)+")",sb);
(async()=>{
assert.equal(icon("mdi:play"),"mdi:play");
sb.window.customIcons={local:{}};
assert.equal(icon("mdi:play"),"local:control-play");
assert.equal(icon("mdi:pause"),"local:control-pause");
assert.equal(icon("mdi:lightbulb"),"mdi:lightbulb");
assert.equal(icon("mdi:lightbulb-outline"),"local:lightbulb-3");
assert.equal(vm.runInContext('myhsStateDefault({entity_id:"light.test",state:"on",attributes:{}})',sb),"mdi:lightbulb");
assert.equal(vm.runInContext('myhsStateDefault({entity_id:"light.test",state:"off",attributes:{}})',sb),"local:lightbulb-3");
assert.equal(vm.runInContext('myhsBulbForState("local:lightbulb-3",true)',sb),"mdi:lightbulb");
for(const [outline,solid] of [["local:lamp-table","mdi:lamp"],["local:hanging-lamp-1","mdi:ceiling-light"],["local:led-strip","mdi:led-strip-variant"],["mdi:lightbulb-group-outline","mdi:lightbulb-group"],["mdi:floor-lamp-outline","mdi:floor-lamp"],["mdi:star","mdi:star"]]){
  assert.equal(vm.runInContext("myhsBulbForState("+JSON.stringify(outline)+",true)",sb),solid);
  assert.equal(vm.runInContext("myhsBulbForState("+JSON.stringify(outline)+",false)",sb),outline);
}
assert.equal(icon("mdi:magnify"),"local:search");
assert.equal(icon("mdi:shuffle"),"mdi:shuffle");
sb.window.customIcons.local={getIcon:async name=>name==="myhs-shuffle"?{path:"M0 0 L1 1"}:null};
const confirmed=await new Promise(resolve=>{sb.ready=resolve;vm.runInContext('preferredMyhsIcon("mdi:shuffle",true,ready)',sb)});
assert.equal(confirmed,"local:myhs-shuffle");
assert.equal(icon("mdi:shuffle"),"local:myhs-shuffle");
assert.equal(icon("mdi:repeat"),"mdi:repeat");
await new Promise(r=>setTimeout(r,0));
assert.equal(icon("mdi:repeat"),"mdi:repeat");
assert.equal(vm.runInContext('myhsStateDefault({entity_id:"light.test",state:"on",attributes:{icon:"mdi:star"}})',sb),"mdi:star");
assert(code.includes("width:calc(var(--k-icon) + var(--myhs-card-cover-extra,2px))"));
assert(code.includes(":not(.popup):not(.row):not(.player):not(.round) .icon img{border-radius:var(--myhs-card-cover-radius,7px)}"));
assert(code.includes('ref && !K.fixed && c.layout !== "horizontal" && c.show_picture !== false'));
assert(code.includes('(["light","switch","input_boolean"].includes(domainOf(st.entity_id))&&st.state==="on")'));
console.log("Filled fixture icons, unchanged off states, centered cover sizing and optional icon provider verified");
})().catch(err=>{console.error(err);process.exitCode=1;});
