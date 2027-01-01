const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
class E {constructor(tag="host"){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={setProperty(k,v){this[k]=v}};this.className="";this.classList={add:(k)=>this.className+=" "+k,contains:(k)=>String(this.className).split(/\s+/).includes(k)};this.attributes={};}
  append(...x){this.children.push(...x)} prepend(...x){this.children.unshift(...x)} replaceChildren(...x){this.children=x} setAttribute(k,v){this.attributes[k]=v} addEventListener(k,v){this["on"+k]=v} remove(){} focus(){}
  querySelectorAll(s){const out=[];for(const c of this.children){if(s==="[data-scroll]"&&c.dataset?.scroll)out.push(c);if(c.querySelectorAll)out.push(...c.querySelectorAll(s));}return out}querySelector(s){for(const c of this.children){if(s.startsWith(".")&&String(c.className).split(/\s+/).includes(s.slice(1)))return c;const n=c.querySelector?.(s);if(n)return n;}return null}getElementById(id){if(id==="audio"&&!this.audio){this.audio=new E("div");this.children.push(this.audio)}if(id==="audio")return this.audio;return null;}}
class H extends E {attachShadow(){this.shadowRoot=new E("shadow");return this.shadowRoot}}
const storage=new Map(),def=new Map(),sandbox={HTMLElement:H,document:{createElement:t=>new E(t)},window:{addEventListener(){}},customElements:{get:k=>def.get(k),define:(k,v)=>def.set(k,v)},console:{info(){}},URL,URLSearchParams,AbortController,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},setTimeout,clearTimeout,setInterval,clearInterval};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8"),sandbox);
const C=def.get("myhs-audio-player-card"),card=new C(),calls=[],id="media_player.a",b="media_player.b";
const attrs={friendly_name:"Audio A",volume_level:.98,supported_features:524288|4|16|32|1|2|2048,source_list:["TV","Line-in","Radio A","Antenne"],media_title:"Test",media_duration:100,media_position:20,group_members:[id,b]};
const h={states:{[id]:{state:"playing",attributes:attrs},[b]:{state:"paused",attributes:{...attrs,friendly_name:"Audio B",volume_level:.02}},"sensor.sonos_favorites":{state:"3",attributes:{items:{"FV:2/3":"Meine Sammlung","FV:2/1":"Radio A"}}}},entities:{[id]:{platform:"sonos"},[b]:{platform:"sonos"}},services:{sonos:{get_queue:{},play_queue:{}}},callService:async(...a)=>calls.push(a),callWS:async x=>{calls.push(x);
 if(x.type==="call_service"&&x.service==="get_queue")return {response:{[id]:[{media_title:"Titel A",media_artist:"Artist A"},{media_title:"Titel B"}]}};
 if(x.media_content_type==="favorites")return {children:[{title:"Radio",media_class:"genre",can_expand:true,media_content_type:"favorites_folder",media_content_id:"object.item.audioItem.audioBroadcast"},{title:"Playlists",media_class:"playlist",can_expand:true,media_content_type:"favorites_folder",media_content_id:"object.container.playlistContainer"}]};
 if(x.media_content_type==="favorites_folder"&&x.media_content_id.includes("audioBroadcast"))return {children:[{title:"Radio A",can_play:true,media_class:"genre",media_content_id:"FV:2/1",media_content_type:"favorite_item_id",thumbnail:"/api/media_player_proxy/media_player.a/browse_media/favorite_item_id/FV%3A2%2F1"}]};
 if(x.media_content_type==="favorites_folder"&&x.media_content_id.includes("playlistContainer"))return {children:[{title:"Mix B",can_play:true,media_class:"playlist",media_content_id:"FV:2/2",media_content_type:"favorite_item_id",thumbnail:"https://example.test/playlist.png"}]};
 if(x.media_content_type==="playlist"&&x.media_content_id==="A:PLAYLISTS")return {children:[{title:"Native Playlist",media_content_type:"playlist",media_content_id:"SQ:1",can_expand:true,can_play:true}]};
 throw Error("Unexpected non-Sonos media request");}};
(async()=>{
 card.setConfig({entity:id,discover_sonos:true,start_view:"home",playlist_sources:["Meine Sammlung"],volume_step:5});card.hass=h;await new Promise(r=>setTimeout(r,0));
 assert.equal(card._view,"now");assert.equal(card._ids().length,2);
 // Native mute preserves volume; selected speaker and group use only capable devices.
 const aMute=card._attrs(id),bMute=card._attrs(b),restore=[aMute.supported_features,bMute.supported_features];
 aMute.supported_features|=8;bMute.supported_features|=8;aMute.is_volume_muted=false;bMute.is_volume_muted=true;
 await card._toggleMute([id,b]);assert.equal(calls.at(-2)[2].is_volume_muted,true);assert.equal(calls.at(-1)[2].is_volume_muted,true);assert.equal(calls.at(-1)[1],"volume_mute");
 const unmutedIcon=card._volumePill(id).children[0].children[0].attributes.icon; aMute.is_volume_muted=true;assert(card._allMuted([id,b]));const pill=card._volumePill(id);assert.equal(pill.children[0].children[0].attributes.icon,unmutedIcon);assert.match(pill.children[0].attributes["aria-label"],/Ton einschalten/);assert(pill.children[0].onpointerdown);
 await card._toggleMute([id,b]);assert.equal(calls.at(-1)[2].is_volume_muted,false);
 aMute.is_volume_muted=true;bMute.is_volume_muted=false;
 await card._step(id,5);assert.equal(calls.at(-1)[1],"volume_mute");assert.equal(calls.at(-1)[2].is_volume_muted,false);
 const beforeGroup=calls.length;await card._groupAction("up");assert.equal(calls.length,beforeGroup+1);assert.equal(calls.at(-1)[1],"volume_mute");
 aMute.is_volume_muted=false;await card._step(id,5);assert.equal(calls.at(-1)[1],"volume_set");
 aMute.supported_features=restore[0];bMute.supported_features=restore[1];delete aMute.is_volume_muted;delete bMute.is_volume_muted;

 assert.equal(card._el.children[0].className,"audio-head now-head");assert.equal(card._el.children[0].children.length,3);assert.equal(card._el.children[0].children[0].attributes["aria-label"],"Favoriten");assert.equal(card._el.children[0].children[1].className,"home-search");assert.equal(card._el.children[0].children[2].attributes["aria-label"],"Wiedergabeliste");assert.match(card._el.children[1].className,/audio-middle/);assert.match(card._el.children[2].className,/audio-tail now-tail/);
 // Source classification does not inspect unrelated source_list entries.
 const initialState=h.states[id];
 const sourceCases=[
   [{media_content_id:"x-rincon-mp3radio:http://example.test/stream",media_channel:"Ö3",media_content_type:"music"},"dab_plus"],
   [{media_content_id:"x-sonosapi-stream:x?sid=269",media_channel:"Fresh"},"dab_plus"],
   [{media_content_id:"x-sonosapi-stream:x?sid=232"},"dab_plus"],
   [{media_content_id:"x-sonosapi-stream:x?sid=6"},"siriusxm"],
   [{media_content_id:"x-sonosapi-stream:x?sid=37"},"siriusxm"],
   [{media_content_id:"x-sonosapi-stream:x?sid=204",media_channel:"Radio"},"apple_music"],
   [{media_content_id:"x-sonos-http:x?sid=239",media_content_type:"audiobook"},"audible"],
   [{app_name:"Audible",media_content_type:"music"},"audible"],
   [{media_content_id:"https://www.audible.de/example"},"audible"],
   [{media_content_type:"audiobook",media_title:"An audiobook"},"sonos"],
   [{media_content_id:"x-sonos-http:x?sid=9",media_content_type:"music"},"spotify"],
   [{media_content_id:"x-sonos-vli:RINCON_0,spotify:track:abc"},"spotify"],
   [{media_content_id:"x-sonos-vli:RINCON_0,airplay:",media_content_type:"music"},"airplay"],
   [{source:"AirPlay",media_content_id:"x-rincon-stream:RINCON_0"},"airplay"],
   [{source:"TV",media_content_id:"x-sonos-htastream:x"},"tv"],
   [{media_content_id:"x-rincon-stream:RINCON_0"},"line_in"],
   [{media_channel:"🇮🇹 Radio Roma",media_content_type:"music"},"dab_plus"],
   [{media_channel:"W🇺🇸 SiriusXM Hits 1",media_content_type:"music"},"siriusxm"],
   [{media_channel:"W🇺🇸 100.3 WNIC",media_content_type:"music"},"siriusxm"],
   [{media_channel:"100.3 WNIC",source_list:["W🇺🇸 100.3 WNIC","🇮🇹 Radio"]},"siriusxm"],
   [{media_channel:"🇩🇪 Radio Beispiel",media_content_id:"x-sonosapi-hls:x"},"dab_plus"],
   [{media_channel:"Radio Italia Trend",media_content_id:"x-rincon-mp3radio:x"},"dab_plus"],
   [{media_channel:"W🇺🇸 Example",media_content_id:"x-sonosapi-stream:x?sid=232"},"siriusxm"],
   [{media_channel:"🇫🇷 France Info",media_content_type:"music"},"dab_plus"],
   [{media_title:"🇬🇧 BBC Radio",media_content_type:"music"},"dab_plus"],
   [{media_channel:"Radio station",media_country:"US",media_content_type:"radio"},"siriusxm"],
   [{media_content_id:"x-rincon-mp3radio:x",media_channel:"Apple Music Hits"},"apple_music"],
   [{media_title:"Ein Song",media_content_type:"music",source_list:["W🇺🇸 100.3 WNIC","Radio Italia","Apple Music Hits"]},"sonos"]
 ];
 for(const [a,expected] of sourceCases){
   h.states[id]={state:"playing",attributes:{...a,group_members:[id,b]}};
   assert.equal(card._sourceBrand(),expected,JSON.stringify(a));
   const bar=card._sourceBar();assert.equal(bar.dataset.source,expected);
   if(["spotify","apple_music","audible"].includes(expected)){
     const scheme={spotify:"spotify://",apple_music:"music://",audible:"audible://"}[expected];
     assert.equal(bar.tagName,"A");assert.equal(bar.attributes.href,scheme);
     let opened="",stopped=false,prevented=false;
     sandbox.window.location={assign:url=>{opened=url;}};
     bar.onclick({button:0,stopPropagation(){stopped=true},preventDefault(){prevented=true}});
     assert.equal(opened,scheme);assert(stopped&&prevented);
     sandbox.window.location={assign:()=>{throw Error("unsupported")}};
     prevented=false;bar.onclick({button:0,stopPropagation(){},preventDefault(){prevented=true}});
     assert.equal(prevented,false);assert.equal(bar.attributes.href,scheme);
     delete sandbox.window.location;
   }
   else assert.equal(bar.tagName,"DIV");
   if(expected==="dab_plus")assert.equal(bar.children[0].src,"https://upload.wikimedia.org/wikipedia/de/f/fb/DAB%2B_Logo_2017.svg");
   if(expected==="audible"){assert.equal(bar.children[1].textContent,"Audible");assert.equal(bar.children[2].src,"https://upload.wikimedia.org/wikipedia/commons/d/d2/Audible_logo.svg");bar.children[2].onload();assert.equal(bar.children[0].hidden,false);assert.equal(bar.children[1].hidden,true);}
   if(expected==="siriusxm")assert.match(bar.children[0].style["--source-logo"],/^url\("data:image\/png;base64,/);
 }
 h.states[id]={state:"playing",attributes:{group_members:[b,id]}};
 const bState=h.states[b];h.states[b]={state:"playing",attributes:{media_content_id:"x-sonos-vli:RINCON_0,airplay:"}};
 assert.equal(card._sourceBrand(),"airplay");h.states[b]=bState;
 h.states[id]={state:"idle",attributes:{media_channel:"🇮🇹 Radio Roma"}};assert.equal(card._sourceBrand(),"unknown");
 h.states[id]=initialState;
 {const mini=()=>{const m=new E("m"),t=new E("t");m.classList={add(){}};t.classList={add(){}};card._now(m,t);return m.children.at(-1).children.at(-1).children?.find?.(x=>/source-bar/.test(x.className));};
  const keep=h.states[id];h.states[id]={state:"playing",attributes:{...attrs,app_name:"Spotify",group_members:[id]}};assert.match(mini().className,/source-mini/);assert.equal(mini().dataset.source,"spotify");
  card._c.show_source_bar=false;assert.equal(mini(),undefined);delete card._c.show_source_bar;h.states[id]=keep;
  card._c.show_search=false;assert.equal(card._head().children.length,3);assert.equal(card._head().children[1].className,"head-space");delete card._c.show_search;}
 assert(C.getConfigForm().schema.some(x=>x.name==="show_source_bar"));
 assert(C.getConfigForm().schema.some(x=>x.name==="cover_volume_gesture"));
 assert.match(card.shadowRoot.innerHTML,/\.group-panel \.audio-head \.round,\.group-panel \.group-card \.round,\.group-panel \.group-actions \.round\{[^}]*width:var\(--myhs-popup-toolbar-height,54px\)/);
 assert.doesNotMatch(card.shadowRoot.innerHTML,/\.group-panel \.pill button\{/);assert.doesNotMatch(card.shadowRoot.innerHTML,/\.group-panel \.pill\{background:transparent/);
 // Synthetic two-finger events: real touch requires on-device testing.
 const touch=(deg=0,shift=0,radius=50)=>[{identifier:1,clientX:150+shift,clientY:150},{identifier:2,clientX:150+shift+Math.cos(deg*Math.PI/180)*radius,clientY:150+Math.sin(deg*Math.PI/180)*radius}];
 const evt=touches=>({touches,targetTouches:touches,cancelable:true,preventDefault(){this.prevented=true;}});
 const settled=()=>new Promise(r=>setTimeout(r,180));
 h.states[id]={state:"playing",attributes:{...attrs,group_members:[id],volume_level:.5}};card.hass=h;
 let cover=card.shadowRoot.querySelector(".now-cover");
 let single=evt(touch().slice(0,1));cover.ontouchstart(single);assert.equal(single.prevented,undefined);assert.equal(card._coverGesture,null);
 let start=evt(touch(0));cover.ontouchstart(start);assert.equal(start.prevented,true);assert.equal(card._coverGesture.target,50);assert.equal(card._coverGesture.overlay.hidden,false);
 const writeCount=calls.length;
 cover.ontouchmove(evt(touch(0,20,90)));assert.equal(calls.length,writeCount);
 cover.ontouchmove(evt(touch(90)));assert.equal(card._coverGesture.target,75);
 // HA feedback must not replace the active cover DOM.
 h.states[id]={state:"playing",attributes:{...attrs,group_members:[id],volume_level:.75}};card.hass=h;assert.equal(card.shadowRoot.querySelector(".now-cover"),cover);
 cover.ontouchmove(evt(touch(180)));assert.equal(card._coverGesture.target,100);
 cover.ontouchmove(evt(touch(-90)));assert.equal(card._coverGesture.target,100);
 cover.ontouchmove(evt(touch(-180)));assert.equal(card._coverGesture.target,75);
 cover.ontouchend(evt(touch().slice(0,1)));assert.equal(card._coverGesture,null);await settled();
 assert.equal(calls.at(-1)[1],"volume_set");assert.equal(calls.at(-1)[2].volume_level,.75);assert.equal(calls.at(-1)[3].entity_id,id);
 assert(calls.slice(writeCount).filter(c=>c[1]==="volume_set").length<=2);
 h.states[id]={state:"playing",attributes:{...attrs,group_members:[id],volume_level:.02}};card.hass=h;cover=card.shadowRoot.querySelector(".now-cover");
 cover.ontouchstart(evt(touch(179)));cover.ontouchmove(evt(touch(-179)));assert.equal(card._coverGesture.target,3);
 cover.ontouchmove(evt(touch(89)));assert.equal(card._coverGesture.target,0);cover.ontouchend(evt([]));await settled();assert.equal(calls.at(-1)[2].volume_level,0);
 // Group: every speaker follows, their balance stays, and turning back restores the former levels.
 {const old=h.states[b],g=[id,b],vol=()=>Object.fromEntries(calls.slice(mark).filter(c=>c[1]==="volume_set").map(c=>[c[3].entity_id,c[2].volume_level]));let mark=calls.length;
  h.states[id]={state:"playing",attributes:{...attrs,group_members:g,volume_level:.4}};h.states[b]={...old,state:"playing",attributes:{...attrs,...old.attributes,supported_features:attrs.supported_features,group_members:g,volume_level:.2}};card.hass=h;cover=card.shadowRoot.querySelector(".now-cover");
  cover.ontouchstart(evt(touch(0)));assert.equal(card._coverGesture.target,30);cover.ontouchmove(evt(touch(-54)));assert.equal(card._coverGesture.target,15);await settled();assert.deepEqual(vol(),{[id]:.2,[b]:.1});
  cover.ontouchmove(evt(touch(0)));assert.equal(card._coverGesture.target,30);await settled();assert.deepEqual(vol(),{[id]:.4,[b]:.2},"Turning back restores the levels");
  cover.ontouchmove(evt(touch(126)));assert.equal(card._coverGesture.target,65);cover.ontouchend(evt([]));await settled();assert.deepEqual(vol(),{[id]:.7,[b]:.6});
  h.states[b]=old;}
 h.states[id]=initialState;card.hass=h;card._c.cover_volume_gesture=false;card._render();assert.equal(card.shadowRoot.querySelector(".now-cover").ontouchstart,undefined);delete card._c.cover_volume_gesture;card._render();
 console.log("PASS: cover rotation, angle wrap, clamping, HA update continuity, throttled final value, single-touch scrolling, editor option.");
 assert.match(card.shadowRoot.innerHTML,/\.audio-head\.now-head \.home-search,\.now-head \.head-space\{flex:1 1 0/);
 assert.match(card.shadowRoot.innerHTML,/\.source-bar \.source-logo,\.source-bar \.source-mask\{width:min\(100%,104px\);max-width:100%;height:22px;[^}]*margin-inline:auto/);
 assert.match(card.shadowRoot.innerHTML,/\.source-bar \.source-logo\{display:block;object-fit:contain;object-position:50% 50%/);
 assert.match(card.shadowRoot.innerHTML,/\.now-cover\{width:min\(100%,100cqh\);max-width:100%;max-height:100%;[^}]*aspect-ratio:1/);
 assert.match(card.shadowRoot.innerHTML,/\.now-body\{[^}]*overflow:hidden/);
 assert.doesNotMatch(card.shadowRoot.innerHTML,/\.now-cover\{width:300px/);
 // Responsive layout structure: playback buttons and timeline are outside the middle,
 // the cover is in a flexible size-contained slot and the main transport can't wrap.
 const nowMiddle=card._el.children[1],nowTail=card._el.children[2];
 assert.equal(nowMiddle.querySelector(".transport"),null);
 assert.equal(nowMiddle.querySelector(".progress"),null);
 assert(nowMiddle.querySelector(".now-art-slot").querySelector(".now-cover"));
 assert(nowTail.querySelector(".progress"));const transport=nowTail.querySelector(".transport");
 assert(transport.children.some(e=>e.dataset.slot==="play"&&e.className==="big"));
 assert(nowTail.querySelector(".volume-line"));
 assert.match(card.shadowRoot.innerHTML,/\.now-art-slot\{[^}]*flex:0 1 auto!important;min-height:0;height:100cqw;[^}]*container-type:size/);
 assert.match(card.shadowRoot.innerHTML,/\.transport\{display:grid;[^}]*flex-wrap:nowrap/);
 assert.match(card.shadowRoot.innerHTML,/\.now-body\{flex:0 1 auto;/);
 assert.match(card.shadowRoot.innerHTML,/\.now-tail\{[^}]*flex:1 0 auto;display:flex;flex-direction:column/);
 assert.match(card.shadowRoot.innerHTML,/\.now-footer \.volume-line\{margin-top:auto\}/);
 assert.match(card.shadowRoot.innerHTML,/@container myhs-audio-shell \(max-height:410px\)/);
 // Measurement uses actual available viewport, even with a popup taller than it.
 const measured=new C();measured.isConnected=true;measured.getClientRects=()=>[{}];measured.getBoundingClientRect=()=>({top:100});
 measured.classList.contains=()=>false;measured.style.getPropertyValue=k=>measured.style[k]||"";measured.toggleAttribute=(k,v)=>measured.attributes[k]=v;
 sandbox.getComputedStyle=el=>({paddingBottom:"12px",getPropertyValue:()=>el===measured?"76px":""});
 sandbox.window.visualViewport={height:600,offsetTop:0};measured._measureScreen();assert.equal(measured.style["--myhs-audio-available-height"],"424px");
 const popup=new E("div");popup.localName="myhs-popup-flaeche";popup.classList.contains=k=>false;popup.getBoundingClientRect=()=>({bottom:800});
 measured.parentNode=popup;measured._measureScreen();assert.equal(measured.style["--myhs-audio-available-height"],"500px");
 popup.getBoundingClientRect=()=>({bottom:490});measured._measureScreen();assert.equal(measured.style["--myhs-audio-available-height"],"378px");
 popup.getBoundingClientRect=()=>({bottom:491});measured._measureScreen();assert.equal(measured.style["--myhs-audio-available-height"],"378px");sandbox.window.visualViewport={height:300,offsetTop:0,scale:2};measured._measureScreen();assert.equal(measured.style["--myhs-audio-available-height"],"378px");
 delete sandbox.window.visualViewport;
 console.log("PASS: fixed transport/timeline/volume footer, flexible cover, no wrapping, viewport/popup bounds.");
 const timed=card._timeline(),range=timed.children[0];assert.equal(range.type,"range");assert.equal(range.style["--au-progress"],"20%");assert.equal(timed.children[1].children[0].textContent,"00:20");
 range.value=60;range.oninput();assert.equal(range.style["--au-progress"],"60%");assert.equal(timed.children[1].children[0].textContent,"01:00");range.onchange();assert.equal(calls.at(-1)[1],"media_seek");assert.equal(calls.at(-1)[2].seek_position,60);
 const orig=h.states[id];h.states[id]={state:"playing",attributes:{...attrs,media_content_type:"radio",media_channel:"Radio A",media_duration:150}};
 const live=card._timeline();assert.equal(live.children[0].children[0].className,"stream-track");assert.equal(live.children[0].children[0].children[0].className,"stream-segment running");assert.equal(live.children[1].children[0].textContent,"Live");const since=card._liveSince;card._timeline();assert.equal(card._liveSince,since);
 h.states[id].state="paused";assert.equal(card._timeline().children[0].children[0].children[0].className,"stream-segment");
 h.states[id].state="idle";assert.equal(card._timeline().children[0].children[0].className,"stream-track idle");
 h.states[id]=orig;card._render();
 assert.equal(calls.filter(c=>c.type==="media_player/browse_media").length,4);
 assert.deepEqual(Array.from(card._sections.radio,i=>i.title),["Radio A"]);assert.match(card._sections.radio[0].thumbnail,/FV%3A2%2F1/);assert.equal(card._tile(card._sections.radio[0],"radio").children[0].children[1].src,card._sections.radio[0].thumbnail);
 assert.deepEqual(Array.from(card._sections.playlist,i=>i.title),["Mix B","Native Playlist","Meine Sammlung"]);
 assert.deepEqual(Array.from(card._sections.inputs,i=>i.title),["TV"]);
 // Radio artwork: use actual track art first, then current HA image and exact station favorite.
 const radioOriginal=h.states[id],testRadio={media_content_id:"x-rincon-mp3radio:http://example.test/stream",media_channel:"Radio A",media_artist:"Test Artist",media_title:"Test Song",entity_picture:"https://example.test/station.jpg"};
 h.states[id]={state:"playing",attributes:testRadio};
 assert(C.getConfigForm().schema.some(x=>x.name==="radio_cover_lookup"));
 assert.equal(C.editorDefaults.radio_cover_lookup,false);
 let art=card._currentArt();assert.equal(art.children[1].src,"https://example.test/station.jpg");
 // A failed HA picture rolls over to the independently supplied favorite thumbnail.
 art.children[1].onerror();assert.equal(art.children[1].src,card._sections.radio[0].thumbnail);
 h.states[id].attributes={...testRadio,media_album_art_uri:"https://example.test/album.jpg"};
 art=card._currentArt();assert.equal(art.children[1].src,"https://example.test/album.jpg");
 const query=vm.runInContext('myhsRadioTrack({media_channel:"Radio A",media_title:"Test Artist - Test Song"})',sandbox);
 assert.equal(query.artist,"Test Artist");assert.equal(query.title,"Test Song");
 assert.equal(vm.runInContext('myhsRadioTrack({media_channel:"Radio A",media_title:"Radio A",media_artist:"Radio A"}).key',sandbox),undefined);
 const group="11111111-2222-3333-4444-555555555555",release="aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
 const wrong="99999999-2222-3333-4444-555555555555";
 const mb={recordings:[{title:"Test Song","artist-credit":[{name:"Wrong Artist"}],releases:[{id:wrong}]},{title:"Different Song","artist-credit":[{name:"Test Artist"}],releases:[{id:wrong}]},{title:"Test Song","artist-credit":[{name:"Test Artist"},{name:"Second Artist"}],releases:[{id:release,status:"Official","release-group":{id:group,title:"Test Song","primary-type":"Single"}}]}]};
 sandbox.mb=mb;sandbox.q=query;
 const urls=vm.runInContext("myhsRadioArtMatches(mb,q)",sandbox);assert.equal(urls.length,2);assert.equal(urls[0],"https://coverartarchive.org/release-group/"+group+"/front-500");
 let queries=0;
 sandbox.fetch=async (url,opts)=>{queries++;assert(url.startsWith("https://musicbrainz.org/ws/2/recording/"));assert(decodeURIComponent(url).includes('recording:"Test Song" AND artist:"Test Artist"'));assert.equal(opts.credentials,"omit");assert.equal(opts.referrerPolicy,"no-referrer");return {ok:true,json:async()=>mb};};
 h.states[id].attributes=testRadio;
 card._currentArt();assert.equal(queries,0);
 card._c.radio_cover_lookup=true;
 // First render stays on local artwork while public catalog lookup is pending.
 card._artFailures.clear();art=card._currentArt();assert.equal(art.children[1].src,testRadio.entity_picture);
 const entry=vm.runInContext("myhsRadioArtEntry(q)",sandbox);await entry.pending;
 art=card._currentArt();assert.equal(art.children[1].src,urls[0]);assert.equal(queries,1);
 art.children[1].onerror();assert.equal(art.children[1].src,urls[1]);art.children[1].onerror();assert.equal(art.children[1].src,testRadio.entity_picture);
 card._currentArt();assert.equal(queries,1);
 card._c.radio_cover_lookup=false;art=card._currentArt();assert.equal(art.children[1].src,testRadio.entity_picture);
 // Server-side REST command is preferred when installed; browser fetch is not needed.
 const originalWS=h.callWS;let serverQueries=0;
 h.services.rest_command={myhs_cover_search:{}};
 h.callWS=async request=>{if(request.domain==="rest_command"){serverQueries++;assert.equal(request.service,"myhs_cover_search");assert.equal(request.return_response,true);assert.match(request.service_data.query,/recording:"Test Song" AND artist:"Test Artist"/);return {response:{status:200,content:JSON.stringify(mb)}};}return originalWS(request);};
 card._c.radio_cover_lookup=true;card._artFailures.clear();
 h.states[id].attributes={...testRadio,media_album_name:"Antenne Bayern [Live]",media_title:"Test Artist – Test Song",media_artist:"Radio A"};
 sandbox.backendHass=h;sandbox.backendQuery=vm.runInContext('myhsRadioTrack({media_channel:"Radio A",media_title:"Test Artist – Test Song",media_artist:"Radio A",media_album_name:"Antenne Bayern [Live]"})',sandbox);
 assert.equal(sandbox.backendQuery.artist,"Test Artist");assert.equal(sandbox.backendQuery.title,"Test Song");
 card._currentArt();await vm.runInContext('myhsRadioArtEntry(backendQuery,backendHass).pending',sandbox);
 art=card._currentArt();assert.equal(art.children[1].src,urls[0]);assert.equal(serverQueries,1);assert.equal(queries,1);
 // The album tag in radio metadata is only a ranking hint, never a hard filter.
 assert.equal(vm.runInContext('myhsRadioArtMatches(mb,backendQuery)[0]',sandbox),urls[0]);
 // Non-radio music uses native art normally; if missing, the same search works.
 h.states[id].attributes={media_content_type:"music",media_artist:"Test Artist",media_title:"Test Song",entity_picture:"https://example.test/real-album.jpg"};
 art=card._currentArt();assert.equal(art.children[1].src,"https://example.test/real-album.jpg");assert.equal(serverQueries,1);
 delete h.states[id].attributes.entity_picture;card._currentArt();
 await vm.runInContext('myhsRadioArtEntry(q,backendHass).pending',sandbox);
 art=card._currentArt();assert.equal(art.children[1].src,urls[0]);assert.equal(serverQueries,2);assert.equal(queries,1);
 // The retired provider must not be exposed or called, even with an old configuration/action.
 assert(!C.getConfigForm({radio_cover_lookup:true,lastfm_cover_lookup:true}).schema.some(x=>x.name==="lastfm_cover_lookup"));
 assert(!Object.hasOwn(C.editorDefaults,"lastfm_cover_lookup"));
 assert(!fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8").includes("myhs_cover_lastfm"));
 let retiredQueries=0;h.services.rest_command.myhs_cover_lastfm={};card._c.lastfm_cover_lookup=true;
 const prevWS=h.callWS;h.callWS=async request=>{if(request.service==="myhs_cover_lastfm"){retiredQueries++;throw Error("Retired provider called");}return prevWS(request);};
 card._artFailures.clear();h.states[id].attributes=testRadio;
 art=card._currentArt();assert.equal(art.children[1].src,urls[0]);art.children[1].onerror();art.children[1].onerror();assert.equal(art.children[1].src,testRadio.entity_picture);assert.equal(retiredQueries,0);
 delete card._c.lastfm_cover_lookup;
 h.callWS=originalWS;delete h.services.rest_command;card._c.radio_cover_lookup=false;
 {// Optional radio fallback image: last in the chain, radio only, invalid values ignored.
  const fb="https://media.sonos.com/images/x-400x400.png?w=768&q=75&fit=clip&auto=format",ra={media_content_type:"channel",media_channel:"Sender X",media_title:"Sender X"};
  const old=card._c.radio_fallback_image;card._artFailures?.clear();
  const dflt=vm.runInContext("MYHS_COVER_DEFAULT",sandbox);assert(!C.getConfigForm().schema.some(x=>/fallback_image|service_images/.test(x.name)));
  card._c.radio_fallback_image=fb;
  assert.equal(JSON.stringify(card._radioArtCandidates(ra).urls),JSON.stringify([fb,dflt]));
  assert.equal(JSON.stringify(card._radioArtCandidates({...ra,entity_picture:"/a.png",station_logo:"/b.png"}).urls),JSON.stringify(["/a.png","/b.png",fb,dflt]));
  const art=card._art("/a.png","mdi:radio-tower",["/b.png",fb]),img=art.children[1];img.onerror();img.onerror();assert.equal(img.src,fb);
  assert(!card._radioArtCandidates({media_content_type:"music",media_title:"T",media_artist:"A"}).urls.includes(fb));
  card._c.radio_fallback_image="javascript:x";assert.equal(JSON.stringify(card._radioArtCandidates(ra).urls),JSON.stringify([dflt]));
  card._c.radio_fallback_image=old;card._artFailures?.clear();
 }
 {// Service image (music and radio) and opt-in station logo lookup.
  const keep=h.states[id].attributes,keepWS=h.callWS,svc={spotify:"/local/spotify.png",apple_music:"/local/apple.png",sonos_radio:"/local/sonos.png",325:"/local/bbc.png",tunein:"javascript:x"};
  card._artFailures.clear();card._c.service_images=svc;
  const last=x=>card._radioArtCandidates(x).urls.at(-2),dflt=vm.runInContext("MYHS_COVER_DEFAULT",sandbox),m={media_content_type:"music",media_title:"T",media_artist:"A"};
  assert.equal(last({...m,media_content_id:"x-sonos-spotify:spotify%3atrack%3aabc?sid=9&flags=8224&sn=3"}),svc.spotify);
  assert.equal(last({...m,media_content_id:"x-sonosapi-hls-static:song%3a1?sid=204&flags=8232&sn=5"}),svc.apple_music);
  assert.equal(last({...m,media_content_id:"x-sonosapi-stream:tunein%3a9464?sid=303&flags=8232"}),svc.sonos_radio);
  assert.equal(last({...m,media_content_id:"x-sonosapi-hls:abc?sid=325&flags=288"}),svc[325]);
  assert.equal(last({...m,media_content_id:"x-sonosapi-stream:s1?sid=254"}),undefined);
  assert.equal(card._radioArtCandidates({...m,entity_picture:"/a.png",media_content_id:"x-sonos-spotify:x?sid=9"}).urls[0],"/a.png");
  const list=[{name:"Sender Y2",favicon:"https://x.test/wrong.png"},{name:"Sender Y | MP3 128k",favicon:"http://x.test/plain.png"},{name:"SENDER Y (Köln)",favicon:"https://x.test/y.png"}];
  let n=0;h.services.rest_command={myhs_station_logo:{}};
  h.callWS=async q=>{if(q.service==="myhs_station_logo"){n++;assert.equal(q.service_data.name,"Sender Y");return {response:{status:200,content:list}};}return keepWS(q);};
  const y={media_content_type:"channel",media_channel:"Sender Y 99.5 (Pop) • Show",media_title:"Show",media_content_id:"x-sonosapi-stream:s1?sid=303"};
  h.states[id].attributes=y;card._radioArtCandidates(y);assert.equal(n,0);
  card._c.station_logo_lookup=true;card._currentArt();
  await vm.runInContext('MYHS_STATION_LOGO_CACHE.get("ha:sender y").pending',sandbox);
  assert.equal(JSON.stringify(card._radioArtCandidates(y).urls),JSON.stringify(["https://x.test/y.png",svc.sonos_radio,dflt]));assert.equal(n,1);
  // A broken local picture starts the lookup as well; a working one never does.
  const z={...y,media_channel:"Sender Z",entity_picture:"/ok.png"};h.states[id].attributes=z;card._radioArtCandidates(z);assert.equal(n,1);
  const yb={...y,entity_picture:"/broken.png"};h.states[id].attributes=yb;let drawn=0;const render=card._render,conn=card.isConnected;card._render=()=>{drawn++};card.isConnected=true;
  const a2=card._currentArt();a2.children[1].onerror();assert.equal(drawn,1);card._render=render;card.isConnected=conn;
  assert.equal(card._currentArt().children[1].src,"https://x.test/y.png");
  h.callWS=keepWS;delete h.services.rest_command;h.states[id].attributes=keep;delete card._c.service_images;delete card._c.station_logo_lookup;card._artFailures.clear();
 }
 h.states[id]=radioOriginal;card._artFailures.clear();card._render();
 console.log("PASS: current radio song cover, exact artist/title matching, opt-in and cached requests, native/station fallback; retired provider removed.");
 card._go("home");const [head,middle,tail]=card._el.children;
 assert.equal(card._el.children.length,3);assert.equal(head.className,"audio-head home-head");assert.equal(head.children.at(-1).attributes["aria-label"],"Quellen durchsuchen");
 assert.equal(middle.className,"audio-middle");
 const sectionOrder=()=>Array.from(card.shadowRoot.querySelector(".scroll").children,e=>e.children[0].className==="section-head"?e.children[0].children[0].textContent:e.children[0].textContent);
 assert.deepEqual(sectionOrder(),["Zuletzt gespielt","Radio","Playlists","Apple Music","Eingänge"]);
 card._c.source_order=["playlist","radio","recent","unknown","playlist"];card._render();assert.deepEqual(sectionOrder(),["Playlists","Apple Music","Radio","Zuletzt gespielt","Eingänge"]);
 card._c.source_order=["radio"];card._render();assert.deepEqual(sectionOrder(),["Radio","Zuletzt gespielt","Playlists","Apple Music","Eingänge"]);
 delete card._c.source_order;card._render();assert.deepEqual(sectionOrder(),["Zuletzt gespielt","Radio","Playlists","Apple Music","Eingänge"]);
 assert.equal(tail.children[0].children[0].className,"mini");assert.equal(tail.children[0].children[1].className,"volume-line");
 card.shadowRoot.querySelector(".audio-middle").scrollTop=137;card._render();assert.equal(card._el.children[1].scrollTop,137);card._go("now");assert.equal(card._el.children[1].scrollTop,0);card._go("home");assert.equal(card._group().length,2);
 assert(C.getConfigForm().schema.find(x=>x.name==="source_order").selector.select.reorder);
 assert(C.getConfigForm().schema.some(x=>x.name==="spotifyplus_entity"));
 assert(!C.getConfigForm({show_search:false}).schema.some(x=>x.name==="spotifyplus_entity"));
 // Radio search remains restricted to Sonos favorites and works without SpotifyPlus.
 card._c.show_service_playlists=false; // the rows have their own test below
 card._openSearch();assert.equal(card._searchTab,"radio");assert(card._searchPanel);const searchInput=card._searchInput;
 assert.equal(card._searchClear.hidden,true);
 searchInput.value="RADIO";searchInput.oninput();assert.equal(card._searchResultsEl.children.filter(x=>x.className==="search-result").length,1);
 assert.equal(card._searchClear.hidden,false);card._searchClear.onclick({stopPropagation(){}});assert.equal(searchInput.value,"");assert.equal(card._searchQuery,"");assert.equal(card._searchClear.hidden,true);
 assert.match(card.shadowRoot.innerHTML,/\.search-field input\[type=search\]\{[^}]*-webkit-appearance:none[^}]*border:0!important[^}]*outline:none!important[^}]*box-shadow:none!important/);
 assert.match(card.shadowRoot.innerHTML,/\.search-field:focus-within\{[^}]*outline:0;box-shadow:none/);
 assert.match(card.shadowRoot.innerHTML,/\.search-tabs button\[aria-pressed=true\],\.search-kinds button\[aria-pressed=true\]\{[^}]*box-shadow:none/);
 card._render();assert.equal(card._searchInput,searchInput);
 card._closeSearch();assert.equal(card._searchOpen,false);await new Promise(r=>setTimeout(r,10));
 await card._step(id,5);assert.equal(calls.at(-1)[2].volume_level,1);await card._step(b,-5);assert.equal(calls.at(-1)[2].volume_level,0);
 await card._toggle(id);assert.equal(calls.at(-1)[1],"media_pause");await card._toggle(b);assert.equal(calls.at(-1)[1],"media_play");
 await card._activate(card._sections.radio[0]);assert.equal(calls.at(-1)[1],"play_media");assert.equal(card._recent.length,1);
 await card._activate(card._sections.inputs[0]);assert.equal(calls.at(-1)[1],"select_source");assert.equal(card._recent.length,1);
 await card._activate(card._sections.playlist[1]);assert.equal(calls.at(-1)[2].media_content_type,"playlist");assert.equal(calls.at(-1)[2].media_content_id,"Native Playlist");assert.equal(card._recent.length,2);
 {
 // SpotifyPlus metadata lookup; playback is an authorized native Sonos media service, no audio URL or Spotify player streaming.
 const spotifyAccount="media_player.spotifyplus_test",spotifyId="Abcdefghijklmnopqrstuv",otherId="Zbcdefghijklmnopqrstuv";
 h.states[spotifyAccount]={state:"idle",attributes:{}};h.entities[spotifyAccount]={platform:"spotifyplus"};
 h.services.spotifyplus={search_tracks:{},search_albums:{},search_playlists:{},get_playlist_favorites:{},get_playlist_items:{}};
 const wsOriginal=h.callWS,queries=[];
 let pending=null;
 h.callWS=async request=>{
   if(request.domain!=="spotifyplus")return wsOriginal(request);
   queries.push(request);
   if(request.service==="get_playlist_items")return {response:{result:{items:[{track:{id:spotifyId,uri:"spotify:track:"+spotifyId,name:"Playlist Track",artists:[{name:"Artist"}]}}],total:1}}};
   const type=request.service==="search_tracks"?"track":request.service==="search_albums"?"album":"playlist";
   const item={id:spotifyId,uri:"spotify:"+type+":"+spotifyId,name:"Ergebnis",artists:[{name:"Artist"}],images:[{url:"https://example.test/cover.png"}],album:{images:[{url:"https://example.test/album.png"}]},owner:{display_name:"Test User"}};
   if(request.service_data.criteria==="old")return new Promise(resolve=>{pending=()=>resolve({response:{result:{items:[{...item,name:"Alt"}],total:1}}});});
   if(request.service==="get_playlist_favorites"&&request.service_data.filter_criteria==="weit hinten")return {response:{result:{items:request.service_data.offset===50?[{...item,name:"Weit hinten"}]:[],total:70}}};
   const items=request.service_data.offset===10?[{...item,id:otherId,uri:"spotify:"+type+":"+otherId,name:"Zweiter Treffer"}]:[item,null,{...item,uri:"https://evil.test/audio.mp3"},{...item,is_playable:false}];
   return {response:{result:{items,total:11}}};
 };
 const beforeSpotifyState=h.states[id];h.states[id]={state:"playing",attributes:{...attrs,app_name:"Spotify",media_content_id:"spotify:track:"+spotifyId}};card.hass=h;card._openSearch();assert.equal(card._searchTab,"spotify");h.states[id]={state:"idle",attributes:{...attrs}};card.hass=h;assert.equal(card._lastAudioSource().tab,"spotify");h.states[id]=beforeSpotifyState;
 card._searchQuery="test";assert(await card._spotifySearch());assert.equal(card._searchItems.length,1);
 assert.equal(queries.at(-1).service,"search_tracks");assert.equal(queries.at(-1).service_data.entity_id,spotifyAccount);assert.equal(queries.at(-1).return_response,true);
 assert.equal(card._searchItems[0].thumbnail,"https://example.test/album.png");assert.equal(card._searchItems[0].media_content_id,"https://open.spotify.com/track/"+spotifyId);
 assert.equal(card._searchNext,10);assert(await card._spotifySearch(true));assert.equal(card._searchItems.length,2);assert.equal(card._searchNext,null);
 card._searchChange("old","spotify","track",true);await Promise.resolve();assert(pending);
 card._searchChange("new","spotify","album",true);await new Promise(r=>setTimeout(r,0));
 pending();await new Promise(r=>setTimeout(r,0));assert.equal(card._searchItems[0].media_content_type,"album");assert.notEqual(card._searchItems[0].title,"Alt");
 assert.equal(queries.at(-1).service,"search_albums");
 card._searchChange("mix","spotify","playlist",true);await new Promise(r=>setTimeout(r,0));assert.equal(queries.at(-1).service,"search_playlists");
 card._searchChange("weit hinten","spotify","own",true);await new Promise(r=>setTimeout(r,0));assert.equal(queries.at(-1).service_data.offset,50);assert.equal(card._searchItems[0].title,"Weit hinten");
 card._searchChange("","spotify","own",true);await new Promise(r=>setTimeout(r,0));assert.equal(queries.at(-1).service,"get_playlist_favorites");assert.equal(card._searchItems[0].media_content_type,"playlist");
 const addItem=card._searchItems[0],queueButtons=(node)=>[...node.children].flatMap(x=>[...(String(x.attributes?.["aria-label"]||"").includes("zur Warteschlange hinzufügen")?[x]:[]),...queueButtons(x)]);
 assert.equal(queueButtons(card._searchResultsEl).length,0);
 assert.equal(card._canSearchAdd(addItem),false);const beforeAdd=calls.length;assert.equal(await card._searchAdd(addItem),false);assert.equal(calls.length,beforeAdd);
 assert(await card._openPlaylist(addItem));assert.equal(card._playlistDetail.items[0].title,"Playlist Track");assert.equal(card._playlistHead.hidden,false);const track=card._playlistDetail.items[0];assert.equal(queueButtons(card._searchResultsEl).length,1);assert(card._canSearchAdd(track));assert(await card._searchAdd(track));assert.equal(calls.at(-1)[2].enqueue,"add");assert.equal(calls.at(-1)[2].media_content_type,"track");assert.equal(calls.at(-1)[3].entity_id,id);assert(card._searchOpen);assert.match(card._searchMessage,/hinzugefügt/);
 card._closePlaylist();assert.equal(card._playlistHead.hidden,true);assert.equal(queueButtons(card._searchResultsEl).length,0);
 assert.equal(addItem.subtitle.includes("Test User"),false);
 {const entry=card._searchResultsEl.children.find(x=>x.className==="search-entry"),text=entry.children[0].children.find(x=>x.className==="search-text");assert.equal(text.children.length,1,"Playlists show only their name");assert.match(entry.children.at(-1).attributes["aria-label"],/ abspielen$/);}
 {const clean=(title,slug)=>card._normalizeApplePlaylists([{title,_appleMetadata:true,media_content_type:"playlist",media_content_id:"https://music.apple.com/de/playlist/"+slug+"/pl.abc",_apple:true}])[0].title;
  assert.equal(clean("Deep House von Max Muster","deep-house"),"Deep House");assert.equal(clean("„Today's Hits“ von Apple Music Hits auf Apple Music","todays-hits"),"Today's Hits");assert.equal(clean("Best of von Wegen Lisbeth","best-of-von-wegen-lisbeth"),"Best of von Wegen Lisbeth");}
 const countBefore=calls.length;await card._searchPlay(card._searchItems[0]);assert.equal(card._searchOpen,false);assert.equal(calls.length,countBefore+1);
 assert.equal(calls.at(-1)[0],"media_player");assert.equal(calls.at(-1)[1],"play_media");assert.equal(calls.at(-1)[2].media_content_id,"https://open.spotify.com/playlist/"+spotifyId);assert.equal(calls.at(-1)[2].enqueue,"play");assert.equal(calls.at(-1)[3].entity_id,id);
 assert.equal(card._recent[0]._spotify,true);assert.equal(card._sections.playlist.some(x=>x._spotify),false);
 assert.equal(await card._activate({_spotify:true,media_content_id:"https://evil.test/stream",media_content_type:"track",can_play:true}),false);
 {const keepState=h.states[id],keepEntity=h.entities[id],sid="sensor.beam_audio_input_format";
  h.states[id]={state:"playing",attributes:{...attrs,group_members:[id],source:"TV",media_title:"TV",media_content_id:"x-sonos-htastream:x"}};
  h.entities[id]={...keepEntity,platform:"sonos",device_id:"beam"};h.entities[sid]={platform:"sonos",device_id:"beam",translation_key:"audio_input_format"};
  for(const [state,label,icon] of [["Dolby Atmos (DD+)","Atmos","mdi:dolby"],["Dolby Digital Plus 5.1","Digital+","mdi:dolby"],["Dolby 5.1","Digital","mdi:dolby"],["Dolby Multichannel PCM 7.1","PCM","mdi:dolby"],["Stereo","Stereo","mdi:television"],["PCM 5.1","PCM 5.1","mdi:television"],["Silence","TV","mdi:television"],["unavailable","TV","mdi:television"]]){h.states[sid]={state,attributes:{}};const b=card._tvBrand();assert.equal(b.label,label,state);assert.equal(b.icon,icon,state);}
  delete h.states[sid];delete h.entities[sid];assert.equal(card._tvBrand().label,"TV");h.states[id]=keepState;h.entities[id]=keepEntity;}
 // "Zuletzt gespielt" per signed-in user: separate lists, shared between that user's devices.
 {const wait=()=>new Promise(r=>setTimeout(r,10)),server={},keepWS=h.callWS,keepUser=h.user,keepRecent=card._recent,fav=(t)=>({title:t,_sonosFavorite:true,media_content_type:"favorite_item_id",media_content_id:"FV:"+t,can_play:true});
  h.callWS=async q=>{const u=h.user.id;if(q.type==="frontend/get_user_data")return {value:server[u]?.[q.key]??null};if(q.type==="frontend/set_user_data"){(server[u]||(server[u]={}))[q.key]=JSON.parse(JSON.stringify(q.value));return null;}return keepWS(q);};
  const login=u=>{h.user={id:u};card._loadRecent();},titles=()=>Array.from(card._recent,x=>x.title),newDevice=()=>{for(const k of [...storage.keys()])if(k.startsWith("myhs-sonos-recent"))storage.delete(k);card._historyByPlayer.clear();vm.runInContext("myhsRecentSync.clear()",sandbox);};
  newDevice();storage.set("myhs-sonos-recent-v1:"+card._selected,JSON.stringify([fav("Alt")]));sandbox.localStorage.removeItem=k=>storage.delete(k);
  login("pascal");assert.deepEqual(titles(),["Alt"]);await wait();assert(!storage.has("myhs-sonos-recent-v1:"+card._selected));
  card._remember(fav("A"));card._remember(fav("B"));await wait();assert.deepEqual(titles(),["B","A","Alt"]);
  login("jan");assert.deepEqual(titles(),[]);await wait();assert.deepEqual(titles(),[]);card._remember(fav("C"));await wait();assert.deepEqual(titles(),["C"]);
  newDevice();login("pascal");await wait();assert.deepEqual(titles(),["B","A","Alt"],"The list follows the user to another device");
  newDevice();login("jan");await wait();assert.deepEqual(titles(),["C"]);
  h.callWS=async()=>{throw Error("offline");};card._remember(fav("D"));await wait();assert.deepEqual(titles(),["D","C"],"Without the server the device copy still works");
  newDevice();h.callWS=keepWS;h.user=keepUser;card._recent=keepRecent;}
 // Apple playlists are common to all users; only administrators can change the common list.
 {const users={},keepWS=h.callWS,keepUser=h.user;let system=null;
  const pl=n=>({title:n,_apple:true,_appleMetadata:true,thumbnail:"https://is1-ssl.mzstatic.com/image/"+n+".jpg",media_class:"playlist",media_content_type:"playlist",media_content_id:"https://music.apple.com/de/playlist/"+n.toLowerCase()+"/pl."+n.toLowerCase(),can_play:true}),copy=v=>JSON.parse(JSON.stringify(v));
  h.callWS=async q=>{const u=h.user.id;if(q.type==="frontend/get_system_data")return {value:copy(system)};if(q.type==="frontend/set_system_data"){if(!h.user.is_admin)throw Error("unauthorized");system=copy(q.value);return null;}if(q.type==="frontend/get_user_data")return {value:copy(users[u]??null)};if(q.type==="frontend/set_user_data"){users[u]=copy(q.value);return null;}return keepWS(q);};
  const names=()=>Array.from(card._applePlaylists(),x=>x.title),login=async(id,is_admin)=>{h.user={id,is_admin};return card._syncApplePlaylists();},add=n=>card._syncApplePlaylists(l=>[pl(n),...l]),drop=n=>card._syncApplePlaylists(l=>l.filter(i=>i.title!==n));
  users.admin=[pl("Rock")];assert(await login("admin",true));assert.deepEqual(names(),["Rock"]);assert.equal(system.length,1);assert.equal(users.admin.length,0);
  await add("Pop");assert.deepEqual(names(),["Pop","Rock"]);assert.equal("_appleShared" in system[0],false);
  assert(await login("jan",false));assert.deepEqual(names(),["Pop","Rock"]);await add("Jazz");assert.deepEqual(names(),["Jazz","Pop","Rock"]);assert.equal(users.jan.length,1);assert.equal(system.length,2);
  await drop("Jazz");await drop("Rock");assert.deepEqual(names(),["Pop","Rock"],"Other users cannot remove common playlists");
  await login("admin",true);await drop("Rock");assert.deepEqual(names(),["Pop"]);await login("jan",false);assert.deepEqual(names(),["Pop"],"A removed playlist does not return");
  h.callWS=keepWS;h.user=keepUser;}
 // Apple share pictures are enlarged until the cover fills the tile; plain covers stay as they are.
 {const cls=u=>card._art(u).children.find(x=>x.tagName==="IMG"||x.src).className,root="https://is1-ssl.mzstatic.com/image/thumb/Features/v4/a/b.png/";
  assert.equal(cls(root+"1200x630SC.DN02-60.jpg?l=de-DE"),"framed");assert.equal(cls(root+"1200x630wp-60.jpg"),"framed");assert.equal(cls(root+"600x600SC.DN01.jpg"),"");assert.equal(cls(root+"300x300bb.jpg"),"");assert.equal(cls("https://example.test/1200x630wp-60.jpg"),"");}
 // Haptics: one signal per tap, none when switched off.
 {const sent=[],old=sandbox.window.dispatchEvent,oldEvent=sandbox.Event;sandbox.Event=class{constructor(t){this.type=t;}};sandbox.window.dispatchEvent=e=>{if(e.type==="haptic")sent.push(e.detail);return true;};
  const ev={stopPropagation(){}};card._button(null,"x",()=>{}).onclick(ev);card._button(null,"x",()=>{},"",true).onclick(ev);assert.deepEqual(sent,["light"]);
  card._c.haptic=false;card._button(null,"x",()=>{}).onclick(ev);assert.deepEqual(sent,["light"]);delete card._c.haptic;sandbox.window.dispatchEvent=old;sandbox.Event=oldEvent;}
 // Native library search and append use only the selected Sonos player.
 const libraryQueries=[];
 const spotifyWS=h.callWS;
 h.callWS=async request=>{
   if(request.type==="media_player/search_media"){
     libraryQueries.push(request);return {result:[
       {title:"Test Album",media_content_type:"album",media_class:"album",media_content_id:"A:ALBUM/Test",can_play:true},
       {title:"Unzulässig",media_content_type:"track",media_content_id:"media-source://media_source/local/test.mp3",can_play:true}
     ]};
   }
   if(request.type==="media_player/browse_media"&&request.media_content_id==="SQ:1")return {children:[{title:"Track",media_content_type:"track",media_class:"track",media_content_id:"x-file-cifs://library/music.mp3",can_play:true}]};
   return spotifyWS(request);
 };
 // Favorites: own Spotify playlists and saved Apple Music playlists get a row each, loaded once.
 {const wait=()=>new Promise(r=>setTimeout(r,5)),own=()=>queries.filter(x=>x.service==="get_playlist_favorites").length,n=own();
  assert.equal(card._serviceRows().length,0);delete card._c.show_service_playlists;card._serviceRows();await wait();const first=own();assert(first<=n+1);const rows=card._serviceRows(),names=rows.map(x=>x.children[0].children[0].textContent);
  assert.deepEqual(Array.from(names),["Spotify","Apple Music"]);assert.equal(own(),first,"The list is cached");assert.equal(card._serviceRows()[0],rows[0],"Unchanged rows keep their element");
  const more=rows[0].children[0].children[1];assert.equal(more.attributes["aria-label"],"Spotify: alle Playlists anzeigen");card._openPlaylists("spotify","own");await wait();assert.equal(card._searchOpen,true);assert.equal(card._searchTab,"spotify");assert.equal(card._searchKind,"own");card._resetSearch();
  card._c.show_service_playlists=false;}
 // The library is left out by default, in the tabs and in "Alle"; show_library: true brings it back.
 {const before=libraryQueries.length;card._openSearch();assert.deepEqual(Array.from(card._searchTabButtons.keys()),["all","radio","spotify","apple"]);
  card._searchChange("","all","track",true);await new Promise(r=>setTimeout(r,0));assert.equal(card._searchAll.length,0);assert.equal(card._searchPending,false);assert.equal(libraryQueries.length,before);
  card._rememberAudioSource("library","playlist");assert.notEqual(card._lastAudioSource().tab,"library");card._resetSearch();card._rememberSearchAll(false);}
 card._c.show_library=true;
 card._openSearch();assert.deepEqual(Array.from(card._searchTabButtons.keys()),["all","radio","spotify","apple","library"]);
 {const tiles=()=>card._homeHead().children.filter(x=>/home-service/.test(x.className)),ev=()=>({button:0,stopPropagation(){},preventDefault(){this.stopped=true}});
  assert.deepEqual(Array.from(tiles().map(x=>x.attributes.href)),["spotify://","music://"]);
  // Inside the iOS app a foreign scheme only leaves the web view as a new window.
  const opened=[],assigned=[];sandbox.window.location={assign:u=>assigned.push(u)};sandbox.window.open=(u,t)=>opened.push([u,t]);
  let e=ev();tiles()[0].onclick(e);assert.deepEqual(assigned,["spotify://"]);assert.equal(opened.length,0);
  sandbox.window.webkit={messageHandlers:{externalBus:{}}};e=ev();tiles()[1].onclick(e);assert.deepEqual(opened,[["music://","_blank"]]);assert(e.stopped);assert.equal(assigned.length,1);
  delete sandbox.window.webkit;delete sandbox.window.open;delete sandbox.window.location;
  card._c.show_apple_music=false;assert.equal(tiles().length,1);delete card._c.show_apple_music;const order=()=>Array.from(card._homeHead().children.map(x=>x.className.split(" ").find(k=>/^home-/.test(k))));
  assert.deepEqual(order(),["home-player","home-service","home-service","home-search"]);
  {let asked=0;sandbox.HTMLMediaElement=function(){};sandbox.HTMLMediaElement.prototype.webkitShowPlaybackTargetPicker=()=>{};const make=sandbox.document.createElement;sandbox.document.createElement=t=>{const e=make(t);if(t==="audio")e.webkitShowPlaybackTargetPicker=()=>{asked++};return e;};
  assert.deepEqual(order(),["home-player","home-service","home-service","home-airplay","home-search"]);assert.equal(card._homeHead().children[3].children[0].className,"airplay-logo");assert.match(card._homeHead().children[3].children[0].style["--airplay-logo"],/^url\("data:image\/png;base64,/);card._c.airplay_icon="local:x";assert.equal(card._homeHead().children[3].children[1].textContent,"AirPlay");delete card._c.airplay_icon;card._homeHead().children[3].onclick({stopPropagation(){}});assert.equal(asked,1);sandbox.document.createElement=make;delete sandbox.HTMLMediaElement;}assert.equal(card._homeHead().children.at(-1).children.length,1);
  {const w=()=>card._homeHead().children[0].children[0],keep=h.states[id];h.states[id]={state:"playing",attributes:{...attrs,group_members:[id]}};assert.match(w().className,/ playing$/);assert.equal(w().children.length,5);h.states[id]={state:"paused",attributes:{...attrs,group_members:[id]}};assert.equal(w().className,"waves");h.states[id]=keep;}
  const view=card._view,go=card._go;let went="";card._go=v=>{went=v};card._homeHead().children[0].onclick({stopPropagation(){}});assert.equal(went,"now");card._go=go;card._view=view;
  card._c.show_service_tiles=false;assert.deepEqual(order(),["home-player","home-search"]);assert.equal(card._homeHead().children[1].children.length,2);delete card._c.show_service_tiles;}
 {const t=a=>Array.from(card._trackLines(a));
  assert.deepEqual(t({media_title:"Life Is a Highway",media_artist:"Tom Cochrane",media_album_name:"Mad Mad World",media_content_type:"music"}),["Life Is a Highway","Tom Cochrane","Mad Mad World"]);
  assert.deepEqual(t({media_title:"I ADORE YOU",media_artist:"HUGEL",media_channel:"antenne 1",media_content_type:"channel"}),["I ADORE YOU","HUGEL","antenne 1"]);
  assert.deepEqual(t({media_title:"HUGEL - I ADORE YOU",media_channel:"antenne 1",media_content_type:"channel"}),["I ADORE YOU","HUGEL","antenne 1"]);
  assert.deepEqual(t({media_title:"antenne 1",media_channel:"antenne 1",media_content_type:"channel"}),["antenne 1"]);assert.deepEqual(t({media_title:"Song",media_artist:"Band",media_album_name:"Song"}),["Song","Band"]);assert.deepEqual(t({}),["Keine Wiedergabe"]);}
 {// "Alle" asks every source at once; each keeps its own state and a stale run never shows up.
  const oldFetch=sandbox.fetch,wait=()=>new Promise(r=>setTimeout(r,5));let appleCalls=0;
  sandbox.fetch=async url=>{appleCalls++;throw Error("offline");};vm.runInContext("myhsAppleLastRequest=0",sandbox);
  const nS=queries.length,nL=libraryQueries.length;card._searchChange("Test","all","track",true);await wait();
  const g=Object.fromEntries(card._allGroups("test").map(x=>[x.tab,x]));
  assert.equal(libraryQueries.length,nL+1);assert.deepEqual(queries.slice(nS).map(x=>x.service).sort(),["search_playlists","search_tracks"]);assert.equal(appleCalls,1);
  assert.equal(g.library.items[0].title,"Test Album");assert.deepEqual(Array.from(g.spotify.items.map(x=>x.media_content_type)),["track","playlist"]);assert.match(g.apple.error,/Apple/);assert.equal(g.library.busy,false);
  assert(card._searchResultsEl.children.some(x=>x.className==="search-group"&&x.children[0].textContent==="Spotify"));assert(card._searchKinds.hidden);
  const stale=card._searchAll[0];card._searchChange("","all","track",true);await wait();assert(!card._searchAll.includes(stale));assert.deepEqual(Array.from(new Set(card._searchAll.map(x=>x._searchTab))),["library"]);
  assert(card._allGroups("").some(x=>x.tab==="radio"));
  card._rememberSearchAll(true);card._closeSearch();assert.equal(card._searchAll.length,0);card._openSearch();assert.equal(card._searchTab,"all");card._rememberSearchAll(false);card._closeSearch();card._openSearch();assert.notEqual(card._searchTab,"all");
  sandbox.fetch=oldFetch;vm.runInContext("myhsAppleLastRequest=0",sandbox);
 }
 card._searchChange("Test","library","album",true);await new Promise(r=>setTimeout(r,0));
 assert.equal(libraryQueries.at(-1).entity_id,id);assert.equal(libraryQueries.at(-1).search_query,"Test");assert.equal(card._searchItems.length,1);assert.equal(card._searchItems[0].title,"Test Album");assert(card._searchKindButtons.get("own").hidden);
 assert.equal(card._canSearchAdd(card._searchItems[0]),false);assert.equal(queueButtons(card._searchResultsEl).length,0);const beforeAlbum=calls.length;assert.equal(await card._searchAdd(card._searchItems[0]),false);assert.equal(calls.length,beforeAlbum);
 card._searchChange("","library","playlist",true);await new Promise(r=>setTimeout(r,0));
 const nativeList=card._searchItems.find(i=>i._sonosPlaylist);assert(nativeList);assert.equal(await card._searchAdd(nativeList),false);assert.equal(queueButtons(card._searchResultsEl).length,0);
 assert(await card._openPlaylist(nativeList));assert.equal(queueButtons(card._searchResultsEl).length,1);assert(await card._searchAdd(card._playlistDetail.items[0]));assert.equal(calls.at(-1)[2].enqueue,"add");assert.equal(calls.at(-1)[2].media_content_type,"track");assert.equal(calls.at(-1)[2].media_content_id,"x-file-cifs://library/music.mp3");card._closePlaylist();
 assert.equal(card._canSearchAdd({_sonosFavorite:true,media_content_id:"FV:1",media_content_type:"favorite_item_id"}),false);
 card._closeSearch();h.callWS=spotifyWS;
 card._recent=card._recent.filter(i=>!i._spotify);h.callWS=wsOriginal;delete h.services.spotifyplus;delete h.states[spotifyAccount];delete h.entities[spotifyAccount];
 console.log("PASS: fixed search header, section order, radio filtering, SpotifyPlus track/album/public/saved playlist search, paging, stale responses, Sonos-only native playback, invalid URL rejection.");
 }
 {
 // Apple catalog and saved links: the HTTP request is metadata-only.
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),fetches=[];
 const originalWS=h.callWS;let shared=null;
 const publicHtml='<meta property="og:title" content="Classic Rock - Playlist - Apple Music"><meta property="og:image" content="https://is1-ssl.mzstatic.com/image/classic.jpg"><script type="application/ld+json">'+JSON.stringify({"@type":"MusicPlaylist",name:"Classic Rock",track:[{name:"Playlist Song",url:"https://music.apple.com/de/album/album/456?i=123",byArtist:{name:"Artist"}}]})+'</script>';
 h.callWS=async request=>{if(request.type==="frontend/get_user_data")return {value:shared};if(request.type==="frontend/set_user_data"){shared=JSON.parse(JSON.stringify(request.value));return;}return originalWS(request);};
 sandbox.fetch=async (url,opts)=>{
   const u=new URL(url);if(u.origin==="https://music.apple.com")return {ok:true,text:async()=>publicHtml};fetches.push([u,opts]);assert.equal(u.origin,"https://itunes.apple.com");assert.equal(u.pathname,"/search");
   return {ok:true,json:async()=>({results:[{kind:"song",trackName:"Apple Track",collectionName:"Album Name",artistName:"Artist",trackId:123,collectionId:456,artworkUrl100:"https://is1-ssl.mzstatic.com/image/test.png",previewUrl:"https://example.test/preview.mp3"},{kind:"song",trackName:"Invalid",collectionId:"bad",trackId:123}]})};
 };
 card._openSearch();card._searchChange("Artist","apple","track",true);await wait(0);
 assert.equal(card._searchItems.length,1);assert.equal(fetches.length,1);assert.equal(fetches[0][0].searchParams.get("term"),"Artist");assert.equal(fetches[0][0].searchParams.get("country"),"DE");assert.equal(fetches[0][0].searchParams.get("entity"),"song");assert.equal(fetches[0][1].credentials,"omit");
 assert.equal(card._searchKindButtons.get("own").hidden,true);
 const song=card._searchItems[0];assert.equal(song.media_content_id,"https://music.apple.com/de/album/Album-Name/456?i=123");assert(!JSON.stringify(song).includes("preview"));
 assert(await card._searchAdd(song));assert.equal(calls.at(-1)[2].enqueue,"add");assert.equal(calls.at(-1)[2].media_content_id,song.media_content_id);
 await card._searchPlay(song);assert.equal(calls.at(-1)[2].enqueue,"play");assert.equal(card._recent[0]._apple,true);
 assert.equal(card._validApple({_apple:true,media_content_type:"track",media_content_id:"https://evil.test/de/album/test/123?i=456"}),false);
 assert.equal(card._validApple({_apple:true,media_content_type:"track",media_content_id:"https://music.apple.com/de/album/test/123"}),false);
 card._openSearch();const link="https://music.apple.com/de/playlist/meine-musik/pl.u-abc123?ls=1";
 card._searchChange(link,"apple","track",true);assert.equal(card._searchKind,"playlist");
 assert(await card._saveApplePlaylist(link));assert.equal(card._searchItems.length,1);assert.equal(card._searchItems[0].title,"Classic Rock");assert.equal(card._searchItems[0].thumbnail,"https://is1-ssl.mzstatic.com/image/classic.jpg");assert.equal(shared[0].title,"Classic Rock");assert(!card._searchResultsEl.children.some(x=>String(x.textContent||"").includes("in das Suchfeld einfügen")));assert.equal(card._searchItems[0].media_content_id,"https://music.apple.com/de/playlist/meine-musik/pl.u-abc123");
 assert(storage.size>0);assert.equal(await card._saveApplePlaylist("https://evil.test/de/playlist/test/pl.u-abc"),false);
 const list=card._searchItems[0];assert.equal(card._canSearchAdd(list),false);const beforePlaylist=calls.length;assert.equal(await card._searchAdd(list),false);assert.equal(calls.length,beforePlaylist);assert(await card._openPlaylist(list));assert.equal(card._playlistDetail.items[0].title,"Playlist Song");assert(await card._searchAdd(card._playlistDetail.items[0]));assert.equal(calls.at(-1)[2].media_content_type,"track");assert.equal(calls.at(-1)[2].enqueue,"add");card._closePlaylist();
 card._closeSearch();card._openSearch();card._searchChange("","apple","playlist",true);assert.equal(card._searchItems.length,1);
 const card2=new C();card2.setConfig({entity:b});card2.hass=h;await card2._syncApplePlaylists();assert.equal(card2._applePlaylists()[0].title,"Classic Rock");await card._removeApplePlaylist(card._searchItems[0]);assert.equal(shared.length,0);assert.equal(card._searchItems.length,0);assert.equal(card._applePlaylists().length,0);
 const oldWS=h.callWS;h.services.rest_command={myhs_apple_music_search:{}};h.callWS=async request=>{
   if(request.service!=="myhs_apple_music_search")return oldWS(request);
   assert.equal(request.service_data.entity,"album");assert.equal(request.service_data.country,"AT");
   return {response:{status:200,content:{results:[{wrapperType:"collection",collectionName:"Test Album",collectionId:987,artistName:"Artist"}]}}};
 };
 card._c.apple_music_country="AT";card._searchChange("Artist","apple","album",true);await wait(3200);
 assert.equal(card._searchItems.length,1);assert.equal(card._searchItems[0].media_content_id,"https://music.apple.com/at/album/Test-Album/987");assert.equal(fetches.length,1);
 card._closeSearch();h.callWS=originalWS;delete h.services.rest_command;delete card._c.apple_music_country;
 const orig=h.states[id];h.states[id]={state:"playing",attributes:{...attrs,media_content_id:"testTrack",audio_format:"Dolby Atmos",audio_codec:"ALAC"}};
 card.hass=h;assert.deepEqual(Array.from(card._qualityBadges(),x=>x[0]),["Dolby Atmos","Lossless"]);
 h.states[id]={state:"playing",attributes:{...attrs,media_content_id:"testTrack",audio_quality:"lossy",audio_codec:"AAC"}};card.hass=h;assert.equal(card._qualityBadges().length,0);
 h.states[id]={state:"playing",attributes:{...attrs,media_content_id:"testTrack"}};card.hass=h;assert.equal(card._qualityBadges().length,0);
 card._c.audio_quality_sensor="sensor.test_quality";h.states["sensor.test_quality"]={state:"FLAC",attributes:{media_content_id:"oldTrack"}};card.hass=h;assert.equal(card._qualityBadges().length,0);
 h.states["sensor.test_quality"]={state:"FLAC",attributes:{media_content_id:"testTrack"}};card.hass=h;assert.deepEqual(Array.from(card._qualityBadges(),x=>x[0]),["Lossless"]);
 card._c.show_audio_quality=false;assert.equal(card._qualityBadges().length,0);delete card._c.show_audio_quality;delete card._c.audio_quality_sensor;delete h.states["sensor.test_quality"];
 h.states[id]=orig;card.hass=h;card._recent=card._recent.filter(i=>!i._apple);
 assert(C.getConfigForm().schema.some(x=>x.name==="show_apple_music"));assert(C.getConfigForm().schema.some(x=>x.name==="audio_quality_sensor"));
 console.log("PASS: Apple metadata, canonical Sonos play and enqueue, saved playlist lifecycle, REST fallback, confirmed format badges.");
 }
 await card._openQueue();assert.equal(card._queue.length,2);assert.equal(card._el.children[0].attributes["aria-label"],"Wiedergabeliste");assert.equal(card._el.children[0].className,"queue-panel");assert.equal(card._el.children[1].className,"audio-tail");assert.equal(card.shadowRoot.querySelector(".now-cover"),null);card._queueOpen=false;card._render();
 const length=calls.length;await card._activate({title:"HA media",can_play:true,media_content_id:"random",media_content_type:"music"});assert.equal(calls.length,length);
 card._groupOpen=true;card._render();assert.equal(card._view,"home");assert.equal(card._el.children.length,1);assert.equal(card._el.children[0].className,"group-panel");assert.equal(card._el.children[0].querySelector(".group-list").children.length,2);assert.equal(card._el.children[0].querySelector(".group-actions").children.length,2);
 assert(C.getConfigForm().schema.some(x=>x.name==="favorites_sensor"));
 assert(C.getConfigForm().schema.some(x=>x.name==="animate_player"));
 assert(C.getConfigForm().schema.some(x=>x.name==="shuffle_icon"));
 // Same control-row geometry as the existing MYHS light toolbar, not the title header.
 assert.match(card.shadowRoot.innerHTML,/:host\(\[popup-screen\]\) :is\(\.audio-head,\.search-head,\.playlist-header\)\{padding-top:var\(--myhs-audio-toolbar-top-gap,10px\)/);
 assert.match(card.shadowRoot.innerHTML,/\.now-head \.round\{[^}]*width:var\(--myhs-native-toolbar-edge\);height:var\(--myhs-popup-toolbar-height,54px\);min-height:var\(--myhs-popup-toolbar-height,54px\)/);
 assert.match(card.shadowRoot.innerHTML,/\.now-head \.round\{[^}]*padding:0;margin:0;flex:0 1 var\(--myhs-native-toolbar-edge\);min-width:40px;display:grid;place-items:center/);
 assert.match(card.shadowRoot.innerHTML,/\.now-head \.round>ha-icon\{[^}]*--mdc-icon-size:var\(--myhs-popup-toolbar-icon-size,22px\)/);
 assert.doesNotMatch(card.shadowRoot.innerHTML,/\.now-head \.round:first-child/);
 const src=card.shadowRoot.innerHTML;assert.match(src,/\.pill\{[^}]*height:var\(--myhs-popup-toolbar-height,54px\)/);assert.match(src,/\.group-pill\{[^}]*height:var\(--myhs-popup-toolbar-height,54px\)/);assert.match(src,/\.group-pill>ha-icon,\.pill button>ha-icon\{--mdc-icon-size:var\(--myhs-popup-toolbar-icon-size,22px\)/);assert.match(src,/\.now-head \.round\{[^}]*border-radius:var\(--myhs-menu-bar-radius,12px\)/);assert.match(src,/\.pill\{[^}]*border-radius:var\(--myhs-menu-bar-radius,12px\)/);assert.match(src,/\.group-pill\{border-radius:var\(--myhs-menu-bar-radius,12px\)/);assert.match(src,/\.transport \.big\{[^}]*border-radius:50%/);assert.match(src,/\.round\{[^}]*border-radius:50%/);assert.match(src,/\.transport \.active\{color:var\(--au-timeline\)\}/);assert.match(src,/--au-timeline:var\(--myhs-audio-progress-color,#00cde7\)/);assert.match(src,/\.transport \.round\{background:transparent!important;border:0/);assert.match(src,/\.transport \.big\{[^}]*border:0/);assert.match(src,/animation:myhs-player-live 3.2s ease-in-out infinite alternate/);assert.match(src,/\.audio-tail\{[^}]*background:transparent/);assert.match(src,/\.queue-panel,\.group-panel\{[^}]*background:transparent/);
 sandbox.window.customIcons={local:{}};
 assert.equal(card._icon("mdi:menu").attributes.icon,"local:navigation-drawer");card._c.queue_icon="local:playlist-4";assert.equal(card._icon("mdi:menu").attributes.icon,"local:playlist-4");delete card._c.queue_icon;
 assert.equal(card._icon("mdi:star-outline").attributes.icon,"local:star");card._c.favorites_icon="local:playlist-3";assert.equal(card._icon("mdi:star-outline").attributes.icon,"local:playlist-3");delete card._c.favorites_icon;
 assert.equal(card._icon("mdi:speaker-multiple").attributes.icon,"local:speakers");
 assert.equal(card._icon("mdi:play").attributes.icon,"local:control-play");
 assert.equal(card._icon("mdi:volume-minus").attributes.icon,"local:volume-down");
 card._c.shuffle_icon="local:my-shuffle";assert.equal(card._icon("mdi:shuffle").attributes.icon,"local:my-shuffle");
 sandbox.window.customIcons={};assert.equal(card._icon("mdi:menu").attributes.icon,"mdi:menu");
 const roomSwitch="switch.raumlautsprecher";h.states[roomSwitch]={state:"off",attributes:{friendly_name:"Raumlautsprecher"}};card._c.group_switch=roomSwitch;card._c.group_entities=[b];card.hass=h;
 assert.deepEqual(Array.from(card._groupDisplayIds()),[id,b]);assert.equal(card._el.children[0].querySelector(".group-list").children.length,2);const tiles=card._el.children[0].querySelector(".room-switch-grid");assert.equal(tiles.children.length,2);assert.equal(tiles.children[0].attributes["aria-pressed"],"false");assert.equal(tiles.children[1].attributes["aria-pressed"],"true");
 await card._setRoomConnected(true);assert.deepEqual(Array.from(calls.at(-1)).slice(0,2),["switch","turn_on"]);assert.equal(calls.at(-1)[3].entity_id,roomSwitch);
 h.states[roomSwitch]={state:"on",attributes:{}};card.hass=h;assert.equal(card._el.children[0].querySelector(".room-switch-grid").children[0].attributes["aria-pressed"],"true");
 await card._setRoomConnected(false);assert.equal(calls.at(-1)[1],"turn_off");
 card._c.group_switch_invert=true;await card._setRoomConnected(true);assert.equal(calls.at(-1)[1],"turn_off");
 h.states[roomSwitch]={state:"unavailable",attributes:{}};card.hass=h;const disabled=card._roomSwitchTiles();assert(disabled.children.every(x=>x.disabled));const count=calls.length;await card._setRoomConnected(true);assert.equal(calls.length,count);
 card._c.group_entities=[];assert.equal(card._groupDisplayIds().length,2);delete card._c.group_entities;assert.equal(card._groupDisplayIds().length,2);
 for(const name of ["group_entities","group_switch","group_switch_invert","queue_icon"])assert(C.getConfigForm({group_switch:"switch.group"}).schema.some(x=>x.name===name));
 {// Group source first, own speaker next, configured ones next, foreign group members last; either side can leave.
  const c="media_player.c",d="media_player.d",keep={...h.states},mk=(n,v,g)=>({state:"playing",attributes:{friendly_name:n,volume_level:v,supported_features:524288|4,group_members:g}});
  const g=[c,id];h.states[id]=mk("Schreibtisch",.2,g);h.states[c]=mk("Heimkino",.4,g);h.states[b]=mk("Bad",.9,[b]);h.states[d]={...mk("Weg",.9,[d]),state:"unavailable"};h.entities[c]=h.entities[d]={platform:"sonos"};
  card._c.group_entities=[b];card.hass=h;assert.equal(card._selected,id);assert.deepEqual(Array.from(card._groupDisplayIds()),[c,id,b]);
  const panel=card._groupPanel(),rows=panel.querySelector(".group-list").children,txt=n=>rows[n].children[0].children[0].children[1].textContent,btn=n=>rows[n].children[0].children[1];
  assert.match(rows[0].className,/ selected$/);assert.match(rows[1].className,/ selected$/);assert.equal(rows[2].className,"group-card");
  assert.equal(txt(0),"Hauptlautsprecher");assert.equal(txt(1),"Ausgewählt");assert.equal(txt(2),"Nicht gruppiert");
  assert(btn(0).disabled&&!btn(1).disabled&&!btn(2).disabled); // the source can never be separated by mistake
  const tap=async x=>{x.onclick({stopPropagation(){}});await new Promise(r=>setTimeout(r,0));return calls.at(-1)};
  let k=await tap(btn(1));assert.equal(k[1],"unjoin");assert.equal(k[3].entity_id,id);
  k=await tap(btn(2));assert.equal(k[1],"join");assert.equal(k[3].entity_id,c);assert.deepEqual(Array.from(k[2].group_members),[b]);
  let n;
  {const own=card._selected;card._selected=c;const r=card._groupPanel().querySelector(".group-list").children,at=x=>r[card._groupDisplayIds().indexOf(x)].children[0].children[1];assert(at(c).disabled);k=await tap(at(id));assert.equal(k[1],"unjoin");assert.equal(k[3].entity_id,id);card._selected=own;}
  // The lower right volume covers the whole group and leaves other speakers alone.
  assert.equal(card._volume("@group"),30);const pill=card._volumeLine().children[1];assert.equal(pill.children[1].textContent,"30");
  n=calls.length;pill.children[2].onclick({stopPropagation(){}});await new Promise(r=>setTimeout(r,0));
  assert.deepEqual(calls.slice(n).map(x=>[x[3].entity_id,Math.round(x[2].volume_level*100)]).sort(),[[id,25],[c,45]].sort());
  // Not grouped: only the own speaker; its separate button is inactive.
  h.states[id]=mk("Schreibtisch",.2,[id]);h.states[c]=mk("Heimkino",.4,[c]);card.hass=h;assert.deepEqual(Array.from(card._groupDisplayIds()),[id,b]);
  assert.equal(card._volumeLine().children[1].children[1].dataset.volume,id);{const own=card._groupPanel().querySelector(".group-list").children;assert(own[0].children[0].children[1].disabled);assert.match(own[0].className,/ selected$/);assert.equal(own[1].className,"group-card");assert.equal(own[0].children[0].children[0].children[1].textContent,"Ausgewählt");}
  for(const x of [c,d]){delete h.states[x];delete h.entities[x];}Object.assign(h.states,keep);delete card._c.group_entities;card.hass=h;
 }
 // Authoritative Sonos queue simulator: each mutation changes the server-side order.
 card._groupOpen=false;
 const mockTracks=()=>Array.from({length:8},(_,n)=>({media_title:"Track "+n,media_content_id:"x-sonos-http:track"+n+".mp3"}));
 let serverQueue=mockTracks(),mutations=[],badInsert=false;
 const oldWS=h.callWS,oldSvc=h.callService;
 h.states[id]={state:"playing",attributes:{...attrs,queue_position:1,media_content_id:serverQueue[0].media_content_id,media_content_type:"music"}};
 h.services.sonos.remove_from_queue={};h.services.media_player={play_media:{},clear_playlist:{}};h.states[id].attributes.supported_features|=8192;
 h.callWS=async x=>x.type==="call_service"&&x.service==="get_queue"?{response:{[id]:serverQueue.map(x=>({...x}))}}:oldWS(x);
 h.callService=async(domain,svc,data,target)=>{
   if(domain==="media_player"&&svc==="clear_playlist"){mutations.push([svc,target.entity_id]);serverQueue=[];return;}
   if(domain==="sonos"&&svc==="remove_from_queue"){mutations.push([svc,data.queue_position,target.entity_id]);serverQueue.splice(data.queue_position,1);return;}
   if(domain==="media_player"&&svc==="play_media"&&data.enqueue){
     mutations.push([svc,data.enqueue,data.media_content_id,target.entity_id]);
     const item=serverQueue.find(x=>x.media_content_id===data.media_content_id);assert(item);
     serverQueue.splice(data.enqueue==="next"?h.states[id].attributes.queue_position:serverQueue.length,0,badInsert?{media_title:"Wrong",media_content_id:"wrong"}:{...item});return;
   }
   return oldSvc(domain,svc,data,target);
 };
 await card._openQueue();assert.equal(card._queue.length,8);assert.equal(card._queueCanRemove(0),false);
 card._queueEdit=true;card._render();assert.equal(card._el.children[0].querySelector(".queue-tools").children.length,3);
 assert.equal(await card._removeQueueTrack(3),true);assert.equal(serverQueue.length,7);assert.equal(serverQueue.some(x=>x.media_title==="Track 3"),false);assert.equal(mutations[0][0],"remove_from_queue");
 // Every possible move among 7 upcoming tracks, with exact server-side verification.
 for(let from=1;from<8;from++)for(let to=1;to<8;to++){
   if(from===to)continue;
   serverQueue=mockTracks();mutations=[];await card._reloadQueue();
   const expected=serverQueue.map(x=>x.media_title);const [m]=expected.splice(from,1);expected.splice(to,0,m);
   assert.equal(await card._moveQueueTrack(from,to),true,"move "+from+" -> "+to+" "+card._queueError);
   assert.deepEqual(serverQueue.map(x=>x.media_title),expected);
   assert.deepEqual(Array.from(card._queue,x=>x.media_title),expected);
   assert(mutations.some(x=>x[0]==="play_media"));
 }
 serverQueue=mockTracks();mutations=[];await card._reloadQueue();serverQueue.splice(2,1);
 assert.equal(await card._removeQueueTrack(4),false);assert.equal(mutations.length,0);assert.match(card._queueError,/inzwischen geändert/);
 serverQueue=mockTracks();mutations=[];await card._reloadQueue();badInsert=true;
 assert.equal(await card._moveQueueTrack(3,1),false);assert.equal(mutations.filter(x=>x[0]==="remove_from_queue").length,0);assert(serverQueue.some(x=>x.media_title==="Track 3"));assert.match(card._queueError,/Original wurde nicht gelöscht/);badInsert=false;
 serverQueue=mockTracks();await card._reloadQueue();h.states[id].attributes.queue_position=0;assert.equal(card._queueCanMove(3,1),false);assert.equal(card._queueCanRemove(3),true);
 // Confirmed native clear, cancellation/no confirmation, stale queue protection.
 mutations=[];assert.equal(await card._clearQueue(),false);assert.equal(mutations.length,0);
 card._requestQueueClear();assert(card._queueClearConfirm);assert(card._el.children[0].querySelector(".queue-clear-confirm"));
 serverQueue.splice(2,1);assert.equal(await card._clearQueue(),false);assert.equal(mutations.length,0);
 await card._reloadQueue();card._requestQueueClear();assert.equal(await card._clearQueue(),true);assert.equal(serverQueue.length,0);assert.deepEqual(mutations,[["clear_playlist",id]]);assert.equal(card._queue.length,0);
 serverQueue=mockTracks();await card._reloadQueue();
 delete h.services.sonos.remove_from_queue;assert.equal(card._queueCanRemove(3),false);assert.equal(card._queueCanMove(3,1),false);
 console.log("PASS: real queue removal, all 42 reorder directions, current-track protection, stale order rejection, insert verification, no deletion on uncertainty.");
 console.log("PASS: Sonos favorites only, classification, static inputs, initial playback, fixed footer, local history, playback, volume clamping, grouping, editor (mock HA/DOM).");
})().catch(e=>{console.error(e);process.exit(1)});

// The cover still moves; the source overview fades at its final location.
{
 const player=new C(), frames=[], from={left:0,top:20,width:200,height:200}, to={left:5,top:400,width:46,height:46};
 player._c={animate_player:true};player._el.getBoundingClientRect=()=>({left:0,top:0});
 const clone=new E(), dest=new E();dest.getBoundingClientRect=()=>to;
 clone.animate=(keyframes)=>{frames.push(keyframes);return {}};
 player.shadowRoot.querySelector=()=>({animate:keyframes=>frames.push(keyframes)});
 player._animateCover(clone,from,dest);
 assert.equal(frames.length,2);assert(frames[0].every(f=>f.transform));assert(frames[1].every(f=>!("transform" in f)));
 const css=player.shadowRoot.innerHTML;
 assert.match(css,/--myhs-native-toolbar-edge:var\(--myhs-popup-toolbar-edge-width,calc\(var\(--myhs-popup-toolbar-height,54px\) \+ 12px\)\)/);
 assert.match(css,/\.audio-head \.home-search,\.choice,\.search-field,\.search-tabs button,\.search-head \.search-cancel\{\s*height:var\(--myhs-popup-toolbar-height,54px\)/);
 assert.doesNotMatch(css,/\.now-head \.round\{width:48px\}/);
 console.log("PASS: fixed source overview position during cover transition, shared rectangular toolbar width, search/select height.");
}

// The two detail views use square icon-only controls, and popup search shares the header inset.
{
 const css=new C().shadowRoot.innerHTML;
 assert.match(css,/\.queue-panel \.audio-head \.round,\.group-panel \.audio-head \.round,\.group-panel \.group-card \.round,\.group-panel \.group-actions \.round\{\s*width:var\(--myhs-popup-toolbar-height,54px\);min-width:var\(--myhs-popup-toolbar-height,54px\);max-width:var\(--myhs-popup-toolbar-height,54px\)/);
 assert.match(css,/\.queue-row \.queue-tool\{[^}]*width:40px;height:40px/);
 assert.match(css,/:host\(\[popup-screen\]\) :is\(\.audio-head,\.search-head,\.playlist-header\)\{padding-top:var\(--myhs-audio-toolbar-top-gap,10px\)/);
 assert.match(css,/\.now-head \.round\{[^}]*width:var\(--myhs-native-toolbar-edge\)/);
 console.log("PASS: square queue/group controls, shared popup-search top inset, smaller centered logos, explicit app URL clicks, track-only enqueue.");
}
