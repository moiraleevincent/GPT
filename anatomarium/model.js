import {eyePairScale, defaultReference, builtInReferences, referenceKey} from './anatomy.js';
export const clone = x => JSON.parse(JSON.stringify(x));
export const keys = ['brows','eyes','nose','mouth'];
export const featureDefaults = Object.fromEntries(keys.map(k => [k,{visible:false,x:50,y:defaultReference.guides[k].default,scale:['eyes','brows'].includes(k)?eyePairScale(defaultReference.geometry):100,rotation:0,curve:0}]));
export const fresh = () => ({schema:1, references:clone(builtInReferences), activeReference:referenceKey(defaultReference), character:{name:'Character 001', geometry:clone(defaultReference.geometry), features:clone(featureDefaults)}, settings:{guides:true,characterGuides:false,mode:'neutral',guide:'brows',axis:true}, calibration:null});
export const activeRef = p => p.references.find(r=>referenceKey(r)===p.activeReference);
export const classify = (y,range) => y<range[0]?'above':y>range[1]?'below':'within';
const finite = (x,lo,hi) => typeof x==='number' && Number.isFinite(x) && x>=lo && x<=hi;
export function validateReference(r) {
  if(!r || ![r.id,r.version,r.name].every(x=>typeof x==='string'&&x.length>0&&x.length<100) || !geometryOK(r.geometry)) throw Error('Invalid reference identity or geometry.');
  for(const k of keys) {
    const g=r.guides?.[k];
    if(!g||typeof g.label!=='string'||!finite(g.default,0,100)) throw Error('Missing guide: '+k);
    for(const mode of ['neutral','expression']) if(!Array.isArray(g[mode])||g[mode].length!==2||!g[mode].every(x=>finite(x,0,100))||g[mode][0]>g[mode][1]) throw Error('Invalid '+mode+' range: '+k);
    if(g.neutral[0]<g.expression[0]||g.neutral[1]>g.expression[1]||classify(g.default,g.neutral)!=='within') throw Error('Ranges must contain the neutral default; expression must contain neutral.');
  }
  return clone(r);
}
export function geometryOK(g){return g&&finite(g.width,.65,1.05)&&finite(g.jaw,.45,.95)&&finite(g.chin,.18,.65)&&finite(g.height,.85,1.15)&&(g.silhouette===undefined||['legacy-v1','refined-v2'].includes(g.silhouette))}
export function validateProject(p){
  if(p?.schema!==1||!Array.isArray(p.references)||!p.references.length||p.references.length>102) throw Error('Unsupported project file.');
  p.references.forEach(validateReference);
  if(new Set(p.references.map(referenceKey)).size!==p.references.length||!activeRef(p)||!geometryOK(p.character?.geometry)||typeof p.character.name!=='string') throw Error('Invalid project reference or head.');
  for(const k of keys){let f=p.character.features?.[k];if(!f||typeof f.visible!=='boolean'||!finite(f.x,0,100)||!finite(f.y,0,100)||!finite(f.scale,30,160)||!finite(f.rotation,-45,45)||!finite(f.curve,-10,10))throw Error('Invalid feature: '+k);}
  if(!keys.includes(p.settings?.guide)||!['neutral','expression'].includes(p.settings.mode)||!['guides','characterGuides','axis'].every(k=>typeof p.settings[k]==='boolean'))throw Error('Invalid settings.');
  // Add new built-ins without changing a saved active reference, geometry or feature positions.
  const next=clone(p);
  for(const builtIn of builtInReferences) {
    if(!next.references.some(x=>referenceKey(x)===referenceKey(builtIn))) next.references.push(clone(builtIn));
  }
  if(next.references.length>102) throw Error('Too many reference versions.');
  next.calibration=null; return next;
}
export function installReference(p,raw){
  const r=validateReference(raw); const key=referenceKey(r);
  if(p.references.length>=102) throw Error('Reference version limit reached.');
  if(p.references.some(x=>referenceKey(x)===key)) throw Error('That reference version already exists. Choose a new version.');
  p.references.push(r);p.activeReference=key;p.calibration=null;
}
export function setRange(p,k,mode,lo,hi){
  const r=activeRef(p), g=r.guides[k];
  if(!finite(lo,0,100)||!finite(hi,0,100)||lo>hi)throw Error('Enter ordered percentages between 0 and 100.');
  const next=clone(r);next.guides[k][mode]=[lo,hi];
  validateReference(next);
  let i=1;while(p.references.some(x=>referenceKey(x)===r.id+'@'+r.version+'.edit'+i))i++;
  next.version=r.version+'.edit'+i;installReference(p,next);
}
export const testCopy = (p,k) => {p.calibration={key:k,feature:clone(p.character.features[k])};p.calibration.feature.visible=true;};
