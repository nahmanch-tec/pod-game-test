/* The ground of Worlds 2 to 5: real stone, snow and lava crust. The same surface is used big (forms) and small (sharp detail), from three sides, so nothing is stretched or soft.
   Everything is in world meters, so it stands still when the pieces of the road move past. */
import * as THREE from 'three';
const T = {}, ON = { value: 0 }; export const TT = { value: 0 };
const L = new THREE.TextureLoader(); let left = 3; for (const k of ['rock', 'snow', 'lava']) T[k] = { value: L.load(`a/t_${k}.webp`, (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; if (!--left) ON.value = 1; }) }; for (const k in T) { T[k].value.wrapS = T[k].value.wrapT = THREE.RepeatWrapping; T[k].value.anisotropy = 8; }
const col = (c) => ({ value: new THREE.Color(c) });
/** m: the material. o: map, big and small = size in meters, bump = how deep, top = what lies on flat places, vein = light in the cracks, band = layers in the stone, gloss */
export function terra(m, o = {}) {
  if (m.userData.terra) return m.userData.terra; const u = { tM: T[o.map || 'rock'], tD: T[o.det || o.map || 'rock'], tOn: ON, tT: TT, tS: { value: new THREE.Vector2(1 / (o.big || 34), 1 / (o.small || 7)) }, tB: { value: new THREE.Vector2(o.bump ?? 1.5, o.bump2 ?? 0.9) }, tTop: col(o.top || '#ffffff'), tTk: { value: o.topK ?? 0 }, tV: col(o.vein || '#000000'), tVk: { value: o.veinK ?? 0 }, tVw: { value: o.veinW ?? 0.2 }, tBd: { value: o.band ?? 0.25 }, tR: { value: new THREE.Vector2(o.r0 ?? 0.5, o.r1 ?? 0.95) }, tCv: { value: o.cav ?? 0.75 }, tSp: { value: o.spark ?? 0 }, tS2: T.snow, tSn: { value: o.snow ? 1 : 0 }, tG: col(o.glow || '#000000'), tGk: { value: o.glowK ?? 0 }, tH: { value: o.high ?? 0 }, tCl: { value: o.cliff ?? 0 } }; m.userData.terra = u;
  const was = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { was?.call(m, s, r); Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 tWp;varying float tHi;').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 tq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ntq=instanceMatrix*tq;\n#endif\ntWp=(modelMatrix*tq).xyz;tHi=' + (o.high ? 'uv.y/12.' : '0.') + ';}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 tWp;varying float tHi;uniform vec3 tG;uniform float tGk,tH,tCl;uniform sampler2D tM,tD;uniform float tOn,tT,tTk,tVk,tVw,tBd,tCv,tSp;uniform vec2 tS,tB,tR;uniform vec3 tTop,tV;uniform sampler2D tS2;uniform float tSn;
vec4 tri(sampler2D t,vec3 p,vec3 w,vec3 N){vec3 a=texture2D(t,p.zy).rgb,b=texture2D(t,p.xz).rgb,c=texture2D(t,p.xy).rgb;return vec4(vec3(0.,a.g-.5,a.r-.5)*w.x+vec3(b.r-.5,0.,b.g-.5)*w.y+vec3(c.r-.5,c.g-.5,0.)*w.z,a.b*w.x+b.b*w.y+c.b*w.z);}
vec3 tEm=vec3(0.);`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(tOn>.5){vec3 N=inverseTransformDirection(normal,viewMatrix),w=pow(abs(N),vec3(5.));w/=w.x+w.y+w.z;float ds=length(vViewPosition),nr=smoothstep(150.,30.,ds);
 vec4 A=tri(tM,tWp*tS.x,w,N),B=tri(tD,tWp*tS.y+.37,w,N);vec3 N2=normalize(N+A.xyz*2.*tB.x+B.xyz*2.*tB.y*nr);float h=clamp(A.w*.68+mix(.5,B.w,nr)*.32,0.,1.),big=A.w;
 /* layers in the stone, light on the edges, dark in the cracks */float y=tWp.y*.21+big*2.2+sin(tWp.x*.021+tWp.z*.017)*2.,bd=smoothstep(.2,.8,abs(fract(y)-.5)*2.);vec3 c=diffuseColor.rgb;c*=mix(1.,mix(.72,1.28,bd),tBd*2.);c*=mix(1.,mix(.28,1.42,smoothstep(.18,.86,h)),tCv);if(tCl>0.){vec4 Q=tri(tM,tWp*tS.x*.31+.61,w,N);float st=abs(fract(tWp.y*.085+Q.w*1.7+A.w*.5)-.5)*2.,lg=smoothstep(.0,.16,st);c*=mix(1.,mix(.34,1.12,lg)*mix(.55,1.45,smoothstep(.22,.78,Q.w)),tCl);N2=normalize(N2+Q.xyz*2.4*tCl+vec3(0.,(1.-lg)*-.55*tCl,0.));}
 float up=(tSn>.5?smoothstep(.5,.72,N.y+(h-.5)*.5):smoothstep(.5,.82,N2.y+(h-.5)*.5))*tTk;if(up>.01&&tSn>.5){vec4 S=tri(tS2,tWp*.055,w,N),S3=tri(tS2,tWp*.31+.2,w,N);N2=normalize(mix(N2,normalize(N+S.xyz*2.1+S3.xyz*.9*nr),up*.93));c=mix(c,tTop*mix(.86,1.05,S.w),up);}else c=mix(c,tTop*mix(.8,1.08,B.w),up);
 float rr=mix(tR.x,tR.y,h);roughnessFactor=mix(rr,.82,up);{vec3 fx=dFdx(N2),fy=dFdy(N2);roughnessFactor=sqrt(min(1.,roughnessFactor*roughnessFactor+min(.5,(dot(fx,fx)+dot(fy,fy))*1.6)));}
 float cr=1.-smoothstep(tVw*.35,tVw,big),fine=(1.-smoothstep(tVw*.3,tVw*.8,B.w))*nr*.35;if(tH>0.){c*=mix(1.,.62+.6*smoothstep(0.,.55,tHi),tH);tEm=vec3(0.);}tEm=tV*(cr*(.75+.25*sin(tT*1.7+tWp.z*.09+tWp.y*.13))+fine*cr+cr*cr*1.6)*tVk*(1.-up);if(tGk>0.){float lo=exp(-tHi*9.)*(.5+.5*max(0.,-N2.y*.6+.4+h*.5));tEm+=tG*lo*tGk*(.85+.15*sin(tT*2.3+tWp.z*.05));}
 /* little lights in the snow */if(tSp>0.){vec3 q=floor(tWp*7.);float k=fract(sin(dot(q,vec3(12.98,78.23,37.7)))*43758.5),g=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),1.);tEm+=vec3(1.,1.05,1.15)*step(.985,k)*(.4+.6*sin(k*900.+tT*3.+ds*.6))*tSp*smoothstep(45.,8.,ds);}
 diffuseColor.rgb=c;normal=normalize((viewMatrix*vec4(N2,0.)).xyz);}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=tEm;');
    /* the light of the stone itself follows its form, so shadows stay deep */ };
  m.customProgramCacheKey = () => 'terra' + (o.high ? 'h' : '') + (key ? key() : ''); m.needsUpdate = true; return u;
}
export const ready = () => ON.value > 0;
