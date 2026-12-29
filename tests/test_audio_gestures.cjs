const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
const defs=new Map(),timers=new Map();let seq=0;
const sandbox={HTMLElement:class{},window:{addEventListener(){}},customElements:{get:k=>defs.get(k),define:(k,v)=>defs.set(k,v)},console:{info(){}},setTimeout:(fn,ms)=>{assert.equal(ms,500);timers.set(++seq,fn);return seq;},clearTimeout:id=>timers.delete(id),setInterval,clearInterval,requestAnimationFrame:fn=>fn()};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8"),sandbox);
function line(width,textWidth){const classes=new Set(),props=new Map();let writes=0;return {box:{clientWidth:width,hidden:false,classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k),remove:k=>classes.delete(k)},style:{setProperty:(k,v)=>{writes++;props.set(k,v)},removeProperty:k=>props.delete(k)}},text:{textContent:"",scrollWidth:textWidth},classes,props,writes:()=>writes};}
const name=line(144,103),state=line(144,270),artist=line(115,170),track=line(220,400);
const audio=new (defs.get("myhs-audio-card"))();
audio._e={name:name.box,namePanText:name.text,state:state.box,statePanText:state.text};
audio._renderLabels("Sonos Küche","Ein sehr langer Titel · Künstler");
assert(!name.classes.has("scroll-title"));assert(state.classes.has("scroll-title"));assert.equal(state.props.get("--title-offset"),"-126px");assert.equal(state.text.textContent,"Ein sehr langer Titel · Künstler");
const count=state.writes();
audio._renderLabels("Sonos Küche","Ein sehr langer Titel · Künstler");assert.equal(state.writes(),count);
state.box.clientWidth=300;audio._measureAudioLabels();assert(!state.classes.has("scroll-title"));assert(!state.props.has("--title-offset"));
state.box.clientWidth=100;audio._measureAudioLabels();assert.equal(state.props.get("--title-offset"),"-170px");
state.box.hidden=true;audio._measureAudioLabels();assert(!state.classes.has("scroll-title"));
// Fernseher: the same title/artist/source overflow behavior, without audio controls.
const tv=new (defs.get("myhs-tv-card"))(),tvName=line(150,90),tvState=line(150,305);
tv._e={name:tvName.box,namePanText:tvName.text,state:tvState.box,statePanText:tvState.text};
tv._renderLabels("Fernseher","Ein besonders langer Filmtitel · Sender");
assert(!tvName.classes.has("scroll-title"));
assert(tvState.classes.has("scroll-title"));assert.equal(tvState.props.get("--title-offset"),"-155px");
const tvWrites=tvState.writes();tv._renderLabels("Fernseher","Ein besonders langer Filmtitel · Sender");assert.equal(tvState.writes(),tvWrites);
tvState.box.clientWidth=320;tv._measureAudioLabels();assert(!tvState.classes.has("scroll-title"));
tvState.box.clientWidth=150;tvState.text.scrollWidth=35;tv._renderLabels("Fernseher","Aus");assert(!tvState.classes.has("scroll-title"));
assert.equal(typeof tv._toggleMute,"undefined"); // do not add mute controls to TV
tv._c={...tv.constructor.defaults,entity:"media_player.tv"};assert.equal(tv.buttons({entity_id:"media_player.tv",state:"off",attributes:{}}).filter(Boolean).length,1);
const wide=new (defs.get("myhs-media-player-card"))();wide._e={mediaArtist:artist.box,mediaArtistText:artist.text,mediaTrack:track.box,mediaTitle:track.text,mediaRoom:{}};wide._card={classList:{contains:()=>false,toggle:()=>{}}};wide._c={show_album:true};
const song={state:"playing",attributes:{media_title:"Ein langer Song",media_artist:"Künstler mit sehr langem Namen",media_album_name:"Album"}};
wide._syncMediaHeader(song);assert(artist.classes.has("scroll-title"));assert(track.classes.has("scroll-title"));assert.equal(artist.props.get("--title-offset"),"-55px");assert.equal(track.props.get("--title-offset"),"-180px");
track.text.scrollWidth=50;wide._syncMediaHeader({state:"idle",attributes:{}});assert(!artist.classes.has("scroll-title"));assert(!track.classes.has("scroll-title"));
const a="media_player.a",b="media_player.b",c="media_player.c",d="media_player.d",calls=[],h={states:{[a]:{state:"playing",attributes:{supported_features:12,is_volume_muted:false,volume_level:.4}},[b]:{state:"playing",attributes:{supported_features:8,is_volume_muted:true,volume_level:.2}},[c]:{state:"playing",attributes:{supported_features:4,volume_level:.1}},[d]:{state:"unavailable",attributes:{supported_features:8,is_volume_muted:false}}}};
for(const card of [audio,wide]){
  card._hass=h;card._c={...card.constructor.defaults,entity:a,extra_entities:[b,c,d]};card.call=(...args)=>calls.push(JSON.parse(JSON.stringify(args)));
  const get=()=>card.buttons(h.states[a]).find(x=>x?.id==="-");
  h.states[a].attributes.is_volume_muted=false;
  get().tap();assert.deepEqual(calls.pop(),["media_player.volume_down",{},{entity_id:[a,b,c,d]}]);
  get().hold();assert.deepEqual(calls.pop(),["media_player.volume_mute",{is_volume_muted:true},{entity_id:[a,b]}]);
  h.states[a].attributes.is_volume_muted=true;assert.equal(get().icon,card._c.down_icon);
  get().hold();assert.deepEqual(calls.pop(),["media_player.volume_mute",{is_volume_muted:false},{entity_id:[a,b]}]);
  assert(card.watched().includes(b));
  card._c={...card._c,entity:c,extra_entities:[d]};assert.equal(card.buttons(h.states[c]).find(x=>x?.id==="-").hold,undefined);
}
// The shared gesture invokes exactly one action; moving before the threshold cancels hold.
const events={},el={addEventListener:(type,fn)=>events[type]=fn},gesture=[];
audio._press(el,()=>gesture.push("tap"),()=>gesture.push("hold"),()=>true);
const pointer={button:0,clientX:0,clientY:0},click={stopPropagation(){}};
events.pointerdown(pointer);events.pointerup(pointer);events.click(click);assert.deepEqual(gesture,["tap"]);assert.equal(timers.size,0);
events.pointerdown(pointer);for(const fn of [...timers.values()])fn();timers.clear();events.pointerup(pointer);events.click(click);assert.deepEqual(gesture,["tap","hold"]);
events.pointerdown(pointer);events.pointermove({...pointer,clientX:30});assert.equal(timers.size,0);events.pointercancel(pointer);
console.log("PASS: combined labels, independent artist/title panning, stable playback updates, resize, hidden slots, mute capability, grouped and single-target controls, short/long press distinction.");
for(const card of [audio,wide]){
  card._c={...card.constructor.defaults,entity:a,extra_entities:[b,c,d]};
  h.states[a].attributes.is_volume_muted=true;h.states[b].attributes.is_volume_muted=false;
  const plus=()=>card.buttons(h.states[a]).find(x=>x?.id==="+");
  plus().tap();assert.deepEqual(calls.pop(),["media_player.volume_mute",{is_volume_muted:false},{entity_id:a}]);
  h.states[a].attributes.is_volume_muted=false;
  plus().tap();assert.deepEqual(calls.pop(),["media_player.volume_up",{},{entity_id:[a,b,c]}]);
  h.states[b].attributes.is_volume_muted=true;plus().tap();assert.deepEqual(calls.pop(),["media_player.volume_mute",{is_volume_muted:false},{entity_id:b}]);
}
console.log("PASS: louder unmutes only muted available speakers first and leaves volume unchanged; normal louder operation resumes.");
