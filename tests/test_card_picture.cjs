const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
let now=1000;const timers=[],images=[],D=class extends Date{static now(){return now}};
class Image{constructor(){images.push(this)}}
const def=new Map(),sb={HTMLElement:class{},Image,Date:D,document:{},window:{addEventListener(){}},customElements:{get:k=>def.get(k),define:(k,v)=>def.set(k,v)},console:{info(){}},setTimeout:(f,ms)=>{timers.push([now+ms,f]);return timers.length},clearTimeout(){}};
vm.createContext(sb);vm.runInContext(fs.readFileSync(path.join(__dirname,"../dist/myhs-entity-card.js"),"utf8"),sb);
const pick=(urls,shown="",ready)=>{sb.a=[urls,shown,ready];return vm.runInContext("myhsPickPic(...a)",sb)};
const img=u=>images.filter(x=>x.src===u).at(-1),tick=ms=>{now+=ms;for(let i=0;i<timers.length;)if(timers[i][0]<=now)timers.splice(i,1)[0][1]();else i++;};
let calls=0;const ready=()=>{calls++};
// Within the grace period the cover itself is used, afterwards a finished fallback bridges the gap.
assert.equal(pick(["/c","/f"],"",ready),"/c");img("/f").onload();assert.equal(pick(["/c","/f"],"",ready),"/c");
tick(260);assert(calls>0);assert.equal(pick(["/c","/f"],"",ready),"/f");
calls=0;img("/c").onload();assert.equal(calls,1);assert.equal(pick(["/c","/f"]),"/c");
// A new track keeps the finished old cover for the grace period instead of a gap.
assert.equal(pick(["/d","/f"],"/c"),"/c");img("/d").onerror();assert.equal(pick(["/d","/f"],"/c"),"/f");
// Another card knows about the broken cover at once; the retry is invisible.
const n=images.length;assert.equal(pick(["/d","/f"],"",ready),"/f");assert.equal(images.length,n);
calls=0;tick(5100);assert.equal(calls,1);assert.equal(pick(["/d","/f"],"",ready),"/f");assert.equal(images.length,n+1);
img("/d").onload();assert.equal(pick(["/d","/f"]),"/d");
assert.equal(pick([]),undefined);
console.log("PASS: shared picture loader, invisible retries, fallback while a cover is slow.");
