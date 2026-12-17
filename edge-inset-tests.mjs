import {stitchSpacingEdits} from './stitch-spacing.mjs';
import assert from 'node:assert/strict';
import {circleInfo,refresh,samples} from './geometry.mjs';
import {roundMark,markHost} from './tests/marks/fixtures.mjs';
import {analyzeStitchRoute,previewRoutedSpacing,applyRoutedSpacing,validateStoredStitchData} from './stitch-routes.mjs';
import {freshSeamAssembly,putSeamPage,previewSeamAssembly,applySeamAssembly,auditSeamAssembly} from './seam-assembly.mjs';
const rounded=()=>refresh({...markHost(),cmds:[['M',12,0],['L',68,0],['C',74.627417,0,80,5.372583,80,12],['L',80,48],['C',80,54.627417,74.627417,60,68,60],['L',12,60],['C',5.372583,60,0,54.627417,0,48],['L',0,12],['C',0,5.372583,5.372583,0,12,0],['Z']]});
const row=()=>[[20,4],[26,4],[32,4],[38,4],[44,4],[50,4],[56,4],[62,4],[68,4],[73.656854,6.343146],[76,12],[76,18],[76,24],[76,30]].map((p,i)=>roundMark('h'+i,...p,1,{layer:'holes'}));
const ids=o=>o.filter(o=>o.layer==='holes').map(o=>o.id),options={routeMode:'edge',edgeId:'host',insetMm:4,scale:1,routeConfirmed:true};
const segmentDistance=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy,t=n?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/n)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);};
function checkMargin(objects,edge,inset,scale=1){const boundary=samples(edge.cmds,256);for(const o of objects){const c=circleInfo(o);const d=Math.min(...boundary.slice(1).map((p,i)=>segmentDistance([c.cx,c.cy],boundary[i],p)))*scale;assert.ok(Math.abs(d-inset)<.012,`expected ${inset} mm edge margin, got ${d}`);}}
let count=0;const test=(name,fn)=>{fn();count++;console.log('PASS',name);};
test('Rounded edge inset holds the center margin, moves endpoints and leaves cut/source geometry unchanged',()=>{
 const objects=[rounded(),...row()],before=structuredClone(objects),p=previewRoutedSpacing(objects,ids(objects),5,{...options,insetMm:6}),next=applyRoutedSpacing(objects,p,{...options,insetMm:6});
 checkMargin(p.objects,objects[0],6);assert.equal(p.meta.sectionCounts.length,1);assert.deepEqual(objects,before);assert.deepEqual(next.find(o=>o.id==='host'),before[0]);assert.match(p.summary,/endpoints moved/);assert.ok(Math.abs(circleInfo(p.objects[0]).cy-6)<1e-8);assert.equal(p.meta.insetMm,6);validateStoredStitchData({objects:next});
});
test('Offset direction is inward for either winding; reverse preserves every proposed center',()=>{
 const objects=[rounded(),...row()],a=previewRoutedSpacing(objects,ids(objects),5,options),b=previewRoutedSpacing(objects,ids(objects),5,{...options,reverse:true});
 const centers=o=>o.map(o=>{const c=circleInfo(o);return [c.cx,c.cy];});assert.equal(a.objects.length,b.objects.length);for(const [i,p]of centers(a.objects).entries())assert.ok(Math.hypot(p[0]-centers(b.objects).at(-1-i)[0],p[1]-centers(b.objects).at(-1-i)[1])<1e-7);
 const polygon=samples(rounded().cmds,128).reverse(),edge=refresh({...markHost(),cmds:polygon.map((p,i)=>[i?'L':'M',...p]).concat([['Z']])});checkMargin(previewRoutedSpacing([edge,...row()],ids(row()),5,options).objects,edge,4);
});
test('Scale converts the inset into source units; re-editing regenerated holes preserves the margin',()=>{
 const objects=[rounded(),...row()],opt={...options,scale:2,insetMm:8},p=previewRoutedSpacing(objects,ids(objects),8,opt);checkMargin(p.objects,objects[0],8,2);
 const next=applyRoutedSpacing(objects,p,opt),q=previewRoutedSpacing(next,ids(next),6,{...p.nextOptions,routeConfirmed:true});checkMargin(q.objects,objects[0],8,2);assert.equal(q.meta.scaleAtEdit,2);assert.equal(stitchSpacingEdits(q.objects,3)[0].currentInsetMm,12);
});
test('Inset changes invalidate Apply; absent, open, clipped, external or disconnected edges/rows reject',()=>{
 const objects=[rounded(),...row()],p=previewRoutedSpacing(objects,ids(objects),5,options);assert.throws(()=>applyRoutedSpacing(objects,p,{...options,insetMm:5}),/changed/);
 for(const edge of [null,{...rounded(),closed:false},{...rounded(),clipped:true},{...markHost('host',200,200)}])assert.throws(()=>analyzeStitchRoute([...(edge?[edge]:[]),...row()],ids(row()),options),/Outer cut|inside/);
 const other=row().map(o=>{const c=circleInfo(o);return roundMark('other'+o.id,c.cx,c.cy+15,1,{layer:'holes'});});assert.throws(()=>analyzeStitchRoute([rounded(),...row(),...other],ids([...row(),...other]),options),/rows|components|branches|loops/);
 assert.throws(()=>previewRoutedSpacing(objects,ids(objects),5,{...options,routeConfirmed:false}),/Check/);const interior=[...row(),roundMark('inside',30,30,1,{layer:'holes'})];assert.throws(()=>analyzeStitchRoute([rounded(),...interior],ids(interior),options),/internal row/);
});
test('Collapsed/split offsets, invalid margins, edge contact and internal-cut collisions reject',()=>{
 const objects=[rounded(),...row()];for(const insetMm of [0,-1,NaN,101,.4,40])assert.throws(()=>previewRoutedSpacing(objects,ids(objects),5,{...options,insetMm}),/inset|Inset|piece|radius/);
 const points=[[0,0],[20,0],[20,8],[30,8],[30,0],[50,0],[50,20],[30,20],[30,12],[20,12],[20,20],[0,20]],neck=refresh({...markHost(),cmds:points.map((p,i)=>[i?'L':'M',...p]).concat([['Z']])}),holes=[5,10,15].map((x,i)=>roundMark('n'+i,x,5,1,{layer:'holes'}));assert.throws(()=>analyzeStitchRoute([neck,...holes],ids(holes),{...options,insetMm:3}),/splits/);
 const slot={...markHost('slot',18,3,6,2),layer:'inner'};assert.throws(()=>previewRoutedSpacing([...objects,slot],ids(objects),5,options),/internal cut/);
});
test('Inset seams pair across pages with shared counts and serializable settings',()=>{
 const objects=[rounded(),...row()],page=()=>({format:'pattern-laser-project',version:1,fileName:'generated.pdf',pageInfo:{width:90,height:70,number:1},scale:1,raw:objects,objects:structuredClone(objects),exportLayers:['cut','holes','inner'],conversionMode:'vector'}),state=freshSeamAssembly();state.activeKey='A';putSeamPage(state,'A',page());putSeamPage(state,'B',page());
 const slot=key=>({pageKey:key,ids:ids(objects),holeIds:ids(objects),options}),p=previewSeamAssembly(state,slot('A'),slot('B'),5),r=applySeamAssembly(state,p);assert.equal(r.link.a.holeIds.length,r.link.b.holeIds.length);assert.equal(r.link.a.options.insetMm,4);for(const p of r.state.pages){checkMargin(p.project.objects.filter(o=>o.layer==='holes'),p.project.objects[0],4);}assert.deepEqual(auditSeamAssembly(r.state,r.state.pages[0].project),[]);
});
console.log(`${count} edge inset checks passed.`);
