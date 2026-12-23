import test from 'node:test';import assert from 'node:assert/strict';
import {fresh,activeRef,classify,testCopy,validateProject,setRange,installReference,clone} from '../model.js';
test('reference starts separate from character',()=>{let p=fresh();p.character.geometry.width=.95;assert.equal(activeRef(p).geometry.width,.82)});
test('ranges report direction incl boundaries',()=>{assert.equal(classify(32,[33,43]),'above');assert.equal(classify(43,[33,43]),'within');assert.equal(classify(44,[33,43]),'below')});
test('copy is isolated and can be discarded',()=>{let p=fresh();p.character.features.brows.y=41;testCopy(p,'brows');p.calibration.feature.y=25;assert.equal(p.character.features.brows.y,41);assert.equal(p.calibration.feature.visible,true)});
test('versioned range change preserves original',()=>{let p=fresh();setRange(p,'brows','neutral',34,42);assert.equal(p.references.length,2);assert.deepEqual(p.references[0].guides.brows.neutral,[33,43]);assert.deepEqual(activeRef(p).guides.brows.neutral,[34,42]);assert.throws(()=>setRange(p,'brows','neutral',55,58))});
test('reference import and round trip',()=>{let p=fresh();let r=clone(activeRef(p));r.version='0.2';r.geometry.width=.9;installReference(p,r);assert.equal(activeRef(p).geometry.width,.9);assert.equal(p.character.geometry.width,.82);assert.throws(()=>installReference(p,r));assert.deepEqual(validateProject(JSON.parse(JSON.stringify(p))),p)});
test('invalid project is rejected',()=>{let p=fresh();p.character.features.brows.y=900;assert.throws(()=>validateProject(p));});
