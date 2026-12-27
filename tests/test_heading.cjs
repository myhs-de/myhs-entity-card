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
c.setConfig({heading:'Alle',navigation_path:'/dashboard/rooms',icon:'local:star'});assert.equal(c._heading.children[0].tagName,'A');assert.equal(c._heading.children[0].href,'/dashboard/rooms');
c.setConfig({heading:'',top_spacing:12});assert.equal(c._heading.hidden,true);
const editor=C.getConfigElement();editor.setConfig({type:'custom:myhs-heading-card',heading:'Alle',top_spacing:4});let saved;editor.addEventListener('config-changed',e=>saved=e.detail.config);
const slider=editor.shadowRoot.getElementById('top_spacing');slider.value='27';slider.dispatchEvent({type:'input'});
assert.equal(saved.top_spacing,27);assert.equal(saved.heading,'Alle');assert.equal(editor.shadowRoot.getElementById('top-value').textContent,'27 px');c.setConfig(saved);assert.equal(c.style.values['--mh-top'],'27px');
const placement=editor.shadowRoot.getElementById('placement');placement.value='first';placement.dispatchEvent({type:'change'});assert.equal(saved.placement,'first');assert.equal(saved.top_spacing,14);assert.equal(editor.shadowRoot.getElementById('top-value').textContent,'14 px');
placement.value='between';placement.dispatchEvent({type:'change'});assert.equal(saved.top_spacing,0);
assert.equal(window.customCards.filter(c=>c.type==='myhs-heading-card').length,1);console.log('PASS: card config, clamping, text, navigation, empty spacer, editor slider, registration');
