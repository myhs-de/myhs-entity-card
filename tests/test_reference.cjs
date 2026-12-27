const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const dir=path.resolve(__dirname,".."),source=fs.readFileSync(path.join(dir,"dist/myhs-entity-card.js"),"utf8"),defs=new Map();
let cssTheme="1",classes=new Set(),styles=new Map();
const sandbox={HTMLElement:class{},window:{addEventListener(){}},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},console:{info(){}},setTimeout,clearTimeout,getComputedStyle:()=>({getPropertyValue:()=>cssTheme})};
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
console.log("PASS: reference theme activation/deactivation, config overrides, light/climate presets, "+Object.keys(iconFiles).length+" icon aliases and fallback cleanup.");

// Wide dashboard media only: greater minimum height and spacing below the timeline.
const wideMedia=mock("media-player");
wideMedia._card={style:{},clientWidth:352,classList:{contains:k=>k==="tight"}};
cssTheme="1";wideMedia._reference=true;wideMedia._hoehe();
assert.equal(wideMedia._card.style.minHeight,"170px");assert.equal(wideMedia._card.style.height,undefined);
wideMedia._reference=false; sandbox.getComputedStyle=()=>({getPropertyValue:()=>"8px"});wideMedia._hoehe();
assert.equal(wideMedia._card.style.minHeight,"152.70px");
wideMedia._card.classList.contains=k=>k==="popup";wideMedia._hoehe();assert.equal(wideMedia._card.style.minHeight,"");
assert(source.includes("ha-card.player:not(.popup) .seek .time{padding-bottom:8px}"));
assert.equal(typeof mock("audio")._hoehe,"undefined");
console.log("PASS: wide media height and timeline/footer spacing; compact audio and popup excluded.");
// Media titles: sender or artist first; animation only for overflow and stable when title stays the same.
wideMedia._card={classList:{contains:k=>false,toggle(){}}};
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
wideMedia._card.classList.contains=k=>k==="popup";assert.equal(wideMedia._mediaMetadata(song),null);
wideMedia._card.classList.contains=k=>false;
let writes=0,pan=false;const props=new Map();
const track={hidden:false,clientWidth:140,classList:{toggle:(k,on)=>{pan=on},remove:()=>{pan=false}},style:{setProperty:(k,v)=>{writes++;props.set(k,v)},removeProperty:k=>props.delete(k)}};
wideMedia._e={mediaArtist:{textContent:""},mediaTrack:track,mediaTitle:{textContent:"",scrollWidth:230}};
wideMedia._syncMediaHeader(song);
assert.equal(wideMedia._e.mediaArtist.textContent,"Künstler");assert.equal(wideMedia._e.mediaTitle.textContent,"Ein langer Titel");assert(pan);assert.equal(props.get("--title-offset"),"-90px");
const count=writes;wideMedia._syncMediaHeader(song);assert.equal(writes,count);
track.clientWidth=240;wideMedia._measureMediaTitle();assert(!pan);assert(!props.has("--title-offset"));
track.clientWidth=100;wideMedia._measureMediaTitle();assert(pan);assert.equal(props.get("--title-offset"),"-130px");
wideMedia._syncMediaHeader(null);assert(!pan);assert(track.hidden);
assert(source.includes("@keyframes myhs-title-pan"));assert(source.includes("prefers-reduced-motion:reduce"));
console.log("PASS: wide media hierarchy, station/artist/album fallback, overflow-only title movement, stable updates, resize, idle and popup exclusion.");
