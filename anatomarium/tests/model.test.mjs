import test from 'node:test';import assert from 'node:assert/strict';
import {legacyReference,defaultReference,referenceKey} from '../anatomy.js';
import {headPath,earMarkup,renderHead} from '../svg.js';
import {fresh,activeRef,classify,testCopy,validateProject,setRange,installReference,clone} from '../model.js';
test('reference starts separate from character',()=>{let p=fresh();p.character.geometry.width=.95;assert.equal(activeRef(p).geometry.width,.69)});
test('ranges report direction incl boundaries',()=>{assert.equal(classify(32,[33,43]),'above');assert.equal(classify(43,[33,43]),'within');assert.equal(classify(44,[33,43]),'below')});
test('copy is isolated and can be discarded',()=>{let p=fresh();p.character.features.brows.y=41;testCopy(p,'brows');p.calibration.feature.y=25;assert.equal(p.character.features.brows.y,41);assert.equal(p.calibration.feature.visible,true)});
test('versioned range change preserves original',()=>{let p=fresh();setRange(p,'brows','neutral',34,42);assert.equal(p.references.length,3);assert.deepEqual(p.references[0].guides.brows.neutral,[33,43]);assert.deepEqual(activeRef(p).guides.brows.neutral,[34,42]);assert.throws(()=>setRange(p,'brows','neutral',55,58))});
test('reference import and round trip',()=>{let p=fresh();let r=clone(activeRef(p));r.version='0.2';r.geometry.width=.9;installReference(p,r);assert.equal(activeRef(p).geometry.width,.9);assert.equal(p.character.geometry.width,.69);assert.throws(()=>installReference(p,r));assert.deepEqual(validateProject(JSON.parse(JSON.stringify(p))),p)});
test('invalid project is rejected',()=>{let p=fresh();p.character.features.brows.y=900;assert.throws(()=>validateProject(p));});

test('new project opens refined model with old model available',()=>{let p=fresh();assert.equal(activeRef(p).version,'0.2.0');assert.equal(p.references[0].version,'0.1.0');assert.equal(p.character.geometry.silhouette,'refined-v2');assert.notEqual(headPath(p.references[0].geometry),headPath(p.character.geometry))});
test('existing saved character and active reference survive migration unchanged',()=>{const old=fresh();old.references=[clone(legacyReference)];old.activeReference=referenceKey(legacyReference);old.character.geometry={width:.94,jaw:.73,chin:.38,height:1.04};old.character.features.brows={visible:true,x:48,y:41,scale:87,rotation:3,curve:2};const original=clone(old);const result=validateProject(old);assert.deepEqual(old,original);assert.equal(result.activeReference,original.activeReference);assert.deepEqual(result.character,original.character);assert.deepEqual(result.references[0],original.references[0]);assert.deepEqual(result.references[1],defaultReference);assert.deepEqual(validateProject(result),result)});
test('versioned guide edits preserve silhouette discriminator',()=>{let p=fresh();setRange(p,'eyes','neutral',45,52);assert.equal(activeRef(p).geometry.silhouette,'refined-v2');assert.deepEqual(p.references[1],defaultReference)});
test('legacy head and ear paths remain original',()=>{const g=legacyReference.geometry;assert.equal(headPath(g),'M50 0 C18.84 0 9 17 9 38 C9 59 18.774399999999993 76 22.119999999999997 82 Q30.483999999999998 96 36.06 98 Q50 102 63.94 98 Q69.516 96 77.88 82 C81.22560000000001 76 91 59 91 38 C91 17 81.16 0 50 0 Z');assert.match(earMarkup(g,'test'),/M10 42 C-3 33 1 66 14 65/)});
test('refined head and ears are symmetric, featureless and valid at slider extremes',()=>{for(const width of [.65,1.05])for(const jaw of [.45,.95])for(const chin of [.18,.65]){const g={...defaultReference.geometry,width,jaw,chin};const path=headPath(g);assert.match(path,/^M50 0 C/);assert.match(path,/50 100 C/);assert.match(path,/50 0 Z$/);assert.equal(/NaN|undefined|Infinity/.test(path),false);assert.match(earMarkup(g,'test'),/translate\(100 0\) scale\(-1 1\)/)}const p=fresh(),svg={id:'ref',innerHTML:''};renderHead(svg,{geometry:p.character.geometry,features:p.character.features,reference:activeRef(p),guide:'brows',mode:'neutral',showGuides:false,axis:false});assert.doesNotMatch(svg.innerHTML,/data-feature=/);p.character.features.brows.visible=true;renderHead(svg,{geometry:p.character.geometry,features:p.character.features,reference:activeRef(p),guide:'brows',mode:'neutral',showGuides:false,axis:false});assert.match(svg.innerHTML,/data-feature="brows"/)});
test('unknown silhouette rejected and legacy omitted silhouette accepted',()=>{let p=fresh();p.character.geometry.silhouette='bad';assert.throws(()=>validateProject(p));delete p.character.geometry.silhouette;assert.doesNotThrow(()=>validateProject(p))});

import {eyePairScale} from '../anatomy.js';
test('paired features fit three fifths of the estimated temple span',()=>{
 const p=fresh(), f=p.character.features;
 assert.equal(f.eyes.scale,63);
 assert.equal(f.brows.scale,63);
 assert.equal(f.nose.scale,100);
 for(const width of [.65,.69,.82,1.05]){
   const scale=eyePairScale({...p.character.geometry,width});
   assert.ok(Math.abs(.62*scale-60*width*.94)<=.31);
 }
 f.eyes.scale=100;
 assert.equal(validateProject(p).character.features.eyes.scale,100);
});
test('fifths appear only with guides for eyes and brows',()=>{
 const p=fresh(),svg={id:'ref'};
 for(const guide of ['eyes','brows','nose','mouth'])for(const showGuides of [true,false]){
   renderHead(svg,{...p.character,reference:activeRef(p),guide,mode:'neutral',showGuides});
   assert.equal(svg.innerHTML.includes('class="fifths"'),showGuides&&['eyes','brows'].includes(guide));
 }
});
