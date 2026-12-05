import{n as e}from"./rolldown-runtime-DBVvNlSN.js";import{n as t,t as n}from"./export-render.worker-ByO4JlN_.js";import{o as r,s as i}from"./timeline-services-CqwHNn_S.js";import{t as a}from"./constants-BWopjn6x.js";import{p as o,q as s,s as c}from"./storage-CZVIpZx_.js";import{l,n as u,r as d}from"./mediabunny-input-source-C4lplpCk.js";import{t as f}from"./managed-worker-BekZBr6U.js";import{t as p}from"./blob-url-manager-DLC3HXjd.js";const m={"text.text":e=>e.type===`text`&&!e.textSpans?.length?e.text:null,"text.color":e=>e.type===`text`&&!e.textSpans?.length?e.color:null,"shape.fillColor":e=>e.type===`shape`&&e.fillType!==`linear`?e.fillColor:null,"shape.strokeColor":e=>e.type===`shape`&&e.strokeEnabled&&e.strokeColor?e.strokeColor:null},h={"text.text":(e,t)=>e.type===`text`&&!e.textSpans?.length&&e.text!==t?{...e,text:t}:e,"text.color":(e,t)=>e.type===`text`&&!e.textSpans?.length&&e.color!==t?{...e,color:t}:e,"shape.fillColor":(e,t)=>e.type===`shape`&&e.fillType!==`linear`&&e.fillColor!==t?{...e,fillColor:t}:e,"shape.strokeColor":(e,t)=>e.type===`shape`&&e.strokeColor!==t?{...e,strokeColor:t}:e};function g(e,t){return m[t](e)}function _(e,t,n){return h[t](e,n)}function v(e,t,n){if(!t?.controls.length||!n||Object.keys(n).length===0)return e;let r=/* @__PURE__ */ new Map;for(let e of t.controls){if(typeof n[e.id]!=`string`)continue;let t=r.get(e.targetItemId);t?t.push(e):r.set(e.targetItemId,[e])}if(r.size===0)return e;let i=!1,a=e.map(e=>{let t=r.get(e.id);if(!t)return e;let a=e;for(let e of t)a=_(a,e.property,n[e.id]);return i||=a!==e,a});return i?a:e}function y(e){return e===`text.text`||e===`text.color`||e===`shape.fillColor`||e===`shape.strokeColor`}function b(e){if(typeof e!=`string`)return null;let t=e.trim();return t.length>0?t:null}function x(e){if(!e||typeof e!=`object`)return null;let t=e,n=b(t.id),r=b(t.name),i=b(t.targetItemId);return!n||!r||!i||!y(t.property)?null:{id:n,name:r,targetItemId:i,property:t.property,kind:t.kind,defaultValue:t.defaultValue}}function ee(e,t){let n=t.get(e.targetItemId);if(!n)return null;let r=g(n,e.property);if(r===null)return null;let i=e.property===`text.text`?`text`:`color`;return e.kind===i?{id:e.id,name:e.name,targetItemId:e.targetItemId,property:e.property,kind:i,defaultValue:typeof e.defaultValue==`string`?e.defaultValue:r}:null}function te(e,t){if(!e||typeof e!=`object`)return;let n=e;if(n.version!==1||!Array.isArray(n.controls))return;let r=new Map(t.map(e=>[e.id,e])),i=/* @__PURE__ */ new Set,a=/* @__PURE__ */ new Set,o=[];for(let e of n.controls){let t=x(e);if(!t||i.has(t.id))continue;let n=ee(t,r);if(!n)continue;let s=`${n.targetItemId}:${n.property}`;a.has(s)||(i.add(n.id),a.add(s),o.push(n))}return o.length>0?{version:1,controls:o}:void 0}function ne(e,t){return(e.order??0)-(t.order??0)}function S(e,t){return{id:e,name:`Track ${t+1}`,height:a,locked:!1,syncLock:!0,visible:!0,muted:!1,solo:!1,order:t,items:[]}}function C(e,t){let n=/* @__PURE__ */ new Map;for(let t of e){let e=n.get(t.trackId);if(e){e.push(t);continue}n.set(t.trackId,[t])}let r=[...t].sort(ne),i=new Set(r.map(e=>e.id)),a=r.reduce((e,t)=>Math.max(e,t.order??0),-1),o=r.map(e=>({...e,items:n.get(e.id)??[]}));for(let[e,t]of n.entries())i.has(e)||(a+=1,o.push({...S(e,a),items:t}));return o.sort(ne)}function re(e){let t=te(e.compositionControls,e.items);return{...e,editorKind:e.editorKind===`composite-2d`?`composite-2d`:`sequence`,tracks:C(e.items,e.tracks),...t?{compositionControls:t}:{compositionControls:void 0}}}function ie(e){let t=/* @__PURE__ */ new Set;for(let n of e)for(let e of n.items)e.mediaId&&t.add(e.mediaId);return[...t].sort()}function ae(e){return e.join(`|`)}const oe=i()((e,t)=>({compositions:[],compositionById:{},mediaDependencyIds:[],mediaDependencyVersion:0,addComposition:t=>e(e=>({compositions:[...e.compositions,re(t)]})),updateComposition:(t,n)=>e(e=>({compositions:e.compositions.map(e=>e.id===t?re({...e,...n}):e)})),removeComposition:t=>e(e=>({compositions:e.compositions.filter(e=>e.id!==t)})),getComposition:e=>t().compositionById[e],setCompositions:t=>e({compositions:t.map(e=>re(e))})}));let se=oe.getState().compositions,ce=oe.getState().mediaDependencyIds,le=ae(ce);oe.subscribe(e=>{if(e.compositions===se)return;se=e.compositions;let t={};for(let n of e.compositions)t[n.id]=n;let n=ie(e.compositions),r=ae(n),i=r===le?e.mediaDependencyIds:n,a=r===le?e.mediaDependencyVersion:e.mediaDependencyVersion+1;ce=i,le=r,oe.setState({compositionById:t,mediaDependencyIds:ce,mediaDependencyVersion:a})});function ue(e){return!!e.compositionId&&(e.type===`composition`||e.type===`audio`)}function de(e){let t=/* @__PURE__ */ new Set;for(let n of e)ue(n)&&t.add(n.compositionId);return[...t]}function fe(e,t,n=/* @__PURE__ */ new Set){let r=[];for(let i of de(e)){if(n.has(i))continue;n.add(i),r.push(i);let e=t[i];e&&r.push(...fe(e.items,t,n))}return r}function pe(e,t){return fe(e.flatMap(e=>e.items??[]),t)}function me(e,t){return e===void 0||!Number.isFinite(e)||e<=0?t:e}function he(e,t,n=30,r=n){let i=me(n,30),a=me(r,i),o=e/i;return Math.round(o*a*t)}function ge(e,t,n=30,r=n){let i=me(n,30),a=me(r,i),o=e/i;return Math.floor(o*a/t)}const _e=/* @__PURE__ */ new Set([`position`,`scale`,`anchor`]);function ve(e){return _e.has(e)}const ye=/* @__PURE__ */ new Set([`x`,`y`,`width`,`height`,`anchorX`,`anchorY`,`rotation`,`opacity`,`cornerRadius`]);function be(e){return ye.has(e)}const xe=/* @__PURE__ */ new Set([`trimPathStart`,`trimPathEnd`,`trimPathOffset`,`taperStartWidth`,`taperEndWidth`,`taperStartLength`,`taperEndLength`]);function Se(e){return xe.has(e)}function Ce(e){return be(e)||Se(e)}function we(e){return Ce(e)||ve(e)}function Te(e){if(!e)return[];let t=(e.expressions??[]).filter(e=>e.type===`link`);return[...e.propertyLinks??[],...t]}function Ee(e){return(e?.expressions??[]).filter(e=>e.type===`expression`)}const De={x:`X Position`,y:`Y Position`,width:`Width`,height:`Height`,anchorX:`Anchor X`,anchorY:`Anchor Y`,rotation:`Rotation`,opacity:`Opacity`,cornerRadius:`Layer Radius`,cropLeft:`Crop Left`,cropRight:`Crop Right`,cropTop:`Crop Top`,cropBottom:`Crop Bottom`,cropSoftness:`Crop Softness`,volume:`Volume (dB)`,textStyleScale:`Style Preset Scale`,fontSize:`Font Size`,lineHeight:`Line Height`,textPadding:`Text Padding`,backgroundRadius:`Background Radius`,textShadowOffsetX:`Shadow X`,textShadowOffsetY:`Shadow Y`,textShadowBlur:`Shadow Blur`,strokeWidth:`Stroke Width`,trimPathStart:`Trim Paths Start`,trimPathEnd:`Trim Paths End`,trimPathOffset:`Trim Paths Offset`,taperStartWidth:`Taper Start Width`,taperEndWidth:`Taper End Width`,taperStartLength:`Taper Start Length`,taperEndLength:`Taper End Length`},Oe=new Set(Object.keys(De));function ke(e){return Oe.has(e)}function Ae(e,t,n){return`effect:${e}:${t}:${n}`}function je(e){if(!e.startsWith(`effect:`))return null;let[,t=``,n=``,r=``]=e.split(`:`);return!t||!n||!r?null:{gpuEffectType:t,effectId:n,paramKey:r}}function Me(e,t){return`pathVertex:${e}:${t}`}function Ne(e){let t=/^pathVertex:(\d+):(positionX|positionY|inX|inY|outX|outY)$/.exec(e);return t?{vertexIndex:Number(t[1]),component:t[2]}:null}function Pe(e){if(ke(e))return De[e];let t=Ne(e);if(t)return`Vertex ${t.vertexIndex+1} ${{positionX:`X`,positionY:`Y`,inX:`In X`,inY:`In Y`,outX:`Out X`,outY:`Out Y`}[t.component]}`;let n=je(e);return n?n.paramKey:e}new Proxy({...De},{get(e,t){if(typeof t==`string`)return e[t]??Pe(t)}});const Fe={tension:170,friction:26,mass:1},Ie={x1:.42,y1:0,x2:.58,y2:1};function Le(e){return e}function Re(e){return 0}function ze(e){return e*e}function Be(e){return e*(2-e)}function Ve(e){return e<.5?2*e*e:-1+(4-2*e)*e}function He(e,t){let{x1:n,y1:r,x2:i,y2:a}=t;if(e===0)return 0;if(e===1)return 1;let o=3*n,s=3*(i-n)-o,c=1-o-s,l=3*r,u=3*(a-r)-l,d=1-l-u,f=e;for(let t=0;t<8;t++){let t=((c*f+s)*f+o)*f-e;if(Math.abs(t)<1e-6)break;let n=(3*c*f+2*s)*f+o;if(Math.abs(n)<1e-6)break;f-=t/n,f=Math.max(0,Math.min(1,f))}return((d*f+u)*f+l)*f}function Ue(e,t){let{tension:n,friction:r,mass:i}=t;if(e===0)return 0;if(e===1)return 1;let a=Math.sqrt(n/i),o=r/(2*Math.sqrt(n*i)),s=e*(4/(o*a)),c;if(o<1){let e=a*Math.sqrt(1-o*o);c=1-Math.exp(-o*a*s)*(Math.cos(e*s)+o*a/e*Math.sin(e*s))}else if(o===1)c=1-Math.exp(-a*s)*(1+a*s);else{let e=-a*(o-Math.sqrt(o*o-1)),t=-a*(o+Math.sqrt(o*o-1));c=1-(t*Math.exp(e*s)-e*Math.exp(t*s))/(t-e)}return Math.max(0,Math.min(1.2,c))}const We={linear:Le,"ease-in":ze,"ease-out":Be,"ease-in-out":Ve,hold:Re,"cubic-bezier":e=>He(e,Ie),spring:e=>Ue(e,Fe)};function Ge(e){return We[e]??Le}function Ke(e,t){let n=Math.max(0,Math.min(1,e));return Ge(t)(n)}function qe(e,t){let n=Math.max(0,Math.min(1,e));switch(t.type){case`cubic-bezier`:return He(n,t.bezier??Ie);case`spring`:return Ue(n,t.spring??Fe);default:return Ge(t.type)(n)}}function Je(e,t,n){let r=t.frame-e.frame;if(r<=0)return e.value;let i=(n-e.frame)/r,a=e.easingConfig?qe(i,e.easingConfig):Ke(i,e.easing);return e.value+(t.value-e.value)*a}function w(e,t,n){if(e.length===0)return n;let r=e[0];if(e.length===1||t<=r.frame)return r.value;let i=e[e.length-1];if(t>=i.frame)return i.value;for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];if(r.frame<=t&&i.frame>t)return Je(r,i,t)}return n}function T(e,t){return e?e.properties.find(e=>e.property===t)?.keyframes??[]:[]}const Ye=.999;function E(e){return!Number.isFinite(e)||e<=0?0:e>=1?1:e}function Xe(e){return Number.isFinite(e)?e<=-1?-1:e>=1?1:e:0}function Ze(e,t){let n=e+t;if(n<=Ye)return[e,t];if(n<=0)return[0,0];let r=Ye/n;return[e*r,t*r]}function Qe(e,t,n){if(!Number.isFinite(n)||n<=0)return[0,0];let r=Math.max(0,Math.min(e,n)),i=Math.max(0,Math.min(t,n)),a=r+i;if(a<=n)return[r,i];if(a<=0)return[0,0];let o=n/a;return[r*o,i*o]}function $e(e,t){let n=Number.isFinite(e)&&e>0?e:0,r=Number.isFinite(t)&&t>0?t:0;return n===0||r===0?Math.max(n,r):Math.min(n,r)}function et(e){let[t,n]=Ze(E(e?.left??0),E(e?.right??0)),[r,i]=Ze(E(e?.top??0),E(e?.bottom??0));return{left:t,right:n,top:r,bottom:i,softness:Xe(e?.softness??0)}}function tt(e){if(!e)return;let t=et(e);if(t.left!==0||t.right!==0||t.top!==0||t.bottom!==0)return t}function nt(e){let t=et(e);return t.left>0||t.right>0||t.top>0||t.bottom>0}function rt(e,t){return!Number.isFinite(t)||t<=0?0:E(e??0)*t}function it(e,t){return!Number.isFinite(t)||t<=0?0:E(e/t)}function at(e,t){return!Number.isFinite(t)||t<=0?0:Xe(e??0)*t}function ot(e,t){return!Number.isFinite(t)||t<=0?0:Xe(e/t)}function st(e,t,n,r){if(!Number.isFinite(e)||e<=0||!Number.isFinite(t)||t<=0||!Number.isFinite(n)||n<=0||!Number.isFinite(r)||r<=0)return{x:0,y:0,width:Math.max(0,n),height:Math.max(0,r)};let i=Math.min(n/e,r/t),a=e*i,o=t*i;return{x:(n-a)/2,y:(r-o)/2,width:a,height:o}}function ct(e){return Number.isFinite(e)&&e>0}function lt(e,t,n,r,i){let a=Math.max(1e-6,1-i.left-i.right),o=Math.max(1e-6,1-i.top-i.bottom),s=e*a,c=st(s,t*o,n,r),l=c.width/s;return{x:c.x-e*i.left*l,y:c.y-t*i.top*l,width:e*l,height:t*l}}function ut(e,t,n,r,i,a,o){let s=[e,t,n,r].every(ct);return i?.refit===!0&&s?lt(e,t,n,r,a):o===`fill`?{x:0,y:0,width:Math.max(0,n),height:Math.max(0,r)}:st(e,t,n,r)}function dt(e,t,n,r,i,a=`contain`){let o=et(i),s=ut(e,t,n,r,i,o,a),c={left:s.width*o.left,right:s.width*o.right,top:s.height*o.top,bottom:s.height*o.bottom},l={x:s.x+c.left,y:s.y+c.top,width:Math.max(0,s.width-c.left-c.right),height:Math.max(0,s.height-c.top-c.bottom)},u=at(o.softness,$e(s.width,s.height)),d=Math.abs(u),f=u>0?{left:c.left>0?Math.min(d,c.left):0,right:c.right>0?Math.min(d,c.right):0,top:c.top>0?Math.min(d,c.top):0,bottom:c.bottom>0?Math.min(d,c.bottom):0}:{left:0,right:0,top:0,bottom:0},p=l.x-f.left,m=l.y-f.top,h=p+Math.max(0,l.width+f.left+f.right),g=m+Math.max(0,l.height+f.top+f.bottom),_={x:Math.floor(p),y:Math.floor(m),width:Math.ceil(h)-Math.floor(p),height:Math.ceil(g)-Math.floor(m)},v={left:c.left>0?u>0?f.left:d:0,right:c.right>0?u>0?f.right:d:0,top:c.top>0?u>0?f.top:d:0,bottom:c.bottom>0?u>0?f.bottom:d:0},[y,b]=Qe(v.left,v.right,_.width),[x,ee]=Qe(v.top,v.bottom,_.height);return{mediaRect:s,cropViewportRect:l,viewportRect:_,cropPixels:c,crop:o,softnessPixels:d,featherPixels:{left:y,right:b,top:x,bottom:ee}}}const ft=[`cropLeft`,`cropRight`,`cropTop`,`cropBottom`,`cropSoftness`];function pt(e){return Math.max(1,Math.min(e.width,e.height))}function mt(e,t,n){switch(t){case`cropLeft`:return rt(e?.left,Math.max(1,n.width));case`cropRight`:return rt(e?.right,Math.max(1,n.width));case`cropTop`:return rt(e?.top,Math.max(1,n.height));case`cropBottom`:return rt(e?.bottom,Math.max(1,n.height));case`cropSoftness`:return at(e?.softness,pt(n))}}function ht(e,t,n,r){let i={...e},a=Math.max(1,r.width),o=Math.max(1,r.height);switch(t){case`cropLeft`:i.left=it(n,a);break;case`cropRight`:i.right=it(n,a);break;case`cropTop`:i.top=it(n,o);break;case`cropBottom`:i.bottom=it(n,o);break;case`cropSoftness`:i.softness=ot(n,pt(r))}return tt(i)}function gt(e,t,n,r){let i=tt(e);for(let e of ft){let a=T(t,e);if(a.length===0)continue;let o=w(a,n,mt(i,e,r));i=ht(i,e,o,r)}return i}function _t({device:e,context:t,pipeline:n,bindGroup:r,encoder:i=e.createCommandEncoder(),submit:a=!0}){let o=i.beginRenderPass({colorAttachments:[{view:t.getCurrentTexture().createView(),loadOp:`clear`,storeOp:`store`}]});o.setPipeline(n),o.setBindGroup(0,r),o.draw(6),o.end(),a&&e.queue.submit([i.finish()])}const vt=`
struct VertexOutput {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vertexMain(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {
  var positions = array<vec2f, 6>(
    vec2f(-1.0, -1.0),
    vec2f(1.0, -1.0),
    vec2f(-1.0, 1.0),
    vec2f(-1.0, 1.0),
    vec2f(1.0, -1.0),
    vec2f(1.0, 1.0)
  );
  var uvs = array<vec2f, 6>(
    vec2f(0.0, 1.0),
    vec2f(1.0, 1.0),
    vec2f(0.0, 0.0),
    vec2f(0.0, 0.0),
    vec2f(1.0, 1.0),
    vec2f(1.0, 0.0)
  );
  var output: VertexOutput;
  output.position = vec4f(positions[vertexIndex], 0.0, 1.0);
  output.uv = uvs[vertexIndex];
  return output;
}
`,yt=`
${vt}

fn rgb2hsv(c: vec3f) -> vec3f {
  let K = vec4f(0.0, -1.0/3.0, 2.0/3.0, -1.0);
  let p = mix(vec4f(c.bg, K.wz), vec4f(c.gb, K.xy), step(c.b, c.g));
  let q = mix(vec4f(p.xyw, c.r), vec4f(c.r, p.yzx), step(p.x, c.r));
  let d = q.x - min(q.w, q.y);
  let e = 1.0e-10;
  return vec3f(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

fn hsv2rgb(c: vec3f) -> vec3f {
  let K = vec4f(1.0, 2.0/3.0, 1.0/3.0, 3.0);
  let p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, vec3f(0.0), vec3f(1.0)), c.y);
}

fn rgb2hsl(c: vec3f) -> vec3f {
  let maxC = max(max(c.r, c.g), c.b);
  let minC = min(min(c.r, c.g), c.b);
  let l = (maxC + minC) * 0.5;
  if (maxC == minC) { return vec3f(0.0, 0.0, l); }
  let d = maxC - minC;
  let s = select(d / (2.0 - maxC - minC), d / (maxC + minC), l > 0.5);
  var h: f32;
  if (maxC == c.r) {
    h = (c.g - c.b) / d + select(0.0, 6.0, c.g < c.b);
  } else if (maxC == c.g) {
    h = (c.b - c.r) / d + 2.0;
  } else {
    h = (c.r - c.g) / d + 4.0;
  }
  h /= 6.0;
  return vec3f(h, s, l);
}

fn hue2rgb(p: f32, q: f32, t: f32) -> f32 {
  var tt = t;
  if (tt < 0.0) { tt += 1.0; }
  if (tt > 1.0) { tt -= 1.0; }
  if (tt < 1.0/6.0) { return p + (q - p) * 6.0 * tt; }
  if (tt < 1.0/2.0) { return q; }
  if (tt < 2.0/3.0) { return p + (q - p) * (2.0/3.0 - tt) * 6.0; }
  return p;
}

fn hsl2rgb(c: vec3f) -> vec3f {
  if (c.y == 0.0) { return vec3f(c.z); }
  let q = select(c.z + c.y - c.z * c.y, c.z * (1.0 + c.y), c.z < 0.5);
  let p = 2.0 * c.z - q;
  return vec3f(
    hue2rgb(p, q, c.x + 1.0/3.0),
    hue2rgb(p, q, c.x),
    hue2rgb(p, q, c.x - 1.0/3.0)
  );
}

fn luminance(c: vec3f) -> f32 {
  return dot(c, vec3f(0.2126, 0.7152, 0.0722));
}

fn luminance601(c: vec3f) -> f32 {
  return dot(c, vec3f(0.299, 0.587, 0.114));
}

const PI: f32 = 3.14159265359;
const TAU: f32 = 6.28318530718;
const E: f32 = 2.71828182846;

fn gaussian(x: f32, sigma: f32) -> f32 {
  return exp(-(x * x) / (2.0 * sigma * sigma));
}

fn smootherstep(edge0: f32, edge1: f32, x: f32) -> f32 {
  let t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

fn hash(p: vec2f) -> f32 {
  let p2 = vec2f(dot(p, vec2f(127.1, 311.7)), dot(p, vec2f(269.5, 183.3)));
  return fract(sin(dot(p2, vec2f(12.9898, 78.233))) * 43758.5453);
}

fn noise2d(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2f(0.0, 0.0)), hash(i + vec2f(1.0, 0.0)), u.x),
    mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), u.x),
    u.y
  );
}
`;function bt(e,t,n){return Math.max(t,Math.min(n,e))}function xt(e){if(e.length<=1)return[0];let t=e.length-1,n=Array(t);for(let r=0;r<t;r+=1){let t=e[r],i=e[r+1],a=Math.max(1e-6,i.x-t.x);n[r]=(i.y-t.y)/a}let r=Array(e.length);r[0]=n[0],r[e.length-1]=n[t-1];for(let t=1;t<e.length-1;t+=1){let e=n[t-1],i=n[t];r[t]=e*i<=0?0:(e+i)/2}for(let e=0;e<t;e+=1){let t=n[e];if(Math.abs(t)<1e-6){r[e]=0,r[e+1]=0;continue}let i=r[e]/t,a=r[e+1]/t,o=i*i+a*a;if(o>9){let n=3/Math.sqrt(o);r[e]=n*i*t,r[e+1]=n*a*t}}return r}function St(e){if(!e||e.length===0)return[{x:0,y:0},{x:1,y:1}];let t=e.map(e=>({x:bt(e.x,0,1),y:bt(e.y,0,1)})).sort((e,t)=>e.x-t.x),n=[];for(let e of t){let t=n[n.length-1];(!t||Math.abs(t.x-e.x)>5e-4)&&n.push(e)}if(n.length===0)return[{x:0,y:0},{x:1,y:1}];n[0].x>1e-4?n.unshift({x:0,y:n[0].y}):n[0]={x:0,y:n[0].y};let r=n[n.length-1];return r.x<.9999?n.push({x:1,y:r.y}):Math.abs(r.x-1)>1e-4&&(n[n.length-1]={x:1,y:r.y}),n}function Ct(e,t){let n=St(e),r=bt(t,0,1);if(r<=n[0].x)return n[0].y;if(r>=n[n.length-1].x)return n[n.length-1].y;let i=n.length-2;for(let e=0;e<n.length-1;e+=1){let t=n[e],a=n[e+1];if(r>=t.x&&r<=a.x){i=e;break}}let a=n[i],o=n[i+1],s=Math.max(1e-6,o.x-a.x),c=bt((r-a.x)/s,0,1),l=c*c,u=l*c,d=xt(n),f=d[i],p=d[i+1],m=2*u-3*l+1,h=u-2*l+c,g=-2*u+3*l,_=u-l;return bt(m*a.y+h*s*f+g*o.y+_*s*p,0,1)}const D={shadow:.25,highlight:.75},wt=[`master`,`red`,`green`,`blue`],Tt=.02,Et=.98,Dt=.04;function O(e,t,n){return Math.max(t,Math.min(n,e))}function k(e,t){return typeof e==`number`&&Number.isFinite(e)?e:t}function Ot(e,t){return O(k(e[t],0)/200,-.5,.5)}function kt(e,t){let n=1-e;return e+n*n*t*.5}function At(e,t){return e+4*e*(1-e)*t*.25}function jt(e,t){return e+e*e*t*.5}function Mt(e,t){return(e-.5)*(1+t)+.5}function Nt(e,t){let n=k(e.shadows,0)/100,r=k(e.midtones,0)/100,i=k(e.highlights,0)/100,a=k(e.contrast,0)/100,o=t;return o=kt(o,n),o=At(o,r),o=jt(o,i),o=Mt(o,a),O(o,0,1)}function Pt(e){let t=e.charAt(0).toUpperCase()+e.slice(1);return{shadowX:`${e}ShadowX`,shadowY:`${e}ShadowY`,highlightX:`${e}HighlightX`,highlightY:`${e}HighlightY`,prefix:t}}function Ft(){return{shadow:{x:D.shadow,y:D.shadow},highlight:{x:D.highlight,y:D.highlight}}}function It(e){let t=Ft(),n=O(k(e.shadow.x,t.shadow.x),Tt,Et),r=O(k(e.highlight.x,t.highlight.x),Tt,Et);if(n>r&&([n,r]=[r,n]),r-n<.04){let e=O((n+r)/2,.04,Et-Dt/2);n=e-Dt/2,r=e+Dt/2}return{shadow:{x:n,y:O(k(e.shadow.y,t.shadow.y),0,1)},highlight:{x:r,y:O(k(e.highlight.y,t.highlight.y),0,1)}}}function Lt(e){let t=It(e);return[{x:0,y:0},t.shadow,t.highlight,{x:1,y:1}]}function Rt(e,t){let n=Pt(t);if([n.shadowX,n.shadowY,n.highlightX,n.highlightY].some(t=>typeof e[t]==`number`&&Number.isFinite(e[t])))return It({shadow:{x:k(e[n.shadowX],D.shadow),y:k(e[n.shadowY],D.shadow)},highlight:{x:k(e[n.highlightX],D.highlight),y:k(e[n.highlightY],D.highlight)}});if(t===`master`)return It({shadow:{x:D.shadow,y:Nt(e,D.shadow)},highlight:{x:D.highlight,y:Nt(e,D.highlight)}});let r=Ot(e,t);return It({shadow:{x:D.shadow,y:D.shadow+r},highlight:{x:D.highlight,y:D.highlight+r}})}function zt(e){return`${e}Points`}function Bt(e){let t=e.filter(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)).map(e=>({x:O(e.x,0,1),y:O(e.y,0,1)})).sort((e,t)=>e.x-t.x).slice(0,16),n=[];for(let e of t){let t=n[n.length-1];t&&e.x-t.x<.04/2||n.push(e)}return n.length<2?[{x:0,y:0},{x:1,y:1}]:n}function Vt(e){try{let t=JSON.parse(e);if(!Array.isArray(t))return null;let n=[];for(let e of t){if(!Array.isArray(e)||e.length<2)return null;let[t,r]=e;if(typeof t!=`number`||typeof r!=`number`)return null;n.push({x:t,y:r})}return n.length>=2?Bt(n):null}catch{return null}}function Ht(e,t){let n=e[zt(t)];if(typeof n==`string`&&n.length>0){let e=Vt(n);if(e)return e}return Lt(Rt(e,t))}function Ut(e){let t=Ht(e,`master`),n=Ht(e,`red`),r=Ht(e,`green`),i=Ht(e,`blue`),a=/* @__PURE__ */ new Uint8Array(1024);for(let e=0;e<256;e++){let o=Ct(t,e/255);a[e*4]=Math.round(O(Ct(n,o),0,1)*255),a[e*4+1]=Math.round(O(Ct(r,o),0,1)*255),a[e*4+2]=Math.round(O(Ct(i,o),0,1)*255),a[e*4+3]=255}return a}function Wt(e){let t=[];for(let n of wt){let r=Pt(n);t.push(k(e[r.shadowX],-1),k(e[r.shadowY],-1),k(e[r.highlightX],-1),k(e[r.highlightY],-1),typeof e[zt(n)]==`string`?e[zt(n)]:``)}return t.join(`|`)}var Gt=/* @__PURE__ */ e({GRADIENT_MAP_PRESETS:()=>fn,brightness:()=>qt,colorWheels:()=>an,contrast:()=>Jt,curves:()=>rn,exposure:()=>Yt,gradientMap:()=>gn,grayscale:()=>tn,hueShift:()=>Xt,invert:()=>Zt,levels:()=>Qt,powerWindow:()=>un,saturation:()=>$t,secondaryQualifier:()=>sn,sepia:()=>nn,temperature:()=>en,vibrance:()=>dn});function A(e,t,n){let r=e[t];return typeof r==`number`?r:n}function Kt(e,t){if(typeof e!=`string`||!e.startsWith(`#`))return t;let n=e.slice(1),r=n.length===3?n.split(``).map(e=>e+e).join(``):n;if(!/^[0-9a-fA-F]{6}$/.test(r))return t;let i=parseInt(r.slice(0,2),16)/255,a=parseInt(r.slice(2,4),16)/255,o=parseInt(r.slice(4,6),16)/255;return[i,a,o].every(Number.isFinite)?[i,a,o]:t}const qt={id:`gpu-brightness`,name:`Brightness`,category:`color`,entryPoint:`brightnessFragment`,uniformSize:16,shader:`
struct BrightnessParams { amount: f32, _p1: f32, _p2: f32, _p3: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: BrightnessParams;
@fragment
fn brightnessFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let adjusted = color.rgb + params.amount;
  return vec4f(clamp(adjusted, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{amount:{type:`number`,label:`Amount`,default:0,min:-1,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??0,0,0,0])},Jt={id:`gpu-contrast`,name:`Contrast`,category:`color`,entryPoint:`contrastFragment`,uniformSize:16,shader:`
struct ContrastParams { amount: f32, _p1: f32, _p2: f32, _p3: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: ContrastParams;
@fragment
fn contrastFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let adjusted = (color.rgb - 0.5) * params.amount + 0.5;
  return vec4f(clamp(adjusted, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{amount:{type:`number`,label:`Amount`,default:1,min:0,max:3,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??1,0,0,0])},Yt={id:`gpu-exposure`,name:`Exposure`,category:`color`,entryPoint:`exposureFragment`,uniformSize:16,shader:`
struct ExposureParams { exposure: f32, offset: f32, gamma: f32, _pad: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: ExposureParams;
@fragment
fn exposureFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  var adjusted = color.rgb * pow(2.0, params.exposure);
  adjusted += params.offset;
  adjusted = pow(max(adjusted, vec3f(0.0)), vec3f(1.0 / params.gamma));
  return vec4f(clamp(adjusted, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{exposure:{type:`number`,label:`Exposure (EV)`,default:0,min:-3,max:3,step:.1,animatable:!0},offset:{type:`number`,label:`Offset`,default:0,min:-.5,max:.5,step:.01,animatable:!0},gamma:{type:`number`,label:`Gamma`,default:1,min:.2,max:3,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.exposure??0,e.offset??0,e.gamma??1,0])},Xt={id:`gpu-hue-shift`,name:`Hue Shift`,category:`color`,entryPoint:`hueShiftFragment`,uniformSize:16,shader:`
struct HueShiftParams { shift: f32, span: f32, flow: f32, time: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: HueShiftParams;
@fragment
fn hueShiftFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  var hsv = rgb2hsv(color.rgb);
  // span compresses (<1) or expands (>1) the hue range around the shift offset;
  // span = 1 is a plain hue rotation (backward compatible), span = 0 maps every
  // pixel to a single hue (monochrome tint). flow cycles the offset over time.
  hsv.x = fract(params.shift + params.flow * params.time + hsv.x * params.span);
  return vec4f(hsv2rgb(hsv), color.a);
}`,params:{shift:{type:`number`,label:`Shift`,default:0,min:0,max:1,step:.01,animatable:!0},span:{type:`number`,label:`Span`,default:1,min:0,max:2,step:.01,animatable:!0},flow:{type:`number`,label:`Flow`,default:0,min:0,max:2,step:.05,animatable:!1}},packUniforms:(e,t,n,r=0)=>new Float32Array([e.shift??0,e.span??1,e.flow??0,r])},Zt={id:`gpu-invert`,name:`Invert`,category:`color`,entryPoint:`invertFragment`,uniformSize:0,shader:`
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@fragment
fn invertFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  return vec4f(1.0 - color.rgb, color.a);
}`,params:{},packUniforms:()=>null},Qt={id:`gpu-levels`,name:`Levels`,category:`color`,entryPoint:`levelsFragment`,uniformSize:32,shader:`
struct LevelsParams {
  inputBlack: f32, inputWhite: f32, gamma: f32, outputBlack: f32,
  outputWhite: f32, _p1: f32, _p2: f32, _p3: f32,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: LevelsParams;
@fragment
fn levelsFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  var adjusted = (color.rgb - vec3f(params.inputBlack)) /
                 (params.inputWhite - params.inputBlack);
  adjusted = clamp(adjusted, vec3f(0.0), vec3f(1.0));
  adjusted = pow(adjusted, vec3f(1.0 / params.gamma));
  adjusted = mix(vec3f(params.outputBlack), vec3f(params.outputWhite), adjusted);
  return vec4f(adjusted, color.a);
}`,params:{inputBlack:{type:`number`,label:`Input Black`,default:0,min:0,max:1,step:.01,animatable:!0},inputWhite:{type:`number`,label:`Input White`,default:1,min:0,max:1,step:.01,animatable:!0},gamma:{type:`number`,label:`Gamma`,default:1,min:.1,max:3,step:.01,animatable:!0},outputBlack:{type:`number`,label:`Output Black`,default:0,min:0,max:1,step:.01,animatable:!0},outputWhite:{type:`number`,label:`Output White`,default:1,min:0,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.inputBlack??0,e.inputWhite??1,e.gamma??1,e.outputBlack??0,e.outputWhite??1,0,0,0])},$t={id:`gpu-saturation`,name:`Saturation`,category:`color`,entryPoint:`saturationFragment`,uniformSize:16,shader:`
struct SaturationParams { amount: f32, _p1: f32, _p2: f32, _p3: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: SaturationParams;
@fragment
fn saturationFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let gray = luminance601(color.rgb);
  let adjusted = mix(vec3f(gray), color.rgb, params.amount);
  return vec4f(clamp(adjusted, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{amount:{type:`number`,label:`Amount`,default:1,min:0,max:3,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??1,0,0,0])},en={id:`gpu-temperature`,name:`Temperature`,category:`color`,entryPoint:`temperatureFragment`,uniformSize:16,shader:`
struct TemperatureParams { temperature: f32, tint: f32, _p1: f32, _p2: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: TemperatureParams;
@fragment
fn temperatureFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  var adjusted = color.rgb;
  adjusted.r += params.temperature * 0.1;
  adjusted.b -= params.temperature * 0.1;
  adjusted.g -= params.tint * 0.1;
  adjusted.r += params.tint * 0.05;
  adjusted.b += params.tint * 0.05;
  return vec4f(clamp(adjusted, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{temperature:{type:`number`,label:`Temperature`,default:0,min:-1,max:1,step:.01,animatable:!0},tint:{type:`number`,label:`Tint`,default:0,min:-1,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.temperature??0,e.tint??0,0,0])},tn={id:`gpu-grayscale`,name:`Grayscale`,category:`color`,entryPoint:`grayscaleFragment`,uniformSize:16,shader:`
struct GrayscaleParams { amount: f32, _p1: f32, _p2: f32, _p3: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: GrayscaleParams;
@fragment
fn grayscaleFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let gray = luminance601(color.rgb);
  let adjusted = mix(color.rgb, vec3f(gray), params.amount);
  return vec4f(adjusted, color.a);
}`,params:{amount:{type:`number`,label:`Amount`,default:1,min:0,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??1,0,0,0])},nn={id:`gpu-sepia`,name:`Sepia`,category:`color`,entryPoint:`sepiaFragment`,uniformSize:16,shader:`
struct SepiaParams { amount: f32, _p1: f32, _p2: f32, _p3: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: SepiaParams;
@fragment
fn sepiaFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let sepiaR = dot(color.rgb, vec3f(0.393, 0.769, 0.189));
  let sepiaG = dot(color.rgb, vec3f(0.349, 0.686, 0.168));
  let sepiaB = dot(color.rgb, vec3f(0.272, 0.534, 0.131));
  let sepiaColor = vec3f(sepiaR, sepiaG, sepiaB);
  let adjusted = mix(color.rgb, sepiaColor, params.amount);
  return vec4f(clamp(adjusted, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{amount:{type:`number`,label:`Amount`,default:1,min:0,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??1,0,0,0])},rn={id:`gpu-curves`,name:`Curves`,category:`color`,entryPoint:`curvesFragment`,uniformSize:0,shader:`
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(3) var curveLut: texture_2d<f32>;

fn sampleCurveLut(value: f32) -> vec3f {
  let lutWidth = 256.0;
  let u = (clamp(value, 0.0, 1.0) * (lutWidth - 1.0) + 0.5) / lutWidth;
  return textureSample(curveLut, texSampler, vec2f(u, 0.5)).rgb;
}

@fragment
fn curvesFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let c = vec3f(
    sampleCurveLut(color.r).r,
    sampleCurveLut(color.g).g,
    sampleCurveLut(color.b).b,
  );
  return vec4f(c, color.a);
}`,params:Object.fromEntries([...wt.flatMap(e=>{let t=Pt(e),n=Ft(),r=e.charAt(0).toUpperCase()+e.slice(1);return[[t.shadowX,{type:`number`,label:`${r} Shadow X`,default:n.shadow.x,min:0,max:1,step:.001,animatable:!0}],[t.shadowY,{type:`number`,label:`${r} Shadow Y`,default:n.shadow.y,min:0,max:1,step:.001,animatable:!0}],[t.highlightX,{type:`number`,label:`${r} Highlight X`,default:n.highlight.x,min:0,max:1,step:.001,animatable:!0}],[t.highlightY,{type:`number`,label:`${r} Highlight Y`,default:n.highlight.y,min:0,max:1,step:.001,animatable:!0}]]}),...wt.map(e=>{let t=e.charAt(0).toUpperCase()+e.slice(1);return[zt(e),{type:`json`,label:`${t} Points`,default:``}]})]),packUniforms:()=>null,dataTexture:{dimension:`2d`,key:Wt,build:e=>({width:256,height:1,depth:1,data:Ut(e)})}},an={id:`gpu-color-wheels`,name:`Color Wheels`,category:`color`,entryPoint:`colorWheelsFragment`,uniformSize:112,shader:`
struct WheelsParams {
  shHue: f32, shAmount: f32, midHue: f32, midAmount: f32,
  hlHue: f32, hlAmount: f32, temperature: f32, tint: f32,
  saturation: f32, exposure: f32, contrast: f32, pivot: f32,
  lift: f32, gamma: f32, gain: f32, offset: f32,
  blackPoint: f32, whitePoint: f32, offHue: f32, offAmount: f32,
  midDetail: f32, colorBoost: f32, shadows: f32, highlights: f32,
  hue: f32, lumMix: f32, _pad1: f32, _pad2: f32,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: WheelsParams;

fn wheelTint(color: vec3f, hue: f32, amount: f32, mask: f32) -> vec3f {
  if (amount < 0.001) { return color; }
  let rad = hue * TAU / 360.0;
  let tintColor = hsv2rgb(vec3f(hue / 360.0, 1.0, 1.0));
  return mix(color, color * mix(vec3f(1.0), tintColor, amount), mask);
}

@fragment
fn colorWheelsFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  var c = color.rgb;
  let luma = luminance601(c);
  let shadowMask = 1.0 - smoothstep(0.0, 0.5, luma);
  let highlightMask = smoothstep(0.5, 1.0, luma);
  let midtoneMask = 1.0 - shadowMask - highlightMask;
  c = wheelTint(c, params.shHue, params.shAmount, shadowMask);
  c = wheelTint(c, params.midHue, params.midAmount, midtoneMask);
  c = wheelTint(c, params.hlHue, params.hlAmount, highlightMask);
  c = wheelTint(c, params.offHue, params.offAmount, 1.0);
  let temp = params.temperature / 100.0;
  c.r += temp * 0.1;
  c.b -= temp * 0.1;
  let ti = params.tint / 100.0;
  c.g -= ti * 0.1;
  c.r += ti * 0.05;
  c.b += ti * 0.05;

  c *= pow(2.0, params.exposure);
  c = (c - vec3f(params.pivot)) * params.contrast + vec3f(params.pivot);
  if (abs(params.midDetail) > 0.001) {
    let detailLuma = luminance601(c);
    let detailAdjusted = vec3f(detailLuma) +
      (c - vec3f(detailLuma)) * (1.0 + params.midDetail / 100.0);
    c = mix(c, detailAdjusted, midtoneMask);
  }
  c = (c + vec3f(params.lift) + vec3f(params.offset)) * params.gain;
  c = pow(max(c, vec3f(0.0)), vec3f(1.0 / max(params.gamma, 0.05)));
  c = (c - vec3f(params.blackPoint)) /
      vec3f(max(params.whitePoint - params.blackPoint, 0.001));
  c += vec3f(params.shadows / 100.0) * shadowMask;
  c += vec3f(params.highlights / 100.0) * highlightMask;

  let sat = 1.0 + params.saturation / 100.0;
  let gray = luminance601(c);
  c = mix(vec3f(gray), c, sat);
  let colorBoost = params.colorBoost / 100.0;
  if (abs(colorBoost) > 0.001) {
    let boostedGray = luminance601(c);
    let chroma = c - vec3f(boostedGray);
    c = vec3f(boostedGray) + chroma * (1.0 + colorBoost * (1.0 - clamp(length(chroma), 0.0, 1.0)));
  }
  if (abs(params.hue - 50.0) > 0.001) {
    var hsv = rgb2hsv(c);
    hsv.x = fract(hsv.x + ((params.hue - 50.0) / 100.0));
    c = hsv2rgb(hsv);
  }
  let postLuma = luminance601(c);
  c = mix(vec3f(postLuma), c, clamp(params.lumMix / 100.0, 0.0, 1.0));
  return vec4f(clamp(c, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{shadowsHue:{type:`number`,label:`Lift Hue`,default:0,min:0,max:360,step:1,animatable:!0},shadowsAmount:{type:`number`,label:`Lift Amount`,default:0,min:0,max:1,step:.01,animatable:!0},midtonesHue:{type:`number`,label:`Gamma Hue`,default:0,min:0,max:360,step:1,animatable:!0},midtonesAmount:{type:`number`,label:`Gamma Amount`,default:0,min:0,max:1,step:.01,animatable:!0},highlightsHue:{type:`number`,label:`Gain Hue`,default:0,min:0,max:360,step:1,animatable:!0},highlightsAmount:{type:`number`,label:`Gain Amount`,default:0,min:0,max:1,step:.01,animatable:!0},offsetHue:{type:`number`,label:`Offset Hue`,default:0,min:0,max:360,step:1,animatable:!0},offsetAmount:{type:`number`,label:`Offset Amount`,default:0,min:0,max:1,step:.01,animatable:!0},temperature:{type:`number`,label:`Temperature`,default:0,min:-100,max:100,step:1,animatable:!0},tint:{type:`number`,label:`Tint`,default:0,min:-100,max:100,step:1,animatable:!0},saturation:{type:`number`,label:`Saturation`,default:0,min:-100,max:100,step:1,animatable:!0},exposure:{type:`number`,label:`Exposure`,default:0,min:-3,max:3,step:.05,animatable:!0},contrast:{type:`number`,label:`Contrast`,default:1,min:0,max:2,step:.01,animatable:!0},pivot:{type:`number`,label:`Pivot`,default:.5,min:0,max:1,step:.01,animatable:!0},lift:{type:`number`,label:`Lift`,default:0,min:-2,max:2,step:.01,animatable:!0},gamma:{type:`number`,label:`Gamma`,default:1,min:0,max:4,step:.01,animatable:!0},gain:{type:`number`,label:`Gain`,default:1,min:0,max:16,step:.01,animatable:!0},offset:{type:`number`,label:`Offset`,default:0,min:-2,max:2,step:.0025,animatable:!0},blackPoint:{type:`number`,label:`Black Point`,default:0,min:0,max:.5,step:.005,animatable:!0},whitePoint:{type:`number`,label:`White Point`,default:1,min:.5,max:1.5,step:.005,animatable:!0},midDetail:{type:`number`,label:`Mid/Detail`,default:0,min:-100,max:100,step:1,animatable:!0},colorBoost:{type:`number`,label:`Color Boost`,default:0,min:-100,max:100,step:1,animatable:!0},shadows:{type:`number`,label:`Shadows`,default:0,min:-100,max:100,step:1,animatable:!0},highlights:{type:`number`,label:`Highlights`,default:0,min:-100,max:100,step:1,animatable:!0},hue:{type:`number`,label:`Hue`,default:50,min:0,max:100,step:1,animatable:!0},lumMix:{type:`number`,label:`Lum Mix`,default:100,min:0,max:100,step:1,animatable:!0}},packUniforms:e=>new Float32Array(on.map(([t,n])=>A(e,t,n)))},on=[[`shadowsHue`,0],[`shadowsAmount`,0],[`midtonesHue`,0],[`midtonesAmount`,0],[`highlightsHue`,0],[`highlightsAmount`,0],[`temperature`,0],[`tint`,0],[`saturation`,0],[`exposure`,0],[`contrast`,1],[`pivot`,.5],[`lift`,0],[`gamma`,1],[`gain`,1],[`offset`,0],[`blackPoint`,0],[`whitePoint`,1],[`offsetHue`,0],[`offsetAmount`,0],[`midDetail`,0],[`colorBoost`,0],[`shadows`,0],[`highlights`,0],[`hue`,50],[`lumMix`,100],[`_pad1`,0],[`_pad2`,0]],sn={id:`gpu-secondary-qualifier`,name:`Secondary Qualifier`,category:`color`,entryPoint:`secondaryQualifierFragment`,uniformSize:64,shader:`
struct SecondaryQualifierParams {
  hueCenter: f32, hueWidth: f32, hueSoftness: f32, satLow: f32,
  satHigh: f32, satSoftness: f32, lumaLow: f32, lumaHigh: f32,
  lumaSoftness: f32, invertMask: f32, showMask: f32, exposure: f32,
  saturation: f32, temperature: f32, tint: f32, strength: f32,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: SecondaryQualifierParams;

fn circularHueDistance(hue: f32, center: f32) -> f32 {
  let diff = abs(hue - center);
  return min(diff, 1.0 - diff);
}

fn centeredRangeMask(value: f32, lowValue: f32, highValue: f32, softness: f32) -> f32 {
  let low = min(lowValue, highValue);
  let high = max(lowValue, highValue);
  let soft = max(softness, 0.0001);
  let lowMask = smoothstep(low - soft, low, value);
  let highMask = 1.0 - smoothstep(high, high + soft, value);
  return clamp(lowMask * highMask, 0.0, 1.0);
}

@fragment
fn secondaryQualifierFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let hsv = rgb2hsv(color.rgb);
  let luma = luminance601(color.rgb);
  let hueDistance = circularHueDistance(hsv.x, fract(params.hueCenter / 360.0));
  let hueWidth = clamp(params.hueWidth / 360.0, 0.0, 0.5);
  let hueSoftness = max(params.hueSoftness / 360.0, 0.0001);
  var mask = 1.0 - smoothstep(hueWidth, hueWidth + hueSoftness, hueDistance);
  mask *= centeredRangeMask(hsv.y, params.satLow, params.satHigh, params.satSoftness);
  mask *= centeredRangeMask(luma, params.lumaLow, params.lumaHigh, params.lumaSoftness);
  if (params.invertMask > 0.5) {
    mask = 1.0 - mask;
  }
  mask = clamp(mask * params.strength, 0.0, 1.0);

  if (params.showMask > 0.5) {
    return vec4f(vec3f(mask), color.a);
  }

  var corrected = color.rgb;
  corrected *= pow(2.0, params.exposure);
  let temp = params.temperature / 100.0;
  corrected.r += temp * 0.1;
  corrected.b -= temp * 0.1;
  let ti = params.tint / 100.0;
  corrected.g -= ti * 0.1;
  corrected.r += ti * 0.05;
  corrected.b += ti * 0.05;
  let sat = 1.0 + params.saturation / 100.0;
  let gray = luminance601(corrected);
  corrected = mix(vec3f(gray), corrected, sat);

  return vec4f(clamp(mix(color.rgb, corrected, mask), vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{hueCenter:{type:`number`,label:`Hue Center`,default:0,min:0,max:360,step:1,animatable:!0},hueWidth:{type:`number`,label:`Hue Width`,default:35,min:0,max:180,step:1,animatable:!0},hueSoftness:{type:`number`,label:`Hue Softness`,default:20,min:0,max:120,step:1,animatable:!0},satLow:{type:`number`,label:`Sat Low`,default:0,min:0,max:1,step:.01,animatable:!0},satHigh:{type:`number`,label:`Sat High`,default:1,min:0,max:1,step:.01,animatable:!0},satSoftness:{type:`number`,label:`Sat Softness`,default:.1,min:0,max:1,step:.01,animatable:!0},lumaLow:{type:`number`,label:`Luma Low`,default:0,min:0,max:1,step:.01,animatable:!0},lumaHigh:{type:`number`,label:`Luma High`,default:1,min:0,max:1,step:.01,animatable:!0},lumaSoftness:{type:`number`,label:`Luma Softness`,default:.1,min:0,max:1,step:.01,animatable:!0},invertMask:{type:`boolean`,label:`Invert Mask`,default:!1},showMask:{type:`boolean`,label:`Show Mask`,default:!1},exposure:{type:`number`,label:`Exposure`,default:0,min:-3,max:3,step:.05,animatable:!0},saturation:{type:`number`,label:`Saturation`,default:0,min:-100,max:100,step:1,animatable:!0},temperature:{type:`number`,label:`Temperature`,default:0,min:-100,max:100,step:1,animatable:!0},tint:{type:`number`,label:`Tint`,default:0,min:-100,max:100,step:1,animatable:!0},strength:{type:`number`,label:`Strength`,default:1,min:0,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array(cn.map(([t,n])=>{let r=e[t];return typeof r==`boolean`?+!!r:typeof r==`number`?r:n}))},cn=[[`hueCenter`,0],[`hueWidth`,35],[`hueSoftness`,20],[`satLow`,0],[`satHigh`,1],[`satSoftness`,.1],[`lumaLow`,0],[`lumaHigh`,1],[`lumaSoftness`,.1],[`invertMask`,0],[`showMask`,0],[`exposure`,0],[`saturation`,0],[`temperature`,0],[`tint`,0],[`strength`,1]],ln={ellipse:0,rectangle:1},un={id:`gpu-power-window`,name:`Power Window`,category:`color`,entryPoint:`powerWindowFragment`,uniformSize:64,shader:`
struct PowerWindowParams {
  shapeKind: f32, centerX: f32, centerY: f32, sizeX: f32,
  sizeY: f32, rotation: f32, feather: f32, invertMask: f32,
  showMask: f32, exposure: f32, saturation: f32, temperature: f32,
  tint: f32, strength: f32, sourceWidth: f32, sourceHeight: f32,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: PowerWindowParams;

fn rotateWindowPoint(point: vec2f, angleDeg: f32) -> vec2f {
  let angle = -angleDeg * PI / 180.0;
  let c = cos(angle);
  let s = sin(angle);
  return vec2f(point.x * c - point.y * s, point.x * s + point.y * c);
}

fn powerWindowMask(uv: vec2f) -> f32 {
  let aspect = max(params.sourceWidth / max(params.sourceHeight, 1.0), 0.0001);
  var local = uv - vec2f(params.centerX, params.centerY);
  local.x *= aspect;
  local = rotateWindowPoint(local, params.rotation);

  let size = max(vec2f(params.sizeX * aspect, params.sizeY) * 0.5, vec2f(0.0001));
  let normalized = local / size;
  let shapeKind = i32(params.shapeKind + 0.5);
  var dist = length(normalized);
  if (shapeKind == 1) {
    dist = max(abs(normalized.x), abs(normalized.y));
  }
  let feather = clamp(params.feather, 0.001, 1.0);
  return clamp(1.0 - smoothstep(1.0 - feather, 1.0, dist), 0.0, 1.0);
}

@fragment
fn powerWindowFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  var mask = powerWindowMask(input.uv);
  if (params.invertMask > 0.5) {
    mask = 1.0 - mask;
  }
  mask = clamp(mask * params.strength, 0.0, 1.0);

  if (params.showMask > 0.5) {
    return vec4f(vec3f(mask), color.a);
  }

  var corrected = color.rgb;
  corrected *= pow(2.0, params.exposure);
  let temp = params.temperature / 100.0;
  corrected.r += temp * 0.1;
  corrected.b -= temp * 0.1;
  let ti = params.tint / 100.0;
  corrected.g -= ti * 0.1;
  corrected.r += ti * 0.05;
  corrected.b += ti * 0.05;
  let sat = 1.0 + params.saturation / 100.0;
  let gray = luminance601(corrected);
  corrected = mix(vec3f(gray), corrected, sat);

  return vec4f(clamp(mix(color.rgb, corrected, mask), vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{shape:{type:`select`,label:`Shape`,default:`ellipse`,options:[{value:`ellipse`,label:`Ellipse`},{value:`rectangle`,label:`Rectangle`}]},centerX:{type:`number`,label:`Center X`,default:.5,min:0,max:1,step:.01,animatable:!0},centerY:{type:`number`,label:`Center Y`,default:.5,min:0,max:1,step:.01,animatable:!0},sizeX:{type:`number`,label:`Width`,default:.5,min:.02,max:1.5,step:.01,animatable:!0},sizeY:{type:`number`,label:`Height`,default:.5,min:.02,max:1.5,step:.01,animatable:!0},rotation:{type:`number`,label:`Rotation`,default:0,min:-180,max:180,step:1,animatable:!0},feather:{type:`number`,label:`Feather`,default:.3,min:0,max:1,step:.01,animatable:!0},invertMask:{type:`boolean`,label:`Invert Mask`,default:!1},showMask:{type:`boolean`,label:`Show Mask`,default:!1},exposure:{type:`number`,label:`Exposure`,default:.3,min:-3,max:3,step:.05,animatable:!0},saturation:{type:`number`,label:`Saturation`,default:0,min:-100,max:100,step:1,animatable:!0},temperature:{type:`number`,label:`Temperature`,default:0,min:-100,max:100,step:1,animatable:!0},tint:{type:`number`,label:`Tint`,default:0,min:-100,max:100,step:1,animatable:!0},strength:{type:`number`,label:`Strength`,default:1,min:0,max:1,step:.01,animatable:!0}},packUniforms:(e,t,n)=>new Float32Array([ln[e.shape]??0,A(e,`centerX`,.5),A(e,`centerY`,.5),A(e,`sizeX`,.5),A(e,`sizeY`,.5),A(e,`rotation`,0),A(e,`feather`,.3),+(e.invertMask===!0),+(e.showMask===!0),A(e,`exposure`,.3),A(e,`saturation`,0),A(e,`temperature`,0),A(e,`tint`,0),A(e,`strength`,1),t,n])},dn={id:`gpu-vibrance`,name:`Vibrance`,category:`color`,entryPoint:`vibranceFragment`,uniformSize:16,shader:`
struct VibranceParams { amount: f32, _p1: f32, _p2: f32, _p3: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: VibranceParams;
@fragment
fn vibranceFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let maxC = max(max(color.r, color.g), color.b);
  let minC = min(min(color.r, color.g), color.b);
  let sat = (maxC - minC) / (maxC + 0.001);
  let vibrance = params.amount * (1.0 - sat);
  let gray = luminance601(color.rgb);
  let adjusted = mix(vec3f(gray), color.rgb, 1.0 + vibrance);
  return vec4f(clamp(adjusted, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{amount:{type:`number`,label:`Amount`,default:0,min:-1,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??0,0,0,0])},fn={inferno:[`#000004`,`#420a68`,`#932667`,`#dd513a`,`#fca50a`,`#f0f921`],magma:[`#000004`,`#3b0f70`,`#8c2981`,`#de4968`,`#fe9f6d`,`#fcfdbf`],plasma:[`#0d0887`,`#6a00a8`,`#b12a90`,`#e16462`,`#fca636`,`#f0f921`],viridis:[`#440154`,`#3b528b`,`#21918c`,`#5ec962`,`#fde725`],turbo:[`#30123b`,`#4675ed`,`#1bcfd4`,`#a4fc3b`,`#fe9b2d`,`#cb2a04`,`#7a0403`],fire:[`#000000`,`#7a0000`,`#ff4800`,`#ffd000`,`#ffffff`],ice:[`#000010`,`#003b6f`,`#1b78c2`,`#7ec8ff`,`#ffffff`],sunset:[`#241634`,`#c2456b`,`#ffd9a0`],grayscale:[`#000000`,`#ffffff`]},pn=fn.inferno.join(`, `);function mn(e,t){let n=(e===`custom`?t.split(`,`).map(e=>e.trim()).filter(e=>e.length>0):fn[e]??fn.inferno).map(e=>Kt(e,[0,0,0]));return n.length===0?[[0,0,0],[1,1,1]]:n.length===1?[n[0],n[0]]:n}function hn(e){let t=/* @__PURE__ */ new Uint8Array(1024),n=e.length-1;for(let r=0;r<256;r++){let i=r/255*n,a=Math.min(Math.floor(i),n-1),o=i-a,s=e[a],c=e[a+1];t[r*4]=Math.round((s[0]+(c[0]-s[0])*o)*255),t[r*4+1]=Math.round((s[1]+(c[1]-s[1])*o)*255),t[r*4+2]=Math.round((s[2]+(c[2]-s[2])*o)*255),t[r*4+3]=255}return{width:256,height:1,depth:1,data:t}}const gn={id:`gpu-gradient-map`,name:`Gradient Map`,category:`color`,entryPoint:`gradientMapFragment`,uniformSize:16,shader:`
struct GradientMapParams { mix: f32, _p1: f32, _p2: f32, _p3: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: GradientMapParams;
@group(0) @binding(3) var gradientLut: texture_2d<f32>;
@fragment
fn gradientMapFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let lum = clamp(luminance601(color.rgb), 0.0, 1.0);
  let mapped = textureSampleLevel(gradientLut, texSampler, vec2f(lum, 0.5), 0.0).rgb;
  let outRgb = mix(color.rgb, mapped, clamp(params.mix, 0.0, 1.0));
  return vec4f(outRgb, color.a);
}`,params:{preset:{type:`select`,label:`Palette`,default:`inferno`,options:[{value:`inferno`,label:`Inferno`},{value:`magma`,label:`Magma`},{value:`plasma`,label:`Plasma`},{value:`viridis`,label:`Viridis`},{value:`turbo`,label:`Turbo`},{value:`fire`,label:`Fire`},{value:`ice`,label:`Ice`},{value:`sunset`,label:`Sunset`},{value:`grayscale`,label:`Grayscale`},{value:`custom`,label:`Custom`}]},customStops:{type:`text`,label:`Custom Stops`,default:pn,visibleWhen:e=>e.preset===`custom`},mix:{type:`number`,label:`Mix`,default:1,min:0,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([A(e,`mix`,1),0,0,0]),dataTexture:{dimension:`2d`,key:e=>{let t=e.preset??`inferno`;return t===`custom`?`custom:${e.customStops??``}`:`preset:${t}`},build:e=>hn(mn(e.preset??`inferno`,e.customStops??``))}};function _n(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function vn(e){let t=new Uint8Array(e*e*e*4),n=e>1?e-1:1,r=0;for(let i=0;i<e;i++){let a=Math.round(i/n*255);for(let i=0;i<e;i++){let o=Math.round(i/n*255);for(let i=0;i<e;i++)t[r]=Math.round(i/n*255),t[r+1]=o,t[r+2]=a,t[r+3]=255,r+=4}}return t}var yn=/* @__PURE__ */ e({lut3d:()=>bn});const bn={id:`gpu-lut`,name:`LUT (.cube)`,category:`color`,entryPoint:`lutFragment`,uniformSize:16,shader:`
struct LutParams { intensity: f32, size: f32, _p2: f32, _p3: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: LutParams;
@group(0) @binding(3) var lutTex: texture_3d<f32>;
@fragment
fn lutFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let size = max(params.size, 2.0);
  let coords = (clamp(color.rgb, vec3f(0.0), vec3f(1.0)) * (size - 1.0) + vec3f(0.5)) / size;
  let graded = textureSample(lutTex, texSampler, coords).rgb;
  return vec4f(mix(color.rgb, graded, clamp(params.intensity, 0.0, 1.0)), color.a);
}`,params:{intensity:{type:`number`,label:`Intensity`,default:1,min:0,max:1,step:.01,animatable:!0},lutName:{type:`json`,label:`LUT Name`,default:``},lutSize:{type:`json`,label:`LUT Size`,default:`0`},lutData:{type:`json`,label:`LUT Data`,default:``}},packUniforms:e=>{let t=typeof e.intensity==`number`?e.intensity:1,n=xn(e);return new Float32Array([t,n,0,0])},dataTexture:{dimension:`3d`,key:e=>typeof e.lutData==`string`?e.lutData:``,build:e=>{let t=xn(e),n=typeof e.lutData==`string`?e.lutData:``;if(t>=2&&n.length>0)try{let e=_n(n);if(e.length===t*t*t*4)return{width:t,height:t,depth:t,data:e}}catch{}return{width:2,height:2,depth:2,data:vn(2)}}}};function xn(e){let t=e.lutSize,n=typeof t==`number`?t:typeof t==`string`?Number(t):0;return!Number.isFinite(n)||n<2||n>129?2:Math.floor(n)}var Sn=/* @__PURE__ */ e({boxBlur:()=>wn,gaussianBlur:()=>Cn,motionBlur:()=>Tn,radialBlur:()=>En,zoomBlur:()=>Dn});const Cn={id:`gpu-gaussian-blur`,name:`Gaussian Blur`,category:`blur`,entryPoint:`gaussianBlurFragment`,uniformSize:16,shader:`
struct GaussianBlurParams { radius: f32, width: f32, height: f32, samples: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: GaussianBlurParams;
@fragment
fn gaussianBlurFragment(input: VertexOutput) -> @location(0) vec4f {
  if (params.radius < 0.5) {
    return textureSample(inputTex, texSampler, input.uv);
  }
  let texelSize = vec2f(1.0 / params.width, 1.0 / params.height);
  let sampleRadius = i32(clamp(params.samples, 1.0, 64.0));
  var color = vec4f(0.0);
  var totalWeight = 0.0;
  let sigma = params.radius / 3.0;
  let twoSigmaSq = 2.0 * sigma * sigma;
  for (var x = -sampleRadius; x <= sampleRadius; x++) {
    for (var y = -sampleRadius; y <= sampleRadius; y++) {
      let offset = vec2f(f32(x), f32(y)) * texelSize * (params.radius / f32(sampleRadius));
      let distSq = f32(x * x + y * y);
      let weight = exp(-distSq / twoSigmaSq);
      color += textureSample(inputTex, texSampler, input.uv + offset) * weight;
      totalWeight += weight;
    }
  }
  return color / totalWeight;
}`,params:{radius:{type:`number`,label:`Radius`,default:10,min:0,max:50,step:1,animatable:!0},samples:{type:`number`,label:`Samples`,default:5,min:1,max:64,step:1,animatable:!1,quality:!0}},packUniforms:(e,t,n)=>new Float32Array([e.radius??10,t,n,e.samples??5])},wn={id:`gpu-box-blur`,name:`Box Blur`,category:`blur`,entryPoint:`boxBlurFragment`,uniformSize:16,shader:`
struct BoxBlurParams { radius: f32, width: f32, height: f32, _pad: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: BoxBlurParams;
@fragment
fn boxBlurFragment(input: VertexOutput) -> @location(0) vec4f {
  if (params.radius < 0.5) {
    return textureSample(inputTex, texSampler, input.uv);
  }
  let texelSize = vec2f(1.0 / params.width, 1.0 / params.height);
  let samples = i32(params.radius);
  var color = vec4f(0.0);
  var count = 0.0;
  for (var x = -samples; x <= samples; x++) {
    for (var y = -samples; y <= samples; y++) {
      let offset = vec2f(f32(x), f32(y)) * texelSize;
      color += textureSample(inputTex, texSampler, input.uv + offset);
      count += 1.0;
    }
  }
  return color / count;
}`,params:{radius:{type:`number`,label:`Radius`,default:5,min:0,max:20,step:1,animatable:!0}},packUniforms:(e,t,n)=>new Float32Array([e.radius??5,t,n,0])},Tn={id:`gpu-motion-blur`,name:`Motion Blur`,category:`blur`,entryPoint:`motionBlurFragment`,uniformSize:32,shader:`
struct MotionBlurParams {
  amount: f32,
  angle: f32,
  shutterAngle: f32,
  samples: f32,
  maxRadius: f32,
  _pad0: f32,
  _pad1: f32,
  _pad2: f32,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: MotionBlurParams;
@fragment
fn motionBlurFragment(input: VertexOutput) -> @location(0) vec4f {
  let exposure = clamp(params.shutterAngle / 360.0, 0.0, 1.0);
  let radius = min(max(params.amount, 0.0) * exposure, params.maxRadius);
  if (radius < 0.001 || exposure < 0.001) {
    return textureSample(inputTex, texSampler, input.uv);
  }
  let direction = vec2f(cos(params.angle), sin(params.angle));
  // Quality is deliberately bounded: shutter blur is on a per-layer hot path.
  let samples = i32(clamp(params.samples, 4.0, 32.0));
  var color = vec4f(0.0);
  var totalWeight = 0.0;
  for (var i = 0; i < samples; i++) {
    let t = (f32(i) / f32(samples - 1) - 0.5) * 2.0;
    let offset = direction * t * radius;
    let weight = exp(-t * t * 2.0);
    color += textureSample(inputTex, texSampler, input.uv + offset) * weight;
    totalWeight += weight;
  }
  return color / totalWeight;
}`,params:{amount:{type:`number`,label:`Amount`,default:.05,min:0,max:.3,step:.005,animatable:!0},angle:{type:`number`,label:`Angle`,default:0,min:0,max:6.28318,step:.01,animatable:!0},samples:{type:`number`,label:`Samples`,default:16,min:4,max:32,step:1,animatable:!1,quality:!0},shutterAngle:{type:`number`,label:`Shutter Angle`,default:180,min:0,max:360,step:1,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??.05,e.angle??0,e.shutterAngle??(Object.keys(e).length>0?360:180),e.samples??16,.2,0,0,0])},En={id:`gpu-radial-blur`,name:`Radial Blur`,category:`blur`,entryPoint:`radialBlurFragment`,uniformSize:16,shader:`
struct RadialBlurParams { amount: f32, centerX: f32, centerY: f32, samples: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: RadialBlurParams;
@fragment
fn radialBlurFragment(input: VertexOutput) -> @location(0) vec4f {
  let center = vec2f(params.centerX, params.centerY);
  let dir = input.uv - center;
  let dist = length(dir);
  if (params.amount < 0.01) {
    return textureSample(inputTex, texSampler, input.uv);
  }
  var color = vec4f(0.0);
  let samples = i32(clamp(params.samples, 4.0, 256.0));
  let amount = params.amount * 0.2;
  var totalWeight = 0.0;
  for (var i = 0; i < samples; i++) {
    let t = f32(i) / f32(samples - 1);
    let scale = 1.0 - amount * t * dist;
    let weight = 1.0 - t * 0.5;
    let samplePos = center + dir * scale;
    color += textureSample(inputTex, texSampler, samplePos) * weight;
    totalWeight += weight;
  }
  return color / totalWeight;
}`,params:{amount:{type:`number`,label:`Amount`,default:.5,min:0,max:2,step:.01,animatable:!0},centerX:{type:`number`,label:`Center X`,default:.5,min:0,max:1,step:.01,animatable:!0},centerY:{type:`number`,label:`Center Y`,default:.5,min:0,max:1,step:.01,animatable:!0},samples:{type:`number`,label:`Samples`,default:32,min:4,max:256,step:1,animatable:!1,quality:!0}},packUniforms:e=>new Float32Array([e.amount??.5,e.centerX??.5,e.centerY??.5,e.samples??32])},Dn={id:`gpu-zoom-blur`,name:`Zoom Blur`,category:`blur`,entryPoint:`zoomBlurFragment`,uniformSize:16,shader:`
struct ZoomBlurParams { amount: f32, centerX: f32, centerY: f32, samples: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: ZoomBlurParams;
@fragment
fn zoomBlurFragment(input: VertexOutput) -> @location(0) vec4f {
  let center = vec2f(params.centerX, params.centerY);
  let dir = input.uv - center;
  var color = vec4f(0.0);
  let samples = i32(clamp(params.samples, 4.0, 256.0));
  let amount = params.amount * 0.5;
  for (var i = 0; i < samples; i++) {
    let t = f32(i) / f32(samples - 1);
    let scale = 1.0 + amount * t;
    let samplePos = center + dir * scale;
    color += textureSample(inputTex, texSampler, samplePos);
  }
  return color / f32(samples);
}`,params:{amount:{type:`number`,label:`Amount`,default:.3,min:0,max:1,step:.01,animatable:!0},centerX:{type:`number`,label:`Center X`,default:.5,min:0,max:1,step:.01,animatable:!0},centerY:{type:`number`,label:`Center Y`,default:.5,min:0,max:1,step:.01,animatable:!0},samples:{type:`number`,label:`Samples`,default:16,min:4,max:256,step:1,animatable:!1,quality:!0}},packUniforms:e=>new Float32Array([e.amount??.3,e.centerX??.5,e.centerY??.5,e.samples??16])};var On=/* @__PURE__ */ e({blocks:()=>Bn,bulge:()=>Pn,droste:()=>Vn,flutedGlass:()=>Ln,glassMosaic:()=>zn,kaleidoscope:()=>Fn,mirror:()=>In,pixelate:()=>kn,rgbSplit:()=>An,rippleGlass:()=>Rn,triggerWave:()=>Nn,twirl:()=>jn,wave:()=>Mn});function j(e,t){if(!e.startsWith(`#`))return t;let n=e.slice(1);if(n.length===3||n.length===4){let e=n.split(``).map(e=>parseInt(e+e,16)/255);return e.slice(0,3).every(e=>Number.isFinite(e))?[e[0]??t[0],e[1]??t[1],e[2]??t[2],e[3]??1]:t}if(n.length===6||n.length===8){let e=[parseInt(n.slice(0,2),16)/255,parseInt(n.slice(2,4),16)/255,parseInt(n.slice(4,6),16)/255,n.length===8?parseInt(n.slice(6,8),16)/255:1];if(e.every(e=>Number.isFinite(e)))return e}return t}const kn={id:`gpu-pixelate`,name:`Pixelate`,category:`distort`,entryPoint:`pixelateFragment`,uniformSize:16,shader:`
struct PixelateParams { pixelSize: f32, width: f32, height: f32, _p: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: PixelateParams;
@fragment
fn pixelateFragment(input: VertexOutput) -> @location(0) vec4f {
  let pixelX = params.pixelSize / params.width;
  let pixelY = params.pixelSize / params.height;
  let uv = vec2f(
    floor(input.uv.x / pixelX) * pixelX + pixelX * 0.5,
    floor(input.uv.y / pixelY) * pixelY + pixelY * 0.5
  );
  return textureSample(inputTex, texSampler, uv);
}`,params:{size:{type:`number`,label:`Pixel Size`,default:8,min:1,max:64,step:1,animatable:!0}},packUniforms:(e,t,n)=>new Float32Array([e.size??8,t,n,0])},An={id:`gpu-rgb-split`,name:`RGB Split`,category:`distort`,entryPoint:`rgbSplitFragment`,uniformSize:16,shader:`
struct RGBSplitParams { amount: f32, angle: f32, _p1: f32, _p2: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: RGBSplitParams;
@fragment
fn rgbSplitFragment(input: VertexOutput) -> @location(0) vec4f {
  let offset = vec2f(cos(params.angle), sin(params.angle)) * params.amount;
  let r = textureSample(inputTex, texSampler, input.uv + offset).r;
  let g = textureSample(inputTex, texSampler, input.uv).g;
  let b = textureSample(inputTex, texSampler, input.uv - offset).b;
  let a = textureSample(inputTex, texSampler, input.uv).a;
  return vec4f(r, g, b, a);
}`,params:{amount:{type:`number`,label:`Amount`,default:.01,min:0,max:.1,step:.001,animatable:!0},angle:{type:`number`,label:`Angle`,default:0,min:0,max:6.28318,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??.01,e.angle??0,0,0])},jn={id:`gpu-twirl`,name:`Twirl`,category:`distort`,entryPoint:`twirlFragment`,uniformSize:16,shader:`
struct TwirlParams { amount: f32, radius: f32, centerX: f32, centerY: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: TwirlParams;
@fragment
fn twirlFragment(input: VertexOutput) -> @location(0) vec4f {
  let center = vec2f(params.centerX, params.centerY);
  let delta = input.uv - center;
  let dist = length(delta);
  let safeRadius = max(params.radius, 0.0001);
  let factor = 1.0 - min(dist / safeRadius, 1.0);
  let angle = params.amount * factor * factor;
  let s = sin(angle);
  let c = cos(angle);
  let rotated = vec2f(delta.x * c - delta.y * s, delta.x * s + delta.y * c);
  let twirledUV = center + rotated;
  let inRadius = dist < params.radius;
  let finalUV = select(input.uv, twirledUV, inRadius);
  return textureSample(inputTex, texSampler, finalUV);
}`,params:{amount:{type:`number`,label:`Amount`,default:1,min:-10,max:10,step:.1,animatable:!0},radius:{type:`number`,label:`Radius`,default:.5,min:.1,max:1,step:.01,animatable:!0},centerX:{type:`number`,label:`Center X`,default:.5,min:0,max:1,step:.01,animatable:!0},centerY:{type:`number`,label:`Center Y`,default:.5,min:0,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??1,e.radius??.5,e.centerX??.5,e.centerY??.5])},Mn={id:`gpu-wave`,name:`Wave`,category:`distort`,entryPoint:`waveFragment`,uniformSize:16,shader:`
struct WaveParams { amplitudeX: f32, amplitudeY: f32, frequencyX: f32, frequencyY: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: WaveParams;
@fragment
fn waveFragment(input: VertexOutput) -> @location(0) vec4f {
  var uv = input.uv;
  uv.y += sin(uv.x * params.frequencyX * TAU) * params.amplitudeX;
  uv.x += sin(uv.y * params.frequencyY * TAU) * params.amplitudeY;
  return textureSample(inputTex, texSampler, uv);
}`,params:{amplitudeX:{type:`number`,label:`Horizontal Amp`,default:.02,min:0,max:.1,step:.001,animatable:!0},amplitudeY:{type:`number`,label:`Vertical Amp`,default:.02,min:0,max:.1,step:.001,animatable:!0},frequencyX:{type:`number`,label:`Horizontal Freq`,default:5,min:1,max:20,step:.5,animatable:!0},frequencyY:{type:`number`,label:`Vertical Freq`,default:5,min:1,max:20,step:.5,animatable:!0}},packUniforms:e=>new Float32Array([e.amplitudeX??.02,e.amplitudeY??.02,e.frequencyX??5,e.frequencyY??5])},Nn={id:`gpu-trigger-wave`,name:`Trigger Wave`,category:`distort`,entryPoint:`triggerWaveFragment`,uniformSize:64,shader:`
struct TriggerWaveParams {
  settingsA: vec4f,
  settingsB: vec4f,
  settingsC: vec4f,
  settingsD: vec4f,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: TriggerWaveParams;

@fragment
fn triggerWaveFragment(input: VertexOutput) -> @location(0) vec4f {
  let strength = params.settingsA.x;
  let radius = max(params.settingsA.y, 0.001);
  let frequency = max(params.settingsA.z, 0.001);
  let decay = max(params.settingsA.w, 0.001);

  let center = vec2f(params.settingsB.x, params.settingsB.y);
  let phase = fract(params.settingsB.z + params.settingsB.w * params.settingsC.z);
  let chroma = params.settingsC.x;
  let scanlineMix = clamp(params.settingsC.y, 0.0, 1.0);
  let aspect = max(params.settingsC.w, 0.001);
  let glowColor = params.settingsD.rgb * params.settingsD.a;

  let aspectDelta = vec2f((input.uv.x - center.x) * aspect, input.uv.y - center.y);
  let dist = length(aspectDelta);
  let safeDist = max(dist, 0.0001);
  let direction = vec2f(aspectDelta.x / aspect, aspectDelta.y) / safeDist;

  let ringRadius = phase * radius;
  let band = exp(-abs(dist - ringRadius) / decay);
  let tail = 1.0 - smoothstep(0.2, 1.0, phase);
  let carrier = sin((dist - ringRadius) * frequency * TAU);
  let force = carrier * band * tail * strength;
  let warpedUv = input.uv + direction * force;

  var color = textureSample(inputTex, texSampler, warpedUv);
  if (chroma > 0.0) {
    let chromaOffset = direction * chroma * band * (0.25 + abs(strength) * 20.0);
    let red = textureSample(inputTex, texSampler, warpedUv + chromaOffset).r;
    let blue = textureSample(inputTex, texSampler, warpedUv - chromaOffset).b;
    color = vec4f(red, color.g, blue, color.a);
  }

  if (scanlineMix > 0.0) {
    let line = 0.78 + 0.22 * sin(input.position.y * 2.4 + phase * TAU * 8.0);
    color = vec4f(mix(color.rgb, color.rgb * line, scanlineMix), color.a);
  }

  let glow = band * tail * clamp(abs(strength) * 12.0, 0.0, 1.0);
  color = vec4f(color.rgb + glowColor * glow, color.a);
  return vec4f(clamp(color.rgb, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{strength:{type:`number`,label:`Strength`,default:.035,min:-.15,max:.15,step:.001,animatable:!0},radius:{type:`number`,label:`Radius`,default:.85,min:.1,max:1.5,step:.01,animatable:!0},frequency:{type:`number`,label:`Frequency`,default:18,min:2,max:64,step:1,animatable:!0},decay:{type:`number`,label:`Decay`,default:.08,min:.01,max:.3,step:.01,animatable:!0},phase:{type:`number`,label:`Phase`,default:0,min:0,max:1,step:.01,animatable:!0},speed:{type:`number`,label:`Speed`,default:1,min:0,max:4,step:.1,animatable:!1},centerX:{type:`number`,label:`Center X`,default:.5,min:0,max:1,step:.01,animatable:!0},centerY:{type:`number`,label:`Center Y`,default:.5,min:0,max:1,step:.01,animatable:!0},chroma:{type:`number`,label:`Chroma`,default:.006,min:0,max:.05,step:.001,animatable:!0},scanlineMix:{type:`number`,label:`Scanlines`,default:.18,min:0,max:1,step:.01,animatable:!0},glowColor:{type:`color`,label:`Glow Color`,default:`#2e6b8c`,animatable:!0}},packUniforms:(e,t,n,r=0)=>{let i=r,a=j(e.glowColor??`#2e6b8c`,[.18,.42,.55,1]);return new Float32Array([e.strength??.035,e.radius??.85,e.frequency??18,e.decay??.08,e.centerX??.5,e.centerY??.5,e.phase??0,e.speed??1,e.chroma??.006,e.scanlineMix??.18,i,t/Math.max(n,1),a[0],a[1],a[2],a[3]])}},Pn={id:`gpu-bulge`,name:`Bulge/Pinch`,category:`distort`,entryPoint:`bulgeFragment`,uniformSize:16,shader:`
struct BulgeParams { amount: f32, radius: f32, centerX: f32, centerY: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: BulgeParams;
@fragment
fn bulgeFragment(input: VertexOutput) -> @location(0) vec4f {
  let center = vec2f(params.centerX, params.centerY);
  let delta = input.uv - center;
  let dist = length(delta);
  let safeDist = max(dist, 0.0001);
  let normalizedDist = safeDist / params.radius;
  let factor = pow(normalizedDist, params.amount);
  let newDist = factor * params.radius;
  let direction = delta / safeDist;
  let bulgedUV = center + direction * newDist;
  let inRadius = dist < params.radius && dist > 0.0;
  let finalUV = select(input.uv, bulgedUV, inRadius);
  return textureSample(inputTex, texSampler, finalUV);
}`,params:{amount:{type:`number`,label:`Amount`,default:.5,min:.1,max:3,step:.1,animatable:!0},radius:{type:`number`,label:`Radius`,default:.5,min:.1,max:1,step:.01,animatable:!0},centerX:{type:`number`,label:`Center X`,default:.5,min:0,max:1,step:.01,animatable:!0},centerY:{type:`number`,label:`Center Y`,default:.5,min:0,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??.5,e.radius??.5,e.centerX??.5,e.centerY??.5])},Fn={id:`gpu-kaleidoscope`,name:`Kaleidoscope`,category:`distort`,entryPoint:`kaleidoscopeFragment`,uniformSize:16,shader:`
struct KaleidoscopeParams { segments: f32, rotation: f32, _p1: f32, _p2: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: KaleidoscopeParams;
@fragment
fn kaleidoscopeFragment(input: VertexOutput) -> @location(0) vec4f {
  var uv = input.uv - 0.5;
  let angle = atan2(uv.y, uv.x) + params.rotation;
  let radius = length(uv);
  let segmentAngle = TAU / params.segments;
  var a = fract(angle / segmentAngle) * segmentAngle;
  if (a > segmentAngle * 0.5) { a = segmentAngle - a; }
  uv = vec2f(cos(a), sin(a)) * radius + 0.5;
  return textureSample(inputTex, texSampler, uv);
}`,params:{segments:{type:`number`,label:`Segments`,default:6,min:2,max:16,step:1,animatable:!0},rotation:{type:`number`,label:`Rotation`,default:0,min:0,max:6.28318,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.segments??6,e.rotation??0,0,0])},In={id:`gpu-mirror`,name:`Mirror`,category:`distort`,entryPoint:`mirrorFragment`,uniformSize:16,shader:`
struct MirrorParams { horizontal: f32, vertical: f32, _p1: f32, _p2: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: MirrorParams;
@fragment
fn mirrorFragment(input: VertexOutput) -> @location(0) vec4f {
  var uv = input.uv;
  if (params.horizontal > 0.5 && uv.x > 0.5) { uv.x = 1.0 - uv.x; }
  if (params.vertical > 0.5 && uv.y > 0.5) { uv.y = 1.0 - uv.y; }
  return textureSample(inputTex, texSampler, uv);
}`,params:{horizontal:{type:`boolean`,label:`Horizontal`,default:!0},vertical:{type:`boolean`,label:`Vertical`,default:!1}},packUniforms:e=>new Float32Array([e.horizontal===!1?0:1,+(e.vertical===!0),0,0])},Ln={id:`gpu-fluted-glass`,name:`Fluted Glass`,category:`distort`,entryPoint:`flutedGlassFragment`,uniformSize:128,shader:`
struct FlutedGlassParams {
  colorBack: vec4f,
  colorShadow: vec4f,
  colorHighlight: vec4f,
  settingsA: vec4f,
  settingsB: vec4f,
  settingsC: vec4f,
  settingsD: vec4f,
  margins: vec4f,
};

@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: FlutedGlassParams;

fn rotate2d(p: vec2f, angle: f32) -> vec2f {
  let c = cos(angle);
  let s = sin(angle);
  return vec2f(p.x * c - p.y * s, p.x * s + p.y * c);
}

fn rotateAspect(p: vec2f, angle: f32, aspect: f32) -> vec2f {
  var q = p;
  q.x *= aspect;
  q = rotate2d(q, angle);
  q.x /= aspect;
  return q;
}

fn smoothFract(x: f32) -> f32 {
  let f = fract(x);
  let w = fwidth(x);
  let edge = abs(f - 0.5) - 0.5;
  let band = smoothstep(-w, w, edge);
  return mix(f, 1.0 - f, band);
}

fn getUvFrame(uv: vec2f, softness: f32) -> f32 {
  let aax = 2.0 * fwidth(uv.x);
  let aay = 2.0 * fwidth(uv.y);
  let left = smoothstep(0.0, aax + softness, uv.x);
  let right = 1.0 - smoothstep(1.0 - softness - aax, 1.0, uv.x);
  let bottom = smoothstep(0.0, aay + softness, uv.y);
  let top = 1.0 - smoothstep(1.0 - softness - aay, 1.0, uv.y);
  return left * right * bottom * top;
}

fn samplePremultiplied(uv: vec2f) -> vec4f {
  let c = textureSampleLevel(inputTex, texSampler, uv, 0.0);
  return vec4f(c.rgb * c.a, c.a);
}

fn getBlur(uv: vec2f, texelSize: vec2f, dir: vec2f, sigma: f32) -> vec4f {
  if (sigma <= 0.5) {
    return textureSampleLevel(inputTex, texSampler, uv, 0.0);
  }

  let maxRadius = 50;
  let radius = i32(min(f32(maxRadius), ceil(3.0 * sigma)));
  let twoSigma2 = 2.0 * sigma * sigma;
  let gaussianNorm = 1.0 / sqrt(TAU * sigma * sigma);

  var sum = samplePremultiplied(uv) * gaussianNorm;
  var weightSum = gaussianNorm;

  for (var i = 1; i <= maxRadius; i = i + 1) {
    if (i > radius) {
      break;
    }

    let x = f32(i);
    let w = exp(-(x * x) / twoSigma2) * gaussianNorm;
    let offset = dir * texelSize * x;
    let s1 = samplePremultiplied(uv + offset);
    let s2 = samplePremultiplied(uv - offset);
    sum += (s1 + s2) * w;
    weightSum += 2.0 * w;
  }

  let result = sum / weightSum;
  if (result.a > 0.0) {
    return vec4f(result.rgb / result.a, result.a);
  }
  return result;
}

fn flutedOverlayNoise(p: vec2f) -> f32 {
  let coarse = noise2d(p * 0.83 + vec2f(4.1, -7.3));
  let medium = noise2d(vec2f(
    p.x * 1.27 - p.y * 0.58,
    p.x * 0.71 + p.y * 1.19
  ) + vec2f(-10.2, 5.4));
  let fine = noise2d(vec2f(
    p.x * -0.92 + p.y * 1.11,
    p.x * -1.06 - p.y * 0.82
  ) + vec2f(7.8, 9.6));
  return coarse * 0.45 + medium * 0.35 + fine * 0.2;
}

@fragment
fn flutedGlassFragment(input: VertexOutput) -> @location(0) vec4f {
  let width = max(params.settingsD.y, 1.0);
  let height = max(params.settingsD.z, 1.0);
  let aspect = max(params.settingsD.w, 0.0001);

  let size = clamp(params.settingsA.x, 0.0, 1.0);
  let shadowsAmount = clamp(params.settingsA.y, 0.0, 1.0);
  let angle = params.settingsA.z * PI / 180.0;
  let stretchAmount = clamp(params.settingsA.w, 0.0, 1.0);

  let shape = i32(params.settingsB.x);
  let distortionAmount = clamp(params.settingsB.y, 0.0, 1.0);
  let highlightsAmount = clamp(params.settingsB.z, 0.0, 1.0);
  let distortionShape = i32(params.settingsB.w);

  let shiftAmount = params.settingsC.x;
  let blurAmount = clamp(params.settingsC.y, 0.0, 1.0);
  let edgesAmount = clamp(params.settingsC.z, 0.0, 1.0);
  let grainMixer = clamp(params.settingsC.w, 0.0, 1.0);
  let grainOverlay = clamp(params.settingsD.x, 0.0, 1.0);

  let marginLeft = params.margins.x;
  let marginTop = params.margins.y;
  let marginRight = params.margins.z;
  let marginBottom = params.margins.w;

  let patternRotation = -angle;
  let patternSize = mix(200.0, 5.0, size);

  var uv = input.uv;
  let uvMask = input.position.xy / vec2f(width, height);
  let sw = vec2f(0.005);
  let mask =
    smoothstep(marginLeft, marginLeft + sw.x, uvMask.x + sw.x) *
    smoothstep(marginRight, marginRight + sw.x, 1.0 - uvMask.x + sw.x) *
    smoothstep(marginTop, marginTop + sw.y, uvMask.y + sw.y) *
    smoothstep(marginBottom, marginBottom + sw.y, 1.0 - uvMask.y + sw.y);
  let maskOuter =
    smoothstep(marginLeft - sw.x, marginLeft, uvMask.x + sw.x) *
    smoothstep(marginRight - sw.x, marginRight, 1.0 - uvMask.x + sw.x) *
    smoothstep(marginTop - sw.y, marginTop, uvMask.y + sw.y) *
    smoothstep(marginBottom - sw.y, marginBottom, 1.0 - uvMask.y + sw.y);
  let maskStroke = maskOuter - mask;
  let maskInner =
    smoothstep(marginLeft - 2.0 * sw.x, marginLeft, uvMask.x) *
    smoothstep(marginRight - 2.0 * sw.x, marginRight, 1.0 - uvMask.x) *
    smoothstep(marginTop - 2.0 * sw.y, marginTop, uvMask.y) *
    smoothstep(marginBottom - 2.0 * sw.y, marginBottom, 1.0 - uvMask.y);
  let maskStrokeInner = maskInner - mask;

  uv -= 0.5;
  uv *= patternSize;
  uv = rotateAspect(uv, patternRotation, aspect);

  var curve = 0.0;
  let patternY = uv.y / aspect;
  if (shape == 5) {
    curve = 0.5 + 0.5 * sin(0.5 * PI * uv.x) * cos(0.5 * PI * patternY);
  } else if (shape == 4) {
    curve = 10.0 * abs(fract(0.1 * patternY) - 0.5);
  } else if (shape == 3) {
    curve = 4.0 * sin(0.23 * patternY);
  } else if (shape == 2) {
    curve = 0.5 + 0.5 * sin(0.5 * uv.x) * sin(1.7 * uv.x);
  }

  let uvToFract = uv + curve;
  var fractOrigUV = fract(uv);
  var floorOrigUV = floor(uv);
  var x = smoothFract(uvToFract.x);
  let xNonSmooth = fract(uvToFract.x) + 0.0001;

  var highlightsWidth = 2.0 * max(0.001, fwidth(uvToFract.x));
  highlightsWidth += 2.0 * maskStrokeInner;
  var highlights = smoothstep(0.0, highlightsWidth, xNonSmooth);
  highlights *= smoothstep(1.0, 1.0 - highlightsWidth, xNonSmooth);
  highlights = 1.0 - highlights;
  highlights *= highlightsAmount;
  highlights = clamp(highlights, 0.0, 1.0);
  highlights *= mask;

  var shadows = pow(x, 1.3);
  var distortion = 0.0;
  var fadeX = 1.0;
  var frameFade = 0.0;

  var aa = fwidth(xNonSmooth);
  aa = max(aa, fwidth(uv.x));
  aa = max(aa, fwidth(uvToFract.x));
  aa = max(aa, 0.0001);

  if (distortionShape == 1) {
    distortion = -pow(1.5 * x, 3.0);
    distortion += 0.5 - shiftAmount;
    frameFade = pow(1.5 * x, 3.0);
    aa = max(0.2, aa);
    aa += mix(0.2, 0.0, size);
    fadeX = smoothstep(0.0, aa, xNonSmooth) * smoothstep(1.0, 1.0 - aa, xNonSmooth);
    distortion = mix(0.5, distortion, fadeX);
  } else if (distortionShape == 2) {
    distortion = 2.0 * pow(x, 2.0);
    distortion -= 0.5 + shiftAmount;
    frameFade = pow(abs(x - 0.5), 4.0);
    aa = max(0.2, aa);
    aa += mix(0.2, 0.0, size);
    fadeX = smoothstep(0.0, aa, xNonSmooth) * smoothstep(1.0, 1.0 - aa, xNonSmooth);
    distortion = mix(0.5, distortion, fadeX);
    frameFade = mix(1.0, frameFade, 0.5 * fadeX);
  } else if (distortionShape == 3) {
    distortion = pow(2.0 * (xNonSmooth - 0.5), 6.0);
    distortion -= 0.25;
    distortion -= shiftAmount;
    frameFade = 1.0 - 2.0 * pow(abs(x - 0.4), 2.0);
    aa = 0.15;
    aa += mix(0.1, 0.0, size);
    fadeX = smoothstep(0.0, aa, xNonSmooth) * smoothstep(1.0, 1.0 - aa, xNonSmooth);
    frameFade = mix(1.0, frameFade, fadeX);
  } else if (distortionShape == 4) {
    x = xNonSmooth;
    distortion = sin((x + 0.25) * TAU);
    shadows = 0.5 + 0.5 * asin(distortion) / (0.5 * PI);
    distortion *= 0.5;
    distortion -= shiftAmount;
    frameFade = 0.5 + 0.5 * sin(x * TAU);
  } else if (distortionShape == 5) {
    distortion -= pow(abs(x), 0.2) * x;
    distortion += 0.33;
    distortion -= 3.0 * shiftAmount;
    distortion *= 0.33;
    frameFade = 0.3 * smoothstep(0.0, 1.0, x);
    shadows = pow(x, 2.5);
    aa = max(0.1, aa);
    aa += mix(0.1, 0.0, size);
    fadeX = smoothstep(0.0, aa, xNonSmooth) * smoothstep(1.0, 1.0 - aa, xNonSmooth);
    distortion *= fadeX;
  }

  // Grain UV (and its derivatives) are only needed when grain or grain overlay
  // are active. grainMixer/grainOverlay are uniform, so these branches are
  // coherent across the draw — no divergence — and the dpdx/dpdy derivatives
  // stay in uniform control flow. Skips ~36 sin-based hash() calls per pixel
  // when grain is off (the common case), which dominates this shader's ALU.
  let grainActive = grainMixer > 0.0 || grainOverlay > 0.0;
  var grainUV = input.uv;
  if (grainActive) {
    let dudx = dpdx(input.uv);
    let dudy = dpdy(input.uv);
    var gUV = input.uv - 0.5;
    let derivativeScale = 0.8 / max(vec2f(length(dudx), length(dudy)), vec2f(0.0001));
    gUV *= derivativeScale;
    gUV += 0.5;
    grainUV = gUV;
  }
  if (grainMixer > 0.0) {
    var grain = flutedOverlayNoise(grainUV);
    grain = smoothstep(0.4, 0.7, grain);
    grain *= grainMixer;
    distortion = mix(distortion, 0.0, grain);
  }

  shadows = min(shadows, 1.0);
  shadows += maskStrokeInner;
  shadows *= mask;
  shadows = min(shadows, 1.0);
  shadows *= pow(shadowsAmount, 2.0);
  shadows = clamp(shadows, 0.0, 1.0);

  distortion *= 3.0 * distortionAmount;
  frameFade *= distortionAmount;

  fractOrigUV = vec2f(fractOrigUV.x + distortion, fractOrigUV.y);
  floorOrigUV = rotateAspect(floorOrigUV, -patternRotation, aspect);
  fractOrigUV = rotateAspect(fractOrigUV, -patternRotation, aspect);

  uv = (floorOrigUV + fractOrigUV) / patternSize;
  uv += vec2f(pow(maskStroke, 4.0));
  uv += 0.5;

  uv = mix(input.uv, uv, smoothstep(0.0, 0.7, mask));
  var blur = mix(0.0, 50.0, blurAmount);
  blur = mix(0.0, blur, smoothstep(0.5, 1.0, mask));

  var edgeDistortion = mix(0.0, 0.04, edgesAmount);
  edgeDistortion += 0.06 * frameFade * edgesAmount;
  edgeDistortion *= mask;
  let frame = getUvFrame(uv, edgeDistortion);

  // stretchAmount is uniform — skip the stretch warp (and its getUvFrame /
  // fwidth work) entirely when stretch is off.
  if (stretchAmount > 0.0) {
    var stretch = 1.0 - smoothstep(0.0, 0.5, xNonSmooth) * smoothstep(1.0, 0.5, xNonSmooth);
    stretch = pow(stretch, 2.0);
    stretch *= mask;
    stretch *= getUvFrame(uv, 0.1 + 0.05 * mask * frameFade);
    uv = vec2f(uv.x, mix(uv.y, 0.5, stretchAmount * stretch));
  }

  let imageSample = getBlur(uv, 1.0 / vec2f(width, height), vec2f(0.0, 1.0), blur);
  let image = vec4f(imageSample.rgb * imageSample.a, imageSample.a);
  let backColor = vec4f(params.colorBack.rgb * params.colorBack.a, params.colorBack.a);
  let highlightColor = vec4f(params.colorHighlight.rgb * params.colorHighlight.a, params.colorHighlight.a);
  let shadowColor = params.colorShadow;

  var color = highlightColor.rgb * highlights;
  var opacity = highlightColor.a * highlights;

  shadows = mix(shadows * shadowColor.a, 0.0, highlights);
  color = mix(color, shadowColor.rgb * shadowColor.a, 0.5 * shadows);
  color += 0.5 * pow(shadows, 0.5) * shadowColor.rgb;
  opacity += shadows;
  color = clamp(color, vec3f(0.0), vec3f(1.0));
  opacity = clamp(opacity, 0.0, 1.0);

  color += image.rgb * (1.0 - opacity) * frame;
  opacity += image.a * (1.0 - opacity) * frame;
  color += backColor.rgb * (1.0 - opacity);
  opacity += backColor.a * (1.0 - opacity);

  // grainOverlay is uniform — the two-octave overlay noise (24 sin-based
  // hash() calls) only runs when the overlay is actually dialed in.
  if (grainOverlay > 0.0) {
    var grainOverlayNoise = flutedOverlayNoise(rotate2d(grainUV, 1.0) + vec2f(3.0));
    grainOverlayNoise = mix(grainOverlayNoise, flutedOverlayNoise(rotate2d(grainUV, 2.0) + vec2f(-1.0)), 0.5);
    grainOverlayNoise = pow(grainOverlayNoise, 1.3);

    let grainOverlayV = grainOverlayNoise * 2.0 - 1.0;
    let grainOverlayColor = vec3f(select(0.0, 1.0, grainOverlayV >= 0.0));
    var grainOverlayStrength = grainOverlay * abs(grainOverlayV);
    grainOverlayStrength = pow(grainOverlayStrength, 0.8);
    grainOverlayStrength *= mask;
    color = mix(color, grainOverlayColor, 0.35 * grainOverlayStrength);
    opacity += 0.5 * grainOverlayStrength;
  }
  opacity = clamp(opacity, 0.0, 1.0);

  return vec4f(color, opacity);
}`,params:{colorBack:{type:`color`,label:`Back Color`,default:`#00000000`,animatable:!0},colorShadow:{type:`color`,label:`Shadow Color`,default:`#000000`,animatable:!0},colorHighlight:{type:`color`,label:`Highlight Color`,default:`#ffffff`,animatable:!0},shadows:{type:`number`,label:`Shadows`,default:.25,min:0,max:1,step:.01,animatable:!0},highlights:{type:`number`,label:`Highlights`,default:.1,min:0,max:1,step:.01,animatable:!0},size:{type:`number`,label:`Size`,default:.5,min:0,max:1,step:.01,animatable:!0},shape:{type:`select`,label:`Shape`,default:`lines`,options:[{value:`lines`,label:`Lines`},{value:`linesIrregular`,label:`Irregular Lines`},{value:`wave`,label:`Wave`},{value:`zigzag`,label:`Zigzag`},{value:`pattern`,label:`Pattern`}]},angle:{type:`number`,label:`Angle`,default:0,min:0,max:180,step:1,animatable:!0},distortionShape:{type:`select`,label:`Distortion Shape`,default:`prism`,options:[{value:`prism`,label:`Prism`},{value:`lens`,label:`Lens`},{value:`contour`,label:`Contour`},{value:`cascade`,label:`Cascade`},{value:`flat`,label:`Flat`}]},distortion:{type:`number`,label:`Distortion`,default:.5,min:0,max:1,step:.01,animatable:!0},shift:{type:`number`,label:`Shift`,default:0,min:-1,max:1,step:.01,animatable:!0},stretch:{type:`number`,label:`Stretch`,default:0,min:0,max:1,step:.01,animatable:!0},blur:{type:`number`,label:`Blur`,default:0,min:0,max:1,step:.01,animatable:!0},edges:{type:`number`,label:`Edges`,default:.25,min:0,max:1,step:.01,animatable:!0},margin:{type:`number`,label:`Margin`,default:0,min:0,max:1,step:.01,animatable:!0},marginLeft:{type:`number`,label:`Left Margin`,default:0,min:0,max:1,step:.01,animatable:!0},marginRight:{type:`number`,label:`Right Margin`,default:0,min:0,max:1,step:.01,animatable:!0},marginTop:{type:`number`,label:`Top Margin`,default:0,min:0,max:1,step:.01,animatable:!0},marginBottom:{type:`number`,label:`Bottom Margin`,default:0,min:0,max:1,step:.01,animatable:!0},grainMixer:{type:`number`,label:`Grain Mixer`,default:0,min:0,max:1,step:.01,animatable:!0},grainOverlay:{type:`number`,label:`Grain Overlay`,default:0,min:0,max:1,step:.01,animatable:!0}},packUniforms:(e,t,n)=>{let r={lines:1,linesIrregular:2,wave:3,zigzag:4,pattern:5},i={prism:1,lens:2,contour:3,cascade:4,flat:5},a=e.margin??0,o=e.marginLeft??a,s=e.marginRight??a,c=e.marginTop??a,l=e.marginBottom??a,u=j(e.colorBack??`#00000000`,[0,0,0,0]),d=j(e.colorShadow??`#000000`,[0,0,0,1]),f=j(e.colorHighlight??`#ffffff`,[1,1,1,1]);return new Float32Array([u[0],u[1],u[2],u[3],d[0],d[1],d[2],d[3],f[0],f[1],f[2],f[3],e.size??.5,e.shadows??.25,e.angle??0,e.stretch??0,r[e.shape]??1,e.distortion??.5,e.highlights??.1,i[e.distortionShape]??1,e.shift??0,e.blur??0,e.edges??.25,e.grainMixer??0,e.grainOverlay??0,t,n,t/Math.max(n,1),o,c,s,l])}},Rn={id:`gpu-ripple-glass`,name:`Ripple Glass`,category:`distort`,entryPoint:`rippleGlassFragment`,uniformSize:80,shader:`
struct RippleGlassParams {
  colorShadow: vec4f,
  colorHighlight: vec4f,
  settingsA: vec4f,
  settingsB: vec4f,
  settingsC: vec4f,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: RippleGlassParams;

@fragment
fn rippleGlassFragment(input: VertexOutput) -> @location(0) vec4f {
  let amount = params.settingsA.x;
  let rings = max(params.settingsA.y, 1.0);
  let shadowsAmount = clamp(params.settingsA.z, 0.0, 1.0);
  let highlightsAmount = clamp(params.settingsA.w, 0.0, 1.0);

  let origin = vec2f(params.settingsB.x, params.settingsB.y);
  let phase = params.settingsB.z;
  let falloff = max(params.settingsB.w, 0.001);

  let aberration = params.settingsC.x;
  let aspect = max(params.settingsC.w, 0.0001);

  // Aspect-corrected radial vector from the ripple origin.
  var p = input.uv - origin;
  p.x *= aspect;
  let dist = length(p);
  let dir = p / max(dist, 1e-4);
  // Radial offset expressed back in uv space (undo the aspect scaling on x).
  let radialUv = vec2f(dir.x / aspect, dir.y);

  let ringWidth = 1.0 / rings;
  let ringCoord = dist / ringWidth - phase;   // integer part = ring index
  let x = fract(ringCoord);                     // 0..1 within the ring
  let centered = x - 0.5;

  // Cylindrical lens bend: soft at the ring centre, steep toward the seams,
  // pulling samples back toward each ring centre (magnifying the band).
  let bend = -sign(centered) * pow(abs(centered) * 2.0, 1.5);

  // Reach envelope — fades the ripple away from the origin.
  let envelope = exp(-dist / falloff);

  let push = bend * amount * ringWidth * 1.5 * envelope;
  let offsetUv = radialUv * push;

  var color: vec4f;
  if (aberration > 0.0) {
    let ca = radialUv * aberration * ringWidth * envelope;
    let r = textureSample(inputTex, texSampler, input.uv + offsetUv + ca).r;
    let g = textureSample(inputTex, texSampler, input.uv + offsetUv).g;
    let b = textureSample(inputTex, texSampler, input.uv + offsetUv - ca).b;
    let a = textureSample(inputTex, texSampler, input.uv + offsetUv).a;
    color = vec4f(r, g, b, a);
  } else {
    color = textureSample(inputTex, texSampler, input.uv + offsetUv);
  }

  // Thin bright seam between rings + groove shadow that deepens toward it.
  let aa = 2.0 * max(0.001, fwidth(ringCoord));
  var highlights = 1.0 - (smoothstep(0.0, aa, x) * smoothstep(1.0, 1.0 - aa, x));
  highlights = clamp(highlights * highlightsAmount * envelope, 0.0, 1.0);

  var shadows = pow(abs(centered) * 2.0, 1.3);
  shadows = clamp(shadows * shadowsAmount * envelope, 0.0, 1.0);

  let shadowColor = params.colorShadow;
  let highlightColor = params.colorHighlight;

  var rgb = color.rgb;
  rgb = mix(rgb, shadowColor.rgb, 0.5 * shadows * shadowColor.a);
  rgb += highlightColor.rgb * highlights * highlightColor.a;
  rgb = clamp(rgb, vec3f(0.0), vec3f(1.0));

  return vec4f(rgb, color.a);
}`,params:{colorShadow:{type:`color`,label:`Shadow Color`,default:`#000000`,animatable:!0},colorHighlight:{type:`color`,label:`Highlight Color`,default:`#ffffff`,animatable:!0},amount:{type:`number`,label:`Amount`,default:.5,min:0,max:1,step:.01,animatable:!0},rings:{type:`number`,label:`Rings`,default:14,min:1,max:64,step:1,animatable:!0},shadows:{type:`number`,label:`Shadows`,default:.25,min:0,max:1,step:.01,animatable:!0},highlights:{type:`number`,label:`Highlights`,default:.1,min:0,max:1,step:.01,animatable:!0},originX:{type:`number`,label:`Origin X`,default:.5,min:0,max:1,step:.01,animatable:!0},originY:{type:`number`,label:`Origin Y`,default:.5,min:0,max:1,step:.01,animatable:!0},phase:{type:`number`,label:`Phase`,default:0,min:-1,max:1,step:.01,animatable:!0},falloff:{type:`number`,label:`Falloff`,default:.35,min:.05,max:2,step:.01,animatable:!0},aberration:{type:`number`,label:`Aberration`,default:0,min:0,max:1,step:.01,animatable:!0}},packUniforms:(e,t,n)=>{let r=j(e.colorShadow??`#000000`,[0,0,0,1]),i=j(e.colorHighlight??`#ffffff`,[1,1,1,1]);return new Float32Array([r[0],r[1],r[2],r[3],i[0],i[1],i[2],i[3],e.amount??.5,e.rings??14,e.shadows??.25,e.highlights??.1,e.originX??.5,e.originY??.5,e.phase??0,e.falloff??.35,e.aberration??0,t,n,t/Math.max(n,1)])}},zn={id:`gpu-glass-mosaic`,name:`Glass Mosaic`,category:`distort`,entryPoint:`glassMosaicFragment`,uniformSize:64,shader:`
struct GlassMosaicParams {
  colorShadow: vec4f,
  colorHighlight: vec4f,
  settingsA: vec4f,
  settingsB: vec4f,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: GlassMosaicParams;

@fragment
fn glassMosaicFragment(input: VertexOutput) -> @location(0) vec4f {
  let amount = params.settingsA.x;
  let cells = max(params.settingsA.y, 1.0);
  let shadowsAmount = clamp(params.settingsA.z, 0.0, 1.0);
  let highlightsAmount = clamp(params.settingsA.w, 0.0, 1.0);
  let aberration = params.settingsB.x;
  let aspect = max(params.settingsB.w, 0.0001);

  // Square-ish cells: cellsX counts columns across the width; rows scale by
  // aspect so each tile stays roughly square regardless of frame proportions.
  let cellUvSize = vec2f(1.0 / cells, aspect / cells);
  let grid = input.uv / cellUvSize;
  let local = fract(grid) - 0.5;                 // -0.5..0.5 within the cell
  let localUv = local * cellUvSize;              // same offset, in uv space

  // Spherical lens: magnify toward each cell centre, fading out near the rim.
  let dd = dot(local * 2.0, local * 2.0);        // 0 centre .. up to 2 at corners
  let lens = amount * pow(clamp(1.0 - dd, 0.0, 1.0), 0.5);
  let sampleUv = input.uv - localUv * lens;

  var color: vec4f;
  if (aberration > 0.0) {
    let ca = localUv * aberration;
    let r = textureSample(inputTex, texSampler, sampleUv - ca).r;
    let g = textureSample(inputTex, texSampler, sampleUv).g;
    let b = textureSample(inputTex, texSampler, sampleUv + ca).b;
    let a = textureSample(inputTex, texSampler, sampleUv).a;
    color = vec4f(r, g, b, a);
  } else {
    color = textureSample(inputTex, texSampler, sampleUv);
  }

  // Rounded-square edge factor: 0 at the cell centre, 1 at the rim.
  let edge = max(abs(local.x), abs(local.y)) * 2.0;
  let fw = fwidth(edge) + 0.001;

  // Bright bevel just inside each cell border.
  var highlights = smoothstep(1.0 - 6.0 * fw, 1.0 - 2.0 * fw, edge);
  highlights *= highlightsAmount;

  // Darker mortar at the seams + a gentle vignette toward the rim.
  let gap = smoothstep(1.0 - 2.0 * fw, 1.0, edge);
  var shadows = pow(edge, 3.0) * 0.5 + gap;
  shadows = clamp(shadows * shadowsAmount, 0.0, 1.0);

  // Diagonal bevel (light from top-left) gives each tile a glassy roundness.
  let bevel = (-local.x - local.y) * amount * 0.5;

  let shadowColor = params.colorShadow;
  let highlightColor = params.colorHighlight;

  var rgb = color.rgb * (1.0 + bevel);
  rgb = mix(rgb, shadowColor.rgb, 0.5 * shadows * shadowColor.a);
  rgb += highlightColor.rgb * highlights * highlightColor.a;
  rgb = clamp(rgb, vec3f(0.0), vec3f(1.0));

  return vec4f(rgb, color.a);
}`,params:{colorShadow:{type:`color`,label:`Shadow Color`,default:`#000000`,animatable:!0},colorHighlight:{type:`color`,label:`Highlight Color`,default:`#ffffff`,animatable:!0},amount:{type:`number`,label:`Amount`,default:.55,min:0,max:1,step:.01,animatable:!0},cells:{type:`number`,label:`Cells`,default:18,min:2,max:80,step:1,animatable:!0},shadows:{type:`number`,label:`Shadows`,default:.3,min:0,max:1,step:.01,animatable:!0},highlights:{type:`number`,label:`Highlights`,default:.12,min:0,max:1,step:.01,animatable:!0},aberration:{type:`number`,label:`Aberration`,default:0,min:0,max:1,step:.01,animatable:!0}},packUniforms:(e,t,n)=>{let r=j(e.colorShadow??`#000000`,[0,0,0,1]),i=j(e.colorHighlight??`#ffffff`,[1,1,1,1]);return new Float32Array([r[0],r[1],r[2],r[3],i[0],i[1],i[2],i[3],e.amount??.55,e.cells??18,e.shadows??.3,e.highlights??.12,e.aberration??0,t,n,t/Math.max(n,1)])}},Bn={id:`gpu-blocks`,name:`Blocks`,category:`distort`,entryPoint:`blocksFragment`,uniformSize:32,shader:`
struct BlocksParams {
  size: f32, depth: f32, studSize: f32, gap: f32,
  width: f32, height: f32, pad0: f32, pad1: f32
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: BlocksParams;
@fragment
fn blocksFragment(input: VertexOutput) -> @location(0) vec4f {
  let cellX = max(params.size, 1.0) / params.width;
  let cellY = max(params.size, 1.0) / params.height;
  let cellIndex = vec2f(floor(input.uv.x / cellX), floor(input.uv.y / cellY));
  let cellCenter = vec2f((cellIndex.x + 0.5) * cellX, (cellIndex.y + 0.5) * cellY);
  let color = textureSample(inputTex, texSampler, cellCenter);

  // local position within the cell, centered at 0 (range -0.5..0.5)
  let local = vec2f(fract(input.uv.x / cellX), fract(input.uv.y / cellY)) - vec2f(0.5);
  let edge = max(abs(local.x), abs(local.y));

  // bevel: light from top-left, shadow toward bottom-right
  let shade = (-local.x - local.y) * params.depth;

  // raised stud at the cell center with its own bevel
  let studR = clamp(params.studSize, 0.0, 1.0) * 0.4;
  let stud = smoothstep(studR, studR - 0.03, length(local));
  let studShade = stud * ((-local.x - local.y) * params.depth * 2.0 + params.depth * 0.18);

  var rgb = color.rgb * (1.0 + shade) + color.rgb * studShade;

  // darken the mortar gap between blocks
  let gapMask = step(edge, 0.5 - clamp(params.gap, 0.0, 0.4));
  rgb = rgb * mix(0.55, 1.0, gapMask);

  return vec4f(clamp(rgb, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{size:{type:`number`,label:`Block Size`,default:24,min:4,max:120,step:1,animatable:!0},depth:{type:`number`,label:`Depth`,default:.5,min:0,max:1.5,step:.01,animatable:!0},studSize:{type:`number`,label:`Stud Size`,default:.55,min:0,max:1,step:.01,animatable:!0},gap:{type:`number`,label:`Gap`,default:.06,min:0,max:.4,step:.01,animatable:!0}},packUniforms:(e,t,n)=>new Float32Array([e.size??24,e.depth??.5,e.studSize??.55,e.gap??.06,t,n,0,0])},Vn={id:`gpu-droste`,name:`Droste`,category:`distort`,entryPoint:`drosteFragment`,uniformSize:32,shader:`
struct DrosteParams {
  strength: f32, scale: f32, centerX: f32, centerY: f32,
  spin: f32, width: f32, height: f32, pad: f32
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: DrosteParams;
@fragment
fn drosteFragment(input: VertexOutput) -> @location(0) vec4f {
  let aspect = params.width / max(params.height, 1.0);
  let center = vec2f(params.centerX, params.centerY);
  let p = (input.uv - center) * vec2f(aspect, 1.0);

  let r = max(length(p), 1e-4);
  let a = atan2(p.y, p.x);
  var z = vec2f(log(r), a);

  let period = log(max(params.scale, 1.0001));
  // Escher twist; strength dials from plain recursive zoom (0) to full spiral
  let alpha = atan2(period, TAU) * clamp(params.strength, 0.0, 2.0);
  let co = max(cos(alpha), 1e-3);
  let si = sin(alpha);
  z = vec2f(z.x * co - z.y * si, z.x * si + z.y * co) / co;

  // tile the log-radius into a single repeating band
  z.x = z.x - period * floor(z.x / period);

  let er = exp(z.x);
  let na = z.y + params.spin;
  let uv = center + vec2f(cos(na), sin(na)) * er / vec2f(aspect, 1.0);
  return textureSample(inputTex, texSampler, fract(uv));
}`,params:{strength:{type:`number`,label:`Spiral`,default:1,min:0,max:2,step:.01,animatable:!0},scale:{type:`number`,label:`Scale`,default:2,min:1.1,max:6,step:.05,animatable:!0},centerX:{type:`number`,label:`Center X`,default:.5,min:0,max:1,step:.01,animatable:!0},centerY:{type:`number`,label:`Center Y`,default:.5,min:0,max:1,step:.01,animatable:!0},spin:{type:`number`,label:`Spin`,default:0,min:-6.28318,max:6.28318,step:.01,animatable:!0}},packUniforms:(e,t,n)=>new Float32Array([e.strength??1,e.scale??2,e.centerX??.5,e.centerY??.5,e.spin??0,t,n,0])};var Hn=/* @__PURE__ */ e({ascii:()=>mr,blockGlitch:()=>Zn,colorGlitch:()=>Xn,crt:()=>Qn,dither:()=>pr,edgeDetect:()=>Jn,glow:()=>qn,grain:()=>Wn,halftone:()=>nr,ink:()=>_r,pixelSort:()=>vr,pixelSortHq:()=>yr,posterize:()=>Kn,scanlines:()=>Yn,sharpen:()=>Gn,threshold:()=>hr,vhs:()=>gr,vignette:()=>Un});const Un={id:`gpu-vignette`,name:`Vignette`,category:`stylize`,entryPoint:`vignetteFragment`,uniformSize:16,shader:`
struct VignetteParams { amount: f32, size: f32, softness: f32, roundness: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: VignetteParams;
@fragment
fn vignetteFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let center = input.uv - 0.5;
  let aspect = vec2f(1.0, params.roundness);
  let dist = length(center * aspect) * 2.0;
  let vig = 1.0 - smoothstep(params.size, params.size + params.softness, dist);
  let vigColor = mix(vec3f(0.0), color.rgb, mix(1.0, vig, params.amount));
  return vec4f(vigColor, color.a);
}`,params:{amount:{type:`number`,label:`Amount`,default:.5,min:0,max:1,step:.01,animatable:!0},size:{type:`number`,label:`Size`,default:.5,min:0,max:1.5,step:.01,animatable:!0},softness:{type:`number`,label:`Softness`,default:.5,min:0,max:1,step:.01,animatable:!0},roundness:{type:`number`,label:`Roundness`,default:1,min:.5,max:2,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.amount??.5,e.size??.5,e.softness??.5,e.roundness??1])},Wn={id:`gpu-grain`,name:`Film Grain`,category:`stylize`,entryPoint:`grainFragment`,uniformSize:16,shader:`
struct GrainParams { amount: f32, size: f32, speed: f32, time: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: GrainParams;
fn grainNoise(uv: vec2f, t: f32) -> f32 {
  let seed = uv + vec2f(t * 0.1, t * 0.07);
  return fract(sin(dot(seed, vec2f(12.9898, 78.233))) * 43758.5453);
}
@fragment
fn grainFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let grainUV = input.uv * (100.0 / params.size);
  // Wrap the time seed: the sin() inside grainNoise loses precision once the
  // unbounded (time * speed) term grows large, freezing the grain over long
  // sessions. The 600s period is imperceptible but keeps the seed bounded.
  let gt = params.time * params.speed;
  let noise = grainNoise(grainUV, gt - floor(gt / 600.0) * 600.0) * 2.0 - 1.0;
  let luma = luminance(color.rgb);
  let grainIntensity = params.amount * (1.0 - luma * 0.5);
  let grainColor = color.rgb + vec3f(noise * grainIntensity);
  return vec4f(clamp(grainColor, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{amount:{type:`number`,label:`Amount`,default:.1,min:0,max:.5,step:.01,animatable:!0},size:{type:`number`,label:`Size`,default:1,min:.5,max:5,step:.1,animatable:!0},speed:{type:`number`,label:`Speed`,default:1,min:0,max:5,step:.1,animatable:!1}},packUniforms:(e,t,n,r=0)=>{let i=r;return new Float32Array([e.amount??.1,e.size??1,e.speed??1,i])}},Gn={id:`gpu-sharpen`,name:`Sharpen`,category:`stylize`,entryPoint:`sharpenFragment`,uniformSize:16,shader:`
struct SharpenParams { amount: f32, radius: f32, width: f32, height: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: SharpenParams;
@fragment
fn sharpenFragment(input: VertexOutput) -> @location(0) vec4f {
  let texelSize = vec2f(1.0 / params.width, 1.0 / params.height);
  let center = textureSample(inputTex, texSampler, input.uv);
  var blur = vec4f(0.0);
  var totalWeight = 0.0;
  let samples = 3;
  let sigma = params.radius * 0.5 + 0.5;
  for (var x = -samples; x <= samples; x++) {
    for (var y = -samples; y <= samples; y++) {
      let offset = vec2f(f32(x), f32(y)) * texelSize * params.radius;
      let distSq = f32(x * x + y * y);
      let weight = exp(-distSq / (2.0 * sigma * sigma));
      blur += textureSample(inputTex, texSampler, input.uv + offset) * weight;
      totalWeight += weight;
    }
  }
  blur /= totalWeight;
  let sharpened = center.rgb + (center.rgb - blur.rgb) * params.amount;
  return vec4f(clamp(sharpened, vec3f(0.0), vec3f(1.0)), center.a);
}`,params:{amount:{type:`number`,label:`Amount`,default:1,min:0,max:5,step:.1,animatable:!0},radius:{type:`number`,label:`Radius`,default:1,min:.5,max:5,step:.1,animatable:!0}},packUniforms:(e,t,n)=>new Float32Array([e.amount??1,e.radius??1,t,n])},Kn={id:`gpu-posterize`,name:`Posterize`,category:`stylize`,entryPoint:`posterizeFragment`,uniformSize:16,shader:`
struct PosterizeParams { levels: f32, _p1: f32, _p2: f32, _p3: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: PosterizeParams;
@fragment
fn posterizeFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let levels = max(params.levels, 2.0);
  let posterized = floor(color.rgb * levels) / (levels - 1.0);
  return vec4f(posterized, color.a);
}`,params:{levels:{type:`number`,label:`Levels`,default:6,min:2,max:32,step:1,animatable:!0}},packUniforms:e=>new Float32Array([e.levels??6,0,0,0])},qn={id:`gpu-glow`,name:`Glow`,category:`stylize`,entryPoint:`glowFragment`,uniformSize:32,shader:`
struct GlowParams {
  amount: f32, threshold: f32, radius: f32, softness: f32,
  width: f32, height: f32, rings: f32, samplesPerRing: f32,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: GlowParams;
@fragment
fn glowFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let texelSize = vec2f(1.0 / params.width, 1.0 / params.height);
  var glowVal = vec3f(0.0);
  var totalWeight = 0.0;
  let rings = i32(clamp(params.rings, 1.0, 32.0));
  let samplesPerRing = i32(clamp(params.samplesPerRing, 4.0, 64.0));
  for (var ring = 1; ring <= rings; ring++) {
    let ringRadius = f32(ring) * params.radius * texelSize.x * 10.0;
    let ringWeight = gaussian(f32(ring) / f32(rings), params.softness + 0.3);
    for (var i = 0; i < samplesPerRing; i++) {
      let angle = f32(i) * TAU / f32(samplesPerRing) + f32(ring) * 0.5;
      let offset = vec2f(cos(angle), sin(angle)) * ringRadius;
      let sampleColor = textureSample(inputTex, texSampler, input.uv + offset);
      let sampleLuma = luminance(sampleColor.rgb);
      let brightFactor = smoothstep(params.threshold - 0.1, params.threshold + 0.1, sampleLuma);
      let brightColor = sampleColor.rgb * brightFactor;
      glowVal += brightColor * ringWeight;
      totalWeight += ringWeight;
    }
  }
  let centerLuma = luminance(color.rgb);
  let centerBright = smoothstep(params.threshold - 0.1, params.threshold + 0.1, centerLuma);
  glowVal += color.rgb * centerBright * 2.0;
  totalWeight += 2.0;
  glowVal /= totalWeight;
  let result = color.rgb + glowVal * params.amount * 2.0;
  return vec4f(clamp(result, vec3f(0.0), vec3f(1.0)), color.a);
}`,params:{amount:{type:`number`,label:`Amount`,default:1,min:0,max:5,step:.1,animatable:!0},threshold:{type:`number`,label:`Threshold`,default:.6,min:0,max:1,step:.01,animatable:!0},radius:{type:`number`,label:`Radius`,default:20,min:1,max:100,step:1,animatable:!0},softness:{type:`number`,label:`Softness`,default:.5,min:.1,max:1,step:.05,animatable:!0},rings:{type:`number`,label:`Rings`,default:4,min:1,max:32,step:1,animatable:!1,quality:!0},samplesPerRing:{type:`number`,label:`Samples/Ring`,default:16,min:4,max:64,step:1,animatable:!1,quality:!0}},packUniforms:(e,t,n)=>new Float32Array([e.amount??1,e.threshold??.6,e.radius??20,e.softness??.5,t,n,e.rings??4,e.samplesPerRing??16])},Jn={id:`gpu-edge-detect`,name:`Edge Detect`,category:`stylize`,entryPoint:`edgeDetectFragment`,uniformSize:16,shader:`
struct EdgeDetectParams { strength: f32, width: f32, height: f32, invertFlag: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: EdgeDetectParams;
@fragment
fn edgeDetectFragment(input: VertexOutput) -> @location(0) vec4f {
  let texelSize = vec2f(1.0 / params.width, 1.0 / params.height);
  let tl = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(-texelSize.x, -texelSize.y)).rgb);
  let t  = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(0.0, -texelSize.y)).rgb);
  let tr = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(texelSize.x, -texelSize.y)).rgb);
  let l  = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(-texelSize.x, 0.0)).rgb);
  let r  = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(texelSize.x, 0.0)).rgb);
  let bl = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(-texelSize.x, texelSize.y)).rgb);
  let b  = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(0.0, texelSize.y)).rgb);
  let br = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(texelSize.x, texelSize.y)).rgb);
  let gx = -tl - 2.0*l - bl + tr + 2.0*r + br;
  let gy = -tl - 2.0*t - tr + bl + 2.0*b + br;
  var edge = sqrt(gx*gx + gy*gy) * params.strength;
  edge = clamp(edge, 0.0, 1.0);
  if (params.invertFlag > 0.5) { edge = 1.0 - edge; }
  return vec4f(vec3f(edge), 1.0);
}`,params:{strength:{type:`number`,label:`Strength`,default:1,min:0,max:5,step:.1,animatable:!0},invert:{type:`boolean`,label:`Invert`,default:!1}},packUniforms:(e,t,n)=>new Float32Array([e.strength??1,t,n,+!!e.invert])},Yn={id:`gpu-scanlines`,name:`Scanlines`,category:`stylize`,entryPoint:`scanlinesFragment`,uniformSize:16,shader:`
struct ScanlinesParams { density: f32, opacity: f32, speed: f32, time: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: ScanlinesParams;
@fragment
fn scanlinesFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let scrollOffset = params.time * params.speed * 0.1;
  let scanline = sin((input.uv.y + scrollOffset) * params.density * 100.0) * 0.5 + 0.5;
  let darken = 1.0 - params.opacity * (1.0 - scanline);
  return vec4f(color.rgb * darken, color.a);
}`,params:{density:{type:`number`,label:`Density`,default:5,min:1,max:20,step:.5,animatable:!0},opacity:{type:`number`,label:`Opacity`,default:.3,min:0,max:1,step:.01,animatable:!0},speed:{type:`number`,label:`Scroll Speed`,default:0,min:0,max:5,step:.1,animatable:!1}},packUniforms:(e,t,n,r=0)=>{let i=r;return new Float32Array([e.density??5,e.opacity??.3,e.speed??0,i])}},Xn={id:`gpu-color-glitch`,name:`Color Glitch`,category:`stylize`,entryPoint:`colorGlitchFragment`,uniformSize:16,shader:`
struct ColorGlitchParams { intensity: f32, speed: f32, time: f32, _pad: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: ColorGlitchParams;
@fragment
fn colorGlitchFragment(input: VertexOutput) -> @location(0) vec4f {
  let uv = input.uv;
  let amt = clamp(params.intensity, 0.0, 1.0);

  // Discrete time steps give the stuttering digital-glitch cadence and keep the
  // look readable even when playback is paused (the seed stays fixed per step).
  // The seed MUST be wrapped into a small range: the shared sin() hash loses all
  // precision with large inputs, so an unbounded (time * speed) seed collapses
  // bandNoise to a constant at higher speeds / long sessions and the effect looks
  // frozen. Wrapping keeps the seed usable at any speed.
  let rawStep = floor(params.time * params.speed * 12.0);
  let t = rawStep - floor(rawStep / 64.0) * 64.0;

  // Tear the frame into horizontal bands; each band glitches independently.
  // Jitter shared boundaries, not independent heights: no gaps or overlapping bands.
        let band_position = min(uv.y, 0.999999) * 28.0;
        let cell = floor(band_position);
        let start = cell + select((hash(vec2f(cell, t + 11.0)) - 0.5) * 0.8, 0.0, cell == 0.0);
        let end = cell + 1.0 + select((hash(vec2f(cell + 1.0, t + 11.0)) - 0.5) * 0.8, 0.0, cell >= 27.0);
        var band = cell;
        if (band_position < start) { band = cell - 1.0; }
        if (band_position >= end) { band = cell + 1.0; }
  let bandNoise = hash(vec2f(band, t));

  // More bands corrupt as intensity rises (full frame at intensity = 1).
  let glitchOn = step(1.0 - amt, bandNoise);

  // Per-band horizontal block displacement.
  let shift = (hash(vec2f(band * 1.7, t + 3.0)) - 0.5) * 0.15 * amt * glitchOn;

  // RGB channel separation — the signature colour-glitch fringing, scaled so even
  // a single still frame reads clearly.
  let split = (0.004 + 0.02 * amt) * glitchOn;
  let baseUv = vec2f(uv.x + shift, uv.y);
  let r = textureSample(inputTex, texSampler, baseUv + vec2f(split, 0.0)).r;
  let g = textureSample(inputTex, texSampler, baseUv).g;
  let b = textureSample(inputTex, texSampler, baseUv - vec2f(split, 0.0)).b;
  let a = textureSample(inputTex, texSampler, baseUv).a;
  var rgb = vec3f(r, g, b);

  // Hard hue corruption on the strongest bands for the "colour" in colour glitch.
  let hueHit = step(0.82, bandNoise) * glitchOn;
  var hsv = rgb2hsv(rgb);
  hsv.x = fract(hsv.x + hash(vec2f(band, t + 7.0)));
  rgb = mix(rgb, hsv2rgb(hsv), hueHit);

  return vec4f(rgb, a);
}`,params:{intensity:{type:`number`,label:`Intensity`,default:.5,min:0,max:1,step:.01,animatable:!0},speed:{type:`number`,label:`Speed`,default:1,min:.1,max:5,step:.1,animatable:!1}},packUniforms:(e,t,n,r=0)=>{let i=r;return new Float32Array([e.intensity??.5,e.speed??1,i,0])}},Zn={id:`gpu-block-glitch`,name:`Block Glitch`,category:`stylize`,entryPoint:`blockGlitchFragment`,uniformSize:32,shader:`
struct BlockGlitchParams {
  coverage: f32, intensity: f32, blockSize: f32, speed: f32,
  time: f32, width: f32, height: f32, pad: f32
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: BlockGlitchParams;
@fragment
fn blockGlitchFragment(input: VertexOutput) -> @location(0) vec4f {
  let uv = input.uv;
  let amt = clamp(params.intensity, 0.0, 1.0);
  let cov = clamp(params.coverage, 0.0, 1.0);

  // Discrete, wrapped time step — keeps the sin() hash seed in its precise range
  // so the glitch stays alive at any speed / session length.
  let rawStep = floor(params.time * params.speed * 8.0);
  let t = rawStep - floor(rawStep / 64.0) * 64.0;

  // Block grid in pixels.
  let cell = max(params.blockSize, 2.0);
  let cols = max(params.width / cell, 1.0);
  let rows = max(params.height / cell, 1.0);
  let block = vec2f(floor(uv.x * cols), floor(uv.y * rows));

  // Per-block, per-step decision: does this block glitch?
  let r1 = hash(vec2f(block.x + block.y * 3.0, t));
  let glitchOn = step(1.0 - cov, r1);

  // Block displacement: a horizontal datamosh slab plus a smaller vertical jump.
  let dispX = (hash(vec2f(block.y, t + 5.0)) - 0.5) * 0.25 * amt * glitchOn;
  let vJump = step(0.6, hash(vec2f(block.x + block.y, t + 13.0)));
  let dispY = (hash(vec2f(block.x, t + 9.0)) - 0.5) * 0.06 * amt * glitchOn * vJump;
  let srcUv = vec2f(uv.x + dispX, uv.y + dispY);

  // RGB channel split on glitched blocks.
  let split = (0.01 + 0.03 * amt) * glitchOn;
  let rr = textureSample(inputTex, texSampler, srcUv + vec2f(split, 0.0)).r;
  let gg = textureSample(inputTex, texSampler, srcUv).g;
  let bb = textureSample(inputTex, texSampler, srcUv - vec2f(split, 0.0)).b;
  let aa = textureSample(inputTex, texSampler, srcUv).a;
  let rgb = vec3f(rr, gg, bb);

  // Digital corruption on a subset of glitched blocks: channel rotate / invert /
  // posterize. Sampling already done above, so this control flow is safe.
  let corrupt = step(0.7, hash(vec2f(block.x * 1.3 + block.y, t + 21.0))) * glitchOn;
  let mode = hash(vec2f(block.y * 2.1 + block.x, t + 27.0));
  var c = rgb;
  if (mode < 0.34) {
    c = rgb.gbr;
  } else if (mode < 0.67) {
    c = vec3f(1.0) - rgb;
  } else {
    c = floor(rgb * 4.0) / 4.0;
  }

  return vec4f(mix(rgb, c, corrupt), aa);
}`,params:{coverage:{type:`number`,label:`Coverage`,default:.3,min:0,max:1,step:.01,animatable:!0},intensity:{type:`number`,label:`Intensity`,default:.6,min:0,max:1,step:.01,animatable:!0},blockSize:{type:`number`,label:`Block Size`,default:40,min:8,max:200,step:1,animatable:!0},speed:{type:`number`,label:`Speed`,default:1,min:.1,max:5,step:.1,animatable:!1}},packUniforms:(e,t,n,r=0)=>new Float32Array([e.coverage??.3,e.intensity??.6,e.blockSize??40,e.speed??1,r,t,n,0])},Qn={id:`gpu-crt`,name:`CRT`,category:`stylize`,entryPoint:`crtFragment`,uniformSize:32,shader:`
struct CrtParams {
  curvature: f32, scanlines: f32, vignette: f32, chroma: f32,
  width: f32, height: f32, pad0: f32, pad1: f32
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: CrtParams;
@fragment
fn crtFragment(input: VertexOutput) -> @location(0) vec4f {
  // Barrel-warp the sampling coordinate around the screen centre.
  let curveAmt = clamp(params.curvature, 0.0, 1.0) * 0.35;
  let cc = input.uv * 2.0 - 1.0;
  let r2 = dot(cc, cc);
  let warped = cc * (1.0 + r2 * curveAmt);
  let cuv = warped * 0.5 + 0.5;

  // Soft black border where the warped image leaves the tube.
  let edge = 0.004 + curveAmt * 0.02;
  let mask = smoothstep(0.0, edge, cuv.x) * smoothstep(0.0, edge, 1.0 - cuv.x)
           * smoothstep(0.0, edge, cuv.y) * smoothstep(0.0, edge, 1.0 - cuv.y);

  // Chromatic aberration that grows toward the edges.
  let ca = params.chroma * 0.012 * r2;
  let dir = normalize(cc + vec2f(0.00001, 0.00001));
  let rC = textureSample(inputTex, texSampler, cuv + dir * ca).r;
  let gC = textureSample(inputTex, texSampler, cuv).g;
  let bC = textureSample(inputTex, texSampler, cuv - dir * ca).b;
  let aC = textureSample(inputTex, texSampler, cuv).a;
  var rgb = vec3f(rC, gC, bC);

  // Scanlines (resolution-independent line count).
  let sl = 0.5 + 0.5 * sin(cuv.y * 320.0 * PI);
  rgb = rgb * (1.0 - clamp(params.scanlines, 0.0, 1.0) * (1.0 - sl));

  // Vignette toward the corners.
  rgb = rgb * (1.0 - clamp(params.vignette, 0.0, 1.0) * smoothstep(0.35, 1.5, r2));

  return vec4f(rgb * mask, aC);
}`,params:{curvature:{type:`number`,label:`Curvature`,default:.3,min:0,max:1,step:.01,animatable:!0},scanlines:{type:`number`,label:`Scanlines`,default:.3,min:0,max:1,step:.01,animatable:!0},vignette:{type:`number`,label:`Vignette`,default:.3,min:0,max:1,step:.01,animatable:!0},chroma:{type:`number`,label:`Chroma`,default:.4,min:0,max:2,step:.01,animatable:!0}},packUniforms:(e,t,n)=>new Float32Array([e.curvature??.3,e.scanlines??.3,e.vignette??.3,e.chroma??.4,t,n,0,0])};function $n(e){return Math.min(1,Math.max(0,e))}function M(e,t){if(!e.startsWith(`#`))return t;let n=e.slice(1);if(n.length===3||n.length===4){let e=n.split(``).map(e=>parseInt(e+e,16)/255);return[e[0]??t[0],e[1]??t[1],e[2]??t[2],e[3]??1]}if(n.length===6||n.length===8){let e=[parseInt(n.slice(0,2),16)/255,parseInt(n.slice(2,4),16)/255,parseInt(n.slice(4,6),16)/255,n.length===8?parseInt(n.slice(6,8),16)/255:1];if(e.every(e=>Number.isFinite(e)))return e}return t}function er(e,t){return!e||e<=0||!Number.isFinite(e)?.5:$n((300-Math.max(7,Math.min(300,t/e)))/293)**(1/.7)}function tr(e,t){return!e||!t||t<=0?1.25:Math.max(0,Math.min(2,e/t*2))}const nr={id:`gpu-halftone`,name:`Halftone`,category:`stylize`,entryPoint:`halftoneFragment`,uniformSize:80,shader:`
struct HalftoneParams {
  colorFront: vec4f,
  colorBack: vec4f,
  primary: vec4f,
  secondary: vec4f,
  tertiary: vec4f,
};

struct HalftoneSample {
  shape: f32,
  color: vec4f,
};

@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: HalftoneParams;

fn rotateHalftonePoint(p: vec2f, angleRad: f32) -> vec2f {
  let c = cos(angleRad);
  let s = sin(angleRad);
  return vec2f(p.x * c - p.y * s, p.x * s + p.y * c);
}

fn halftoneLinearStep(edge0: f32, edge1: f32, x: f32) -> f32 {
  return clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
}

fn halftoneSmoothStep(edge0: f32, edge1: f32, x: f32) -> f32 {
  return smoothstep(edge0, edge1, x);
}

fn halftoneSigmoid(x: f32, k: f32) -> f32 {
  return 1.0 / (1.0 + exp(-k * (x - 0.5)));
}

fn getCircle(uv: vec2f, r: f32, baseR: f32) -> f32 {
  let rr = mix(0.25 * baseR, 0.0, r);
  let d = length(uv - 0.5);
  let aa = 0.02;
  return 1.0 - smoothstep(rr - aa, rr + aa, d);
}

fn getCell(uv: vec2f) -> f32 {
  let insideX = step(0.0, uv.x) * (1.0 - step(1.0, uv.x));
  let insideY = step(0.0, uv.y) * (1.0 - step(1.0, uv.y));
  return insideX * insideY;
}

fn getCircleWithHole(uv: vec2f, r: f32, baseR: f32) -> f32 {
  let cell = getCell(uv);
  let rr = mix(0.75 * baseR, 0.0, r);
  let rMod = rr - floor(rr / 0.5) * 0.5;
  let d = length(uv - 0.5);
  let aa = 0.02;
  let circle = 1.0 - smoothstep(rMod - aa, rMod + aa, d);
  if (rr < 0.5) {
    return circle;
  }
  return cell - circle;
}

fn getGooeyBall(uv: vec2f, r: f32, baseR: f32, gridType: i32) -> f32 {
  var d = length(uv - 0.5);
  var sizeRadius = 0.3;
  if (gridType == 1) {
    sizeRadius = 0.42;
  }
  sizeRadius = mix(sizeRadius * baseR, 0.0, r);
  d = 1.0 - halftoneSmoothStep(0.0, sizeRadius, d);
  d = pow(d, 2.0 + baseR);
  return d;
}

fn getSoftBall(uv: vec2f, r: f32, baseR: f32) -> f32 {
  var d = length(uv - 0.5);
  var sizeRadius = clamp(baseR, 0.0, 1.0);
  sizeRadius = mix(0.5 * sizeRadius, 0.0, r);
  d = 1.0 - halftoneLinearStep(0.0, sizeRadius, d);
  let powRadius = 1.0 - halftoneLinearStep(0.0, 2.0, baseR);
  d = pow(d, 4.0 + 3.0 * powRadius);
  return d;
}

fn getLumAtPx(uv: vec2f, contrast: f32, inverted: bool) -> f32 {
  let tex = textureSampleLevel(inputTex, texSampler, uv, 0.0);
  if (tex.a <= 1e-4) {
    return select(0.0, 1.0, inverted);
  }
  let color = vec3f(
    halftoneSigmoid(tex.r, contrast),
    halftoneSigmoid(tex.g, contrast),
    halftoneSigmoid(tex.b, contrast)
  );
  var lum = luminance(color);
  if (inverted) {
    lum = 1.0 - lum;
  }
  return lum;
}

fn getLumBall(
  p: vec2f,
  pad: vec2f,
  texelSize: vec2f,
  inCellOffset: vec2f,
  contrast: f32,
  baseR: f32,
  stepSize: f32,
  styleType: i32,
  gridType: i32,
  inverted: bool,
  grainMixer: f32,
  grainSizeParam: f32
) -> HalftoneSample {
  let pp = p + inCellOffset;
  let uv_i = floor(pp);
  let uv_f = fract(pp);
  let samplingUV = (uv_i + 0.5 - inCellOffset) * pad + 0.5;
  let safeSamplingUV = clamp(samplingUV, texelSize * 0.5, vec2f(1.0) - texelSize * 0.5);
  var lum = getLumAtPx(safeSamplingUV, contrast, inverted);
  if (grainMixer > 0.001) {
    let grainSizeCurve = pow(grainSizeParam, 0.72);
    let grainDomainScale = mix(2600.0, 55.0, grainSizeCurve);
    let grainDomain = safeSamplingUV * grainDomainScale + inCellOffset * 37.0 + vec2f(21.0, -14.0);
    let grainPrimary = halftoneOverlayNoise(grainDomain * mix(1.15, 0.2, grainSizeCurve));
    let grainSecondary = halftoneNoise(
      grainDomain * mix(2.1, 0.38, grainSizeCurve) +
      uv_f * mix(14.0, 4.0, grainSizeCurve)
    );
    let edgeWeight = 1.0 - abs(lum * 2.0 - 1.0);
    let lumJitter = (grainSecondary * 2.0 - 1.0) * (0.08 + 0.32 * grainMixer) * (0.3 + 0.7 * edgeWeight);
    let lumCut = smoothstep(0.45, 0.85 - 0.2 * grainMixer, grainPrimary) * grainMixer * (0.1 + 0.8 * edgeWeight);
    lum = clamp(lum + lumJitter - lumCut, 0.0, 1.0);
  }
  let sampledColor = textureSampleLevel(inputTex, texSampler, safeSamplingUV, 0.0);
  let sourceCoverage = sampledColor.a;
  if (sourceCoverage <= 1e-4) {
    return HalftoneSample(0.0, vec4f(0.0));
  }
  var ballColor = vec4f(sampledColor.rgb * sourceCoverage, sourceCoverage);
  var ball = 0.0;
  if (styleType == 0) {
    ball = getCircle(uv_f, lum, baseR);
  } else if (styleType == 1) {
    ball = getGooeyBall(uv_f, lum, baseR, gridType);
  } else if (styleType == 2) {
    ball = getCircleWithHole(uv_f, lum, baseR);
  } else {
    ball = getSoftBall(uv_f, lum, baseR);
  }
  return HalftoneSample(ball * sourceCoverage, ballColor);
}

fn halftoneNoise(p: vec2f) -> f32 {
  let layerA = noise2d(p);
  let layerB = noise2d(vec2f(
    p.x * 1.31 + p.y * 0.74,
    p.x * -0.68 + p.y * 1.27
  ) + vec2f(11.7, 3.9));
  let layerC = noise2d(vec2f(
    p.x * -0.57 + p.y * 1.43,
    p.x * 1.19 + p.y * 0.53
  ) + vec2f(-7.4, 13.1));
  return (layerA + layerB + layerC) / 3.0;
}

fn halftoneOverlayNoise(p: vec2f) -> f32 {
  let coarse = halftoneNoise(p * 0.73 + vec2f(5.31, -8.17));
  let medium = halftoneNoise(vec2f(
    p.x * 1.41 - p.y * 0.52,
    p.x * 0.67 + p.y * 1.28
  ) + vec2f(-11.4, 4.6));
  let fine = halftoneNoise(vec2f(
    p.x * -0.88 + p.y * 1.19,
    p.x * -1.07 - p.y * 0.79
  ) + vec2f(8.2, 10.7));
  return coarse * 0.45 + medium * 0.35 + fine * 0.2;
}

fn getStepCount(styleType: i32) -> i32 {
  if (styleType == 1) {
    return 6;
  }
  if (styleType == 3) {
    return 6;
  }
  if (styleType == 0) {
    return 2;
  }
  return 1;
}

@fragment
fn halftoneFragment(input: VertexOutput) -> @location(0) vec4f {
  let sourceSample = textureSampleLevel(inputTex, texSampler, input.uv, 0.0);
  let sourceAlpha = sourceSample.a;
  if (sourceAlpha <= 1e-4) {
    return vec4f(0.0);
  }

  let dims = vec2f(textureDimensions(inputTex));
  let aspect = max(dims.x / max(dims.y, 1.0), 0.0001);
  let size = clamp(params.primary.x, 0.0, 1.0);
  let radius = clamp(params.primary.y, 0.0, 2.0);
  let contrastParam = clamp(params.primary.z, 0.0, 1.0);
  let originalColors = params.secondary.x > 0.5;
  let inverted = params.secondary.y > 0.5;
  let grainMixer = clamp(params.secondary.z, 0.0, 1.0);
  let grainOverlay = clamp(params.secondary.w, 0.0, 1.0);
  let grainSizeParam = clamp(params.tertiary.x, 0.0, 1.0);
  let gridType = i32(params.tertiary.y);
  let styleType = i32(params.tertiary.z);

  let stepCount = getStepCount(styleType);
  let stepSize = 1.0 / f32(stepCount);

  var cellsPerSide = mix(300.0, 7.0, pow(size, 0.7));
  cellsPerSide /= f32(stepCount);
  let cellSizeY = 1.0 / cellsPerSide;
  var pad = cellSizeY * vec2f(1.0 / aspect, 1.0);
  if (styleType == 1 && gridType == 1) {
    pad *= 0.7;
  }
  // Snap to whole cells AND force odd counts.  With an odd cell count the
  // centered grid puts uv = ±N.5 at the texture edges, which lands at
  // fract = 0.5 — right on the dot center.  Even counts land at fract = 0
  // (cell boundary), exposing the paper/background as a rectangular border.
  var rawCols = max(1.0, round(1.0 / max(pad.x, 1e-4)));
  var rawRows = max(1.0, round(1.0 / max(pad.y, 1e-4)));
  let cols = rawCols + select(0.0, 1.0, fract(rawCols * 0.5) < 0.25);
  let rows = rawRows + select(0.0, 1.0, fract(rawRows * 0.5) < 0.25);
  pad = vec2f(1.0 / cols, 1.0 / rows);
  let texelSize = 1.0 / max(dims, vec2f(1.0));

  var uv = input.uv - 0.5;
  uv /= pad;

  var contrast = mix(0.0, 15.0, pow(contrastParam, 1.5));
  var baseRadius = radius;
  if (originalColors) {
    contrast = mix(0.1, 4.0, pow(contrastParam, 2.0));
    baseRadius = 2.0 * pow(0.5 * radius, 0.3);
  }

  var totalShape = 0.0;
  var totalColor = vec3f(0.0);
  var totalOpacity = 0.0;

  for (var xi = 0; xi < 6; xi = xi + 1) {
    if (xi >= stepCount) {
      continue;
    }

    for (var yi = 0; yi < 6; yi = yi + 1) {
      if (yi >= stepCount) {
        continue;
      }

      var offset = vec2f(f32(xi) / f32(stepCount) - 0.5, f32(yi) / f32(stepCount) - 0.5);
      if (gridType == 1) {
        var rowIndex = f32(yi);
        var colIndex = f32(xi);
        if (stepCount == 1) {
          rowIndex = floor(uv.y + offset.y + 1.0);
          if (styleType == 1) {
            colIndex = floor(uv.x + offset.x + 1.0);
          }
        }
        if (styleType == 1) {
          if (fract((rowIndex + colIndex) * 0.5) >= 0.5) {
            continue;
          }
        } else if (fract(rowIndex * 0.5) >= 0.5) {
          offset.x += 0.5 * stepSize;
        }
      }

      let sample = getLumBall(
        uv,
        pad,
        texelSize,
        offset,
        contrast,
        baseRadius,
        stepSize,
        styleType,
        gridType,
        inverted,
        grainMixer,
        grainSizeParam
      );
      totalColor += sample.color.rgb * sample.shape;
      totalShape += sample.shape;
      totalOpacity += sample.shape;
    }
  }

  let eps = 1e-4;
  totalColor /= max(totalShape, eps);
  totalOpacity /= max(totalShape, eps);

  var finalShape = 0.0;
  if (styleType == 0) {
    finalShape = min(1.0, totalShape);
  } else if (styleType == 1) {
    let aa = 0.08;
    finalShape = smoothstep(0.5 - aa, 0.5 + aa, totalShape);
  } else if (styleType == 2) {
    finalShape = min(1.0, totalShape);
  } else {
    finalShape = totalShape;
  }

  let grainSizeCurve = pow(grainSizeParam, 0.72);
  let grainScale = mix(3200.0, 42.0, grainSizeCurve) * vec2f(1.0, 1.0 / aspect);
  let grainUV = input.uv * grainScale + vec2f(13.1, -9.7);
  let edgeBand = pow(clamp(1.0 - abs(finalShape * 2.0 - 1.0), 0.0, 1.0), 0.55);
  let grainField = halftoneOverlayNoise(grainUV * mix(0.95, 0.16, grainSizeCurve));
  let grainDetail = halftoneNoise(
    grainUV * mix(1.9, 0.28, grainSizeCurve) +
    vec2f(-17.3, 6.4)
  );
  let grainCut = smoothstep(0.42, 0.9, grainField);
  let grainWarp = (grainDetail * 2.0 - 1.0) * edgeBand * grainMixer * 0.24;
  let grainErode = edgeBand * grainCut * grainMixer * (0.35 + 1.75 * grainMixer);
  finalShape = clamp(finalShape + grainWarp - grainErode, 0.0, 1.0);

  var color = vec3f(0.0);
  var opacity = 0.0;
  if (originalColors) {
    color = totalColor * finalShape;
    opacity = totalOpacity * finalShape;
    let bgColor = params.colorBack.rgb * params.colorBack.a;
    color += bgColor * (1.0 - opacity);
    opacity += params.colorBack.a * (1.0 - opacity);
  } else {
    let fgColor = params.colorFront.rgb * params.colorFront.a;
    let bgColor = params.colorBack.rgb * params.colorBack.a;
    color = fgColor * finalShape;
    opacity = params.colorFront.a * finalShape;
    color += bgColor * (1.0 - opacity);
    opacity += params.colorBack.a * (1.0 - opacity);
  }

  var grainOverlayNoise = halftoneOverlayNoise(grainUV * mix(0.9, 0.14, grainSizeCurve));
  grainOverlayNoise = pow(grainOverlayNoise, 1.3);
  let grainOverlayV = grainOverlayNoise * 2.0 - 1.0;
  let grainOverlayColor = vec3f(select(0.0, 1.0, grainOverlayV >= 0.0));
  var grainOverlayStrength = grainOverlay * abs(grainOverlayV);
  grainOverlayStrength = pow(grainOverlayStrength, 0.8);
  color = mix(color, grainOverlayColor, 0.5 * grainOverlayStrength);
  opacity += 0.5 * grainOverlayStrength;

  opacity = clamp(opacity, 0.0, 1.0) * sourceAlpha;

  // Output STRAIGHT alpha (RGB not premultiplied) — the final blit premultiplies
  // once for the premultiplied output canvas. Multiplying RGB by sourceAlpha here
  // too would premultiply twice on masked/transparent content (sourceAlpha^2),
  // darkening the mask edge into a visible seam. Opaque pixels (sourceAlpha = 1)
  // are unchanged.
  return vec4f(clamp(color, vec3f(0.0), vec3f(1.0)), opacity);
}`,params:{colorFront:{type:`color`,label:`Front Color`,default:`#2b2b2b`,animatable:!0},colorBack:{type:`color`,label:`Back Color`,default:`#f2f1e8`,animatable:!0},originalColors:{type:`boolean`,label:`Original Colors`,default:!1},inverted:{type:`boolean`,label:`Inverted`,default:!1},grid:{type:`select`,label:`Grid`,default:`hex`,options:[{value:`hex`,label:`Hex`},{value:`square`,label:`Square`}]},type:{type:`select`,label:`Type`,default:`gooey`,options:[{value:`classic`,label:`Classic`},{value:`gooey`,label:`Gooey`},{value:`holes`,label:`Holes`},{value:`soft`,label:`Soft`}]},size:{type:`number`,label:`Size`,default:.5,min:0,max:1,step:.01,animatable:!0},radius:{type:`number`,label:`Radius`,default:1.25,min:0,max:2,step:.01,animatable:!0},contrast:{type:`number`,label:`Contrast`,default:.4,min:0,max:1,step:.01,animatable:!0},grainMixer:{type:`number`,label:`Grain Mixer`,default:.2,min:0,max:1,step:.01,animatable:!0},grainOverlay:{type:`number`,label:`Grain Overlay`,default:.2,min:0,max:1,step:.01,animatable:!0},grainSize:{type:`number`,label:`Grain Size`,default:.5,min:0,max:1,step:.01,animatable:!0}},packUniforms:(e,t,n)=>{let r={square:0,hex:1},i={classic:0,gooey:1,holes:2,soft:3},a=M(e.colorFront??`#2b2b2b`,[43/255,43/255,43/255,1]),o=M(e.colorBack??`#f2f1e8`,[242/255,241/255,232/255,1]),s=e.size??er(e.spacing,n),c=e.radius??tr(e.dotSize,e.spacing),l=e.contrast??.4,u=e.originalColors??!1,d=e.inverted??e.invert??!1,f=e.grainMixer??.2,p=e.grainOverlay??.2,m=e.grainSize??.5,h=e.grid??`hex`,g=e.type??e.dotStyle??`gooey`;return new Float32Array([a[0],a[1],a[2],a[3],o[0],o[1],o[2],o[3],s,c,l,t/Math.max(n,1),+!!u,+!!d,f,p,m,r[h]??1,i[g]??1,0])}},rr={bayer2:0,bayer4:1,bayer8:2,halftone:3,lines:4,crosses:5,dots:6,grid:7,scales:8},ir={image:0,linear:1,radial:2},ar={threshold:0,scaled:1},or={circle:0,square:1,diamond:2},sr={bw:0,gameboy:1,cga:2,sepia:3},cr={standard:0,simple:1,blocks:2,dots:3,minimal:4},lr={ascii:`@%#*+=-:. `,dense:`@WB#$oahkbn+=-:. `,binary:`01`,symbols:`#@&$%*+!=;:-. `},ur={monospace:`monospace`,courier:`"Courier New", Courier, monospace`,consolas:`Consolas, "Lucida Console", monospace`,lucida:`"Lucida Console", Monaco, monospace`};function dr(e,t){if(e===`custom`){let e=[...t].slice(0,64);return e.length>0?e.join(``):null}return lr[e]??null}function fr(e,t){let n=[...e].slice(0,64),r=Math.max(n.length,1)*24,i=new Uint8Array(r*24*4),a=(typeof OffscreenCanvas<`u`?new OffscreenCanvas(r,24):null)?.getContext(`2d`,{willReadFrequently:!0});if(!a)return i.fill(255),{width:r,height:24,depth:1,data:i};let o=ur[t]??ur.monospace;a.clearRect(0,0,r,24),a.fillStyle=`#ffffff`,a.font=`20px ${o}`,a.textAlign=`center`,a.textBaseline=`middle`;for(let e=0;e<n.length;e++)a.fillText(n[e],e*24+12,13);let s=a.getImageData(0,0,r,24).data;for(let e=0;e<r*24;e++){let t=s[e*4+3]??0;i[e*4]=t,i[e*4+1]=t,i[e*4+2]=t,i[e*4+3]=t}return{width:r,height:24,depth:1,data:i}}const pr={id:`gpu-dither`,name:`Dither`,category:`stylize`,entryPoint:`ditherFragment`,uniformSize:48,shader:`
struct DitherParams {
  cellSize: f32, angleDeg: f32, scalePercent: f32, width: f32,
  height: f32, offsetX: f32, offsetY: f32, patternKind: f32,
  modeKind: f32, styleKind: f32, shapeKind: f32, paletteKind: f32,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: DitherParams;

fn bayer2Threshold(cell: vec2i) -> f32 {
  let x = cell.x % 2;
  let y = cell.y % 2;
  var raw = 0.0;
  if (y == 0) {
    raw = select(0.0, 2.0, x == 1);
  } else {
    raw = select(3.0, 1.0, x == 1);
  }
  return (raw + 0.5) / 4.0;
}

fn bayer4Index(cell: vec2i) -> i32 {
  let x = cell.x % 4;
  let y = cell.y % 4;
  if (y == 0) {
    if (x == 0) { return 0; }
    if (x == 1) { return 8; }
    if (x == 2) { return 2; }
    return 10;
  }
  if (y == 1) {
    if (x == 0) { return 12; }
    if (x == 1) { return 4; }
    if (x == 2) { return 14; }
    return 6;
  }
  if (y == 2) {
    if (x == 0) { return 3; }
    if (x == 1) { return 11; }
    if (x == 2) { return 1; }
    return 9;
  }
  if (x == 0) { return 15; }
  if (x == 1) { return 7; }
  if (x == 2) { return 13; }
  return 5;
}

fn bayer4Threshold(cell: vec2i) -> f32 {
  return (f32(bayer4Index(cell)) + 0.5) / 16.0;
}

fn bayer8Threshold(cell: vec2i) -> f32 {
  let base = bayer4Index(vec2i(cell.x % 4, cell.y % 4));
  let quad = select(0, 1, (cell.x % 8) >= 4) + select(0, 2, (cell.y % 8) >= 4);
  let offset = select(0, select(2, select(3, 1, quad == 3), quad == 2), quad > 0);
  let raw = 4 * base + offset;
  return (f32(raw) + 0.5) / 64.0;
}

fn patternThreshold(patternKind: i32, cell: vec2f, patternCellSize: f32) -> f32 {
  if (patternKind == 0) {
    return bayer2Threshold(vec2i(cell));
  }
  if (patternKind == 1) {
    return bayer4Threshold(vec2i(cell));
  }
  if (patternKind == 2) {
    return bayer8Threshold(vec2i(cell));
  }

  let safeCellSize = max(2.0, patternCellSize);
  let nx = fract(cell.x / safeCellSize);
  let ny = fract(cell.y / safeCellSize);
  let cx = 0.5;
  let cy = 0.5;

  if (patternKind == 3 || patternKind == 6) {
    let dx = nx - cx;
    let dy = ny - cy;
    return sqrt(dx * dx + dy * dy) * 1.41421356237;
  }
  if (patternKind == 4) {
    return ny;
  }
  if (patternKind == 5) {
    let distX = abs(nx - cx);
    let distY = abs(ny - cy);
    return min(distX, distY) * 2.0;
  }
  if (patternKind == 7) {
    let distX = abs(nx - cx);
    let distY = abs(ny - cy);
    return max(distX, distY) * 2.0;
  }
  if (patternKind == 8) {
    let sx = fract(nx * 2.0);
    let sy = fract(ny * 2.0);
    let dx = sx - 0.5;
    let dy = sy - 0.5;
    return sqrt(dx * dx + dy * dy) * 1.41421356237;
  }
  return 0.5;
}

fn paletteLastIndex(paletteKind: i32) -> i32 {
  if (paletteKind == 0) { return 1; }
  return 3;
}

fn paletteIndex(value: f32, paletteKind: i32) -> i32 {
  if (paletteKind == 0) {
    return select(1, 0, value <= 0.5);
  }
  if (value <= 0.25) { return 0; }
  if (value <= 0.5) { return 1; }
  if (value <= 0.75) { return 2; }
  return 3;
}

fn paletteColor(paletteKind: i32, colorIndex: i32) -> vec3f {
  if (paletteKind == 0) {
    if (colorIndex == 0) { return vec3f(0.0, 0.0, 0.0); }
    return vec3f(1.0, 1.0, 1.0);
  }
  if (paletteKind == 1) {
    if (colorIndex == 0) { return vec3f(0.0588, 0.2196, 0.0588); }
    if (colorIndex == 1) { return vec3f(0.1882, 0.3843, 0.1882); }
    if (colorIndex == 2) { return vec3f(0.5451, 0.6745, 0.0588); }
    return vec3f(0.6078, 0.7373, 0.0588);
  }
  if (paletteKind == 2) {
    if (colorIndex == 0) { return vec3f(0.0, 0.0, 0.0); }
    if (colorIndex == 1) { return vec3f(0.3333, 1.0, 1.0); }
    if (colorIndex == 2) { return vec3f(1.0, 0.3333, 1.0); }
    return vec3f(1.0, 1.0, 1.0);
  }
  if (colorIndex == 0) { return vec3f(0.1686, 0.1137, 0.0549); }
  if (colorIndex == 1) { return vec3f(0.4196, 0.2588, 0.1490); }
  if (colorIndex == 2) { return vec3f(0.7686, 0.5843, 0.4157); }
  return vec3f(0.9608, 0.9020, 0.7843);
}

fn clampTexelCoord(coord: vec2i, texSize: vec2i) -> vec2i {
  return vec2i(
    clamp(coord.x, 0, max(texSize.x - 1, 0)),
    clamp(coord.y, 0, max(texSize.y - 1, 0))
  );
}

fn loadInputTexel(coord: vec2i, texSize: vec2i) -> vec4f {
  return textureLoad(inputTex, clampTexelCoord(coord, texSize), 0);
}

fn sampleCellBrightness(cell: vec2f, cellSize: f32, texSizeI: vec2i) -> f32 {
  let sampleOffsets = array<vec2f, 4>(
    vec2f(0.25, 0.25),
    vec2f(0.75, 0.25),
    vec2f(0.25, 0.75),
    vec2f(0.75, 0.75)
  );
  var luminanceSum = 0.0;
  var alphaSum = 0.0;
  for (var i = 0; i < 4; i++) {
    let sampleCoord = vec2i((cell + sampleOffsets[i]) * cellSize);
    let sampleColor = loadInputTexel(sampleCoord, texSizeI);
    luminanceSum += luminance601(sampleColor.rgb) * sampleColor.a;
    alphaSum += sampleColor.a;
  }
  if (alphaSum <= 0.0001) {
    return 0.0;
  }
  return luminanceSum / alphaSum;
}

fn applyMode(brightness: f32, cell: vec2f, gridSize: vec2f, modeKind: i32, angleDeg: f32, scalePercent: f32, offsetX: f32, offsetY: f32) -> f32 {
  var adjusted = brightness;
  let nx = cell.x / max(gridSize.x, 1.0);
  let ny = cell.y / max(gridSize.y, 1.0);
  if (modeKind == 1) {
    let angleRad = angleDeg * PI / 180.0;
    let gradient = nx * cos(angleRad) + ny * sin(angleRad);
    adjusted = clamp(adjusted * 0.7 + gradient * 0.3, 0.0, 1.0);
  } else if (modeKind == 2) {
    let ox = offsetX / 100.0;
    let oy = offsetY / 100.0;
    let dx = nx - (0.5 + ox);
    let dy = ny - (0.5 + oy);
    let dist = length(vec2f(dx, dy)) * (scalePercent / 100.0) * 2.0;
    adjusted = clamp(adjusted * 0.7 + dist * 0.3, 0.0, 1.0);
  }
  return adjusted;
}

fn shapeMask(shapeKind: i32, localUv: vec2f, sizeFactor: f32, cellSize: f32) -> f32 {
  let centered = abs(localUv - 0.5) * 2.0;
  let radius = clamp(sizeFactor, 0.0, 1.0);
  let aa = max(1.0 / max(cellSize, 1.0), 0.003);

  if (shapeKind == 0) {
    return 1.0 - smoothstep(radius, radius + aa, length(centered));
  }
  if (shapeKind == 2) {
    return 1.0 - smoothstep(radius, radius + aa, centered.x + centered.y);
  }
  return 1.0 - smoothstep(radius, radius + aa, max(centered.x, centered.y));
}

@fragment
fn ditherFragment(input: VertexOutput) -> @location(0) vec4f {
  let texSize = vec2f(params.width, params.height);
  let texSizeI = vec2i(max(i32(params.width), 1), max(i32(params.height), 1));
  let cellSize = max(params.cellSize, 1.0);
  let pixelPos = input.uv * texSize;
  let base = loadInputTexel(vec2i(pixelPos), texSizeI);
  if (base.a <= 0.0001) {
    return vec4f(0.0);
  }

  let cell = floor(pixelPos / cellSize);
  let localUv = fract(pixelPos / cellSize);
  let gridSize = vec2f(
    max(1.0, ceil(texSize.x / cellSize)),
    max(1.0, ceil(texSize.y / cellSize))
  );

  let modeKind = i32(params.modeKind + 0.5);
  let styleKind = i32(params.styleKind + 0.5);
  let shapeKind = i32(params.shapeKind + 0.5);
  let paletteKind = i32(params.paletteKind + 0.5);
  let patternKind = i32(params.patternKind + 0.5);

  var brightness = sampleCellBrightness(cell, cellSize, texSizeI);
  brightness = applyMode(
    brightness,
    cell,
    gridSize,
    modeKind,
    params.angleDeg,
    params.scalePercent,
    params.offsetX,
    params.offsetY
  );

  var quantized = brightness;
  var sizeFactor = 1.0;
  if (styleKind == 1) {
    sizeFactor = 1.0 - brightness;
  } else {
    let threshold = patternThreshold(patternKind, cell, max(2.0, floor(cellSize * 0.5)));
    quantized = clamp(brightness + (threshold - 0.5) * 0.5, 0.0, 1.0);
  }

  let colorIndex = paletteIndex(quantized, paletteKind);
  let background = paletteColor(paletteKind, paletteLastIndex(paletteKind));
  let foreground = paletteColor(paletteKind, colorIndex);
  let mask = shapeMask(shapeKind, localUv, sizeFactor, cellSize);
  let color = mix(background, foreground, mask);

  return vec4f(color, base.a);
}`,params:{pattern:{type:`select`,label:`Pattern`,default:`bayer4`,options:[{value:`bayer2`,label:`Bayer 2x2`},{value:`bayer4`,label:`Bayer 4x4`},{value:`bayer8`,label:`Bayer 8x8`},{value:`halftone`,label:`Halftone`},{value:`lines`,label:`Lines`},{value:`crosses`,label:`Crosses`},{value:`dots`,label:`Dots`},{value:`grid`,label:`Grid`},{value:`scales`,label:`Scales`}]},mode:{type:`select`,label:`Mode`,default:`image`,options:[{value:`image`,label:`Image`},{value:`linear`,label:`Linear`},{value:`radial`,label:`Radial`}]},style:{type:`select`,label:`Style`,default:`threshold`,options:[{value:`threshold`,label:`Threshold`},{value:`scaled`,label:`Scaled`}]},shape:{type:`select`,label:`Shape`,default:`square`,options:[{value:`circle`,label:`Circle`},{value:`square`,label:`Square`},{value:`diamond`,label:`Diamond`}]},palette:{type:`select`,label:`Palette`,default:`gameboy`,options:[{value:`bw`,label:`B&W`},{value:`gameboy`,label:`Game Boy`},{value:`cga`,label:`CGA`},{value:`sepia`,label:`Sepia`}]},cellSize:{type:`number`,label:`Cell Size`,default:8,min:2,max:32,step:1,animatable:!0},angle:{type:`number`,label:`Angle`,default:45,min:0,max:360,step:1,animatable:!0,visibleWhen:e=>e.mode===`linear`},scale:{type:`number`,label:`Scale`,default:100,min:25,max:200,step:1,animatable:!0,visibleWhen:e=>e.mode===`radial`},offsetX:{type:`number`,label:`Offset X`,default:0,min:-100,max:100,step:1,animatable:!0,visibleWhen:e=>e.mode===`radial`},offsetY:{type:`number`,label:`Offset Y`,default:0,min:-100,max:100,step:1,animatable:!0,visibleWhen:e=>e.mode===`radial`}},packUniforms:(e,t,n)=>new Float32Array([e.cellSize??8,e.angle??45,e.scale??100,t,n,e.offsetX??0,e.offsetY??0,rr[e.pattern]??rr.bayer4??0,ir[e.mode]??ir.image??0,ar[e.style]??ar.threshold??0,or[e.shape]??or.square??0,sr[e.palette]??sr.gameboy??0])},mr={id:`gpu-ascii`,name:`ASCII`,category:`stylize`,entryPoint:`asciiFragment`,uniformSize:96,shader:`
struct AsciiParams {
  fontSize: f32, letterSpacing: f32, lineHeight: f32, charsetKind: f32,
  matchSourceColor: f32, invert: f32, asciiOpacity: f32, originalOpacity: f32,
  contrast: f32, brightness: f32, saturation: f32, width: f32,
  height: f32, transparentBg: f32, edgeDetect: f32, glyphCount: f32,
  textColor: vec4f,
  bgColor: vec4f,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: AsciiParams;
@group(0) @binding(3) var asciiAtlas: texture_2d<f32>;

fn asciiClampTexelCoord(coord: vec2i, texSize: vec2i) -> vec2i {
  return vec2i(
    clamp(coord.x, 0, max(texSize.x - 1, 0)),
    clamp(coord.y, 0, max(texSize.y - 1, 0))
  );
}

fn asciiLoadTexel(coord: vec2i, texSize: vec2i) -> vec4f {
  return textureLoad(inputTex, asciiClampTexelCoord(coord, texSize), 0);
}

fn asciiAdjustColor(color: vec3f, contrast: f32, brightness: f32) -> vec3f {
  return clamp((color - 0.5) * contrast + 0.5 + vec3f(brightness), vec3f(0.0), vec3f(1.0));
}

fn asciiApplySaturation(color: vec3f, saturation: f32) -> vec3f {
  let gray = vec3f(luminance601(color));
  return clamp(gray + (color - gray) * saturation, vec3f(0.0), vec3f(1.0));
}

fn asciiSegmentDistance(p: vec2f, a: vec2f, b: vec2f) -> f32 {
  let pa = p - a;
  let ba = b - a;
  let denom = max(dot(ba, ba), 0.0001);
  let h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
  return length(pa - ba * h);
}

fn asciiLineMask(p: vec2f, a: vec2f, b: vec2f, thickness: f32, blur: f32) -> f32 {
  let d = asciiSegmentDistance(p, a, b);
  return 1.0 - smoothstep(thickness, thickness + blur, d);
}

fn asciiBoxMask(p: vec2f, center: vec2f, halfSize: vec2f, blur: f32) -> f32 {
  let d = abs(p - center) - halfSize;
  return 1.0 - smoothstep(0.0, blur, max(d.x, d.y));
}

fn asciiCircleMask(p: vec2f, center: vec2f, radius: f32, blur: f32) -> f32 {
  let d = distance(p, center);
  return 1.0 - smoothstep(radius, radius + blur, d);
}

fn asciiRingMask(p: vec2f, center: vec2f, outerRadius: f32, innerRadius: f32, blur: f32) -> f32 {
  let outer = asciiCircleMask(p, center, outerRadius, blur);
  let inner = asciiCircleMask(p, center, innerRadius, blur);
  return clamp(outer - inner, 0.0, 1.0);
}

fn asciiBayer4Index(cell: vec2i) -> i32 {
  let x = cell.x % 4;
  let y = cell.y % 4;
  if (y == 0) {
    if (x == 0) { return 0; }
    if (x == 1) { return 8; }
    if (x == 2) { return 2; }
    return 10;
  }
  if (y == 1) {
    if (x == 0) { return 12; }
    if (x == 1) { return 4; }
    if (x == 2) { return 14; }
    return 6;
  }
  if (y == 2) {
    if (x == 0) { return 3; }
    if (x == 1) { return 11; }
    if (x == 2) { return 1; }
    return 9;
  }
  if (x == 0) { return 15; }
  if (x == 1) { return 7; }
  if (x == 2) { return 13; }
  return 5;
}

fn asciiBayer4Threshold(cell: vec2i) -> f32 {
  return (f32(asciiBayer4Index(cell)) + 0.5) / 16.0;
}

fn asciiBlocksMask(glyphIndex: i32, localUv: vec2f) -> f32 {
  if (glyphIndex <= 0) {
    return 0.0;
  }
  if (glyphIndex >= 4) {
    return 1.0;
  }

  var density = 0.25;
  if (glyphIndex == 2) {
    density = 0.5;
  } else if (glyphIndex == 3) {
    density = 0.75;
  }
  let patternCell = vec2i(floor(localUv * 4.0));
  return select(0.0, 1.0, density > asciiBayer4Threshold(patternCell));
}

fn asciiStandardMask(glyphIndex: i32, localUv: vec2f, blur: f32) -> f32 {
  if (glyphIndex <= 0) {
    return 0.0;
  }
  if (glyphIndex == 1) {
    return asciiCircleMask(localUv, vec2f(0.5, 0.76), 0.06, blur);
  }
  if (glyphIndex == 2) {
    let topDot = asciiCircleMask(localUv, vec2f(0.5, 0.34), 0.05, blur);
    let bottomDot = asciiCircleMask(localUv, vec2f(0.5, 0.72), 0.05, blur);
    return clamp(topDot + bottomDot, 0.0, 1.0);
  }
  if (glyphIndex == 3) {
    return asciiBoxMask(localUv, vec2f(0.5, 0.56), vec2f(0.23, 0.05), blur);
  }
  if (glyphIndex == 4) {
    let topLine = asciiBoxMask(localUv, vec2f(0.5, 0.38), vec2f(0.23, 0.04), blur);
    let bottomLine = asciiBoxMask(localUv, vec2f(0.5, 0.66), vec2f(0.23, 0.04), blur);
    return clamp(topLine + bottomLine, 0.0, 1.0);
  }
  if (glyphIndex == 5) {
    let horizontal = asciiBoxMask(localUv, vec2f(0.5, 0.52), vec2f(0.23, 0.04), blur);
    let vertical = asciiBoxMask(localUv, vec2f(0.5, 0.52), vec2f(0.04, 0.23), blur);
    return clamp(horizontal + vertical, 0.0, 1.0);
  }
  if (glyphIndex == 6) {
    let horizontal = asciiBoxMask(localUv, vec2f(0.5, 0.52), vec2f(0.22, 0.035), blur);
    let vertical = asciiBoxMask(localUv, vec2f(0.5, 0.52), vec2f(0.035, 0.22), blur);
    let diagA = asciiLineMask(localUv, vec2f(0.22, 0.22), vec2f(0.78, 0.78), 0.03, blur);
    let diagB = asciiLineMask(localUv, vec2f(0.78, 0.22), vec2f(0.22, 0.78), 0.03, blur);
    return clamp(horizontal + vertical + diagA + diagB, 0.0, 1.0);
  }
  if (glyphIndex == 7) {
    let left = asciiBoxMask(localUv, vec2f(0.34, 0.52), vec2f(0.03, 0.26), blur);
    let right = asciiBoxMask(localUv, vec2f(0.66, 0.52), vec2f(0.03, 0.26), blur);
    let top = asciiBoxMask(localUv, vec2f(0.5, 0.36), vec2f(0.24, 0.03), blur);
    let bottom = asciiBoxMask(localUv, vec2f(0.5, 0.68), vec2f(0.24, 0.03), blur);
    return clamp(left + right + top + bottom, 0.0, 1.0);
  }
  if (glyphIndex == 8) {
    let diag = asciiLineMask(localUv, vec2f(0.18, 0.82), vec2f(0.82, 0.18), 0.03, blur);
    let topCircle = asciiRingMask(localUv, vec2f(0.3, 0.3), 0.12, 0.065, blur);
    let bottomCircle = asciiRingMask(localUv, vec2f(0.7, 0.7), 0.12, 0.065, blur);
    return clamp(diag + topCircle + bottomCircle, 0.0, 1.0);
  }

  let ring = asciiRingMask(localUv, vec2f(0.5, 0.5), 0.34, 0.19, blur);
  let inner = asciiCircleMask(localUv, vec2f(0.55, 0.49), 0.1, blur);
  let tail = asciiLineMask(localUv, vec2f(0.53, 0.52), vec2f(0.74, 0.58), 0.035, blur);
  return clamp(ring + inner + tail, 0.0, 1.0);
}

fn asciiGlyphCount(charsetKind: i32) -> i32 {
  if (charsetKind == 1) { return 6; }
  if (charsetKind == 2) { return 5; }
  if (charsetKind == 3) { return 4; }
  if (charsetKind == 4) { return 3; }
  return 10;
}

fn asciiGlyphMask(charsetKind: i32, glyphIndex: i32, localUv: vec2f, blur: f32) -> f32 {
  if (charsetKind == 0) {
    return asciiStandardMask(glyphIndex, localUv, blur);
  }
  if (charsetKind == 1) {
    let mapped = array<i32, 6>(0, 1, 3, 5, 6, 7);
    return asciiStandardMask(mapped[clamp(glyphIndex, 0, 5)], localUv, blur);
  }
  if (charsetKind == 2) {
    return asciiBlocksMask(glyphIndex, localUv);
  }
  if (charsetKind == 3) {
    if (glyphIndex <= 0) { return 0.0; }
    if (glyphIndex == 1) { return asciiCircleMask(localUv, vec2f(0.5, 0.56), 0.05, blur); }
    if (glyphIndex == 2) { return asciiCircleMask(localUv, vec2f(0.5, 0.54), 0.1, blur); }
    return asciiCircleMask(localUv, vec2f(0.5, 0.52), 0.16, blur);
  }
  if (glyphIndex <= 0) {
    return 0.0;
  }
  if (glyphIndex == 1) {
    return asciiCircleMask(localUv, vec2f(0.5, 0.58), 0.055, blur);
  }
  let diagA = asciiLineMask(localUv, vec2f(0.24, 0.24), vec2f(0.76, 0.76), 0.035, blur);
  let diagB = asciiLineMask(localUv, vec2f(0.76, 0.24), vec2f(0.24, 0.76), 0.035, blur);
  return clamp(diagA + diagB, 0.0, 1.0);
}

fn asciiGlyphIndex(brightness: f32, charsetKind: i32) -> i32 {
  let maxIndex = max(asciiGlyphCount(charsetKind) - 1, 0);
  let scaled = floor(clamp(brightness, 0.0, 1.0) * f32(maxIndex));
  return i32(clamp(scaled, 0.0, f32(maxIndex)));
}

// Sobel edge magnitude sampled at cell scale (steps = one cell), used to drive
// glyph density in edge-detection mode so glyphs trace contours instead of tone.
fn asciiEdgeStrength(centerPx: vec2f, texSize: vec2i, stepX: f32, stepY: f32) -> f32 {
  let sx = max(stepX, 1.0);
  let sy = max(stepY, 1.0);
  let tl = luminance601(asciiLoadTexel(vec2i(centerPx + vec2f(-sx, -sy)), texSize).rgb);
  let tc = luminance601(asciiLoadTexel(vec2i(centerPx + vec2f(0.0, -sy)), texSize).rgb);
  let tr = luminance601(asciiLoadTexel(vec2i(centerPx + vec2f(sx, -sy)), texSize).rgb);
  let ml = luminance601(asciiLoadTexel(vec2i(centerPx + vec2f(-sx, 0.0)), texSize).rgb);
  let mr = luminance601(asciiLoadTexel(vec2i(centerPx + vec2f(sx, 0.0)), texSize).rgb);
  let bl = luminance601(asciiLoadTexel(vec2i(centerPx + vec2f(-sx, sy)), texSize).rgb);
  let bc = luminance601(asciiLoadTexel(vec2i(centerPx + vec2f(0.0, sy)), texSize).rgb);
  let br = luminance601(asciiLoadTexel(vec2i(centerPx + vec2f(sx, sy)), texSize).rgb);
  let gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
  let gy = (bl + 2.0 * bc + br) - (tl + 2.0 * tc + tr);
  return clamp(length(vec2f(gx, gy)), 0.0, 1.0);
}

@fragment
fn asciiFragment(input: VertexOutput) -> @location(0) vec4f {
  let texSize = vec2f(params.width, params.height);
  let texSizeI = vec2i(max(i32(params.width), 1), max(i32(params.height), 1));
  let pixelPos = input.uv * texSize;
  let base = asciiLoadTexel(vec2i(pixelPos), texSizeI);
  if (base.a <= 0.0001) {
    return vec4f(0.0);
  }

  let adjustedBase = asciiAdjustColor(base.rgb, params.contrast, params.brightness);
  let background = mix(params.bgColor.rgb, adjustedBase, params.originalOpacity);

  let charAspect = max(0.25, 0.6 + params.letterSpacing * 0.05);
  let cellWidth = max(params.fontSize * charAspect, 1.0);
  let cellHeight = max(params.fontSize * max(params.lineHeight, 0.25), 1.0);
  let cols = max(1.0, floor(params.width / cellWidth));
  let rows = max(1.0, floor(params.height / cellHeight));
  let gridSize = vec2f(cols * cellWidth, rows * cellHeight);
  let origin = (texSize - gridSize) * 0.5;

  let transparent = params.transparentBg >= 0.5;

  if (
    pixelPos.x < origin.x ||
    pixelPos.y < origin.y ||
    pixelPos.x >= origin.x + gridSize.x ||
    pixelPos.y >= origin.y + gridSize.y
  ) {
    // Border (grid letterboxing): no glyphs here. Transparent mode shows only the
    // original at its opacity; opaque mode shows the filled background.
    if (transparent) {
      return vec4f(adjustedBase, base.a * params.originalOpacity);
    }
    return vec4f(background, base.a);
  }

  let gridPos = (pixelPos - origin) / vec2f(cellWidth, cellHeight);
  let cell = floor(gridPos);
  let localUv = fract(gridPos);
  let samplePos = origin + (cell + vec2f(0.5)) * vec2f(cellWidth, cellHeight);
  let sampleColor = asciiLoadTexel(vec2i(samplePos), texSizeI);
  let adjustedSample = asciiAdjustColor(sampleColor.rgb, params.contrast, params.brightness);

  // Glyph density is driven by tone, or by edge magnitude in edge-detection mode.
  var density = luminance601(adjustedSample);
  if (params.edgeDetect >= 0.5) {
    density = asciiEdgeStrength(samplePos, texSizeI, cellWidth, cellHeight);
  }
  if (params.invert >= 0.5) {
    density = 1.0 - density;
  }

  // Atlas charsets (glyphCount > 0) sample real glyphs; otherwise fall back to
  // the procedural mask shapes of the legacy charsets.
  var mask = 0.0;
  if (params.glyphCount > 0.5) {
    let n = i32(params.glyphCount + 0.5);
    let gi = clamp(i32(floor(density * f32(n))), 0, n - 1);
    let lx = clamp(localUv.x, 0.04, 0.96);
    let atlasUv = vec2f((f32(gi) + lx) / f32(n), localUv.y);
    mask = textureSampleLevel(asciiAtlas, texSampler, atlasUv, 0.0).a;
  } else {
    let charsetKind = i32(params.charsetKind + 0.5);
    let glyphIndex = asciiGlyphIndex(density, charsetKind);
    let blur = max(0.5 / min(cellWidth, cellHeight), 0.002);
    mask = asciiGlyphMask(charsetKind, glyphIndex, localUv, blur);
  }

  var glyphColor = params.textColor.rgb;
  if (params.matchSourceColor >= 0.5) {
    glyphColor = asciiApplySaturation(adjustedSample, params.saturation);
  }

  let inkAlpha = clamp(mask * params.asciiOpacity, 0.0, 1.0);

  if (transparent) {
    // Composite glyph ink over the (optional) original underlay over transparency.
    let underA = params.originalOpacity * (1.0 - inkAlpha);
    let outA = inkAlpha + underA;
    let outRGB = (glyphColor * inkAlpha + adjustedBase * underA) / max(outA, 0.0001);
    return vec4f(outRGB, base.a * outA);
  }

  let color = mix(background, glyphColor, inkAlpha);
  return vec4f(color, base.a);
}`,params:{charSet:{type:`select`,label:`Character Set`,default:`ascii`,options:[{value:`ascii`,label:`ASCII Ramp`},{value:`dense`,label:`Dense`},{value:`binary`,label:`Binary`},{value:`symbols`,label:`Symbols`},{value:`custom`,label:`Custom`},{value:`standard`,label:`Standard (shapes)`},{value:`simple`,label:`Simple (shapes)`},{value:`blocks`,label:`Blocks (shapes)`},{value:`dots`,label:`Dots (shapes)`},{value:`minimal`,label:`Minimal (shapes)`}]},customChars:{type:`text`,label:`Custom Characters`,default:`FREECUT 01`,visibleWhen:e=>e.charSet===`custom`},font:{type:`select`,label:`Font`,default:`monospace`,options:[{value:`monospace`,label:`Monospace`},{value:`courier`,label:`Courier`},{value:`consolas`,label:`Consolas`},{value:`lucida`,label:`Lucida Console`}],visibleWhen:e=>dr(e.charSet??`ascii`,e.customChars??``)!==null},fontSize:{type:`number`,label:`Font Size`,default:8,min:4,max:24,step:1,animatable:!0},letterSpacing:{type:`number`,label:`Letter Spacing`,default:0,min:-2,max:5,step:.1,animatable:!0},lineHeight:{type:`number`,label:`Line Height`,default:1,min:.5,max:2,step:.1,animatable:!0},matchSourceColor:{type:`boolean`,label:`Match Source Color`,default:!0},textColor:{type:`color`,label:`Text Color`,default:`#ffffff`,animatable:!0,visibleWhen:e=>e.matchSourceColor!==!0},bgColor:{type:`color`,label:`Background`,default:`#0a0a0f`,animatable:!0,visibleWhen:e=>e.transparentBg!==!0},transparentBg:{type:`boolean`,label:`Transparent Background`,default:!1},edgeDetect:{type:`boolean`,label:`Edge Detection`,default:!1},colorSaturation:{type:`number`,label:`Saturation`,default:100,min:0,max:200,step:1,animatable:!0,visibleWhen:e=>e.matchSourceColor===!0},asciiOpacity:{type:`number`,label:`ASCII Opacity`,default:100,min:0,max:100,step:1,animatable:!0},originalOpacity:{type:`number`,label:`Original Opacity`,default:0,min:0,max:100,step:1,animatable:!0},contrast:{type:`number`,label:`Contrast`,default:100,min:50,max:200,step:1,animatable:!0},brightness:{type:`number`,label:`Brightness`,default:0,min:-100,max:100,step:1,animatable:!0},invert:{type:`boolean`,label:`Invert`,default:!1}},packUniforms:(e,t,n)=>{let r=M(e.textColor??`#ffffff`,[1,1,1,1]),i=M(e.bgColor??`#0a0a0f`,[10/255,10/255,15/255,1]),a=dr(e.charSet??`ascii`,e.customChars??``),o=a?[...a].length:0;return new Float32Array([e.fontSize??8,e.letterSpacing??0,e.lineHeight??1,cr[e.charSet]??cr.standard??0,e.matchSourceColor===!1?0:1,+(e.invert===!0),(e.asciiOpacity??100)/100,(e.originalOpacity??0)/100,(e.contrast??100)/100,(e.brightness??0)/255,(e.colorSaturation??100)/100,t,n,+(e.transparentBg===!0),+(e.edgeDetect===!0),o,r[0],r[1],r[2],r[3],i[0],i[1],i[2],i[3]])},dataTexture:{dimension:`2d`,key:e=>{let t=dr(e.charSet??`ascii`,e.customChars??``);return t?`${t}|${e.font??`monospace`}`:``},build:e=>{let t=dr(e.charSet??`ascii`,e.customChars??``);return t?fr(t,e.font??`monospace`):{width:1,height:1,depth:1,data:new Uint8Array([0,0,0,0])}}}},hr={id:`gpu-threshold`,name:`Threshold`,category:`stylize`,entryPoint:`thresholdFragment`,uniformSize:16,shader:`
struct ThresholdParams { level: f32, _p1: f32, _p2: f32, _p3: f32 };
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: ThresholdParams;
@fragment
fn thresholdFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let luma = luminance(color.rgb);
  let result = select(0.0, 1.0, luma > params.level);
  return vec4f(vec3f(result), color.a);
}`,params:{level:{type:`number`,label:`Level`,default:.5,min:0,max:1,step:.01,animatable:!0}},packUniforms:e=>new Float32Array([e.level??.5,0,0,0])},gr={id:`gpu-vhs`,name:`VHS`,category:`stylize`,entryPoint:`vhsFragment`,uniformSize:32,shader:`
struct VhsParams {
  bleed: f32, waviness: f32, noise: f32, scanline: f32,
  time: f32, width: f32, height: f32, pad: f32
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: VhsParams;
@fragment
fn vhsFragment(input: VertexOutput) -> @location(0) vec4f {
  let t = params.time;
  var uv = input.uv;

  // horizontal tracking wobble (sin-based, stable at any phase)
  let wave = (sin(uv.y * 120.0 + t * 5.0) + sin(uv.y * 17.0 - t * 2.3)) * 0.5;
  uv.x = uv.x + wave * params.waviness * 0.015;

  // occasional tracking-band jump. Wrap every time-derived term before it feeds
  // hash() — the sin()-based hash collapses to a constant once the unbounded
  // (time * speed) seed grows large, killing the jumps over a session / at speed.
  let bandScroll = (t * 0.7) - floor((t * 0.7) / 64.0) * 64.0;
  let jumpStep = floor(t * 3.0) - floor(floor(t * 3.0) / 64.0) * 64.0;
  let bandId = floor(uv.y * 6.0 + bandScroll);
  let bandHit = step(0.92, hash(vec2f(bandId, jumpStep)));
  uv.x = uv.x + bandHit * (hash(vec2f(bandId, 7.0)) - 0.5) * 0.06;

  // chroma bleed (luma/chroma drift)
  let off = params.bleed * 0.012;
  let r = textureSample(inputTex, texSampler, vec2f(uv.x + off, uv.y)).r;
  let g = textureSample(inputTex, texSampler, uv).g;
  let b = textureSample(inputTex, texSampler, vec2f(uv.x - off, uv.y)).b;
  let a = textureSample(inputTex, texSampler, uv).a;
  var rgb = vec3f(r, g, b);

  // scanlines
  let sl = 0.82 + 0.18 * sin(input.position.y * PI);
  rgb = mix(rgb, rgb * sl, clamp(params.scanline, 0.0, 1.0));

  // tape noise — wrap the (unbounded) time addends so the per-pixel seed stays
  // bounded and the noise doesn't go static after ~30min of playback.
  let tnx = (t * 120.0) - floor((t * 120.0) / 512.0) * 512.0;
  let tny = (t * 60.0) - floor((t * 60.0) / 512.0) * 512.0;
  let n = hash(uv * vec2f(params.width, params.height) * 0.5 + vec2f(tnx, tny)) - 0.5;
  rgb = rgb + n * params.noise * 0.5;

  return vec4f(clamp(rgb, vec3f(0.0), vec3f(1.0)), a);
}`,params:{bleed:{type:`number`,label:`Chroma Bleed`,default:.4,min:0,max:2,step:.01,animatable:!0},waviness:{type:`number`,label:`Tracking`,default:.3,min:0,max:2,step:.01,animatable:!0},noise:{type:`number`,label:`Tape Noise`,default:.25,min:0,max:1,step:.01,animatable:!0},scanline:{type:`number`,label:`Scanlines`,default:.35,min:0,max:1,step:.01,animatable:!0},speed:{type:`number`,label:`Speed`,default:1,min:0,max:4,step:.1,animatable:!1}},packUniforms:(e,t,n,r=0)=>new Float32Array([e.bleed??.4,e.waviness??.3,e.noise??.25,e.scanline??.35,r*(e.speed??1),t,n,0])},_r={id:`gpu-ink`,name:`Ink`,category:`stylize`,entryPoint:`inkFragment`,uniformSize:64,shader:`
struct InkParams {
  strength: f32, spacing: f32, thickness: f32, edgeStrength: f32,
  tone: f32, width: f32, height: f32, _pad0: f32,
  inkR: f32, inkG: f32, inkB: f32,
  paperR: f32, paperG: f32, paperB: f32,
  _pad1: f32, _pad2: f32,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: InkParams;

// Coverage of a single hatch-line set at \`angle\`, in screen-space pixels.
// Returns 1 on a line, fading to 0 between lines (smoothstep gives spatial AA).
fn inkHatch(p: vec2f, angle: f32, spacing: f32, thickness: f32) -> f32 {
  let s = sin(angle);
  let c = cos(angle);
  let coord = p.x * c - p.y * s;
  let m = coord - floor(coord / spacing) * spacing;
  let d = min(m, spacing - m);
  return 1.0 - smoothstep(thickness * 0.5, thickness * 0.5 + 1.0, d);
}

// A hatch layer that fades in as tone drops below \`hi\` (over a soft window) so
// the four tonal bands blend smoothly instead of popping on gradients.
fn inkLayer(p: vec2f, angle: f32, spacing: f32, thickness: f32, lum: f32, hi: f32) -> f32 {
  let w = 1.0 - smoothstep(hi - 0.15, hi, lum);
  return inkHatch(p, angle, spacing, thickness) * w;
}

@fragment
fn inkFragment(input: VertexOutput) -> @location(0) vec4f {
  let src = textureSample(inputTex, texSampler, input.uv);
  let texel = vec2f(1.0 / params.width, 1.0 / params.height);

  // Sobel magnitude → contour outlines.
  let tl = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(-texel.x, -texel.y)).rgb);
  let t  = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(0.0, -texel.y)).rgb);
  let tr = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(texel.x, -texel.y)).rgb);
  let l  = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(-texel.x, 0.0)).rgb);
  let r  = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(texel.x, 0.0)).rgb);
  let bl = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(-texel.x, texel.y)).rgb);
  let b  = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(0.0, texel.y)).rgb);
  let br = luminance(textureSample(inputTex, texSampler, input.uv + vec2f(texel.x, texel.y)).rgb);
  let gx = -tl - 2.0 * l - bl + tr + 2.0 * r + br;
  let gy = -tl - 2.0 * t - tr + bl + 2.0 * b + br;
  let edge = clamp(sqrt(gx * gx + gy * gy) * params.edgeStrength, 0.0, 1.0);

  let lum = clamp(luminance(src.rgb) * params.tone, 0.0, 1.0);
  let p = input.uv * vec2f(params.width, params.height);
  let sp = max(params.spacing, 1.0);
  let th = params.thickness;

  var hatch = 0.0;
  hatch = max(hatch, inkLayer(p, 0.7854, sp, th, lum, 0.85));   // 45°
  hatch = max(hatch, inkLayer(p, -0.7854, sp, th, lum, 0.65));  // -45°
  hatch = max(hatch, inkLayer(p, 0.0, sp, th, lum, 0.45));      // horizontal
  hatch = max(hatch, inkLayer(p, 1.5708, sp, th, lum, 0.25));   // vertical

  let inkAmt = clamp(max(hatch, edge) * params.strength, 0.0, 1.0);
  let paper = vec3f(params.paperR, params.paperG, params.paperB);
  let inkColor = vec3f(params.inkR, params.inkG, params.inkB);
  return vec4f(mix(paper, inkColor, inkAmt), src.a);
}`,params:{strength:{type:`number`,label:`Ink Amount`,default:1,min:0,max:1,step:.01,animatable:!0},spacing:{type:`number`,label:`Line Spacing`,default:6,min:2,max:24,step:.5,animatable:!0},thickness:{type:`number`,label:`Line Width`,default:1.2,min:.5,max:4,step:.1,animatable:!0},edgeStrength:{type:`number`,label:`Outline`,default:1.5,min:0,max:5,step:.1,animatable:!0},tone:{type:`number`,label:`Shading`,default:1,min:.2,max:2.5,step:.05,animatable:!0},inkColor:{type:`color`,label:`Ink`,default:`#141414`,animatable:!0},paperColor:{type:`color`,label:`Paper`,default:`#f4f1e8`,animatable:!0}},packUniforms:(e,t,n)=>{let r=M(e.inkColor??`#141414`,[.08,.08,.08,1]),i=M(e.paperColor??`#f4f1e8`,[.96,.95,.91,1]);return new Float32Array([e.strength??1,e.spacing??6,e.thickness??1.2,e.edgeStrength??1.5,e.tone??1,t,n,0,r[0],r[1],r[2],i[0],i[1],i[2],0,0])}},vr={id:`gpu-pixel-sort`,name:`Pixel Sort (Streak)`,category:`stylize`,entryPoint:`pixelSortFragment`,uniformSize:32,shader:`
struct PixelSortParams {
  dirX: f32, dirY: f32, low: f32, high: f32,
  length: f32, order: f32, width: f32, height: f32,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: PixelSortParams;

// Statically-bounded scan cap keeps the loop compilable and its cost bounded;
// the animatable \`length\` param clamps the effective steps below this ceiling.
const PS_MAX_STEPS: i32 = 512;

// Sort key: carry the brightest value (order>0.5) or the darkest (order<=0.5).
fn psKey(lum: f32, order: f32) -> f32 {
  return select(-lum, lum, order > 0.5);
}

@fragment
fn pixelSortFragment(input: VertexOutput) -> @location(0) vec4f {
  let src = textureSample(inputTex, texSampler, input.uv);
  let lum0 = luminance(src.rgb);

  // Pixels outside the brightness band are left untouched — only masked spans
  // are sorted (the classic pixel-sort threshold behaviour).
  if (lum0 < params.low || lum0 > params.high) {
    return src;
  }

  let texel = vec2f(1.0 / params.width, 1.0 / params.height);
  let stepUv = vec2f(params.dirX, params.dirY) * texel;
  let maxN = i32(clamp(params.length, 1.0, f32(PS_MAX_STEPS)));

  var bestKey = psKey(lum0, params.order);
  var bestColor = src.rgb;

  for (var i: i32 = 1; i <= PS_MAX_STEPS; i = i + 1) {
    if (i > maxN) { break; }
    let uv = input.uv + stepUv * f32(i);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { break; }
    let s = textureSampleLevel(inputTex, texSampler, uv, 0.0);
    let l = luminance(s.rgb);
    if (l < params.low || l > params.high) { break; } // span boundary
    let k = psKey(l, params.order);
    if (k > bestKey) {
      bestKey = k;
      bestColor = s.rgb;
    }
  }
  return vec4f(bestColor, src.a);
}`,params:{direction:{type:`select`,label:`Direction`,default:`right`,options:[{value:`right`,label:`Right`},{value:`left`,label:`Left`},{value:`down`,label:`Down`},{value:`up`,label:`Up`}]},order:{type:`select`,label:`Carry`,default:`bright`,options:[{value:`bright`,label:`Bright streaks`},{value:`dark`,label:`Dark streaks`}]},low:{type:`number`,label:`Threshold Low`,default:.25,min:0,max:1,step:.01,animatable:!0},high:{type:`number`,label:`Threshold High`,default:1,min:0,max:1,step:.01,animatable:!0},length:{type:`number`,label:`Length`,default:60,min:2,max:400,step:1,quality:!0}},packUniforms:(e,t,n)=>{let r=e.direction??`right`,i=1,a=0;return r===`left`?(i=-1,a=0):r===`down`?(i=0,a=1):r===`up`&&(i=0,a=-1),new Float32Array([i,a,e.low??.25,e.high??1,e.length??60,e.order===`dark`?0:1,t,n])}},yr={id:`gpu-pixel-sort-hq`,name:`Pixel Sort`,category:`stylize`,entryPoint:`pixelSortHqMain`,uniformSize:32,compute:{dispatch:(e,t)=>[Math.ceil(e/8),Math.ceil(t/8),1]},shader:`
struct PixelSortHqParams {
  low: f32, high: f32, vertical: f32, descending: f32,
  width: f32, height: f32, _p0: f32, _p1: f32,
};
@group(0) @binding(0) var inputTex: texture_2d<f32>;
@group(0) @binding(1) var outputTex: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(2) var<uniform> params: PixelSortHqParams;

fn psInBand(l: f32) -> bool {
  return l >= params.low && l <= params.high;
}

// Luminance at an axis index \`i\` (perpendicular coordinate fixed at \`perp\`).
fn psLumAt(i: i32, perp: i32, vertical: bool) -> f32 {
  let c = select(vec2i(i, perp), vec2i(perp, i), vertical);
  return luminance(textureLoad(inputTex, c, 0).rgb);
}

@compute @workgroup_size(8, 8, 1)
fn pixelSortHqMain(@builtin(global_invocation_id) gid: vec3u) {
  let W = i32(params.width);
  let H = i32(params.height);
  let x = i32(gid.x);
  let y = i32(gid.y);
  if (x >= W || y >= H) { return; }

  let selfColor = textureLoad(inputTex, vec2i(x, y), 0);
  let selfLum = luminance(selfColor.rgb);

  // Pixels outside the brightness band stay exactly where they are.
  if (!psInBand(selfLum)) {
    textureStore(outputTex, vec2i(x, y), selfColor);
    return;
  }

  let vertical = params.vertical > 0.5;
  let axisLen = select(W, H, vertical);
  let perp = select(y, x, vertical);
  let pos = select(x, y, vertical);

  // Grow the contiguous masked span [s, e] that contains this pixel.
  var s = pos;
  loop {
    if (s == 0) { break; }
    if (!psInBand(psLumAt(s - 1, perp, vertical))) { break; }
    s = s - 1;
  }
  var e = pos;
  loop {
    if (e == axisLen - 1) { break; }
    if (!psInBand(psLumAt(e + 1, perp, vertical))) { break; }
    e = e + 1;
  }

  // Rank = count of span pixels that sort before this one. Equal luminances are
  // ordered by original index so ranks are unique across the span (a bijection
  // onto [s, e]) — every destination texel receives exactly one writer.
  var rank = 0;
  for (var i = s; i <= e; i = i + 1) {
    if (i == pos) { continue; }
    let li = psLumAt(i, perp, vertical);
    if (li < selfLum || (li == selfLum && i < pos)) {
      rank = rank + 1;
    }
  }

  // Ascending places the darkest at \`s\`; descending flips the span end-for-end.
  let dstIndex = select(s + rank, e - rank, params.descending > 0.5);
  let outCoord = select(vec2i(dstIndex, perp), vec2i(perp, dstIndex), vertical);
  textureStore(outputTex, outCoord, selfColor);
}`,params:{orientation:{type:`select`,label:`Orientation`,default:`horizontal`,options:[{value:`horizontal`,label:`Horizontal`},{value:`vertical`,label:`Vertical`}]},order:{type:`select`,label:`Order`,default:`ascending`,options:[{value:`ascending`,label:`Dark → Bright`},{value:`descending`,label:`Bright → Dark`}]},low:{type:`number`,label:`Threshold Low`,default:.25,min:0,max:1,step:.01,animatable:!0},high:{type:`number`,label:`Threshold High`,default:.9,min:0,max:1,step:.01,animatable:!0}},packUniforms:(e,t,n)=>new Float32Array([e.low??.25,e.high??.9,+(e.orientation===`vertical`),+(e.order===`descending`),t,n,0,0])};var br=/* @__PURE__ */ e({chromaKey:()=>xr});const xr={id:`gpu-chroma-key`,name:`Chroma Key`,category:`keying`,entryPoint:`chromaKeyFragment`,uniformSize:32,shader:`
struct ChromaKeyParams {
  keyR: f32, keyG: f32, keyB: f32, tolerance: f32,
  softness: f32, spillSuppression: f32, _p1: f32, _p2: f32,
};
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: ChromaKeyParams;

fn rgb2ycbcr(rgb: vec3f) -> vec3f {
  let y = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
  let cb = 0.564 * (rgb.b - y);
  let cr = 0.713 * (rgb.r - y);
  return vec3f(y, cb, cr);
}

@fragment
fn chromaKeyFragment(input: VertexOutput) -> @location(0) vec4f {
  let color = textureSample(inputTex, texSampler, input.uv);
  let keyColor = vec3f(params.keyR, params.keyG, params.keyB);
  let colorYCbCr = rgb2ycbcr(color.rgb);
  let keyYCbCr = rgb2ycbcr(keyColor);
  let cbcrDist = length(colorYCbCr.yz - keyYCbCr.yz);
  let innerTolerance = params.tolerance;
  let outerTolerance = params.tolerance + params.softness;
  var alpha = smoothstep(innerTolerance, outerTolerance, cbcrDist);
  var finalColor = color.rgb;
  if (params.spillSuppression > 0.0) {
    if (params.keyG > params.keyR && params.keyG > params.keyB) {
      let spillAmount = max(0.0, finalColor.g - max(finalColor.r, finalColor.b)) * params.spillSuppression;
      finalColor.g -= spillAmount;
      finalColor.r += spillAmount * 0.5;
      finalColor.b += spillAmount * 0.5;
    } else if (params.keyB > params.keyR && params.keyB > params.keyG) {
      let spillAmount = max(0.0, finalColor.b - max(finalColor.r, finalColor.g)) * params.spillSuppression;
      finalColor.b -= spillAmount;
      finalColor.r += spillAmount * 0.5;
      finalColor.g += spillAmount * 0.5;
    }
  }
  return vec4f(finalColor, color.a * alpha);
}`,params:{keyColor:{type:`select`,label:`Key Color`,default:`green`,options:[{value:`green`,label:`Green Screen`},{value:`blue`,label:`Blue Screen`}]},tolerance:{type:`number`,label:`Tolerance`,default:.2,min:0,max:1,step:.01,animatable:!0},softness:{type:`number`,label:`Edge Softness`,default:.1,min:0,max:.5,step:.01,animatable:!0},spillSuppression:{type:`number`,label:`Spill Suppression`,default:.5,min:0,max:1,step:.01,animatable:!0}},packUniforms:e=>{let t=0,n=1,r=0;return e.keyColor===`blue`&&(t=0,n=0,r=1),new Float32Array([t,n,r,e.tolerance??.2,e.softness??.1,e.spillSuppression??.5,0,0])}},Sr=/* @__PURE__ */ new Map,Cr={color:[],blur:[],distort:[],stylize:[],keying:[]};function wr(e){return typeof e==`object`&&!!e&&`id`in e&&`name`in e&&`category`in e&&`shader`in e&&`entryPoint`in e&&`packUniforms`in e}function Tr(e){Object.values(e).forEach(e=>{wr(e)&&(Sr.set(e.id,e),Cr[e.category]?.push(e))})}Tr(Gt),Tr(yn),Tr(Sn),Tr(On),Tr(Hn),Tr(br);function Er(e){return Sr.get(e)}function Dr(){return n(`EffectsPipeline`)}const Or=vt,kr=`
${Or}
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var inputTex: texture_2d<f32>;
@fragment
fn blitFragment(input: VertexOutput) -> @location(0) vec4f {
  // Effect textures carry straight (non-premultiplied) alpha, but the output
  // canvas is configured alphaMode:'premultiplied'. Premultiply here so that a
  // pixel an effect left with colour at alpha 0 (e.g. a gradient map over a
  // transparent Lottie) reads as fully transparent instead of leaking that
  // colour over the layers below. Opaque pixels (a = 1) are unchanged.
  let c = textureSample(inputTex, texSampler, input.uv);
  return vec4f(c.rgb * c.a, c.a);
}
`,Ar=/* @__PURE__ */ new Map([[`gpu-brightness`,1],[`gpu-contrast`,2],[`gpu-exposure`,3],[`gpu-hue-shift`,4],[`gpu-invert`,5],[`gpu-levels`,6],[`gpu-saturation`,7],[`gpu-temperature`,8],[`gpu-grayscale`,9],[`gpu-sepia`,10],[`gpu-vibrance`,11],[`gpu-posterize`,12],[`gpu-threshold`,13]]);function jr(e,t){if(!t)return e.map(e=>({kind:`single`,effect:e}));let n=[];for(let t=0;t<e.length;){if(!Ar.has(e[t].type)){n.push({kind:`single`,effect:e[t]}),t++;continue}let r=t;for(;t<e.length&&t-r<12&&Ar.has(e[t].type);)t++;let i=e.slice(r,t);i.length>1?n.push({kind:`color-batch`,effects:i}):n.push({kind:`single`,effect:i[0]})}return n}const Mr=`
${Or}
@group(0) @binding(0) var texSampler: sampler;
@group(0) @binding(1) var videoTex: texture_external;
@group(0) @binding(2) var<uniform> destRect: vec4f;
@fragment
fn importFragment(input: VertexOutput) -> @location(0) vec4f {
  let uv = input.uv;
  let r = destRect;
  if (uv.x < r.x || uv.x > r.z || uv.y < r.y || uv.y > r.w) {
    return vec4f(0.0);
  }
  let videoUv = (uv - r.xy) / (r.zw - r.xy);
  return textureSampleBaseClampToEdge(videoTex, texSampler, videoUv);
}
`;function Nr(e){if(e instanceof HTMLVideoElement)return{width:e.videoWidth,height:e.videoHeight};if(typeof VideoFrame<`u`&&e instanceof VideoFrame)return{width:e.displayWidth,height:e.displayHeight};if(e instanceof HTMLImageElement)return{width:e.naturalWidth,height:e.naturalHeight};let t=e;return{width:t.width,height:t.height}}var Pr=class e{static sharedPipelineState=/* @__PURE__ */ new WeakMap;device;format;pipelines=/* @__PURE__ */ new Map;bindGroupLayouts=/* @__PURE__ */ new Map;computePipelines=/* @__PURE__ */ new Map;computeBindGroupLayouts=/* @__PURE__ */ new Map;sampler;blitPipeline=null;blitBindGroupLayout=null;importPipeline=null;importBindGroupLayout=null;importUniformBuffer=null;colorBatchPipeline=null;colorBatchBindGroupLayout=null;pingTexture=null;pongTexture=null;texW=0;texH=0;initialized=!1;uniformBuffers=[];pingView=null;pongView=null;effectBindGroupCache=/* @__PURE__ */ new Map;dataTextureCache=/* @__PURE__ */ new Map;blitBindGroupPing=null;blitBindGroupPong=null;outputCanvas=null;outputCtx=null;outputW=0;outputH=0;poolMode=!1;outputPool=[];batchIndex=0;constructor(e){this.device=e,this.format=navigator.gpu.getPreferredCanvasFormat(),this.sampler=e.createSampler({magFilter:`linear`,minFilter:`linear`})}static _cachedDevice=null;static _devicePromise=null;static async requestCachedDevice(){return e._cachedDevice?e._cachedDevice:(e._devicePromise||=(async()=>{if(typeof navigator>`u`||!navigator.gpu)return null;try{let t=await navigator.gpu.requestAdapter();if(!t)return null;let n=await t.requestDevice();return e._cachedDevice=n,n.lost.then(()=>{e._cachedDevice===n&&(e._cachedDevice=null)}),n}catch{return null}finally{e._devicePromise=null}})(),e._devicePromise)}static async create(){let t=await e.requestCachedDevice();if(!t)return null;try{let n=new e(t);return await n.createPipelines(),n}catch{return null}}async createPipelines(){if(this.initialized)return;let t=e.sharedPipelineState.get(this.device);if(t){this.pipelines=new Map(t.pipelines),this.bindGroupLayouts=new Map(t.bindGroupLayouts),this.computePipelines=new Map(t.computePipelines),this.computeBindGroupLayouts=new Map(t.computeBindGroupLayouts),this.blitPipeline=t.blitPipeline,this.blitBindGroupLayout=t.blitBindGroupLayout,this.importPipeline=t.importPipeline,this.importBindGroupLayout=t.importBindGroupLayout,this.colorBatchPipeline=t.colorBatchPipeline,this.colorBatchBindGroupLayout=t.colorBatchBindGroupLayout,this.initialized=!0;return}this.createBlitPipeline(),this.createImportExternalPipeline(),this.createColorBatchPipeline();for(let[e,t]of Sr)t.compute?this.createComputeEffectPipeline(e,t):this.createEffectPipeline(e,t);e.sharedPipelineState.set(this.device,{pipelines:new Map(this.pipelines),bindGroupLayouts:new Map(this.bindGroupLayouts),computePipelines:new Map(this.computePipelines),computeBindGroupLayouts:new Map(this.computeBindGroupLayouts),blitPipeline:this.blitPipeline,blitBindGroupLayout:this.blitBindGroupLayout,importPipeline:this.importPipeline,importBindGroupLayout:this.importBindGroupLayout,colorBatchPipeline:this.colorBatchPipeline,colorBatchBindGroupLayout:this.colorBatchBindGroupLayout}),this.initialized=!0}createBlitPipeline(){let e=this.device.createShaderModule({label:`blit`,code:kr});this.blitBindGroupLayout=this.device.createBindGroupLayout({label:`blit-layout`,entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}}]}),this.blitPipeline=this.device.createRenderPipeline({label:`blit-pipeline`,layout:this.device.createPipelineLayout({bindGroupLayouts:[this.blitBindGroupLayout]}),vertex:{module:e,entryPoint:`vertexMain`},fragment:{module:e,entryPoint:`blitFragment`,targets:[{format:this.format}]},primitive:{topology:`triangle-list`}})}createImportExternalPipeline(){try{let e=this.device.createShaderModule({label:`import-external`,code:Mr});this.importBindGroupLayout=this.device.createBindGroupLayout({label:`import-external-layout`,entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,externalTexture:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:`uniform`}}]}),this.importPipeline=this.device.createRenderPipeline({label:`import-external-pipeline`,layout:this.device.createPipelineLayout({bindGroupLayouts:[this.importBindGroupLayout]}),vertex:{module:e,entryPoint:`vertexMain`},fragment:{module:e,entryPoint:`importFragment`,targets:[{format:`rgba8unorm`}]},primitive:{topology:`triangle-list`}}),this.importUniformBuffer=this.device.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})}catch{this.importPipeline=null,this.importBindGroupLayout=null,this.importUniformBuffer=null}}createColorBatchPipeline(){try{let e=this.device.createShaderModule({label:`effect-inline-color-batch`,code:`${yt}\n
struct ColorOp {
  header: vec4u,
  values0: vec4f,
  values1: vec4f,
};
struct ColorBatchParams {
  header: vec4u,
  ops: array<ColorOp, 12>,
};
@group(0) @binding(0) var colorBatchSampler: sampler;
@group(0) @binding(1) var colorBatchInput: texture_2d<f32>;
@group(0) @binding(2) var<uniform> colorBatch: ColorBatchParams;

@fragment
fn colorBatchFragment(input: VertexOutput) -> @location(0) vec4f {
  let sampled = textureSample(colorBatchInput, colorBatchSampler, input.uv);
  var color = sampled.rgb;
  for (var index = 0u; index < 12u; index += 1u) {
    if (index < colorBatch.header.x) {
      let op = colorBatch.ops[index];
      if (op.header.x == 1u) {
        color = color + vec3f(op.values0.x);
      } else if (op.header.x == 2u) {
        color = (color - vec3f(0.5)) * op.values0.x + vec3f(0.5);
      } else if (op.header.x == 3u) {
        color = color * pow(2.0, op.values0.x) + vec3f(op.values0.y);
        color = pow(max(color, vec3f(0.0)), vec3f(1.0 / op.values0.z));
      } else if (op.header.x == 4u) {
        var hsv = rgb2hsv(color);
        hsv.x = fract(op.values0.x + op.values0.z * op.values0.w + hsv.x * op.values0.y);
        color = hsv2rgb(hsv);
      } else if (op.header.x == 5u) {
        color = vec3f(1.0) - color;
      } else if (op.header.x == 6u) {
        color = (color - vec3f(op.values0.x)) / (op.values0.y - op.values0.x);
        color = clamp(color, vec3f(0.0), vec3f(1.0));
        color = pow(color, vec3f(1.0 / op.values0.z));
        color = mix(vec3f(op.values0.w), vec3f(op.values1.x), color);
      } else if (op.header.x == 7u) {
        let gray = luminance601(color);
        color = mix(vec3f(gray), color, op.values0.x);
      } else if (op.header.x == 8u) {
        color.r += op.values0.x * 0.1;
        color.b -= op.values0.x * 0.1;
        color.g -= op.values0.y * 0.1;
        color.r += op.values0.y * 0.05;
        color.b += op.values0.y * 0.05;
      } else if (op.header.x == 9u) {
        color = mix(color, vec3f(luminance601(color)), op.values0.x);
      } else if (op.header.x == 10u) {
        let sepia = vec3f(
          dot(color, vec3f(0.393, 0.769, 0.189)),
          dot(color, vec3f(0.349, 0.686, 0.168)),
          dot(color, vec3f(0.272, 0.534, 0.131))
        );
        color = mix(color, sepia, op.values0.x);
      } else if (op.header.x == 11u) {
        let maxChannel = max(max(color.r, color.g), color.b);
        let minChannel = min(min(color.r, color.g), color.b);
        let saturation = (maxChannel - minChannel) / (maxChannel + 0.001);
        let amount = op.values0.x * (1.0 - saturation);
        color = mix(vec3f(luminance601(color)), color, 1.0 + amount);
      } else if (op.header.x == 12u) {
        let levels = max(op.values0.x, 2.0);
        color = floor(color * levels) / (levels - 1.0);
      } else if (op.header.x == 13u) {
        let value = select(0.0, 1.0, luminance(color) > op.values0.x);
        color = vec3f(value);
      }
      // Separate rgba8unorm passes clamp and quantize after every operation.
      color = round(clamp(color, vec3f(0.0), vec3f(1.0)) * 255.0) / 255.0;
    }
  }
  return vec4f(color, sampled.a);
}`});this.colorBatchBindGroupLayout=this.device.createBindGroupLayout({label:`effect-inline-color-batch-layout`,entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:`uniform`}}]}),this.colorBatchPipeline=this.device.createRenderPipeline({label:`effect-inline-color-batch-pipeline`,layout:this.device.createPipelineLayout({bindGroupLayouts:[this.colorBatchBindGroupLayout]}),vertex:{module:e,entryPoint:`vertexMain`},fragment:{module:e,entryPoint:`colorBatchFragment`,targets:[{format:`rgba8unorm`}]},primitive:{topology:`triangle-list`}})}catch(e){this.colorBatchPipeline=null,this.colorBatchBindGroupLayout=null,Dr().warn(`Failed to create inline color batch pipeline`,e)}}createEffectPipeline(e,t){try{let n=`${yt}\n${t.shader}`,r=this.device.createShaderModule({label:`effect-${e}`,code:n}),i=[{binding:0,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}}];t.uniformSize>0&&i.push({binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:`uniform`}}),t.dataTexture&&i.push({binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{viewDimension:t.dataTexture.dimension}});let a=this.device.createBindGroupLayout({label:`effect-${e}-layout`,entries:i});this.bindGroupLayouts.set(e,a);let o=this.device.createRenderPipeline({label:`effect-${e}-pipeline`,layout:this.device.createPipelineLayout({bindGroupLayouts:[a]}),vertex:{module:r,entryPoint:`vertexMain`},fragment:{module:r,entryPoint:t.entryPoint,targets:[{format:`rgba8unorm`}]},primitive:{topology:`triangle-list`}});this.pipelines.set(e,o)}catch(t){Dr().warn(`Failed to create pipeline for ${e}`,t)}}createComputeEffectPipeline(e,t){try{let n=`${yt}\n${t.shader}`,r=this.device.createShaderModule({label:`effect-${e}-compute`,code:n}),i=[{binding:0,visibility:GPUShaderStage.COMPUTE,texture:{sampleType:`float`}},{binding:1,visibility:GPUShaderStage.COMPUTE,storageTexture:{access:`write-only`,format:`rgba8unorm`,viewDimension:`2d`}}];t.uniformSize>0&&i.push({binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}});let a=this.device.createBindGroupLayout({label:`effect-${e}-compute-layout`,entries:i});this.computeBindGroupLayouts.set(e,a);let o=this.device.createComputePipeline({label:`effect-${e}-compute-pipeline`,layout:this.device.createPipelineLayout({bindGroupLayouts:[a]}),compute:{module:r,entryPoint:t.entryPoint}});this.computePipelines.set(e,o)}catch(t){Dr().warn(`Failed to create compute pipeline for ${e}`,t)}}ensurePingPong(e,t){if(this.pingTexture&&this.texW===e&&this.texH===t)return;this.pingTexture?.destroy(),this.pongTexture?.destroy();let n={size:{width:e,height:t},format:`rgba8unorm`,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC|GPUTextureUsage.COPY_DST};this.pingTexture=this.device.createTexture(n),this.pongTexture=this.device.createTexture(n),this.pingView=this.pingTexture.createView(),this.pongView=this.pongTexture.createView(),this.effectBindGroupCache.clear(),this.blitBindGroupPing=null,this.blitBindGroupPong=null,this.texW=e,this.texH=t}getOrUpdateDataTexture(e,t,n){let r=n.dataTexture;if(!r)return null;let i=`${e}:${t.type}`,a=r.key(t.params),o=this.dataTextureCache.get(i);if(o&&o.key===a)return o.view;let s;try{s=r.build(t.params)}catch(e){return Dr().warn(`Failed to build data texture for ${t.type}`,e),o?.view??null}let c=this.acquireDataTextureEntry(i,t.type,r,s,a,o);return this.device.queue.writeTexture({texture:c.texture},s.data,{bytesPerRow:s.width*4,rowsPerImage:s.height},{width:s.width,height:s.height,depthOrArrayLayers:s.depth}),c.view}acquireDataTextureEntry(e,t,n,r,i,a){let o=a!==void 0&&a.width===r.width&&a.height===r.height&&a.depth===r.depth;if(a&&o)return a.key=i,a;a?.texture.destroy();let s=this.device.createTexture({label:`effect-${t}-data`,size:{width:r.width,height:r.height,depthOrArrayLayers:r.depth},dimension:n.dimension===`3d`?`3d`:`2d`,format:`rgba8unorm`,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),c={key:i,texture:s,view:s.createView({dimension:n.dimension}),width:r.width,height:r.height,depth:r.depth};return this.dataTextureCache.set(e,c),this.effectBindGroupCache.clear(),c}getOrCreateUniformBuffer(e,t){let n=this.uniformBuffers[e];return n&&n.size>=t?n:(n?.destroy(),n=this.device.createBuffer({size:t,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.uniformBuffers[e]=n,this.effectBindGroupCache.clear(),n)}runEffectChain(e,t,n,r,i,a){let o=n,s=r,c=o===this.pingTexture?this.pingView:this.pongView,l=s===this.pingTexture?this.pingView:this.pongView,u=jr(t,this.colorBatchPipeline!==null&&this.colorBatchBindGroupLayout!==null);for(let t=0;t<u.length;t++){let n=u[t];if(n.kind===`color-batch`){if(!this.colorBatchPipeline||!this.colorBatchBindGroupLayout)continue;let r=/* @__PURE__ */ new ArrayBuffer(592);new Uint32Array(r,0,4)[0]=n.effects.length;for(let e=0;e<n.effects.length;e++){let t=n.effects[e],o=Ar.get(t.type),s=Er(t.type),c=16+e*48;new Uint32Array(r,c,4)[0]=o;let l=s.packUniforms(t.params,i,a,t.timelineTimeSeconds??0);l&&new Float32Array(r,c+16,8).set(l.subarray(0,8))}let u=this.getOrCreateUniformBuffer(t,592);this.device.queue.writeBuffer(u,0,r);let d=c===this.pingView?`ping`:`pong`,f=`${t}:inline-color-batch:${d}`,p=this.effectBindGroupCache.get(f);p||(p=this.device.createBindGroup({layout:this.colorBatchBindGroupLayout,entries:[{binding:0,resource:this.sampler},{binding:1,resource:c},{binding:2,resource:{buffer:u}}]}),this.effectBindGroupCache.set(f,p));let m=e.beginRenderPass({colorAttachments:[{view:l,loadOp:`clear`,storeOp:`store`}]});m.setPipeline(this.colorBatchPipeline),m.setBindGroup(0,p),m.draw(6),m.end(),[o,s]=[s,o],[c,l]=[l,c];continue}let r=n.effect,d=Er(r.type);if(!d)continue;let f=d.packUniforms(r.params,i,a,r.timelineTimeSeconds??0),p;f&&(p=this.getOrCreateUniformBuffer(t,f.byteLength),this.device.queue.writeBuffer(p,0,f.buffer));let m=c===this.pingView?`ping`:`pong`;if(d.compute){let n=this.computePipelines.get(r.type),u=this.computeBindGroupLayouts.get(r.type);if(!n||!u)continue;let f=`${t}:${r.type}:compute:${m}`,h=this.effectBindGroupCache.get(f);if(!h){let e=[{binding:0,resource:c},{binding:1,resource:l}];p&&e.push({binding:2,resource:{buffer:p}}),h=this.device.createBindGroup({layout:u,entries:e}),this.effectBindGroupCache.set(f,h)}let[g,_,v]=d.compute.dispatch(i,a),y=e.beginComputePass();y.setPipeline(n),y.setBindGroup(0,h),y.dispatchWorkgroups(g,_,v),y.end();let b=o;o=s,s=b;let x=c;c=l,l=x;continue}let h=this.pipelines.get(r.type),g=this.bindGroupLayouts.get(r.type);if(!h||!g)continue;let _=null;if(d.dataTexture&&(_=this.getOrUpdateDataTexture(t,r,d),!_))continue;let v=`${t}:${r.type}:${m}`,y=this.effectBindGroupCache.get(v);if(!y){let e=[{binding:0,resource:this.sampler},{binding:1,resource:c}];p&&e.push({binding:2,resource:{buffer:p}}),_&&e.push({binding:3,resource:_}),y=this.device.createBindGroup({layout:g,entries:e}),this.effectBindGroupCache.set(v,y)}let b=e.beginRenderPass({colorAttachments:[{view:l,loadOp:`clear`,storeOp:`store`}]});b.setPipeline(h),b.setBindGroup(0,y),b.draw(6),b.end();let x=o;o=s,s=x;let ee=c;c=l,l=ee}return o}configureCanvas(e){try{let t=e.getContext(`webgpu`);return t?(t.configure({device:this.device,format:this.format,alphaMode:`premultiplied`}),t):null}catch{return null}}beginBatch(){this.poolMode=!0,this.batchIndex=0}endBatch(){this.poolMode=!1,this.batchIndex=0}isBatching(){return this.poolMode}async waitForSubmittedWork(){await this.device.queue.onSubmittedWorkDone()}acquirePooledOutput(e,t){let n=this.outputPool[this.batchIndex];if(n){if(n.w!==e||n.h!==t){n.canvas.width=e,n.canvas.height=t;let r=this.configureCanvas(n.canvas);if(!r)return null;n.ctx=r,n.w=e,n.h=t}}else{let r=new OffscreenCanvas(e,t),i=this.configureCanvas(r);if(!i)return null;n={canvas:r,ctx:i,w:e,h:t},this.outputPool.push(n)}return this.batchIndex++,n}applyEffectsToCanvas(e,t){let n=t.filter(e=>e.enabled);if(n.length===0||!this.blitPipeline||!this.blitBindGroupLayout)return null;let r=e instanceof HTMLVideoElement?e.videoWidth:e.width,i=e instanceof HTMLVideoElement?e.videoHeight:e.height;if(r<2||i<2)return null;let a,o;if(this.poolMode){let e=this.acquirePooledOutput(r,i);if(!e)return null;a=e.canvas,o=e.ctx}else{if((!this.outputCanvas||this.outputW!==r||this.outputH!==i)&&(this.outputCanvas=new OffscreenCanvas(r,i),this.outputCtx=this.configureCanvas(this.outputCanvas),this.outputW=r,this.outputH=i),!this.outputCtx)return null;a=this.outputCanvas,o=this.outputCtx}if(this.ensurePingPong(r,i),!this.pingTexture||!this.pongTexture)return null;this.device.queue.copyExternalImageToTexture({source:e,flipY:!1},{texture:this.pingTexture},{width:r,height:i});let s=this.device.createCommandEncoder(),c=this.runEffectChain(s,n,this.pingTexture,this.pongTexture,r,i)===this.pingTexture?this.blitBindGroupPing??=this.device.createBindGroup({layout:this.blitBindGroupLayout,entries:[{binding:0,resource:this.sampler},{binding:1,resource:this.pingView}]}):this.blitBindGroupPong??=this.device.createBindGroup({layout:this.blitBindGroupLayout,entries:[{binding:0,resource:this.sampler},{binding:1,resource:this.pongView}]});return _t({device:this.device,context:o,pipeline:this.blitPipeline,bindGroup:c,encoder:s}),a}applyEffectsToTexture(e,t,n){let r=t.filter(e=>e.enabled),{width:i,height:a}=Nr(e);if(i<2||a<2||n.width!==i||n.height!==a)return!1;if(r.length===0)return this.device.queue.copyExternalImageToTexture({source:e,flipY:!1},{texture:n},{width:i,height:a}),!0;if(this.ensurePingPong(i,a),!this.pingTexture||!this.pongTexture)return!1;this.device.queue.copyExternalImageToTexture({source:e,flipY:!1},{texture:this.pingTexture},{width:i,height:a});let o=this.device.createCommandEncoder(),s=this.runEffectChain(o,r,this.pingTexture,this.pongTexture,i,a);return o.copyTextureToTexture({texture:s},{texture:n},{width:i,height:a}),this.device.queue.submit([o.finish()]),!0}applyTextureEffectsToTexture(e,t,n,r,i){let a=t.filter(e=>e.enabled);if(r<2||i<2||e.width!==r||e.height!==i||n.width!==r||n.height!==i)return!1;let o=this.device.createCommandEncoder();if(a.length===0)return o.copyTextureToTexture({texture:e},{texture:n},{width:r,height:i}),this.device.queue.submit([o.finish()]),!0;if(this.ensurePingPong(r,i),!this.pingTexture||!this.pongTexture)return!1;o.copyTextureToTexture({texture:e},{texture:this.pingTexture},{width:r,height:i});let s=this.runEffectChain(o,a,this.pingTexture,this.pongTexture,r,i);return o.copyTextureToTexture({texture:s},{texture:n},{width:r,height:i}),this.device.queue.submit([o.finish()]),!0}applyEffectsToVideo(e,t,n,r,i){let a=t.filter(e=>e.enabled);if(a.length===0||!this.importPipeline||!this.importBindGroupLayout||!this.importUniformBuffer||!this.blitPipeline||!this.blitBindGroupLayout||e.readyState<2||e.videoWidth<2)return null;let o=r,s=i;if(o<2||s<2)return null;let c,l;if(this.poolMode){let e=this.acquirePooledOutput(o,s);if(!e)return null;c=e.canvas,l=e.ctx}else{if((!this.outputCanvas||this.outputW!==o||this.outputH!==s)&&(this.outputCanvas=new OffscreenCanvas(o,s),this.outputCtx=this.configureCanvas(this.outputCanvas),this.outputW=o,this.outputH=s),!this.outputCtx)return null;c=this.outputCanvas,l=this.outputCtx}if(this.ensurePingPong(o,s),!this.pingTexture||!this.pongTexture)return null;let u;try{u=this.device.importExternalTexture({source:e})}catch{return null}let d=new Float32Array([n.x/o,n.y/s,(n.x+n.width)/o,(n.y+n.height)/s]);this.device.queue.writeBuffer(this.importUniformBuffer,0,d.buffer);let f=this.device.createCommandEncoder(),p=this.device.createBindGroup({layout:this.importBindGroupLayout,entries:[{binding:0,resource:this.sampler},{binding:1,resource:u},{binding:2,resource:{buffer:this.importUniformBuffer}}]}),m=f.beginRenderPass({colorAttachments:[{view:this.pingView,loadOp:`clear`,clearValue:{r:0,g:0,b:0,a:0},storeOp:`store`}]});m.setPipeline(this.importPipeline),m.setBindGroup(0,p),m.draw(6),m.end();let h=this.runEffectChain(f,a,this.pingTexture,this.pongTexture,o,s)===this.pingTexture?this.blitBindGroupPing??=this.device.createBindGroup({layout:this.blitBindGroupLayout,entries:[{binding:0,resource:this.sampler},{binding:1,resource:this.pingView}]}):this.blitBindGroupPong??=this.device.createBindGroup({layout:this.blitBindGroupLayout,entries:[{binding:0,resource:this.sampler},{binding:1,resource:this.pongView}]});return _t({device:this.device,context:l,pipeline:this.blitPipeline,bindGroup:h,encoder:f}),c}applyEffectsToVideoTexture(e,t,n,r,i,a){let o=t.filter(e=>e.enabled);if(!this.importPipeline||!this.importBindGroupLayout||!this.importUniformBuffer||e.readyState<2||e.videoWidth<2)return!1;let s=r,c=i;if(s<2||c<2||a.width!==s||a.height!==c||a.format!==`rgba8unorm`||(this.ensurePingPong(s,c),!this.pingTexture||!this.pongTexture))return!1;let l;try{l=this.device.importExternalTexture({source:e})}catch{return!1}let u=new Float32Array([n.x/s,n.y/c,(n.x+n.width)/s,(n.y+n.height)/c]);this.device.queue.writeBuffer(this.importUniformBuffer,0,u.buffer);let d=this.device.createCommandEncoder(),f=this.device.createBindGroup({layout:this.importBindGroupLayout,entries:[{binding:0,resource:this.sampler},{binding:1,resource:l},{binding:2,resource:{buffer:this.importUniformBuffer}}]}),p=d.beginRenderPass({colorAttachments:[{view:this.pingView,loadOp:`clear`,clearValue:{r:0,g:0,b:0,a:0},storeOp:`store`}]});p.setPipeline(this.importPipeline),p.setBindGroup(0,f),p.draw(6),p.end();let m=o.length>0?this.runEffectChain(d,o,this.pingTexture,this.pongTexture,s,c):this.pingTexture;return d.copyTextureToTexture({texture:m},{texture:a},{width:s,height:c}),this.device.queue.submit([d.finish()]),!0}getDevice(){return this.device}destroy(){this.pingTexture?.destroy(),this.pongTexture?.destroy(),this.pingTexture=null,this.pongTexture=null,this.pingView=null,this.pongView=null,this.outputCanvas=null,this.outputCtx=null,this.outputW=0,this.outputH=0,this.poolMode=!1,this.outputPool=[],this.batchIndex=0;for(let e of this.uniformBuffers)e?.destroy();this.uniformBuffers=[];for(let e of this.dataTextureCache.values())e.texture.destroy();this.dataTextureCache.clear(),this.effectBindGroupCache.clear(),this.blitBindGroupPing=null,this.blitBindGroupPong=null,this.pipelines.clear(),this.bindGroupLayouts.clear(),this.computePipelines.clear(),this.computeBindGroupLayouts.clear(),this.blitPipeline=null,this.blitBindGroupLayout=null,this.importPipeline=null,this.importBindGroupLayout=null,this.importUniformBuffer?.destroy(),this.importUniformBuffer=null,this.initialized=!1}};const Fr=16777215,N=4294967296,Ir=/* @__PURE__ */ new Map;function Lr(e,t,n){return Math.max(t,Math.min(n,e))}function Rr(e){return Lr(Math.round(e),0,255)}function P(e){if(!Number.isFinite(e))return 0;let t=Math.round(e);return t<=Fr?Lr(t,0,Fr):t<N?Fr:Lr(t,N,8589934591)}function zr({r:e,g:t,b:n,a:r,hasAlpha:i}){let a=Rr(e),o=Rr(t),s=Rr(n);if(!i)return a*65536+o*256+s;let c=Rr(r);return N+a*16777216+o*65536+s*256+c}function Br(e){let t=P(e);if(t>=N){let e=t-N;return{r:Math.floor(e/16777216)&255,g:Math.floor(e/65536)&255,b:Math.floor(e/256)&255,a:e&255,hasAlpha:!0}}return{r:Math.floor(t/65536)&255,g:Math.floor(t/256)&255,b:t&255,a:255,hasAlpha:!1}}function Vr(e){let t=Lr(e/255,0,1);return t<=.04045?t/12.92:((t+.055)/1.055)**2.4}function Hr(e){return Lr(e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055,0,1)*255}function Ur(e){let t=Vr(e.r),n=Vr(e.g),r=Vr(e.b),i=Math.cbrt(.4122214708*t+.5363325363*n+.0514459929*r),a=Math.cbrt(.2119034982*t+.6806995451*n+.1073969566*r),o=Math.cbrt(.0883024619*t+.2817188376*n+.6299787005*r),s=.2104542553*i+.793617785*a-.0040720468*o,c=1.9779984951*i-2.428592205*a+.4505937099*o,l=.0259040371*i+.7827717662*a-.808675766*o;return{l:s,c:Math.hypot(c,l),h:(Math.atan2(l,c)*180/Math.PI+360)%360}}function Wr(e){let t=P(e),n=Ir.get(t);if(n)return{...n};let r=Ur(Br(t));if(Ir.size>=512){let e=Ir.keys().next().value;e!==void 0&&Ir.delete(e)}return Ir.set(t,r),{...r}}function Gr(e){let t=e.h*Math.PI/180,n=e.c*Math.cos(t),r=e.c*Math.sin(t),i=e.l+.3963377774*n+.2158037573*r,a=e.l-.1055613458*n-.0638541728*r,o=e.l-.0894841775*n-1.291485548*r,s=i**3,c=a**3,l=o**3;return{r:Hr(4.0767416621*s-3.3077115913*c+.2309699292*l),g:Hr(-1.2684380046*s+2.6097574011*c-.3413193965*l),b:Hr(-.0041960863*s-.7034186147*c+1.707614701*l)}}function Kr(e){let t=e.trim(),n=/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.exec(t);if(!n)return null;let r=n[1];return r.length===3||r.length===4?`#${r.split(``).map(e=>e+e).join(``).toLowerCase()}`:`#${r.toLowerCase()}`}function qr(e){let t=Kr(e);if(!t)return null;let n=t.slice(1);return n.length===6?Number.parseInt(n,16):N+Number.parseInt(n,16)}function Jr(e){let t=P(e);return t>=N?`#${(t-N).toString(16).padStart(8,`0`)}`:`#${t.toString(16).padStart(6,`0`)}`}function Yr(e,t,n){let r=Br(e),i=Br(t),a=Wr(e),o=Wr(t);a.c<1e-7&&(a.h=o.h),o.c<1e-7&&(o.h=a.h);let s=(o.h-a.h+540)%360-180;return zr({...Gr({l:a.l+(o.l-a.l)*n,c:a.c+(o.c-a.c)*n,h:a.h+s*n}),a:r.a+(i.a-r.a)*n,hasAlpha:r.hasAlpha||i.hasAlpha})}function Xr(e,t,n){if(e.length===0)return P(n);let r=e[0];if(e.length===1||t<=r.frame)return P(r.value);let i=e[e.length-1];if(t>=i.frame)return P(i.value);for(let n=0;n<e.length-1;n+=1){let r=e[n],i=e[n+1];if(r.frame>t||i.frame<=t)continue;let a=i.frame-r.frame;if(a<=0)return P(r.value);let o=(t-r.frame)/a,s=r.easingConfig?qe(o,r.easingConfig):Ke(o,r.easing);return Yr(r.value,i.value,s)}return P(n)}function Zr(e,t,n){let r=qr(n);return r===null?null:Jr(Xr(e,t,r))}function Qr(e,t,n){return Math.max(t,Math.min(n,e))}function $r(e,t,n){let r=Qr(n,0,1),i=e>>16&255,a=e>>8&255,o=e&255,s=t>>16&255,c=t>>8&255,l=t&255;return(Math.round(i+(s-i)*r)<<16)+(Math.round(a+(c-a)*r)<<8)+Math.round(o+(l-o)*r)}function ei(e){let t=Qr(e,0,1);return t*t*(3-2*t)}function ti(e){return e<.15?ei(e/.15):1-ei((e-.15)/.85)}function ni(e,t){if(!e.enabled||e.beats.length===0)return null;let n=Math.max(1,e.durationFrames),r=0,i=0,a=0,o=!1;for(let s of e.beats){let e=(t-s.frame)/n;if(e<0||e>=1)continue;let c=ti(e)*(.5+.5*s.amplitude);c>r&&(r=c,i=e,a=s.amplitude,o=!0)}if(!o)return{strength:0,chroma:0,phase:0,glowColor:e.glowColorBase};let s=$r(e.glowColorBase,16777215,.18+.28*a);return{strength:e.strength*r,chroma:e.chroma*(1-i)*(.5+.5*a),phase:i,glowColor:$r(e.glowColorBase,s,ei(r))}}function ri(e,t){let n=e.audioPulse;return!n?.enabled||e.effect.type!==`gpu-effect`||e.effect.gpuEffectType!==`gpu-trigger-wave`?null:ni(n,t)}function ii(e,t){switch(t){case`strength`:return e.strength;case`chroma`:return e.chroma;case`phase`:return e.phase;case`glowColor`:return Jr(e.glowColor);default:return null}}const ai={"gpu-gaussian-blur":/* @__PURE__ */ new Set([`samples`]),"gpu-motion-blur":/* @__PURE__ */ new Set([`samples`]),"gpu-radial-blur":/* @__PURE__ */ new Set([`samples`]),"gpu-zoom-blur":/* @__PURE__ */ new Set([`samples`]),"gpu-grain":/* @__PURE__ */ new Set([`speed`]),"gpu-glow":/* @__PURE__ */ new Set([`rings`,`samplesPerRing`]),"gpu-scanlines":/* @__PURE__ */ new Set([`speed`]),"gpu-color-glitch":/* @__PURE__ */ new Set([`speed`]),"gpu-block-glitch":/* @__PURE__ */ new Set([`speed`]),"gpu-pixel-sort":/* @__PURE__ */ new Set([`length`])};function oi(e,t,n){switch(e){case`gpu-dither`:return n===`angle`?t.mode===`linear`:n===`scale`||n===`offsetX`||n===`offsetY`?t.mode===`radial`:!0;case`gpu-ascii`:return n===`textColor`?t.matchSourceColor!==!0:n!==`colorSaturation`||t.matchSourceColor===!0;default:return!0}}function si(e,t){return typeof e.params[t]==`number`&&!ai[e.gpuEffectType]?.has(t)}function ci(e,t){let n=Er(e.gpuEffectType)?.params[t],r=e.params[t];return n?.type===`color`&&n.animatable===!0&&typeof r==`string`&&qr(r)!==null}function li(e,t){return si(e,t)||ci(e,t)}function ui(e,t){let n=e.params[t];return typeof n==`number`?n:null}function di(e,t){let n=e.params[t];return typeof n==`string`?qr(n)===null?null:n:null}function fi(e,t){if(e.effect.type!==`gpu-effect`||!t)return[];let n=/* @__PURE__ */ new Set;for(let r of t.properties){let t=je(r.property);t&&t.effectId===e.id&&t.gpuEffectType===e.effect.gpuEffectType&&n.add(t.paramKey)}return[...n]}function pi(e,t,n){let r=e?.some(e=>e.audioPulse?.enabled)??!1;if(!e||e.length===0||!t&&!r)return e;let i=!1,a=e.map(e=>{if(e.effect.type!==`gpu-effect`)return e;let r=e.effect,a=r.params,o=!1,s=ri(e,n),c=/* @__PURE__ */ new Set([...Object.keys(r.params),...fi(e,t)]);for(let i of c){if(!li(r,i)||!oi(r.gpuEffectType,a,i))continue;let c=s?ii(s,i):null,l=c===null?(()=>{let a=T(t,Ae(r.gpuEffectType,e.id,i));return a.length===0?null:ci(r,i)?(()=>{let e=di(r,i);return e===null?null:Zr(a,n,e)})():(()=>{let e=ui(r,i);return e===null?null:w(a,n,e)})()})():c;l!==null&&a[i]!==l&&(o||=(a={...r.params},!0),a[i]=l)}return o?(i=!0,{...e,effect:{...r,params:a}}):e});return i?a:e}const mi=pi;function hi(e){if(Array.isArray(e.textSpans)&&e.textSpans.length>0){let t=e.textSpans.filter(e=>typeof e.text==`string`).map(e=>({...e}));if(t.length>0)return t}return[{text:e.text??``}]}function gi(e){return(e.split(`
`)[0]?.trim()??``)||`Text`}const F=e=>typeof e==`string`,_i=()=>{let e,t,n=new Promise((n,r)=>{e=n,t=r});return n.resolve=e,n.reject=t,n},vi=e=>e==null?``:``+e,yi=(e,t,n)=>{e.forEach(e=>{t[e]&&(n[e]=t[e])})},bi=/###/g,xi=e=>e&&e.indexOf(`###`)>-1?e.replace(bi,`.`):e,Si=e=>!e||F(e),Ci=(e,t,n)=>{let r=F(t)?t.split(`.`):t,i=0;for(;i<r.length-1;){if(Si(e))return{};let t=xi(r[i]);!e[t]&&n&&(e[t]=new n),e=Object.prototype.hasOwnProperty.call(e,t)?e[t]:{},++i}return Si(e)?{}:{obj:e,k:xi(r[i])}},wi=(e,t,n)=>{let{obj:r,k:i}=Ci(e,t,Object);if(r!==void 0||t.length===1){r[i]=n;return}let a=t[t.length-1],o=t.slice(0,t.length-1),s=Ci(e,o,Object);for(;s.obj===void 0&&o.length;)a=`${o[o.length-1]}.${a}`,o=o.slice(0,o.length-1),s=Ci(e,o,Object),s?.obj&&s.obj[`${s.k}.${a}`]!==void 0&&(s.obj=void 0);s.obj[`${s.k}.${a}`]=n},Ti=(e,t,n,r)=>{let{obj:i,k:a}=Ci(e,t,Object);i[a]=i[a]||[],i[a].push(n)},Ei=(e,t)=>{let{obj:n,k:r}=Ci(e,t);if(n&&Object.prototype.hasOwnProperty.call(n,r))return n[r]},Di=(e,t,n)=>{let r=Ei(e,n);return r===void 0?Ei(t,n):r},Oi=(e,t,n)=>{for(let r in t)r!==`__proto__`&&r!==`constructor`&&(r in e?F(e[r])||e[r]instanceof String||F(t[r])||t[r]instanceof String?n&&(e[r]=t[r]):Oi(e[r],t[r],n):e[r]=t[r]);return e},ki=e=>e.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g,`\\$&`);var Ai={"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`,"/":`&#x2F;`};const ji=e=>F(e)?e.replace(/[&<>"'\/]/g,e=>Ai[e]):e;var Mi=class{constructor(e){this.capacity=e,this.regExpMap=/* @__PURE__ */ new Map,this.regExpQueue=[]}getRegExp(e){let t=this.regExpMap.get(e);if(t!==void 0)return t;let n=new RegExp(e);return this.regExpQueue.length===this.capacity&&this.regExpMap.delete(this.regExpQueue.shift()),this.regExpMap.set(e,n),this.regExpQueue.push(e),n}};const Ni=[` `,`,`,`?`,`!`,`;`],Pi=new Mi(20),Fi=(e,t,n)=>{t||=``,n||=``;let r=Ni.filter(e=>t.indexOf(e)<0&&n.indexOf(e)<0);if(r.length===0)return!0;let i=Pi.getRegExp(`(${r.map(e=>e===`?`?`\\?`:e).join(`|`)})`),a=!i.test(e);if(!a){let t=e.indexOf(n);t>0&&!i.test(e.substring(0,t))&&(a=!0)}return a},Ii=(e,t,n=`.`)=>{if(!e)return;if(e[t])return Object.prototype.hasOwnProperty.call(e,t)?e[t]:void 0;let r=t.split(n),i=e;for(let e=0;e<r.length;){if(!i||typeof i!=`object`)return;let t,a=``;for(let o=e;o<r.length;++o)if(o!==e&&(a+=n),a+=r[o],t=i[a],t!==void 0){if([`string`,`number`,`boolean`].indexOf(typeof t)>-1&&o<r.length-1)continue;e+=o-e+1;break}i=t}return i},Li=e=>e?.replace(`_`,`-`),Ri={type:`logger`,log(e){this.output(`log`,e)},warn(e){this.output(`warn`,e)},error(e){this.output(`error`,e)},output(e,t){console?.[e]?.apply?.(console,t)}};var I=new class e{constructor(e,t={}){this.init(e,t)}init(e,t={}){this.prefix=t.prefix||`i18next:`,this.logger=e||Ri,this.options=t,this.debug=t.debug}log(...e){return this.forward(e,`log`,``,!0)}warn(...e){return this.forward(e,`warn`,``,!0)}error(...e){return this.forward(e,`error`,``)}deprecate(...e){return this.forward(e,`warn`,`WARNING DEPRECATED: `,!0)}forward(e,t,n,r){return r&&!this.debug?null:(F(e[0])&&(e[0]=`${n}${this.prefix} ${e[0]}`),this.logger[t](e))}create(t){return new e(this.logger,{prefix:`${this.prefix}:${t}:`,...this.options})}clone(t){return t||=this.options,t.prefix=t.prefix||this.prefix,new e(this.logger,t)}},zi=class{constructor(){this.observers={}}on(e,t){return e.split(` `).forEach(e=>{this.observers[e]||(this.observers[e]=/* @__PURE__ */ new Map);let n=this.observers[e].get(t)||0;this.observers[e].set(t,n+1)}),this}off(e,t){if(this.observers[e]){if(!t){delete this.observers[e];return}this.observers[e].delete(t)}}emit(e,...t){this.observers[e]&&Array.from(this.observers[e].entries()).forEach(([e,n])=>{for(let r=0;r<n;r++)e(...t)}),this.observers[`*`]&&Array.from(this.observers[`*`].entries()).forEach(([n,r])=>{for(let i=0;i<r;i++)n.apply(n,[e,...t])})}},Bi=class extends zi{constructor(e,t={ns:[`translation`],defaultNS:`translation`}){super(),this.data=e||{},this.options=t,this.options.keySeparator===void 0&&(this.options.keySeparator=`.`),this.options.ignoreJSONStructure===void 0&&(this.options.ignoreJSONStructure=!0)}addNamespaces(e){this.options.ns.indexOf(e)<0&&this.options.ns.push(e)}removeNamespaces(e){let t=this.options.ns.indexOf(e);t>-1&&this.options.ns.splice(t,1)}getResource(e,t,n,r={}){let i=r.keySeparator===void 0?this.options.keySeparator:r.keySeparator,a=r.ignoreJSONStructure===void 0?this.options.ignoreJSONStructure:r.ignoreJSONStructure,o;e.indexOf(`.`)>-1?o=e.split(`.`):(o=[e,t],n&&(Array.isArray(n)?o.push(...n):F(n)&&i?o.push(...n.split(i)):o.push(n)));let s=Ei(this.data,o);return!s&&!t&&!n&&e.indexOf(`.`)>-1&&(e=o[0],t=o[1],n=o.slice(2).join(`.`)),s||!a||!F(n)?s:Ii(this.data?.[e]?.[t],n,i)}addResource(e,t,n,r,i={silent:!1}){let a=i.keySeparator===void 0?this.options.keySeparator:i.keySeparator,o=[e,t];n&&(o=o.concat(a?n.split(a):n)),e.indexOf(`.`)>-1&&(o=e.split(`.`),r=t,t=o[1]),this.addNamespaces(t),wi(this.data,o,r),i.silent||this.emit(`added`,e,t,n,r)}addResources(e,t,n,r={silent:!1}){for(let r in n)(F(n[r])||Array.isArray(n[r]))&&this.addResource(e,t,r,n[r],{silent:!0});r.silent||this.emit(`added`,e,t,n)}addResourceBundle(e,t,n,r,i,a={silent:!1,skipCopy:!1}){let o=[e,t];e.indexOf(`.`)>-1&&(o=e.split(`.`),r=n,n=t,t=o[1]),this.addNamespaces(t);let s=Ei(this.data,o)||{};a.skipCopy||(n=JSON.parse(JSON.stringify(n))),r?Oi(s,n,i):s={...s,...n},wi(this.data,o,s),a.silent||this.emit(`added`,e,t,n)}removeResourceBundle(e,t){this.hasResourceBundle(e,t)&&delete this.data[e][t],this.removeNamespaces(t),this.emit(`removed`,e,t)}hasResourceBundle(e,t){return this.getResource(e,t)!==void 0}getResourceBundle(e,t){return t||=this.options.defaultNS,this.getResource(e,t)}getDataByLanguage(e){return this.data[e]}hasLanguageSomeTranslations(e){let t=this.getDataByLanguage(e);return!!(t&&Object.keys(t)||[]).find(e=>t[e]&&Object.keys(t[e]).length>0)}toJSON(){return this.data}},Vi={processors:{},addPostProcessor(e){this.processors[e.name]=e},handle(e,t,n,r,i){return e.forEach(e=>{t=this.processors[e]?.process(t,n,r,i)??t}),t}};const Hi=Symbol(`i18next/PATH_KEY`);function Ui(){let e=[],t=Object.create(null),n;return t.get=(r,i)=>(n?.revoke?.(),i===Hi?e:(e.push(i),n=Proxy.revocable(r,t),n.proxy)),Proxy.revocable(Object.create(null),t).proxy}function Wi(e,t){let{[Hi]:n}=e(Ui());return n.join(t?.keySeparator??`.`)}const Gi={},Ki=e=>!F(e)&&typeof e!=`boolean`&&typeof e!=`number`;var qi=class e extends zi{constructor(e,t={}){super(),yi([`resourceStore`,`languageUtils`,`pluralResolver`,`interpolator`,`backendConnector`,`i18nFormat`,`utils`],e,this),this.options=t,this.options.keySeparator===void 0&&(this.options.keySeparator=`.`),this.logger=I.create(`translator`)}changeLanguage(e){e&&(this.language=e)}exists(e,t={interpolation:{}}){let n={...t};if(e==null)return!1;let r=this.resolve(e,n);if(r?.res===void 0)return!1;let i=Ki(r.res);return!(n.returnObjects===!1&&i)}extractFromKey(e,t){let n=t.nsSeparator===void 0?this.options.nsSeparator:t.nsSeparator;n===void 0&&(n=`:`);let r=t.keySeparator===void 0?this.options.keySeparator:t.keySeparator,i=t.ns||this.options.defaultNS||[],a=n&&e.indexOf(n)>-1,o=!this.options.userDefinedKeySeparator&&!t.keySeparator&&!this.options.userDefinedNsSeparator&&!t.nsSeparator&&!Fi(e,n,r);if(a&&!o){let t=e.match(this.interpolator.nestingRegexp);if(t&&t.length>0)return{key:e,namespaces:F(i)?[i]:i};let a=e.split(n);(n!==r||n===r&&this.options.ns.indexOf(a[0])>-1)&&(i=a.shift()),e=a.join(r)}return{key:e,namespaces:F(i)?[i]:i}}translate(t,n,r){let i=typeof n==`object`?{...n}:n;if(typeof i!=`object`&&this.options.overloadTranslationOptionHandler&&(i=this.options.overloadTranslationOptionHandler(arguments)),typeof i==`object`&&(i={...i}),i||={},t==null)return``;typeof t==`function`&&(t=Wi(t,{...this.options,...i})),Array.isArray(t)||(t=[String(t)]);let a=i.returnDetails===void 0?this.options.returnDetails:i.returnDetails,o=i.keySeparator===void 0?this.options.keySeparator:i.keySeparator,{key:s,namespaces:c}=this.extractFromKey(t[t.length-1],i),l=c[c.length-1],u=i.nsSeparator===void 0?this.options.nsSeparator:i.nsSeparator;u===void 0&&(u=`:`);let d=i.lng||this.language,f=i.appendNamespaceToCIMode||this.options.appendNamespaceToCIMode;if(d?.toLowerCase()===`cimode`)return f?a?{res:`${l}${u}${s}`,usedKey:s,exactUsedKey:s,usedLng:d,usedNS:l,usedParams:this.getUsedParamsDetails(i)}:`${l}${u}${s}`:a?{res:s,usedKey:s,exactUsedKey:s,usedLng:d,usedNS:l,usedParams:this.getUsedParamsDetails(i)}:s;let p=this.resolve(t,i),m=p?.res,h=p?.usedKey||s,g=p?.exactUsedKey||s,_=[`[object Number]`,`[object Function]`,`[object RegExp]`],v=i.joinArrays===void 0?this.options.joinArrays:i.joinArrays,y=!this.i18nFormat||this.i18nFormat.handleAsObject,b=i.count!==void 0&&!F(i.count),x=e.hasDefaultValue(i),ee=b?this.pluralResolver.getSuffix(d,i.count,i):``,te=i.ordinal&&b?this.pluralResolver.getSuffix(d,i.count,{ordinal:!1}):``,ne=b&&!i.ordinal&&i.count===0,S=ne&&i[`defaultValue${this.options.pluralSeparator}zero`]||i[`defaultValue${ee}`]||i[`defaultValue${te}`]||i.defaultValue,C=m;y&&!m&&x&&(C=S);let re=Ki(C),ie=Object.prototype.toString.apply(C);if(y&&C&&re&&_.indexOf(ie)<0&&!(F(v)&&Array.isArray(C))){if(!i.returnObjects&&!this.options.returnObjects){this.options.returnedObjectHandler||this.logger.warn(`accessing an object - but returnObjects options is not enabled!`);let e=this.options.returnedObjectHandler?this.options.returnedObjectHandler(h,C,{...i,ns:c}):`key '${s} (${this.language})' returned an object instead of string.`;return a?(p.res=e,p.usedParams=this.getUsedParamsDetails(i),p):e}if(o){let e=Array.isArray(C),t=e?[]:{},n=e?g:h;for(let e in C)if(Object.prototype.hasOwnProperty.call(C,e)){let r=`${n}${o}${e}`;t[e]=x&&!m?this.translate(r,{...i,defaultValue:Ki(S)?S[e]:void 0,joinArrays:!1,ns:c}):this.translate(r,{...i,joinArrays:!1,ns:c}),t[e]===r&&(t[e]=C[e])}m=t}}else if(y&&F(v)&&Array.isArray(m))m=m.join(v),m&&=this.extendTranslation(m,t,i,r);else{let e=!1,n=!1;!this.isValidLookup(m)&&x&&(e=!0,m=S),this.isValidLookup(m)||(n=!0,m=s);let a=(i.missingKeyNoValueFallbackToKey||this.options.missingKeyNoValueFallbackToKey)&&n?void 0:m,c=x&&S!==m&&this.options.updateMissing;if(n||e||c){if(this.logger.log(c?`updateKey`:`missingKey`,d,l,s,c?S:m),o){let e=this.resolve(s,{...i,keySeparator:!1});e&&e.res&&this.logger.warn(`Seems the loaded translations were in flat JSON format instead of nested. Either set keySeparator: false on init or make sure your translations are published in nested format.`)}let e=[],t=this.languageUtils.getFallbackCodes(this.options.fallbackLng,i.lng||this.language);if(this.options.saveMissingTo===`fallback`&&t&&t[0])for(let n=0;n<t.length;n++)e.push(t[n]);else this.options.saveMissingTo===`all`?e=this.languageUtils.toResolveHierarchy(i.lng||this.language):e.push(i.lng||this.language);let n=(e,t,n)=>{let r=x&&n!==m?n:a;this.options.missingKeyHandler?this.options.missingKeyHandler(e,l,t,r,c,i):this.backendConnector?.saveMissing&&this.backendConnector.saveMissing(e,l,t,r,c,i),this.emit(`missingKey`,e,l,t,m)};this.options.saveMissing&&(this.options.saveMissingPlurals&&b?e.forEach(e=>{let t=this.pluralResolver.getSuffixes(e,i);ne&&i[`defaultValue${this.options.pluralSeparator}zero`]&&t.indexOf(`${this.options.pluralSeparator}zero`)<0&&t.push(`${this.options.pluralSeparator}zero`),t.forEach(t=>{n([e],s+t,i[`defaultValue${t}`]||S)})}):n(e,s,S))}m=this.extendTranslation(m,t,i,p,r),n&&m===s&&this.options.appendNamespaceToMissingKey&&(m=`${l}${u}${s}`),(n||e)&&this.options.parseMissingKeyHandler&&(m=this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey?`${l}${u}${s}`:s,e?m:void 0,i))}return a?(p.res=m,p.usedParams=this.getUsedParamsDetails(i),p):m}extendTranslation(e,t,n,r,i){if(this.i18nFormat?.parse)e=this.i18nFormat.parse(e,{...this.options.interpolation.defaultVariables,...n},n.lng||this.language||r.usedLng,r.usedNS,r.usedKey,{resolved:r});else if(!n.skipInterpolation){n.interpolation&&this.interpolator.init({...n,interpolation:{...this.options.interpolation,...n.interpolation}});let a=F(e)&&(n?.interpolation?.skipOnVariables===void 0?this.options.interpolation.skipOnVariables:n.interpolation.skipOnVariables),o;if(a){let t=e.match(this.interpolator.nestingRegexp);o=t&&t.length}let s=n.replace&&!F(n.replace)?n.replace:n;if(this.options.interpolation.defaultVariables&&(s={...this.options.interpolation.defaultVariables,...s}),e=this.interpolator.interpolate(e,s,n.lng||this.language||r.usedLng,n),a){let t=e.match(this.interpolator.nestingRegexp),r=t&&t.length;o<r&&(n.nest=!1)}!n.lng&&r&&r.res&&(n.lng=this.language||r.usedLng),n.nest!==!1&&(e=this.interpolator.nest(e,(...e)=>i?.[0]===e[0]&&!n.context?(this.logger.warn(`It seems you are nesting recursively key: ${e[0]} in key: ${t[0]}`),null):this.translate(...e,t),n)),n.interpolation&&this.interpolator.reset()}let a=n.postProcess||this.options.postProcess,o=F(a)?[a]:a;return e!=null&&o?.length&&n.applyPostProcessor!==!1&&(e=Vi.handle(o,e,t,this.options&&this.options.postProcessPassResolved?{i18nResolved:{...r,usedParams:this.getUsedParamsDetails(n)},...n}:n,this)),e}resolve(e,t={}){let n,r,i,a,o;return F(e)&&(e=[e]),e.forEach(e=>{if(this.isValidLookup(n))return;let s=this.extractFromKey(e,t),c=s.key;r=c;let l=s.namespaces;this.options.fallbackNS&&(l=l.concat(this.options.fallbackNS));let u=t.count!==void 0&&!F(t.count),d=u&&!t.ordinal&&t.count===0,f=t.context!==void 0&&(F(t.context)||typeof t.context==`number`)&&t.context!==``,p=t.lngs?t.lngs:this.languageUtils.toResolveHierarchy(t.lng||this.language,t.fallbackLng);l.forEach(e=>{this.isValidLookup(n)||(o=e,!Gi[`${p[0]}-${e}`]&&this.utils?.hasLoadedNamespace&&!this.utils?.hasLoadedNamespace(o)&&(Gi[`${p[0]}-${e}`]=!0,this.logger.warn(`key "${r}" for languages "${p.join(`, `)}" won't get resolved as namespace "${o}" was not yet loaded`,`This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!`)),p.forEach(r=>{if(this.isValidLookup(n))return;a=r;let o=[c];if(this.i18nFormat?.addLookupKeys)this.i18nFormat.addLookupKeys(o,c,r,e,t);else{let e;u&&(e=this.pluralResolver.getSuffix(r,t.count,t));let n=`${this.options.pluralSeparator}zero`,i=`${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;if(u&&(t.ordinal&&e.indexOf(i)===0&&o.push(c+e.replace(i,this.options.pluralSeparator)),o.push(c+e),d&&o.push(c+n)),f){let r=`${c}${this.options.contextSeparator||`_`}${t.context}`;o.push(r),u&&(t.ordinal&&e.indexOf(i)===0&&o.push(r+e.replace(i,this.options.pluralSeparator)),o.push(r+e),d&&o.push(r+n))}}let s;for(;s=o.pop();)this.isValidLookup(n)||(i=s,n=this.getResource(r,e,s,t))}))})}),{res:n,usedKey:r,exactUsedKey:i,usedLng:a,usedNS:o}}isValidLookup(e){return e!==void 0&&!(!this.options.returnNull&&e===null)&&!(!this.options.returnEmptyString&&e===``)}getResource(e,t,n,r={}){return this.i18nFormat?.getResource?this.i18nFormat.getResource(e,t,n,r):this.resourceStore.getResource(e,t,n,r)}getUsedParamsDetails(e={}){let t=[`defaultValue`,`ordinal`,`context`,`replace`,`lng`,`lngs`,`fallbackLng`,`ns`,`keySeparator`,`nsSeparator`,`returnObjects`,`returnDetails`,`joinArrays`,`postProcess`,`interpolation`],n=e.replace&&!F(e.replace),r=n?e.replace:e;if(n&&e.count!==void 0&&(r.count=e.count),this.options.interpolation.defaultVariables&&(r={...this.options.interpolation.defaultVariables,...r}),!n){r={...r};for(let e of t)delete r[e]}return r}static hasDefaultValue(e){for(let t in e)if(Object.prototype.hasOwnProperty.call(e,t)&&t.substring(0,12)===`defaultValue`&&e[t]!==void 0)return!0;return!1}},Ji=class{constructor(e){this.options=e,this.supportedLngs=this.options.supportedLngs||!1,this.logger=I.create(`languageUtils`)}getScriptPartFromCode(e){if(e=Li(e),!e||e.indexOf(`-`)<0)return null;let t=e.split(`-`);return t.length===2||(t.pop(),t[t.length-1].toLowerCase()===`x`)?null:this.formatLanguageCode(t.join(`-`))}getLanguagePartFromCode(e){if(e=Li(e),!e||e.indexOf(`-`)<0)return e;let t=e.split(`-`);return this.formatLanguageCode(t[0])}formatLanguageCode(e){if(F(e)&&e.indexOf(`-`)>-1){let t;try{t=Intl.getCanonicalLocales(e)[0]}catch{}return t&&this.options.lowerCaseLng&&(t=t.toLowerCase()),t||(this.options.lowerCaseLng?e.toLowerCase():e)}return this.options.cleanCode||this.options.lowerCaseLng?e.toLowerCase():e}isSupportedCode(e){return(this.options.load===`languageOnly`||this.options.nonExplicitSupportedLngs)&&(e=this.getLanguagePartFromCode(e)),!this.supportedLngs||!this.supportedLngs.length||this.supportedLngs.indexOf(e)>-1}getBestMatchFromCodes(e){if(!e)return null;let t;return e.forEach(e=>{if(t)return;let n=this.formatLanguageCode(e);(!this.options.supportedLngs||this.isSupportedCode(n))&&(t=n)}),!t&&this.options.supportedLngs&&e.forEach(e=>{if(t)return;let n=this.getScriptPartFromCode(e);if(this.isSupportedCode(n))return t=n;let r=this.getLanguagePartFromCode(e);if(this.isSupportedCode(r))return t=r;t=this.options.supportedLngs.find(e=>{if(e===r||!(e.indexOf(`-`)<0&&r.indexOf(`-`)<0)&&(e.indexOf(`-`)>0&&r.indexOf(`-`)<0&&e.substring(0,e.indexOf(`-`))===r||e.indexOf(r)===0&&r.length>1))return e})}),t||=this.getFallbackCodes(this.options.fallbackLng)[0],t}getFallbackCodes(e,t){if(!e)return[];if(typeof e==`function`&&(e=e(t)),F(e)&&(e=[e]),Array.isArray(e))return e;if(!t)return e.default||[];let n=e[t];return n||=e[this.getScriptPartFromCode(t)],n||=e[this.formatLanguageCode(t)],n||=e[this.getLanguagePartFromCode(t)],n||=e.default,n||[]}toResolveHierarchy(e,t){let n=this.getFallbackCodes((t===!1?[]:t)||this.options.fallbackLng||[],e),r=[],i=e=>{e&&(this.isSupportedCode(e)?r.push(e):this.logger.warn(`rejecting language code not found in supportedLngs: ${e}`))};return F(e)&&(e.indexOf(`-`)>-1||e.indexOf(`_`)>-1)?(this.options.load!==`languageOnly`&&i(this.formatLanguageCode(e)),this.options.load!==`languageOnly`&&this.options.load!==`currentOnly`&&i(this.getScriptPartFromCode(e)),this.options.load!==`currentOnly`&&i(this.getLanguagePartFromCode(e))):F(e)&&i(this.formatLanguageCode(e)),n.forEach(e=>{r.indexOf(e)<0&&i(this.formatLanguageCode(e))}),r}};const Yi={zero:0,one:1,two:2,few:3,many:4,other:5},Xi={select:e=>e===1?`one`:`other`,resolvedOptions:()=>({pluralCategories:[`one`,`other`]})};var Zi=class{constructor(e,t={}){this.languageUtils=e,this.options=t,this.logger=I.create(`pluralResolver`),this.pluralRulesCache={}}addRule(e,t){this.rules[e]=t}clearCache(){this.pluralRulesCache={}}getRule(e,t={}){let n=Li(e===`dev`?`en`:e),r=t.ordinal?`ordinal`:`cardinal`,i=JSON.stringify({cleanedCode:n,type:r});if(i in this.pluralRulesCache)return this.pluralRulesCache[i];let a;try{a=new Intl.PluralRules(n,{type:r})}catch{if(!Intl)return this.logger.error(`No Intl support, please use an Intl polyfill!`),Xi;if(!e.match(/-|_/))return Xi;let n=this.languageUtils.getLanguagePartFromCode(e);a=this.getRule(n,t)}return this.pluralRulesCache[i]=a,a}needsPlural(e,t={}){let n=this.getRule(e,t);return n||=this.getRule(`dev`,t),n?.resolvedOptions().pluralCategories.length>1}getPluralFormsOfKey(e,t,n={}){return this.getSuffixes(e,n).map(e=>`${t}${e}`)}getSuffixes(e,t={}){let n=this.getRule(e,t);return n||=this.getRule(`dev`,t),n?n.resolvedOptions().pluralCategories.sort((e,t)=>Yi[e]-Yi[t]).map(e=>`${this.options.prepend}${t.ordinal?`ordinal${this.options.prepend}`:``}${e}`):[]}getSuffix(e,t,n={}){let r=this.getRule(e,n);return r?`${this.options.prepend}${n.ordinal?`ordinal${this.options.prepend}`:``}${r.select(t)}`:(this.logger.warn(`no plural rule found for: ${e}`),this.getSuffix(`dev`,t,n))}};const Qi=(e,t,n,r=`.`,i=!0)=>{let a=Di(e,t,n);return!a&&i&&F(n)&&(a=Ii(e,n,r),a===void 0&&(a=Ii(t,n,r))),a},$i=e=>e.replace(/\$/g,`$$$$`);var ea=class{constructor(e={}){this.logger=I.create(`interpolator`),this.options=e,this.format=e?.interpolation?.format||(e=>e),this.init(e)}init(e={}){e.interpolation||={escapeValue:!0};let{escape:t,escapeValue:n,useRawValueToEscape:r,prefix:i,prefixEscaped:a,suffix:o,suffixEscaped:s,formatSeparator:c,unescapeSuffix:l,unescapePrefix:u,nestingPrefix:d,nestingPrefixEscaped:f,nestingSuffix:p,nestingSuffixEscaped:m,nestingOptionsSeparator:h,maxReplaces:g,alwaysFormat:_}=e.interpolation;this.escape=t===void 0?ji:t,this.escapeValue=n===void 0||n,this.useRawValueToEscape=r!==void 0&&r,this.prefix=i?ki(i):a||`{{`,this.suffix=o?ki(o):s||`}}`,this.formatSeparator=c||`,`,this.unescapePrefix=l?``:u||`-`,this.unescapeSuffix=this.unescapePrefix?``:l||``,this.nestingPrefix=d?ki(d):f||ki(`$t(`),this.nestingSuffix=p?ki(p):m||ki(`)`),this.nestingOptionsSeparator=h||`,`,this.maxReplaces=g||1e3,this.alwaysFormat=_!==void 0&&_,this.resetRegExp()}reset(){this.options&&this.init(this.options)}resetRegExp(){let e=(e,t)=>e?.source===t?(e.lastIndex=0,e):new RegExp(t,`g`);this.regexp=e(this.regexp,`${this.prefix}(.+?)${this.suffix}`),this.regexpUnescape=e(this.regexpUnescape,`${this.prefix}${this.unescapePrefix}(.+?)${this.unescapeSuffix}${this.suffix}`),this.nestingRegexp=e(this.nestingRegexp,`${this.nestingPrefix}((?:[^()"']+|"[^"]*"|'[^']*'|\\((?:[^()]|"[^"]*"|'[^']*')*\\))*?)${this.nestingSuffix}`)}interpolate(e,t,n,r){let i,a,o,s=this.options&&this.options.interpolation&&this.options.interpolation.defaultVariables||{},c=e=>{if(e.indexOf(this.formatSeparator)<0){let i=Qi(t,s,e,this.options.keySeparator,this.options.ignoreJSONStructure);return this.alwaysFormat?this.format(i,void 0,n,{...r,...t,interpolationkey:e}):i}let i=e.split(this.formatSeparator),a=i.shift().trim(),o=i.join(this.formatSeparator).trim();return this.format(Qi(t,s,a,this.options.keySeparator,this.options.ignoreJSONStructure),o,n,{...r,...t,interpolationkey:a})};this.resetRegExp();let l=r?.missingInterpolationHandler||this.options.missingInterpolationHandler,u=r?.interpolation?.skipOnVariables===void 0?this.options.interpolation.skipOnVariables:r.interpolation.skipOnVariables;return[{regex:this.regexpUnescape,safeValue:e=>$i(e)},{regex:this.regexp,safeValue:e=>this.escapeValue?$i(this.escape(e)):$i(e)}].forEach(t=>{for(o=0;i=t.regex.exec(e);){let n=i[1].trim();if(a=c(n),a===void 0){if(typeof l==`function`){let t=l(e,i,r);a=F(t)?t:``}else if(r&&Object.prototype.hasOwnProperty.call(r,n))a=``;else if(u){a=i[0];continue}else this.logger.warn(`missed to pass in variable ${n} for interpolating ${e}`),a=``}else!F(a)&&!this.useRawValueToEscape&&(a=vi(a));let s=t.safeValue(a);if(e=e.replace(i[0],s),u?(t.regex.lastIndex+=a.length,t.regex.lastIndex-=i[0].length):t.regex.lastIndex=0,o++,o>=this.maxReplaces)break}}),e}nest(e,t,n={}){let r,i,a,o=(e,t)=>{let n=this.nestingOptionsSeparator;if(e.indexOf(n)<0)return e;let r=e.split(RegExp(`${n}[ ]*{`)),i=`{${r[1]}`;e=r[0],i=this.interpolate(i,a);let o=i.match(/'/g),s=i.match(/"/g);((o?.length??0)%2==0&&!s||s.length%2!=0)&&(i=i.replace(/'/g,`"`));try{a=JSON.parse(i),t&&(a={...t,...a})}catch(t){return this.logger.warn(`failed parsing options string in nesting for key ${e}`,t),`${e}${n}${i}`}return a.defaultValue&&a.defaultValue.indexOf(this.prefix)>-1&&delete a.defaultValue,e};for(;r=this.nestingRegexp.exec(e);){let s=[];a={...n},a=a.replace&&!F(a.replace)?a.replace:a,a.applyPostProcessor=!1,delete a.defaultValue;let c=/{.*}/.test(r[1])?r[1].lastIndexOf(`}`)+1:r[1].indexOf(this.formatSeparator);if(c!==-1&&(s=r[1].slice(c).split(this.formatSeparator).map(e=>e.trim()).filter(Boolean),r[1]=r[1].slice(0,c)),i=t(o.call(this,r[1].trim(),a),a),i&&r[0]===e&&!F(i))return i;F(i)||(i=vi(i)),i||=(this.logger.warn(`missed to resolve ${r[1]} for nesting ${e}`),``),s.length&&(i=s.reduce((e,t)=>this.format(e,t,n.lng,{...n,interpolationkey:r[1].trim()}),i.trim())),e=e.replace(r[0],i),this.regexp.lastIndex=0}return e}};const ta=e=>{let t=e.toLowerCase().trim(),n={};if(e.indexOf(`(`)>-1){let r=e.split(`(`);t=r[0].toLowerCase().trim();let i=r[1].substring(0,r[1].length-1);t===`currency`&&i.indexOf(`:`)<0?n.currency||=i.trim():t===`relativetime`&&i.indexOf(`:`)<0?n.range||=i.trim():i.split(`;`).forEach(e=>{if(e){let[t,...r]=e.split(`:`),i=r.join(`:`).trim().replace(/^'+|'+$/g,``),a=t.trim();n[a]||(n[a]=i),i===`false`&&(n[a]=!1),i===`true`&&(n[a]=!0),isNaN(i)||(n[a]=parseInt(i,10))}})}return{formatName:t,formatOptions:n}},na=e=>{let t={};return(n,r,i)=>{let a=i;i&&i.interpolationkey&&i.formatParams&&i.formatParams[i.interpolationkey]&&i[i.interpolationkey]&&(a={...a,[i.interpolationkey]:void 0});let o=r+JSON.stringify(a),s=t[o];return s||(s=e(Li(r),i),t[o]=s),s(n)}},ra=e=>(t,n,r)=>e(Li(n),r)(t);var ia=class{constructor(e={}){this.logger=I.create(`formatter`),this.options=e,this.init(e)}init(e,t={interpolation:{}}){this.formatSeparator=t.interpolation.formatSeparator||`,`;let n=t.cacheInBuiltFormats?na:ra;this.formats={number:n((e,t)=>{let n=new Intl.NumberFormat(e,{...t});return e=>n.format(e)}),currency:n((e,t)=>{let n=new Intl.NumberFormat(e,{...t,style:`currency`});return e=>n.format(e)}),datetime:n((e,t)=>{let n=new Intl.DateTimeFormat(e,{...t});return e=>n.format(e)}),relativetime:n((e,t)=>{let n=new Intl.RelativeTimeFormat(e,{...t});return e=>n.format(e,t.range||`day`)}),list:n((e,t)=>{let n=new Intl.ListFormat(e,{...t});return e=>n.format(e)})}}add(e,t){this.formats[e.toLowerCase().trim()]=t}addCached(e,t){this.formats[e.toLowerCase().trim()]=na(t)}format(e,t,n,r={}){let i=t.split(this.formatSeparator);if(i.length>1&&i[0].indexOf(`(`)>1&&i[0].indexOf(`)`)<0&&i.find(e=>e.indexOf(`)`)>-1)){let e=i.findIndex(e=>e.indexOf(`)`)>-1);i[0]=[i[0],...i.splice(1,e)].join(this.formatSeparator)}return i.reduce((e,t)=>{let{formatName:i,formatOptions:a}=ta(t);if(this.formats[i]){let t=e;try{let o=r?.formatParams?.[r.interpolationkey]||{},s=o.locale||o.lng||r.locale||r.lng||n;t=this.formats[i](e,s,{...a,...r,...o})}catch(e){this.logger.warn(e)}return t}return this.logger.warn(`there was no format function for ${i}`),e},e)}};const aa=(e,t)=>{e.pending[t]!==void 0&&(delete e.pending[t],e.pendingCount--)};var oa=class extends zi{constructor(e,t,n,r={}){super(),this.backend=e,this.store=t,this.services=n,this.languageUtils=n.languageUtils,this.options=r,this.logger=I.create(`backendConnector`),this.waitingReads=[],this.maxParallelReads=r.maxParallelReads||10,this.readingCalls=0,this.maxRetries=r.maxRetries>=0?r.maxRetries:5,this.retryTimeout=r.retryTimeout>=1?r.retryTimeout:350,this.state={},this.queue=[],this.backend?.init?.(n,r.backend,r)}queueLoad(e,t,n,r){let i={},a={},o={},s={};return e.forEach(e=>{let r=!0;t.forEach(t=>{let o=`${e}|${t}`;!n.reload&&this.store.hasResourceBundle(e,t)?this.state[o]=2:this.state[o]<0||(this.state[o]===1?a[o]===void 0&&(a[o]=!0):(this.state[o]=1,r=!1,a[o]===void 0&&(a[o]=!0),i[o]===void 0&&(i[o]=!0),s[t]===void 0&&(s[t]=!0)))}),r||(o[e]=!0)}),(Object.keys(i).length||Object.keys(a).length)&&this.queue.push({pending:a,pendingCount:Object.keys(a).length,loaded:{},errors:[],callback:r}),{toLoad:Object.keys(i),pending:Object.keys(a),toLoadLanguages:Object.keys(o),toLoadNamespaces:Object.keys(s)}}loaded(e,t,n){let r=e.split(`|`),i=r[0],a=r[1];t&&this.emit(`failedLoading`,i,a,t),!t&&n&&this.store.addResourceBundle(i,a,n,void 0,void 0,{skipCopy:!0}),this.state[e]=t?-1:2,t&&n&&(this.state[e]=0);let o={};this.queue.forEach(n=>{Ti(n.loaded,[i],a),aa(n,e),t&&n.errors.push(t),n.pendingCount===0&&!n.done&&(Object.keys(n.loaded).forEach(e=>{o[e]||(o[e]={});let t=n.loaded[e];t.length&&t.forEach(t=>{o[e][t]===void 0&&(o[e][t]=!0)})}),n.done=!0,n.errors.length?n.callback(n.errors):n.callback())}),this.emit(`loaded`,o),this.queue=this.queue.filter(e=>!e.done)}read(e,t,n,r=0,i=this.retryTimeout,a){if(!e.length)return a(null,{});if(this.readingCalls>=this.maxParallelReads){this.waitingReads.push({lng:e,ns:t,fcName:n,tried:r,wait:i,callback:a});return}this.readingCalls++;let o=(o,s)=>{if(this.readingCalls--,this.waitingReads.length>0){let e=this.waitingReads.shift();this.read(e.lng,e.ns,e.fcName,e.tried,e.wait,e.callback)}if(o&&s&&r<this.maxRetries){setTimeout(()=>{this.read.call(this,e,t,n,r+1,i*2,a)},i);return}a(o,s)},s=this.backend[n].bind(this.backend);if(s.length===2){try{let n=s(e,t);n&&typeof n.then==`function`?n.then(e=>o(null,e)).catch(o):o(null,n)}catch(e){o(e)}return}return s(e,t,o)}prepareLoading(e,t,n={},r){if(!this.backend)return this.logger.warn(`No backend was added via i18next.use. Will not load resources.`),r&&r();F(e)&&(e=this.languageUtils.toResolveHierarchy(e)),F(t)&&(t=[t]);let i=this.queueLoad(e,t,n,r);if(!i.toLoad.length)return i.pending.length||r(),null;i.toLoad.forEach(e=>{this.loadOne(e)})}load(e,t,n){this.prepareLoading(e,t,{},n)}reload(e,t,n){this.prepareLoading(e,t,{reload:!0},n)}loadOne(e,t=``){let n=e.split(`|`),r=n[0],i=n[1];this.read(r,i,`read`,void 0,void 0,(n,a)=>{n&&this.logger.warn(`${t}loading namespace ${i} for language ${r} failed`,n),!n&&a&&this.logger.log(`${t}loaded namespace ${i} for language ${r}`,a),this.loaded(e,n,a)})}saveMissing(e,t,n,r,i,a={},o=()=>{}){if(this.services?.utils?.hasLoadedNamespace&&!this.services?.utils?.hasLoadedNamespace(t)){this.logger.warn(`did not save key "${n}" as the namespace "${t}" was not yet loaded`,`This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!`);return}if(n!=null&&n!==``){if(this.backend?.create){let s={...a,isUpdate:i},c=this.backend.create.bind(this.backend);if(c.length<6)try{let i;i=c.length===5?c(e,t,n,r,s):c(e,t,n,r),i&&typeof i.then==`function`?i.then(e=>o(null,e)).catch(o):o(null,i)}catch(e){o(e)}else c(e,t,n,r,o,s)}e&&e[0]&&this.store.addResource(e[0],t,n,r)}}};const sa=()=>({debug:!1,initAsync:!0,ns:[`translation`],defaultNS:[`translation`],fallbackLng:[`dev`],fallbackNS:!1,supportedLngs:!1,nonExplicitSupportedLngs:!1,load:`all`,preload:!1,simplifyPluralSuffix:!0,keySeparator:`.`,nsSeparator:`:`,pluralSeparator:`_`,contextSeparator:`_`,partialBundledLanguages:!1,saveMissing:!1,updateMissing:!1,saveMissingTo:`fallback`,saveMissingPlurals:!0,missingKeyHandler:!1,missingInterpolationHandler:!1,postProcess:!1,postProcessPassResolved:!1,returnNull:!1,returnEmptyString:!0,returnObjects:!1,joinArrays:!1,returnedObjectHandler:!1,parseMissingKeyHandler:!1,appendNamespaceToMissingKey:!1,appendNamespaceToCIMode:!1,overloadTranslationOptionHandler:e=>{let t={};if(typeof e[1]==`object`&&(t=e[1]),F(e[1])&&(t.defaultValue=e[1]),F(e[2])&&(t.tDescription=e[2]),typeof e[2]==`object`||typeof e[3]==`object`){let n=e[3]||e[2];Object.keys(n).forEach(e=>{t[e]=n[e]})}return t},interpolation:{escapeValue:!0,format:e=>e,prefix:`{{`,suffix:`}}`,formatSeparator:`,`,unescapePrefix:`-`,nestingPrefix:`$t(`,nestingSuffix:`)`,nestingOptionsSeparator:`,`,maxReplaces:1e3,skipOnVariables:!0},cacheInBuiltFormats:!0}),ca=e=>(F(e.ns)&&(e.ns=[e.ns]),F(e.fallbackLng)&&(e.fallbackLng=[e.fallbackLng]),F(e.fallbackNS)&&(e.fallbackNS=[e.fallbackNS]),e.supportedLngs?.indexOf?.(`cimode`)<0&&(e.supportedLngs=e.supportedLngs.concat([`cimode`])),typeof e.initImmediate==`boolean`&&(e.initAsync=e.initImmediate),e),la=()=>{},ua=e=>{Object.getOwnPropertyNames(Object.getPrototypeOf(e)).forEach(t=>{typeof e[t]==`function`&&(e[t]=e[t].bind(e))})};var da=class e extends zi{constructor(e={},t){if(super(),this.options=ca(e),this.services={},this.logger=I,this.modules={external:[]},ua(this),t&&!this.isInitialized&&!e.isClone){if(!this.options.initAsync)return this.init(e,t),this;setTimeout(()=>{this.init(e,t)},0)}}init(e={},t){this.isInitializing=!0,typeof e==`function`&&(t=e,e={}),e.defaultNS==null&&e.ns&&(F(e.ns)?e.defaultNS=e.ns:e.ns.indexOf(`translation`)<0&&(e.defaultNS=e.ns[0]));let n=sa();this.options={...n,...this.options,...ca(e)},this.options.interpolation={...n.interpolation,...this.options.interpolation},e.keySeparator!==void 0&&(this.options.userDefinedKeySeparator=e.keySeparator),e.nsSeparator!==void 0&&(this.options.userDefinedNsSeparator=e.nsSeparator);let r=e=>e?typeof e==`function`?new e:e:null;if(!this.options.isClone){this.modules.logger?I.init(r(this.modules.logger),this.options):I.init(null,this.options);let e;e=this.modules.formatter?this.modules.formatter:ia;let t=new Ji(this.options);this.store=new Bi(this.options.resources,this.options);let i=this.services;i.logger=I,i.resourceStore=this.store,i.languageUtils=t,i.pluralResolver=new Zi(t,{prepend:this.options.pluralSeparator,simplifyPluralSuffix:this.options.simplifyPluralSuffix}),this.options.interpolation.format&&this.options.interpolation.format!==n.interpolation.format&&this.logger.deprecate(`init: you are still using the legacy format function, please use the new approach: https://www.i18next.com/translation-function/formatting`),e&&(!this.options.interpolation.format||this.options.interpolation.format===n.interpolation.format)&&(i.formatter=r(e),i.formatter.init&&i.formatter.init(i,this.options),this.options.interpolation.format=i.formatter.format.bind(i.formatter)),i.interpolator=new ea(this.options),i.utils={hasLoadedNamespace:this.hasLoadedNamespace.bind(this)},i.backendConnector=new oa(r(this.modules.backend),i.resourceStore,i,this.options),i.backendConnector.on(`*`,(e,...t)=>{this.emit(e,...t)}),this.modules.languageDetector&&(i.languageDetector=r(this.modules.languageDetector),i.languageDetector.init&&i.languageDetector.init(i,this.options.detection,this.options)),this.modules.i18nFormat&&(i.i18nFormat=r(this.modules.i18nFormat),i.i18nFormat.init&&i.i18nFormat.init(this)),this.translator=new qi(this.services,this.options),this.translator.on(`*`,(e,...t)=>{this.emit(e,...t)}),this.modules.external.forEach(e=>{e.init&&e.init(this)})}if(this.format=this.options.interpolation.format,t||=la,this.options.fallbackLng&&!this.services.languageDetector&&!this.options.lng){let e=this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);e.length>0&&e[0]!==`dev`&&(this.options.lng=e[0])}!this.services.languageDetector&&!this.options.lng&&this.logger.warn(`init: no languageDetector is used and no lng is defined`),[`getResource`,`hasResourceBundle`,`getResourceBundle`,`getDataByLanguage`].forEach(e=>{this[e]=(...t)=>this.store[e](...t)}),[`addResource`,`addResources`,`addResourceBundle`,`removeResourceBundle`].forEach(e=>{this[e]=(...t)=>(this.store[e](...t),this)});let i=_i(),a=()=>{let e=(e,n)=>{this.isInitializing=!1,this.isInitialized&&!this.initializedStoreOnce&&this.logger.warn(`init: i18next is already initialized. You should call init just once!`),this.isInitialized=!0,this.options.isClone||this.logger.log(`initialized`,this.options),this.emit(`initialized`,this.options),i.resolve(n),t(e,n)};if(this.languages&&!this.isInitialized)return e(null,this.t.bind(this));this.changeLanguage(this.options.lng,e)};return this.options.resources||!this.options.initAsync?a():setTimeout(a,0),i}loadResources(e,t=la){let n=t,r=F(e)?e:this.language;if(typeof e==`function`&&(n=e),!this.options.resources||this.options.partialBundledLanguages){if(r?.toLowerCase()===`cimode`&&(!this.options.preload||this.options.preload.length===0))return n();let e=[],t=t=>{t&&t!==`cimode`&&this.services.languageUtils.toResolveHierarchy(t).forEach(t=>{t!==`cimode`&&e.indexOf(t)<0&&e.push(t)})};r?t(r):this.services.languageUtils.getFallbackCodes(this.options.fallbackLng).forEach(e=>t(e)),this.options.preload?.forEach?.(e=>t(e)),this.services.backendConnector.load(e,this.options.ns,e=>{!e&&!this.resolvedLanguage&&this.language&&this.setResolvedLanguage(this.language),n(e)})}else n(null)}reloadResources(e,t,n){let r=_i();return typeof e==`function`&&(n=e,e=void 0),typeof t==`function`&&(n=t,t=void 0),e||=this.languages,t||=this.options.ns,n||=la,this.services.backendConnector.reload(e,t,e=>{r.resolve(),n(e)}),r}use(e){if(!e)throw Error(`You are passing an undefined module! Please check the object you are passing to i18next.use()`);if(!e.type)throw Error(`You are passing a wrong module! Please check the object you are passing to i18next.use()`);return e.type===`backend`&&(this.modules.backend=e),(e.type===`logger`||e.log&&e.warn&&e.error)&&(this.modules.logger=e),e.type===`languageDetector`&&(this.modules.languageDetector=e),e.type===`i18nFormat`&&(this.modules.i18nFormat=e),e.type===`postProcessor`&&Vi.addPostProcessor(e),e.type===`formatter`&&(this.modules.formatter=e),e.type===`3rdParty`&&this.modules.external.push(e),this}setResolvedLanguage(e){if(e&&this.languages&&!([`cimode`,`dev`].indexOf(e)>-1)){for(let e=0;e<this.languages.length;e++){let t=this.languages[e];if(!([`cimode`,`dev`].indexOf(t)>-1)&&this.store.hasLanguageSomeTranslations(t)){this.resolvedLanguage=t;break}}!this.resolvedLanguage&&this.languages.indexOf(e)<0&&this.store.hasLanguageSomeTranslations(e)&&(this.resolvedLanguage=e,this.languages.unshift(e))}}changeLanguage(e,t){this.isLanguageChangingTo=e;let n=_i();this.emit(`languageChanging`,e);let r=e=>{this.language=e,this.languages=this.services.languageUtils.toResolveHierarchy(e),this.resolvedLanguage=void 0,this.setResolvedLanguage(e)},i=(i,a)=>{a?this.isLanguageChangingTo===e&&(r(a),this.translator.changeLanguage(a),this.isLanguageChangingTo=void 0,this.emit(`languageChanged`,a),this.logger.log(`languageChanged`,a)):this.isLanguageChangingTo=void 0,n.resolve((...e)=>this.t(...e)),t&&t(i,(...e)=>this.t(...e))},a=t=>{!e&&!t&&this.services.languageDetector&&(t=[]);let n=F(t)?t:t&&t[0],a=this.store.hasLanguageSomeTranslations(n)?n:this.services.languageUtils.getBestMatchFromCodes(F(t)?[t]:t);a&&(this.language||r(a),this.translator.language||this.translator.changeLanguage(a),this.services.languageDetector?.cacheUserLanguage?.(a)),this.loadResources(a,e=>{i(e,a)})};return!e&&this.services.languageDetector&&!this.services.languageDetector.async?a(this.services.languageDetector.detect()):!e&&this.services.languageDetector&&this.services.languageDetector.async?this.services.languageDetector.detect.length===0?this.services.languageDetector.detect().then(a):this.services.languageDetector.detect(a):a(e),n}getFixedT(e,t,n){let r=(e,t,...i)=>{let a;a=typeof t==`object`?{...t}:this.options.overloadTranslationOptionHandler([e,t].concat(i)),a.lng=a.lng||r.lng,a.lngs=a.lngs||r.lngs,a.ns=a.ns||r.ns,a.keyPrefix!==``&&(a.keyPrefix=a.keyPrefix||n||r.keyPrefix);let o=this.options.keySeparator||`.`,s;return a.keyPrefix&&Array.isArray(e)?s=e.map(e=>(typeof e==`function`&&(e=Wi(e,{...this.options,...t})),`${a.keyPrefix}${o}${e}`)):(typeof e==`function`&&(e=Wi(e,{...this.options,...t})),s=a.keyPrefix?`${a.keyPrefix}${o}${e}`:e),this.t(s,a)};return F(e)?r.lng=e:r.lngs=e,r.ns=t,r.keyPrefix=n,r}t(...e){return this.translator?.translate(...e)}exists(...e){return this.translator?.exists(...e)}setDefaultNamespace(e){this.options.defaultNS=e}hasLoadedNamespace(e,t={}){if(!this.isInitialized)return this.logger.warn(`hasLoadedNamespace: i18next was not initialized`,this.languages),!1;if(!this.languages||!this.languages.length)return this.logger.warn(`hasLoadedNamespace: i18n.languages were undefined or empty`,this.languages),!1;let n=t.lng||this.resolvedLanguage||this.languages[0],r=this.options?this.options.fallbackLng:!1,i=this.languages[this.languages.length-1];if(n.toLowerCase()===`cimode`)return!0;let a=(e,t)=>{let n=this.services.backendConnector.state[`${e}|${t}`];return n===-1||n===0||n===2};if(t.precheck){let e=t.precheck(this,a);if(e!==void 0)return e}return!!(this.hasResourceBundle(n,e)||!this.services.backendConnector.backend||this.options.resources&&!this.options.partialBundledLanguages||a(n,e)&&(!r||a(i,e)))}loadNamespaces(e,t){let n=_i();return this.options.ns?(F(e)&&(e=[e]),e.forEach(e=>{this.options.ns.indexOf(e)<0&&this.options.ns.push(e)}),this.loadResources(e=>{n.resolve(),t&&t(e)}),n):(t&&t(),Promise.resolve())}loadLanguages(e,t){let n=_i();F(e)&&(e=[e]);let r=this.options.preload||[],i=e.filter(e=>r.indexOf(e)<0&&this.services.languageUtils.isSupportedCode(e));return i.length?(this.options.preload=r.concat(i),this.loadResources(e=>{n.resolve(),t&&t(e)}),n):(t&&t(),Promise.resolve())}dir(e){if(e||=this.resolvedLanguage||(this.languages?.length>0?this.languages[0]:this.language),!e)return`rtl`;try{let t=new Intl.Locale(e);if(t&&t.getTextInfo){let e=t.getTextInfo();if(e&&e.direction)return e.direction}}catch{}let t=/* @__PURE__ */ `ar.shu.sqr.ssh.xaa.yhd.yud.aao.abh.abv.acm.acq.acw.acx.acy.adf.ads.aeb.aec.afb.ajp.apc.apd.arb.arq.ars.ary.arz.auz.avl.ayh.ayl.ayn.ayp.bbz.pga.he.iw.ps.pbt.pbu.pst.prp.prd.ug.ur.ydd.yds.yih.ji.yi.hbo.men.xmn.fa.jpr.peo.pes.prs.dv.sam.ckb`.split(`.`),n=this.services?.languageUtils||new Ji(sa());return e.toLowerCase().indexOf(`-latn`)>1?`ltr`:t.indexOf(n.getLanguagePartFromCode(e))>-1||e.toLowerCase().indexOf(`-arab`)>1?`rtl`:`ltr`}static createInstance(t={},n){return new e(t,n)}cloneInstance(t={},n=la){let r=t.forkResourceStore;r&&delete t.forkResourceStore;let i={...this.options,...t,isClone:!0},a=new e(i);return(t.debug!==void 0||t.prefix!==void 0)&&(a.logger=a.logger.clone(t)),[`store`,`services`,`language`].forEach(e=>{a[e]=this[e]}),a.services={...this.services},a.services.utils={hasLoadedNamespace:a.hasLoadedNamespace.bind(a)},r&&(a.store=new Bi(Object.keys(this.store.data).reduce((e,t)=>(e[t]={...this.store.data[t]},e[t]=Object.keys(e[t]).reduce((n,r)=>(n[r]={...e[t][r]},n),e[t]),e),{}),i),a.services.resourceStore=a.store),a.translator=new qi(a.services,i),a.translator.on(`*`,(e,...t)=>{a.emit(e,...t)}),a.init(i,n),a.translator.options=i,a.translator.backendConnector.services.utils={hasLoadedNamespace:a.hasLoadedNamespace.bind(a)},a}toJSON(){return{options:this.options,store:this.store,language:this.language,languages:this.languages,resolvedLanguage:this.resolvedLanguage}}};const L=da.createInstance();L.createInstance=da.createInstance,L.createInstance,L.dir,L.init,L.loadResources,L.reloadResources,L.use,L.changeLanguage,L.getFixedT,L.t,L.exists,L.setDefaultNamespace,L.hasLoadedNamespace,L.loadNamespaces,L.loadLanguages;const fa=/&(?:amp|#38|lt|#60|gt|#62|apos|#39|quot|#34|nbsp|#160|copy|#169|reg|#174|hellip|#8230|#x2F|#47);/g,pa={"&amp;":`&`,"&#38;":`&`,"&lt;":`<`,"&#60;":`<`,"&gt;":`>`,"&#62;":`>`,"&apos;":`'`,"&#39;":`'`,"&quot;":`"`,"&#34;":`"`,"&nbsp;":` `,"&#160;":` `,"&copy;":`©`,"&#169;":`©`,"&reg;":`®`,"&#174;":`®`,"&hellip;":`…`,"&#8230;":`…`,"&#x2F;":`/`,"&#47;":`/`},ma=e=>pa[e];let ha={bindI18n:`languageChanged`,bindI18nStore:``,transEmptyNodeValue:``,transSupportBasicHtmlNodes:!0,transWrapTextNodes:``,transKeepBasicHtmlNodesFor:[`br`,`strong`,`i`,`p`],useSuspense:!0,unescape:e=>e.replace(fa,ma)};const ga=(e={})=>{ha={...ha,...e}},_a={type:`3rdParty`,init(e){ga(e.options.react)}};var va=/* @__PURE__ */ e({changelog:()=>ya,default:()=>ba});const ya={homeAria:`FreeCut home`,backToHome:`Back to home`,releaseNotes:`Release notes`,title:`What's new in FreeCut`,description:`A weekly cut of new editing tools, workflow improvements, and fixes. The newest release is open; expand any earlier week to see its full change list.`,latest:`Latest`,changeCount_one:`{{count}} change`,changeCount_other:`{{count}} changes`,initialRelease:`Initial release`,ctaTitle:`Ready to make something?`,ctaDescription:`Open FreeCut and put the latest tools to work.`,openFreeCut:`Open FreeCut`};var ba={changelog:ya},xa=/* @__PURE__ */ e({default:()=>Ca,editor:()=>Sa});const Sa=/*#__PURE__*/ JSON.parse(`{"compose":{"title":"Compositions","newComposition":"New composition","newCompositionShort":"New Comp","addItem":"Add Item","emptyTitle":"No compositions yet","emptyDescription":"Create a composition to start building a layered scene.","chooseTitle":"Choose a composition","chooseDescription":"Open a Motion composition from the media library, or create one here.","compositionPicker":"Motion composition","dropAssetsHint":"Drop media, text, shapes, or compositions here","compositionCycle":"A composition cannot contain itself.","propertyLinkCycle":"That property link would create a cycle.","parentPickWhipSelf":"A layer cannot parent itself.","parentPickWhipUnsupportedChild":"{{name}} cannot be parented.","parentPickWhipUnsupportedTarget":"{{name}} cannot be used as a transform parent.","parentPickWhipAlreadyParented":"{{name}} is already this layer’s parent.","parentPickWhipCycle":"This parent link would create a circular dependency.","parentPickWhipDuplicateTransform":"{{name}} already drives this layer’s transform. Parenting it would apply the transform twice.","unsupportedDrop":"This item cannot be added as a Motion layer.","mediaDropFailed":"Could not load the dropped media.","openComposition":"Open {{name}}","insertAsLayer":"Insert as layer","insertAsLayerNamed":"Insert {{name}} as layer","addTextLayer":"Add text layer","addShapeLayer":"Add shape layer","textLayer":"Text","shapeLayer":"Shape","solidColorLayer":"Solid Color","gradientLayer":"Gradient","toggleGraph":"Toggle graph editor","graph":"Graph","toggleCurves":"Toggle motion curves","curves":"Curves","motionCurves":"Motion curves","groupSelected":"Create Layer Group from selected layers","group":"Layer Group","groupName":"Layer Group {{count}}","ungroup":"Ungroup Layers","deleteLayerGroupAndContents":"Delete Layer Group and Contents","layerGroupName":"Layer group name","layerGroupDescription":"Organize layers and move them together. Use Parent for transform inheritance.","expandGroup":"Expand layer group","collapseGroup":"Collapse layer group","showGroup":"Show layer group","hideGroup":"Hide layer group","unlockGroup":"Unlock layer group","lockGroup":"Lock layer group","lockedByLayerGroup":"Locked by Layer Group","soloGroup":"Solo layer group","groupLayerCount":"{{count}} layers","reorderLayer":"Drag to reorder layer","reorderGroup":"Drag to reorder layer group","layers":"Layers","layerTimeline":"Motion timeline","emptyLayers":"Add a text or shape layer to begin.","collapseLayerProperties":"Collapse layer properties","expandLayerProperties":"Expand layer properties","showLayer":"Show layer","hideLayer":"Hide layer","unlockLayer":"Unlock layer","lockLayer":"Lock layer","lockAllLayersHint":"Shift-click to lock or unlock every layer","disableSolo":"Disable solo","soloLayer":"Solo layer","inFrame":"In frame","outFrame":"Out frame","inColumn":"In","outColumn":"Out","inPoint":"In point — start of the render range","outPoint":"Out point — end of the render range","trimToActiveRegion":"Trim Comp to Active Region","trimToActiveRegionTooltip":"Trim the composition to the in/out region — layers shift back and the canvas becomes the region","blendMode":"Blend mode","moveLayerUp":"Move layer up","moveLayerDown":"Move layer down","removeKeyframeAtCurrentFrame":"Remove keyframe at current frame","addKeyframeAtCurrentFrame":"Add keyframe at current frame","atFrame":"at {{frame}}f","properties":{"positionX":"Position X","positionY":"Position Y","width":"Width","height":"Height","anchorX":"Anchor X","anchorY":"Anchor Y","rotation":"Rotation","opacity":"Opacity","cornerRadius":"Corner radius","volume":"Volume"},"dialog":{"title":"New composition","description":"Create a layer-based 2D composition. These settings are independent from the main sequence.","name":"Name","namePlaceholder":"Composition 1","width":"Width","height":"Height","frameRate":"Frame rate","durationSeconds":"Duration (seconds)","create":"Create"}},"miniTimeline":{"inPoint":"In point","outPoint":"Out point"},"animateTimeline":{"label":"Animate timeline","noClip":"No clips to animate","animatedClip":"Animated"},"animatePresets":{"title":"Motion Library","animationsHeading":"Animations","saveButton":"Save","saveButtonLong":"Save Animation","searchPlaceholder":"Search animations…","clearSearch":"Clear search","compatibleOnly":"Compatible","compatibleOnlyHint":"Show compatible animations only","noMatches":"No matching animations.","empty":"No saved animations yet","savedToast":"Saved “{{name}}”","appliedToast":"Applied “{{name}}”","applyFailed":"Could not apply preset","transitionBlocked":"Couldn’t apply: the animation falls inside a transition region.","saveFailed":"Could not save preset","deleteLabel":"Delete preset","incompatibleType":"Needs a {{type}} clip","incompatibleProperty":"Target is missing an animated property","selectClipFirst":"Select a clip to apply","noAnimationToSave":"Select a clip with keyframes or live motion to save","dialog":{"title":"Save animation preset","description":"Save this clip’s keyframes and live motion as a reusable animation for this project.","nameLabel":"Preset name","namePlaceholder":"My animation","duplicateWarning":"A preset with this name exists and will be overwritten.","save":"Save","overwrite":"Overwrite","cancel":"Cancel"}},"animateStages":{"presetsHint":"Presets drop editable keyframes — refine them in the graph.","continuousTitle":"Loop & behaviors","continuousHint":"Layer behaviors and text loops run live and non-destructive until baked or removed.","liveBadge":"Live","editableBadge":"Editable keyframes","scopeLayer":"Layer","scopeText":"Text","appliedTitle":"Applied","keyframedChip":"{{count}} keyframed","clearKeyframes":"Clear keyframes","manualKeyframes":"Manual keyframes","keyframeCount_one":"{{count}} keyframe","keyframeCount_other":"{{count}} keyframes","generatedKeyframes":"Generated keyframes","removeManualKeyframes":"Remove manual keyframes","removePresetApplication":"Remove {{name}} keyframes","additiveLayer":"Additive layer","removeMotionLayer":"Remove {{name}} layer","vectorProperties":{"position":"Position","scale":"Scale","anchor":"Anchor"},"removeModulator":"Remove {{name}}","audioPulseChip":"Audio pulse","removeAudioPulse":"Remove audio pulse","presetParameters":"Layer preset parameters","presetParametersHint":"Affects built-in layer presets, including additive layers.","savedLayerUnsupported":"Saved animations cannot be converted to an additive layer yet. Use Replace region or Merge keys.","onApply":"On apply","applyMode":{"replace":"Replace region","merge":"Merge keys","layer":"Add layer"}},"editAnimation":{"quickTitle":"Quick animate","quickHint":"Add a ready-made clip animation. It stays editable in the timing lane.","appliedHint":"Everything currently moving on this clip.","textHint":"Animate characters, words, lines, or the whole text clip.","motionClipTitle":"Motion Clip","motionClipCreateHint":"Promote this clip to a layered composition for advanced animation.","motionClipOpenHint":"This clip is a layered Motion composition.","createMotionClip":"Create Motion Clip","openInMotion":"Open in Motion","untitledClip":"Untitled clip"},"motionGenerator":{"title":"Generator","intensity":"Intensity","duration":"Duration","modulatorsTitle":"Modulators","modulatorApplied":"Applied {{name}} to {{count}} clip(s)","modulatorRemoved":"Removed {{name}}","modulatorApplyFailed":"Could not apply modulator","bakeToKeyframes":"Bake to keyframes","bakeToKeyframesHint":"Flatten procedural motion on the selected clips into editable keyframes","bakeConfirmTitle":"Bake motion to keyframes?","bakeConfirmDescription":"This samples the final visible motion on every frame, replaces existing keyframes on the affected properties, and removes the live motion layers and modifiers. You can undo this operation.","bakeConfirmAction":"Bake motion","bakeNoMotion":"No procedural motion to bake on the selection","motionBaked":"Baked motion on {{count}} clip(s)","modulators":{"floatDrift":"Float drift","breathPulse":"Breath pulse","microShake":"Micro shake","sway":"Sway","spin":"Spin"},"removeAction":"Remove"},"motionPresets":{"textIncompatible":"Not suited for text","categories":{"entrance":"Entrance","exit":"Exit","emphasis":"Emphasis"},"items":{"fadeIn":"Fade In","slideInLeft":"Slide In Left","slideInRight":"Slide In Right","slideInUp":"Slide In Up","slideInDown":"Slide In Down","popIn":"Pop In","zoomIn":"Zoom In","spinIn":"Spin In","bounceIn":"Bounce In","fadeOut":"Fade Out","slideOutLeft":"Slide Out Left","slideOutRight":"Slide Out Right","slideOutUp":"Slide Out Up","slideOutDown":"Slide Out Down","popOut":"Pop Out","zoomOut":"Zoom Out","pulse":"Pulse","shake":"Shake","wobble":"Wobble","flash":"Flash"}},"shortcutsDialog":{"title":"Keyboard Shortcuts","description":"Edit keyboard shortcut bindings."},"interactionLock":{"maskEditing":"Finish or exit mask editing to continue"},"localInferencePill":{"loading":"Local AI Loading","downloading":"Local AI Downloading","loadingCache":"Local AI Loading Cache","preparing":"Local AI Preparing","active":"Local AI Active","error":"Local AI Error","ready":"Local AI Ready","jobs_one":"{{count}} job","jobs_other":"{{count}} jobs","jobs":"{{count}} job(s)"},"clearKeyframesDialog":{"titleProperty":"Clear {{property}} Keyframes","titleAll":"Clear All Keyframes","descriptionProperty_one":"Are you sure you want to clear all {{property}} keyframes from {{count}} clip?","descriptionProperty_other":"Are you sure you want to clear all {{property}} keyframes from {{count}} clips?","descriptionAll_one":"Are you sure you want to clear all keyframes from {{count}} clip?","descriptionAll_other":"Are you sure you want to clear all keyframes from {{count}} clips?","undoHint":"This action can be undone with Ctrl+Z.","confirm":"Clear Keyframes","descriptionProperty":"Clear {{property}} keyframes from {{count}} selected item(s)?","descriptionAll":"Clear all keyframes from {{count}} selected item(s)?"},"projectUpgradeDialog":{"title":"Upgrade Project Before Opening","versionMismatch":"<strong>{{projectName}}</strong> was saved with project schema v{{storedSchemaVersion}}, but this build expects v{{currentSchemaVersion}}.","explanation":"FreeCut can upgrade it for you before loading the editor. A backup of the pre-upgrade project will be created first so you can restore the old data if anything looks off.","backupCopy":"Backup copy: <strong>{{backupName}}</strong>","creatingBackup":"Creating Backup...","confirm":"Create Backup & Upgrade"},"autoSave":{"failed":"Auto-save failed"},"whatsNew":{"title":"What's New","thisWeek":"This Week","asOf":"As of {{date}}","weekOf":"Week of {{range}}","newBadge":"New","released":"Released: v{{version}}","preRelease":"Pre-release","fullChangelog":"Full changelog","groupAdded":"Added","groupFixed":"Fixed","groupImproved":"Improved"},"transitions":{"hintClickToApply":"Click to apply to the selected cut, or drag a transition onto any valid cut in the timeline.","hintUnavailable":"Drag a transition onto a valid cut. Click-to-apply is unavailable here: {{reason}}.","hintSelectOne":"Drag a transition onto a valid cut, or place clips next to each other and select one clip to click-apply.","hintSelectSingle":"Drag a transition onto a valid cut, or select a single video or image clip to click-apply.","hintSelectClip":"Drag a transition onto a valid cut, or select a video or image clip to add a transition to its neighbor.","category":{"basic":"Basic","dissolve":"Dissolve","motion":"Motion","wipe":"Wipe","slide":"Slide","flip":"Flip","mask":"Mask","iris":"Iris","shape":"Shape","light":"Light","chromatic":"Chromatic","custom":"Custom"}},"transitionPanel":{"sectionTitle":"Transition","preset":"Preset","presetTooltip":"Transition style preset","selectPreset":"Select preset","searchTransitions":"Search transitions","noTransitionsFound":"No transitions found","notFound":"Transition not found","duration":"Duration","durationTooltip":"Transition duration","resetToDefault":"Reset to 1s","placement":"Placement","placementTooltip":"Position the transition before, across, or after the cut","placementLeft":"Left","placementCenter":"Center","placementRight":"Right","placementLeftTooltip":"Place transition before the cut","placementCenterTooltip":"Center transition on the cut","placementRightTooltip":"Place transition after the cut","placementAria":"{{label}} placement","placementDisabled":"{{title}} (not enough source handle)","ease":"Ease","easeTooltip":"Easing curve for the transition","easeLinear":"Linear","easeIn":"In","easeOut":"Out","easeInOut":"In & Out","direction":"Direction","directionTooltip":"Direction for the transition motion","directionLeft":"Left","directionRight":"Right","directionTop":"Top","directionBottom":"Bottom","resetParam":"Reset {{label}}","paramColorAria":"{{label}} color"},"propertiesSidebar":{"title":"Properties","clipsSelected_one":"{{count}} clip selected","clipsSelected_other":"{{count}} clips selected","dockToPreview":"Dock to preview","expandFullColumn":"Expand full column","showPanel":"Show Properties Panel","clipsSelected":"{{count}} clips selected"},"markerPanel":{"notFound":"Marker not found","title":"Marker","frame":"Frame","time":"Time","label":"Label","color":"Color","deleteMarker":"Delete Marker"},"markerList":{"title":"Markers","empty":"No markers","emptyHint":"Press M to add a marker at the playhead","clearAll":"Clear all","remove":"Remove marker"},"canvasPanel":{"updateFailed":"Failed to update canvas settings","tryAgain":"Please try again.","noProjectLoaded":"No project loaded","canvas":"Canvas","swap":"Swap","background":"Background","resetToBlack":"Reset to black","duration":"Duration","compositionDuration":"Comp Duration","switchToSeconds":"Switch to seconds","switchToFrames":"Switch to frames","timecode":"Timecode","frameRate":"Frame Rate","totalFrames":"Total Frames"},"clipPanel":{"tabVideo":"Video","tabAudio":"Audio","tabEffects":"Effects","adjustmentLayerHint":"Effects on adjustment layers apply to all items on tracks above.","tabText":"Text","tabAnimation":"Animation","tabShape":"Shape"},"gifSection":{"animation":"Animation","speed":"Speed","resetSpeed":"Reset to 1x"},"lottieSection":{"title":"Lottie","speed":"Speed","resetSpeed":"Reset to 1x","reverse":"Reverse","loop":"Loop","pingpong":"Ping-pong","trimIn":"Start frame","trimOut":"End frame","text":"Text","colors":"Colors","colorGroup":"{{count}} shapes","resetColors":"Reset all","animation":"Animation","animationN":"Animation {{index}}","theme":"Theme","themeNone":"None","marker":"Marker","markerPlaceholder":"Jump to marker…","properties":"Properties","resetProperties":"Reset all","otherColors":"Other colors ({{count}})"},"cornerPinSection":{"title":"Corner Pin","exitEditor":"Exit corner pin editor","editOnPreview":"Edit corners on preview","editing":"Editing...","edit":"Edit","reset":"Reset corner pin"},"fillSection":{"composite":"Composite","opacity":"Opacity","resetOpacity":"Reset to 100%","blend":"Blend","blendNormal":"Normal","blendMixed":"Mixed","radius":"Radius","resetRadius":"Reset to 0"},"fontPicker":{"selectFont":"Select font","searchFonts":"Search fonts...","livePreview":"Live Preview","allFonts":"All Fonts","fontOptions":"Font options","noMatch":"No fonts match your search.","previewPangram":"The quick brown fox jumps over the lazy dog"},"layoutSection":{"transform":"Transform","position":"Position","resetPosition":"Reset to center","size":"Size","unlockAspect":"Unlock aspect ratio","lockAspect":"Lock aspect ratio","resetSize":"Reset to original size","rotation":"Rotation","resetRotation":"Reset rotation","anchor":"Anchor","resetAnchor":"Reset anchor to center","flip":"Flip","flipHorizontalAria":"Flip video horizontally","flipVerticalAria":"Flip video vertically","horizontal":"Horizontal","horizontalMixed":"Horizontal (mixed)","vertical":"Vertical","verticalMixed":"Vertical (mixed)"},"shapeSection":{"shape":"Shape","type":"Type","mixed":"Mixed","selectShape":"Select shape","typeRectangle":"Rectangle","typeCircle":"Circle","typeTriangle":"Triangle","typeEllipse":"Ellipse","typeStar":"Star","typePolygon":"Polygon","typeHeart":"Heart","solidColor":"Solid Color","gradient":"Gradient","path":"Path","editPath":"Edit Path","editPathHint":"Drag points and handles in the preview.","fill":"Fill","fillType":"Fill Type","fillTypeSolid":"Solid","fillTypeLinear":"Linear Gradient","fillColor":"Fill Color","gradientStartColor":"Start Color","gradientEndColor":"End Color","gradientAngle":"Gradient Angle","gradientColors":"Colors","swapGradientColors":"Swap Colors","strokeColor":"Stroke Color","reversePath":"Reverse Path","pathClosure":"Path","openPath":"Open","closedPath":"Closed","openPathHint":"Open paths use strokes and endpoint caps; they do not render a fill.","closedPathHint":"Closed paths support fills, joins, and a selectable first vertex.","firstVertex":"First Vertex","setSelectedFirst":"Set Selected First","lineCap":"Line Cap","capButt":"Butt","capRound":"Round","capSquare":"Square","lineJoin":"Line Join","joinMiter":"Miter","joinRound":"Round","joinBevel":"Bevel","miterLimit":"Miter Limit","penFinishHint":"Finish for an open path, or click the first node to close it.","finishOpenPath":"Finish Open Path","strokeWidth":"Stroke W.","stroke":"Stroke","noVisibleAppearance":"This shape has no visible fill or stroke.","enableStroke":"Enable Stroke","radius":"Radius","direction":"Direction","directionUp":"Up","directionDown":"Down","directionLeft":"Left","directionRight":"Right","points":"Points","innerRadius":"Inner R.","trimPaths":"Trim Paths","trimStart":"Start","trimEnd":"End","trimOffset":"Offset","taper":"Taper","taperStartWidth":"Start Width","taperEndWidth":"End Width","taperStartLength":"Start Length","taperEndLength":"End Length","useAsMask":"Use as Mask","on":"On","off":"Off","maskType":"Mask Type","selectType":"Select type","maskTypeClip":"Clip (Hard edges)","maskTypeAlpha":"Alpha (Soft edges)","feather":"Feather","resetFeather":"Reset to 10px","resetToDefault":"Reset to default","invert":"Invert"},"subtitleSection":{"title":"Subtitle","multiSelectHint":"{{segments}} segments selected · {{cues}} cues total. Style applies to all. Select a single segment to edit individual cues.","trackLabel":"Track {{number}}","transcript":"Transcript","cueCount_one":"{{count}} cue","cueCount_other":"{{count}} cues","seekToCue":"Seek playhead to this cue","start":"Start","end":"End","italic":"Italic","bold":"Bold","underline":"Underline","cuePosition":"Cue position: {{vertical}} {{horizontal}}","showSubtitle":"Show subtitle"},"audioSection":{"audio":"Audio","gain":"Gain","resetGain":"Reset to 0 dB","fadeIn":"Fade In","fadeOut":"Fade Out","resetToZero":"Reset to 0","pitch":"Pitch","semitones":"Semi Tones","resetSemitones":"Reset semitone pitch","cents":"Cents","resetCents":"Reset cent pitch","equalizer":"Equalizer"},"captionStyleControls":{"stylePreset":"Style preset","color":"Color","size":"Size","vertical":"Vertical","background":"Background","on":"On","off":"Off","padding":"Padding"},"captionPresets":{"netflixHint":"Inter on a rounded dark box, lower-third — broadcast-grade neutral.","youtubeHint":"Roboto with a soft drop shadow, no box — the auto-captions vibe.","boldYellowHint":"Roboto Slab in cinema yellow with a black drop shadow — DVD-era classic.","outlinedHint":"Manrope with a hairline outline — clean, modern, no shadow.","tiktokHint":"Anton display, oversized and centered — vertical-video viral look."},"alignment":{"left":"Align Left","centerHorizontally":"Center Horizontally","right":"Align Right","top":"Align Top","centerVertically":"Center Vertically","bottom":"Align Bottom","distributeHorizontally":"Distribute Horizontally","distributeVertically":"Distribute Vertically"},"projectMediaMatch":{"updateFailed":"Failed to update project settings","tryAgain":"Please try again.","title":"Match Project To First Video?","descriptionWithFile":"\\"{{fileName}}\\" is the first video added to this project.","description":"The first imported video can define the project size and frame rate.","current":"Current","clip":"Clip","size":"Size","frameRate":"Frame rate","fpsRoundedHint":"FreeCut matches imported video to the closest supported project frame rate. This clip would use {{fps}} fps.","keepCurrent":"Keep Current","fpsOnly":"FPS Only","sizeOnly":"Size Only","matchBoth":"Match Both","matchFps":"Match FPS","matchSize":"Match Size"},"editor":{"appLabel":"FreeCut Video Editor","upgrading":"Upgrading project…","backupCreated":"Backup created before upgrade","backupFailed":"Failed to create backup before upgrade","tryAgain":"Please try again.","projectSaved":"Project saved","projectSaveFailed":"Failed to save project","projectBundle":"FreeCut Project Bundle"},"audioMeters":{"meters":"Meters","mixer":"Mixer","floatMixer":"Float Mixer","panelMode":"Panel mode","audioMeter":"Audio meter","audioMixer":"Audio mixer"},"videoSection":{"cropBottom":"Crop Bottom","cropLeft":"Crop Left","cropRight":"Crop Right","cropTop":"Crop Top","cropping":"Cropping","fadeIn":"Fade In","fadeOut":"Fade Out","playback":"Playback","resetCropBottom":"Reset Crop Bottom","resetCropLeft":"Reset Crop Left","resetCropRight":"Reset Crop Right","resetCropTop":"Reset Crop Top","resetSoftness":"Reset Softness","resetSpeed":"Reset Speed","resetToZero":"Reset to zero","softness":"Softness","speed":"Speed"},"mediaSidebar":{"media":"Media","text":"Text","shapes":"Shapes","effects":"Effects","transitions":"Transitions","ai":"AI","collapsePanel":"Collapse panel","expandPanel":"Expand panel","keyframeEditor":"Keyframe editor","hideKeyframeEditor":"Hide keyframe editor","showKeyframeEditor":"Show keyframe editor","templates":"Templates","textGroupSingle":"Single","textGroupTwoSpans":"2 spans","textGroupThreeSpans":"3 spans","addText":"Add text","pen":"Pen","penToolHint":"Draw a custom path shape with the pen tool","adjustmentLayer":"Adjustment layer","blankAdjustmentLayer":"Blank adjustment layer","presets":"Presets"},"textSection":{"sectionTitle":"Text","content":"Content","single":"Single","twoSpans":"2 Spans","threeSpans":"3 Spans","mixedNone":"Mixed / None","selectPreset":"Select preset","span":"Span {{count}}","spanText":"Span {{count}} text","eyebrow":"Eyebrow","eyebrowText":"Eyebrow text","title":"Title","titleText":"Title text","subtitle":"Subtitle","subtitleText":"Subtitle text","text":"Text","enterText":"Enter text...","defaultText":"Your Text Here","selectFont":"Select font","size":"Size","spacing":"Spacing","scale":"Scale","font":"Font","weight":"Weight","style":"Style","align":"Align","color":"Color","background":"Background","clear":"Clear","clearBackground":"Clear background","lineHeightShort":"Line H.","padding":"Padding","radius":"Radius","mixed":"Mixed","selectWeight":"Select weight","bold":"Bold","boldUnavailable":"Bold is not available for this font","italic":"Italic","underline":"Underline","italicSpan":"Italic {{label}}","underlineSpan":"Underline {{label}}","alignLeft":"Align Left","alignCenter":"Align Center","alignRight":"Align Right","alignTop":"Align Top","alignMiddle":"Align Middle","alignBottom":"Align Bottom","effects":"Effects","presets":"Presets","fontWeights":{"regular":"Regular","medium":"Medium","semibold":"Semibold","bold":"Bold"},"effectPresets":{"none":"None","shadow":"Shadow","outline":"Outline","glow":"Glow"},"shadow":"Shadow","shadowX":"Shadow X","shadowY":"Shadow Y","shadowBlur":"Shadow B.","strokeWidth":"Stroke W.","stroke":"Stroke","animation":"Animation","intro":"Intro","outro":"Outro","animationFooter":"Applies short ease-out text motion at the start or end of each selected clip.","animationPresets":{"none":"None","fade":"Fade","rise":"Rise","drop":"Drop","left":"Left","right":"Right","tilt":"Tilt","pop":"Pop","swing":"Swing"}},"tts":{"seek":"Seek","dialogTitle":"Generate audio from text","dialogDescription":"Generate speech and insert it at the text clip's position.","kokoroUnsupported":"WebGPU is not available in this browser. Kokoro TTS needs Chrome 113+, Edge 113+, or Safari 26+.","mossUnsupported":"Browser-managed storage is not available in this browser. MOSS multilingual TTS works best in a recent Chromium browser.","supertonicUnsupported":"This browser cannot run the local Supertonic TTS runtime. Try a recent Chrome or Edge browser.","engine":"Engine","engineSupportDetails":"TTS engine support details","kokoroDescription":"English voices on WebGPU.","supertonicDescription":"31-language local ONNX voices on WebGPU or WASM.","supportedLanguages":"Supported languages: {{languages}}.","kokoroOption":"Kokoro (English, WebGPU)","mossOption":"MOSS Nano (20 languages, CPU)","supertonicOption":"Supertonic 3 (31 languages, local ONNX)","language":"Language","autoDetectLanguage":"Auto detect","voice":"Voice","text":"Text","textPlaceholder":"Enter the text you want to hear spoken...","expressiveTags":"Expressive tags","speed":"Speed","progressPreparing":"Preparing local TTS...","insertedAndLinked":"Inserted and linked","generate":"Generate","generating":"Generating...","regenerate":"Regenerate","insertAndLink":"Insert and link","inserting":"Inserting...","errors":{"openProject":"Open a project before generating audio.","enterText":"Enter some text to synthesize.","kokoroUnsupported":"WebGPU is required for Kokoro TTS. Try Chrome 113+, Edge 113+, or Safari 26+.","mossUnsupported":"Browser-managed storage is required for MOSS multilingual TTS. Try a recent Chromium browser.","supertonicUnsupported":"This browser cannot run the local Supertonic TTS runtime. Try a recent Chrome or Edge browser.","generateFailed":"Failed to generate speech.","insertFailed":"Failed to save and insert audio."},"notifications":{"addedAndLinked":"Added \\"{{fileName}}\\" to timeline and linked with text.","savedNoTrack":"Saved \\"{{fileName}}\\" but no audio track is available."}},"aiPanel":{"textToSpeech":"Text to Speech","collapseTextToSpeech":"Collapse text to speech","expandTextToSpeech":"Expand text to speech","runsLocally":"{{runtime}} runs locally in the browser on {{backend}}.","history":"History ({{count}}) - {{size}}","clearAll":"Clear all","musicGeneration":"Music Generation","collapseMusicGeneration":"Collapse music generation","expandMusicGeneration":"Expand music generation","musicGenerationInfo":"Music generation info","musicgenDescription":"Uses Xenova's browser-ready MusicGen model through Transformers.js. The first download is large, then it stays cached locally.","musicgenPromptHint":"Prompt with genre, mood, tempo, and instrumentation. Shorter clips finish much faster.","musicgenUnsupported":"WebGPU is not available in this browser. MusicGen needs Chrome 113+, Edge 113+, or Safari 26+.","prompt":"Prompt","presets":"Presets","musicPromptPlaceholder":"Describe the kind of music you want to generate...","length":"Length","generateMusic":"Generate Music","musicHistory":"Music History ({{count}}) - {{size}}","remove":"Remove","saved":"Saved","saving":"Saving...","saveAndInsert":"Save & Insert","saveToLibrary":"Save to Library","progressPreparingMusic":"Preparing local music generation...","errors":{"describeMusic":"Describe the music you want to generate.","musicgenUnsupported":"WebGPU is required for MusicGen. Try Chrome 113+, Edge 113+, or Safari 26+.","generateMusicFailed":"Failed to generate music.","saveAudioFailed":"Failed to save audio to the media library."},"notifications":{"savedToLibrary":"Saved \\"{{fileName}}\\" to the media library.","savedAndAdded":"Saved \\"{{fileName}}\\" and added to timeline."},"defaultTtsPrompt":"Welcome to freecut. This voice was generated locally in the browser.","musicPresets":{"lofiChillLabel":"Lo-fi Chill","lofiChillPrompt":"Warm lo-fi beat with dusty drums, mellow bass, and a dreamy synth lead","pop80sLabel":"80s Pop","pop80sPrompt":"80s pop track with bassy drums and synth","rock90sLabel":"90s Rock","rock90sPrompt":"90s rock song with loud guitars and heavy drums","upbeatEdmLabel":"Upbeat EDM","upbeatEdmPrompt":"A light and cheery EDM track, with syncopated drums, airy pads, and strong emotions bpm: 130","countryLabel":"Country","countryPrompt":"A cheerful country song with acoustic guitars","lofiElectroLabel":"Lo-fi Electro","lofiElectroPrompt":"Lofi slow bpm electro chill with organic samples"}},"colorPanel":{"dockLabel":"Color grading workspace","dockTitle":"Color","emptyState":"Select a clip to grade","adjustmentLayerLabel":"Grade"}}`);var Ca={editor:Sa},wa=/* @__PURE__ */ e({categories:()=>Ea,colorPanel:()=>Fa,curves:()=>ka,default:()=>La,gradientMap:()=>Ta,lut:()=>Ia,options:()=>Pa,panel:()=>Da,params:()=>Na,powerWindow:()=>Ma,qualifier:()=>ja,section:()=>Oa,wheels:()=>Aa});const Ta={addStop:`Add Stop`,removeStop:`Remove stop`},Ea={color:`Color`,blur:`Blur`,distort:`Distort`,stylize:`Stylize`,keying:`Keying`},Da={disableEffect:`Disable Effect`,enableEffect:`Enable Effect`,off:`Off`,on:`On`,removeEffect:`Remove Effect`,resetToDefaults:`Reset To Defaults`,moveUp:`Move effect up`,moveDown:`Move effect down`,editInColor:`Edit in Color`},Oa={addEffect:`Add Effect`,disableAll:`Disable All`,emptyState:`No effects yet`,enableAll:`Enable All`,noEffectsFound:`No effects found`,presets:`Presets`,searchEffects:`Search effects`,title:`Effects`,myPresets:`My presets`,deletePreset:`Delete preset`},ka={channel:`Channel`,dragHint:`Drag points to adjust {{channel}} curve`,resetChannel:`Reset Channel`,channelMaster:`Master`,channelRed:`Red`,channelGreen:`Green`,channelBlue:`Blue`,multiPointHint:`Click the {{channel}} curve to add a point. Double-click a point to remove it.`},Aa={adjustWheel:`Adjust {{name}} wheel`,autoBalance:`Auto balance`,pickWhiteBalance:`White balance picker`,pickBlackPoint:`Pick black point`,pickWhitePoint:`Pick white point`,balance:`Balance`,primaries:`Primaries`,primariesColorWheels:`Primaries - Color Wheels`,resetWheel:`Reset {{name}}`,shadows:`Shadows`,midtones:`Midtones`,highlights:`Highlights`},ja={key:`Key`,matte:`Matte`,correction:`Correction`,hueBand:`Hue range selector`},Ma={window:`Window`,matte:`Matte`,correction:`Correction`,ellipse:`Ellipse`,rectangle:`Rectangle`,editOnCanvas:`Edit on canvas`,editingOnCanvas:`Editing on canvas`},Na={flow:`Flow`,span:`Span`,preset:`Palette`,customStops:`Custom Stops`,mix:`Mix`,font:`Font`,customChars:`Custom Characters`,transparentBg:`Transparent Background`,edgeDetect:`Edge Detection`,coverage:`Coverage`,blockSize:`Block Size`,curvature:`Curvature`,scanlines:`Scanlines`,vignette:`Vignette`,amount:`Amount`,angle:`Angle`,radius:`Radius`,samples:`Samples`,centerX:`Center X`,centerY:`Center Y`,exposure:`Exposure (EV)`,offset:`Offset`,gamma:`Gamma`,contrast:`Contrast`,pivot:`Pivot`,lift:`Lift`,gain:`Gain`,blackPoint:`Black Point`,whitePoint:`White Point`,midDetail:`Mid/Detail`,colorBoost:`Color Boost`,lumMix:`Lum Mix`,offsetHue:`Offset Hue`,offsetAmount:`Offset Amount`,inputBlack:`Input Black`,inputWhite:`Input White`,outputBlack:`Output Black`,outputWhite:`Output White`,temperature:`Temperature`,tint:`Tint`,saturation:`Saturation`,shift:`Shift`,horizontal:`Horizontal`,vertical:`Vertical`,size:`Size`,pattern:`Pattern`,mode:`Mode`,style:`Style`,shape:`Shape`,palette:`Palette`,cellSize:`Cell Size`,scale:`Scale`,offsetX:`Offset X`,offsetY:`Offset Y`,strength:`Strength`,invert:`Invert`,softness:`Softness`,rings:`Rings`,samplesPerRing:`Samples/Ring`,density:`Density`,opacity:`Opacity`,speed:`Speed`,level:`Level`,roundness:`Roundness`,keyColor:`Key Color`,tolerance:`Tolerance`,spillSuppression:`Spill Suppression`,charSet:`Character Set`,fontSize:`Font Size`,letterSpacing:`Letter Spacing`,lineHeight:`Line Height`,matchSourceColor:`Match Source Color`,textColor:`Text Color`,bgColor:`Background`,colorSaturation:`Saturation`,asciiOpacity:`ASCII Opacity`,originalOpacity:`Original Opacity`,colorBack:`Back Color`,colorShadow:`Shadow Color`,colorHighlight:`Highlight Color`,shadows:`Shadows`,highlights:`Highlights`,distortionShape:`Distortion Shape`,distortion:`Distortion`,stretch:`Stretch`,blur:`Blur`,edges:`Edges`,margin:`Margin`,marginLeft:`Left Margin`,marginRight:`Right Margin`,marginTop:`Top Margin`,marginBottom:`Bottom Margin`,grainMixer:`Grain Mixer`,grainOverlay:`Grain Overlay`,segments:`Segments`,rotation:`Rotation`,amplitudeX:`Horizontal Amp`,amplitudeY:`Vertical Amp`,frequencyX:`Horizontal Freq`,frequencyY:`Vertical Freq`,frequency:`Frequency`,decay:`Decay`,phase:`Phase`,chroma:`Chroma`,scanlineMix:`Scanlines`,glowColor:`Glow Color`,colorFront:`Front Color`,originalColors:`Original Colors`,inverted:`Inverted`,grid:`Grid`,type:`Type`,grainSize:`Grain Size`,sizeX:`Width`,sizeY:`Height`,feather:`Feather`,hueCenter:`Hue Center`,hueWidth:`Hue Width`,hueSoftness:`Hue Softness`,satLow:`Saturation Low`,satHigh:`Saturation High`,satSoftness:`Saturation Softness`,lumaLow:`Luma Low`,lumaHigh:`Luma High`,lumaSoftness:`Luma Softness`,invertMask:`Invert Mask`,showMask:`Show Mask`},Pa={fire:`Fire`,ice:`Ice`,sunset:`Sunset`,grayscale:`Grayscale`,monospace:`Monospace`,ascii:`ASCII Ramp`,dense:`Dense`,binary:`Binary`,symbols:`Symbols`,custom:`Custom`,standard:`Standard`,simple:`Simple`,blocks:`Blocks`,dots:`Dots`,minimal:`Minimal`,bayer2:`Bayer 2x2`,bayer4:`Bayer 4x4`,bayer8:`Bayer 8x8`,halftone:`Halftone`,lines:`Lines`,crosses:`Crosses`,grid:`Grid`,scales:`Scales`,image:`Image`,linear:`Linear`,radial:`Radial`,threshold:`Threshold`,scaled:`Scaled`,circle:`Circle`,square:`Square`,diamond:`Diamond`,bw:`B&W`,gameboy:`Game Boy`,cga:`CGA`,sepia:`Sepia`,hex:`Hex`,classic:`Classic`,gooey:`Gooey`,holes:`Holes`,soft:`Soft`,green:`Green Screen`,blue:`Blue Screen`,linesIrregular:`Irregular Lines`,wave:`Wave`,zigzag:`Zigzag`,prism:`Prism`,lens:`Lens`,contour:`Contour`,cascade:`Cascade`,flat:`Flat`},Fa={title:`Color`,bypass:`Bypass grade`,bypassOn:`Grade bypassed`,bypassTooltip:`Preview-only before/after comparison. Never affects exports.`,compareMode:`Grade comparison`,compareAfter:`After`,compareAfterTooltip:`Show the graded preview`,compareBefore:`Before`,compareBeforeTooltip:`Show the ungraded preview without color effects`,compareSplit:`Split`,compareSplitTooltip:`Show ungraded before on the left and graded after on the right`,compareSplitDisabledTooltip:`Add or enable a color grade to use split comparison`,gallery:`Gallery`,applyPresetTooltip:`Apply {{name}} grade`,deletePresetTooltip:`Delete {{name}} grade`,adjustmentLayer:`Adjustment layer`,adjustmentLayerTooltip:`Create an adjustment layer to grade every clip below it`,savePreset:`Save`,savePresetTooltip:`Save this grade as a preset`,presetNamePlaceholder:`Preset name…`},Ia={file:`LUT`,import:`Import .cube LUT`,importTooltip:`Load a .cube 3D LUT file`,importFailed:`Could not read this .cube file`,intensity:`Intensity`,unsupportedBrowser:`LUT import needs a Chromium-based browser`};var La={gradientMap:Ta,categories:Ea,panel:Da,section:Oa,curves:ka,wheels:Aa,qualifier:ja,powerWindow:Ma,params:Na,options:Pa,colorPanel:Fa,lut:Ia},Ra=/* @__PURE__ */ e({default:()=>za}),za={export:{audioContainer:{aac:`AAC`,mp3:`MP3`,wav:`WAV`},cancelled:{message:`The export was cancelled. No file was saved.`},complete:{audioSuccess:`Your audio is ready to download.`,download:`Download`,fileSizeLabel:`Size`,timeTakenLabel:`Time`,videoSuccess:`Your video is ready to download.`},dialog:{descCancelled:`The export was cancelled before it finished.`,descComplete:`Your file is ready.`,descError:`Something went wrong while exporting.`,descProgress:`Rendering your video. This can take a few minutes.`,descSettings:`Configure your export options.`,titleCancelled:`Export cancelled`,titleComplete:`Export complete`,titleError:`Export failed`,titleProgress:`Exporting video`,titleSettings:`Export`},errors:{verifyCodec:`Couldn't verify codec support for the current settings.`},progress:{cancelExport:`Cancel`,elapsedLabel:`Elapsed`,encoding:`Encoding…`,finalizing:`Finalizing…`,framesLabel:`Frames`,keepTabOpen:`Keep this tab open until the export finishes.`,preparing:`Preparing…`,rendering:`Rendering…`},settings:{audio:`Audio`,audioOnlyNote:`Audio-only export — no video will be included.`,audioQualityHigh:`High`,audioQualityLow:`Low`,audioQualityMedium:`Medium`,audioQualityUltra:`Ultra`,cannotEncode:`No supported encoder for {{width}}×{{height}} at the selected quality.`,codec:`Codec`,codecSupportUnverified:`Couldn't verify codec support. Exporting may still work, but compatibility isn't guaranteed.`,duration:`Duration`,embedSubtitles:`Embed subtitles`,embedSubtitlesDescription:`Include transcript captions as a subtitle track in the exported file.`,embedSubtitlesMp4Note:`MP4 stores subtitles as a separate track. Some players may not show them by default.`,embedSubtitlesUnsupported:`{{container}} doesn't support embedded subtitles. Choose MP4, MKV, or WebM.`,exportAudio:`Export Audio`,exportRange:`Export range`,exportType:`Export type`,exportVideo:`Export Video`,format:`Format`,in:`In`,inOutRangeHint:`Only the selected in/out range will be exported.`,noTranscriptSegments:`No transcript captions available to embed.`,out:`Out`,presetBalanced:`Balanced`,presetCustom:`Custom`,presetLabel:`Preset`,presetMax:`Maximum`,presetRecommended:`Recommended`,presetSmall:`Small file`,quality:`Quality`,qualityHigh:`High`,qualityLow:`Low`,qualityMedium:`Medium`,qualityUltra:`Ultra`,quicktimeMov:`QuickTime MOV`,rateControl:`Rate control`,rateControlAuto:`Auto (source-aware)`,rateControlCbr:`CBR (constant bitrate)`,rateControlVbr:`VBR (variable bitrate)`,renderWholeProject:`Render whole project`,resolution:`Resolution`,resolutionSameAsProject:`Same as project ({{width}}×{{height}})`,resolutionScaled:`{{p}}p ({{width}}×{{height}})`,selectCodec:`Select codec`,selectFormat:`Select format`,selectQuality:`Select quality`,selectResolution:`Select resolution`,sequence:`Sequence`,targetBitrate:`Target bitrate`,useSourceBitrate:`Use source`,smartCopy:`Smart copy when possible`,smartCopyPath:`Smart copy · no re-encoding`,estimatedSize:`Estimated {{size}}`,sourceBitrate:`Source {{bitrate}} Mbps`,smartCopyStatus:{eligible:`Available: the original media will be copied byte-for-byte.`,disabled:`Disabled. The timeline will be rendered and encoded.`,"not-video":`Available only for video exports.`,range:`Unavailable when exporting an in/out range.`,"timeline-layout":`Requires one full source clip with no additional layers.`,"source-unavailable":`The original source file or metadata is unavailable.`,"trimmed-or-retimed":`Unavailable because the source is trimmed, split, reversed, or retimed.`,"visual-processing":`Unavailable because visual edits, captions, transitions, or keyframes must be rendered.`,"audio-processing":`Unavailable because the audio or track mix has been changed.`,"project-mismatch":`Project resolution or frame rate does not match the source.`,"format-mismatch":`Selected format or codec does not match the source.`},subtitleMode:{off:`Off`,burn:`Burn in`,sidecar:`Sidecar .srt`,embedded:`Embedded track`,offDescription:`No captions in the exported video.`,burnDescription:`Captions are drawn into the video — visible in every player.`,sidecarDescription:`Clean video plus a separate .srt subtitle file.`,embeddedDescription:`A soft, toggleable subtitle track (WebM/MKV).`},subtitles:`Subtitles`,video:`Video`},videoContainer:{mp4:`Widely supported, great for sharing`,mov:`Apple ecosystem, best in Final Cut and QuickTime`,webm:`Open, modern container for web playback`,mkv:`Flexible container with strong subtitle support`},preflight:{checking:`Checking export preflight…`,title:`Export preflight`,workerPath:`Worker path`,smartCopyPath:`Smart copy path`,fallback:`Main-thread fallback`,checks:{"empty-range":{title:`Nothing to export`,detail:`The selected export range has no frames.`,fix:`Add timeline content or choose a non-empty in/out range.`},"export-range-ready":{title:`Export range ready`,detail:`{{frames}} frames ({{seconds}}s) will be exported.`},"video-codec-unavailable":{title:`Selected format cannot be encoded`,detail:`This browser cannot encode the selected export settings.`,detailWithError:`{{error}}`,fix:`Choose a different format/codec or try a recent Chromium browser.`},"audio-export-ready":{title:`Audio export ready`,detail:`{{container}} audio will use {{codec}}.`,detailDefaultCodec:`{{container}} audio will use the default audio codec.`},"video-codec-fallback":{title:`Codec fallback will be used`,detail:`The selected codec is unavailable here. FreeCut will export {{codec}} in {{container}} instead.`,fix:`Keep this fallback or choose another supported codec manually.`},"video-codec-supported":{title:`Video codec supported`,detail:`{{codec}} can be encoded as {{container}} in this browser.`},"smart-copy-ready":{title:`Smart copy ready`,detail:`The original media will be copied without rendering or re-encoding.`},"audio-codec-supported":{title:`Audio codec supported`,detail:`{{codec}} audio can be encoded in {{container}} in this browser.`},"audio-codec-unavailable":{title:`Audio codec unavailable`,detail:`This browser cannot encode {{codec}} audio for {{container}}.`,fix:`Choose WebM or MKV to use Opus audio, or update to a supported browser.`},"worker-unavailable-fallback":{title:`Worker export unavailable`,detail:`This browser/session cannot start export workers, so rendering will run on the main thread.`,fix:`Keep the tab focused and avoid heavy interaction during export.`},"worker-animated-image-fallback":{title:`Animated images require main-thread export`,detail:`GIF/WebP image items cannot render in the export worker yet. FreeCut will fall back automatically.`,fix:`For faster worker export, replace animated images with video clips before exporting.`},"worker-audio-context-fallback":{title:`Audio mix requires main-thread fallback`,detail:`OfflineAudioContext is not available in the export worker, so audio rendering will run on the main thread.`},"missing-media-blocks-export":{title:`Missing media blocks export`,detail:`{{count}} referenced media file is missing or needs permission.`,detail_one:`{{count}} referenced media file is missing or needs permission.`,detail_other:`{{count}} referenced media files are missing or need permission.`,fix:`Relink missing media from the Media Library before exporting.`},"large-file-risk":{title:`Large export file expected`,detail:`This export is estimated around {{size}} before container variance.`,fix:`Use Balanced or Small, lower resolution, or export a shorter range if disk space is tight.`},"long-export-risk":{title:`Long export may take a while`,detail:`This export is about {{minutes}} minutes long.`,fix:`Export a shorter in/out range first if you want a quick validation render.`},"worker-export-ready":{title:`Worker export path ready`,detail:`The export worker can render this composition without a known main-thread fallback.`}}}}},Ba=/* @__PURE__ */ e({default:()=>Ua,keyframes:()=>Ha,timeline:()=>Va});const Va={keyframeEditor:{title:`Keyframe Editor`,graph:`Graph`,sheet:`Sheet`,split:`Split`,enterFocusMode:`Focus keyframe editor`,exitFocusMode:`Exit keyframe focus mode`,selectItem:`Select an item to edit keyframes`,parameters:`Parameters`,parameterDisplayOptions:`Parameter display options`,displayKeyframedParameters:`Display parameters with keyframes`,displayGroupParameters:`Display {{group}} parameters`,expandAllParameters:`Expand all parameters`,collapseAllParameters:`Collapse all parameters`,resetParameterView:`Reset parameter view`,filtered:`Filtered`,graphLabel:`Graph: {{property}}`,keyframes_one:`{{count}} keyframe`,keyframes_other:`{{count}} keyframes`,local:`Local`,global:`Global`,localFrame:`Local frame`,globalFrame:`Global frame`,property:`Property`,propertyVisibility:`Property visibility`,animatedProperties:`Animated`,allProperties:`All`,linkedExpression:`Linked to {{source}}`,propertyLink:`Property link`,removePropertyLink:`Remove property link`,dragToLinkProperty:`Drag to link {{property}} to another property`,noParametersMatch:`No parameters match the current view`,noKeyframesToDisplay:`No keyframes to display`,proceduralMotionHint:`This clip has continuous motion (drift, breath, shake or audio pulse) — Bake it to edit as keyframes.`,proceduralBand:`Generated motion — bake to edit as keyframes`,bakeMotion:`Bake motion`,bakeMotionHint:`Flatten this clip’s generated motion into editable keyframes`,motionBaked_one:`Baked motion on {{count}} clip`,motionBaked_other:`Baked motion on {{count}} clips`,transitionBlocked:`Keyframes can’t be added inside a transition — move the playhead out of the highlighted region.`,transitionBlockedPill:`In transition`,lockAllRowsHint:`Shift-click to lock or unlock every row`,emptyState:{title:`No keyframes yet`,intro:`Animate this clip by adding keyframes to any parameter.`,hintValue:`Type a value next to a parameter and press Enter to set a keyframe at the playhead.`,hintDiamond:`Or click the diamond on a parameter row to add a keyframe at the current frame.`,hintAutoKey:`Turn on auto-key (the timer icon) to capture every value change automatically.`},copySelectedKeyframes:`Copy selected keyframes`,cutSelectedKeyframes:`Cut selected keyframes`,moveKeyframesFromClipboard:`Move keyframes from clipboard`,pasteKeyframes:`Paste keyframes`,cut:`Cut`,removeSelectedKeyframes:`Remove selected keyframes`,horizontalZoom:`Horizontal zoom`,verticalZoom:`Vertical zoom`,graphViewOptions:`Graph view options`,sheetViewOptions:`Sheet view options`,displayTimeRulerSeconds:`Display time ruler in seconds`,displayTimeRulerFrames:`Display time ruler in frames`,showAllHandles:`Show all handles`,autoZoomGraphHeight:`Auto zoom graph height`,easing:{hold:`Hold`,linear:`Linear`,easeIn:`Ease In`,easeInOut:`Ease In/Out`,easeOut:`Ease Out`},editLane:{property:`Keyframe property`,position:`Position`,scale:`Scale`,anchor:`Anchor`,previous:`Previous keyframe`,next:`Next keyframe`,show:`Show keyframe panel`,hide:`Hide keyframe panel`},holdHint:`Value holds until the next keyframe.`,unhold:`Unhold`,legend:{trigger:`What do these icons mean?`,title:`Editor guide`,modesHeading:`Views`,graphMode:`Graph — edit each parameter's value curve and easing over time.`,sheetMode:`Sheet — see and move every parameter's keyframes on one grid.`,iconsHeading:`Row controls`,iconCurve:`Show this parameter's curve in Graph view.`,iconLock:`Lock the row so its keyframes can't be moved or edited. Shift-click to lock or unlock every row.`,iconAutoKey:`Auto-key: capture a keyframe automatically whenever you change this value.`,iconDiamond:`Add or remove a keyframe at the playhead.`,colorsHeading:`Keyframes`,colorDefault:`Orange diamond: a keyframe.`,colorSelected:`Bright orange with a ring: selected keyframe.`},keyframeMarker:{rowLabel:`Keyframe at frame {{frame}} — drag to retime, Alt-drag to duplicate`,groupLabel:`{{group}} keyframe at frame {{frame}} — drag to retime, Alt-drag to duplicate`,locked:`Keyframe at frame {{frame}} (row locked)`},presets:`Presets`,edit:`Edit`,easingSection:`Easing`,cubicEasing:`Cubic Easing`,filterAll:`All`,filterIn:`In`,filterOut:`Out`,filterInOut:`In-Out`,positionPreview:`Position Preview`,duration:`Duration`,play:`Play`,pause:`Pause`}},Ha={groups:{transform:`Transform`,composite:`Composite`,textTypography:`Text Typography`,textBackground:`Text Background`,textAppearance:`Text Appearance`,crop:`Crop`,audio:`Audio`,effects:`Effects`,other:`Other`},properties:{x:`X Position`,y:`Y Position`,width:`Width`,height:`Height`,anchorX:`Anchor X`,anchorY:`Anchor Y`,rotation:`Rotation`,opacity:`Opacity`,cornerRadius:`Layer Radius`,cropLeft:`Crop Left`,cropRight:`Crop Right`,cropTop:`Crop Top`,cropBottom:`Crop Bottom`,cropSoftness:`Crop Softness`,volume:`Volume (dB)`,textStyleScale:`Style Preset Scale`,fontSize:`Font Size`,lineHeight:`Line Height`,textPadding:`Text Padding`,backgroundRadius:`Background Radius`,textShadowOffsetX:`Shadow X`,textShadowOffsetY:`Shadow Y`,textShadowBlur:`Shadow Blur`,strokeWidth:`Stroke Width`}};var Ua={timeline:Va,keyframes:Ha},Wa=/* @__PURE__ */ e({default:()=>Ka,lottieBrowser:()=>Ga});const Ga={tabLabel:`Lottie`,searchPlaceholder:`Search animations`,clearSearch:`Clear search`,categories:{featured:`Featured`,popular:`Popular`,recent:`Recent`},addToMedia:`Add to media library`,added:`Added to media library`,importFailed:`Import failed — click to retry`,by:`by {{author}}`,empty:`No animations found`,error:`Could not load animations`,retry:`Try again`,previous:`Previous page`,next:`Next page`,goToPage:`Go to page`,ofTotal:`of {{total}}`,attributionNote:`Free animations from LottieFiles, under the <license>Lottie Simple License</license>. Credit the original creator when you publish.`};var Ka={lottieBrowser:Ga},qa=/* @__PURE__ */ e({default:()=>Ya,media:()=>Ja});const Ja=/*#__PURE__*/ JSON.parse(`{"card":{"aiCaptionsCount":"AI Captions Count","analyzeWithAI":"Analyze with AI","analyzingWithAI":"Analyzing with AI","cancelInterpolation":"Cancel Interpolation","chooseMkvOrWebm":"Choose MKV Or WebM","deleteProxy":"Delete Proxy","deleteTranscript":"Delete Transcript","extractEmbeddedSubtitles":"Extract Embedded Subtitles","generateProxy":"Generate Proxy","generateTranscript":"Generate Transcript","importing":"Importing","interpolateFactor":"{{factor}}x frames","interpolateFrames":"Interpolate Frames","preparing":"Preparing","menuAi":"Menu AI","menuCaptions":"Embedded captions","menuFile":"File","menuInterpolation":"Frame Interpolation","menuProxy":"Proxy","menuTranscript":"Transcript","playAudio":"Play Audio","refreshTranscript":"Refresh Transcript","relinkFile":"Relink File...","stopAudio":"Stop Audio","subtitlesCachedAll":"Subtitles Cached All","subtitlesCachedPartial":"Subtitles Cached Partial","subtitlesCannotRead":"FreeCut could not read \\"{{name}}\\" right now. Close any app using it and try again.","subtitlesExtractFailed":"Subtitles Extract Failed","subtitlesFileMissing":"FreeCut can't find \\"{{name}}\\" anymore.","subtitlesNeedPermission":"FreeCut needs permission to read \\"{{name}}\\" before extracting subtitles.","subtitlesScanFailed":"Subtitles Scan Failed","transcribeFailed":"Transcribe Failed","transcribing":"Transcribing","transcriptDeleteFailed":"Transcript Delete Failed","transcriptDeleteFailedFor":"Couldn't delete transcript for \\"{{name}}\\"","transcriptDeletedFor":"Transcript deleted for \\"{{name}}\\"","transcriptProgressAria":"Transcript progress","transcriptReadyFor":"Transcript ready for \\"{{name}}\\"","transcriptionFailedFor":"Transcription failed for \\"{{name}}\\"","transcriptsDeleted":"Transcripts Deleted","transcriptsReady":"Transcripts Ready","menuUpscale":"Upscale","upscaleVideo":"Upscale 2x","cancelUpscale":"Cancel Upscale","upscaleVariant":{"liveAction":"Live Action","animation":"Anime","threeD":"3D Rendered"}},"compositions":{"compositionsGroup":"Compositions","compoundClipsGroup":"Compound Clips","deleteBody":"Delete compound clip \\"{{name}}\\"? This cannot be undone.","deleteInstancesDetail":"{{count}} timeline instances that use this compound clip will also be removed.","deleteInstancesTitle":"Linked instances will be removed","deleteSequenceBody":"Delete sequence \\"{{name}}\\"? This cannot be undone.","deleteSequenceInstancesDetail":"{{count}} timeline instances that use this sequence will also be removed.","deleteSequenceTitle":"Delete Sequence","deleteTitle":"Delete Compound Clip","enter":"Enter","itemCount":"{{count}} items","openAsTab":"Open as tab","rename":"Rename","sectionTitle":"Compositions","sequencesGroup":"Sequences"},"deleteDialog":{"bodyMultiple":"This will permanently remove {{count}} media items from this project. This action cannot be undone.","bodySingle":"This will permanently remove \\"{{name}}\\" from this project. This action cannot be undone.","confirmWithClips":"Delete With Clips","timelineClipsDetail":"{{count}} timeline clips that use this media will also be removed.","timelineClipsDetail_one":"{{count}} timeline clip that uses this media will also be removed.","timelineClipsDetail_other":"{{count}} timeline clips that use this media will also be removed.","timelineClipsRemoved":"Timeline clips will be removed","titleMultiple":"Delete {{count}} Media Items?","titleSingle":"Delete Media Item?"},"embeddedSubtitles":{"badgeAutoPick":"Auto","badgeDefault":"Default","badgeForced":"Forced","cuesCount":"{{count}} cues","desc":"Select a subtitle track to insert it into the timeline.","descForFile":"Subtitles available in \\"{{name}}\\".","empty":"No subtitle tracks found in this file.","insert":"Insert","insertWithCues":"Insert ({{count}} cues)","loadedFromCache":"Subtitles loaded from cache.","scanning":"Scanning…","title":"Embedded subtitles","trackInfo":"Track {{n}} · {{lang}} · {{codec}}"},"grid":{"emptyHint":"Drop files here or click Import to add media.","emptyTitle":"No media yet","loadingSubtitle":"Loading Subtitle","loadingTitle":"Loading media…","importButton":"Import media","folderDropUnsupported":"Folders are not supported yet. Drop media files directly."},"info":{"codec":"Codec","dimensions":"Dimensions","duration":"Duration","fpsValue":"{{value}} fps","frameRate":"Frame Rate","loadingTranscript":"Loading Transcript","mediaInfo":"Media info","openInSourceMonitor":"Open In Source Monitor","size":"Size","source":"Source","sourceStatus":{"app-storage":"App storage","changed":"Linked file changed","checking":"Checking...","linked":"Linked file","needs-permission":"Needs permission","unavailable":"Unavailable","workspace-copy":"Workspace copy"},"transcript":"Transcript","transcriptWithCount":"Transcript ({{count}})","type":"Type"},"library":{"aiAnalysisProgress":"AI Analysis Progress","allTypes":"All Types","analyzingMultiple":"Analyzing Multiple","analyzingSingle":"Analyzing Single","andJoiner":" and ","assetsCount":"{{count}} assets","assetsCount_one":"{{count}} asset","assetsCount_other":"{{count}} assets","back":"Back","cancelAll":"Cancel All","cancelling":"Cancelling","clearSelection":"Clear Selection","compoundClipsCount":"{{count}} compound clips","compoundClipsCount_one":"{{count}} compound clip","compoundClipsCount_other":"{{count}} compound clips","copyToClipboard":"Copy To Clipboard","deleteAssetsBody":"This will permanently remove {{summary}} from this project. This action cannot be undone.","deleteAssetsTitle":"Delete Selected Assets?","deleteSelectedAssets":"Delete Selected Assets","deleteSummary":"Delete {{summary}}","deleteWithClips":"Delete With Clips","dismiss":"Dismiss","dragDropUnsupported":"Drag Drop Unsupported","dropFilesHere":"Drop Files Here","filesRejected":"Files Rejected","downloadingInterpolationModel":"Downloading Interpolation Model","generateProxiesForSelected":"Generate proxies for {{count}} selected items","generatingProxies":"Generating Proxies","generatingTranscripts":"Generating Transcripts","interpolatingFrames":"Interpolating Frames","interpolationProgress":"Frame Interpolation Progress","timeRemaining":"{{time}} left","gridItemSize":"Grid Item Size","groupAudio":"Audio","groupGifs":"GIFs","groupImages":"Images","groupLottie":"Lottie","groupVideos":"Videos","import":"Import","importCopyToWorkspace":"Copy into workspace","importFromUrlDescription":"Import a media file from a direct URL.","importFromUrlHint":"Paste a direct link to a video, audio, image, or GIF file.","importFromUrlTitle":"Import From URL","importLinkOriginal":"Link original files","importMediaFiles":"Import Media Files","importMediaFromUrl":"Import Media From URL","importMoreOptions":"Import options","libraryView":"Library View","linkedInstancesDetail":"{{count}} timeline instances that use these assets will also be removed.","linkedInstancesDetail_one":"{{count}} timeline instance that uses these assets will also be removed.","linkedInstancesDetail_other":"{{count}} timeline instances that use these assets will also be removed.","linkedInstancesTitle":"Linked timeline instances will be removed","mediaItemsCount":"{{count}} media items","mediaItemsCount_one":"{{count}} media item","mediaItemsCount_other":"{{count}} media items","mediaTab":"Media","missingCount":"{{count}} Missing","proxyCount":"{{count}} proxies","proxyGenerationProgress":"Proxy Generation Progress","scenesTab":"Scenes","searchScenes":"Search Scenes","selected":"Selected","selectedAssetsCount":"{{count}} selected assets","selectedAssetsCount_one":"{{count}} selected asset","selectedAssetsCount_other":"{{count}} selected assets","sequencesCount":"{{count}} sequences","sequencesCount_one":"{{count}} sequence","sequencesCount_other":"{{count}} sequences","showMediaLibrary":"Show Media Library","sortDate":"Sort Date","sortName":"Sort Name","sortSize":"Sort Size","transcriptGenerationProgress":"Transcript Generation Progress","url":"URL","viewMissingMedia":"View Missing Media","checkingWorkspaceHealth":"Checking workspace media health","checkingWorkspaceHealthShort":"Checking","allShort":"ALL","typeShort":{"video":"VIDEO","audio":"AUDIO","image":"IMAGE","lottie":"LOTTIE"},"sortShort":{"name":"NAME","date":"DATE","size":"SIZE"},"missingCount_one":"{{count}} Missing","missingCount_other":"{{count}} Missing","selectedCount":"{{count}} Selected","selectedCount_one":"{{count}} Selected","selectedCount_other":"{{count}} Selected","generateProxiesForSelected_one":"Generate proxy for {{count}} selected item","generateProxiesForSelected_other":"Generate proxies for {{count}} selected items","proxyCount_one":"{{count}} proxy","proxyCount_other":"{{count}} proxies","perItemProgress":"Show per-item progress","preparingMediaWithCount":"Preparing media ({{count}})","mediaPreparationProgress":"Media preparation progress","preparationQueued":"Queued","preparationType":{"import":"Import","filmstrip":"Filmstrip","waveform":"Waveform"},"importFailed_one":"{{count}} file failed to import. Check the file and try again.","importFailed_other":"{{count}} files failed to import. Check the files and try again.","upscalingVideo":"Upscaling Video","upscaleProgress":"Upscale Progress"},"missingMedia":{"title":"Missing Media","description":"FreeCut cannot access {{count}} media files. Locate the files or keep working offline.","description_one":"FreeCut cannot access {{count}} media file. Locate the file or keep working offline.","description_other":"FreeCut cannot access {{count}} media files. Locate the files or keep working offline.","needPermission":"{{count}} need permission","needPermission_one":"{{count}} needs permission","needPermission_other":"{{count}} need permission","notFound":"{{count}} not found","notFound_one":"{{count}} not found","notFound_other":"{{count}} not found","browseAnotherFolder":"Browse Another Folder","fileMovedOrDeleted":"File moved or deleted","grantAccess":"Grant Access","locate":"Locate","locateFolder":"Locate Folder","permissionExpired":"Permission expired","scanProjectFolder":"Scan {{name}}","workOffline":"Work Offline"},"orphanedClips":{"autoMatch":"Auto Match","description":"{{count}} clip(s) reference media that can no longer be found. Replace them or remove them to continue.","keepAsBroken":"Keep As Broken","removeAll":"Remove All","select":"Select","selectReplacement":"Select Replacement","title":"Missing media"},"picker":{"descAll":"Choose a file from the project library.","noFiles":"No media in this project yet.","noSearchResults":"No results found.","title":"Choose media"},"searchMedia":"Search media","subtitleScan":{"cached":"Cached","cancelBatch":"Cancel all","descComplete":"Subtitle scan completed.","descScanning":"Scanning your media for subtitles…","failed":"Failed","titleComplete":"Subtitle scan complete","titleScanning":"Scanning for subtitles…"},"transcribe":{"autoDetect":"Auto detect","generateTitle":"Generate transcript","language":"Language","model":"Model","noLanguages":"No languages available.","parakeetAutoDetects":"Automatically detects {{count}} European languages.","parakeetChooseWhisper":"For Chinese, Japanese, Korean, and other languages, choose a Whisper model.","progressAria":"Transcription progress","quantization":"Quantization","refreshTitle":"Refresh transcript","searchLanguages":"Search Languages","start":"Start","stop":"Stop","whisperLanguageHint":"Choose the spoken language for better accuracy, or use auto detect."},"type":{"audio":"Audio","image":"Image","lottie":"Lottie","video":"Video"},"unsupportedCodec":{"bodyMultiple":"Body Multiple","bodySingle":"Body Single","cancelImport":"Cancel Import","importAnyway":"Import Anyway","note":"Note","title":"Unsupported codec"}}`);var Ya={media:Ja},Xa=/* @__PURE__ */ e({default:()=>Qa,preview:()=>Za});const Za={mediaOffline:{title:`Media offline`,relink:`Relink it in the Media panel`,loading:`Loading…`},align:{left:`Align Left`,centerH:`Align Center Horizontally`,right:`Align Right`,top:`Align Top`,centerV:`Align Center Vertically`,bottom:`Align Bottom`,distributeH:`Distribute Horizontally`,distributeV:`Distribute Vertically`,disableCanvasSnap:`Disable Canvas Snap`,enableCanvasSnap:`Enable Canvas Snap`,toggleCanvasSnap:`Toggle Canvas Snap`},controls:{captureFailed:`Couldn't capture the current frame.`,disableProxyPlayback:`Disable Proxy Playback`,enableProxyPlayback:`Enable Proxy Playback`,frameDownloadedNoProject:`Frame downloaded — open a project to save it to the media library.`,frameDownloadedNotSaved:`Frame downloaded, but couldn't save to the media library: {{message}}`,frameSaved:`Saved "{{name}}" to the media library.`,goToEnd:`Go To End`,goToEndTooltip:`Go To End`,goToStart:`Go To Start`,goToStartTooltip:`Go To Start`,nextFrame:`Next Frame`,nextFrameTooltip:`Next Frame`,pauseTooltip:`Pause`,playTooltip:`Play`,prevFrame:`Prev Frame`,prevFrameTooltip:`Prev Frame`,proxyPlaybackOff:`Proxy Playback Off`,proxyPlaybackOn:`Proxy Playback On`,saveFrame:`Save frame`,saveFrameFailed:`Couldn't save the frame.`,saveFrameTooltip:`Save frame`,savingFrame:`Saving frame`,savingFrameTooltip:`Saving frame`},monitor:{mute:`Mute`,muteShort:`Mute Short`,muted:`Muted`,percent:`Percent`,previewOnlyNote:`Only affects local playback — exports use the project mix.`,thisDeviceOnly:`This Device Only`,title:`Preview audio`,unmute:`Unmute`,volume:`Volume`},player:{exitFullscreen:`Exit Fullscreen`,fullscreen:`Fullscreen`,mute:`Mute`,pause:`Pause`,play:`Play`,seek:`Seek`,unmute:`Unmute`,volume:`Volume`},stage:{loadingMedia:`Loading Media`,videoPreview:`Video Preview`,emptyTitle:`Nothing on the timeline yet`,emptyDescription:`Import media, drag a clip to the timeline, then press Space to preview.`,gradeComparisonSplit:`Split grade comparison`,gradeComparisonBefore:`Before`,gradeComparisonAfter:`After`,gradeComparisonWipe:`Adjust split comparison`},zoom:{ariaLabel:`Zoom level: {{label}}`,auto:`Auto`,tooltip:`Zoom: {{label}}`},canvasDrop:{dropOnTimeline:`Drop on timeline`,compoundClipsTimeline:`Compound clips still place best on the timeline.`,presetsTimeline:`Text and shape presets still place best on the timeline.`,adjustmentLayersTimeline:`Adjustment layers apply to the whole frame — place them on the timeline.`,placeLayerDescription:`Place this layer at the drop position.`,dropOneItem:`Drop one item`,oneMediaAtATime:`Place one media item at a time on the canvas.`,audioGoesOnTimeline:`Audio goes on timeline`,visualLayersOnly:`Canvas drop places visual layers only.`,dropToPlace:`Drop to place`,addAtPlayhead:`Add this media at the playhead and drop position.`,dropOneFile:`Drop one file`,oneVisualFileAtATime:`Canvas drop imports one visual file at a time.`,importAndPlace:`Import and place`,importAndPlaceDescription:`Import this file and place it on the canvas.`,noCompatibleTrack:`No unlocked compatible track is available for this drop.`,unableToLoadMedia:`Unable to load dropped media.`,mediaNoLongerAvailable:`Dropped media is no longer available.`,dragDropUnsupported:`Drag-drop is not supported in this browser. Use Chrome or Edge.`,filesRejected:`Some files were rejected: {{errors}}`,dropAudioOnTimeline:`Drop audio on the timeline instead.`,unableToInspectVideo:`Unable to inspect dropped video.`,unableToInspectFile:`Unable to inspect dropped file.`,unableToImportFile:`Unable to import dropped file.`}};var Qa={preview:Za},$a=/* @__PURE__ */ e({app:()=>to,default:()=>no,projects:()=>eo});const eo=/*#__PURE__*/ JSON.parse(`{"unknownError":"Unknown error","tryAgain":"Please try again","dismiss":"Dismiss","later":"Later","retry":"Retry","undo":"Undo","showDetails":"Show details","hideDetails":"Hide details","viewOnGitHub":"View on GitHub","newProject":"New Project","importProject":"Import Project","errorLoading":"Error loading projects","loadingProjects":"Loading projects...","copySuffix":"{{name}} (Copy)","upgradeBackupName":"{{name}} (Backup before upgrade v{{from}} to v{{to}})","relativeTime":{"justNow":"just now","minutesAgo_one":"{{count}} minute ago","minutesAgo_other":"{{count}} minutes ago","hoursAgo_one":"{{count}} hour ago","hoursAgo_other":"{{count}} hours ago","daysAgo_one":"{{count}} day ago","daysAgo_other":"{{count}} days ago","weeksAgo_one":"{{count}} week ago","weeksAgo_other":"{{count}} weeks ago","monthsAgo_one":"{{count}} month ago","monthsAgo_other":"{{count}} months ago","yearsAgo_one":"{{count}} year ago","yearsAgo_other":"{{count}} years ago"},"validation":{"nameRequired":"Project name is required","nameTooLong":"Project name must be less than 100 characters","nameWhitespace":"Project name cannot be only whitespace","descriptionTooLong":"Description must be less than 500 characters","widthInteger":"Width must be an integer","widthMin":"Width must be at least 320px","widthMax":"Width must be at most 7680px (8K)","heightInteger":"Height must be an integer","heightMin":"Height must be at least 240px","heightMax":"Height must be at most 4320px (8K)","fpsInteger":"FPS must be an integer","fpsMin":"FPS must be at least 1","fpsMax":"FPS must be at most 240","fpsUnsupported":"FPS should be a supported frame rate","invalidHexColor":"Must be a valid hex color (e.g., #000000)"},"toasts":{"createFailed":"Failed to create project","updateFailed":"Failed to update project","deleteFailed":"Failed to delete project","duplicateFailed":"Failed to duplicate project","restoreFailed":"Failed to restore project","movedToTrash":"Moved \\"{{name}}\\" to trash","restored":"Restored \\"{{name}}\\"","localFilesNotRemoved":"Local files were not removed — you may need to delete the folder manually.","localFilesDeleted":"Local files deleted — undo will not restore them.","canUndo":"You can undo this for the next few seconds."},"card":{"doubleClickToOpen":"Double-click to open","openInEditor":"Open in Editor","editSettings":"Edit Settings","duplicate":"Duplicate","duplicating":"Duplicating...","deleteProjectTitle":"Delete Project","deleteProjectDescription":"Are you sure you want to delete <strong>{{name}}</strong>? This action cannot be undone and will permanently remove the project and all its contents.","alsoDeleteLocalFiles":"Also delete local files on disk","removeFilesFromFolder":"Remove files from the linked folder. This cannot be undone.","removeFilesFromNamedFolder":"Remove files from the linked folder \\"{{folder}}\\". This cannot be undone.","openProject":"Open project"},"form":{"createTitle":"Create New Project","editTitle":"Edit Project","createSubtitle":"Set up your video editing workspace","editSubtitle":"Update your project settings","projectDetails":"Project Details","projectName":"Project Name","projectNamePlaceholder":"Enter project name...","description":"Description","descriptionPlaceholder":"Brief description of your project...","frameRate":"Frame Rate","resolution":"Resolution","widthPx":"Width (px)","heightPx":"Height (px)","createProject":"Create Project","updateProject":"Update Project"},"templatePicker":{"custom":"Custom","customSize":"Custom Size","enterDimensions":"Enter dimensions"},"list":{"searchPlaceholder":"Search projects...","allResolutions":"All Resolutions","allFps":"All FPS","fpsOption":"{{fps}} fps","sortBy":"Sort by","sortName":"Name","sortLastModified":"Last Modified","sortDateCreated":"Date Created","sortResolution":"Resolution","ascending":"Ascending","descending":"Descending","clearFilters":"Clear Filters","clearSelection":"Clear","selectedCount_one":"{{count}} selected","selectedCount_other":"{{count}} selected","deleteN_one":"Delete {{count}}","deleteN_other":"Delete {{count}}","welcomeTitle":"Welcome to FreeCut","welcomeDescription":"Get started by creating your first video project. Choose your resolution, frame rate, and start editing!","noResultsTitle":"No projects found","noResultsDescription":"We couldn't find any projects matching your search criteria. Try adjusting your filters or search terms.","projectCount_one":"{{count}} project","projectCount_other":"{{count}} projects","projectCountFiltered":"{{shown}} of {{total}} projects","movedToTrashCount_one":"Moved {{count}} project to trash","movedToTrashCount_other":"Moved {{count}} projects to trash","movedToTrashPartial":"Moved {{moved}} to trash, {{failed}} failed","deleteSelectedFailed":"Failed to delete selected projects","bulkDeleteTitle_one":"Delete {{count}} project?","bulkDeleteTitle_other":"Delete {{count}} projects?","bulkDeleteDescription":"These projects will be moved to trash. You can restore them from the Trash section until they're permanently deleted.","createFirstProject":"Create your first project","importExistingProject":"Import an existing project"},"trash":{"title":"Trash","autoDeletes":"auto-deletes after 30 days","emptyTrash":"Empty trash","emptying":"Emptying...","deletedAt":"Deleted {{time}}","restore":"Restore","deleteForever":"Delete forever","deletedForever":"Deleted \\"{{name}}\\" forever","emptiedTrash_one":"Emptied trash ({{count}} project deleted)","emptiedTrash_other":"Emptied trash ({{count}} projects deleted)","emptiedTrashWithFailures_one":"Emptied trash with {{count}} failure","emptiedTrashWithFailures_other":"Emptied trash with {{count}} failures","couldNotDelete":"Could not delete: {{names}}","emptyTrashConfirmTitle":"Empty trash?","deleteForeverConfirmTitle":"Delete project forever?","emptyTrashConfirmDescription":"This will permanently delete {{count}} project(s) and any media they exclusively reference. This action cannot be undone.","deleteForeverConfirmDescription":"This will permanently delete \\"{{name}}\\" and any media it exclusively references. This action cannot be undone."},"legacyMigration":{"migratedToast":"Migrated {{projects}} project(s) and {{media}} media item(s)","migrationFailed":"Migration failed","storageCleared":"Legacy browser storage cleared","storageClearFailed":"Failed to clear legacy storage","preparing":"Preparing migration...","counts":"{{processed}} of {{total}}","runningHint":"This can take a moment for large libraries. Please don't close this tab.","completeTitle":"Migration complete","completeSummary":"{{projects}} project(s), {{media}} media, {{thumbnails}} thumbnail(s), {{transcripts}} transcript(s)","errorsLogged_one":"{{count}} error logged","errorsLogged_other":"{{count}} errors logged","deleteStorage":"Delete legacy storage","deleteStorageConfirmTitle":"Delete legacy browser storage?","deleteStorageConfirmDescription":"This permanently deletes the old IndexedDB database (<code>video-editor-db</code>) from this browser. Your workspace folder is unaffected. Only do this after you've verified the migration succeeded.","promptTitle":"Legacy projects found","promptDescription":"Existing projects from before the workspace folder migration are in this browser's IndexedDB. Bring them into your workspace so you can see them alongside new projects.","migrate":"Migrate"},"legacyMigrationErrors":{"retrySucceeded":"Retry succeeded — all items migrated.","retryStillFailing_one":"Retry completed with {{count}} item still failing.","retryStillFailing_other":"Retry completed with {{count}} items still failing.","retryFailed":"Retry failed","retrying":"Retrying migration...","failedCount_one":"{{count}} item failed to migrate","failedCount_other":"{{count}} items failed to migrate","retryHint":"Retry to copy anything still missing from the legacy database."},"workspaceGate":{"unsupportedBrowser":"Unsupported browser","unsupportedBrowserDescription":"FreeCut requires a Chromium-based browser (Chrome, Edge, Brave, Arc) for its workspace folder storage. Firefox and Safari don't yet support the File System Access API.","pickTitle":"Pick your workspace folder","pickDescription":"FreeCut stores all your projects, media, and caches as plain files in a folder you control. Pick any folder on disk — your projects will live there.","chooseFolder":"Choose folder","workspaceGuide":"Workspace guide","pickTip":"Tip: pick a folder in Dropbox, iCloud, or Google Drive to sync projects across devices. You can move it later.","reconnectTitle":"Reconnect your workspace","reconnectDescription":"We need permission to access <code>{{name}}</code> again. This happens automatically between browser sessions.","chooseDifferentFolder":"Choose a different folder","reconnect":"Reconnect","folderPermissionDenied":"Permission was not granted. Choose a folder and allow read/write access to continue.","folderPickFailed":"FreeCut could not open that folder. Try a normal folder you can edit, then grant read/write access.","reconnectPermissionDenied":"Permission was denied. Reconnect the workspace or choose a different folder."},"workspaceIndicator":{"workspaceFolder":"Workspace folder","workspaces":"Workspaces","active":"Active","remove":"Remove","removeWorkspace":"Remove workspace","switch":"Switch","addWorkspace":"Add workspace..."},"bundleExport":{"title":"Export Project","savingProject":"Saving project...","exportingProject":"Exporting project...","exportComplete":"Export complete!","exportFailed":"Export failed","creatingBundle":"Creating project bundle with all media files","bundleSavedDescription":"Your project bundle has been saved","bundleReadyDescription":"Your project bundle is ready to download","somethingWentWrong":"Something went wrong during export","stageCollecting":"Collecting project data...","stageHashing":"Computing file hashes...","stagePackaging":"Packaging files...","stageComplete":"Complete!","stageProcessing":"Processing...","savingLatestChanges":"Saving latest changes...","currentFile":"Current file","elapsed":"Elapsed:","savedSuccess":"Project bundle saved to disk successfully!","createdSuccess":"Project bundle created successfully!","file":"File:","size":"Size:","mediaFiles":"Media files:","timeTaken":"Time taken:","download":"Download"},"import":{"invalidFile":"Please select a valid {{extension}} file","cannotSelectSystemFolders":"Cannot select system folders directly. Use \\"New Folder\\" in the picker to create a folder first, then select it.","selectDestinationFailed":"Failed to select destination folder. Please try a different location.","createFolderFailed":"Failed to create {{folder}} folder. Try selecting a different location.","importFailed":"Import failed","importTitle":"Import Project","importingTitle":"Importing Project","importFailedTitle":"Import Failed","selectWhereToExtract":"Select where to extract media files","stageValidating":"Validating bundle...","stageExtracting":"Extracting...","stageExtractingFile":"Extracting: {{file}}","stageImporting":"Importing...","stageImportingFile":"Importing: {{file}}","stageLinking":"Creating project...","stageComplete":"Import complete!","destinationFolder":"Destination Folder","useNewFolderIfNeeded":"Use \\"New Folder\\" in picker if needed","selectOrCreateFolder":"Select or create folder...","createInSubfolder":"Create in <code>{{folder}}</code> subfolder","mediaWillBeSavedTo":"Media will be saved to:","startImport":"Start Import"},"landing":{"beta":"Beta","heroTitle":"Edit videos. <accent>In your browser.</accent>","heroSubtitle":"Professional video editing, zero installation. Create stunning content in your browser.","disclaimer":"⚠️ DISCLAIMER: This is very much in beta and might be buggy. I hope you still enjoy the experience.","getStarted":"Get Started","viewChangelog":"What's New","starOnGitHub":"Star on GitHub","showcaseHeading":"Multi featured editing capabilities","showcaseSubheading":"A complete video editing suite, right in your browser.","screenshot":"Screenshot","seeItInAction":"See it in Action","seeItInActionSubheading":"Watch a quick demo of FreeCut's editing capabilities.","demoPreviewAlt":"FreeCut demo preview","watchDemoOnYouTube":"Watch Demo on YouTube","faqHeading":"Frequently Asked Questions","faqSubheading":"Everything you need to know about FreeCut.","ctaHeading":"Ready to start editing?","ctaSubheading":"Jump in and create your first project in seconds.","startEditing":"Start Editing","footer":"MIT License © {{year}} FreeCut","showcase":{"timeline":{"title":"Timeline Editing","description":"Multi-track editing with video, audio, text, and shapes"},"motion":{"title":"Motion Workspace","description":"Build layered animations with precise timing and reusable easing"},"colorGrade":{"title":"Color Grading","description":"Grade with color wheels, curves, scopes, and adjustment layers"},"keyframe":{"title":"Keyframe Editor","description":"Shape motion precisely in the graph or dopesheet view"},"semantic":{"title":"Semantic Scene Search","description":"Find the right moment by searching what happens on screen"},"export":{"title":"Export on the Web","description":"Render your videos locally with your browser."},"audioEq":{"title":"Audio EQ and Mixing","description":"Shape clip and track audio with visual equalizer controls"},"hotkeys":{"title":"Custom Keyboard Shortcuts","description":"Review, remap, import, and export your editing shortcuts"}},"faq":{"free":{"question":"Is FreeCut really free?","answer":"Yes, FreeCut is completely free and open source under the MIT license. There are no hidden fees, subscriptions, or watermarks."},"install":{"question":"Do I need to install anything?","answer":"No installation required. FreeCut runs entirely in your browser. Just open the website and start editing."},"storage":{"question":"Where are my videos stored?","answer":"Your videos and projects are stored locally in your browser or referenced to your local files using modern storage APIs."},"browsers":{"question":"What browsers are supported?","answerP1":"FreeCut currently works best in Chrome or Edge 113+. It relies on modern browser APIs like WebGPU, WebCodecs, OPFS, and File System Access, so the full workflow is currently Chromium-first.","answerP2":"<strong>Brave users:</strong> The File System Access API is disabled by default. To enable it, navigate to <code>brave://flags/#file-system-access-api</code>, set it to <strong>Enabled</strong>, and relaunch the browser."},"exportFormats":{"question":"What export formats are supported?","answer":"Video: MP4, MOV, WebM, MKV. Audio: MP3, AAC, WAV (PCM). The current export UI exposes H.264, H.265, VP8, VP9, and AV1 with low, medium, high, and ultra quality presets."},"future":{"question":"Future Improvements","answer":"The current focus is beta hardening: align product docs with shipped behavior, tighten accessibility and test coverage, and make defaults like FPS, snap, preview quality, and export settings flow through the real editor."},"shoutout":{"question":"Special shoutout","answerP1":"A huge thank you to <link>Mediabunny</link> for making browser-based video encoding easy. This project wouldn't exist without their amazing work!","builtWith":"Built with:"}}},"settings":{"localInference":{"noRuntimes":"No local inference runtimes are active or resident.","activeJobs_one":"{{count}} active job","activeJobs_other":"{{count}} active jobs","unloadedToast_one":"Unloaded {{count}} local runtime","unloadedToast_other":"Unloaded {{count}} local runtimes","unloadFailed":"Failed to unload local runtimes","unloadLabel":"Unload Local Models","unloading":"Unloading...","unloaded":"Unloaded","unload":"Unload"},"modelCache":{"title":"Local AI Model Cache","description":"Shows cached model size. Clear a model to force a fresh download next time.","inspectFailed":"Failed to inspect local model cache","clearedToast":"Cleared {{label}}","alreadyEmptyToast":"{{label}} was already empty","clearFailed":"Failed to clear {{label}}","checking":"Checking...","refresh":"Refresh","inspectionUnavailable":"Cache inspection is unavailable in this environment.","unavailable":"Unavailable","approxSize":"Approx. {{size}}","cleared":"Cleared","clear":"Clear"},"hotkeys":{"title":"Keyboard Shortcuts","subtitle":"— select a command, then record a new combo","customCount_one":"{{count}} custom","customCount_other":"{{count}} custom","all":"All","selectedCommand":"Selected Command","custom":"Custom","current":"Current","default":"Default","browserOverride":"Browser override","mayOverride":"{{binding}} may override {{action}}.","record":"Record","unbind":"Unbind","conflictDetected":"Shortcut already in use","conflictsWith":"Conflicts with {{action}}","overwrite":"Overwrite","overwriteAll":"Overwrite all","import":"Import","export":"Export","listening":"Listening","listeningHint":"Hold modifiers, then press the final key. Escape to cancel.","thisOverrides":"This overrides {{action}}.","importExportHint":"Import or export a keybind preset.","resetAll":"Reset All","shortcut":"Shortcut","primaryShortcut":"Primary shortcut","alternateShortcut":"Alternate shortcut","unassigned":"Unassigned","downloadedToast":"Downloaded {{fileName}}","exportFailed":"Failed to export keyboard shortcuts","importedCommands_one":"Imported {{count}} command","importedCommands_other":"Imported {{count}} commands","remappedCount_one":"remapped {{count}}","remappedCount_other":"remapped {{count}}","ignoredCount_one":"ignored {{count}}","ignoredCount_other":"ignored {{count}}","presetVersion":"preset v{{version}}","importFailed":"Failed to import keyboard shortcut preset","sections":{"playback":{"title":"Playback","blurb":"Transport, frame stepping, and timeline jumps."},"editing":{"title":"Editing","blurb":"Clip edits, delete flows, and precise canvas nudging."},"tools":{"title":"Tools","blurb":"Tool switching for timeline editing modes."},"historyAndUi":{"title":"History and UI","blurb":"Timeline history, zoom, and UI toggles."},"clipboard":{"title":"Clipboard","blurb":"Copy, cut, and paste commands shared across editor surfaces."},"markers":{"title":"Markers","blurb":"Marker creation, removal, and navigation."},"keyframes":{"title":"Keyframes","blurb":"Keyframe editor actions and view switching."},"sourceMonitor":{"title":"Source Monitor","blurb":"In and out points plus insert and overwrite edits."},"project":{"title":"Project","blurb":"Save and export flows."}},"items":{"playPause":"Play/Pause","previousFrame":"Previous frame","nextFrame":"Next frame","goToStart":"Go to start","goToEnd":"Go to end","previousSnapPoint":"Previous snap point","nextSnapPoint":"Next snap point","splitAtPlayhead":"Split at playhead","joinSelectedClips":"Join selected clips","deleteSelectedItems":"Delete selected items","rippleDeleteSelectedItems":"Ripple delete selected items","insertFreezeFrame":"Insert freeze frame at playhead","linkSelectedClips":"Link selected clips","unlinkSelectedClips":"Unlink selected clips","toggleLinkedSelection":"Toggle linked selection","nudge1px":"Nudge (1px)","nudge10px":"Nudge (10px)","selectionTool":"Selection tool","trimEditTool":"Trim edit tool","razorTool":"Razor tool","splitAtCursor":"Split at cursor","rateStretchTool":"Rate stretch tool","slipTool":"Slip tool","slideTool":"Slide tool","undo":"Undo","redo":"Redo","zoomIn":"Zoom in timeline","zoomOut":"Zoom out timeline","zoomToFit":"Zoom to fit all content","zoomTo100":"Zoom to 100%","toggleSnap":"Toggle snap","toggleCanvasSnap":"Toggle canvas (gizmo) snap","editWorkspace":"Switch to Edit workspace","colorWorkspace":"Switch to Color workspace","copy":"Copy selected items or keyframes","cut":"Cut selected items or keyframes","paste":"Paste items or keyframes","addMarker":"Add marker at playhead","removeMarker":"Remove selected marker","previousMarker":"Jump to previous marker","nextMarker":"Jump to next marker","clearKeyframes":"Clear all keyframes from selected items","keyframeEditorGraph":"Switch keyframe editor to graph view","keyframeEditorDopesheet":"Switch keyframe editor to dopesheet view","keyframeEditorSplit":"Switch keyframe editor to split view","editKeyframeAdd":"Add keyframe at playhead for selected Edit layer","keyframePrevious":"Jump to previous property keyframe","keyframeNext":"Jump to next property keyframe","keyframeToggleAuto":"Toggle auto-key for active property","keyframeFit":"Fit selected keyframes in view","markIn":"Mark In point","markOut":"Mark Out point","clearInOut":"Clear In/Out points","insertEdit":"Insert edit","overwriteEdit":"Overwrite edit","saveProject":"Save project","exportVideo":"Export video","openSceneBrowser":"Open Scene Browser (search AI captions)","animateWorkspace":"Switch to Animate workspace"},"searchPlaceholder":"Search commands or shortcuts","searchResults":"Shortcut search results","noSearchResults":"No matching commands","resetAllConfirmTitle":"Reset all shortcuts?","resetAllConfirmDescription":"This will remove all custom shortcut overrides and restore the default keybindings. This cannot be undone.","resetAllConfirmAction":"Reset all","resetAllToast":"Shortcuts reset to defaults","searchResultCount_one":"{{count}} result","searchResultCount_other":"{{count}} results","filters":{"custom":"Customized","conflicts":"Conflicts","unassigned":"Unassigned"},"scopes":{"keyframes":"Active while the Keyframe editor is focused","sourceMonitor":"Active while the Source Monitor is focused"},"scopedBadge":"Scoped","addAlternate":"Add alternate","removeBinding":"Remove shortcut","keyboardLabel":"On-screen keyboard","keyNoCommand":"{{key}} key, no shortcut","layoutFallbackNote":"Showing a US keyboard layout — your keys may differ.","undo":"Undo","reassignedToast":"Shortcut reassigned","importNoChanges":"This preset matches your current shortcuts.","importReviewTitle":"Review shortcut import","importReviewDescription":"Applying this preset replaces your current custom shortcuts.","importApply":"Apply preset","importChangeCount_one":"{{count}} shortcut will change","importChangeCount_other":"{{count}} shortcuts will change","importReplaceCount_one":"replaces {{count}} custom shortcut","importReplaceCount_other":"replaces {{count}} custom shortcuts","announceRecording":"Recording shortcut for {{command}}. Press a key combination.","announceCaptured":"Captured {{binding}}","announceConflict":"{{binding}} conflicts with {{action}}"}}}`),to={errorBoundary:{appError:`Application Error`,featureError:`Something went wrong`,componentError:`Component Error`,unexpectedError:`An unexpected error occurred`,tryAgain:`Try Again`,reloadPage:`Reload Page`},routeError:{title:`Something went wrong`,description:`FreeCut could not finish loading this page.`,projectNotFoundTitle:`We couldn't find this project`,projectNotFoundDescription:`It may have been moved, deleted, or opened from an old link. Your other projects are still available in your workspace.`,backToProjects:`Back to projects`,supportHint:`If you need help, copy the error details and send them to a developer.`,copyDetails:`Copy error details`,detailsCopied:`Error details copied`,copyFailed:`Couldn't copy details`,causePermission:`FreeCut no longer has permission to use your workspace folder. Reconnect it, or choose a different folder.`,causeMissing:`Your workspace folder could not be found. It may have been moved, renamed, or deleted.`,causeUnsupported:`Your workspace folder is on a drive that does not support everything FreeCut needs. Cloud-synced and network folders often behave this way. Choosing a folder on a local disk usually fixes it.`}};var no={projects:eo,app:to},ro=/* @__PURE__ */ e({default:()=>ao,recording:()=>io});const io={rec:`REC`,record:`Record voiceover`,recordTooltip:`Record a voiceover synced to the playhead`,pause:`Pause recording`,resume:`Resume recording`,stop:`Stop and save`,stopTooltip:`Stop and add the take to the timeline`,cancel:`Cancel recording`,cancelTooltip:`Discard this take`,saving:`Saving…`,chooseDevice:`Microphone settings`,microphone:`Microphone`,systemDefault:`System default`,settings:`Recording settings`,noiseSuppression:`Noise suppression`,autoGain:`Auto gain`,muteWhileRecording:`Mute timeline while recording`,syncOffset:`Sync offset`,syncOffsetEarlier:`Shift take earlier`,syncOffsetLater:`Shift take later`,headphonesHint:`Use headphones so timeline audio is not captured by the mic.`,fileNamePrefix:`voiceover`,errors:{unsupported:`Microphone recording is not supported in this browser.`,noProject:`Open a project before recording.`,permissionDenied:`Microphone access was blocked. Allow mic access in your browser and try again.`,noDevice:`No microphone was found. Connect a mic and try again.`,deviceBusy:`The microphone is being used by another app.`,startFailed:`Could not start recording. Please try again.`,failed:`Recording failed. Please try again.`,saveFailed:`Could not save the recording.`}};var ao={recording:io},oo=/* @__PURE__ */ e({default:()=>po,editor:()=>so,preview:()=>co,projects:()=>uo,sceneBrowser:()=>fo,settings:()=>lo});const so={mediaSidebar:{media:`Media`,text:`Text`,shapes:`Shapes`,effects:`Effects`,transitions:`Transitions`,ai:`AI`,collapsePanel:`Collapse panel`,expandPanel:`Expand panel`,keyframeEditor:`Keyframe editor`,hideKeyframeEditor:`Hide keyframe editor`,showKeyframeEditor:`Show keyframe editor`,templates:`Templates`,textGroupSingle:`Single`,textGroupTwoSpans:`2 spans`,textGroupThreeSpans:`3 spans`,addText:`Add text`,pen:`Pen`,penToolHint:`Draw a custom path shape with the pen tool`,adjustmentLayer:`Adjustment layer`,blankAdjustmentLayer:`Blank adjustment layer`,presets:`Presets`},textSection:{sectionTitle:`Text`,content:`Content`,single:`Single`,twoSpans:`2 Spans`,threeSpans:`3 Spans`,mixedNone:`Mixed / None`,selectPreset:`Select preset`,span:`Span {{count}}`,spanText:`Span {{count}} text`,eyebrow:`Eyebrow`,eyebrowText:`Eyebrow text`,title:`Title`,titleText:`Title text`,subtitle:`Subtitle`,subtitleText:`Subtitle text`,text:`Text`,enterText:`Enter text...`,defaultText:`Your Text Here`,selectFont:`Select font`,size:`Size`,spacing:`Spacing`,scale:`Scale`,font:`Font`,weight:`Weight`,style:`Style`,align:`Align`,color:`Color`,background:`Background`,clear:`Clear`,clearBackground:`Clear background`,lineHeightShort:`Line H.`,padding:`Padding`,radius:`Radius`,mixed:`Mixed`,selectWeight:`Select weight`,bold:`Bold`,boldUnavailable:`Bold is not available for this font`,italic:`Italic`,underline:`Underline`,italicSpan:`Italic {{label}}`,underlineSpan:`Underline {{label}}`,alignLeft:`Align Left`,alignCenter:`Align Center`,alignRight:`Align Right`,alignTop:`Align Top`,alignMiddle:`Align Middle`,alignBottom:`Align Bottom`,effects:`Effects`,presets:`Presets`,fontWeights:{regular:`Regular`,medium:`Medium`,semibold:`Semibold`,bold:`Bold`},effectPresets:{none:`None`,shadow:`Shadow`,outline:`Outline`,glow:`Glow`},shadow:`Shadow`,shadowX:`Shadow X`,shadowY:`Shadow Y`,shadowBlur:`Shadow B.`,strokeWidth:`Stroke W.`,stroke:`Stroke`,animation:`Animation`,intro:`Intro`,outro:`Outro`,animationFooter:`Applies short ease-out text motion at the start or end of each selected clip.`,animationPresets:{none:`None`,fade:`Fade`,rise:`Rise`,drop:`Drop`,left:`Left`,right:`Right`,tilt:`Tilt`,pop:`Pop`,swing:`Swing`}},tts:{seek:`Seek`,dialogTitle:`Generate audio from text`,dialogDescription:`Generate speech and insert it at the text clip's position.`,kokoroUnsupported:`WebGPU is not available in this browser. Kokoro TTS needs Chrome 113+, Edge 113+, or Safari 26+.`,mossUnsupported:`Browser-managed storage is not available in this browser. MOSS multilingual TTS works best in a recent Chromium browser.`,supertonicUnsupported:`This browser cannot run the local Supertonic TTS runtime. Try a recent Chrome or Edge browser.`,engine:`Engine`,engineSupportDetails:`TTS engine support details`,kokoroDescription:`English voices on WebGPU.`,supertonicDescription:`31-language local ONNX voices on WebGPU or WASM.`,supportedLanguages:`Supported languages: {{languages}}.`,kokoroOption:`Kokoro (English, WebGPU)`,mossOption:`MOSS Nano (20 languages, CPU)`,supertonicOption:`Supertonic 3 (31 languages, local ONNX)`,language:`Language`,autoDetectLanguage:`Auto detect`,voice:`Voice`,text:`Text`,textPlaceholder:`Enter the text you want to hear spoken...`,expressiveTags:`Expressive tags`,speed:`Speed`,progressPreparing:`Preparing local TTS...`,insertedAndLinked:`Inserted and linked`,generate:`Generate`,generating:`Generating...`,regenerate:`Regenerate`,insertAndLink:`Insert and link`,inserting:`Inserting...`,errors:{openProject:`Open a project before generating audio.`,enterText:`Enter some text to synthesize.`,kokoroUnsupported:`WebGPU is required for Kokoro TTS. Try Chrome 113+, Edge 113+, or Safari 26+.`,mossUnsupported:`Browser-managed storage is required for MOSS multilingual TTS. Try a recent Chromium browser.`,supertonicUnsupported:`This browser cannot run the local Supertonic TTS runtime. Try a recent Chrome or Edge browser.`,generateFailed:`Failed to generate speech.`,insertFailed:`Failed to save and insert audio.`},notifications:{addedAndLinked:`Added "{{fileName}}" to timeline and linked with text.`,savedNoTrack:`Saved "{{fileName}}" but no audio track is available.`}},aiPanel:{textToSpeech:`Text to Speech`,collapseTextToSpeech:`Collapse text to speech`,expandTextToSpeech:`Expand text to speech`,runsLocally:`{{runtime}} runs locally in the browser on {{backend}}.`,history:`History ({{count}}) - {{size}}`,clearAll:`Clear all`,musicGeneration:`Music Generation`,collapseMusicGeneration:`Collapse music generation`,expandMusicGeneration:`Expand music generation`,musicGenerationInfo:`Music generation info`,musicgenDescription:`Uses Xenova's browser-ready MusicGen model through Transformers.js. The first download is large, then it stays cached locally.`,musicgenPromptHint:`Prompt with genre, mood, tempo, and instrumentation. Shorter clips finish much faster.`,musicgenUnsupported:`WebGPU is not available in this browser. MusicGen needs Chrome 113+, Edge 113+, or Safari 26+.`,prompt:`Prompt`,presets:`Presets`,musicPromptPlaceholder:`Describe the kind of music you want to generate...`,length:`Length`,generateMusic:`Generate Music`,musicHistory:`Music History ({{count}}) - {{size}}`,remove:`Remove`,saved:`Saved`,saving:`Saving...`,saveAndInsert:`Save & Insert`,saveToLibrary:`Save to Library`,progressPreparingMusic:`Preparing local music generation...`,errors:{describeMusic:`Describe the music you want to generate.`,musicgenUnsupported:`WebGPU is required for MusicGen. Try Chrome 113+, Edge 113+, or Safari 26+.`,generateMusicFailed:`Failed to generate music.`,saveAudioFailed:`Failed to save audio to the media library.`},notifications:{savedToLibrary:`Saved "{{fileName}}" to the media library.`,savedAndAdded:`Saved "{{fileName}}" and added to timeline.`},defaultTtsPrompt:`Welcome to freecut. This voice was generated locally in the browser.`,musicPresets:{lofiChillLabel:`Lo-fi Chill`,lofiChillPrompt:`Warm lo-fi beat with dusty drums, mellow bass, and a dreamy synth lead`,pop80sLabel:`80s Pop`,pop80sPrompt:`80s pop track with bassy drums and synth`,rock90sLabel:`90s Rock`,rock90sPrompt:`90s rock song with loud guitars and heavy drums`,upbeatEdmLabel:`Upbeat EDM`,upbeatEdmPrompt:`A light and cheery EDM track, with syncopated drums, airy pads, and strong emotions bpm: 130`,countryLabel:`Country`,countryPrompt:`A cheerful country song with acoustic guitars`,lofiElectroLabel:`Lo-fi Electro`,lofiElectroPrompt:`Lofi slow bpm electro chill with organic samples`}},clearKeyframesDialog:{descriptionProperty:`Clear {{property}} keyframes from {{count}} selected item(s)?`,descriptionAll:`Clear all keyframes from {{count}} selected item(s)?`},localInferencePill:{jobs:`{{count}} job(s)`},subtitleSection:{cueCount:`{{count}} cue(s)`},propertiesSidebar:{clipsSelected:`{{count}} clips selected`}},co={canvasDrop:{dropOnTimeline:`Drop on timeline`,compoundClipsTimeline:`Compound clips still place best on the timeline.`,presetsTimeline:`Text and shape presets still place best on the timeline.`,dropOneItem:`Drop one item`,oneMediaAtATime:`Place one media item at a time on the canvas.`,audioGoesOnTimeline:`Audio goes on timeline`,visualLayersOnly:`Canvas drop places visual layers only.`,dropToPlace:`Drop to place`,addAtPlayhead:`Add this media at the playhead and drop position.`,dropOneFile:`Drop one file`,oneVisualFileAtATime:`Canvas drop imports one visual file at a time.`,importAndPlace:`Import and place`,importAndPlaceDescription:`Import this file and place it on the canvas.`,noCompatibleTrack:`No unlocked compatible track is available for this drop.`,unableToLoadMedia:`Unable to load dropped media.`,mediaNoLongerAvailable:`Dropped media is no longer available.`,dragDropUnsupported:`Drag-drop is not supported in this browser. Use Chrome or Edge.`,filesRejected:`Some files were rejected: {{errors}}`,dropAudioOnTimeline:`Drop audio on the timeline instead.`,unableToInspectVideo:`Unable to inspect dropped video.`,unableToInspectFile:`Unable to inspect dropped file.`,unableToImportFile:`Unable to import dropped file.`}},lo={ai:{scene:`{{count}} scene(s)`},feedback:{completedForItems:`{{action}} completed for {{count}} item(s).`,couldntProcessItems:`Could not {{action}} for {{count}} item(s){{detail}}`},toasts:{itemsUpdated:`{{count}} item(s) updated.`,itemsUpdatedFailed:`{{count}} item(s) updated. Failed: {{failed}}`}},uo={legacyMigration:{errorsLogged:`{{count}} error(s) logged`},legacyMigrationErrors:{retryStillFailing:`Retry still has {{count}} error(s).`,failedCount:`{{count}} migration error(s)`},list:{movedToTrashCount:`Moved {{count}} project(s) to trash.`,selectedCount:`{{count}} selected`,deleteN:`Delete {{count}}`,projectCount:`{{count}} project(s)`,bulkDeleteTitle:`Delete {{count}} selected project(s)?`},trash:{emptiedTrash:`Emptied {{count}} project(s) from trash.`,emptiedTrashWithFailures:`Could not delete {{count}} project(s).`},relativeTime:{minutesAgo:`{{count}} min ago`,hoursAgo:`{{count}} hr ago`,daysAgo:`{{count}} day(s) ago`,weeksAgo:`{{count}} week(s) ago`,monthsAgo:`{{count}} mo ago`,yearsAgo:`{{count}} yr ago`},settings:{hotkeys:{importedCommands:`{{count}} command(s) imported`,remappedCount:`{{count}} remapped`,ignoredCount:`{{count}} ignored`,customCount:`{{count}} custom`},localInference:{activeJobs:`{{count}} active job(s)`,unloadedToast:`Unloaded {{count}} local runtime(s).`}}},fo={counts:{clip_one:`{{count}} clip`,clip_other:`{{count}} clips`,scene_one:`{{count}} scene`,scene_other:`{{count}} scenes`,match_one:`{{count}} match`,match_other:`{{count}} matches`},sort:{label:`Sort`,relevance:`Relevance`,time:`Timestamp`,name:`Media name`},scope:{placeholder:`Scope`,allMedia:`All media`,scopedTo:`Scope: {{name}}`,scopedToAll:`Scope: All media`},banners:{downloadingSemanticModel:`Downloading semantic model (~22 MB, first run only)...`,indexingCaptions:`Indexing captions for semantic search - {{current}}/{{total}} clips`,reanalyzing:`Re-analyzing <strong>{{label}}</strong> - scenes will refresh when done.`},analyze:{title:`Analyze media with AI`,button:`Analyze`,scope:`Analyze "{{name}}"`,newMedia:`Analyze new media`,reanalyzeAll:`Re-analyze all`},view:{list:`List view`,grid:`Grid view`},empty:{noCaptionsTitle:`No AI captions yet.`,noCaptionsPrefix:`Run`,noCaptionsSuffix:`on a clip from the media library to generate searchable scene captions.`,noMatchesTitle:`No scenes match your search.`,noMatchesPrefix:`Try a shorter query or switch scope to`},search:{exitColorMode:`Exit color mode`,colorTitle:`Search by color`,color:`Color`,semanticTitle:`Semantic search (by meaning)`,keywordTitle:`Keyword search (exact match)`,semanticLabel:`Semantic search`,keywordLabel:`Keyword search`,semantic:`Semantic`,keyword:`Keyword`,keywordDescription:`Exact word matches`,semanticDescription:`Match by meaning`,clearReference:`Clear reference and pick another color`,findingSimilarPalette:`Finding scenes with a similar palette...`,semanticPlaceholder:`Search by meaning - "sunset over water", "people laughing"...`,keywordPlaceholder:`Search scenes by what you see...`,clearSearch:`Clear search`,similarPaletteTo:`Similar palette to {{label}} - click to clear`},matchTiers:{strong:`Strong`,good:`Good`,fair:`Fair`},match:{keyword:`Keyword`,keywordHint:`Keyword match · cosine {{score}}`,meaningWithTier:`Meaning · {{tier}}`,textEmbeddingHint:`Text-embedding cosine: {{score}}`,visualWithTier:`Visual · {{tier}}`,clipHint:`CLIP cosine: {{score}}`,colorWithName:`Color · {{color}}`,paletteColorHint:`Palette match on {{color}} (ΔE 2000)`,paletteDistance:`Palette · ΔE {{distance}}`,paletteDistanceHint:`Weighted-mean ΔE 2000 to the reference palette`,belowThreshold:`Below threshold`,cosineHint:`cosine {{score}}`,top:`Top`,topHint:`Highest-scoring match`},palette:{libraryColor:`Library color`,empty:`No palettes indexed yet - run AI captioning to populate.`,moreColors_one:`{{count}} more color`,moreColors_other:`{{count}} more colors`,showMoreColors_one:`Show {{count}} more color`,showMoreColors_other:`Show {{count}} more colors`,moreColorsTitle:`More colors`,findColor:`Find scenes in this color ({{percent}}% of the library)`,findSimilar:`Find scenes with a similar palette`,pickedSwatch:`Picked swatch`},scene:{previewAndDragHint:`Click to preview in source monitor - drag to add to the timeline`}};var po={editor:so,preview:co,settings:lo,projects:uo,sceneBrowser:fo},mo=/* @__PURE__ */ e({default:()=>go,toolbar:()=>ho});const ho={renderQueue:`Render queue`,renderQueueAria:`Open render queue`};var go={export:{renderQueue:{title:`Render queue`,dialogTitle:`Exports`,tabQueue:`Render queue`,tabExports:`Saved exports`,description:`Queued exports render one at a time and save to your workspace exports folder.`,addToQueue:`Add to queue`,addCurrentRange:`Current range`,segmentsHeading:`Split into segments`,perMarker:`One segment per marker`,splitChunks:`Split into {{seconds}}s chunks`,partLabel:`Segment {{n}}`,addedToast_one:`Added {{count}} job to the render queue`,addedToast_other:`Added {{count}} jobs to the render queue`,noMarkers:`Add markers to the timeline to split by marker.`,nothingToRender:`Nothing to render in this range.`,buildFailed:`Couldn't add to the render queue.`,empty:`No render jobs yet. Add one from the Export dialog.`,exportsEmpty:`No exported files yet.`,exportsLocation:`The files can be found in this project's local folder ({{folder}}).`,exportsLocationGeneric:`The files can be found in this project's local folder in your workspace.`,pause:`Pause`,resume:`Resume`,paused:`Queue paused — resume to keep rendering.`,clearFinished:`Clear finished`,clearAll:`Clear all`,refresh:`Refresh`,wholeProject:`Whole project`,savedTo:`Saved to {{path}}`,remove:`Remove`,cancel:`Cancel`,retry:`Retry`,moveUp:`Move up`,moveDown:`Move down`,download:`Download`,delete:`Delete`,deleted:`Deleted {{name}}`,missingFile:`File not found — it may have been moved or deleted.`,downloadFailed:`Download failed.`,deleteFailed:`Delete failed.`,status:{queued:`Queued`,rendering:`Rendering`,completed:`Done`,failed:`Failed`,cancelled:`Cancelled`}}},toolbar:ho},_o=/* @__PURE__ */ e({default:()=>yo,textMotion:()=>vo});const vo={sectionTitle:`Text Animation`,hint:`Animate text per character, word, or line. In and Out play at the clip edges; Loop runs continuously between them.`,slots:{in:`In`,out:`Out`,loop:`Loop`},duration:`Duration`,stagger:`Stagger`,intensity:`Intensity`,order:`Order`,orders:{forward:`Forward`,backward:`Backward`,center:`Center out`,random:`Random`},removePreset:`Remove {{name}}`,presets:{typewriter:`Typewriter`,"fade-up":`Fade Up`,rise:`Rise`,cascade:`Cascade`,pop:`Pop`,"blur-in":`Blur In`,"slide-mask":`Slide Reveal`,"wave-in":`Wave In`,"fade-down":`Fade Down`,sink:`Sink`,"pop-out":`Pop Out`,"blur-out":`Blur Out`,"typewriter-erase":`Erase`,pulse:`Pulse`,wave:`Wave`,shimmer:`Shimmer`,swing:`Swing`},unit:`Applies to`,units:{character:`Character`,word:`Word`,line:`Line`,"whole-clip":`Whole clip`}};var yo={textMotion:vo},bo=/* @__PURE__ */ e({default:()=>So,timeline:()=>xo});const xo=/*#__PURE__*/ JSON.parse(`{"track":{"unableToAddDroppedItem":"Unable to add dropped item","unableToAddDroppedMediaItems":"Unable to add dropped media items","unableToAddDroppedFiles":"Unable to add dropped files to the timeline","droppedMediaItems":"dropped media items","droppedFiles":"dropped files","locked":"Locked","compositionDropWrongZone":"Cannot drop a compound clip into this timeline zone.","compositionDropCycle":"Cannot drop a compound clip into itself.","templateVideoOnly":"Templates can only be dropped on video tracks.","noSupportedMediaInDrop":"No supported media found in this drop."},"addTrack":{"label":"Add track","video":"Add video track","audio":"Add audio track"},"bento":{"apply":"Apply","description":"Arrange {{count}} selected clips into a grid.","gap":"Gap","noItemsToArrange":"No Items To Arrange","padding":"Padding","presetAuto":"Auto","presetFocusSidebar":"Focus sidebar","presetGrid2":"2x2 Grid","presetGrid3":"3x3 Grid","presetPip":"Picture-in-picture","presetSideBySide":"Side by side","presetStacked":"Stacked","presetNamePlaceholder":"Preset Name Placeholder","saveAsPreset":"Save As Preset","title":"Bento layout"},"captions":{"addedFromTranscript":"Added From Transcript","addedWithModel":"Added With Model","failedGenerateSegment":"Failed Generate Segment","failedUpdateSegment":"Failed Update Segment","refreshedWithModel":"Refreshed With Model","removedFromSegment":"Removed From Segment","updatedFromTranscript":"Updated From Transcript","updatedWithModel":"Updated With Model"},"clipIndicators":{"hasKeyframes":"Has Keyframes","hasMotion":"Open animation controls","mask":"Mask","mediaMissing":"Media Missing","preparingReversed":"Preparing Reversed","reversePrepFailedShort":"Reverse Prep Failed Short","reversedPlayback":"Reversed Playback","reversedPrepFailed":"Reversed Prep Failed","reversedPrepared":"Reversed Prepared","speed":"Speed: {{speed}}x"},"contextMenu":{"bentoLayout":"Bento Layout","captions":"Captions","clearAll":"Clear All","clearKeyframes":"Clear Keyframes","consolidateCaptionsToSegment":"Consolidate Captions To Segment","createCompoundClip":"Create Compound Clip","detectScenesAi":"AI ({{model}})","detectScenesAndSplit":"Detect Scenes & Split","detectScenesFast":"Fast (Histogram)","detectingFillers":"Detecting Fillers","detectingScenes":"Detecting Scenes","detectingSilence":"Detecting Silence","dissolveCompoundClip":"Dissolve Compound Clip","extractEmbeddedSubtitles":"Extract Embedded Subtitles","generateAudioFromText":"Generate Audio From Text","generateCaptions":"Generate Captions","insertFreezeFrame":"Insert Freeze Frame","joinSelected":"Join Selected","joinWithNext":"Join With Next","joinWithPrevious":"Join With Previous","linkClips":"Link Clips","openCompoundClip":"Open Compound Clip","regenerateCaptions":"Regenerate Captions","removeFillerWords":"Remove Filler Words","removeSilence":"Remove Silence","reverse":"Reverse","rippleDelete":"Ripple Delete","unlinkClips":"Unlink Clips","unreverse":"Unreverse","updatingCaptions":"Updating Captions","copyGrade":"Copy grade","pasteGrade":"Paste grade"},"fadeHandles":{"adjustAudioFadeIn":"Adjust audio fade in","adjustAudioFadeInCurve":"Adjust Audio Fade In Curve","adjustAudioFadeOut":"Adjust audio fade out","adjustAudioFadeOutCurve":"Adjust Audio Fade Out Curve","adjustVideoFadeIn":"Adjust video fade in","adjustVideoFadeOut":"Adjust video fade out"},"fillerRemoval":{"aboutWillBeRemoved":"About {{duration}} will be removed.","add":"Add","addPhrase":"Add Phrase","addWord":"Add Word","cutPadding":"Cut Padding","filler":"Filler","fillerRange":"filler word","found":"Found","includeRange":"Include Range","maxPhrase":"Max Phrase","maxWord":"Max Word","noEntriesFound":"No Entries Found","noRemovableDetectedShort":"No filler words found.","none":"None","phrases":"Phrases","playThisRange":"Play This Range","rangesSelected":"Ranges Selected","redo":"Redo","redoEditTitle":"Redo last edit","remove":"Remove","removed":"Removed","scoreAudio":"Score Audio","scoring":"Scoring","title":"Remove filler words","toastAudioScored":"Audio confidence scoring done.","toastNoRemovable":"No filler words matched the current settings.","toastNoneInClips":"No filler words to remove in the selected clips.","toastPreviewFailed":"Couldn't preview filler removal.","toastRemoveFailed":"Couldn't remove filler words.","toastRemoved":"Removed {{count}} filler ranges.","toastScoreFailed":"Couldn't analyze audio confidence.","undo":"Undo","undoEditTitle":"Undo last edit","updatePreview":"Update Preview","updating":"Updating","words":"Words"},"header":{"addMarker":"Add Marker","addMarkerTooltip":"Add Marker","clearAllMarkers":"Clear All Markers","clearAllMarkersTooltip":"Clear All Markers","clearInOutPoints":"Clear In Out Points","clearInOutPointsTooltip":"Clear In Out Points","controls":"Controls","disableLinkedSelection":"Disable Linked Selection","disableAudioSkimming":"Disable Audio Skimming","disableSnapping":"Disable Snapping","enableAudioSkimming":"Enable Audio Skimming","enableLinkedSelection":"Enable Linked Selection","enableSnapping":"Enable Snapping","audioSkimmingDisabled":"Audio Skimming Disabled","audioSkimmingEnabled":"Audio Skimming Enabled","hideColorScopes":"Hide Color Scopes","hideColorScopesTooltip":"Hide Color Scopes","linkedSelectionOff":"Linked Selection Off","linkedSelectionOn":"Linked Selection On","linkedSelectionTooltip":"Linked selection: {{state}} ({{shortcut}})","rateStretchTool":"Rate Stretch Tool","rateStretchToolTooltip":"Rate Stretch Tool","razorTool":"Razor Tool","razorToolTooltip":"Razor Tool","redo":"Redo","redoTooltip":"Redo","redoWithLabel":"Redo {{label}}","redoWithLabelTooltip":"Redo {{label}}","removeSelectedMarker":"Remove Selected Marker","removeSelectedMarkerTooltip":"Remove Selected Marker","selectTool":"Select Tool","selectToolTooltip":"Select Tool","setInPoint":"Set In Point","setInPointTooltip":"Set In Point","setOutPoint":"Set Out Point","setOutPointTooltip":"Set Out Point","showColorScopes":"Show Color Scopes","showColorScopesTooltip":"Show Color Scopes","slideTool":"Slide Tool","slipSlideTools":"Slip Slide Tools","slipSlideToolsTooltip":"Slip Slide Tools","slipTool":"Slip Tool","snapDisabled":"Snap Disabled","snapEnabled":"Snap Enabled","title":"Timeline","trimEditTool":"Trim Edit Tool","trimEditToolTooltip":"Trim Edit Tool","undo":"Undo","undoTooltip":"Undo","undoWithLabel":"Undo {{label}}","undoWithLabelTooltip":"Undo {{label}}","zoomIn":"Zoom In","zoomInTooltip":"Zoom In","zoomOut":"Zoom Out","zoomOutTooltip":"Zoom Out","zoomSlider":"Zoom Slider","zoomToFit":"Zoom To Fit","zoomToFitTooltip":"Zoom To Fit"},"itemActions":{"appliedEffectToClips":"Applied Effect To Clips","selectAvClipFirst":"Select Av Clip First"},"joinIndicators":{"canJoinNext":"Can Join Next","canJoinPrevious":"Can Join Previous"},"keyframeEditor":{"bezier":"Bezier","bezierPreset":{"soft":"Soft","easeOut":"Ease Out","easeIn":"Ease In","easeInOut":"Ease In/Out","overshoot":"Overshoot","snap":"Snap","outCubic":"Out Cubic","outQuart":"Out Quart","outQuint":"Out Quint","outExpo":"Out Expo","outCirc":"Out Circ","inOutCubic":"In/Out Cubic","inOutQuart":"In/Out Quart","inOutExpo":"In/Out Expo","inCubic":"In Cubic","inQuart":"In Quart","inExpo":"In Expo"},"custom":"Custom","dragHandlesHint":"Drag the handles to shape the curve.","mixedCurves":"Mixed Curves","mixedSpring":"Mixed Spring","movedKeyframes":"Moved Keyframes","noKeyframesPasted":"No Keyframes Pasted","pastedKeyframes":"Pasted Keyframes","preset":"Preset","reasonBlocked":"{{count}} blocked by another keyframe","reasonUnsupported":"{{count}} unsupported by the target property","skippedDescription":"Skipped {{count}}: {{reasons}}","spring":"Spring","springHint":"Spring physics — feels natural and bouncy.","unableToPasteCut":"Unable To Paste Cut","unableToPasteCutDescription":"Cut keyframes can't be pasted here. {{reasons}}","presetNameRequired":"Preset name is required","springTension":"Tension","springFriction":"Friction","trimmedKeyframes":"{{count}} trimmed","trimmedKeyframesLabel":"Trimmed keyframes","trimmedKeyframesDetail":"{{count}} keyframes are outside the clip.","trimAnimation":"Trim animation","trimAnimationHint":"Keep the value at the clip end and remove {{count}} trimmed keyframes.","trimAnimationToast":"Removed {{count}} trimmed keyframes.","springMass":"Mass"},"markerName":"Marker {{index}}","noTracksToRemove":"No Tracks To Remove","region":"Region","removeActiveTrack":"Remove Active Track","removeSelectedTracks":"Remove Selected Tracks","reverseConform":{"cancellingDescription":"Cancelling reverse preparation…","couldNotPrepare":"Could not prepare clip for reverse playback.","progressDescription":"Preparing clip {{current}} of {{total}}…","titleCancelling":"Cancelling","titleFailed":"Reverse failed","titlePreparing":"Preparing reverse playback"},"sceneDetection":{"detectingScenes":"Detecting Scenes","failed":"Failed","noScenesDetected":"No Scenes Detected","noScenesWithinBounds":"No Scenes Within Bounds","noValidSplitPoints":"No Valid Split Points","splitAtScenes":"Split At Scenes"},"selectTrackToRemove":"Select Track To Remove","silenceRemoval":{"aboutWillBeRemoved":"About {{duration}} of silence will be removed.","audioThreshold":"Resume Audio Above","autoThresholds":"Auto Thresholds","cancelAnalysis":"Cancel analysis","keepAfterAudio":"Keep After Audio","keepBeforeAudio":"Keep Before Audio","keepPadding":"Keep Padding","keepRange":"Keep range","minimumAudio":"Minimum Audio","minimumSilence":"Minimum Silence","noRemovableDetectedShort":"No silence found.","partialFailure":"{{count}} media file(s) could not be analyzed and will be skipped.","playRange":"Play range","previewCut":"Preview cut","rangeEnd":"End","rangeStart":"Start","rangesSelected":"Ranges Selected","remove":"Remove","reviewRanges":"Review ranges","signalMode":"Signal","silenceThreshold":"Enter Silence Below","speechMode":"Speech","threshold":"Threshold","title":"Remove silence","toastNoRemovable":"No silence matched the current settings.","toastNoneInClips":"No silence to remove in the selected clips.","toastPreviewFailed":"Couldn't preview silence removal.","toastRemoved":"Removed {{count}} silent ranges.","toastSettingsChanged":"Settings changed — preview before applying.","updatePreview":"Update Preview","updating":"Updating"},"trackHeader":{"addAudioTrack":"Add Audio Track","addVideoTrack":"Add Video Track","clipCount_one":"{{count}} clip","clipCount_other":"{{count}} clips","closeAllGaps":"Close All Gaps","deleteEmptyTracks":"Delete Empty Tracks","deleteTrack":"Delete Track","disableSyncLock":"Disable sync lock","disableTrack":"Disable track","enableSyncLock":"Enable sync lock","enableTrack":"Enable track","lockTrack":"Lock Track","soloTrack":"Solo Track","unlockTrack":"Unlock Track","unsoloTrack":"Unsolo Track"},"trackRow":{"resizeSections":"Resize video and audio track sections","resizeTrackHeight":"Resize track height"},"trackSize":{"label":"Track size","compact":"Compact","medium":"Medium","large":"Large"},"volumeControl":{"adjustClipVolume":"Adjust clip volume"},"emptyTitle":"Drag media here to start editing","emptyDescription":"Drop clips on tracks, then press Space to preview."}`);var So={timeline:xo},Co=/* @__PURE__ */ e({default:()=>To,transcript:()=>wo});const wo={sourceAnalyzed:`Full source analyzed`,detectedRange:`Voice detected from {{start}} to {{end}}. Silent and music-only sections are omitted.`,title:`Transcript`,tabLabel:`Transcript`,emptySelection:`Select a video or audio clip to edit its transcript.`,searchPlaceholder:`Search transcript`,nextMatch:`Next match`,previousMatch:`Previous match`,clearSearch:`Clear search`,noTranscript:`This clip has no transcript yet.`,transcriptionFailed:`Transcript generation failed.`,tryAgain:`Try again`,largeTurboFallback:`Large Turbo ran out of memory. Retrying with Whisper Small…`,generate:`Generate transcript`,transcribing:`Transcribing…`,loading:`Loading transcript…`,wordsSelected_one:`{{count}} word selected`,wordsSelected_other:`{{count}} words selected`,selectHint:`Click a word to jump there; drag to select.`,deleteSelection:`Delete`,toastRemoved:`Removed {{count}} clip(s)`,toastNothingRemoved:`Nothing was removed`,toastRemoveFailed:`Could not remove the selected words`,toastTranscribeFailed:`Transcription failed`};var To={transcript:wo};const{slice:Eo,forEach:Do}=[];function Oo(e){return Do.call(Eo.call(arguments,1),t=>{if(t)for(let n in t)e[n]===void 0&&(e[n]=t[n])}),e}function ko(e){return typeof e==`string`&&[/<\s*script.*?>/i,/<\s*\/\s*script\s*>/i,/<\s*img.*?on\w+\s*=/i,/<\s*\w+\s*on\w+\s*=.*?>/i,/javascript\s*:/i,/vbscript\s*:/i,/expression\s*\(/i,/eval\s*\(/i,/alert\s*\(/i,/document\.cookie/i,/document\.write\s*\(/i,/window\.location/i,/innerHTML/i].some(t=>t.test(e))}const Ao=/^[\u0009\u0020-\u007e\u0080-\u00ff]+$/,jo=function(e,t){let n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:{path:`/`},r=`${e}=${encodeURIComponent(t)}`;if(n.maxAge>0){let e=n.maxAge-0;if(Number.isNaN(e))throw Error(`maxAge should be a Number`);r+=`; Max-Age=${Math.floor(e)}`}if(n.domain){if(!Ao.test(n.domain))throw TypeError(`option domain is invalid`);r+=`; Domain=${n.domain}`}if(n.path){if(!Ao.test(n.path))throw TypeError(`option path is invalid`);r+=`; Path=${n.path}`}if(n.expires){if(typeof n.expires.toUTCString!=`function`)throw TypeError(`option expires is invalid`);r+=`; Expires=${n.expires.toUTCString()}`}if(n.httpOnly&&(r+=`; HttpOnly`),n.secure&&(r+=`; Secure`),n.sameSite)switch(typeof n.sameSite==`string`?n.sameSite.toLowerCase():n.sameSite){case!0:r+=`; SameSite=Strict`;break;case`lax`:r+=`; SameSite=Lax`;break;case`strict`:r+=`; SameSite=Strict`;break;case`none`:r+=`; SameSite=None`;break;default:throw TypeError(`option sameSite is invalid`)}return n.partitioned&&(r+=`; Partitioned`),r},Mo={create(e,t,n,r){let i=arguments.length>4&&arguments[4]!==void 0?arguments[4]:{path:`/`,sameSite:`strict`};n&&(i.expires=/* @__PURE__ */ new Date,i.expires.setTime(i.expires.getTime()+n*60*1e3)),r&&(i.domain=r),document.cookie=jo(e,t,i)},read(e){let t=`${e}=`,n=document.cookie.split(`;`);for(let e=0;e<n.length;e++){let r=n[e];for(;r.charAt(0)===` `;)r=r.substring(1,r.length);if(r.indexOf(t)===0)return r.substring(t.length,r.length)}return null},remove(e,t){this.create(e,``,-1,t)}};var No={name:`cookie`,lookup(e){let{lookupCookie:t}=e;if(t&&typeof document<`u`)return Mo.read(t)||void 0},cacheUserLanguage(e,t){let{lookupCookie:n,cookieMinutes:r,cookieDomain:i,cookieOptions:a}=t;n&&typeof document<`u`&&Mo.create(n,e,r,i,a)}},Po={name:`querystring`,lookup(e){let{lookupQuerystring:t}=e,n;if(typeof window<`u`){let{search:e}=window.location;!window.location.search&&window.location.hash?.indexOf(`?`)>-1&&(e=window.location.hash.substring(window.location.hash.indexOf(`?`)));let r=e.substring(1).split(`&`);for(let e=0;e<r.length;e++){let i=r[e].indexOf(`=`);i>0&&r[e].substring(0,i)===t&&(n=r[e].substring(i+1))}}return n}},Fo={name:`hash`,lookup(e){let{lookupHash:t,lookupFromHashIndex:n}=e,r;if(typeof window<`u`){let{hash:e}=window.location;if(e&&e.length>2){let i=e.substring(1);if(t){let e=i.split(`&`);for(let n=0;n<e.length;n++){let i=e[n].indexOf(`=`);i>0&&e[n].substring(0,i)===t&&(r=e[n].substring(i+1))}}if(r)return r;if(!r&&n>-1){let t=e.match(/\/([a-zA-Z-]*)/g);return Array.isArray(t)?t[typeof n==`number`?n:0]?.replace(`/`,``):void 0}}}return r}};let R=null;const Io=()=>{if(R!==null)return R;try{if(R=typeof window<`u`&&window.localStorage!==null,!R)return!1;let e=`i18next.translate.boo`;window.localStorage.setItem(e,`foo`),window.localStorage.removeItem(e)}catch{R=!1}return R};var Lo={name:`localStorage`,lookup(e){let{lookupLocalStorage:t}=e;if(t&&Io())return window.localStorage.getItem(t)||void 0},cacheUserLanguage(e,t){let{lookupLocalStorage:n}=t;n&&Io()&&window.localStorage.setItem(n,e)}};let z=null;const Ro=()=>{if(z!==null)return z;try{if(z=typeof window<`u`&&window.sessionStorage!==null,!z)return!1;let e=`i18next.translate.boo`;window.sessionStorage.setItem(e,`foo`),window.sessionStorage.removeItem(e)}catch{z=!1}return z};var zo={name:`sessionStorage`,lookup(e){let{lookupSessionStorage:t}=e;if(t&&Ro())return window.sessionStorage.getItem(t)||void 0},cacheUserLanguage(e,t){let{lookupSessionStorage:n}=t;n&&Ro()&&window.sessionStorage.setItem(n,e)}},Bo={name:`navigator`,lookup(e){let t=[];if(typeof navigator<`u`){let{languages:e,userLanguage:n,language:r}=navigator;if(e)for(let n=0;n<e.length;n++)t.push(e[n]);n&&t.push(n),r&&t.push(r)}return t.length>0?t:void 0}},Vo={name:`htmlTag`,lookup(e){let{htmlTag:t}=e,n,r=t||(typeof document<`u`?document.documentElement:null);return r&&typeof r.getAttribute==`function`&&(n=r.getAttribute(`lang`)),n}},Ho={name:`path`,lookup(e){let{lookupFromPathIndex:t}=e;if(typeof window>`u`)return;let n=window.location.pathname.match(/\/([a-zA-Z-]*)/g);if(Array.isArray(n))return n[typeof t==`number`?t:0]?.replace(`/`,``)}},Uo={name:`subdomain`,lookup(e){let{lookupFromSubdomainIndex:t}=e,n=typeof t==`number`?t+1:1,r=typeof window<`u`&&window.location?.hostname?.match(/^(\w{2,5})\.(([a-z0-9-]{1,63}\.[a-z]{2,6})|localhost)/i);if(r)return r[n]}};let Wo=!1;try{document.cookie,Wo=!0}catch{}const Go=[`querystring`,`cookie`,`localStorage`,`sessionStorage`,`navigator`,`htmlTag`];Wo||Go.splice(1,1);const Ko=()=>({order:Go,lookupQuerystring:`lng`,lookupCookie:`i18next`,lookupLocalStorage:`i18nextLng`,lookupSessionStorage:`i18nextLng`,caches:[`localStorage`],excludeCacheFor:[`cimode`],convertDetectedLanguage:e=>e});var qo=class{constructor(e){let t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{};this.type=`languageDetector`,this.detectors={},this.init(e,t)}init(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{languageUtils:{}},t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:{};this.services=e,this.options=Oo(t,this.options||{},Ko()),typeof this.options.convertDetectedLanguage==`string`&&this.options.convertDetectedLanguage.indexOf(`15897`)>-1&&(this.options.convertDetectedLanguage=e=>e.replace(`-`,`_`)),this.options.lookupFromUrlIndex&&(this.options.lookupFromPathIndex=this.options.lookupFromUrlIndex),this.i18nOptions=n,this.addDetector(No),this.addDetector(Po),this.addDetector(Lo),this.addDetector(zo),this.addDetector(Bo),this.addDetector(Vo),this.addDetector(Ho),this.addDetector(Uo),this.addDetector(Fo)}addDetector(e){return this.detectors[e.name]=e,this}detect(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:this.options.order,t=[];return e.forEach(e=>{if(this.detectors[e]){let n=this.detectors[e].lookup(this.options);n&&typeof n==`string`&&(n=[n]),n&&(t=t.concat(n))}}),t=t.filter(e=>e!=null&&!ko(e)).map(e=>this.options.convertDetectedLanguage(e)),this.services&&this.services.languageUtils&&this.services.languageUtils.getBestMatchFromCodes?t:t.length>0?t[0]:null}cacheUserLanguage(e){let t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:this.options.caches;t&&(this.options.excludeCacheFor&&this.options.excludeCacheFor.indexOf(e)>-1||t.forEach(t=>{this.detectors[t]&&this.detectors[t].cacheUserLanguage(e,this.options)}))}};qo.type=`languageDetector`;const Jo=[{code:`en`,nativeName:`English`,englishName:`English`,dir:`ltr`},{code:`es`,nativeName:`Español`,englishName:`Spanish`,dir:`ltr`},{code:`fr`,nativeName:`Français`,englishName:`French`,dir:`ltr`},{code:`de`,nativeName:`Deutsch`,englishName:`German`,dir:`ltr`},{code:`pt-BR`,nativeName:`Português`,englishName:`Portuguese`,dir:`ltr`},{code:`tr`,nativeName:`Türkçe`,englishName:`Turkish`,dir:`ltr`},{code:`ja`,nativeName:`日本語`,englishName:`Japanese`,dir:`ltr`},{code:`ko`,nativeName:`한국어`,englishName:`Korean`,dir:`ltr`},{code:`zh`,nativeName:`简体中文`,englishName:`Chinese (Simplified)`,dir:`ltr`}].map(e=>e.code);function Yo(e){return!!e&&Jo.includes(e)}function Xo(e){if(!e)return`en`;if(Yo(e))return e;let t=e.split(`-`)[0]?.toLowerCase();return t?t===`pt`?`pt-BR`:t===`zh`?`zh`:Jo.find(e=>e.toLowerCase().split(`-`)[0]===t)??`en`:`en`}var Zo={appShell:{newVersionAvailable:`A new version is available. Save your work and reload.`,saveAndReload:`Save & Reload`,reloadWithoutSaving:`Reload without saving`,dockPanel:`Dock panel`,installPrompt:{label:`Install FreeCut`,title:`Install FreeCut`,description:`Launch it from your desktop or home screen.`,install:`Install`,notNow:`Not now`,dismiss:`Dismiss install prompt`}},common:{save:`Save`,cancel:`Cancel`,delete:`Delete`,discard:`Discard`,close:`Close`,reset:`Reset`,done:`Done`,loading:`Loading...`,saving:`Saving...`,deleting:`Deleting...`,clearing:`Clearing...`,queueing:`Queueing...`,partial:`Partial`,untitledProject:`Untitled Project`},language:{label:`Language`,description:`Choose the language used throughout the app.`,ariaLabel:`Interface language`},toolbar:{ariaLabel:`Editor toolbar`,workspaces:{motion:`Motion`,label:`Workspaces`,edit:`Edit`,color:`Color`,animate:`Animate`},backToProjects:`Back to Projects`,backToProjectsAria:`Back to projects`,specs:`{{width}}x{{height}} | {{fps}}fps`,specsDetailed:`{{width}}x{{height}} | {{fps}}fps | {{duration}} | {{clips}} clips | {{media}} media | {{missing}} missing`,whatsNew:`What's New`,whatsNewAria:`What's new`,settings:`Settings`,keyboardShortcuts:`Keyboard Shortcuts`,keyboardShortcutsAria:`Keyboard shortcuts`,viewOnGitHub:`View on GitHub`,joinDiscord:`Join Discord`,debugPanel:`Debug Panel`,debugPanelAria:`Debug panel`,save:`Save`,saveAria:`Save project`,export:`Export`,exportVideo:`Export Video`,downloadProjectZip:`Download Project (.zip)`},unsavedChanges:{title:`Unsaved Changes`,descriptionWithName:`You have unsaved changes in <strong>{{name}}</strong>. Would you like to save before leaving?`,description:`You have unsaved changes. Would you like to save before leaving?`,discard:`Discard`,saveAndExit:`Save & Exit`,saving:`Saving...`},settings:{title:`Editor Settings`,sections:{general:`General`,timeline:`Timeline`,ai:`AI`,storage:`Storage`},general:{autoSave:`Auto-save`,interval:`Interval`,intervalMinutes:`{{count}}m`,undoHistoryDepth:`Undo History Depth`,uiSounds:`Interface sounds`,uiSoundVolume:`Sound volume`,uiSoundVoice:`Sound theme`,uiSoundPreview:`Preview`},ai:{captionSampleInterval:`Caption sample interval`,captionSampleIntervalDescription:`How often Analyze with AI samples a frame for captioning.`,seconds:`Seconds`,frames:`Frames`,unitSec:`sec`,unitFrames:`frames`,enterIntervalAboveZero:`Enter an interval above zero.`,captionEstimate:`~{{sceneCount}} {{scenes}} per 1-min clip at {{fps}}fps`,scene_one:`scene`,scene_other:`scenes`,captionIntervalHint:`{{estimate}}. Smaller intervals produce denser scenes but take longer to generate.`,defaultCaptionStyle:`Default caption style`,defaultCaptionStyleDescription:`Style applied to captions generated from transcripts or AI captioning.`},timeline:{snapByDefault:`Snap by Default`,snapByDefaultDescription:`Sets the initial snap state when a project opens.`,showWaveforms:`Show Waveforms`,showFilmstrips:`Show Filmstrips`,enableFilmstripExtraction:`Extract Filmstrips`,enableFilmstripExtractionDescription:`Generate video thumbnail strips during import and timeline display.`},storage:{generateMissingProxies:`Generate Missing Proxies`,generateMissingProxiesDescription:`Queue proxy generation for video in this project that does not have one yet`,queued:`Queued`,generateWithCount:`Generate ({{count}})`,upToDate:`Up to date`,clearProjectCache:`Clear Project Cache`,clearProjectCacheDescription:`Waveforms, filmstrips, GIF frames, decoded audio`,clear:`Clear`,cleared:`Cleared`,regenerateThumbnails:`Regenerate Thumbnails`,regenerateThumbnailsDescription:`Re-create media library thumbnails for this project`,regenerate:`Regenerate`,deleteProxies:`Delete Proxies`,deleteProxiesDescription:`Remove generated proxy videos for this project`,deleted:`Deleted`,localAi:`Local AI`,localAiDescription:`Unload resident runtimes or clear cached model downloads.`,clearCacheConfirmTitle:`Clear project cache?`,clearCacheConfirmDescription:`This will delete cached waveforms, filmstrips, GIF frames, and decoded audio for the current project ({{count}} media items). These will be regenerated automatically when needed. Your project data, media files, thumbnails, and proxies will not be affected.`,clearCache:`Clear Cache`},toasts:{projectCacheCleared:`Project cache cleared`,projectCachePartiallyCleared:`Project cache partially cleared`,projectCacheNotCleared:`Project cache not cleared`,thumbnailsRegenerated:`Thumbnails regenerated`,thumbnailsPartiallyRegenerated:`Thumbnails partially regenerated`,thumbnailsNotRegenerated:`Thumbnails not regenerated`,proxiesDeleted:`Proxies deleted`,proxiesPartiallyDeleted:`Proxies partially deleted`,proxiesNotDeleted:`Proxies not deleted`,failedToClearCache:`Failed to clear project cache`,failedToRegenerateThumbnails:`Failed to regenerate thumbnails`,failedToDeleteProxies:`Failed to delete proxies`,itemsUpdated_one:`{{count}} item updated.`,itemsUpdated_other:`{{count}} items updated.`,itemsUpdatedFailed_one:`{{count}} item updated. Failed: {{failed}}`,itemsUpdatedFailed_other:`{{count}} items updated. Failed: {{failed}}`},feedback:{couldntClearCache:`Couldn't clear project cache.`,couldntRegenerateThumbnails:`Couldn't regenerate thumbnails.`,couldntDeleteProxies:`Couldn't delete proxies.`,noMediaNeededUpdating:`No project media needed updating.`,completedForItems_one:`{{action}}: completed for {{count}} item.`,completedForItems_other:`{{action}}: completed for {{count}} items.`,couldntProcessItems_one:`{{action}}: couldn't process {{count}} item{{detail}}`,couldntProcessItems_other:`{{action}}: couldn't process {{count}} items{{detail}}`,partialOutcome:`{{action}}: {{succeeded}}/{{total}} done. Needs attention: {{failed}}.`,moreItems:`{{items}}, +{{count}} more`,actionClearCache:`Clear cache`,actionRegenerateThumbnails:`Regenerate thumbnails`,actionDeleteProxies:`Delete proxies`}}},Qo={editor:{colorPanel:{dockLabel:`调色工作区`,dockTitle:`调色`},mediaSidebar:{ai:`人工智能`},colorTimeline:{label:`调色时间线`,noClip:`当前位置没有片段`},compose:{controllerLayer:`空对象`,parentColumn:`父图层`,nullObjectNonRendering:`空对象不参与渲染`,shiftToggleAllLayers:`按住 Shift 点击可展开或收起全部图层`,parentPickWhipForLayer:`为「{{name}}」选取父图层`,parentPickWhipHelp:`拖到目标父图层。按住 Shift 对齐位置，按住 Alt 保留局部变换，按住 Ctrl 或 Cmd 点击解除关联。`,parentForLayer:`「{{name}}」的父图层`},transformHierarchy:{controllerOption:`空对象：{{name}}`,none:`无`},compositionControls:{authoringTitle:`可编辑属性（{{count}}）`,authoringHint:`选择复用此合成时仍可编辑的文字和颜色。`,addAnother:`添加另一个可编辑属性`,add:`添加可编辑属性`,allExposed:`已添加所有支持的属性。`,noCandidates:`添加文字或形状图层后，可设置可编辑属性。`,resetOverride:`重置「{{name}}」的自定义值`,overridden:`已修改「{{name}}」`,instanceTitle:`模板属性`,instanceHint:`修改仅应用到此实例。蓝点表示与模板源不同的值。`,resetAll:`重置全部自定义值`},canvasPanel:{composition:`合成`,matchProject:`匹配工程`,matchProjectBackground:`匹配工程背景`},propertiesSidebar:{layer:`图层`,composition:`合成`},clipPanel:{tabProperties:`属性`,tabController:`空对象`,tabAnimate:`动画`},textProperties:{scale:`缩放`},lottieSection:{title:`Lottie 动画`}},effects:{wheels:{adjustWheel:`调整{{name}}色轮`,balance:`平衡`,primaries:`一级调色`,primariesColorWheels:`一级调色 · 色轮`},qualifier:{key:`取色`,matte:`蒙版`,correction:`校色`,hueBand:`色相范围选择器`},params:{pivot:`枢轴`,lift:`暗部`,gain:`增益`,blackPoint:`黑点`,whitePoint:`白点`,midDetail:`中间调细节`,colorBoost:`色彩增强`,lumMix:`亮度混合`,offsetHue:`偏移色相`,offsetAmount:`偏移量`,sizeX:`宽度`,sizeY:`高度`,feather:`羽化`,hueCenter:`色相中心`,hueWidth:`色相范围`,hueSoftness:`色相柔和度`,satLow:`饱和度下限`,satHigh:`饱和度上限`,satSoftness:`饱和度柔和度`,lumaLow:`亮度下限`,lumaHigh:`亮度上限`,lumaSoftness:`亮度柔和度`,invertMask:`反转蒙版`,showMask:`显示蒙版`,angle:`角度`,radius:`半径`,samples:`采样数`,centerX:`中心横坐标`,centerY:`中心纵坐标`,exposure:`曝光（EV）`,offset:`偏移`,gamma:`伽马`,contrast:`对比度`,inputBlack:`输入黑点`,inputWhite:`输入白点`,outputBlack:`输出黑点`,outputWhite:`输出白点`,temperature:`色温`,tint:`色调`,saturation:`饱和度`,shift:`偏移量`,horizontal:`水平`,vertical:`垂直`,scale:`缩放`,offsetX:`水平偏移`,offsetY:`垂直偏移`,strength:`强度`,invert:`反转`,rings:`环数`,samplesPerRing:`每环采样数`,density:`密度`,opacity:`不透明度`,level:`级别`,roundness:`圆度`,keyColor:`抠像颜色`,tolerance:`容差`,spillSuppression:`溢色抑制`,charSet:`字符集`,fontSize:`字号`,letterSpacing:`字间距`,lineHeight:`行高`,matchSourceColor:`匹配原色`,textColor:`文字颜色`,bgColor:`背景色`,colorSaturation:`饱和度`,asciiOpacity:`字符不透明度`,originalOpacity:`原图不透明度`,colorBack:`背景色`,colorShadow:`阴影色`,colorHighlight:`高光色`,shadows:`阴影`,highlights:`高光`,distortionShape:`扭曲形状`,distortion:`扭曲`,stretch:`拉伸`,blur:`模糊`,edges:`边缘`,margin:`边距`,marginLeft:`左边距`,marginRight:`右边距`,marginTop:`上边距`,marginBottom:`下边距`,grainMixer:`颗粒混合`,grainOverlay:`颗粒叠加`,segments:`分段数`,rotation:`旋转`,amplitudeX:`水平振幅`,amplitudeY:`垂直振幅`,frequencyX:`水平频率`,frequencyY:`垂直频率`,colorFront:`前景色`,originalColors:`原始颜色`,inverted:`已反转`,grid:`网格`,type:`类型`,grainSize:`颗粒大小`},options:{standard:`标准`,simple:`简洁`,blocks:`方块`,dots:`圆点`,minimal:`极简`,bayer2:`拜耳矩阵 2×2`,bayer4:`拜耳矩阵 4×4`,bayer8:`拜耳矩阵 8×8`,halftone:`半色调`,lines:`线条`,crosses:`十字`,grid:`网格`,scales:`鳞片`,hex:`六边形`,classic:`经典`,gooey:`黏连`,holes:`孔洞`,soft:`柔和`,green:`绿幕`,blue:`蓝幕`,linesIrregular:`不规则线条`,wave:`波纹`,zigzag:`锯齿`,prism:`棱镜`,lens:`透镜`,contour:`轮廓`,cascade:`层叠`,flat:`平面`},colorPanel:{compareMode:`调色对比`,compareAfter:`调色后`,compareAfterTooltip:`预览调色后的画面`,compareBefore:`调色前`,compareBeforeTooltip:`预览原画面`,compareSplit:`分屏对比`,compareSplitTooltip:`左侧显示原画面，右侧显示调色效果`,compareSplitDisabledTooltip:`添加或启用调色效果后可分屏对比`,gallery:`调色预设`,applyPresetTooltip:`应用「{{name}}」调色预设`,deletePresetTooltip:`删除「{{name}}」调色预设`},lut:{file:`调色查找表（LUT）`},panel:{modifiedFromDefaults:`已偏离默认值`,resetParameterToDefault:`将{{parameter}}重置为默认值`},curves:{editorAriaLabel:`{{channel}}曲线编辑器`,pointAriaLabel:`{{channel}}曲线 · 控制点 {{index}}`}},export:{settings:{outputFrameRate:`输出帧率`,sameFrameRate:`跟随时间线（{{fps}} 帧/秒）`,framesPerSecond:`{{fps}} 帧/秒`,fixedFrameRateEncoding:`按指定帧率重新编码。`,exportDurationSeconds:`{{seconds}} 秒`,selectionChanged:`当前序列已变化，请重新打开导出设置。`,rateControl:`码率控制`,rateControlAuto:`自动（参考源素材）`,rateControlCbr:`固定码率（CBR）`,rateControlVbr:`可变码率（VBR）`,targetBitrate:`目标码率`,useSourceBitrate:`使用源素材码率`,smartCopy:`支持时直接复制源素材`,smartCopyPath:`直接复制源素材，免重新编码`,estimatedSize:`预计 {{size}}`,sourceBitrate:`源素材码率 {{bitrate}} Mbps`,smartCopyStatus:{eligible:`可直接复制源素材，保留原始编码。`,disabled:`已关闭。系统会渲染并编码时间线。`,"not-video":`仅支持视频导出。`,range:`导出指定入点和出点范围时不可用。`,"timeline-layout":`仅适用于由一段完整源素材组成的单层时间线。`,"source-unavailable":`原始素材文件或元数据不可用。`,"trimmed-or-retimed":`源素材已修剪、分割、倒放或变速，需重新渲染。`,"visual-processing":`画面编辑、字幕、转场或关键帧需要重新渲染。`,"audio-processing":`音频或轨道混音已修改，需重新渲染。`,"project-mismatch":`工程分辨率或帧率与源素材不一致。`,"format-mismatch":`所选格式或编码与源素材不一致。`}},preflight:{smartCopyPath:`源素材直出`,checks:{"smart-copy-ready":{title:`可直接复制源素材`,detail:`将复制原始素材，省去渲染和重新编码。`}}}},timeline:{keyframeEditor:{editLane:{property:`关键帧属性`,position:`位置`,scale:`缩放`,anchor:`锚点`,previous:`上一个关键帧`,next:`下一个关键帧`,show:`显示关键帧面板`,hide:`隐藏关键帧面板`},bezierPreset:{snap:`快速收束`},showAllGroupCurves:`显示{{group}}的全部曲线`,unlockGroupRows:`解锁{{group}}的属性行`,lockGroupRows:`锁定{{group}}的属性行`,shiftToggleAllGroups:`按住 Shift 点击可展开或收起全部属性组`,collapseGroup:`收起{{group}}`,expandGroup:`展开{{group}}`,previousGroupKeyframe:`{{group}}的上一个关键帧`,nextGroupKeyframe:`{{group}}的下一个关键帧`,interpolationControls:`插值控制`,setInterpolationTo:`将插值设为{{label}}`,keyframesBlockedTransition:`转场范围内无法添加关键帧`,playheadOutsideClipBounds:`播放头超出片段范围`,removeKeyframe:`移除关键帧`,addKeyframe:`添加关键帧`,playheadIsOutsideClipBounds:`播放头超出片段范围`,removeKeyframeAtFrame:`移除第 {{frame}} 帧的关键帧`,addKeyframeAtFrame:`在第 {{frame}} 帧添加关键帧`,editCurve:`缓动`,reset:`重置`,saveAsPreset:`另存为预设`,updatePreset:`更新预设`,presetName:`预设名称`,savePreset:`保存预设`,customPresets:`自定义预设`,deletePreset:`删除预设`,selectProperty:`选择属性`,previousKeyframe:`上一个关键帧`,nextKeyframe:`下一个关键帧`,keyframeExistsAtCurrentFrame:`当前帧已有关键帧`,addKeyframeAtCurrentFrame:`在当前帧添加关键帧`,removeSelectedKeyframesCount:`移除选中的 {{count}} 个关键帧`,zoomOut:`缩小`,zoomIn:`放大`,fitToContent:`适应内容`,resetView:`重置视图`,constrainAxis:`锁定坐标轴`,fineAdjust:`精细调整`,graphType:`曲线类型`,valueGraph:`数值`,speedGraph:`速度`,resetSpeed:`重置速度手柄`,preview:`预览`,previousPropertyKeyframe:`{{property}}的上一个关键帧`,removePropertyKeyframeAtPlayhead:`移除播放头处的{{property}}关键帧`,togglePropertyKeyframeAtPlayhead:`添加或移除播放头处的{{property}}关键帧`,nextPropertyKeyframe:`{{property}}的下一个关键帧`,showPropertyCurve:`显示{{property}}曲线`,unlockPropertyRow:`解锁{{property}}属性行`,lockPropertyRow:`锁定{{property}}属性行`,autoKeyEnabledFor:`已为{{target}}启用自动关键帧`,enableAutoKeyFor:`为{{target}}启用自动关键帧`,propertyValueAtPlayhead:`播放头处的{{property}}值`,scrubPropertyValue:`水平拖动调整{{property}}。按住 Shift 微调，按住 Alt 进一步微调。`},sequence:{defaultName:`序列 {{number}}`,main:`主时间线`},toolbar:{zoomOut:`缩小`,zoomToFit:`适应窗口`,zoomIn:`放大`}},media:{info:{source:`来源`,fpsValue:`{{value}} 帧/秒`,sourceStatus:{"app-storage":`应用存储`,changed:`链接文件已变更`,checking:`正在检查…`,linked:`链接文件`,"needs-permission":`需要访问权限`,unavailable:`不可用`,"workspace-copy":`工作区副本`}},library:{importCopyToWorkspace:`复制到工作区`,importLinkOriginal:`链接原始文件`,importMoreOptions:`导入选项`,url:`链接地址`,groupLottie:`Lottie 动画`,typeShort:{lottie:`动画`}},type:{lottie:`Lottie 动画`}},preview:{stage:{gradeComparisonSplit:`调色分屏对比`,gradeComparisonBefore:`调色前`,gradeComparisonAfter:`调色后`,gradeComparisonWipe:`调整分屏对比分界线`}},settings:{feedback:{noMediaNeededUpdating:`工程素材已是最新状态。`,couldntProcessItems_one:`{{action}}：有 {{count}} 项处理失败{{detail}}`,couldntProcessItems_other:`{{action}}：有 {{count}} 项处理失败{{detail}}`,partialOutcome:`{{action}}：已完成 {{succeeded}}/{{total}} 项，{{failed}} 项需要检查。`},sections:{ai:`人工智能`}},toolbar:{specs:`{{width}}×{{height}} | {{fps}} 帧/秒`,specsDetailed:`{{width}}×{{height}} | {{fps}} 帧/秒 | {{duration}} | {{clips}} 个片段 | {{media}} 个素材 | 缺失 {{missing}} 个`,workspaces:{motion:`动效`},formatDurationSeconds:`{{seconds}} 秒`,formatDurationMinutes:`{{minutes}} 分钟`,formatDurationMinutesSeconds:`{{minutes}} 分 {{seconds}} 秒`},projects:{list:{fpsOption:`{{fps}} 帧/秒`}},recording:{rec:`录音`},transcript:{boundaryClip:`新片段`,jumpTo:`跳到 {{time}}`,toastCopied:`已复制 {{count}} 个词`,toastCut:`已剪切 {{count}} 个词`,selectedClips:`已选中 {{count}} 个片段`,selectedClip:`所选片段`,approxMatches:`相似匹配`,emptyProject:`工程中暂无视频或音频片段。`,pendingHidden:`已标记 {{count}} 项待删除 · {{seconds}} 秒`,restoreAll:`全部恢复`,applyEdits:`删除已标记项`,ignoreHint:`选中文字后按退格键标记待删除`,copy:`复制`,copyHint:`复制所选文字（可用 Ctrl+V 粘贴到时间线）`,cut:`剪切`,restoreSelection:`恢复选中内容`,ignoreSelection:`标记待删除`,scopeSelection:`所选片段`,scopeProject:`整个工程`},lottieBrowser:{tabLabel:`Lottie 动画`}};const $o=typeof window<`u`&&window.parent!==window&&window.location.pathname.startsWith(`/media-desk/freeCut/`);function es(e){return new Promise(t=>{let n=document.createElement(`input`);n.type=`file`,n.multiple=!0,n.accept=e,n.hidden=!0;let r=e=>{n.remove(),t(e)};n.addEventListener(`change`,()=>r(Array.from(n.files??[])),{once:!0}),n.addEventListener(`cancel`,()=>r([]),{once:!0}),document.body.append(n),n.click()})}const ts=n(`i18n`),ns=`freecut-language`,rs=Zo,is=/* #__PURE__ */ Object.assign({"./locales/de.json":()=>import(`./de-DYKqQWCy.js`),"./locales/es.json":()=>import(`./es-Co2BC0wm.js`),"./locales/fr.json":()=>import(`./fr-BRSBUos8.js`),"./locales/ja.json":()=>import(`./ja-BJQ4hZv6.js`),"./locales/ko.json":()=>import(`./ko-BOVkXcUg.js`),"./locales/pt-BR.json":()=>import(`./pt-BR-Ch8hbTVg.js`),"./locales/tr.json":()=>import(`./tr-CS9-RJSJ.js`),"./locales/zh.json":()=>import(`./zh-DrJ3gFOU.js`)});function as(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function os(e,t){for(let[n,r]of Object.entries(t)){let t=e[n];as(t)&&as(r)?os(t,r):e[n]=r}}function ss(e,t){return e.endsWith(`/effects.json`)&&!as(t.effects)?{effects:t}:t}const cs=/* #__PURE__ */ Object.assign({"./locales/partials/en/changelog.json":va,"./locales/partials/en/editor.json":xa,"./locales/partials/en/effects.json":wa,"./locales/partials/en/export.json":Ra,"./locales/partials/en/keyframes.json":Ba,"./locales/partials/en/lottie-browser.json":Wa,"./locales/partials/en/media.json":qa,"./locales/partials/en/preview.json":Xa,"./locales/partials/en/projects.json":$a,"./locales/partials/en/recording.json":ro,"./locales/partials/en/remaining-ui.json":oo,"./locales/partials/en/render-queue.json":mo,"./locales/partials/en/text-motion.json":_o,"./locales/partials/en/timeline.json":bo,"./locales/partials/en/transcript.json":Co}),ls=/* #__PURE__ */ Object.assign({"./locales/partials/de/changelog.json":()=>import(`./changelog-BBmP_Bq7.js`),"./locales/partials/de/editor.json":()=>import(`./editor-WSi_yQ8o.js`),"./locales/partials/de/effects.json":()=>import(`./effects-Bl4pFUZj.js`),"./locales/partials/de/export.json":()=>import(`./export-D_CSum_U.js`),"./locales/partials/de/keyframes.json":()=>import(`./keyframes-eWEpXsrU.js`),"./locales/partials/de/lottie-browser.json":()=>import(`./lottie-browser-B3mlM9ON.js`),"./locales/partials/de/media.json":()=>import(`./media-CuqkiFC-.js`),"./locales/partials/de/preview.json":()=>import(`./preview-BmL7nujf.js`),"./locales/partials/de/projects.json":()=>import(`./projects-DO1n-AAt.js`),"./locales/partials/de/recording.json":()=>import(`./recording-DCpO9rp0.js`),"./locales/partials/de/remaining-ui.json":()=>import(`./remaining-ui-CS1LQw50.js`),"./locales/partials/de/render-queue.json":()=>import(`./render-queue-5itWWu7n.js`),"./locales/partials/de/text-motion.json":()=>import(`./text-motion-wcP0jgOI.js`),"./locales/partials/de/timeline.json":()=>import(`./timeline-DmyPnb8j.js`),"./locales/partials/de/transcript.json":()=>import(`./transcript-BVrjtZDa.js`),"./locales/partials/es/changelog.json":()=>import(`./changelog-BENsATcE.js`),"./locales/partials/es/editor.json":()=>import(`./editor-TLrqWE52.js`),"./locales/partials/es/effects.json":()=>import(`./effects-COGXg3yg.js`),"./locales/partials/es/export.json":()=>import(`./export-CLUjebNA.js`),"./locales/partials/es/keyframes.json":()=>import(`./keyframes-B8B_D8n2.js`),"./locales/partials/es/lottie-browser.json":()=>import(`./lottie-browser-D817LICv.js`),"./locales/partials/es/media.json":()=>import(`./media-B53u-HbP.js`),"./locales/partials/es/preview.json":()=>import(`./preview-DiJWq_Ly.js`),"./locales/partials/es/projects.json":()=>import(`./projects-wyF9220t.js`),"./locales/partials/es/recording.json":()=>import(`./recording-BwElyiUZ.js`),"./locales/partials/es/remaining-ui.json":()=>import(`./remaining-ui-jIIhWZkx.js`),"./locales/partials/es/render-queue.json":()=>import(`./render-queue-B8IbhjNh.js`),"./locales/partials/es/text-motion.json":()=>import(`./text-motion-BTYdmpXP.js`),"./locales/partials/es/timeline.json":()=>import(`./timeline-DiiXNCdB.js`),"./locales/partials/es/transcript.json":()=>import(`./transcript-CZWF_XYD.js`),"./locales/partials/fr/changelog.json":()=>import(`./changelog-DgmSnnW_.js`),"./locales/partials/fr/editor.json":()=>import(`./editor-CymV6oKz.js`),"./locales/partials/fr/effects.json":()=>import(`./effects-D2-mzlV5.js`),"./locales/partials/fr/export.json":()=>import(`./export-B8LYCZEP.js`),"./locales/partials/fr/keyframes.json":()=>import(`./keyframes-CSZtGzob.js`),"./locales/partials/fr/lottie-browser.json":()=>import(`./lottie-browser-CvNxp2vm.js`),"./locales/partials/fr/media.json":()=>import(`./media-BLDVDPkb.js`),"./locales/partials/fr/preview.json":()=>import(`./preview-BOeABcda.js`),"./locales/partials/fr/projects.json":()=>import(`./projects-DwPRcHgl.js`),"./locales/partials/fr/recording.json":()=>import(`./recording-BloiZX3c.js`),"./locales/partials/fr/remaining-ui.json":()=>import(`./remaining-ui-n5pbevca.js`),"./locales/partials/fr/render-queue.json":()=>import(`./render-queue--c-Z-3o5.js`),"./locales/partials/fr/text-motion.json":()=>import(`./text-motion-JojMv-NI.js`),"./locales/partials/fr/timeline.json":()=>import(`./timeline-Cp2WKDQw.js`),"./locales/partials/fr/transcript.json":()=>import(`./transcript-BbQRxeM2.js`),"./locales/partials/ja/changelog.json":()=>import(`./changelog-BLgSUogt.js`),"./locales/partials/ja/editor.json":()=>import(`./editor-l_HBNRho.js`),"./locales/partials/ja/effects.json":()=>import(`./effects-DTJny5z4.js`),"./locales/partials/ja/export.json":()=>import(`./export-CsZFhHv6.js`),"./locales/partials/ja/keyframes.json":()=>import(`./keyframes-DRFx9CjG.js`),"./locales/partials/ja/lottie-browser.json":()=>import(`./lottie-browser-xl1bQav9.js`),"./locales/partials/ja/media.json":()=>import(`./media-Bxeud8HK.js`),"./locales/partials/ja/preview.json":()=>import(`./preview-CfDWwrNo.js`),"./locales/partials/ja/projects.json":()=>import(`./projects-BQUba6y7.js`),"./locales/partials/ja/recording.json":()=>import(`./recording-D-nVsJKU.js`),"./locales/partials/ja/remaining-ui.json":()=>import(`./remaining-ui-B6NdK9EW.js`),"./locales/partials/ja/render-queue.json":()=>import(`./render-queue-BYP7PONW.js`),"./locales/partials/ja/text-motion.json":()=>import(`./text-motion-DSzwesyl.js`),"./locales/partials/ja/timeline.json":()=>import(`./timeline-DGFkY_QW.js`),"./locales/partials/ja/transcript.json":()=>import(`./transcript-irv7hm0t.js`),"./locales/partials/ko/changelog.json":()=>import(`./changelog-BqjlAyUN.js`),"./locales/partials/ko/editor.json":()=>import(`./editor-zvRDrRVp.js`),"./locales/partials/ko/effects.json":()=>import(`./effects-BCLBxSIo.js`),"./locales/partials/ko/export.json":()=>import(`./export-EQs-xQvl.js`),"./locales/partials/ko/keyframes.json":()=>import(`./keyframes-BjqPNSCb.js`),"./locales/partials/ko/lottie-browser.json":()=>import(`./lottie-browser-Brio9ZWq.js`),"./locales/partials/ko/media.json":()=>import(`./media-B8DD4A5P.js`),"./locales/partials/ko/preview.json":()=>import(`./preview-DtwYtXmv.js`),"./locales/partials/ko/projects.json":()=>import(`./projects-0gGqRQ7R.js`),"./locales/partials/ko/recording.json":()=>import(`./recording-BJeoThFG.js`),"./locales/partials/ko/remaining-ui.json":()=>import(`./remaining-ui-qVIo__Ib.js`),"./locales/partials/ko/render-queue.json":()=>import(`./render-queue-CF_ZW14L.js`),"./locales/partials/ko/text-motion.json":()=>import(`./text-motion-yB1qMiv9.js`),"./locales/partials/ko/timeline.json":()=>import(`./timeline-CPGeZEiP.js`),"./locales/partials/ko/transcript.json":()=>import(`./transcript-mAYZ-ZiV.js`),"./locales/partials/pt-BR/changelog.json":()=>import(`./changelog-VFmv6oov.js`),"./locales/partials/pt-BR/editor.json":()=>import(`./editor-CypfEUJA.js`),"./locales/partials/pt-BR/effects.json":()=>import(`./effects-D6Ag8bkX.js`),"./locales/partials/pt-BR/export.json":()=>import(`./export-Be1UOSXt.js`),"./locales/partials/pt-BR/keyframes.json":()=>import(`./keyframes-DkiIvoOe.js`),"./locales/partials/pt-BR/lottie-browser.json":()=>import(`./lottie-browser-DP7iXAm_.js`),"./locales/partials/pt-BR/media.json":()=>import(`./media-Yylavc-G.js`),"./locales/partials/pt-BR/preview.json":()=>import(`./preview-BNW2AH7w.js`),"./locales/partials/pt-BR/projects.json":()=>import(`./projects-KQUNcphw.js`),"./locales/partials/pt-BR/recording.json":()=>import(`./recording-C82X1eJ7.js`),"./locales/partials/pt-BR/remaining-ui.json":()=>import(`./remaining-ui-DAQYobjA.js`),"./locales/partials/pt-BR/render-queue.json":()=>import(`./render-queue-D4SIyN-R.js`),"./locales/partials/pt-BR/text-motion.json":()=>import(`./text-motion-Clvl-dj2.js`),"./locales/partials/pt-BR/timeline.json":()=>import(`./timeline-CIQ7IkOC.js`),"./locales/partials/pt-BR/transcript.json":()=>import(`./transcript-Dbx2frqX.js`),"./locales/partials/tr/changelog.json":()=>import(`./changelog-Cu0v-0w0.js`),"./locales/partials/tr/editor.json":()=>import(`./editor-10d9ieHO.js`),"./locales/partials/tr/effects.json":()=>import(`./effects-CmpZVQA6.js`),"./locales/partials/tr/export.json":()=>import(`./export-K4amVC49.js`),"./locales/partials/tr/keyframes.json":()=>import(`./keyframes-DW3D4Q78.js`),"./locales/partials/tr/lottie-browser.json":()=>import(`./lottie-browser-DMGjE-OP.js`),"./locales/partials/tr/media.json":()=>import(`./media-ChnbWboM.js`),"./locales/partials/tr/preview.json":()=>import(`./preview-CLkJ5Qwx.js`),"./locales/partials/tr/projects.json":()=>import(`./projects-CtCjkal6.js`),"./locales/partials/tr/recording.json":()=>import(`./recording-9UiQQS2-.js`),"./locales/partials/tr/remaining-ui.json":()=>import(`./remaining-ui-DniWNfKz.js`),"./locales/partials/tr/render-queue.json":()=>import(`./render-queue-dZ49XI2L.js`),"./locales/partials/tr/text-motion.json":()=>import(`./text-motion-l0UFiQd_.js`),"./locales/partials/tr/timeline.json":()=>import(`./timeline-DlAS_U9X.js`),"./locales/partials/tr/transcript.json":()=>import(`./transcript-CR0FChZk.js`),"./locales/partials/zh/changelog.json":()=>import(`./changelog-CZYiOrvK.js`),"./locales/partials/zh/editor.json":()=>import(`./editor-DlCziZwZ.js`),"./locales/partials/zh/effects.json":()=>import(`./effects-DXcC-192.js`),"./locales/partials/zh/export.json":()=>import(`./export-BckpIoXh.js`),"./locales/partials/zh/keyframes.json":()=>import(`./keyframes-DhsmLulH.js`),"./locales/partials/zh/lottie-browser.json":()=>import(`./lottie-browser-CcmChtZZ.js`),"./locales/partials/zh/media.json":()=>import(`./media-Dj17mfMR.js`),"./locales/partials/zh/preview.json":()=>import(`./preview-__HbqJEc.js`),"./locales/partials/zh/projects.json":()=>import(`./projects-OQIKX7V_.js`),"./locales/partials/zh/recording.json":()=>import(`./recording-BYsiRc-c.js`),"./locales/partials/zh/remaining-ui.json":()=>import(`./remaining-ui-B_-w_e-8.js`),"./locales/partials/zh/render-queue.json":()=>import(`./render-queue-BCLhEiHw.js`),"./locales/partials/zh/text-motion.json":()=>import(`./text-motion-DKxic7-H.js`),"./locales/partials/zh/timeline.json":()=>import(`./timeline-Cl0y_g_8.js`),"./locales/partials/zh/transcript.json":()=>import(`./transcript-C3I4NJz7.js`)}),us=structuredClone(rs);for(let[e,t]of Object.entries(cs).sort(([e],[t])=>e.localeCompare(t)))os(us,ss(e,t.default??{}));const ds={en:{translation:us}};L.use(qo).use(_a).init({resources:ds,fallbackLng:`en`,supportedLngs:Jo,load:`currentOnly`,interpolation:{escapeValue:!1},detection:{order:[`localStorage`,`navigator`],lookupLocalStorage:ns,caches:$o?[]:[`localStorage`],convertDetectedLanguage:Xo},returnEmptyString:!1}).catch(e=>{ts.error(`Failed to initialize i18n`,e)});function fs(e){typeof document<`u`&&(document.documentElement.lang=Xo(e))}fs(L.resolvedLanguage??L.language??`en`),L.on(`languageChanged`,fs);const ps=/* @__PURE__ */ new Set([`en`]);async function ms(e){let t=Xo(e);if(ps.has(t))return;let n=is[`./locales/${t}.json`],r=n?structuredClone((await n()).default??{}):{},i=`./locales/partials/${t}/`,a=Object.entries(ls).filter(([e])=>e.startsWith(i)).sort(([e],[t])=>e.localeCompare(t));for(let[e,t]of a)os(r,ss(e,(await t()).default??{}));t===`zh`&&os(r,Qo),L.addResourceBundle(t,`translation`,r,!1,!0),ps.add(t)}(async()=>{let e=typeof localStorage>`u`?null:localStorage.getItem(ns),t=typeof navigator>`u`?`en`:navigator.language,n=Xo($o?localStorage.getItem(`deepoperation-freecut-language`)??`zh`:e??t);n!==`en`&&await ms(n),await L.changeLanguage(n)})().catch(e=>{ts.error(`Failed to preload language resources`,e)});var hs={"User Guide":`使用指南`,Main:`主时间线`,Sequence:`序列`,"New sequence":`新建序列`,"Sequence options":`序列选项`,"Close tab":`关闭标签页`,"Delete sequence":`删除序列`,Rename:`重命名`,Cancel:`取消`,Delete:`删除`,Remove:`移除`,Apply:`应用`,Done:`完成`,Reset:`重置`,Copy:`复制`,Paste:`粘贴`,Duplicate:`创建副本`,Text:`文字`,"Text layer":`文字图层`,Layer:`图层`,"Adjustment Layer":`调整图层`,Advanced:`高级`,Syntax:`语法`,"Preview area":`预览区`,"Program monitor":`成片预览`,Program:`成片`,"Preview canvas region":`预览画布`,"Source preview":`源素材预览`,"Source:":`源素材`,Auto:`自动`,"Loading media...":`正在加载素材…`,"Loading compound clip...":`正在加载复合片段…`,"Compound clip frame preview":`复合片段画面预览`,"Inline compound clip preview":`复合片段预览`,"Inline media preview":`素材预览`,"Create on edit":`剪辑时新建`,"Close source monitor":`关闭源素材监视器`,"Choose {{0}} source patch destination":`选择源素材目标轨道（{{0}}）`,"Play In to Out":`播放入点至出点`,"(Escape)":`（退出键）`,"(Space)":`（空格键）`,"Pause (Space)":`暂停（空格键）`,"Play (Space)":`播放（空格键）`,Pause:`暂停`,Play:`播放`,"Mark In (I)":`设置入点（I）`,"Mark Out (O)":`设置出点（O）`,"Clear In/Out (Alt+X)":`清除入点和出点（Alt+X）`,"Go to start (Home)":`跳到开头（Home）`,"Previous frame (Left Arrow)":`上一帧（←）`,"Next frame (Right Arrow)":`下一帧（→）`,"Go to end (End)":`跳到结尾（End）`,"Insert (,)":`插入（逗号键）`,"Overwrite (.)":`覆盖（句号键）`,"Disable video source patch target":`停用视频目标轨道`,"Enable video source patch target":`启用视频目标轨道`,"Disable audio source patch target":`停用音频目标轨道`,"Enable audio source patch target":`启用音频目标轨道`,"Source monitor audio waveform overview and zoom window":`源素材音频波形和缩放范围`,"Path pen controls":`钢笔绘制控制`,"Pen Tool":`钢笔工具`,"Backspace removes the last point.":`按退格键移除最后一个锚点。`,"Path edit controls":`路径编辑控制`,"Path Edit":`编辑路径`,"Double-click an edge to add a point. Drag empty space to box-select points.":`双击边缘添加锚点。拖动空白处框选锚点。`,Corner:`直角`,Bezier:`贝塞尔`,"Rotate selected element":`旋转所选元素`,"Move selected element":`移动所选元素`,"Crop {{0}} edge":`裁剪{{0}}边缘`,"Move anchor point":`移动锚点`,"Move effect center":`移动特效中心`,"Drag to move the effect center":`拖动以移动特效中心`,"Select Layer":`选择图层`,"Position is controlled by a property link":`位置由属性链接控制`,"Position is linked to {{0}}. Select {{1}} in Layers to move it, or use Position's link control to unlink.":`位置已链接到「{{0}}」。在图层中选择「{{1}}」进行移动，或从位置属性取消链接。`,"Path topology cannot change while Path Geometry has keyframes.":`路径已有关键帧，无法更改路径结构。`,"Path Geometry keyframes cannot be added at this frame.":`无法在此帧添加路径关键帧。`,Path:`路径`,"Color Scopes":`色彩示波器`,"Close color scopes":`关闭色彩示波器`,Scopes:`示波器`,Scope:`示波器`,Waveform:`波形图`,"RGB Parade":`RGB 分量波形`,Parade:`分量波形`,Vectorscope:`矢量示波器`,Histogram:`直方图`,"Move power window":`移动调色蒙版`,"Rotate power window":`旋转调色蒙版`,"Rotate power window · Hold Shift to snap to 15°":`旋转调色蒙版。按住 Shift 以 15° 为步长旋转`,"Resize power window {{0}}":`调整调色蒙版大小（{{0}}）`,Master:`主输出`,EQ:`均衡器`,"Bus 1":`总线 1`,"EQ Bus 1":`总线 1 均衡器`,"EQ {{0}}":`{{0}} 均衡器`,"Equalizer - {{0}}":`均衡器 · {{0}}`,"Mute master":`将主输出静音`,"Tuck mixer":`收起调音台`,"No audio tracks":`暂无音频轨道`,Gain:`增益`,Frequency:`频率`,"Q Factor":`Q 值`,"Reset EQ":`重置均衡器`,Equalizer:`均衡器`,Preset:`预设`,"EQ curve editor":`均衡曲线编辑器`,"Mixed EQ values":`不同片段的均衡器参数不一致`,"No audio clips on":`当前没有音频片段`,"EQ handle":`均衡器控制点`,"{{0}} EQ handle":`{{0}}均衡器控制点`,"Band 1":`频段 1`,"Band 2":`频段 2`,"Band 3":`频段 3`,"Band 4":`频段 4`,"Band 5":`频段 5`,"Band 6":`频段 6`,"High Pass":`高通`,"Low Shelf":`低架`,"High Shelf":`高架`,Peak:`峰值`,Notch:`陷波`,"Low Pass":`低通`,"Mute {{0}}":`将{{0}}静音`,"Solo {{0}}":`独听{{0}}`,"No palette indexed":`尚未生成色板`,"Open color picker":`打开颜色选择器`,"Pick a color from anywhere in the app":`从界面吸取颜色`,"Search by this color":`按此颜色搜索`,"Picked swatch":`已取色`,Local:`本地`,Separate:`分离`,"Expression syntax guide":`表达式语法指南`,"Close expression syntax guide":`关闭表达式语法指南`,"Open expression syntax guide":`打开表达式语法指南`,"Pre-expression":`应用表达式前`,"Post-expression":`应用表达式后`,"Click, then choose a highlighted property; or drag directly":`点击后选择高亮的属性，也可以直接拖动`,"Click a highlighted row · Esc to cancel":`点击高亮的属性行，按 Esc 取消`,"Ctrl/Cmd+Enter to apply":`按 Ctrl 或 Cmd 加回车应用`,"Presets…":`预设…`,"Expression presets":`表达式预设`,TRANSITION:`转场`,Transition:`转场`,"Remove Transition":`移除转场`,Join:`合并`,REV:`倒放`,PREP:`准备中`,ERR:`错误`,IN:`入点`,OUT:`出点`,"Linked audio/video pair":`音视频已联动`,"Linked clips out of sync by {{0}}":`联动片段不同步，偏移 {{0}}`,"Linked audio/video pair out of sync by {{0}}":`联动的音视频不同步，偏移 {{0}}`,"No effects":`无效果`,"{{0}} effect{{1}}":`{{0}} 个效果`,"Resize {{0}} height":`调整{{0}}轨道高度`,"{{0}} track section scrollbar":`{{0}}轨道滚动条`,"Drop media":`拖放素材`,"{{0}} clips":`{{0}} 个片段`,"{{0}} files":`{{0}} 个文件`,"Transcribing...":`正在转录…`,"Property filter":`筛选属性`,"All properties":`全部属性`,"Animated properties":`含动效的属性`,"Retime selected keyframes start":`调整所选关键帧的起点`,"Retime selected keyframes end":`调整所选关键帧的终点`,"Select path points in the preview to focus these channels.":`在预览中选择路径锚点，查看对应的属性。`,"Add at least two keyframes to shape velocity and influence over time.":`至少添加两个关键帧才能调整速度和影响范围。`,"In speed":`入点速度`,"In influence":`入点影响`,"Out speed":`出点速度`,"Out influence":`出点影响`,"{{0}} speed graph":`{{0}}速度曲线`,"px/s":`像素/秒`,"{{0}} - double-click to reset":`{{0}} · 双击重置`,"Rename {{0}}":`重命名{{0}}`,"Remove {{0}}":`移除{{0}}`,"Reset {{0}}":`重置{{0}}`,"Trim {{0}} start":`修剪{{0}}开头`,"Trim {{0}} end":`修剪{{0}}结尾`,"{{0}} Text Animation duration handle":`{{0}}文字动效时长手柄`,"{{0}} duration · {{1}}f":`{{0}}时长 · {{1}} 帧`,"{{0}} · drag to change duration · {{1}}f · {{2}} units":`{{0}} · 拖动调整时长 · {{1}} 帧 · {{2}} 项`,"Unlink {{0}} axes":`取消关联{{0}}轴`,"Link {{0}} axes":`关联{{0}}轴`,"Unconstrain {{0}} axes":`取消锁定{{0}}轴`,"Constrain {{0}} axes":`锁定{{0}}轴`,Enabled:`已启用`,Disabled:`已停用`,"Pick property":`选取属性`,"Choose property…":`选择属性…`,"Pick a reference property for {{0}}":`为{{0}}选取引用属性`,"{{0}} expression editor":`{{0}}表达式编辑器`,"{{0}} expression source":`{{0}}表达式来源`,"{{0}} expression error: {{1}}":`{{0}}表达式出错：{{1}}`,"Edit {{0}} expression (Advanced)":`编辑{{0}}表达式（高级）`,"Add {{0}} expression (Advanced)":`添加{{0}}表达式（高级）`,"Edit {{0}} expression: {{1}}":`编辑{{0}}表达式：{{1}}`,"Edit {{0}} expression":`编辑{{0}}表达式`,"Add {{0}} expression":`添加{{0}}表达式`,"Selected vertices":`选中的顶点`,"All vertices":`所有顶点`,"Remove the Position link or expression before separating dimensions":`请先移除位置链接或表达式，再分离坐标轴`,"Remove the X/Y links or expressions before combining dimensions":`请先移除 X/Y 轴链接或表达式，再合并坐标轴`,"Separate this advanced Position animation in the Motion workspace":`请在动效工作区分离此高级位置动画`,"Position animation is too long to bake safely":`位置动画过长，无法转为逐帧关键帧`,"This conversion would create {{0}} keyframes per lane.":`转换后每条轨道将生成 {{0}} 个关键帧。`,"Separating Position removes spatial or velocity handles":`分离位置会移除空间或速度手柄`,"X and Y use different timing and cannot be combined directly":`X 轴与 Y 轴的时间设置不同，无法直接合并`,"Bake the visible motion to frame-aligned keys before converting?":`要先将可见动效转换为逐帧关键帧吗？`,"Bake & separate":`生成关键帧并分离`,"Bake & combine":`生成关键帧并合并`,Position:`位置`,Value:`数值`,Speed:`速度`,"Graph type":`曲线类型`,"Interpolation controls":`插值控制`,Mixed:`混合值`,"Delete sequence “":`删除序列「`,"”? Any clips that reference it will also be removed. This can be undone.":`」？引用该序列的片段也会被移除。此操作可撤销。`,"keys ·":`个关键帧 ·`,"Project:":`工程：`,"Select fixture...":`选择样例…`,Enable:`启用`,Disable:`停用`,Normal:`正常`,Off:`关闭`,On:`开启`,"Empty text":`空文字`,Subtitles:`字幕`,"Subtitles · {{0}} cue{{1}}":`字幕 · {{0}} 条`,"Video destination":`视频目标轨道`,"Audio destination":`音频目标轨道`,"Choose video source patch destination":`选择视频目标轨道`,"Choose audio source patch destination":`选择音频目标轨道`,point:`个锚点`,points:`个锚点`,fr:`帧`,fps:`帧/秒`,"3D LUT":`三维调色查找表`,Idle:`空闲`,Input:`输入`,Output:`输出`,Monitoring:`监听`,Source:`源素材`,"Text style":`文字样式`,"Blend mode":`混合模式`,"No media found":`没有找到素材`,"Add Text":`添加文字`,Clean:`简约标题`,Poster:`海报`,Outline:`描边`,Cinematic:`电影标题`,Neon:`霓虹灯`,Badge:`徽标`,"Lower Third":`人物条`,Speaker:`演讲者`,Quote:`引语`,Headline:`头条`,Breaking:`快讯`,Event:`活动`,Launch:`上新`,"Main text template":`主标题`,Title:`标题`,Tonight:`今晚`,Featured:`精选`,Name:`姓名`,"Role or subtitle":`职位或副标题`,"Alex Morgan":`林晓`,"Product Designer":`产品设计师`,CINEMA:`电影`,PRESENTS:`出品`,Attribution:`出处`,NEON:`霓虹`,Glow:`辉光`,"TOP STORY":`头条新闻`,Subhead:`副标题`,BREAKING:`突发新闻`,"Major Update":`重要更新`,"Developing now":`持续更新`,LIVE:`直播`,"Summer Fest":`夏日音乐节`,"Friday 8 PM":`周五晚上八点`,"NOW LIVE":`现已上线`,"New Collection":`新品系列`,"Shop the drop":`立即选购`,"NEW DROP":`新品上市`,Tag:`标签`,"Your Text Here":`在此输入文字`,"Bold Yellow":`醒目黄字`,Outlined:`描边字幕`,"Additive Dissolve":`加光叠化`,"Arrow Iris":`箭头光圈`,"Band Wipe":`条带擦除`,"Barn Door":`双门开启`,"Block Size":`方块大小`,Blocks:`方块`,"Blur Dissolve":`模糊叠化`,Blur:`模糊`,Box:`方框`,Burn:`灼光`,"Center Wipe":`中央擦除`,Chroma:`色度`,Chromatic:`色散`,"Clock Wipe":`时钟擦除`,Color:`颜色`,"Cross Dissolve":`交叉叠化`,"Cross Iris":`十字光圈`,Density:`密度`,"Diamond Iris":`菱形光圈`,Dim:`压暗`,"Dip To Color Dissolve":`经纯色叠化`,"Edge Wipe":`边缘擦除`,Exposure:`曝光`,"Eye Iris":`眼形光圈`,Fade:`淡入淡出`,"Film Gate Slip":`胶片跳帧`,Flip:`翻转`,"Gate Width":`片门宽度`,Glitch:`故障`,Grain:`颗粒`,Heart:`心形`,"Hexagon Iris":`六边形光圈`,Intensity:`强度`,Iris:`光圈`,"Lens Warp Zoom":`镜头畸变缩放`,"Light Leak Burn":`漏光灼烧`,"Liquid Distort":`液态扭曲`,"Non-Additive Dissolve":`非加光叠化`,"Oval Iris":`椭圆光圈`,"Pentagon Iris":`五边形光圈`,Pixelate:`像素化`,Push:`推入`,"RGB Split":`RGB 分离`,"Radial Blur":`径向模糊`,"Radial Wipe":`径向擦除`,Roll:`滚动`,Scale:`缩放`,Shake:`抖动`,Shine:`高光`,Size:`大小`,Slide:`滑动`,Slip:`位移`,"Smooth Cut":`平滑切换`,Softness:`柔化`,Sparkles:`星光`,Spin:`旋转`,"Spiral Wipe":`螺旋擦除`,Split:`分割`,Spread:`扩散`,"Square Iris":`方形光圈`,Star:`星形`,Swirl:`旋涡`,"Triangle Iris":`三角光圈`,"Triangle Left":`左向三角`,"Triangle Right":`右向三角`,Turbulence:`湍流`,"Venetian Blind Wipe":`百叶窗擦除`,Vignette:`暗角`,Warmth:`暖色`,Warp:`变形`,"X Wipe":`交叉擦除`,Zoom:`缩放`,"3D flip transition":`三维翻转转场`,"Alternating band wipe reveal":`用交错条带擦入下一片段`,"Amount of sparkle particles":`星光粒子的数量`,"Analog color offset":`模拟信号的色偏`,"Analog frame slip with exposure flicker and gate-edge flash":`模拟胶片画面跳动、曝光闪烁与片门边缘闪光`,"Analog grain amount":`模拟胶片颗粒强度`,"Arrow-shaped iris reveal":`通过箭头形光圈显露下一片段`,"Barrel warp strength":`桶形畸变强度`,"Box-shaped reveal":`通过方框显露下一片段`,"Bright additive blend that flashes through overlapping highlights":`叠加两段画面，高光重合时产生闪光`,"Center glow intensity":`中央辉光强度`,"Center-opening two-panel reveal":`双门从中间向两侧打开`,"Center-opening wipe reveal":`画面从中央向两侧擦入`,"Channel separation distance":`色彩通道分离距离`,"Chromatic lens edge":`镜头边缘色散`,"Chromatic sweep strength":`色散扫过画面的强度`,"Circular iris expanding/contracting":`圆形光圈扩大或收缩`,"Circular wipe like a clock hand":`像时钟指针一样扫过画面`,"Clock hand edge feather":`时钟擦除边缘的羽化程度`,"Color channel offset":`色彩通道偏移量`,"Color separation around distortion":`扭曲边缘的色彩分离`,"Color used at the midpoint of the dissolve":`叠化中点使用的颜色`,"Cross dissolve with a soft midpoint blur":`在交叉叠化的中点加入柔和模糊`,"Cross-shaped iris reveal":`通过十字形光圈显露下一片段`,"Curling warp motion":`画面的卷曲变形`,"Diamond-shaped iris reveal":`通过菱形光圈显露下一片段`,"Digital block size":`数字故障方块的大小`,"Digital glitch with RGB split and block displacement":`用 RGB 分离和方块偏移模拟数字故障`,"Dissolve through a solid color, defaulting to black":`经由纯色切换画面，默认使用黑色`,"Edge darkening":`画面边缘压暗程度`,"Equal-power crossfade between clips":`以等功率曲线交叉淡化两段素材`,"Exposure flicker":`曝光闪烁强度`,"Eye-shaped iris reveal":`通过眼形光圈显露下一片段`,"Film gate edge width":`胶片片门边缘的宽度`,"Film grain amount":`胶片颗粒强度`,"Fluid glass distortion with a turbulent reveal edge":`用扰动的边缘和流动玻璃畸变显露下一片段`,"Fluid noise turbulence":`流体噪声的扰动`,"Four-panel split reveal":`用四块分屏显露下一片段`,"Gate jitter amount":`胶片片门的抖动幅度`,"Heart-shaped reveal":`通过心形图案显露下一片段`,"Hexagon-shaped iris reveal":`通过六边形光圈显露下一片段`,"Horizontal blind wipe reveal":`通过水平百叶窗条纹显露下一片段`,"Horizontal liquid warp strength":`水平方向的液态扭曲强度`,"Hot overexposed burn sweep with organic warm bloom":`用暖色辉光和过曝灼光扫过画面`,"Iris edge feather":`光圈边缘的羽化程度`,"Largest mosaic block size":`马赛克方块的最大尺寸`,"Leak bloom width":`漏光辉光的宽度`,"Left-pointing triangle reveal":`通过朝左的三角形显露下一片段`,"Lens blur amount":`镜头模糊强度`,"Maximum midpoint blur":`转场中点的最大模糊强度`,"Mosaic pixelation dissolve between clips":`通过马赛克像素化叠化两段素材`,"Neutral dissolve that avoids the bright overlap of additive blends":`均匀叠化，避免两段画面叠加过亮`,"Noise pattern scale":`噪声图案的大小`,"Orange heat tint":`暖橙色的色调强度`,"Outgoing clip dim amount during the reveal":`离场片段在转场中的压暗程度`,"Oval-shaped iris reveal":`通过椭圆光圈显露下一片段`,"Overall burn strength":`整体灼光强度`,"Overall distortion strength":`整体扭曲强度`,"Overall glitch displacement":`画面故障的整体位移`,"Overall sparkle brightness":`星光的整体亮度`,"Overexposed hotspot":`过曝区域的强度`,"Pentagon-shaped iris reveal":`通过五边形光圈显露下一片段`,"Punchy zoom with barrel warp, blur, and chromatic edge shimmer":`结合桶形畸变、模糊和边缘色散的快速缩放`,"Push between clips from a direction":`从指定方向推动两段画面`,"RGB channel split with directional sweep":`沿指定方向扫过画面并分离 RGB 通道`,"Radial blur amount":`径向模糊强度`,"Radial wedge wipe reveal":`通过扇形区域扫出下一片段`,"Right-pointing triangle reveal":`通过朝右的三角形显露下一片段`,"Rolling frame drift":`胶片画面的滚动偏移`,"Rotational blur twist":`旋转模糊的扭动幅度`,"Single-edge wipe reveal":`从画面一侧擦出下一片段`,"Slide reveal from one direction":`从指定方向滑出下一片段`,"Smooth opacity blend between clips":`平滑地混合两段素材的透明度`,"Soft sparkle bloom":`星光辉光的柔和程度`,"Sparkle particle size":`星光粒子的大小`,"Specular highlight strength":`镜面高光强度`,"Spiral-style rotating wipe reveal":`旋转螺旋图案以显露下一片段`,"Square-shaped iris reveal":`通过方形光圈显露下一片段`,"Star-shaped reveal":`通过星形图案显露下一片段`,"Subtle liquid-warp blend for jump-cut style edits":`用轻微液态扭曲过渡，柔化跳剪`,"Triangle-shaped iris reveal":`通过三角形光圈显露下一片段`,"Twinkling star bursts reveal the next clip":`用闪烁星光显露下一片段`,"Vertical frame slip":`胶片画面的垂直跳动`,"X-shaped wipe reveal":`通过交叉擦除显露下一片段`,"Zoom and spin blur transition":`缩放与旋转模糊转场`,"Zoom punch amount":`转场快速缩放的幅度`,"Trigger Wave Layer":`触发波纹图层`,CRT:`显像管`,"Retro TV":`复古电视`,Vintage:`怀旧`,Noir:`黑色电影`,Cold:`冷调`,Warm:`暖调`,Dramatic:`高反差`,Faded:`褪色`,"Block Glitch":`方块故障`,"Box Blur":`方框模糊`,Brightness:`亮度`,"Bulge/Pinch":`凸起／收缩`,"Chroma Key":`色度抠像`,"Color Glitch":`色彩故障`,"Color Wheels":`色轮`,Contrast:`对比度`,Curves:`曲线`,Dither:`抖色`,Droste:`递归画面`,"Edge Detect":`边缘检测`,"Film Grain":`胶片颗粒`,"Fluted Glass":`长虹玻璃`,"Gaussian Blur":`高斯模糊`,"Glass Mosaic":`玻璃马赛克`,"Gradient Map":`渐变映射`,Grayscale:`灰度`,Halftone:`半调网点`,"Hue Shift":`色相偏移`,Ink:`墨迹`,Invert:`反相`,Kaleidoscope:`万花筒`,Levels:`色阶`,Mirror:`镜像`,"Motion Blur":`运动模糊`,"Pixel Sort":`像素排序`,"Pixel Sort (Streak)":`像素排序（拖影）`,Posterize:`色阶分离`,"Power Window":`局部遮罩`,"Ripple Glass":`波纹玻璃`,Saturation:`饱和度`,Scanlines:`扫描线`,"Secondary Qualifier":`二级色彩选区`,Sepia:`棕褐色`,Sharpen:`锐化`,Temperature:`色温`,Threshold:`阈值`,"Trigger Wave":`触发波纹`,Twirl:`旋扭`,Vibrance:`自然饱和度`,Wave:`波浪`,"Zoom Blur":`缩放模糊`,Signature:`经典`,Velvet:`柔和`,Crisp:`清脆`,Error:`错误`};function gs(e,t=[]){return(L.language===`zh`&&Object.hasOwn(hs,e)?hs[e]:e).replace(/\{\{(\d+)\}\}/g,(e,n)=>String(t[Number(n)]))}function _s(e){let{title:t,eyebrow:n,subtitle:r}=e.sample;return{...e,label:gs(e.label),sample:{title:t===`Main`&&L.language===`zh`?gs(`Main text template`):gs(t),eyebrow:n?gs(n):void 0,subtitle:r?gs(r):void 0}}}const vs={"clean-title":{id:`clean-title`,label:`Clean`,previewKind:`clean`,layout:`single`,sample:{title:`Main`,subtitle:`Title`},style:{fontFamily:`Inter Tight`,fontWeight:`bold`,fontStyle:`normal`,underline:!1,size:{token:`title`},color:`#ffffff`,backgroundColor:void 0,backgroundRadius:`none`,textAlign:`center`,verticalAlign:`middle`,lineHeight:.95,letterSpacing:`tight`,textPadding:`sm`,textShadow:{token:`md`,color:`#111827`},stroke:void 0}},poster:{id:`poster`,label:`Poster`,previewKind:`poster`,layout:`single`,sample:{title:`Tonight`},style:{fontFamily:`Anton`,fontWeight:`normal`,fontStyle:`normal`,underline:!1,size:{token:`display`,multiplier:.98},color:`#fef3c7`,backgroundColor:void 0,backgroundRadius:`none`,textAlign:`center`,verticalAlign:`middle`,lineHeight:.88,letterSpacing:`tight`,textPadding:`sm`,textShadow:{token:`xl`,color:`#7f1d1d`},stroke:{width:2,color:`#991b1b`}}},"outline-pill":{id:`outline-pill`,label:`Outline`,previewKind:`outline-pill`,layout:`single`,sample:{title:`Featured`},style:{fontFamily:`Inter`,fontWeight:`bold`,fontStyle:`normal`,underline:!1,size:{token:`badge`,multiplier:.96},color:`#e2e8f0`,backgroundColor:`#0f172a`,backgroundRadius:`pill`,textAlign:`center`,verticalAlign:`middle`,lineHeight:1,letterSpacing:`badge`,textPadding:`badge`,textShadow:{token:`sm`,color:`#020617`},stroke:{width:1,color:`#38bdf8`}}},"lower-third":{id:`lower-third`,label:`Lower Third`,previewKind:`lower-third`,layout:`two`,sample:{title:`Name`,subtitle:`Role or subtitle`},style:{fontFamily:`Inter`,fontWeight:`semibold`,fontStyle:`normal`,underline:!1,size:{token:`title`,multiplier:.587},color:`#f9fafb`,backgroundColor:`#111827`,backgroundRadius:`md`,textAlign:`left`,verticalAlign:`middle`,lineHeight:1.05,letterSpacing:`normal`,textPadding:`lg`,textShadow:{token:`sm`,color:`#030712`},stroke:void 0}},"speaker-card":{id:`speaker-card`,label:`Speaker`,previewKind:`speaker`,layout:`two`,sample:{title:`Alex Morgan`,subtitle:`Product Designer`},style:{fontFamily:`Inter Tight`,fontWeight:`bold`,fontStyle:`normal`,underline:!1,size:{token:`title`,multiplier:.61},color:`#f8fafc`,backgroundColor:`#1e293b`,backgroundRadius:`lg`,textAlign:`left`,verticalAlign:`middle`,lineHeight:1,letterSpacing:`tight`,textPadding:`xl`,textShadow:{token:`md`,color:`#020617`},stroke:void 0}},cinematic:{id:`cinematic`,label:`Cinematic`,previewKind:`cinematic`,layout:`single`,sample:{title:`CINEMA`,subtitle:`PRESENTS`},style:{fontFamily:`Bebas Neue`,fontWeight:`normal`,fontStyle:`normal`,underline:!1,size:{token:`display`},color:`#f8e6b8`,backgroundColor:void 0,backgroundRadius:`none`,textAlign:`center`,verticalAlign:`middle`,lineHeight:.92,letterSpacing:`cinematic`,textPadding:`sm`,textShadow:{token:`lg`,color:`#111827`},stroke:{width:1,color:`#2b2112`}}},quote:{id:`quote`,label:`Quote`,previewKind:`quote`,layout:`two`,sample:{title:`Quote`,subtitle:`Attribution`},style:{fontFamily:`Playfair Display`,fontWeight:`semibold`,fontStyle:`italic`,underline:!1,size:{token:`title`,multiplier:.83},color:`#f8fafc`,backgroundColor:`#1f2937`,backgroundRadius:`lg`,textAlign:`center`,verticalAlign:`middle`,lineHeight:1.08,letterSpacing:`normal`,textPadding:`quote`,textShadow:{token:`lg`,color:`#020617`},stroke:void 0}},neon:{id:`neon`,label:`Neon`,previewKind:`neon`,layout:`single`,sample:{title:`NEON`,subtitle:`Glow`},style:{fontFamily:`Orbitron`,fontWeight:`semibold`,fontStyle:`normal`,underline:!1,size:{token:`title`,multiplier:.935},color:`#67e8f9`,backgroundColor:`#082f49`,backgroundRadius:`sm`,textAlign:`center`,verticalAlign:`middle`,lineHeight:1,letterSpacing:`wide`,textPadding:`md`,textShadow:{token:`glow`,color:`#22d3ee`},stroke:{width:1,color:`#22d3ee`}}},"headline-stack":{id:`headline-stack`,label:`Headline`,previewKind:`stacked`,layout:`three`,sample:{eyebrow:`TOP STORY`,title:`Headline`,subtitle:`Subhead`},style:{fontFamily:`Inter Tight`,fontWeight:`bold`,fontStyle:`normal`,underline:!1,size:{token:`title`,multiplier:.913},color:`#f8fafc`,backgroundColor:void 0,backgroundRadius:`none`,textAlign:`center`,verticalAlign:`middle`,lineHeight:.96,letterSpacing:`tight`,textPadding:`sm`,textShadow:{token:`lg`,color:`#020617`},stroke:void 0}},"breaking-update":{id:`breaking-update`,label:`Breaking`,previewKind:`breaking`,layout:`three`,sample:{eyebrow:`BREAKING`,title:`Major Update`,subtitle:`Developing now`},style:{fontFamily:`Inter Tight`,fontWeight:`bold`,fontStyle:`normal`,underline:!1,size:{token:`title`,multiplier:.92},color:`#f8fafc`,backgroundColor:`#111827`,backgroundRadius:`md`,textAlign:`left`,verticalAlign:`middle`,lineHeight:.94,letterSpacing:`tight`,textPadding:`lg`,textShadow:{token:`lg`,color:`#020617`},stroke:void 0}},"event-card":{id:`event-card`,label:`Event`,previewKind:`event`,layout:`three`,sample:{eyebrow:`LIVE`,title:`Summer Fest`,subtitle:`Friday 8 PM`},style:{fontFamily:`Inter Tight`,fontWeight:`bold`,fontStyle:`normal`,underline:!1,size:{token:`title`,multiplier:.848},color:`#f8fafc`,backgroundColor:`#0f172a`,backgroundRadius:`lg`,textAlign:`center`,verticalAlign:`middle`,lineHeight:.98,letterSpacing:-.5,textPadding:`xl`,textShadow:{token:`xl`,color:`#020617`},stroke:void 0}},"launch-stack":{id:`launch-stack`,label:`Launch`,previewKind:`launch`,layout:`three`,sample:{eyebrow:`NOW LIVE`,title:`New Collection`,subtitle:`Shop the drop`},style:{fontFamily:`Space Grotesk`,fontWeight:`bold`,fontStyle:`normal`,underline:!1,size:{token:`title`,multiplier:.88},color:`#f8fafc`,backgroundColor:`#0f172a`,backgroundRadius:`lg`,textAlign:`center`,verticalAlign:`middle`,lineHeight:.96,letterSpacing:`tight`,textPadding:`xl`,textShadow:{token:`glow`,color:`#60a5fa`},stroke:{width:1,color:`#1d4ed8`}}},badge:{id:`badge`,label:`Badge`,previewKind:`badge`,layout:`single`,sample:{title:`NEW DROP`,subtitle:`Tag`},style:{fontFamily:`Inter`,fontWeight:`bold`,fontStyle:`normal`,underline:!1,size:{token:`badge`},color:`#f8fafc`,backgroundColor:`#111827`,backgroundRadius:`pill`,textAlign:`center`,verticalAlign:`middle`,lineHeight:1,letterSpacing:`badge`,textPadding:`badge`,textShadow:{token:`sm`,color:`#020617`},stroke:{width:1,color:`#334155`}}}};Object.values(vs).map(({id:e,label:t,previewKind:n,layout:r,sample:i})=>({id:e,label:t,previewKind:n,layout:r,sample:i}));function ys(e,t,n){return Math.min(n,Math.max(t,e))}function bs(e,t,n,r){return ys(Math.round(e.height*t),n,r)}function B(e,t,n,r){let i=Math.min(e.width,e.height);return ys(Math.round(i*t),n,r)}function V(e){return e.map(e=>e.text).join(`
`)}function xs(e){let t=vs[e];if(!t)throw Error(`Unknown text style preset: ${e}`);return t}function Ss(e,t){let n=e.sizes[t.token];return Math.round(n*(t.multiplier??1))}function Cs(e,t){return typeof t==`number`?t:e.tracking[t]}function ws(e){return{sizes:{badge:bs(e,.048,32,68),title:bs(e,.085,56,132),display:bs(e,.11,72,164)},spacing:{sm:B(e,.0148,16,16),badge:B(e,.0167,18,18),md:B(e,.0185,20,20),lg:B(e,.0222,24,24),xl:B(e,.0259,28,28),quote:B(e,.0278,30,30)},radius:{none:0,sm:B(e,.0167,18,18),md:B(e,.0185,20,20),lg:B(e,.0259,28,28),pill:999},tracking:{tight:-1,normal:0,wide:1,badge:2,cinematic:4},shadows:{sm:{offsetX:0,offsetY:4,blur:14},md:{offsetX:0,offsetY:6,blur:18},lg:{offsetX:0,offsetY:8,blur:24},xl:{offsetX:0,offsetY:10,blur:24},glow:{offsetX:0,offsetY:0,blur:22}}}}function Ts(e,t,n=1){let r=xs(e),i=ws(t),a=r.style.textShadow?i.shadows[r.style.textShadow.token]:void 0;return{fontFamily:r.style.fontFamily,fontWeight:r.style.fontWeight,fontStyle:r.style.fontStyle,underline:r.style.underline,fontSize:Math.round(Ss(i,r.style.size)*n),color:r.style.color,backgroundColor:r.style.backgroundColor,backgroundRadius:r.style.backgroundRadius===`pill`?i.radius[r.style.backgroundRadius]:Math.round(i.radius[r.style.backgroundRadius]*n),textAlign:r.style.textAlign,verticalAlign:r.style.verticalAlign,lineHeight:r.style.lineHeight,letterSpacing:Cs(i,r.style.letterSpacing)*n,textPadding:Math.round(i.spacing[r.style.textPadding]*n),textShadow:a?{offsetX:a.offsetX*n,offsetY:a.offsetY*n,blur:a.blur*n,color:r.style.textShadow?.color??`#000000`}:void 0,stroke:r.style.stroke?{...r.style.stroke,width:r.style.stroke.width*n}:void 0,textStylePresetId:e,textStyleScale:n}}function Es(e,t,n=1){let r=_s(xs(e)),i=Ts(e,t,n),a=i.fontSize??60;switch(e){case`speaker-card`:{let e=[{text:r.sample.title,fontWeight:`bold`},{text:r.sample.subtitle??`Product Designer`,fontSize:Math.max(20,Math.round(a*.44)),fontWeight:`medium`,color:`#cbd5e1`}];return{...i,label:r.label,text:V(e),textSpans:e}}case`lower-third`:{let e=[{text:r.sample.title,fontWeight:`bold`},{text:r.sample.subtitle??`Role or subtitle`,fontSize:Math.max(22,Math.round(a*.54)),fontWeight:`medium`,color:`#cbd5e1`}];return{...i,label:r.label,text:V(e),textSpans:e}}case`quote`:{let e=[{text:r.sample.title,fontStyle:`italic`},{text:r.sample.subtitle??`Attribution`,fontSize:Math.max(18,Math.round(a*.4)),fontStyle:`normal`,fontWeight:`medium`,color:`#cbd5e1`,letterSpacing:1}];return{...i,label:r.label,text:V(e),textSpans:e}}case`breaking-update`:{let e=[{text:r.sample.eyebrow??`BREAKING`,fontSize:Math.max(16,Math.round(a*.28)),fontWeight:`bold`,color:`#fca5a5`,letterSpacing:2},{text:r.sample.title},{text:r.sample.subtitle??`Developing now`,fontSize:Math.max(20,Math.round(a*.38)),fontWeight:`semibold`,color:`#fde68a`}];return{...i,label:r.label,text:V(e),textSpans:e}}case`headline-stack`:{let e=[{text:r.sample.eyebrow??`TOP STORY`,fontSize:Math.max(16,Math.round(a*.3)),fontWeight:`semibold`,color:`#fbbf24`,letterSpacing:2},{text:r.sample.title},{text:r.sample.subtitle??`Subhead`,fontSize:Math.max(20,Math.round(a*.42)),fontWeight:`medium`,color:`#cbd5e1`}];return{...i,label:r.label,text:V(e),textSpans:e}}case`launch-stack`:{let e=[{text:r.sample.eyebrow??`NOW LIVE`,fontSize:Math.max(16,Math.round(a*.26)),fontWeight:`bold`,color:`#67e8f9`,letterSpacing:2},{text:r.sample.title},{text:r.sample.subtitle??`Shop the drop`,fontSize:Math.max(20,Math.round(a*.4)),fontWeight:`medium`,color:`#bfdbfe`}];return{...i,label:r.label,text:V(e),textSpans:e}}case`event-card`:{let e=[{text:r.sample.eyebrow??`LIVE`,fontSize:Math.max(18,Math.round(a*.28)),fontWeight:`bold`,color:`#fca5a5`,letterSpacing:2},{text:r.sample.title},{text:r.sample.subtitle??`Friday 8 PM`,fontSize:Math.max(22,Math.round(a*.38)),fontWeight:`semibold`,color:`#bfdbfe`,letterSpacing:1}];return{...i,label:r.label,text:V(e),textSpans:e}}case`badge`:return{...i,label:r.label,text:r.sample.title,textSpans:[{text:r.sample.title,letterSpacing:2}]};default:return{...i,label:r.label,text:r.sample.title,textSpans:void 0}}}function Ds(e){if(!e)return{};let t={...e};return delete t.text,t}function Os(e,t,n,r=1){let i=Es(t,n,r),a=Array.isArray(e.textSpans)&&e.textSpans.length>0?e.textSpans:void 0,o=Array.isArray(i.textSpans)&&i.textSpans.length>0?i.textSpans:void 0,s=a?a.map((e,t)=>{let n=o?.[Math.min(t,Math.max(0,(o?.length??1)-1))];return{...e,...Ds(n),text:e.text}}):void 0,c=s?s.map(e=>e.text).join(`
`):e.text;return{...i,text:c,textSpans:s,label:gi(c)}}const ks={textStyleScale:e=>e.textStyleScale??1,fontSize:e=>e.fontSize??60,lineHeight:e=>e.lineHeight??1.2,textPadding:e=>e.textPadding??16,backgroundRadius:e=>e.backgroundRadius??0,textShadowOffsetX:e=>e.textShadow?.offsetX??0,textShadowOffsetY:e=>e.textShadow?.offsetY??0,textShadowBlur:e=>e.textShadow?.blur??0,strokeWidth:e=>e.stroke?.width??0};function As(e,t){return ks[t](e)}function js(e,t,n,r){return w(T(t,r),n,As(e,r))}function Ms(e,t){return T(e,t).length>0}function Ns(e,t,n,r,i,a){let o=Ms(t,r);if(!o)return{isAnimated:o,value:i};let s=js(e,t,n,r);return{isAnimated:o,value:a===void 0?s:Math.max(a,s)}}function Ps(e){if(e.offsetX!==0||e.offsetY!==0||e.blur!==0)return e}function Fs(e){if(!(e.width<=0))return e}function Is(e,t,n){return!e.textStylePresetId||!n.isAnimated?e:{...e,...Os(e,e.textStylePresetId,t,n.value??1)}}function Ls(e,t,n){return e.textStylePresetId&&n.isAnimated?n.value:t.textStyleScale}function Rs(e){return e.some(e=>e.isAnimated)}function zs(e,t){return e.value===void 0?t:e.value}function Bs(e,t){return t.textShadow?.color?t.textShadow.color:e.textShadow?.color?e.textShadow.color:`#000000`}function Vs(e,t,n,r,i){if(Rs([n,r,i])||t.textShadow)return Ps({offsetX:zs(n,0),offsetY:zs(r,0),blur:zs(i,0),color:Bs(e,t)})}function Hs(e,t,n){if(n.isAnimated||t.stroke)return Fs({width:n.value??0,color:t.stroke?.color??e.stroke?.color??`#111827`})}function Us(e,t,n,r){let i=(r,i,a)=>Ns(e,t,n,r,i,a),a=i(`textStyleScale`,e.textStyleScale),o=Is(e,r,a),s=i(`fontSize`,o.fontSize,1),c=i(`lineHeight`,o.lineHeight,.1),l=i(`textPadding`,o.textPadding,0),u=i(`backgroundRadius`,o.backgroundRadius,0),d=i(`textShadowOffsetX`,o.textShadow?.offsetX),f=i(`textShadowOffsetY`,o.textShadow?.offsetY),p=i(`textShadowBlur`,o.textShadow?.blur,0),m=i(`strokeWidth`,o.stroke?.width,0);return{...o,fontSize:s.value,lineHeight:c.value,textPadding:l.value,backgroundRadius:u.value,textStyleScale:Ls(e,o,a),textShadow:Vs(e,o,d,f,p),stroke:Hs(e,o,m)}}function H(){throw Error(`Media library service loader is not registered`)}const Ws=`interpolation-tmp`;function Gs(e,t){let n=e.lastIndexOf(`.`);return`${n>0?e.slice(0,n):e} (${Math.round(t*100)/100}fps).mp4`}const Ks=n(`FrameInterpolationService`);async function qs(e){try{return await(await(await(await navigator.storage.getDirectory()).getDirectoryHandle(Ws,{create:!0})).getFileHandle(`${e}.mp4`)).getFile()}catch{return null}}async function Js(e){try{await(await(await navigator.storage.getDirectory()).getDirectoryHandle(Ws,{create:!0})).removeEntry(`${e}.mp4`)}catch{}}const Ys=new class{pendingJobs=[];jobsByMediaId=/* @__PURE__ */ new Map;activeJob=null;cancelledJobIds=/* @__PURE__ */ new Set;statusListener=null;mediaListener=null;lastEmit=/* @__PURE__ */ new Map;workerManager=f({createWorker:()=>new Worker(new URL(
/* @vite-ignore */
`/media-desk/freeCut/assets/frame-interpolation-worker-B4IrAXbS.js`,``+import.meta.url),{type:`module`}),setupWorker:e=>(e.onmessage=e=>{this.handleWorkerMessage(e.data)},e.onerror=e=>Ks.error(`Frame interpolation worker error`,{error:e}),()=>{e.onmessage=null,e.onerror=null})});onStatusChange(e){this.statusListener=e}onMediaCreated(e){this.mediaListener=e}canInterpolate(e){return e.startsWith(`video/`)}isGenerating(e){return this.jobsByMediaId.has(e)}generate(e){if(this.jobsByMediaId.has(e.mediaId))return;let t={...e,jobId:crypto.randomUUID()};this.jobsByMediaId.set(e.mediaId,t),this.pendingJobs.push(t),this.statusListener?.(e.mediaId,`generating`,0,`preparing`),this.drain()}cancel(e){let t=this.jobsByMediaId.get(e);if(!t)return;let n=this.pendingJobs.findIndex(e=>e.jobId===t.jobId);if(n>=0){this.pendingJobs.splice(n,1),this.finish(t,`idle`);return}this.cancelledJobIds.add(t.jobId),this.finish(t,`idle`),this.activeJob?.jobId===t.jobId&&this.post({type:`cancel`,jobId:t.jobId})}cancelAll(){for(let e of[...this.jobsByMediaId.keys()])this.cancel(e)}post(e){this.workerManager.getWorker().postMessage(e)}emitProgress(e,t,n,r){let i=this.lastEmit.get(e.jobId),a=Date.now();i&&a-i.at<150&&Math.abs(t-i.progress)<.01&&t<1||(this.lastEmit.set(e.jobId,{at:a,progress:t}),this.statusListener?.(e.mediaId,`generating`,t,n,r))}finish(e,t){this.jobsByMediaId.delete(e.mediaId),this.lastEmit.delete(e.jobId),this.statusListener?.(e.mediaId,t)}async drain(){if(this.activeJob)return;let e=this.pendingJobs.shift();if(!e)return;this.activeJob=e;let t,n,r;try{if(e.source instanceof Blob)t=e.source;else if(typeof e.source==`function`){let n=await e.source();if(!n)throw Error(`Source bytes unavailable`);t=n}else n=e.source.path,r=e.source.mimeType}catch(t){if(this.activeJob=null,this.cancelledJobIds.delete(e.jobId)){this.drain();return}Ks.error(`Frame interpolation source load failed`,{mediaId:e.mediaId,error:t}),this.finish(e,`error`),this.drain();return}if(this.cancelledJobIds.delete(e.jobId)){this.activeJob=null,await Js(e.jobId),this.drain();return}this.post({type:`interpolate`,jobId:e.jobId,source:t,sourceOpfsPath:n,sourceMimeType:r,sourceFps:e.sourceFps,factor:e.factor})}async handleWorkerMessage(e){let t=this.activeJob;if(t&&t.jobId===e.jobId){if(e.type===`progress`){this.cancelledJobIds.has(t.jobId)||this.emitProgress(t,e.progress,e.stage,e.etaSeconds);return}this.activeJob=null;try{this.cancelledJobIds.has(t.jobId)?await Js(t.jobId):e.type===`complete`?await this.importResult(t,e.result.outputFps):e.type===`error`?(Ks.error(`Frame interpolation failed`,{mediaId:t.mediaId,error:e.error}),this.finish(t,`error`)):this.finish(t,`idle`)}finally{this.cancelledJobIds.delete(t.jobId),this.drain()}}}async importResult(e,t){try{let n=await qs(e.jobId);if(this.cancelledJobIds.has(e.jobId))return;if(!n||n.size===0)throw Error(`Interpolated render produced no file`);let r=new File([n],Gs(e.fileName,t),{type:`video/mp4`}),{mediaLibraryService:i}=await import(`./media-library-service-UTYo5iFk.js`);if(this.cancelledJobIds.has(e.jobId))return;let a=await i.importGeneratedVideo(r,e.projectId,{fps:t,tags:[`interpolated`]});if(this.cancelledJobIds.has(e.jobId)){await i.deleteMediaFromProject(e.projectId,a.id);return}this.mediaListener?.(a,e.projectId),this.finish(e,`ready`),Ks.info(`Interpolated media imported`,{sourceMediaId:e.mediaId,mediaId:a.id,fps:t})}catch(t){if(this.cancelledJobIds.has(e.jobId)){Ks.error(`Failed to roll back cancelled interpolation import`,{mediaId:e.mediaId,error:t});return}Ks.error(`Failed to import interpolated media`,{mediaId:e.mediaId,error:t}),this.finish(e,`error`)}finally{await Js(e.jobId)}}};function Xs(e,t){if(!Number.isInteger(e)||!Number.isInteger(t)||e<=0||t<=0)throw Error(`upscaledSize: invalid source size ${e}x${t}`);return{width:e*2,height:t*2}}function Zs(e,t){if(!Number.isInteger(e)||!Number.isInteger(t)||e<=0||t<=0)return!1;let n=Xs(e,t);return n.width<=4096&&n.height<=4096&&n.width*n.height<=8294400}n(`Anime4kUpscaler`);const Qs=`upscale-tmp`;function $s(e,t,n){let r=e.lastIndexOf(`.`);return`${r>0?e.slice(0,r):e} (${t}x${n}).mp4`}const ec=n(`UpscaleService`);async function tc(e){try{return await(await(await(await navigator.storage.getDirectory()).getDirectoryHandle(Qs,{create:!0})).getFileHandle(`${e}.mp4`)).getFile()}catch{return null}}async function nc(e){try{await(await(await navigator.storage.getDirectory()).getDirectoryHandle(Qs,{create:!0})).removeEntry(`${e}.mp4`)}catch{}}const rc=new class{pendingJobs=[];jobsByMediaId=/* @__PURE__ */ new Map;activeJob=null;cancelledJobIds=/* @__PURE__ */ new Set;statusListener=null;mediaListener=null;lastEmit=/* @__PURE__ */ new Map;workerManager=f({createWorker:()=>new Worker(new URL(
/* @vite-ignore */
`/media-desk/freeCut/assets/upscale-worker-6XzMMhPb.js`,``+import.meta.url),{type:`module`}),setupWorker:e=>(e.onmessage=e=>{this.handleWorkerMessage(e.data)},e.onerror=e=>ec.error(`Upscale worker error`,{error:e}),()=>{e.onmessage=null,e.onerror=null})});onStatusChange(e){this.statusListener=e}onMediaCreated(e){this.mediaListener=e}canUpscaleMedia(e,t,n){return e.startsWith(`video/`)&&Zs(t,n)}isGenerating(e){return this.jobsByMediaId.has(e)}generate(e){if(this.jobsByMediaId.has(e.mediaId))return;let t={...e,jobId:crypto.randomUUID()};this.jobsByMediaId.set(e.mediaId,t),this.pendingJobs.push(t),this.statusListener?.(e.mediaId,`generating`,0,`preparing`),this.drain()}cancel(e){let t=this.jobsByMediaId.get(e);if(!t)return;let n=this.pendingJobs.findIndex(e=>e.jobId===t.jobId);if(n>=0){this.pendingJobs.splice(n,1),this.finish(t,`idle`);return}this.cancelledJobIds.add(t.jobId),this.finish(t,`idle`),this.activeJob?.jobId===t.jobId&&this.post({type:`cancel`,jobId:t.jobId})}cancelAll(){for(let e of[...this.jobsByMediaId.keys()])this.cancel(e)}post(e){this.workerManager.getWorker().postMessage(e)}emitProgress(e,t,n,r){let i=this.lastEmit.get(e.jobId),a=Date.now();i&&a-i.at<150&&Math.abs(t-i.progress)<.01&&t<1||(this.lastEmit.set(e.jobId,{at:a,progress:t}),this.statusListener?.(e.mediaId,`generating`,t,n,r))}finish(e,t){this.jobsByMediaId.delete(e.mediaId),this.lastEmit.delete(e.jobId),this.statusListener?.(e.mediaId,t)}async drain(){if(this.activeJob)return;let e=this.pendingJobs.shift();if(!e)return;this.activeJob=e;let t,n,r;try{if(e.source instanceof Blob)t=e.source;else if(typeof e.source==`function`){let n=await e.source();if(!n)throw Error(`Source bytes unavailable`);t=n}else n=e.source.path,r=e.source.mimeType}catch(t){if(this.activeJob=null,this.cancelledJobIds.delete(e.jobId)){this.drain();return}ec.error(`Upscale source load failed`,{mediaId:e.mediaId,error:t}),this.finish(e,`error`),this.drain();return}if(this.cancelledJobIds.delete(e.jobId)){this.activeJob=null,await nc(e.jobId),this.drain();return}this.post({type:`upscale`,jobId:e.jobId,source:t,sourceOpfsPath:n,sourceMimeType:r,sourceFps:e.sourceFps,variant:e.variant})}async handleWorkerMessage(e){let t=this.activeJob;if(t&&t.jobId===e.jobId){if(e.type===`progress`){this.cancelledJobIds.has(t.jobId)||this.emitProgress(t,e.progress,e.stage,e.etaSeconds);return}this.activeJob=null;try{this.cancelledJobIds.has(t.jobId)?await nc(t.jobId):e.type===`complete`?await this.importResult(t,e.result.width,e.result.height,e.result.fps):e.type===`error`?(ec.error(`Upscale failed`,{mediaId:t.mediaId,error:e.error}),this.finish(t,`error`)):this.finish(t,`idle`)}finally{this.cancelledJobIds.delete(t.jobId),this.drain()}}}async importResult(e,t,n,r){try{let i=await tc(e.jobId);if(this.cancelledJobIds.has(e.jobId))return;if(!i||i.size===0)throw Error(`Upscale render produced no file`);let a=new File([i],$s(e.fileName,t,n),{type:`video/mp4`}),{mediaLibraryService:o}=await import(`./media-library-service-UTYo5iFk.js`);if(this.cancelledJobIds.has(e.jobId))return;let s=await o.importGeneratedVideo(a,e.projectId,{fps:r,tags:[`upscaled`]});if(this.cancelledJobIds.has(e.jobId)){await o.deleteMediaFromProject(e.projectId,s.id);return}this.mediaListener?.(s,e.projectId),this.finish(e,`ready`),ec.info(`Upscaled media imported`,{sourceMediaId:e.mediaId,mediaId:s.id,width:t,height:n})}catch(t){if(this.cancelledJobIds.has(e.jobId)){ec.error(`Failed to roll back cancelled upscale import`,{mediaId:e.mediaId,error:t});return}ec.error(`Failed to import upscaled media`,{mediaId:e.mediaId,error:t}),this.finish(e,`error`)}finally{await nc(e.jobId)}}},ic=[{description:`Media files`,accept:{"video/*":[`.mp4`,`.webm`,`.mov`,`.avi`,`.mkv`],"audio/*":[`.mp3`,`.wav`,`.ogg`,`.m4a`,`.aac`],"image/*":[`.jpg`,`.jpeg`,`.png`,`.gif`,`.webp`,`.svg`],"application/lottie+json":[`.json`,`.lottie`]}}],ac={webm:`WebM`,webp:`WebP`};function oc(){return Object.values(ic[0]?.accept??{}).flat().map(e=>{let t=e.replace(/^\./,``);return ac[t]??t.toUpperCase()})}function sc(){return typeof window<`u`&&`showOpenFilePicker`in window}async function cc(e){return window.showOpenFilePicker({multiple:e?.multiple??!0,types:ic})}function lc(e,t){return`${e}:${t}`}const U=i()(e=>({tasks:/* @__PURE__ */ new Map,queueTask:(t,n)=>e(e=>{let r=lc(t,n),i=new Map(e.tasks);return i.set(r,{id:r,mediaId:t,type:n,status:`queued`,progress:0,updatedAt:Date.now()}),{tasks:i}}),updateTask:(t,n,r)=>e(e=>{let i=lc(t,n),a=e.tasks.get(i);if(!a)return e;let o=new Map(e.tasks);return o.set(i,{...a,...r,progress:Math.max(0,Math.min(1,r.progress??a.progress)),updatedAt:Date.now()}),{tasks:o}}),completeTask:(t,n)=>e(e=>{let r=new Map(e.tasks);return r.delete(lc(t,n)),{tasks:r}}),clearMedia:t=>e(e=>{let n=new Map(e.tasks);for(let[e,r]of n)r.mediaId===t&&n.delete(e);return{tasks:n}}),clearAll:()=>e({tasks:/* @__PURE__ */ new Map})})),W=n(`MediaImport`);function uc(e,t,n,r){let i=Date.now();return{id:n,storageType:r===`link`?`handle`:`workspace`,fileHandle:r===`link`?e:void 0,fileName:t.name,fileSize:t.size,fileLastModified:t.lastModified,mimeType:d(t),duration:0,width:0,height:0,fps:30,codec:`importing...`,bitrate:0,tags:[],createdAt:i,updatedAt:i}}function dc(e,t){U.getState().clearMedia(t),e(e=>({mediaItems:e.mediaItems.filter(e=>e.id!==t),importingIds:e.importingIds.filter(e=>e!==t)}))}function fc(e,t,n){let r=!1;return U.getState().clearMedia(t),e(e=>{let i=e.mediaItems.filter(e=>e.id!==t);return r=i.some(e=>e.id===n.id),{mediaItems:r?i.map(e=>e.id===n.id?n:e):[n,...i],importingIds:e.importingIds.filter(e=>e!==t)}}),r}function pc(e,t){e(e=>({mediaItems:[t,...e.mediaItems.filter(e=>e.id!==t.id)],error:null,errorLink:null}))}function mc(e){l.canGenerateProxy(e.mimeType)&&l.setProxyKey(e.id,u(e))}function hc(e){let t=U.getState();t.queueTask(e,`import`),t.updateTask(e,`import`,{status:`queued`,progress:.05})}function gc(e){U.getState().updateTask(e,`import`,{status:`running`,progress:.2})}function _c(e,t,n,r){let i=[],a=[],o=[],s=0,c=0;return e.forEach((e,l)=>{let u=t[l];if(u){if(e.status===`fulfilled`){let{metadata:t,tempId:c,file:l,handle:u}=e.value,d=fc(n,c,t);t.isDuplicate&&d?(a.push(l.name),r?.includeDuplicatesInResults&&i.push(t)):(mc(t),i.push(t),s+=1,t.hasUnsupportedCodec&&t.audioCodec&&o.push({fileName:l.name,audioCodec:t.audioCodec,handle:u}))}else c++,dc(n,u.tempId),W.error(`Failed to import ${u.file.name}`,e.reason)}}),{results:i,importedCount:s,duplicateNames:a,unsupportedCodecFiles:o,failedCount:c}}function vc(e){return e===1?`file`:`files`}function yc(e){return e.length===0?``:e.length<=3?e.join(`, `):`${e.slice(0,3).join(`, `)} and ${e.length-3} more`}function bc({importedCount:e,duplicateNames:t,unsupportedCodecFiles:n,failedCount:r}){if(!(t.length>0||n.length>0||r>0))return null;let i=[];if(e>0&&i.push(`Imported ${e} ${vc(e)}.`),t.length>0&&(e===0&&n.length===0&&r===0?i.push(t.length===1?`"${t[0]}" already exists in library`:`${t.length} files already exist in library`):t.length===1?i.push(`Skipped 1 duplicate: ${t[0]}.`):i.push(`Skipped ${t.length} duplicates: ${yc(t)}.`)),n.length>0){let e=[...new Set(n.map(e=>e.audioCodec))].join(`, `);i.push(`${n.length} ${vc(n.length)} ${n.length===1?`has`:`have`} unsupported audio codec (${e}). Waveforms may not be available.`)}return r>0&&i.push(r===1?`1 file failed to import. Check the file and try again.`:`${r} files failed to import. Check the files and try again.`),i.length>0?i.join(` `):null}function G(e,t,n,r,i){let a=bc({importedCount:e,duplicateNames:t,unsupportedCodecFiles:n,failedCount:r});if(!a)return;let o=r>0||n.length>0?`warning`:`info`;i().showNotification({type:o,message:a})}function xc(e,n){let r=async(t,n)=>{let r=[];for(let i of t){if(!i)continue;let t=crypto.randomUUID(),a;try{a=await i.getFile()}catch(e){W.error(`Failed to read file from handle "${i.name}":`,e);continue}let o=uc(i,a,t,n);e(e=>({mediaItems:[o,...e.mediaItems],importingIds:[...e.importingIds,t],error:null})),hc(t),r.push({handle:i,tempId:t,file:a})}return r},i=async(e,t,n,r)=>{let i=Array(e.length),a=0,{mediaLibraryService:o}=await n,s=async()=>{for(;a<e.length;){let n=a++,s=e[n];if(s)try{gc(s.tempId);let e=await o.importMediaWithHandle(s.handle,t,{storageMode:r});i[n]={status:`fulfilled`,value:{metadata:e,tempId:s.tempId,file:s.file,handle:s.handle}}}catch(e){i[n]={status:`rejected`,reason:e}}}},c=Math.min(2,e.length);return await Promise.all(Array.from({length:c},s)),i},a=async(a,o)=>{let{currentProjectId:s}=n();if(!s)return e({error:`No project selected`}),[];let c=t(),l=W.startEvent(`import`,c);l.merge({source:`drag-drop`,projectId:s,fileCount:a.length});let u=o?.storageMode??`copy`,d=H(),f=await r(a,u),{results:p,importedCount:m,duplicateNames:h,unsupportedCodecFiles:g,failedCount:_}=_c(await i(f,s,d,u),f,e,o);if(G(m,h,g,_,n),o?.waitForPreparation&&p.length>0){let{mediaLibraryService:e}=await d;await e.waitForMediaPreparation(p.map(e=>e.id))}return l.success({imported:m,duplicates:h.length,failed:_,unsupportedCodecs:g.length}),p};return{importMedia:async a=>{let{currentProjectId:o}=n();if(!o)return e({error:`No project selected`}),[];if($o){let t=await es(oc().map(e=>`.`+e.toLowerCase()).join(`,`));if(t.length===0)return[];let{mediaLibraryService:r}=await H(),i=await Promise.allSettled(t.map(e=>r.importWorkbenchFile(e,o))),a=i.flatMap(e=>e.status===`fulfilled`?[e.value]:[]);return await n().loadMediaItems(),a.length<i.length&&e({error:`部分素材无法导入，请检查文件格式。`}),a}if(!sc()){let t=`brave`in navigator;return e({error:t?`File System Access API is disabled in Brave. Copy the URL below, paste it in your address bar, set the flag to Enabled, and relaunch.`:`File picker not supported in this browser. Use Chrome or Edge.`,errorLink:t?`brave://flags/#file-system-access-api`:null}),[]}let s=t(),c=W.startEvent(`import`,s);c.set(`source`,`picker`),c.set(`projectId`,o);try{let t=await cc({multiple:!0});c.set(`fileCount`,t.length);let s=H(),l=a?.storageMode??`copy`,u=await r(t,l),{results:d,importedCount:f,duplicateNames:p,unsupportedCodecFiles:m,failedCount:h}=_c(await i(u,o,s,l),u,e);return G(f,p,m,h,n),c.success({imported:f,duplicates:p.length,failed:h,unsupportedCodecs:m.length}),d}catch(t){return t instanceof Error&&t.name!==`AbortError`?(e({error:t.message}),c.failure(t)):c.success({outcome:`cancelled`,imported:0,duplicates:0,failed:0,unsupportedCodecs:0}),[]}},importMediaFromUrl:async r=>{let{currentProjectId:i}=n(),a=r.trim();if(!i)return e({error:`No project selected`,errorLink:null}),[];if(a.length===0)return e({error:`Enter a media URL.`,errorLink:null}),[];e({error:null,errorLink:null});let o=t(),s=W.startEvent(`import`,o);s.set(`source`,`url`),s.set(`projectId`,i);try{let e=new URL(a);s.set(`urlHost`,e.hostname)}catch{s.set(`urlHost`,`invalid`)}try{let{mediaLibraryService:t}=await H(),r=await t.importMediaFromUrl(a,i);if(r.isDuplicate)return G(0,[r.fileName],[],0,n),s.success({imported:0,duplicates:1,failed:0,unsupportedCodecs:0}),[];pc(e,r),mc(r);let o=r.hasUnsupportedCodec&&r.audioCodec?[{fileName:r.fileName,audioCodec:r.audioCodec}]:[];return G(1,[],o,0,n),s.success({imported:1,duplicates:0,failed:0,unsupportedCodecs:o.length}),[r]}catch(t){let n=t instanceof Error?t:Error(String(t));return e({error:n.message,errorLink:null}),s.failure(n),[]}},importRemoteLottie:async r=>{let{currentProjectId:i}=n();if(!i)return e({error:`No project selected`,errorLink:null}),null;e({error:null,errorLink:null});let a=t(),o=W.startEvent(`import`,a);o.set(`source`,`lottiefiles`),o.set(`projectId`,i),o.set(`provider`,r.attribution?.provider??`unknown`);try{let{mediaLibraryService:t}=await H(),a=await t.importLottieFromUrl(r.url,i,{fileName:r.fileName,attribution:r.attribution});return a.isDuplicate?(G(0,[a.fileName],[],0,n),o.success({imported:0,duplicates:1,failed:0,unsupportedCodecs:0}),a):(pc(e,a),G(1,[],[],0,n),o.success({imported:1,duplicates:0,failed:0,unsupportedCodecs:0}),a)}catch(t){let n=t instanceof Error?t:Error(String(t));return e({error:n.message,errorLink:null}),o.failure(n),null}},importHandles:async(e,t)=>a(e,t),importHandlesForPlacement:async e=>a(e,{includeDuplicatesInResults:!0,waitForPreparation:!0,storageMode:`copy`})}}const Sc=/* @__PURE__ */ new Set;function Cc(e,t=[]){for(let n of Sc)n(e,t)}function wc(e,t){e(e=>({mediaItems:e.mediaItems.filter(e=>!t.includes(e.id)),selectedMediaIds:e.selectedMediaIds.filter(e=>!t.includes(e))}))}function Tc(e){return e?.aiCaptions?.map(e=>e.thumbRelPath)??[]}function Ec(e,t){let n=new Map(t.map(e=>[e.id,e]));for(let t of e)p.release(t),l.clearProxyKey(t),Cc(t,Tc(n.get(t))),U.getState().clearMedia(t)}function Dc(e,t){let n=async(n,r,i)=>{e({error:null});let a=t().mediaItems,o=t().selectedMediaIds;wc(e,n);try{await r(),Ec(n,a)}catch(t){throw e({mediaItems:a,selectedMediaIds:o,error:t instanceof Error?t.message:i}),t}};return{deleteMedia:async e=>{let{currentProjectId:r}=t();await n([e],async()=>{let{mediaLibraryService:t}=await H();return r?t.deleteMediaFromProject(r,e):t.deleteMedia(e)},`Delete failed`)},deleteMediaBatch:async e=>{let{currentProjectId:r}=t();await n(e,async()=>{let{mediaLibraryService:t}=await H();return r?t.deleteMediaBatchFromProject(r,e):t.deleteMediaBatch(e)},`Batch delete failed`)}}}function K(){return null}const q=n(`MediaRelinkingActions`);function Oc(e,t,n){e(e=>({mediaItems:e.mediaItems.map(e=>e.id===t?n:e)}))}function kc(e,t,n,r){p.invalidate(n),Oc(e,n,r);let i=K();if(i)for(let e of i.getItemsState().items)e.mediaId===n&&i.updateProjectItem(e.id,{src:void 0,reverseConformSrc:void 0,reverseConformPath:void 0,reverseConformKey:void 0,reverseConformPreviewSrc:void 0,reverseConformPreviewPath:void 0,reverseConformPreviewKey:void 0,reverseConformPreviewUsesProxy:void 0,reverseConformPreviewIsSourceLevel:void 0,reverseConformPreviewSourceDuration:void 0,reverseConformPreviewFps:void 0,reverseConformStatus:void 0,reverseConformLocalStart:void 0});t().markMediaHealthy(n)}function Ac(e,t){let n={mediaId:e.id,label:e.fileName,src:void 0,thumbnailUrl:void 0,waveformData:void 0};if(e.width>0&&e.height>0&&(n.sourceWidth=e.width,n.sourceHeight=e.height),e.duration>0){let r=e.fps>0?e.fps:t;n.sourceFps=r,n.sourceDuration=Math.round(e.duration*r)}return n}function jc(e,t){let n=K();if(!n)return q.error(`[getOrphanedRelinkTargetIds] Timeline relinking actions are not registered`),[e];let{items:r,itemById:i}=n.getItemsState(),a=i[e];if(!a)return[e];let o=n.getSynchronizedLinkedItems(r,e),s=a.mediaId;if(!s||s===t){let n=o.filter(e=>e.mediaId===t).map(e=>e.id);return n.length>0?n:[e]}let c=o.filter(e=>e.mediaId===s).map(e=>e.id);return c.length>0?c:[e]}function Mc(e){let t=/* @__PURE__ */ new Set;for(let n of e){let e=K()?.getItemsState().itemById[n];jc(n,e?.mediaId??``).forEach(e=>t.add(e))}return t.size>0?Array.from(t):e}function Nc(e,t){return{markMediaBroken:(t,n)=>{e(e=>{if(e.brokenMediaIds.includes(t))return e;let r=new Map(e.brokenMediaInfo);return r.set(t,n),{brokenMediaIds:[...e.brokenMediaIds,t],brokenMediaInfo:r}})},markMediaHealthy:t=>{e(e=>{let n=new Map(e.brokenMediaInfo);return n.delete(t),{brokenMediaIds:e.brokenMediaIds.filter(e=>e!==t),brokenMediaInfo:n,dismissedMissingMediaIds:(e.dismissedMissingMediaIds??[]).filter(e=>e!==t),orphanedClips:(e.orphanedClips??[]).filter(e=>e.mediaId!==t)}})},dismissMissingMediaWarnings:t=>{e(e=>({dismissedMissingMediaIds:Array.from(/* @__PURE__ */ new Set([...e.dismissedMissingMediaIds??[],...t])),showMissingMediaDialog:!1}))},relinkMedia:async(n,r)=>{try{let{mediaLibraryService:i}=await H(),a=await i.relinkMediaHandle(n,r);return kc(e,t,n,a),t().showNotification({type:`success`,message:`"${a.fileName}" relinked successfully`}),!0}catch(e){return q.error(`[relinkMedia] error:`,e),t().showNotification({type:`error`,message:e instanceof Error?e.message:`Failed to relink file`}),!1}},relinkMediaBatch:async n=>{let r=[],i=[],{mediaLibraryService:a}=await H();for(let{mediaId:o,handle:s}of n)try{kc(e,t,o,await a.relinkMediaHandle(o,s)),r.push(o)}catch(e){q.error(`[relinkMediaBatch] error for ${o}:`,e),i.push(o)}return r.length>0?t().showNotification({type:i.length>0?`warning`:`success`,message:`Relinked ${r.length} file${r.length===1?``:`s`}${i.length>0?`, ${i.length} failed`:``}`}):i.length>0&&t().showNotification({type:`error`,message:`Failed to relink ${i.length} file${i.length===1?``:`s`}`}),{success:r,failed:i}},openMissingMediaDialog:()=>e({showMissingMediaDialog:!0}),closeMissingMediaDialog:()=>e({showMissingMediaDialog:!1}),setOrphanedClips:t=>e({orphanedClips:t}),clearOrphanedClips:()=>e({orphanedClips:[]}),openOrphanedClipsDialog:()=>e({showOrphanedClipsDialog:!0}),closeOrphanedClipsDialog:()=>e({showOrphanedClipsDialog:!1}),relinkOrphanedClip:async(n,r)=>{try{let{mediaLibraryService:i}=await H(),a=await i.getMedia(r);if(!a)return q.error(`[relinkOrphanedClip] Media not found: ${r}`),t().showNotification({type:`error`,message:`Selected media not found`}),!1;let o=jc(n,r);if(o.length===0)return!1;if(o.every(e=>K()?.getItemsState().itemById[e]?.mediaId===r))return e(e=>({orphanedClips:e.orphanedClips.filter(e=>!o.includes(e.itemId))})),!0;let s=K();if(!s)return q.error(`[relinkOrphanedClip] Timeline relinking actions are not registered`),t().showNotification({type:`error`,message:`Timeline actions are unavailable`}),!1;let c=Ac(a,s.getFps()),l=o.filter(e=>s.updateProjectItem(e,c));return l.length===0?(t().showNotification({type:`error`,message:`Clip not found`}),!1):(q.debug(`[relinkOrphanedClip] Relinked clip ${n} to media ${r}`,{relinkedItemIds:l}),e(e=>({orphanedClips:e.orphanedClips.filter(e=>!l.includes(e.itemId))})),t().showNotification({type:`success`,message:l.length>1?`Linked clips relinked to "${a.fileName}"`:`Clip relinked to "${a.fileName}"`}),!0)}catch(e){return q.error(`[relinkOrphanedClip] error:`,e),t().showNotification({type:`error`,message:e instanceof Error?e.message:`Failed to relink clip`}),!1}},removeOrphanedClips:n=>{try{let r=Mc(n),i=K();if(!i){q.error(`[removeOrphanedClips] Timeline relinking actions are not registered`),t().showNotification({type:`error`,message:`Timeline actions are unavailable`});return}i.removeProjectItems(r),e(e=>({orphanedClips:e.orphanedClips.filter(e=>!n.includes(e.itemId))})),t().showNotification({type:`info`,message:`Removed ${n.length} orphaned clip${n.length===1?``:`s`}`})}catch(e){q.error(`[removeOrphanedClips] error:`,e)}}}}function Pc(e,t){return t.kind===`permission`?{mediaId:e.id,fileName:e.fileName,errorType:`permission_denied`}:t.kind===`missing`?{mediaId:e.id,fileName:e.fileName,errorType:`file_missing`}:null}function Fc(e){let t=[],n=[];for(let r of e){if(r.validation.kind===`ok`){t.push(r.media.id);continue}let e=Pc(r.media,r.validation);e&&n.push(e)}return{healthyIds:t,broken:n}}async function Ic(e,t,n){return Fc(await Promise.all(e.map(async e=>{let r=await t(e.id);return n&&(r.kind===`missing`||r.kind===`permission`)&&await n(e.id)?{media:e,validation:{kind:`ok`}}:{media:e,validation:r}})))}function Lc(e){return Math.max(0,Math.min(1,e))}function Rc(e){return e===`downloading`||e===`preparing`}function zc(e){return e.stage===`preparing`&&Lc(e.progress)>=1}function Bc(e){let t=Lc(e.progress);switch(e.stage){case`queued`:return 0;case`downloading`:return t*.6;case`preparing`:return .6+t*.15;case`decoding`:return .75+t*.05;case`transcribing`:return .8+t*.2}}function Vc(e,t){let n={...t,progress:Lc(t.progress)};if(!e||e.stage===`queued`)return n;let r=Rc(n.stage);return r===Rc(e.stage)?n.stage===`downloading`&&n.restarted&&e.stage===`preparing`&&!zc(e)||Bc(n)>=Bc(e)?n:e:r?zc(n)?e:n:zc(e)?n:e}const J=n(`MediaLibraryStore`);let Y=null;function Hc(e,t){if(e===t)return!0;if(e.length!==t.length)return!1;for(let n=0;n<e.length;n+=1)if(e[n]!==t[n])return!1;return!0}function Uc(e){let t={};for(let n of e)t[n.id]=n;return t}function Wc(e,t){let n=/* @__PURE__ */ new Map;for(let r of e)n.set(r.id,t?.has(r.id)?`ready`:`idle`);return n}async function Gc(e){try{return Wc(e,await o(e.map(e=>e.id)))}catch(t){return J.warn(`[MediaLibraryStore] Failed to load transcript availability:`,t),Wc(e)}}function Kc(e){return e.filter(e=>l.canGenerateProxy(e.mimeType))}async function qc(e){let t=Kc(e);if(t.length!==0){for(let e of t)l.setProxyKey(e.id,u(e));await l.loadExistingProxies(t.map(e=>e.id))}}const X=i()(r((e,n)=>({currentProjectId:null,mediaItems:[],mediaById:{},isLoading:!1,importingIds:[],error:null,errorLink:null,notification:null,selectedMediaIds:[],selectedCompositionIds:[],searchQuery:``,filterByType:null,sortBy:`date`,viewMode:`grid`,mediaItemSize:1,brokenMediaIds:[],brokenMediaInfo:/* @__PURE__ */ new Map,dismissedMissingMediaIds:[],showMissingMediaDialog:!1,isScanningMediaHealth:!1,orphanedClips:[],showOrphanedClipsDialog:!1,unsupportedCodecFiles:[],showUnsupportedCodecDialog:!1,unsupportedCodecResolver:null,proxyStatus:/* @__PURE__ */ new Map,proxyProgress:/* @__PURE__ */ new Map,interpolationStatus:/* @__PURE__ */ new Map,interpolationProgress:/* @__PURE__ */ new Map,interpolationStage:/* @__PURE__ */ new Map,interpolationEtaSeconds:/* @__PURE__ */ new Map,upscaleStatus:/* @__PURE__ */ new Map,upscaleProgress:/* @__PURE__ */ new Map,upscaleStage:/* @__PURE__ */ new Map,upscaleEtaSeconds:/* @__PURE__ */ new Map,transcriptStatus:/* @__PURE__ */ new Map,transcriptProgress:/* @__PURE__ */ new Map,taggingMediaIds:/* @__PURE__ */ new Set,analysisProgress:null,setCurrentProject:t=>{n().currentProjectId!==t&&(Ys.cancelAll(),rc.cancelAll());let r=n().mediaItems.map(e=>e.id);for(let e of r)l.clearProxyKey(e);e({currentProjectId:t,mediaItems:[],mediaById:{},selectedMediaIds:[],selectedCompositionIds:[],isLoading:!!t,proxyStatus:/* @__PURE__ */ new Map,proxyProgress:/* @__PURE__ */ new Map,interpolationStatus:/* @__PURE__ */ new Map,interpolationProgress:/* @__PURE__ */ new Map,interpolationStage:/* @__PURE__ */ new Map,interpolationEtaSeconds:/* @__PURE__ */ new Map,upscaleStatus:/* @__PURE__ */ new Map,upscaleProgress:/* @__PURE__ */ new Map,upscaleStage:/* @__PURE__ */ new Map,upscaleEtaSeconds:/* @__PURE__ */ new Map,transcriptStatus:/* @__PURE__ */ new Map,transcriptProgress:/* @__PURE__ */ new Map,taggingMediaIds:/* @__PURE__ */ new Set,analysisProgress:null,dismissedMissingMediaIds:[],isScanningMediaHealth:!1}),U.getState().clearAll()},loadMediaItems:async()=>{let{currentProjectId:r}=n();if(!r){e({isLoading:!1});return}e({isLoading:!0,error:null});let i=t(),a=J.startEvent(`loadMediaItems`,i);a.set(`projectId`,r);try{let{mediaLibraryService:t}=await H(),i=await t.getMediaForProject(r);e({mediaItems:i,mediaById:Uc(i),isLoading:!1}),a.set(`mediaCount`,i.length),t.prefetchThumbnails(i.map(e=>({id:e.id,thumbnailId:e.thumbnailId}))).catch(e=>J.warn(`[MediaLibraryStore] Thumbnail prefetch failed:`,e)),n().scanMediaHealth(),t.mirrorOpfsMediaToWorkspace(i).catch(e=>J.warn(`[MediaLibraryStore] OPFS→workspace mirror sweep failed:`,e));let o=await Gc(i);e({transcriptStatus:o,transcriptProgress:/* @__PURE__ */ new Map}),a.set(`transcriptsReady`,[...o.values()].filter(e=>e===`ready`).length);try{await qc(i)}catch(e){J.warn(`[MediaLibraryStore] Proxy initialization failed:`,e)}a.success({mediaCount:i.length})}catch(t){throw a.failure(t instanceof Error?t:Error(String(t))),e({error:t instanceof Error?t.message:`Failed to load media`,isLoading:!1}),t}},...xc(e,n),...Dc(e,n),...Nc(e,n),scanMediaHealth:async()=>{let{currentProjectId:t,mediaItems:r}=n();if(!t||r.length===0){e({isScanningMediaHealth:!1});return}e({isScanningMediaHealth:!0});try{let e=await Ic(r,s,c);if(n().currentProjectId!==t)return;for(let t of e.healthyIds)n().markMediaHealthy(t);for(let t of e.broken)n().markMediaBroken(t.mediaId,t)}catch(e){J.warn(`[MediaLibraryStore] Workspace health scan failed:`,e)}finally{n().currentProjectId===t&&e({isScanningMediaHealth:!1})}},prependMediaItem:t=>{e(e=>({mediaItems:[t,...e.mediaItems]}))},setSelection:({mediaIds:t,compositionIds:r})=>{let i=n(),a=Hc(i.selectedMediaIds,t),o=Hc(i.selectedCompositionIds,r);a&&o||e({selectedMediaIds:a?i.selectedMediaIds:t,selectedCompositionIds:o?i.selectedCompositionIds:r})},selectMedia:t=>{Hc(n().selectedMediaIds,t)||e({selectedMediaIds:t})},selectCompositions:t=>{Hc(n().selectedCompositionIds,t)||e({selectedCompositionIds:t})},toggleMediaSelection:t=>e(e=>({selectedMediaIds:e.selectedMediaIds.includes(t)?e.selectedMediaIds.filter(e=>e!==t):[...e.selectedMediaIds,t]})),toggleCompositionSelection:t=>e(e=>({selectedCompositionIds:e.selectedCompositionIds.includes(t)?e.selectedCompositionIds.filter(e=>e!==t):[...e.selectedCompositionIds,t]})),clearSelection:()=>{let t=n();(t.selectedMediaIds.length!==0||t.selectedCompositionIds.length!==0)&&e({selectedMediaIds:[],selectedCompositionIds:[]})},setSearchQuery:t=>e({searchQuery:t}),setFilterByType:t=>e({filterByType:t}),setSortBy:t=>e({sortBy:t}),setViewMode:t=>e({viewMode:t}),setMediaItemSize:t=>e({mediaItemSize:Math.max(1,Math.min(5,t))}),clearError:()=>e({error:null,errorLink:null}),showNotification:t=>{e({notification:t}),Y!==null&&clearTimeout(Y),Y=setTimeout(()=>{Y=null,e(e=>e.notification===t?{notification:null}:e)},4e3)},clearNotification:()=>{Y!==null&&(clearTimeout(Y),Y=null),e({notification:null})},confirmUnsupportedCodecs:t=>new Promise(n=>{e({unsupportedCodecFiles:t,showUnsupportedCodecDialog:!0,unsupportedCodecResolver:n})}),resolveUnsupportedCodecDialog:t=>{let{unsupportedCodecResolver:r}=n();r&&r(t),e({unsupportedCodecFiles:[],showUnsupportedCodecDialog:!1,unsupportedCodecResolver:null})},setProxyStatus:(t,n)=>{e(e=>{let r=new Map(e.proxyStatus);return r.set(t,n),{proxyStatus:r}})},clearProxyStatus:t=>{e(e=>{let n=new Map(e.proxyStatus);n.delete(t);let r=new Map(e.proxyProgress);return r.delete(t),{proxyStatus:n,proxyProgress:r}})},setProxyProgress:(t,n)=>{e(e=>{let r=new Map(e.proxyProgress);return r.set(t,n),{proxyProgress:r}})},setInterpolationStatus:(t,n)=>{e(e=>{let r=new Map(e.interpolationStatus);return r.set(t,n),{interpolationStatus:r}})},clearInterpolationStatus:t=>{e(e=>{let n=new Map(e.interpolationStatus);n.delete(t);let r=new Map(e.interpolationProgress);r.delete(t);let i=new Map(e.interpolationStage);i.delete(t);let a=new Map(e.interpolationEtaSeconds);return a.delete(t),{interpolationStatus:n,interpolationProgress:r,interpolationStage:i,interpolationEtaSeconds:a}})},setInterpolationProgress:(t,n,r,i)=>{e(e=>{let a=new Map(e.interpolationProgress);a.set(t,n);let o=new Map(e.interpolationStage);o.set(t,r);let s=new Map(e.interpolationEtaSeconds);return typeof i==`number`&&s.set(t,i),{interpolationProgress:a,interpolationStage:o,interpolationEtaSeconds:s}})},setUpscaleStatus:(t,n)=>{e(e=>{let r=new Map(e.upscaleStatus);return r.set(t,n),{upscaleStatus:r}})},clearUpscaleStatus:t=>{e(e=>{let n=new Map(e.upscaleStatus);n.delete(t);let r=new Map(e.upscaleProgress);r.delete(t);let i=new Map(e.upscaleStage);i.delete(t);let a=new Map(e.upscaleEtaSeconds);return a.delete(t),{upscaleStatus:n,upscaleProgress:r,upscaleStage:i,upscaleEtaSeconds:a}})},setUpscaleProgress:(t,n,r,i)=>{e(e=>{let a=new Map(e.upscaleProgress);a.set(t,n);let o=new Map(e.upscaleStage);o.set(t,r);let s=new Map(e.upscaleEtaSeconds);return typeof i==`number`&&s.set(t,i),{upscaleProgress:a,upscaleStage:o,upscaleEtaSeconds:s}})},setTranscriptStatus:(t,n)=>{e(e=>{let r=new Map(e.transcriptStatus);return r.set(t,n),{transcriptStatus:r}})},setTranscriptProgress:(t,n)=>{e(e=>{let r=new Map(e.transcriptProgress);return r.set(t,Vc(r.get(t),n)),{transcriptProgress:r}})},clearTranscriptProgress:t=>{e(e=>{let n=new Map(e.transcriptProgress);return n.delete(t),{transcriptProgress:n}})},setTaggingMedia:(t,n)=>{e(e=>{let r=new Set(e.taggingMediaIds);return n?r.add(t):r.delete(t),{taggingMediaIds:r}})},updateMediaCaptions:(t,n)=>{e(e=>({mediaItems:e.mediaItems.map(e=>e.id===t?{...e,aiCaptions:n,updatedAt:Date.now()}:e)}))},beginAnalysisRun:t=>{t<=0||e(e=>{let n=e.analysisProgress;return n?{analysisProgress:{total:n.total+t,completed:n.completed,cancelRequested:n.cancelRequested}}:{analysisProgress:{total:t,completed:0,cancelRequested:!1}}})},incrementAnalysisCompleted:(t=1)=>{e(e=>e.analysisProgress?{analysisProgress:{...e.analysisProgress,completed:Math.min(e.analysisProgress.total,e.analysisProgress.completed+t)}}:e)},requestAnalysisCancel:()=>{e(e=>e.analysisProgress?{analysisProgress:{...e.analysisProgress,cancelRequested:!0}}:e)},endAnalysisRun:()=>{e({analysisProgress:null})}}),{name:`MediaLibraryStore`,enabled:!1}));{let e=X.getState().mediaItems;X.subscribe(t=>{t.mediaItems!==e&&(e=t.mediaItems,X.setState({mediaById:Uc(t.mediaItems)}))}),l.onStatusChange((e,t,n)=>{let r=X.getState();if(t===`idle`){r.clearProxyStatus(e);return}r.setProxyStatus(e,t),n!==void 0&&r.setProxyProgress(e,n)}),Ys.onStatusChange((e,t,n,r,i)=>{let a=X.getState();if(t===`idle`||t===`ready`){a.clearInterpolationStatus(e);return}a.setInterpolationStatus(e,t),n!==void 0&&r&&a.setInterpolationProgress(e,n,r,i)}),Ys.onMediaCreated((e,t)=>{let n=X.getState();n.currentProjectId===t&&n.prependMediaItem(e)}),rc.onStatusChange((e,t,n,r,i)=>{let a=X.getState();if(t===`idle`||t===`ready`){a.clearUpscaleStatus(e);return}a.setUpscaleStatus(e,t),n!==void 0&&r&&a.setUpscaleProgress(e,n,r,i)}),rc.onMediaCreated((e,t)=>{let n=X.getState();n.currentProjectId===t&&n.prependMediaItem(e)}),l.setMediaResolver(e=>X.getState().mediaById[e]),l.setFilmstripPrewarm(async(e,t,n,r)=>{let{importFilmstripCache:i}=await import(`./timeline-services-CqwHNn_S.js`).then(e=>e.t),{filmstripCache:a}=await i();await a.prewarmPriorityWindow(e,t,n,r)})}function Jc(e,t,n){let r=e.transform,i=n?.width??t.width,a=n?.height??t.height,o=t.width/i,s=t.height/a,c=Math.min(o,s),l=i*c,u=a*c,d=r?.width??l,f=r?.height??u,p=r?.anchorX??d/2,m=r?.anchorY??f/2;return{x:r?.x??0,y:r?.y??0,width:d,height:f,anchorX:p,anchorY:m,rotation:r?.rotation??0,opacity:r?.opacity??1,cornerRadius:r?.cornerRadius??0}}function Yc(e){if(e.type===`video`){let t=e;if(t.sourceWidth&&t.sourceHeight)return{width:t.sourceWidth,height:t.sourceHeight};if(t.mediaId){let e=X.getState().mediaById[t.mediaId];if(e?.width&&e?.height)return{width:e.width,height:e.height}}}if(e.type===`image`||e.type===`lottie`){let t=e;if(t.sourceWidth&&t.sourceHeight)return{width:t.sourceWidth,height:t.sourceHeight};if(t.mediaId){let e=X.getState().mediaById[t.mediaId];if(e?.width&&e?.height)return{width:e.width,height:e.height}}}if(e.type===`composition`){let t=e;return t.compositionWidth&&t.compositionHeight?{width:t.compositionWidth,height:t.compositionHeight}:void 0}}const Xc=[{value:`Roboto`,label:`Roboto`,family:`Roboto`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Open Sans`,label:`Open Sans`,family:`Open Sans`,weights:[300,400,500,600,700,800]},{value:`Google Sans`,label:`Google Sans`,family:`Google Sans`,weights:[400,500,600,700]},{value:`Noto Sans JP`,label:`Noto Sans JP`,family:`Noto Sans JP`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Inter`,label:`Inter`,family:`Inter`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Montserrat`,label:`Montserrat`,family:`Montserrat`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Poppins`,label:`Poppins`,family:`Poppins`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Lato`,label:`Lato`,family:`Lato`,weights:[100,300,400,700,900]},{value:`Roboto Condensed`,label:`Roboto Condensed`,family:`Roboto Condensed`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Roboto Mono`,label:`Roboto Mono`,family:`Roboto Mono`,weights:[100,200,300,400,500,600,700]},{value:`Arimo`,label:`Arimo`,family:`Arimo`,weights:[400,500,600,700]},{value:`Oswald`,label:`Oswald`,family:`Oswald`,weights:[200,300,400,500,600,700]},{value:`Noto Sans`,label:`Noto Sans`,family:`Noto Sans`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Raleway`,label:`Raleway`,family:`Raleway`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Nunito`,label:`Nunito`,family:`Nunito`,weights:[200,300,400,500,600,700,800,900,1e3]},{value:`Nunito Sans`,label:`Nunito Sans`,family:`Nunito Sans`,weights:[200,300,400,500,600,700,800,900,1e3]},{value:`Playfair Display`,label:`Playfair Display`,family:`Playfair Display`,weights:[400,500,600,700,800,900]},{value:`Rubik`,label:`Rubik`,family:`Rubik`,weights:[300,400,500,600,700,800,900]},{value:`Ubuntu`,label:`Ubuntu`,family:`Ubuntu`,weights:[300,400,500,700]},{value:`Roboto Slab`,label:`Roboto Slab`,family:`Roboto Slab`,weights:[100,200,300,400,500,600,700,800,900]},{value:`DM Sans`,label:`DM Sans`,family:`DM Sans`,weights:[100,200,300,400,500,600,700,800,900,1e3]},{value:`Merriweather`,label:`Merriweather`,family:`Merriweather`,weights:[300,400,700,900]},{value:`Noto Sans KR`,label:`Noto Sans KR`,family:`Noto Sans KR`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Work Sans`,label:`Work Sans`,family:`Work Sans`,weights:[100,200,300,400,500,600,700,800,900]},{value:`PT Sans`,label:`PT Sans`,family:`PT Sans`,weights:[400,700]},{value:`Kanit`,label:`Kanit`,family:`Kanit`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Lora`,label:`Lora`,family:`Lora`,weights:[400,500,600,700]},{value:`Mulish`,label:`Mulish`,family:`Mulish`,weights:[200,300,400,500,600,700,800,900,1e3]},{value:`Fjalla One`,label:`Fjalla One`,family:`Fjalla One`,weights:[400]},{value:`Manrope`,label:`Manrope`,family:`Manrope`,weights:[200,300,400,500,600,700,800]},{value:`Archivo`,label:`Archivo`,family:`Archivo`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Quicksand`,label:`Quicksand`,family:`Quicksand`,weights:[300,400,500,600,700]},{value:`Outfit`,label:`Outfit`,family:`Outfit`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Figtree`,label:`Figtree`,family:`Figtree`,weights:[300,400,500,600,700,800,900]},{value:`Fira Sans`,label:`Fira Sans`,family:`Fira Sans`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Inconsolata`,label:`Inconsolata`,family:`Inconsolata`,weights:[200,300,400,500,600,700,800,900]},{value:`Barlow`,label:`Barlow`,family:`Barlow`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Bebas Neue`,label:`Bebas Neue`,family:`Bebas Neue`,weights:[400]},{value:`Noto Sans TC`,label:`Noto Sans TC`,family:`Noto Sans TC`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Archivo Black`,label:`Archivo Black`,family:`Archivo Black`,weights:[400]},{value:`Source Sans 3`,label:`Source Sans 3`,family:`Source Sans 3`,weights:[200,300,400,500,600,700,800,900]},{value:`Hind Siliguri`,label:`Hind Siliguri`,family:`Hind Siliguri`,weights:[300,400,500,600,700]},{value:`IBM Plex Sans`,label:`IBM Plex Sans`,family:`IBM Plex Sans`,weights:[100,200,300,400,500,600,700]},{value:`Prompt`,label:`Prompt`,family:`Prompt`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Bungee`,label:`Bungee`,family:`Bungee`,weights:[400]},{value:`Titillium Web`,label:`Titillium Web`,family:`Titillium Web`,weights:[200,300,400,600,700,900]},{value:`Karla`,label:`Karla`,family:`Karla`,weights:[200,300,400,500,600,700,800]},{value:`Heebo`,label:`Heebo`,family:`Heebo`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Saira`,label:`Saira`,family:`Saira`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Noto Serif`,label:`Noto Serif`,family:`Noto Serif`,weights:[100,200,300,400,500,600,700,800,900]},{value:`PT Serif`,label:`PT Serif`,family:`PT Serif`,weights:[400,700]},{value:`Jost`,label:`Jost`,family:`Jost`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Plus Jakarta Sans`,label:`Plus Jakarta Sans`,family:`Plus Jakarta Sans`,weights:[200,300,400,500,600,700,800]},{value:`Bricolage Grotesque`,label:`Bricolage Grotesque`,family:`Bricolage Grotesque`,weights:[200,300,400,500,600,700,800]},{value:`Noto Color Emoji`,label:`Noto Color Emoji`,family:`Noto Color Emoji`,weights:[400]},{value:`Share Tech`,label:`Share Tech`,family:`Share Tech`,weights:[400]},{value:`Smooch Sans`,label:`Smooch Sans`,family:`Smooch Sans`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Source Code Pro`,label:`Source Code Pro`,family:`Source Code Pro`,weights:[200,300,400,500,600,700,800,900]},{value:`Libre Baskerville`,label:`Libre Baskerville`,family:`Libre Baskerville`,weights:[400,700]},{value:`Dancing Script`,label:`Dancing Script`,family:`Dancing Script`,weights:[400,500,600,700]},{value:`Lobster Two`,label:`Lobster Two`,family:`Lobster Two`,weights:[400,700]},{value:`EB Garamond`,label:`EB Garamond`,family:`EB Garamond`,weights:[400,500,600,700,800]},{value:`Josefin Sans`,label:`Josefin Sans`,family:`Josefin Sans`,weights:[100,200,300,400,500,600,700]},{value:`Cairo`,label:`Cairo`,family:`Cairo`,weights:[200,300,400,500,600,700,800,900,1e3]},{value:`Libre Franklin`,label:`Libre Franklin`,family:`Libre Franklin`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Gravitas One`,label:`Gravitas One`,family:`Gravitas One`,weights:[400]},{value:`Noto Serif JP`,label:`Noto Serif JP`,family:`Noto Serif JP`,weights:[200,300,400,500,600,700,800,900]},{value:`Public Sans`,label:`Public Sans`,family:`Public Sans`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Anton`,label:`Anton`,family:`Anton`,weights:[400]},{value:`Mukta`,label:`Mukta`,family:`Mukta`,weights:[200,300,400,500,600,700,800]},{value:`Schibsted Grotesk`,label:`Schibsted Grotesk`,family:`Schibsted Grotesk`,weights:[400,500,600,700,800,900]},{value:`Dosis`,label:`Dosis`,family:`Dosis`,weights:[200,300,400,500,600,700,800]},{value:`Barlow Condensed`,label:`Barlow Condensed`,family:`Barlow Condensed`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Bitter`,label:`Bitter`,family:`Bitter`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Roboto Flex`,label:`Roboto Flex`,family:`Roboto Flex`,weights:[100,200,300,400,500,600,700,800,900,1e3]},{value:`Cabin`,label:`Cabin`,family:`Cabin`,weights:[400,500,600,700]},{value:`Noto Sans SC`,label:`Noto Sans SC`,family:`Noto Sans SC`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Ramabhadra`,label:`Ramabhadra`,family:`Ramabhadra`,weights:[400]},{value:`Noto Sans Telugu`,label:`Noto Sans Telugu`,family:`Noto Sans Telugu`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Nanum Gothic`,label:`Nanum Gothic`,family:`Nanum Gothic`,weights:[400,700,800]},{value:`Space Grotesk`,label:`Space Grotesk`,family:`Space Grotesk`,weights:[300,400,500,600,700]},{value:`Changa One`,label:`Changa One`,family:`Changa One`,weights:[400]},{value:`Anek Telugu`,label:`Anek Telugu`,family:`Anek Telugu`,weights:[100,200,300,400,500,600,700,800]},{value:`Assistant`,label:`Assistant`,family:`Assistant`,weights:[200,300,400,500,600,700,800]},{value:`Oxygen`,label:`Oxygen`,family:`Oxygen`,weights:[300,400,700]},{value:`Pacifico`,label:`Pacifico`,family:`Pacifico`,weights:[400]},{value:`Alfa Slab One`,label:`Alfa Slab One`,family:`Alfa Slab One`,weights:[400]},{value:`Lexend`,label:`Lexend`,family:`Lexend`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Hind`,label:`Hind`,family:`Hind`,weights:[300,400,500,600,700]},{value:`M PLUS Rounded 1c`,label:`M PLUS Rounded 1c`,family:`M PLUS Rounded 1c`,weights:[100,300,400,500,700,800,900]},{value:`Red Hat Display`,label:`Red Hat Display`,family:`Red Hat Display`,weights:[300,400,500,600,700,800,900]},{value:`Exo 2`,label:`Exo 2`,family:`Exo 2`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Slabo 27px`,label:`Slabo 27px`,family:`Slabo 27px`,weights:[400]},{value:`Lobster`,label:`Lobster`,family:`Lobster`,weights:[400]},{value:`Cormorant Garamond`,label:`Cormorant Garamond`,family:`Cormorant Garamond`,weights:[300,400,500,600,700]},{value:`Sora`,label:`Sora`,family:`Sora`,weights:[100,200,300,400,500,600,700,800]},{value:`Crimson Text`,label:`Crimson Text`,family:`Crimson Text`,weights:[400,600,700]},{value:`Inter Tight`,label:`Inter Tight`,family:`Inter Tight`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Overpass`,label:`Overpass`,family:`Overpass`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Caveat`,label:`Caveat`,family:`Caveat`,weights:[400,500,600,700]},{value:`Urbanist`,label:`Urbanist`,family:`Urbanist`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Comfortaa`,label:`Comfortaa`,family:`Comfortaa`,weights:[300,400,500,600,700]},{value:`Tajawal`,label:`Tajawal`,family:`Tajawal`,weights:[200,300,400,500,700,800,900]},{value:`Arvo`,label:`Arvo`,family:`Arvo`,weights:[400,700]},{value:`PT Sans Narrow`,label:`PT Sans Narrow`,family:`PT Sans Narrow`,weights:[400,700]},{value:`Rajdhani`,label:`Rajdhani`,family:`Rajdhani`,weights:[300,400,500,600,700]},{value:`DM Serif Display`,label:`DM Serif Display`,family:`DM Serif Display`,weights:[400]},{value:`Abel`,label:`Abel`,family:`Abel`,weights:[400]},{value:`Teko`,label:`Teko`,family:`Teko`,weights:[300,400,500,600,700]},{value:`Source Serif 4`,label:`Source Serif 4`,family:`Source Serif 4`,weights:[200,300,400,500,600,700,800,900]},{value:`Noto Sans Arabic`,label:`Noto Sans Arabic`,family:`Noto Sans Arabic`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Almarai`,label:`Almarai`,family:`Almarai`,weights:[300,400,700,800]},{value:`Merriweather Sans`,label:`Merriweather Sans`,family:`Merriweather Sans`,weights:[300,400,500,600,700,800]},{value:`Lexend Deca`,label:`Lexend Deca`,family:`Lexend Deca`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Satisfy`,label:`Satisfy`,family:`Satisfy`,weights:[400]},{value:`Orbitron`,label:`Orbitron`,family:`Orbitron`,weights:[400,500,600,700,800,900]},{value:`Barlow Semi Condensed`,label:`Barlow Semi Condensed`,family:`Barlow Semi Condensed`,weights:[100,200,300,400,500,600,700,800,900]},{value:`Domine`,label:`Domine`,family:`Domine`,weights:[400,500,600,700]},{value:`Shadows Into Light`,label:`Shadows Into Light`,family:`Shadows Into Light`,weights:[400]},{value:`M PLUS 1p`,label:`M PLUS 1p`,family:`M PLUS 1p`,weights:[100,300,400,500,700,800,900]}];n(`FontLoader`);const Zc={normal:400,medium:500,semibold:600,bold:700},Qc=/* @__PURE__ */ new Map;function $c(e){let t=[...new Set(e)].filter(e=>Number.isFinite(e)&&e>0).sort((e,t)=>e-t);return t.length>0?t:[400]}function el(e,t){return{family:e,weights:$c(t),display:`swap`}}function tl(e,t=e,n=[400]){if(typeof t==`string`){Qc.set(e,el(t,n));return}Qc.set(e,el(e,t))}function nl(e){for(let t of e)tl(t.value,t.family,t.weights)}nl(Xc);const Z={fontSize:60,fontFamily:`Inter`,fontWeight:`normal`,fontStyle:`normal`,lineHeight:1.2,letterSpacing:0,textAlign:`center`,verticalAlign:`middle`,textPadding:16,color:`#ffffff`,underline:!1};function rl(e,t,n,r){return`${e} ${t} ${n}px "${r}", sans-serif`}function il(e){return{lineHeight:e.lineHeight??Z.lineHeight,letterSpacing:e.letterSpacing??Z.letterSpacing,textAlign:e.textAlign??Z.textAlign,verticalAlign:e.verticalAlign??Z.verticalAlign,textPadding:Math.max(0,e.textPadding??Z.textPadding),color:e.color??Z.color,backgroundColor:e.backgroundColor,backgroundRadius:Math.max(0,e.backgroundRadius??0),textShadow:e.textShadow,stroke:e.stroke}}function al(e){let t=e.fontSize??Z.fontSize,n=e.fontFamily??Z.fontFamily,r=e.fontStyle??Z.fontStyle,i=e.fontWeight??Z.fontWeight,a=e.letterSpacing??Z.letterSpacing,o=e.color??Z.color,s=e.underline??Z.underline;return hi(e).map(e=>{let c=e.fontSize??t,l=e.fontFamily??n,u=e.fontStyle??r,d=e.fontWeight??i,f=Zc[d]??400;return{text:e.text??``,fontSize:c,fontFamily:l,fontStyle:u,fontWeightName:d,fontWeight:f,letterSpacing:e.letterSpacing??a,color:e.color??o,underline:e.underline??s,cssFont:rl(u,f,c,l)}})}function ol(e,t,n,r,i){let a=[],o=``;for(let s of e){let e=o+s;i.measure(e,t,n)>r&&o?(a.push(o),o=s):o=e}return o&&a.push(o),a}function sl(e,t,n,r,i){let a=[];for(let o of e.split(`
`)){if(o===``){a.push(``);continue}let e=``;for(let s of o.split(` `)){let o=e?`${e} ${s}`:s;if(i.measure(o,t,n)>r&&e){if(a.push(e),e=s,i.measure(s,t,n)>r){let o=ol(s,t,n,r,i);for(let e=0;e<o.length-1;e++)a.push(o[e]??``);e=o[o.length-1]??``}}else e=o}e&&a.push(e)}return a.length>0?a:[``]}function cl(e){let t=[[]],n=null,r=``,i=[],a=()=>{let e={text:``,charStyles:[],leading:r,leadingStyles:i};return r=``,i=[],e},o=()=>{n&&t[t.length-1].push(n),n=null},s=()=>{r.length>0&&t[t.length-1].push(a())};for(let c=0;c<e.length;c++)for(let l of e[c].text)l===`
`?(o(),s(),t.push([])):l===` `?(o(),r+=l,i.push(c)):(n||=a(),n.text+=l,n.charStyles.push(c));return o(),s(),t}function ll(e,t,n,r){let i=[],a=0;for(let o=1;o<=e.length;o++){if(o!==e.length&&t[o]===t[a])continue;let s=n[t[a]??0]??n[0],c=a===0?0:r(e.slice(0,a));i.push({text:e.slice(a,o),color:s.color,underline:s.underline,offsetX:c,width:r(e.slice(0,o))-c}),a=o}return i}function ul(e,t,n,r){let i=e[0],a=r.fontMetrics(i.cssFont),o=i.fontSize*t,s=(o-(a.ascent+a.descent))/2+a.ascent,c=cl(e),l=e=>r.measure(e,i.cssFont,i.letterSpacing),u=[],d=(t,n=!1)=>{let r=``,a=[];for(let[e,i]of t.entries())(e>0||!n)&&(r+=i.leading,a.push(...i.leadingStyles)),r+=i.text,a.push(...i.charStyles);let c=ll(r,a,e,l);u.push({text:r,cssFont:i.cssFont,fontSize:i.fontSize,color:i.color,letterSpacing:i.letterSpacing,underline:!1,width:l(r),top:0,baselineY:s,startX:0,lineHeightPx:o,runs:c})};for(let e of c){if(e.length===0){d([]);continue}let t=[],r=``,i=!1;for(let a of e){let e=t.length>0||!i?a.leading:``,o=r+e+a.text;l(o)>n&&t.length>0?(d(t,i),i=!0,t=[a],r=a.text):(t.push(a),r=o)}t.length>0&&d(t,i)}return u}function dl(e,t,n,r){let i=il(e),a=al(e),o=i.textPadding,s=Math.max(1,t-o*2),c=n-o*2,l=e.spanLayout===`inline`&&a.length>0,u=l?ul(a,i.lineHeight,s,r):[];if(!l)for(let e of a){let t=r.fontMetrics(e.cssFont),n=e.fontSize*i.lineHeight,a=(n-(t.ascent+t.descent))/2+t.ascent;for(let t of sl(e.text,e.cssFont,e.letterSpacing,s,r))u.push({text:t,cssFont:e.cssFont,fontSize:e.fontSize,color:e.color,letterSpacing:e.letterSpacing,underline:e.underline,width:r.measure(t,e.cssFont,e.letterSpacing),top:0,baselineY:a,startX:0,lineHeightPx:n})}let d=u.reduce((e,t)=>e+t.lineHeightPx,0),f=i.verticalAlign===`top`?o:i.verticalAlign===`bottom`?n-o-d:o+(c-d)/2,p=f;for(let e of u)e.top=p,e.baselineY=p+e.baselineY,e.startX=i.textAlign===`left`?o:i.textAlign===`right`?t-o-e.width:(t-e.width)/2,p+=e.lineHeightPx;let m;if(i.backgroundColor&&u.length>0){let e=Math.max(...u.map(e=>e.width)),n=i.textAlign===`left`?o+e/2:i.textAlign===`right`?t-o-e/2:t/2,r=Math.min(t,e+o*2),a=d+o*2;m={x:n-r/2,y:f-o,width:r,height:a,radius:Math.max(0,Math.min(i.backgroundRadius,r/2,a/2))}}return{lines:u,totalHeight:d,background:m}}function fl(e){return Math.max(0,e.width-e.letterSpacing)}function pl(e){let t=/(\d+(?:\.\d+)?)px/.exec(e);return t?parseFloat(t[1]):16}function ml(e,t){`letterSpacing`in e&&(e.letterSpacing=`${t}px`)}function hl(e,t){return`fontKerning`in e&&(e.fontKerning=`normal`),{measure(n,r,i){return e.font!==r&&(e.font=r),ml(e,i),t?t(n,i):e.measureText(n).width},fontMetrics(t){e.font!==t&&(e.font=t);let n=pl(t),r=e.measureText(`Hg`);return{ascent:r.fontBoundingBoxAscent||n*.8,descent:r.fontBoundingBoxDescent||n*.2}}}}let Q;function gl(){return Q!==void 0||typeof OffscreenCanvas<`u`&&(Q=new OffscreenCanvas(1,1).getContext(`2d`),Q)?Q:typeof document<`u`?(Q=document.createElement(`canvas`).getContext(`2d`),Q):(Q=null,Q)}function _l(){let e=gl();return e?hl(e):{measure:(e,t,n)=>{let r=pl(t);return e.length*r*.6+e.length*n},fontMetrics:e=>{let t=pl(e);return{ascent:t*.8,descent:t*.2}}}}function vl(e,t){if(!t)return e;let n=Object.prototype.hasOwnProperty.call(t,`stroke`),r=Object.prototype.hasOwnProperty.call(t,`textShadow`);return{...e,text:t.text??e.text,textSpans:t.textSpans??e.textSpans,fontSize:t.fontSize??e.fontSize,letterSpacing:t.letterSpacing??e.letterSpacing,lineHeight:t.lineHeight??e.lineHeight,textPadding:t.textPadding??e.textPadding,backgroundRadius:t.backgroundRadius??e.backgroundRadius,stroke:n?t.stroke:e.stroke,textShadow:r?t.textShadow:e.textShadow}}function yl(e,t,n){let r=vl(e,n),i=il(r),a=dl(r,t,0,_l()),o=(i.stroke?.width??0)*2,s=i.textShadow?Math.abs(i.textShadow.offsetY)+i.textShadow.blur:0;return a.totalHeight+i.textPadding*2+o+s*2}function bl(e,t,n){let r=yl(e,t.width,n);return r<=t.height+.5?t:{...t,height:r}}const xl=[`trimPathStart`,`trimPathEnd`,`trimPathOffset`,`taperStartWidth`,`taperEndWidth`,`taperStartLength`,`taperEndLength`],Sl={trimPathStart:0,trimPathEnd:100,trimPathOffset:0,taperStartWidth:100,taperEndWidth:100,taperStartLength:0,taperEndLength:0};function Cl(e,t){return e[t]??Sl[t]}function wl(e){return Math.max(0,Math.min(100,e))/100}function Tl(e,t,n){return n?qe(e,n):Ke(e,t)}function El(e,t){return Math.hypot(t.x-e.x,t.y-e.y)}function Dl(e,t){return{influence:wl(e?.influence??33.333333333333336),speed:Math.max(0,e?.speed??t)}}function Ol(e,t,n,r){let i=e.temporalEase?.out,a=t.temporalEase?.in;if(!i&&!a)return Tl(n,e.easing,e.easingConfig);let o=(t.frame-e.frame)/Math.max(1,r),s=El(e.value,t.value);if(o<=0||s<=2**-52)return Tl(n,e.easing,e.easingConfig);let c=s/o,l=Dl(i,c),u=Dl(a,c);return He(n,{x1:l.influence,y1:l.influence*(l.speed/c),x2:1-u.influence,y2:1-u.influence*(u.speed/c)})}function kl(e,t,n){return{x:e.x+(t.x-e.x)*n,y:e.y+(t.y-e.y)*n}}function Al(e,t,n,r,i){let a=1-i,o=a*a*a,s=3*a*a*i,c=3*a*i*i,l=i*i*i;return{x:o*e.x+s*t.x+c*n.x+l*r.x,y:o*e.y+s*t.y+c*n.y+l*r.y}}function jl(e,t,n){return e===`position`&&!!(t.spatial||n.spatial)}function Ml(e,t,n){let r=e.spatial?.outTangent??{x:0,y:0},i=t.spatial?.inTangent??{x:0,y:0};return Al(e.value,{x:e.value.x+r.x,y:e.value.y+r.y},{x:t.value.x+i.x,y:t.value.y+i.y},t.value,n)}function Nl(e,t,n,r,i){let a=n.frame-t.frame;if(a<=0||t.easing===`hold`)return t.value;let o=Ol(t,n,(r-t.frame)/a,i);return jl(e,t,n)?Ml(t,n,o):kl(t.value,n.value,o)}function Pl(e,t,n,r,i=30){if(t.length===0)return r;let a=t[0];if(t.length===1||n<=a.frame)return a.value;let o=t[t.length-1];if(n>=o.frame)return o.value;for(let r=0;r<t.length-1;r++){let a=t[r],o=t[r+1];if(a.frame<=n&&o.frame>n)return Nl(e,a,o,n,i)}return r}function Fl(e,t){return e?.vectorProperties?.find(e=>e.property===t)?.keyframes??[]}function $(e){return typeof e!=`number`}function Il(e,t){return $(e)?{x:t(e.x),y:t(e.y)}:t(e)}function Ll(e,t,n){if($(e)&&$(t))return{x:n(e.x,t.x),y:n(e.y,t.y)};if($(e)){let r=t;return{x:n(e.x,r),y:n(e.y,r)}}if($(t)){let r=e;return{x:n(r,t.x),y:n(r,t.y)}}return n(e,t)}function Rl(e){if(($(e)?[e.x,e.y]:[e]).some(e=>!Number.isFinite(e)))throw Error(`Expression produced a non-finite value`);return e}function zl(e,t){let n=t,r=0;for(;n<e.length&&/[0-9.]/.test(e[n]);)e[n]===`.`&&(r+=1),n+=1;let i=e.slice(t,n);if(r>1||i===`.`||!Number.isFinite(Number(i)))throw Error(`Invalid number at ${t+1}`);return{token:{type:`number`,value:i,position:t},nextIndex:n}}function Bl(e,t){let n=t+1;for(;n<e.length&&/[A-Za-z0-9_]/.test(e[n]);)n+=1;return{token:{type:`identifier`,value:e.slice(t,n),position:t},nextIndex:n}}function Vl(e,t){let n=e[t],r=t+1,i=``;for(;r<e.length&&e[r]!==n;){if(e[r]===`\\`&&(r+=1),r>=e.length)throw Error(`Unterminated string at ${t+1}`);i+=e[r],r+=1}if(e[r]!==n)throw Error(`Unterminated string at ${t+1}`);return{token:{type:`string`,value:i,position:t},nextIndex:r+1}}function Hl(e,t){let n=e[t];if(/[0-9.]/.test(n))return zl(e,t);if(/[A-Za-z_]/.test(n))return Bl(e,t);if(n===`"`||n===`'`)return Vl(e,t);if(`+-*/(),[]`.includes(n))return{token:{type:`punctuation`,value:n,position:t},nextIndex:t+1};throw Error(`Unexpected character "${n}" at ${t+1}`)}function Ul(e){if(e.length>2048)throw Error(`Expression is too long`);let t=[],n=0;for(;n<e.length;){if(/\s/.test(e[n])){n+=1;continue}let r=Hl(e,n);if(t.push(r.token),n=r.nextIndex,t.length>512)throw Error(`Expression has too many tokens`)}return t.push({type:`eof`,value:``,position:e.length}),t}function Wl(e,t){if(t.length!==1)throw Error(`${e} expects 1 argument`);let n={abs:Math.abs,sin:Math.sin,cos:Math.cos};return Il(t[0],n[e])}function Gl(e,t){if(t.length<2)throw Error(`${e} expects at least 2 arguments`);let n=e===`min`?Math.min:Math.max;return t.slice(1).reduce((e,t)=>Ll(e,t,n),t[0])}function Kl(e){if(e.length!==3)throw Error(`clamp expects 3 arguments`);return Ll(Ll(e[0],e[1],Math.max),e[2],Math.min)}function ql(e,t){if(e.length!==3)throw Error(`lerp expects 3 arguments`);let n=t(e[2],`lerp amount`);return Ll(e[0],e[1],(e,t)=>e+(t-e)*n)}const Jl={abs:e=>Wl(`abs`,e),sin:e=>Wl(`sin`,e),cos:e=>Wl(`cos`,e),min:e=>Gl(`min`,e),max:e=>Gl(`max`,e),clamp:Kl,lerp:ql};function Yl(e,t,n){let r=Jl[e];if(r)return r(t,n);throw Error(`Unknown function "${e}"`)}var Xl=class{tokens;context;index=0;depth=0;constructor(e,t){this.tokens=e,this.context=t}parse(){let e=this.parseAdditive();if(this.current().type!==`eof`)throw Error(`Unexpected token at ${this.current().position+1}`);return Rl(e)}current(){return this.tokens[this.index]}consume(e){let t=this.current();if(e!==void 0&&t.value!==e)throw Error(`Expected "${e}" at ${t.position+1}`);return this.index+=1,t}withDepth(e){if(this.depth+=1,this.depth>64)throw Error(`Expression is too deeply nested`);try{return e()}finally{--this.depth}}parseAdditive(){let e=this.parseMultiplicative();for(;this.current().value===`+`||this.current().value===`-`;){let t=this.consume().value,n=this.parseMultiplicative();e=Ll(e,n,t===`+`?(e,t)=>e+t:(e,t)=>e-t)}return e}parseMultiplicative(){let e=this.parseUnary();for(;this.current().value===`*`||this.current().value===`/`;){let t=this.consume().value,n=this.parseUnary();if(t===`/`&&($(n)?n.x===0||n.y===0:n===0))throw Error(`Division by zero`);e=Ll(e,n,t===`*`?(e,t)=>e*t:(e,t)=>e/t)}return e}parseUnary(){return this.current().value===`+`?(this.consume(`+`),this.parseUnary()):this.current().value===`-`?(this.consume(`-`),Il(this.parseUnary(),e=>-e)):this.parsePrimary()}parsePrimary(){return this.withDepth(()=>this.parsePrimaryValue())}parsePrimaryValue(){let e=this.current();if(e.type===`number`)return Number(this.consume().value);if(e.value===`(`)return this.parseGroupedValue();if(e.value===`[`)return this.parseVectorValue();if(e.type===`identifier`)return this.parseIdentifierValue();throw Error(`Expected a value at ${e.position+1}`)}parseGroupedValue(){this.consume(`(`);let e=this.parseAdditive();return this.consume(`)`),e}parseVectorValue(){this.consume(`[`);let e=this.requireScalar(this.parseAdditive(),`Vector X`);this.consume(`,`);let t=this.requireScalar(this.parseAdditive(),`Vector Y`);return this.consume(`]`),{x:e,y:t}}parseIdentifierValue(){let e=this.consume().value;if(e===`value`||e===`preValue`)return this.context.preValue;if(e===`frame`)return this.context.globalFrame;if(e===`time`)return this.context.globalFrame/Math.max(1,this.context.fps);if(this.current().value!==`(`)throw Error(`Unknown identifier "${e}"`);return this.parseCall(e)}parseCall(e){if(this.consume(`(`),e===`prop`)return this.parsePropertyReference();let t=this.parseCallArguments();return this.consume(`)`),Yl(e,t,(e,t)=>this.requireScalar(e,t))}parseCallArguments(){let e=[];if(this.current().value===`)`)return e;for(;;){if(e.push(this.parseAdditive()),this.current().value!==`,`)return e;this.consume(`,`)}}parsePropertyReference(){let e=this.consumeString(`Layer ID`);this.consume(`,`);let t=this.consumeString(`Property`);if(this.consume(`)`),!we(t))throw Error(`Unknown property "${t}"`);let n=this.context.resolveProperty(e,t);if(n===null)throw Error(`Property reference is unavailable`);return n}consumeString(e){let t=this.current();if(t.type!==`string`)throw Error(`${e} must be a quoted string`);return this.consume(),t.value}requireScalar(e,t){if($(e))throw Error(`${t} must be a scalar`);return e}};function Zl(e,t){return ve(e)===$(t)}function Ql(e,t){try{return{value:new Xl(Ul(e),t).parse()}}catch(e){return{value:t.preValue,error:e instanceof Error?e.message:`Expression failed`}}}const $l=[`x`,`y`,`width`,`height`,`anchorX`,`anchorY`,`rotation`,`opacity`,`cornerRadius`];function eu(e,t,n){let r;if(be(t))return yu(Jc(e,n.canvas,Yc(e)),n.getKeyframes(e.id),n.globalFrame-e.from)[t];if(Se(t)&&e.type===`shape`)r=Cl(e,t);else return null;return w(T(n.getKeyframes(e.id),t),n.globalFrame-e.from,r)}function tu(e,t,n,r,i={cache:/* @__PURE__ */ new Map,vectorCache:/* @__PURE__ */ new Map,expressionCache:/* @__PURE__ */ new Map,active:/* @__PURE__ */ new Set}){let a=`${e}:${t}`,o=`${a}@${r.globalFrame}`,s=i.cache.get(o);if(s!==void 0)return s;if(i.active.has(a))return n;let c=Te(r.getKeyframes(e)).find(e=>e.targetProperty===t&&e.enabled);if(!c)return i.cache.set(o,n),n;let l=r.getItem(c.sourceItemId);if(!l)return i.cache.set(o,n),n;i.active.add(a);let u=c.timeOffsetFrames===0?r:{...r,globalFrame:r.globalFrame-c.timeOffsetFrames,getPreviewTransform:void 0};if(ve(c.sourceProperty))return i.active.delete(a),i.cache.set(o,n),n;let d=eu(l,c.sourceProperty,u);if(d===null)return i.active.delete(a),i.cache.set(o,n),n;let f=tu(l.id,c.sourceProperty,d,u,i),p=ru(l.id,c.sourceProperty,f,u);return i.active.delete(a),i.cache.set(o,p),p}function nu(e,t,n){let r=Jc(e,n.canvas,Yc(e)),i=yu(r,n.getKeyframes(e.id),n.globalFrame-e.from);return t===`position`?{x:i.x,y:i.y}:t===`anchor`?{x:i.anchorX,y:i.anchorY}:{x:r.width===0?100:i.width/r.width*100,y:r.height===0?100:i.height/r.height*100}}function ru(e,t,n,r){if(!be(t))return n;let i=r.getPreviewTransform?.(e)?.[t];return typeof i==`number`?i:n}function iu(e,t,n,r){let i=r.getPreviewTransform?.(e.id);return i?t===`position`?au(i,n):t===`anchor`?ou(i,n):su(e,i,n,r.canvas):n}function au(e,t){return{x:e.x??t.x,y:e.y??t.y}}function ou(e,t){return{x:e.anchorX??t.x,y:e.anchorY??t.y}}function su(e,t,n,r){let i=Jc(e,r,Yc(e));return{x:cu(t.width,n.x,i.width),y:cu(t.height,n.y,i.height)}}function cu(e,t,n){return e===void 0||n===0?t:e/n*100}function lu(e,t,n,r,i){let a=`${e}:${t}`,o=`${a}@${r.globalFrame}`,s=i.vectorCache.get(o);if(s)return s;if(i.active.has(a))return n;let c=Te(r.getKeyframes(e)).find(e=>e.targetProperty===t&&e.enabled);if(!c||!ve(c.sourceProperty))return i.vectorCache.set(o,n),n;let l=r.getItem(c.sourceItemId);if(!l)return i.vectorCache.set(o,n),n;i.active.add(a);let u=c.timeOffsetFrames===0?r:{...r,globalFrame:r.globalFrame-c.timeOffsetFrames,getPreviewTransform:void 0},d=nu(l,c.sourceProperty,u),f=lu(l.id,c.sourceProperty,d,u,i),p=iu(l,c.sourceProperty,f,u);return i.active.delete(a),i.vectorCache.set(o,p),p}function uu(e,t,n,r){let i=n.getItem(e);if(!i)return null;if(ve(t)){let e=nu(i,t,n),a=lu(i.id,t,e,n,r);return du(i.id,t,a,n,r).value}let a=eu(i,t,n);if(a===null)return null;let o=tu(i.id,t,a,n,r);return du(i.id,t,o,n,r).value}function du(e,t,n,r,i={cache:/* @__PURE__ */ new Map,vectorCache:/* @__PURE__ */ new Map,expressionCache:/* @__PURE__ */ new Map,active:/* @__PURE__ */ new Set}){let a=Ee(r.getKeyframes(e)).find(e=>e.targetProperty===t&&e.enabled);if(!a)return{value:n};let o=`expression:${e}:${t}`,s=`${o}@${r.globalFrame}`,c=i.expressionCache.get(s);if(c!==void 0)return{value:c};if(i.active.has(o))return{value:n,error:`Expression dependency cycle`};i.active.add(o);let l=Ql(a.source,{preValue:n,globalFrame:r.globalFrame,fps:r.canvas.fps,resolveProperty:(e,t)=>uu(e,t,r,i)});return i.active.delete(o),l.error||!Zl(t,l.value)?{value:n,error:l.error??`Expression result has the wrong value type`}:(i.expressionCache.set(s,l.value),l)}function fu(e,t,n,r){let i={...e},a=Fl(t,`position`),o=Fl(t,`scale`),s=Fl(t,`anchor`);if(a.length>0){let t=Pl(`position`,a,n,{x:e.x,y:e.y},r);i.x=t.x,i.y=t.y}if(o.length>0){let t=Pl(`scale`,o,n,{x:100,y:100},r);i.width=e.width*(t.x/100),i.height=e.height*(t.y/100)}if(s.length>0){let t=Pl(`anchor`,s,n,{x:e.anchorX,y:e.anchorY},r);i.anchorX=t.x,i.anchorY=t.y}return{result:i,hasPosition:a.length>0,hasScale:o.length>0,hasAnchor:s.length>0}}function pu(e,t){return t.hasPosition&&(e===`x`||e===`y`)||t.hasScale&&(e===`width`||e===`height`)?!0:t.hasAnchor&&(e===`anchorX`||e===`anchorY`)}function mu(e,t,n){return e===`position`?{x:n.result.x,y:n.result.y}:e===`anchor`?{x:n.result.anchorX,y:n.result.anchorY}:{x:t.width===0?100:n.result.width/t.width*100,y:t.height===0?100:n.result.height/t.height*100}}function hu(e,t,n,r){if(e===`position`){r.result.x=t.x,r.result.y=t.y,r.hasPosition=!0;return}if(e===`anchor`){r.result.anchorX=t.x,r.result.anchorY=t.y,r.hasAnchor=!0;return}r.result.width=n.width*(t.x/100),r.result.height=n.height*(t.y/100),r.hasScale=!0}function gu(e){let{baseResolved:t,itemKeyframes:n,vectorAnimation:r,context:i,state:a}=e;for(let e of[`position`,`scale`,`anchor`]){if(!Te(n).some(t=>t.targetProperty===e&&t.enabled))continue;let o=mu(e,t,r);hu(e,lu(n.itemId,e,o,i,a),t,r)}}function _u(e){let{baseResolved:t,itemKeyframes:n,vectorAnimation:r,context:i,state:a}=e;for(let e of[`position`,`scale`,`anchor`]){if(!Ee(n).some(t=>t.targetProperty===e&&t.enabled))continue;let o=mu(e,t,r),s=du(n.itemId,e,o,i,a).value;typeof s!=`number`&&hu(e,s,t,r)}}function vu(e){let{property:t,baseResolved:n,vectorAnimation:r,itemKeyframes:i,frame:a,expressionContext:o,expressionState:s}=e,c=T(i,t),l=pu(t,r),u=l?r.result[t]:n[t],d=l?u:w(c,a,u);if(o){let e=tu(i.itemId,t,d,o,s),n=du(i.itemId,t,e,o,s).value;return typeof n==`number`?n:e}return c.length>0?d:r.result[t]}function yu(e,t,n,r){if(!t)return e;let i=fu(e,t,n,r?.canvas.fps),a={cache:/* @__PURE__ */ new Map,vectorCache:/* @__PURE__ */ new Map,expressionCache:/* @__PURE__ */ new Map,active:/* @__PURE__ */ new Set};r&&(gu({baseResolved:e,itemKeyframes:t,vectorAnimation:i,context:r,state:a}),_u({baseResolved:e,itemKeyframes:t,vectorAnimation:i,context:r,state:a}));for(let o of $l)i.result[o]=vu({property:o,baseResolved:e,vectorAnimation:i,itemKeyframes:t,frame:n,expressionContext:r,expressionState:a});return i.result}function bu(e){return e?e.properties.some(e=>e.keyframes.length>0)||(e.vectorProperties?.some(e=>e.keyframes.length>0)??!1)||Te(e).some(e=>e.enabled)||(e.expressions?.some(e=>e.type===`expression`&&e.enabled)??!1):!1}const xu=[`positionX`,`positionY`,`inX`,`inY`,`outX`,`outY`];function Su(e,t){switch(t){case`positionX`:return e.position[0];case`positionY`:return e.position[1];case`inX`:return e.inHandle[0];case`inY`:return e.inHandle[1];case`outX`:return e.outHandle[0];case`outY`:return e.outHandle[1]}}function Cu(e,t,n){switch(t){case`positionX`:e.position[0]=n;return;case`positionY`:e.position[1]=n;return;case`inX`:e.inHandle[0]=n;return;case`inY`:e.inHandle[1]=n;return;case`outX`:e.outHandle[0]=n;return;case`outY`:e.outHandle[1]=n}}function wu(e){return e?e.flatMap((e,t)=>xu.map(e=>Me(t,e))):[]}function Tu(e,t){let n=Ne(t),r=n?e?.[n.vertexIndex]:void 0;return n&&r?Su(r,n.component):0}function Eu(e,t,n){let r=Ne(t),i=r?e[r.vertexIndex]:void 0;return!r||!i?!1:(Cu(i,r.component,n),!0)}function Du(e){return e.map(e=>({...e,position:[...e.position],inHandle:[...e.inHandle],outHandle:[...e.outHandle]}))}function Ou(e,t,n){if(e.shapeType!==`path`||!e.pathVertices)return;let r=Du(e.pathVertices),i=!1;for(let a of wu(e.pathVertices)){let o=T(t,a);o.length!==0&&(Eu(r,a,w(o,n,Tu(e.pathVertices,a))),i=!0)}return i?r:void 0}function ku(e,t,n,r){if(!t)return e;let i={...e};for(let a of xl){let o=T(t,a),s=w(o,n,Cl(e,a));if(r){let t=tu(e.id,a,s,r),n=du(e.id,a,t,r).value;i[a]=typeof n==`number`?n:t}else o.length>0&&(i[a]=s)}let a=Ou(e,t,n);return a&&(i.pathVertices=a),i}const Au=/* @__PURE__ */ new Map;function ju(e,t){if(e.length===0||e[0]>t)return null;let n=0,r=e.length-1;for(;n<r;){let i=n+r+1>>>1;e[i]<=t?n=i:r=i-1}return e[n]}const Mu=/* @__PURE__ */ new Map;function Nu(e,t){Mu.set(e,t)}function Pu(e,t,n=.05){let r=Mu.get(e);if(!r||r.length===0)return null;let i=ju(r,t);return i===null?null:Math.max(0,i-n)}const Fu=n(`MediaResolver`);async function Iu(e){let t=p.get(e);if(t)return t;if(Au.has(e))return Au.get(e);let n=(async()=>{let{mediaLibraryService:t,FileAccessError:n}=await import(`./media-library-service-UTYo5iFk.js`);try{let n=await t.getMedia(e);if(!n)return Fu.warn(`Media not found: ${e}`),``;let r=await t.getMediaFile(n);if(!r)return Fu.warn(`Media blob not found: ${e}`),X.getState().markMediaBroken(e,{mediaId:e,fileName:n.fileName??`Unknown file`,errorType:`file_missing`}),``;let i=p.acquire(e,r,{mediaId:e,storageType:n.storageType,fileHandle:n.storageType===`handle`?n.fileHandle:void 0,opfsPath:n.storageType===`opfs`?n.opfsPath:void 0,fileSize:n.fileSize});return n.keyframeTimestamps&&n.keyframeTimestamps.length>0&&Nu(i,n.keyframeTimestamps),X.getState().markMediaHealthy(e),i}catch(r){if(Fu.error(`Failed to resolve media ${e}:`,r),r instanceof n){let n=await t.getMedia(e);X.getState().markMediaBroken(e,{mediaId:e,fileName:n?.fileName??`Unknown file`,errorType:r.type===`permission_denied`?`permission_denied`:`file_missing`})}return``}finally{Au.delete(e)}})();return Au.set(e,n),n}function Lu(e){let t=X.getState().mediaById[e];if(t){let n=u(t);return l.getProxyKey(e)!==n&&l.setProxyKey(e,n),l.getProxyBlobUrl(e,n)}return l.getProxyBlobUrl(e)}function Ru(e){if(!e)return;let t=X.getState().mediaById[e];if(t){if(t.mimeType.startsWith(`video/`))return t.audioCodec;if(t.mimeType.startsWith(`audio/`))return t.codec}}function zu(e,t){return Math.abs(e-t)<=1}function Bu(e,t){return t<e-1}function Vu(e){return Math.max(0,Math.min(1,e??.5))}function Hu(e,t){let n=Math.max(1,Math.floor(e)),r=Vu(t),i=Math.floor(n*r);return{leftPortion:i,rightPortion:n-i}}function Uu(e,t,n){let r=Math.max(0,Math.floor(e)),i=Math.max(0,Math.floor(t)),a=Math.max(0,Math.floor(n)),o=i+a;if(o<=r)return{incomingPortion:i,outgoingPortion:a};if(r===0)return{incomingPortion:0,outgoingPortion:0};let s=r/o,c=Math.floor(i*s),l=Math.floor(a*s),u=r-(c+l);for(;u>0;){let e=i-c,t=a-l;if(e===0&&t===0)break;e>=t&&e>0?c+=1:t>0?l+=1:e>0&&(c+=1),--u}return{incomingPortion:c,outgoingPortion:l}}function Wu(e,t){let n=/* @__PURE__ */ new Map,r=/* @__PURE__ */ new Map,i=/* @__PURE__ */ new Map;for(let a of e){let e=t.get(a.leftClipId),o=t.get(a.rightClipId);if(!e||!o)continue;let s=e.from+e.durationInFrames;if(zu(s,o.from)){let t=o.from,s=Hu(a.durationInFrames,a.alignment);n.set(a.id,{transition:a,leftClip:e,rightClip:o,cutPoint:t,leftPortion:s.leftPortion,rightPortion:s.rightPortion,mode:`cut-centered`}),i.set(e.id,a.id),r.set(o.id,a.id);continue}if(!Bu(s,o.from))continue;let c=s-o.from;n.set(a.id,{transition:a,leftClip:e,rightClip:o,cutPoint:s,leftPortion:c,rightPortion:c,mode:`legacy-overlap`}),i.set(e.id,a.id),r.set(o.id,a.id)}for(let[e,a]of r){let r=i.get(e);if(!r)continue;let o=n.get(a),s=n.get(r),c=t.get(e);if(!o||!s||!c)continue;let l=Uu(c.durationInFrames,o.rightPortion,s.leftPortion);o.rightPortion=l.incomingPortion,s.leftPortion=l.outgoingPortion}let a=[];for(let e of n.values()){let t=e.leftClip,n=e.rightClip,r=t.from+t.durationInFrames,i=e.mode===`cut-centered`?e.cutPoint-Math.max(0,e.leftPortion):n.from,o=e.mode===`cut-centered`?e.cutPoint+Math.max(0,e.rightPortion):r,s=Math.max(1,o-i);a.push({transition:e.transition,leftClip:e.leftClip,rightClip:e.rightClip,cutPoint:e.cutPoint,startFrame:i,endFrame:o,durationInFrames:s,leftPortion:Math.max(0,e.leftPortion),rightPortion:Math.max(0,e.rightPortion)})}return a.toSorted((e,t)=>e.startFrame===t.startFrame?e.cutPoint===t.cutPoint?e.transition.id.localeCompare(t.transition.id):e.cutPoint-t.cutPoint:e.startFrame-t.startFrame)}export{Ve as A,gt as C,w as D,T as E,oe as F,v as I,ge as M,he as N,He as O,pe as P,_t as S,nt as T,Us as _,Pu as a,Pr as b,yu as c,hl as d,pl as f,Jc as g,Yc as h,Lu as i,Be as j,ze as k,bl as l,fl as m,Ru as n,ku as o,dl as p,Iu as r,bu as s,Wu as t,ml as u,mi as v,dt as w,vt as x,Qr as y};