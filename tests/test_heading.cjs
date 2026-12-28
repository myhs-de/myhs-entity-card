const assert=require('node:assert/strict');
class Element {
 constructor(tag='custom'){this.tagName=tag.toUpperCase();this.value='';this.children=[];this.handlers={};this.style={values:{},setProperty:(k,v)=>this.style.values[k]=v};this.classList={toggle:(k,v)=>this[k]=v};this.attrs={};}
 attachShadow(){const wrap=new Element(),h=new Element(),els={};this.shadowRoot={querySelector:s=>s==='.wrap'?wrap:h,getElementById:k=>els[k]??=new Element(),activeElement:null};}
 setAttribute(k,v){this.attrs[k]=v}
 append(...e){this.children.push(...e)}
 replaceChildren(...e){this.children=e}
 addEventListener(k,f){(this.handlers[k]??=[]).push(f)}
 dispatchEvent(e){for(const f of this.handlers[e.type]||[]) f(e)}
}
global.HTMLElement=Element; const registry=new Map();
global.customElements={get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)};
global.document={createElement:tag=>registry.has(tag)?new(registry.get(tag))():new Element(tag)};
global.window={customCards:[],addEventListener(){},dispatchEvent(){}};
global.CustomEvent=class {constructor(type,props){this.type=type;Object.assign(this,props)}};
require('../dist/myhs-entity-card.js');
const C=registry.get('myhs-heading-card');const c=new C();
assert.deepEqual(C.getStubConfig(),{heading:'Überschrift',placement:'between',bottom_spacing:-6});
c.setConfig({heading:'Favoriten',top_spacing:49,bottom_spacing:-5});assert.equal(c.style.values['--mh-top'],'48px');assert.equal(c.style.values['--mh-bottom'],'0px');assert.equal(c.style.values['--mh-bottom-adjust'],'-5px');assert.equal(c._heading.children[0].children[0].textContent,'Favoriten');
c.setConfig({heading:'Default'});assert.equal(c.style.values['--mh-top'],'0px');assert.equal(c.style.values['--mh-bottom-adjust'],'-6px');
c.setConfig({heading:'First',placement:'first'});assert.equal(c.style.values['--mh-top'],'14px');
c.setConfig({heading:'Custom first',placement:'first',top_spacing:9});assert.equal(c.style.values['--mh-top'],'9px');
c.setConfig({heading:'Clamp',bottom_spacing:-30});assert.equal(c.style.values['--mh-bottom-adjust'],'-6px');
c.setConfig({heading:'Positive',bottom_spacing:10});assert.equal(c.style.values['--mh-bottom'],'10px');assert.equal(c.style.values['--mh-bottom-adjust'],'0px');
c.setConfig({heading:'<b>Alle</b>',navigation_path:'//example.com'});assert.equal(c._heading.children[0].tagName,'SPAN');assert.equal(c._heading.children[0].children[0].textContent,'<b>Alle</b>');
assert.match(c.shadowRoot.innerHTML,/a\.label:is\(:link,:visited,:hover,:active,:focus\),a\.label \.text \{text-decoration:none;\}/);
assert.doesNotMatch(c.shadowRoot.innerHTML,/a\.label:hover \.text \{text-decoration:underline/);
assert.match(c.shadowRoot.innerHTML,/a\.label:focus-visible \{outline:2px solid currentColor/);
c.setConfig({heading:'Alle',navigation_path:'/dashboard/rooms',icon:'local:star'});assert.equal(c._heading.children[0].tagName,'A');assert.equal(c._heading.children[0].href,'/dashboard/rooms');assert.equal(c._heading.children[0].children.at(-1).className,'chevron');
c.setConfig({heading:'Alle',navigation_path:'/dashboard/rooms',tap_action:{action:'none'}});assert.equal(c._heading.children[0].tagName,'SPAN');
c.setConfig({heading:'Alle',tap_action:{action:'navigate',navigation_path:'/dashboard/rooms'}});assert.equal(c._heading.children[0].tagName,'A');
c.setConfig({heading:'Regen',tap_action:{action:'navigate',navigation_path:'#regen'}});assert.equal(c._heading.children[0].href,'#regen');
c.setConfig({heading:'Parken',tap_action:{action:'url',url_path:'https://example.com/maps'}});assert.equal(c._heading.children[0].href,'https://example.com/maps');assert.equal(c._heading.children[0].target,'_blank');assert.equal(c._heading.children[0].rel,'noopener noreferrer');
c.setConfig({heading:'Unsafe',tap_action:{action:'url',url_path:'javascript:alert(1)'}});assert.equal(c._heading.children[0].tagName,'SPAN');
c.setConfig({heading:'',top_spacing:12});assert.equal(c._heading.hidden,true);
const editor=C.getConfigElement();editor.setConfig({type:'custom:myhs-heading-card',heading:'Alle',top_spacing:4});let saved;editor.addEventListener('config-changed',e=>saved=e.detail.config);
const slider=editor.shadowRoot.getElementById('top_spacing');slider.value='27';slider.dispatchEvent({type:'input'});
assert.equal(saved.top_spacing,27);assert.equal(saved.heading,'Alle');assert.equal(editor.shadowRoot.getElementById('top-value').textContent,'27 px');c.setConfig(saved);assert.equal(c.style.values['--mh-top'],'27px');
const placement=editor.shadowRoot.getElementById('placement');placement.value='first';placement.dispatchEvent({type:'change'});assert.equal(saved.placement,'first');assert.equal(saved.top_spacing,14);assert.equal(editor.shadowRoot.getElementById('top-value').textContent,'14 px');
placement.value='between';placement.dispatchEvent({type:'change'});assert.equal(saved.top_spacing,0);
assert.equal(window.customCards.filter(c=>c.type==='myhs-heading-card').length,1);console.log('PASS: card config, clamping, text, navigation, empty spacer, editor slider, registration');

(async()=>{
 const e=C.getConfigElement(), calls=[], changes=[];
 e.addEventListener('config-changed',ev=>changes.push(ev.detail.config));
 const hass={user:{id:"u",is_admin:false},panels:{lovelace:{component_name:"lovelace",url_path:"lovelace",title:"Übersicht"},mobil:{component_name:"lovelace",url_path:"mobil",title:"Mobil"},config:{component_name:"config",url_path:"config"}},callWS:async req=>{
  calls.push(req);
  if(req.type==="lovelace/dashboards/list")return [{url_path:"mobil",title:"Mobil"},{url_path:"hidden-panel",title:"Versteckt"},{url_path:"admin-panel",title:"Admin",require_admin:true}];
  if(req.url_path===null)return {views:[{title:"Home"}]};
  if(req.url_path==="mobil")return {views:[{title:"Räume",path:"raeume"},{title:"Bad",path:"bad",subview:true}]};
  if(req.url_path==="hidden-panel")throw Error("unavailable");
  throw Error("unexpected request");
 }};
 e.hass=hass;e.setConfig({heading:"Alle",navigation_path:"/old/route"});
 await new Promise(resolve=>setTimeout(resolve,0));
 const select=e.shadowRoot.getElementById("navigation_path");
 assert.equal(select.value,"/old/route");
 assert(select.children.some(x=>x.value==="/old/route"));
 const options=select.children.flatMap(x=>x.tagName==="OPTGROUP"?x.children:[x]);
 assert(options.some(x=>x.value==="/mobil/raeume"));
 assert(options.some(x=>x.value==="/mobil/bad"&&x.textContent.includes("Unteransicht")));
 assert(options.some(x=>x.value==="/lovelace/0"));
 assert(options.some(x=>x.value==="/hidden-panel"));
 assert(!options.some(x=>x.value==="/admin-panel"));
 assert.equal(calls.length,4);
 assert(e.shadowRoot.getElementById("navigation-status").textContent.includes("nicht geladen"));
 e.hass={...hass};await new Promise(resolve=>setTimeout(resolve,0));assert.equal(calls.length,4);
 select.value="/mobil/bad";select.dispatchEvent({type:"change"});
 assert.equal(changes.at(-1).tap_action.navigation_path,"/mobil/bad");
 c.setConfig(changes.at(-1));assert.equal(c._heading.children[0].children.at(-1).className,"chevron");
 const action=e.shadowRoot.getElementById("navigation_action");
 action.value="none";action.dispatchEvent({type:"change"});assert.equal(changes.at(-1).tap_action.action,"none");
 c.setConfig(changes.at(-1));assert.equal(c._heading.children[0].tagName,"SPAN");
 action.value="navigate";action.dispatchEvent({type:"change"});assert.equal(changes.at(-1).tap_action.navigation_path,"/mobil/bad");
 e.setConfig({heading:"Popup",tap_action:{action:"navigate",navigation_path:"#regen"}});assert.equal(select.value,"#regen");assert(select.children.some(x=>x.value==="#regen"));
 e.setConfig({heading:"Parken",tap_action:{action:"url",url_path:"https://example.com"}});assert.equal(action.value,"url");assert.equal(e.shadowRoot.getElementById("url-fields").hidden,false);
 const url=e.shadowRoot.getElementById("url_path");assert.equal(url.value,"https://example.com");url.value="https://example.com/maps";url.dispatchEvent({type:"change"});assert.equal(changes.at(-1).tap_action.url_path,"https://example.com/maps");
 console.log("PASS: dashboard/hidden dashboard/view listing, access filter, fallback, retained legacy route, action and arrow, no duplicate requests");
})().catch(err=>{console.error(err);process.exitCode=1;});
