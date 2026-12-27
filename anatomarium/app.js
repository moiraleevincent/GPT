import {eyePairScale, defaultReference, referenceKey} from './anatomy.js';
import {fresh,clone,activeRef,keys,classify,validateProject,installReference,setRange,testCopy} from './model.js';
import {renderHead} from './svg.js';
const $=id=>document.getElementById(id), storageKey='anatomarium.project.v1';
let p=fresh(), tab='feature', importType='project';
try {const saved=localStorage.getItem(storageKey);if(saved)p=validateProject(JSON.parse(saved));} catch(e){$('saveState').textContent='Saved file could not be loaded';}
function save(){try{const data=clone(p);data.calibration=null;localStorage.setItem(storageKey,JSON.stringify(data));$('saveState').textContent='Saved on device';}catch{$('saveState').textContent='Not saved — export a backup';}}
function message(title,text){$('dialogTitle').textContent=title;$('dialogText').textContent=text;$('dialog').showModal();}
function download(name,data){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function rangeHTML(id,label,min,max,value,step=1,suffix='%'){return `<div class="field"><label for="${id}">${label}<output id="${id}Out">${value}${suffix}</output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;}
function bindRange(id,fn,suffix='%'){$(id).oninput=e=>{const v=Number(e.target.value);$(id+'Out').textContent=v+suffix;fn(v);save();draw();};}
function textNode(tag,text){const el=document.createElement(tag);el.textContent=text;return el;}
function draw(){
 const r=activeRef(p),k=p.settings.guide, f=p.character.features[k];
 $('refVersion').textContent=r.name+' · '+r.version;$('charLabel').textContent=p.character.name;
 $('guides').checked=p.settings.guides;$('charGuides').checked=p.settings.characterGuides;
 for(const mode of ['neutral','expression'])$(mode).setAttribute('aria-pressed',String(p.settings.mode===mode));
 renderHead($('reference'),{geometry:r.geometry,features:p.calibration?{[p.calibration.key]:p.calibration.feature}:{},reference:r,guide:p.calibration?.key||k,mode:p.settings.mode,showGuides:p.settings.guides,axis:p.settings.axis,isReference:true});
 renderHead($('character'),{geometry:p.character.geometry,features:p.character.features,reference:r,guide:k,mode:p.settings.mode,showGuides:p.settings.characterGuides,axis:p.settings.characterGuides&&p.settings.axis,selected:k});
 $('clearTest').disabled=!p.calibration;
 $('tryRefined').hidden=p.activeReference===referenceKey(defaultReference)||!p.references.some(x=>referenceKey(x)===referenceKey(defaultReference));
 const d=$('diagnosis');d.replaceChildren();
 const tested=p.calibration?.feature, key=p.calibration?.key||k, v=tested||f;
 const range=r.guides[key][p.settings.mode];const status=classify(v.y,range);
 if(!tested&&!v.visible){d.append(textNode('p','Select a feature and add it to the character to begin.'));return;}
 const badge=textNode('span',status==='within'?'Within '+p.settings.mode+' range':status==='above'?'Above '+p.settings.mode+' range':'Below '+p.settings.mode+' range');badge.className='status'+(status==='within'?'':' warn');d.append(badge,textNode('p',r.guides[key].label+' · '+v.y+'% · '+(tested?'Reference test copy':'Character')));
 d.append(textNode('p','Guide: '+range[0]+'–'+range[1]+'%. '+(status==='above'?'Increase Y to move down.':status==='below'?'Decrease Y to move up.':'Position is inside the selected band.')));
}
function layers(){
 const el=$('layers');el.replaceChildren();for(const k of keys){const container=document.createElement('div');container.className='layer'+(p.settings.guide===k?' active':'');const check=document.createElement('input');check.type='checkbox';check.checked=p.character.features[k].visible;check.setAttribute('aria-label','Show '+activeRef(p).guides[k].label);check.onchange=()=>{p.character.features[k].visible=check.checked;save();panel();draw();};const b=textNode('button',activeRef(p).guides[k].label);b.onclick=()=>{p.settings.guide=k;tab='feature';save();refresh();};container.append(check,b);el.append(container);}
}
function panel(){
 for(const [id,t] of [['featureTab','feature'],['headTab','head'],['refTab','ref']])$(id).setAttribute('aria-selected',String(tab===t));
 const r=activeRef(p),k=p.settings.guide,f=p.character.features[k],el=$('panel');
 if(tab==='feature'){
 el.innerHTML='<h3 id="featureTitle"></h3><p class="hint">Edit the character layer, then copy it to the reference for a separate test.</p><button id="toggleFeature" class="smallbtn"></button><div class="controls-grid">'+rangeHTML('x','Horizontal position',0,100,f.x)+rangeHTML('y','Vertical position',0,100,f.y)+rangeHTML('scale','Scale',30,160,f.scale)+rangeHTML('rotation','Rotation',-45,45,f.rotation,1,'°')+rangeHTML('curve','Curvature',-10,10,f.curve,1,'')+'</div><button id="test" class="primary">Test on reference</button><button id="resetFeature" class="smallbtn">Reset feature</button><div id="testControls"></div>';
 $('featureTitle').textContent=r.guides[k].label;$('toggleFeature').textContent=f.visible?'Hide layer':'Add to character';$('toggleFeature').onclick=()=>{f.visible=!f.visible;save();refresh();};
 for(const id of ['x','y','scale','rotation','curve'])bindRange(id,v=>{f[id]=v;},id==='rotation'?'°':id==='curve'?'':'%');
 $('test').onclick=()=>{testCopy(p,k);refresh();};
 $('resetFeature').onclick=()=>{Object.assign(f,{x:50,y:r.guides[k].default,scale:['eyes','brows'].includes(k)?eyePairScale(p.character.geometry):100,rotation:0,curve:0});save();refresh();};
 if(k==='eyes'||k==='brows'){
   const fit=textNode('button','Fit scale to face width');
   fit.className='smallbtn';
   fit.onclick=()=>{f.scale=eyePairScale(p.character.geometry);save();refresh();};
   el.insertBefore(fit,$('testControls'));
   el.insertBefore(textNode('p','With Guides on, the middle three fifths mark the span of both eyes and the gap between them. Fit changes only this layer’s scale.'),$('testControls'));
 }
 if(p.calibration){let c=p.calibration.feature;const t=$('testControls');t.innerHTML='<hr><h3>Reference test</h3><p class="hint">This temporary copy is independent of the character.</p>'+rangeHTML('testY','Test vertical position',0,100,c.y)+rangeHTML('testX','Test horizontal position',0,100,c.x)+rangeHTML('testScale','Test scale',30,160,c.scale)+rangeHTML('testRotation','Test rotation',-45,45,c.rotation,1,'°')+rangeHTML('testCurve','Test curvature',-10,10,c.curve,1,'')+'<button id="applyTest" class="smallbtn">Apply tested feature to character</button>';
 for(const [id,key,s] of [['testY','y','%'],['testX','x','%'],['testScale','scale','%'],['testRotation','rotation','°'],['testCurve','curve','']])bindRange(id,v=>c[key]=v,s);
 $('applyTest').onclick=()=>{p.character.features[p.calibration.key]=clone(c);p.settings.guide=p.calibration.key;p.calibration=null;save();refresh();};}
 } else if(tab==='head'){
 let g=p.character.geometry;el.innerHTML='<h3>Character shape</h3><p class="hint">The reference stays unchanged.</p><div class="field"><label for="charName">Name</label><input id="charName" type="text" maxlength="80"></div><div class="controls-grid">'+rangeHTML('width','Head width',65,105,Math.round(g.width*100))+rangeHTML('jaw','Jaw width',45,95,Math.round(g.jaw*100))+rangeHTML('chin','Chin width',18,65,Math.round(g.chin*100))+rangeHTML('height','Head height',85,115,Math.round(g.height*100))+'</div>';
 $('charName').value=p.character.name;$('charName').oninput=e=>{p.character.name=e.target.value;save();draw();};
 for(const k of ['width','jaw','chin','height'])bindRange(k,v=>g[k]=v/100);
 }else{
 el.innerHTML='<h3>Reference anatomy</h3><p class="hint">A new version is created when you save a range. Earlier versions stay available.</p><div class="field"><label for="refSelect">Model version</label><select id="refSelect"></select></div><div class="row"><button id="importRef">Import model</button><button id="exportRef">Export model</button></div><div class="field"><label><span>Symmetry axis</span><input id="axis" type="checkbox"></label></div><h3 id="rangeTitle"></h3><p class="hint">A wider expression band must contain the neutral band, and the neutral band must contain the default.</p><div class="row"><div class="field"><label for="lo">Upper %</label><input id="lo" type="number" min="0" max="100"></div><div class="field"><label for="hi">Lower %</label><input id="hi" type="number" min="0" max="100"></div></div><button id="saveRange" class="primary">Save as new version</button>';
 for(const ref of p.references){const o=textNode('option',ref.name+' · '+ref.version);o.value=referenceKey(ref);$('refSelect').append(o);}$('refSelect').value=p.activeReference;$('refSelect').onchange=e=>{p.activeReference=e.target.value;p.calibration=null;save();refresh();};
 $('axis').checked=p.settings.axis;$('axis').onchange=e=>{p.settings.axis=e.target.checked;save();draw();};
 $('rangeTitle').textContent=r.guides[k].label+' · '+p.settings.mode;$('lo').value=r.guides[k][p.settings.mode][0];$('hi').value=r.guides[k][p.settings.mode][1];
 $('saveRange').onclick=()=>{try{if($('lo').value===''||$('hi').value==='')throw Error('Both bounds are required.');setRange(p,k,p.settings.mode,Number($('lo').value),Number($('hi').value));save();refresh();}catch(e){message('Range not saved',e.message);}};
 $('importRef').onclick=()=>openImport('reference');$('exportRef').onclick=()=>download('anatomarium-reference.json',r);
 }
}
function refresh(){layers();panel();draw();}
function openImport(type){importType=type;$('fileInput').value='';$('fileInput').click();}
$('fileInput').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>2e6)throw Error('File exceeds 2 MB.');let data=JSON.parse(await file.text());if(importType==='reference'){installReference(p,data);}else{let next=validateProject(data);if(!confirm('Replace the current workspace with this project? Export your current work first if needed.'))return;p=next;}save();refresh();}catch(err){message('Import failed',err.message);}};
$('export').onclick=()=>{const out=clone(p);out.calibration=null;download('anatomarium-project.json',out);};$('import').onclick=()=>openImport('project');
$('guides').onchange=e=>{p.settings.guides=e.target.checked;save();draw();};$('charGuides').onchange=e=>{p.settings.characterGuides=e.target.checked;save();draw();};
$('tryRefined').onclick=()=>{p.activeReference=referenceKey(defaultReference);p.calibration=null;save();refresh();};
$('clearTest').onclick=()=>{p.calibration=null;refresh();};$('resetHead').onclick=()=>{p.character.geometry=clone(activeRef(p).geometry);save();refresh();};
for(const mode of ['neutral','expression'])$(mode).onclick=()=>{p.settings.mode=mode;save();refresh();};
for(const [id,t] of [['featureTab','feature'],['headTab','head'],['refTab','ref']])$(id).onclick=()=>{tab=t;panel();};
let installPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;}else message('Add Anatomarium to your home screen','On iPad: open Anatomarium in Safari, tap Share, then Add to Home Screen.\n\nOn other devices, use the browser’s Install app or Add to Home Screen menu.');};
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
refresh();save();
