const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync(path.resolve(__dirname,"../dist/myhs-entity-card.js"),"utf8"),defs=new Map();
const sb={HTMLElement:class{},window:{addEventListener(){}},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},console:{info(){}},setTimeout,clearTimeout,getComputedStyle:()=>({getPropertyValue:()=>"1"})};
vm.createContext(sb);vm.runInContext(source,sb);
const st=(id,state,attributes={},last_changed="2027-01-02T10:00:00Z")=>[id,{entity_id:id,state,attributes,last_changed}];
const states=Object.fromEntries([st("climate.bad_heizung","heat",{temperature:22}),st("select.raumklima_bad_stufe","Komfort",{options:["Komfort","Eco","Nacht","Aus"]}),st("script.bad_heizung_eco","off"),
 st("light.a","on",{entity_id:["light.a1"]}),st("light.b","on",{entity_id:["light.b1"]}),st("light.a1","on"),st("light.b1","on"),
 st("select.a","Tageslicht"),st("select.b","Eigene"),st("scene.x","2027-01-02T10:00:01Z")]);
const calls=[];const hass={states,callService:(...a)=>{calls.push(a);return Promise.resolve();}};
const k=new (defs.get("myhs-climate-card"))();k._hass=hass;k._c={entity:"climate.bad_heizung",mode_entity:"select.raumklima_bad_stufe",off_mode:"Aus",stages:["Nacht","Eco","Komfort"]};
k.call=(s,d,t)=>calls.push([s,d.option,t?.entity_id]);
k._run("Aus");k._run("Eco");assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["select.select_option","Aus","select.raumklima_bad_stufe"],["select.select_option","Eco","select.raumklima_bad_stufe"]]);
calls.length=0;k._c={...k._c,scripts:{Eco:"script.bad_heizung_eco"}};k._run("Eco");assert.equal(calls[0][0],"script.bad_heizung_eco");
const l=new (defs.get("myhs-light-card"))(),lamp={entity_id:"light.a",state:"on",attributes:{}};l._hass={states:{}};
const mood=(a,b)=>{l._hass.states=Object.fromEntries([st("select.m",a),st("sensor.s",b)]);return l.moodName(lamp);};l._c={mood_entity:["select.m","sensor.s"]};
assert.equal(mood("Eigene","Entspannen"),"Entspannen");assert.equal(mood("Eigene","Keine"),"Eigene");assert.equal(mood("Tageslicht","Keine"),"Tageslicht");assert.equal(mood("unavailable","Keine"),"");
console.log("PASS: integration selects switch all modes, own scripts still win.");
