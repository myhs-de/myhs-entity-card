const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync(path.resolve(__dirname,"../dist/myhs-entity-card.js"),"utf8"),defs=new Map();
const sb={HTMLElement:class{},window:{addEventListener(){}},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},console:{info(){}},setTimeout,clearTimeout,getComputedStyle:()=>({getPropertyValue:()=>"1"})};
vm.createContext(sb);vm.runInContext(source,sb);
const hass={areas:{k:{name:"Küche"},j:{name:"Jan"},p:{name:"Pascal"},t:{name:"Terrasse"},c:{name:"Garage"}},
 devices:{l:{name:"Hue Raum",name_by_user:"Licht",area_id:"k"},s:{name:"Küche",manufacturer:"Sonos",area_id:"k"},js:{name:"Jan Zimmer",manufacturer:"Sonos",area_id:"j"},h:{name:"Heimkino",manufacturer:"Sonos",area_id:"p"},z:{name:"Zip Ost",area_id:"t"},kt:{name:"Kamera Terrasse",area_id:"t"},n:{name:"Drucker"}},
 entities:{"light.a":{device_id:"l"},"media_player.k":{device_id:"s"},"media_player.j":{device_id:"js"},"media_player.p":{device_id:"h"},"switch.loud":{device_id:"h",name:"Loudness"},"cover.z":{device_id:"z"},"camera.t":{device_id:"kt"},"switch.n":{device_id:"n"},"light.moved":{device_id:"l",area_id:"j"},"switch.helper":{area_id:"p"}}};
const C=defs.get("myhs-toggle-card");
function name(id,name_from,extra={}){const c=new C();c._hass=hass;c._c={name_from,...extra};return c._name({entity_id:id,attributes:{friendly_name:"Alt "+id}});}
for(const [id,how,want] of [
 ["light.a","device_area","Licht Küche"],["light.a","device","Licht"],["light.a","area","Küche"],
 ["media_player.k","device_area","Sonos Küche"],["media_player.k","device","Sonos"],["media_player.k","area","Küche"],
 ["media_player.j","device_area","Sonos Jan"],["media_player.p","device_area","Heimkino Pascal"],
 ["switch.loud","entity","Loudness"],["cover.z","device_area","Zip Ost Terrasse"],["camera.t","device_area","Kamera Terrasse"],
 ["switch.n","device_area","Drucker"],["switch.n","area","Drucker"],["light.moved","device_area","Licht Jan"],
 ["switch.helper","device_area","Alt switch.helper Pascal"],["light.unknown","device_area","Alt light.unknown"],
 ["light.a",undefined,"Alt light.a"],["light.a","unsinn","Alt light.a"]]) assert.equal(name(id,how),want,id+" "+how);
assert.equal(name("light.a","area",{name:"Mein Name"}),"Mein Name");
hass.devices.l.name_by_user="Lampe";assert.equal(name("light.a","device_area"),"Lampe Küche");
console.log("PASS: names from device and area, renaming, Sonos devices named like their room, helpers without device, own name wins, old cards unchanged.");
