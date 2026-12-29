const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
class E {constructor(tag="host"){this.tagName=tag.toUpperCase();this.nodeType=1;this.children=[];this.className="";this.attributes={};this.events=[];this.isConnected=true;this.localName=tag;this.classList={contains:k=>this.className.split(/\s+/).includes(k)};this.style={values:{},priorities:{},getPropertyValue(k){return this.values[k]||""},getPropertyPriority(k){return this.priorities[k]||""},setProperty(k,v,p=""){this.values[k]=v;this.priorities[k]=p},removeProperty(k){delete this.values[k];delete this.priorities[k]}};}
  append(...x){for(const e of x){e.remove?.();this.children.push(e);e.parentNode=this}} replaceChildren(...x){this.children=x;x.forEach(e=>e.parentNode=this)} setAttribute(k,v){this.attributes[k]=v} getAttribute(k){return this.attributes[k]??null} attachShadow(){this.shadowRoot=new E("shadow");this.shadowRoot.host=this;return this.shadowRoot} removeAttribute(k){delete this.attributes[k]} remove(){if(this.parentNode?.children)this.parentNode.children=this.parentNode.children.filter(c=>c!==this);this.parentNode=null} querySelector(k){return this.children.find(c=>c.localName===k)||null} addEventListener(k,v){this["on"+k]=v} dispatchEvent(e){this.events.push(e)} getElementById(id){this.nodes??={};return this.nodes[id]??=new E("div");}}
class H extends E {attachShadow(){this.shadowRoot=new E("shadow");return this.shadowRoot}}
const def=new Map(),sandbox={ResizeObserver:class{constructor(fn){this.fn=fn;this.observed=[]}observe(e){this.observed.push(e)}disconnect(){this.observed=[]}},MutationObserver:class{constructor(fn){this.fn=fn}observe(){}disconnect(){}},HTMLElement:H,CustomEvent:class{constructor(type,opts){this.type=type;Object.assign(this,opts)}},document:{createElement:t=>new E(t)},window:{addEventListener(){}},customElements:{get:k=>def.get(k),define:(k,v)=>def.set(k,v)},console:{info(){},warn(){}},setTimeout,clearTimeout,setInterval,clearInterval};
vm.createContext(sandbox);const code=fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8");vm.runInContext(code,sandbox);
const C=def.get("myhs-popup-toolbar-card"),card=new C(),calls=[],stops=[];
const power={type:"template",icon:"mdi:power",tap_action:{action:"perform-action",perform_action:"light.toggle",target:{entity_id:"light.a"}},hold_action:{action:"more-info"}};
const cond={type:"conditional",conditions:[{condition:"or",conditions:[{condition:"state",entity:"light.a",state:"on"},{condition:"and",conditions:[{condition:"state",entity:"light.b",state_not:["off","unavailable"]}]}]}],chip:{type:"template",icon:"mdi:snowflake",tap_action:{action:"navigate",navigation_path:"#test"}}};
const text={type:"template",entity:"light.a",content:"{{ 100 }}%",tap_action:{action:"none"}};
const css="{% if is_state('light.a','on') %}.chip-container>:nth-child(1){--color:green}{% endif %}";
const h={states:{"light.a":{state:"off"},"light.b":{state:"off"}},connection:{subscribeMessage:async(fn,m)=>{calls.push(m);fn({result:m.template===css?".chip-container>:nth-child(1){--color:green}":"100%"});return ()=>stops.push(m.template)}}};
(async()=>{
 card.setConfig({chips:[power,cond,text],toolbar_style:css});card.hass=h;await new Promise(r=>setTimeout(r,0));
 assert.equal(card._buttons[1].button.hidden,true);assert.equal(card._buttons[2].text.textContent,"100%");assert.equal(calls.length,2);
 assert(card._themeStyle.textContent.includes("--color:green"));
 card._buttons[0].button.onclick({stopPropagation(){}});assert.equal(card.events.at(-1).detail.config.tap_action.perform_action,"light.toggle");
 card.hass={...h,states:{...h.states,"light.a":{state:"on"}}};assert.equal(card._buttons[1].button.hidden,false);
 card._buttons[1].button.onclick({stopPropagation(){}});assert.equal(card.events.at(-1).detail.config.tap_action.navigation_path,"#test");
 card._buttons[0].button.onpointerdown({button:0,clientX:0,clientY:0});await new Promise(r=>setTimeout(r,520));card._buttons[0].button.onpointerup();card._buttons[0].button.onclick({stopPropagation(){}});assert.equal(card.events.at(-1).detail.action,"hold");
 card.disconnectedCallback();assert.equal(stops.length,2);
 sandbox.window.customIcons={local:{}};
 const central=new C();central.setConfig({toolbar_layout:"central",chips:[{type:"template",icon:"mdi:lightbulb-off-outline",tap_action:power.tap_action},cond]});
 assert.equal(central.attributes["central-layout"],"true");
 assert.equal(central._buttons[0].button.children[0].attributes.icon,"mdi:lightbulb-off-outline");
 central._buttons[0].button.onclick({stopPropagation(){}});
 assert.equal(central.events.at(-1).detail.config.tap_action.perform_action,"light.toggle");
 const inherited=new C();inherited.parentNode={localName:"myhs-popup-flaeche",getAttribute:()=>"central"};
 inherited.setConfig({toolbar_layout:"equal",chips:[power]});assert.equal(inherited.attributes["central-layout"],"true");
 inherited.setConfig({toolbar_layout:"joined",chips:[power]});assert.equal(inherited.attributes["central-layout"],"false");

 // Test the legacy rainbow toolbar in the actual MYHS popup's .card/hui-card sibling structure.
 const popup=new E("myhs-popup-flaeche"),grid=new E("div");grid.className="bubble-cards-container";popup.append(grid);
 const wrap=(config,child)=>{const w=new E("div"),k=new E("hui-card");w.className="card";k.config=config;if(child)k.append(child);w.append(k);grid.append(w);return w;};
 const light=new C(),lightId="light.kueche",rainbow={type:"template",entity:lightId,tap_action:{action:"more-info"}},serviceCalls=[];
 const config={chips:[power,rainbow],toolbar_layout:"joined",toolbar_style:".chip-container>:nth-child(2)::after{background:conic-gradient(red,blue,red)}"};
 wrap({type:"custom:myhs-popup-toolbar-card"},light);
 const sh=wrap({type:"custom:myhs-heading-card",heading:"STIMMUNGEN"}),sc=wrap({type:"custom:myhs-custom-control-card"}),ah=wrap({type:"custom:myhs-heading-card",heading:"AUTOMATIK"}),auto=wrap({type:"custom:myhs-toggle-card"});
 sc.style.setProperty("display","grid");sc.style.setProperty("height","auto");sc.style.setProperty("min-height","0px");
 const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
 sh.getBoundingClientRect=()=>rect(15,170,350,20);
 sc.getBoundingClientRect=()=>rect(15,200,350,360);
 ah.getBoundingClientRect=()=>rect(15,570,350,20);
 auto.getBoundingClientRect=()=>rect(15,600,350,60);
 const automationTop=ah.getBoundingClientRect().top;
 // The actual control card's shadow-root tile dimensions and surface are read,
 // not guessed from a separate style. The original wrappers retain natural geometry.
 const control=new E("myhs-custom-control-card"),controlRoot=control.attachShadow(),controlGrid=new E("div"),sceneTile=new E("ha-card");
 sc.querySelector("hui-card").attachShadow().append(control);controlRoot.append(controlGrid);controlGrid.append(sceneTile);
 sceneTile.getBoundingClientRect=()=>rect(15,200,170,112);
 const sceneContent=new E("div"),sceneIcon=new E("ha-icon"),sceneLabel=new E("span");sceneContent.className="in";sceneTile.append(sceneContent);sceneContent.append(sceneIcon,sceneLabel);
 sceneIcon.getBoundingClientRect=()=>rect(84,224,32,36);sceneLabel.getBoundingClientRect=()=>rect(62,268,76,21);
 const heading=new E("myhs-heading-card"),headingText=new E("span");headingText.className="text";headingText.textContent="STIMMUNGEN";headingText.getBoundingClientRect=()=>rect(20,172,80,20);
 sh.querySelector("hui-card").attachShadow().append(heading);heading.attachShadow().append(headingText);
 sandbox.getComputedStyle=n=>({borderRadius:n===sceneTile?"20px":"0px",backgroundColor:n===sceneTile?"rgb(29, 29, 29)":"transparent",rowGap:"12px",fontSize:"16px",fontWeight:"600",lineHeight:"21px",getPropertyValue:k=>k==="--mdc-icon-size"?"32px":k==="font-size"?"14px":k==="font-weight"?"600":""});
 const sceneChild=sc.querySelector("hui-card");sceneChild.style.setProperty("opacity","0.85");sceneChild.style.setProperty("pointer-events","auto");
 const colourHass={states:{[lightId]:{state:"on",attributes:{supported_color_modes:["hs","color_temp"],color_mode:"hs",hs_color:[180,60],min_color_temp_kelvin:2200,max_color_temp_kelvin:6500,color_temp_kelvin:3000}}},callService:async(...a)=>serviceCalls.push(a)};
 light.setConfig(config);light.hass=colourHass;
 const cb=light._buttons.at(-1).button;assert.equal(cb.attributes["aria-expanded"],"false");assert.equal(light._colourPanel.hidden,true);
 cb.onclick({stopPropagation(){}});assert.equal(cb.attributes["aria-expanded"],"true");assert.equal(light._colourPanel.hidden,false);assert.equal(sh.style.getPropertyValue("display"),"");assert.equal(sc.style.getPropertyValue("display"),"grid");
 assert.equal(sh.style.getPropertyValue("visibility"),"");assert.equal(sc.style.getPropertyValue("visibility"),"");assert.equal(sc.style.getPropertyValue("height"),"auto");assert.equal(sc.style.getPropertyValue("min-height"),"0px");assert.equal(sc.style.getPropertyValue("max-height"),"");assert.equal(sceneChild.style.getPropertyValue("opacity"),"0");assert.equal(sceneChild.style.getPropertyValue("pointer-events"),"none");assert.equal(sceneChild.inert,true);
 assert.equal(ah.style.getPropertyValue("display"),"");assert.equal(auto.style.getPropertyValue("display"),"");assert.equal(ah.style.getPropertyValue("visibility"),"");assert.equal(ah.getBoundingClientRect().top,automationTop);
 const overlay=light._colourOverlay.host;assert.equal(overlay.parentNode,sh);assert.equal(overlay.style.getPropertyValue("position"),"absolute");assert.equal(overlay.style.getPropertyValue("visibility"),"visible");assert.equal(overlay.style.getPropertyValue("height"),"390px");assert.equal(overlay.style.getPropertyValue("width"),"350px");assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-tile-top"),"30px");assert.equal(light._colourPanel.attributes["data-reserved"],"");
 assert.equal(light._colourPanel.attributes["data-compact"],undefined);assert.equal(light._colourPanel.attributes["data-roomy"],"");assert.equal(light._colourPanel.parentNode,overlay.shadowRoot);
 assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-scene-height"),"112px");
 assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-scene-icon-offset"),"-14px");
 assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-scene-label-offset"),"22.5px");
 assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-scene-icon-box-height"),"36px");
 assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-scene-line-height"),"21px");
 assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-scene-surface"),"rgb(29, 29, 29)");assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-scene-radius"),"20px");
 assert.equal(light._colourOverlay.label.style.getPropertyValue("top"),"2px");
 assert.equal(light._colourUI.white.children[0].attributes.icon,"local:brightness");
 assert.equal(light._colourUI.plane.parentNode.className,"colour-palette");
 assert.equal(light._colourUI.whitePlane.parentNode,light._colourUI.plane.parentNode);
 // Changing scene sizes/viewport while open updates bounds but does not insert an extra grid row.
 sc.getBoundingClientRect=()=>rect(15,200,300,120);light._colourResize.fn();
 assert.equal(overlay.style.getPropertyValue("height"),"150px");assert.equal(overlay.style.getPropertyValue("width"),"300px");assert.equal(light._colourPanel.attributes["data-compact"],"");assert.equal(light._colourPanel.attributes["data-roomy"],undefined);assert.equal(grid.children.length,5);assert.equal(sc.style.getPropertyValue("height"),"auto");
 sc.getBoundingClientRect=()=>rect(15,200,350,360);light._colourResize.fn();
 assert.equal(light._colourPanel.attributes["data-compact"],undefined);
 assert.equal(light._colourMode,"colour");assert.equal(light._hue,180);assert.equal(light._sat,60);
 // A press on the colour rectangle at 50% hue, 100% saturation selects cyan.
 light._colourUI.plane.getBoundingClientRect=()=>({left:0,top:0,width:300,height:100});
 light._colourUI.plane.onpointerdown({button:0,pointerId:1,clientX:150,clientY:100,preventDefault(){}});
 light._colourUI.plane.onpointerup({pointerId:1,clientX:150,clientY:100});
 await new Promise(r=>setTimeout(r,0));
 assert.equal(light._colourHex(),"#00FFFF");assert.equal(serviceCalls.at(-1)[0],"light");assert.equal(serviceCalls.at(-1)[1],"turn_on");
 assert.deepEqual(Array.from(serviceCalls.at(-1)[2].hs_color),[180,100]);assert.equal(serviceCalls.at(-1)[3].entity_id,lightId);
 light._setColourMode("white");light._colourUI.range.value="4000";light._colourUI.range.onchange();await new Promise(r=>setTimeout(r,0));assert.equal(serviceCalls.at(-1)[2].color_temp_kelvin,4000);
 cb.onclick({stopPropagation(){}});assert.equal(cb.attributes["aria-expanded"],"false");assert.equal(sc.style.getPropertyValue("display"),"grid");assert.equal(sh.style.getPropertyValue("display"),"");
 assert.equal(sc.style.getPropertyValue("height"),"auto");assert.equal(sc.style.getPropertyValue("min-height"),"0px");assert.equal(sc.style.getPropertyValue("visibility"),"");assert.equal(sceneChild.inert,false);assert.equal(sceneChild.getAttribute("aria-hidden"),null);assert.equal(sceneChild.style.getPropertyValue("opacity"),"0.85");assert.equal(sceneChild.style.getPropertyValue("pointer-events"),"auto");assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-scene-surface"),"");assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-scene-icon-offset"),"");assert.equal(light._colourPanel.style.getPropertyValue("--myhs-colour-scene-label-offset"),"");assert.equal(light._colourPanel.parentNode,light._colourPanelHome);assert.equal(light._colourOverlay,null);assert.equal(overlay.parentNode,null);assert.equal(ah.getBoundingClientRect().top,automationTop);
 cb.onclick({stopPropagation(){}});assert.equal(light._colourOpen,true);popup.hidden=true;light._colourObserver.fn([{attributeName:"hidden",oldValue:null}]);assert.equal(light._colourOpen,false);assert.equal(sc.style.getPropertyValue("display"),"grid");popup.hidden=false;light._colourObserver.fn([{attributeName:"hidden",oldValue:""}]);assert.equal(cb.attributes["aria-expanded"],"false");
 cb.onclick({stopPropagation(){}});popup.style.pointerEvents="none";light._colourObserver.fn([{attributeName:"style",oldValue:""}]);assert.equal(light._colourOpen,false);popup.style.pointerEvents="";
 light.hass={...colourHass,states:{[lightId]:{state:"on",attributes:{supported_color_modes:["brightness"]}}}};assert.equal(cb.attributes["data-myhs-colour-button"],undefined);cb.onclick({stopPropagation(){}});assert.equal(light.events.at(-1).detail.config.tap_action.action,"more-info");
 assert(C.getConfigForm().schema.some(f=>f.name==="light_color_picker"));assert(C.getConfigForm().schema.some(f=>f.name==="light_color_entity"));
 light.disconnectedCallback();
 // An unmatched scene section followed by automation must not insert an inline card.
 const noScenes=new C();wrap({type:"custom:myhs-popup-toolbar-card"},noScenes);wrap({type:"custom:myhs-heading-card",heading:"AUTOMATIK"});wrap({type:"custom:myhs-toggle-card"});noScenes.setConfig(config);noScenes.hass=colourHass;
 noScenes._buttons.at(-1).button.onclick({stopPropagation(){}});assert.equal(noScenes._colourOpen,false);assert.equal(noScenes._colourPanel.hidden,true);assert.equal(noScenes.events.at(-1).detail.config.tap_action.action,"more-info");noScenes.disconnectedCallback();
 const lone=new C();wrap({type:"custom:myhs-popup-toolbar-card"},lone);lone.setConfig(config);lone.hass=colourHass;lone._buttons.at(-1).button.onclick({stopPropagation(){}});assert.equal(lone._colourOpen,true);assert.equal(lone._colourOverlay,undefined);assert.equal(lone._colourPanel.hidden,false);lone.disconnectedCallback();
 assert(code.includes("var(--myhs-popup-scene-radius,20px)"));assert(code.includes("var(--myhs-lx-popup-card-surface,var(--myhs-menu-card"));assert(code.includes(".light-colour-panel[data-roomy]:not([data-single-mode]) .colour-mode"));assert(code.includes("top:calc(50% + var(--myhs-colour-scene-icon-offset,-14.5px))"));assert(code.includes("top:calc(50% + var(--myhs-colour-scene-label-offset,22px))"));
 console.log("PASS: light spectrum & white, fixed scene grid geometry, overlay dimensions, compact mode, inert scene controls, restored layout, popup reset, unsupported-light and no-scenes fallbacks.");
 assert(code.includes("place-content:center!important;place-items:center!important"));assert(code.includes("--k-name-d:var(--myhs-card-title-size,18px)!important;--k-btn-d:var(--myhs-card-control-size,44px)!important;--k-klein:var(--myhs-card-secondary-size,14px)!important"));
 console.log("PASS: native button geometry rules, original action payloads, hold action, nested state conditions, live template results and unsubscribe.");
 const native=new C(),climateId="climate.a",coverId="cover.a",nativeCalls=[];
 const nativeHass={states:{[climateId]:{state:"heat",attributes:{temperature:22,target_temp_step:0.5,min_temp:18,max_temp:28}},[coverId]:{state:"closing",attributes:{current_position:35}}},callService(...args){nativeCalls.push(args)},connection:{subscribeMessage:async(fn,m)=>{fn({result:"active:blue"});return ()=>{}}}};
 native.setConfig({toolbar_layout:"joined",chips:[{icon:"local:onnoff",appearance:"{{ 'active:blue' }}",tap_action:power.tap_action},{entity:climateId,native_control:"climate_down",icon:"local:substract-1"},{entity:climateId,native_control:"climate_value",tap_action:{action:"more-info"}},{entity:climateId,native_control:"climate_up",icon:"local:add-1"},{type:"conditional",conditions:[{condition:"state",entity:climateId,state:"heat"}],chip:{slot:"end",icon:"local:flame-2",appearance:"orange"}}]});
 native.hass=nativeHass;await new Promise(r=>setTimeout(r,0));
 assert.equal(native.attributes["native-layout"],"true");
 assert.equal(native._buttons[0].button.attributes["data-active"],"");
 assert.equal(native._buttons[0].button.style.getPropertyValue("--myhs-toolbar-ink"),"var(--custom_blue, rgb(var(--custom_rgb_blue, 15,164,255)))");
 assert.equal(native._buttons[2].text.textContent,"22°");assert.equal(native._buttons[3].button.attributes["data-slot"],"increase");
 native._buttons[3].button.onclick({stopPropagation(){}});assert.equal(nativeCalls.at(-1)[1],"set_temperature");assert.equal(nativeCalls.at(-1)[2].temperature,22.5);
 native.hass={...nativeHass,states:{...nativeHass.states,[climateId]:{state:"off",attributes:{temperature:22}}}};
 assert.equal(native._buttons[2].text.textContent,"Aus");assert(native._buttons[1].button.disabled);assert(native._buttons[4].button.hidden);
 native.disconnectedCallback();
 const cover=new C();cover.setConfig({toolbar_layout:"state",chips:[{entity:coverId,native_control:"cover_up",icon:"local:arrow-up-2"},{entity:coverId,native_control:"cover_value",tap_action:{action:"more-info"}},{entity:coverId,native_control:"cover_down",icon:"local:arrow-down-2"}]});cover.hass=nativeHass;
 assert.equal(cover._buttons[1].text.textContent,"Schließt · 35 %");cover._buttons[0].button.onclick({stopPropagation(){}});assert.equal(nativeCalls.at(-1)[1],"stop_cover");
 cover.hass={...nativeHass,states:{[coverId]:{state:"closed",attributes:{current_position:0}}}};assert(cover._buttons[2].button.disabled);cover._buttons[0].button.onclick({stopPropagation(){}});assert.equal(nativeCalls.at(-1)[1],"open_cover");
 const explicit=new C();wrap({type:"custom:myhs-popup-toolbar-card"},explicit);explicit.setConfig({chips:[power,rainbow],toolbar_layout:"equal",light_color_entity:lightId});explicit.hass=colourHass;
 assert.equal(explicit._buttons.at(-1).button.getAttribute("data-myhs-rainbow"),"");assert.equal(explicit._colourCandidate().id,lightId);explicit.disconnectedCallback();
 console.log("PASS: CSS-free slots, theme palette, native climate temperature, disabled limits, conditional modes, cover stop/open, and explicit rainbow.");

})().catch(e=>{console.error(e);process.exit(1)});
assert.match(code,/--myhs-native-toolbar-edge:var\(--myhs-popup-toolbar-edge-width,calc\(var\(--myhs-popup-toolbar-height,54px\) \+ 12px\)\)/);
assert.match(code,/flex:0 1 var\(--myhs-native-toolbar-edge\)!important;width:var\(--myhs-native-toolbar-edge\);min-width:40px/);
console.log("PASS: native outer toolbar edges use the common rectangular width independently of the older theme token.");
