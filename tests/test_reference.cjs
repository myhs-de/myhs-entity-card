const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const dir=path.resolve(__dirname,".."),source=fs.readFileSync(path.join(dir,"dist/myhs-entity-card.js"),"utf8"),defs=new Map();
let cssTheme="1",classes=new Set(),styles=new Map();
const sandbox={HTMLElement:class{},window:{addEventListener(){}},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},console:{info(){}},setTimeout,clearTimeout,setInterval,clearInterval,getComputedStyle:()=>({getPropertyValue:()=>cssTheme})};
vm.createContext(sandbox);vm.runInContext(source,sandbox);
const iconFiles=vm.runInContext("LX_ICON_FILES",sandbox);
assert(Object.keys(iconFiles).length>=50);
for(const file of Object.values(iconFiles))assert(/^[a-zA-Z0-9-]+\.svg$/.test(file));
function mock(type,raw={}){const Card=defs.get("myhs-"+type+"-card"),c=new Card();c._raw=raw;c._c={...Card.defaults,...raw};c._card={classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k)}};return c}
let light=mock("light");
assert(light._syncReferenceStyle());assert(classes.has("lx-reference"));assert.equal(light._c.headline,"below");assert.equal(light._c.use_toggle,true);
assert(!light._syncReferenceStyle());
cssTheme="0";assert(light._syncReferenceStyle());assert(!classes.has("lx-reference"));assert.equal(light._c.use_toggle,false);
let custom=mock("light",{headline:"name",use_toggle:false,reference_style:true});custom._syncReferenceStyle();assert.equal(custom._c.headline,"name");assert.equal(custom._c.use_toggle,false);assert(classes.has("lx-reference"));
let climate=mock("climate");cssTheme="1";climate._syncReferenceStyle();assert.equal(climate._c.temperature_as_icon,true);cssTheme="0";climate._syncReferenceStyle();assert.equal(climate._c.temperature_as_icon,false);
let el={icon:"mdi:minus",getAttribute:()=>null,toggleAttribute:(name,on)=>{el[name]=on},style:{setProperty:(a,b)=>styles.set(a,b),removeProperty:a=>styles.delete(a)}};
light.shadowRoot={querySelectorAll:()=>[el]};cssTheme="1";light._syncReferenceStyle();light._applyReferenceIcons();assert(!el["data-lx-icon"]);assert(!styles.has("--lx-icon-src")); // no browser Image: ordinary HA icon remains visible
vm.runInContext('LX_ASSET_STATUS.set(LX_ICON_FILES["mdi:minus"],true)',sandbox);light._applyReferenceIcons();assert(el["data-lx-icon"]);assert(styles.get("--lx-icon-src").includes("substract-1"));
cssTheme="0";light._syncReferenceStyle();light._applyReferenceIcons();assert(!el["data-lx-icon"]);assert(!styles.has("--lx-icon-src"));
// A local provider must not suppress the pre-existing filled bulb variant.
sandbox.window.customIcons={local:{}};
el.localName="ha-icon";el.icon="mdi:lightbulb";cssTheme="1";light._syncReferenceStyle();
vm.runInContext('LX_ASSET_STATUS.set(LX_ICON_FILES["mdi:lightbulb"],true)',sandbox);
light._applyReferenceIcons();
assert.equal(el.icon,"mdi:lightbulb");assert(el["data-lx-icon"]);assert(styles.get("--lx-icon-src").includes("auroraSolid-lightbulb-3.svg"));
el.icon="local:lightbulb-3";light._applyReferenceIcons();assert(!el["data-lx-icon"]);assert.equal(el.icon,"local:lightbulb-3");
delete sandbox.window.customIcons;
console.log("PASS: reference theme activation/deactivation, config overrides, light/climate presets, "+Object.keys(iconFiles).length+" icon aliases and fallback cleanup.");

// Wide dashboard media only: greater minimum height and spacing below the timeline.
const wideMedia=mock("media-player");
wideMedia._card={style:{},clientWidth:352,classList:{contains:k=>k==="tight"}};
cssTheme="1";wideMedia._reference=true;wideMedia._hoehe();
assert.equal(wideMedia._card.style.minHeight,"170px");assert.equal(wideMedia._card.style.height,undefined);
wideMedia._reference=false; sandbox.getComputedStyle=()=>({getPropertyValue:()=>"8px"});wideMedia._hoehe();
assert.equal(wideMedia._card.style.minHeight,"152.70px");
wideMedia._card.classList.contains=k=>k==="popup";wideMedia._hoehe();assert.equal(wideMedia._card.style.minHeight,"");
assert(source.includes("ha-card.player:not(.popup) .seek .time{padding-bottom:8px;min-height:1.2em;box-sizing:content-box}"));
assert.equal(typeof mock("audio")._hoehe,"undefined");
console.log("PASS: wide media height and timeline/footer spacing; compact audio and popup excluded.");
// Media titles: sender or artist first; animation only for overflow and stable when title stays the same.
const metaClasses=new Set();
wideMedia._card={classList:{contains:k=>metaClasses.has(k),toggle:(k,on)=>on?metaClasses.add(k):metaClasses.delete(k)}};
wideMedia._c={show_album:true};
const song={state:"playing",attributes:{media_title:"Ein langer Titel",media_artist:"Künstler",media_album_name:"Album"}};
assert.equal(wideMedia._mediaMetadata(song).title,"Ein langer Titel");
assert.equal(wideMedia._mediaMetadata(song).artist,"Künstler · Album");
const station={state:"playing",attributes:{media_title:"Aktueller Titel",media_channel:"Radio",media_artist:"DJ"}};
assert.equal(wideMedia._mediaMetadata(station).artist,"Radio");
wideMedia._c.show_album=false;
assert.equal(wideMedia._mediaMetadata(song).artist,"Künstler");
assert.equal(wideMedia._mediaMetadata({state:"playing",attributes:{media_channel:"Radio"}}).title,"Radio");
assert.equal(wideMedia._mediaMetadata({state:"idle",attributes:song.attributes}),null);
metaClasses.add("popup");assert.equal(wideMedia._mediaMetadata(song),null);
metaClasses.delete("popup");
let writes=0,pan=false;const props=new Map();
const track={hidden:false,clientWidth:140,classList:{toggle:(k,on)=>{pan=on},remove:()=>{pan=false}},style:{setProperty:(k,v)=>{writes++;props.set(k,v)},removeProperty:k=>props.delete(k)}};
wideMedia._e={mediaArtist:{textContent:""},mediaTrack:track,mediaTitle:{textContent:"",scrollWidth:230}};
wideMedia._syncMediaHeader(song);
assert.equal(wideMedia._e.mediaArtist.textContent,"Künstler");assert.equal(wideMedia._e.mediaTitle.textContent,"Ein langer Titel");assert(pan);assert.equal(props.get("--title-offset"),"-90px");
const count=writes;wideMedia._syncMediaHeader(song);assert.equal(writes,count);
track.clientWidth=240;wideMedia._measureMediaTitle();assert(!pan);assert(!props.has("--title-offset"));
track.clientWidth=100;wideMedia._measureMediaTitle();assert(pan);assert.equal(props.get("--title-offset"),"-130px");
// Both the smaller artist slot and the main title slot retain their height after stopping.
wideMedia._hass={formatEntityState:s=>({idle:"Leerlauf",paused:"Pausiert",off:"Aus"}[s.state]||s.state)};
wideMedia._c.show_state=true;
wideMedia._e.mediaTitle.scrollWidth=65;
for(const state of ["idle","off","standby","paused"]){
  wideMedia._syncMediaHeader({state,attributes:{}});
  assert(metaClasses.has("media-meta"),state);
  assert(wideMedia._e.mediaArtist.hidden,state);
  assert(!track.hidden,state);
  assert.equal(wideMedia._e.mediaTitle.textContent,wideMedia._hass.formatEntityState({state}));
  assert(!pan);
}
wideMedia._e.mediaTitle.scrollWidth=230;
wideMedia._syncMediaHeader(song);
assert(metaClasses.has("media-meta"));assert(!wideMedia._e.mediaArtist.hidden);assert(pan);
wideMedia._c.show_state=false;
wideMedia._syncMediaHeader({state:"idle",attributes:{}});
assert(metaClasses.has("media-meta"));assert(track.hidden);assert(!pan);
metaClasses.add("popup");wideMedia._syncMediaHeader(song);assert(!metaClasses.has("media-meta"));assert(track.hidden);
metaClasses.delete("popup");wideMedia._syncMediaHeader(null);assert(!pan);assert(track.hidden);
assert(source.includes('.media-meta .info :is(.media-artist,.media-track)[hidden]{display:block!important;visibility:hidden}'));
assert(source.includes('.media-meta .media-artist{height:18px}'));
assert(source.includes('.media-meta .media-track{height:24px}'));
assert(source.includes('.media-meta .sub{min-height:1lh}'));
assert(source.includes("@keyframes myhs-title-pan"));assert(source.includes("prefers-reduced-motion:reduce"));
console.log("PASS: wide media hierarchy, station/artist/album fallback, overflow-only title movement, stable updates, resize, idle and popup exclusion.");
// Real HA group membership, not the manual joint-control list.
const kitchen="media_player.sonos_kueche", dining="media_player.sonos_esszimmer", desk="media_player.sonos_schreibtisch";
const k={entity_id:kitchen,state:"playing",attributes:{friendly_name:"Sonos Küche",group_members:[dining,kitchen,dining]}};
const d={entity_id:dining,state:"playing",attributes:{friendly_name:"Sonos Esszimmer",group_members:[dining,kitchen]}};
wideMedia._hass={states:{[kitchen]:k,[dining]:d},entities:{[kitchen]:{area_id:"kitchen"}},areas:{kitchen:{name:"Küche"}},formatEntityState:s=>s.state};
wideMedia._c={entity:kitchen,extra_entities:[desk],show_room:true,show_album:true};
assert.equal(wideMedia._groupRoomLabel(k),"Küche + Esszimmer");
assert(wideMedia.watched().includes(dining));assert(wideMedia.watched().includes(desk));
assert.equal(wideMedia._groupRoomLabel({...k,attributes:{...k.attributes,group_members:[kitchen]}}),"");
assert.equal(wideMedia._groupRoomLabel({...k,attributes:{...k.attributes,group_members:[kitchen,desk]}}),"Küche + Schreibtisch");
wideMedia._e.mediaRoom={textContent:""};
wideMedia._syncMediaHeader(k);
assert.equal(wideMedia._e.mediaRoom.textContent,"Küche");assert(!wideMedia._e.mediaRoom.hidden);
wideMedia._c.show_room=false;wideMedia._syncMediaHeader(k);assert(wideMedia._e.mediaRoom.hidden);
wideMedia._c.show_room=true;metaClasses.add("popup");wideMedia._syncMediaHeader(k);assert(wideMedia._e.mediaRoom.hidden);metaClasses.delete("popup");
console.log("PASS: actual Sonos group names, member watches, missing entity fallback and optional room label.");



// Timeline must always occupy the same vertical slot, including live, stopped, and paused.
const seekClasses=new Set(),time={firstChild:{textContent:""},lastChild:{textContent:""}},bar={firstChild:{style:{}}};
const seek={hidden:false,classList:{toggle:(k,on)=>on?seekClasses.add(k):seekClasses.delete(k),remove:k=>seekClasses.delete(k)}};
wideMedia._e={seek,time,bar};wideMedia._c={entity:"media_player.test"};
let state={state:"playing",attributes:{media_title:"Radio"}};
wideMedia.st=()=>state;wideMedia.attr=()=>2;
wideMedia._tick();assert(!seek.hidden);assert(seekClasses.has("live"));assert(seekClasses.has("run"));assert.equal(time.firstChild.textContent,"Live");
state={state:"idle",attributes:{}};
wideMedia._tick();assert(!seek.hidden);assert(seekClasses.has("inactive"));assert(!seekClasses.has("live"));assert(!seekClasses.has("run"));assert(!seekClasses.has("can"));assert.equal(bar.firstChild.style.transform,"scaleX(0)");assert.equal(time.firstChild.textContent,"");
state={state:"paused",attributes:{media_duration:240,media_position:60}};
wideMedia._tick();assert(!seek.hidden);assert(seekClasses.has("can"));assert(!seekClasses.has("inactive"));assert.equal(time.firstChild.textContent,"1:00");assert.equal(time.lastChild.textContent,"4:00");assert.equal(bar.firstChild.style.transform,"scaleX(0.2500)");
state={state:"off",attributes:{}};
wideMedia._tick();assert(!seek.hidden);assert(!seekClasses.has("can"));assert.equal(time.lastChild.textContent,"");assert.equal(bar.firstChild.style.transform,"scaleX(0)");
metaClasses.add("popup");wideMedia._tick();assert(seek.hidden);metaClasses.delete("popup");
console.log("PASS: fixed wide audio metadata and timeline slots during stop, pause, live and resume; inactive progress reset; popup unchanged.");

// Optional transport chips must not disappear merely because playback stopped.
function element(){return {classList:{toggle(){}},children:[],style:{},setAttribute(){},addEventListener(){},append(x){this.children.push(x);this.firstChild=this.children[0]},replaceChildren(...xs){this.children=xs;this.firstChild=xs[0]}}}
sandbox.document={createElement:()=>element()};
const extra=element();extra.append(element());wideMedia._e.extra=extra;wideMedia._c.show_shuffle=true;wideMedia._c.show_repeat=true;
state={state:"playing",attributes:{supported_features:32768|262144,shuffle:true,repeat:"all"}};
wideMedia._extras(state);assert(!extra.hidden);assert.equal(extra._els.length,2);assert(extra._els.every(e=>!e.disabled));
state={state:"idle",attributes:{supported_features:0}};
wideMedia._extras(state);assert(!extra.hidden);assert.equal(extra._els.length,2);assert(extra._els.every(e=>e.disabled));
state={state:"playing",attributes:{supported_features:32768|262144}};
wideMedia._extras(state);assert(!extra.hidden);assert(extra._els.every(e=>!e.disabled));
metaClasses.add("popup");state={state:"idle",attributes:{}};wideMedia._extras(state);assert(extra.hidden);metaClasses.delete("popup");
console.log("PASS: known optional audio controls retain their slots while stopped and are disabled until available.");

// Ordinary detail navigation rows keep a plain disclosure arrow, not a second filled tile.
const linkAction={action:"navigate",navigation_path:"#lichtlog"};
const log=mock("sensor",{entity:"light.test",layout:"horizontal",show_state:false,button_action:linkAction,tap_action:linkAction});
const logState={entity_id:"light.test",state:"on",attributes:{}};
assert.equal(log.buttons(logState).find(b=>b&&b.id==="own").plain,true);
log._c.button_action={action:"navigate",navigation_path:"#different"};
assert.equal(log.buttons(logState).find(b=>b&&b.id==="own").plain,false);
log._c.button_action=linkAction;log._c.show_state=true;
assert.equal(log.buttons(logState).find(b=>b&&b.id==="own").plain,false);
assert.match(source,/\.buttons button\.plain-link::before\{\s*background:transparent!important;opacity:0!important/);
console.log("PASS: plain disclosure for duplicate navigation action; other controls preserved.");

// Reference geometry: CSS dimensions from the Italian screenshot.
assert(source.includes("--myhs-card-row-height,72px"));
assert(source.includes("--myhs-card-mood-width,68px"));
assert(source.includes(".row:not(.popup) .temp{font-size:var(--myhs-card-temperature-size,30px)}"));
assert(source.includes('b === "0" && !this._reference ? "" : `.${b}`'));

assert(!source.includes(".row:not(.popup) .temp{font-size:26px}"));
