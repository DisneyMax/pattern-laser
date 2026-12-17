import assert from 'node:assert/strict';
import {circleInfo,refresh} from './geometry.mjs';
import {combinedFixture} from './tests/marks/combined-fixture.mjs';
import {analyzeStitchRoute,previewRoutedSpacing,applyRoutedSpacing,validateStoredStitchData} from './stitch-routes.mjs';
import {freshSeamAssembly,putSeamPage,previewSeamAssembly,applySeamAssembly,auditSeamAssembly} from './seam-assembly.mjs';
const ids=o=>o.filter(o=>o.layer==='holes').map(o=>o.id),options={routeMode:'combined',edgeId:'host',insetMm:4,scale:1,routeConfirmed:true},center=o=>{const c=circleInfo(o);return [c.cx,c.cy];};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function project(path,p){let total=0,best={distance:Infinity,t:0};for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b[0]-a[0],dy=b[1]-a[1],length=dist(a,b),u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(length*length))),d=dist(p,[a[0]+dx*u,a[1]+dy*u]);if(d<best.distance-1e-9)best={distance:d,t:total+u*length};total+=length;}return best;}
let count=0;const test=(n,f)=>{f();count++;console.log('PASS',n);};
test('Combined seam preserves the internal straight line, joins tangentially and fits spacing across the whole seam',()=>{
 const o=combinedFixture(),before=structuredClone(o),row=analyzeStitchRoute(o,ids(o),options),p=previewRoutedSpacing(o,ids(o),5,options),line=row.edgeData.combinedDefinition.straight;
 assert.deepEqual(o,before);assert.deepEqual(center(p.objects[0]),[10,56]);assert.equal(p.meta.sectionCounts.length,1);assert.equal(p.meta.pinPositions.length,0);assert.equal(p.meta.routeMode,'combined');
 for(const point of row.route.filter(p=>p[0]<line[1][0]-1e-8))assert.ok(Math.abs(point[1]-56)<1e-8);
 const join=row.route.findIndex(p=>dist(p,line[1])<1e-9);assert.ok(join>0);const beforeDir=row.route[join][1]-row.route[join-1][1],afterDir=row.route[join+1][1]-row.route[join][1];assert.ok(Math.abs(beforeDir)<1e-8);assert.ok(Math.abs(afterDir)<.03);
 const positions=p.objects.map(o=>project(row.route,center(o)).t),gaps=positions.slice(1).map((t,i)=>t-positions[i]);assert.ok(Math.max(...gaps)-Math.min(...gaps)<1e-7);assert.ok(Math.abs(gaps[0]-p.meta.actualMm)<1e-7);
 assert.deepEqual(applyRoutedSpacing(o,p,options).find(o=>o.id==='host'),o[0]);assert.match(p.summary,/straight endpoint fixed/);
});
test('Reversed and rotated combined routes retain endpoints and one continuous spacing section',()=>{
 for(const angle of [0,.47,Math.PI]){const transform=p=>[100+p[0]*Math.cos(angle)-p[1]*Math.sin(angle),100+p[0]*Math.sin(angle)+p[1]*Math.cos(angle)],o=combinedFixture().map(o=>refresh({...o,cmds:o.cmds.map(c=>{const out=[c[0]];for(let i=1;i<c.length;i+=2)out.push(...transform(c.slice(i,i+2)));return out;})})),a=previewRoutedSpacing(o,ids(o),5,options),b=previewRoutedSpacing(o,ids(o),5,{...options,reverse:true});assert.equal(a.objects.length,b.objects.length);for(let i=0;i<a.objects.length;i++)assert.ok(dist(center(a.objects[i]),center(b.objects.at(-1-i)))<1e-7);assert.equal(a.meta.sectionCounts.length,1);}
});
test('Saved definitions support re-editing and changed inset/scale without refitting a wavy fold row',()=>{
 const o=combinedFixture(),p=previewRoutedSpacing(o,ids(o),5,options),next=applyRoutedSpacing(o,p,options),loaded=JSON.parse(JSON.stringify(next));validateStoredStitchData({objects:loaded});
 for(const opt of [{...p.nextOptions,insetMm:5},{...p.nextOptions,scale:2,insetMm:8}]){const q=previewRoutedSpacing(loaded,ids(loaded),4,{...opt,routeConfirmed:true});assert.deepEqual(q.meta.combinedDefinition,p.meta.combinedDefinition);assert.ok(dist(center(q.objects[0]),[10,56])<1e-8);assert.equal(q.meta.sectionCounts.length,1);}
 assert.throws(()=>applyRoutedSpacing(o,p,{...options,insetMm:5}),/changed/);
});
test('Invalid fold geometry, missing review and malformed saved definitions reject before editing',()=>{
 const o=combinedFixture();assert.throws(()=>previewRoutedSpacing(o,ids(o),5,{...options,routeConfirmed:false}),/Check/);
 const curved=o.map(o=>{if(o.id!=='h3')return o;return refresh({...o,cmds:o.cmds.map(c=>[c[0],...c.slice(1).map((v,i)=>v+(i%2?4:0))])});});assert.throws(()=>analyzeStitchRoute(curved,ids(curved),options),/straight row|rows|branches/);
 const p=previewRoutedSpacing(o,ids(o),5,options),bad=structuredClone(p.objects);bad[0].stitchSpacing.combinedDefinition.straight=[[NaN,0],[1,1]];assert.throws(()=>validateStoredStitchData({objects:bad}),/invalid|Invalid/);
});
test('Matching combined seams share counts, retain inset settings and pass assembly export checks',()=>{
 const o=combinedFixture(),page=()=>({format:'pattern-laser-project',version:1,fileName:'generated.pdf',pageInfo:{width:90,height:100,number:1},scale:1,raw:o,objects:structuredClone(o),exportLayers:['cut','holes','inner'],conversionMode:'vector'}),state=freshSeamAssembly();state.activeKey='A';putSeamPage(state,'A',page());putSeamPage(state,'B',page());const slot=key=>({pageKey:key,ids:ids(o),holeIds:ids(o),options}),p=previewSeamAssembly(state,slot('A'),slot('B'),5),r=applySeamAssembly(state,p);assert.equal(r.link.a.holeIds.length,r.link.b.holeIds.length);assert.equal(r.link.a.options.routeMode,'combined');assert.deepEqual(auditSeamAssembly(r.state,r.state.pages[0].project),[]);
});
console.log(`${count} combined route checks passed.`);
