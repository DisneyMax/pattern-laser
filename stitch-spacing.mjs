import {stitchRouteKey,previewRoutedSpacing,applyRoutedSpacing} from './stitch-routes.mjs';
import {circleInfo,refresh} from './geometry.mjs';
const stitchMedian=a=>{const b=[...a].sort((x,y)=>x-y);return (b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2;};
export const stitchSpacingKey=stitchRouteKey;
export function analyzeStitchRow(objects,ids,{scale=1,holeDiameter=null}={}){
 if(!Number.isFinite(scale)||scale<=0)throw new Error('Calibrate to a positive output scale first.');
 if(holeDiameter!==null&&(!Number.isFinite(holeDiameter)||holeDiameter<.25||holeDiameter>5))throw new Error('Choose a hole diameter from 0.25 to 5 mm.');
 const selectedIds=new Set(ids),chosen=objects.filter(o=>selectedIds.has(o.id));
 const generatedPair=chosen.length===2&&chosen[0].stitchSpacing?.id&&chosen.every(o=>o.stitchSpacing?.id===chosen[0].stitchSpacing.id);
 if((chosen.length<3&&!generatedPair)||chosen.length!==selectedIds.size)throw new Error('Select at least three round Stitch holes in one straight row.');
 if(chosen.length>1500)throw new Error('Select a smaller row (maximum 1500 holes).');
 const marks=chosen.map(o=>{const c=circleInfo(o,{maxDiameter:10});if(o.layer!=='holes'||!o.closed||o.clipped||o.outsideClip||o.dash?.length||o.alpha<.7||!c)throw new Error('Use only confirmed, unclipped round Stitch holes. Hardware and other paths are not eligible.');return {o,x:c.cx,y:c.cy,d:c.r*2};});
 const sizes=marks.map(m=>m.d);if(Math.max(...sizes)-Math.min(...sizes)>Math.max(.02/scale,Math.min(...sizes)*.05))throw new Error('Select holes with the same source diameter. Mixed sizes are not supported.');
 const xSpan=Math.max(...marks.map(m=>m.x))-Math.min(...marks.map(m=>m.x)),ySpan=Math.max(...marks.map(m=>m.y))-Math.min(...marks.map(m=>m.y));
 marks.sort((a,b)=>xSpan>=ySpan?a.x-b.x||a.y-b.y:a.y-b.y||a.x-b.x);
 const first=marks[0],last=marks.at(-1),length=Math.hypot(last.x-first.x,last.y-first.y);
 if(!(length>0))throw new Error('Overlapping holes: review duplicate paths before changing spacing.');
 const dx=(last.x-first.x)/length,dy=(last.y-first.y)/length,tol=.05/scale;
 for(const m of marks){m.t=(m.x-first.x)*dx+(m.y-first.y)*dy;if(Math.abs((m.x-first.x)*dy-(m.y-first.y)*dx)>tol)throw new Error('This selection curves, turns, or contains multiple rows. Select one straight row.');}
 marks.sort((a,b)=>a.t-b.t);
 const gaps=marks.slice(1).map((m,i)=>m.t-marks[i].t),diameter=stitchMedian(sizes),effectiveDiameter=holeDiameter??diameter*scale;
 if(gaps.some(g=>g*scale<=Math.max(.03,Math.min(...sizes)*scale*.1)))throw new Error('Overlapping holes: review duplicate paths before changing spacing.');
 const pitch=stitchMedian(gaps);if(gaps.some(g=>g>pitch*1.75+tol))throw new Error('The row has a large gap. Select a continuous row and review missing holes first.');
 for(const o of objects){if(selectedIds.has(o.id)||!['holes','hardware','unassigned'].includes(o.layer))continue;const c=circleInfo(o,{maxDiameter:10});if(!c)continue;const t=(c.cx-first.x)*dx+(c.cy-first.y)*dy,off=Math.abs((c.cx-first.x)*dy-(c.cy-first.y)*dx);if(t>=-tol&&t<=length+tol&&off<=tol)throw new Error('The row contains an unselected round mark. Select all its holes and resolve duplicates first.');}
 return {marks,first,last,dx,dy,lengthMm:length*scale,currentSpacingMm:pitch*scale,diameterMm:diameter*scale,effectiveDiameterMm:effectiveDiameter};
}
export function previewStitchSpacing(objects,ids,requestedMm,options={scale:1}){
 if(options.routeMode&&options.routeMode!=='straight')return previewRoutedSpacing(objects,ids,requestedMm,options);
 const row=analyzeStitchRow(objects,ids,options),{scale=1,holeDiameter=null}=options;
 if(!Number.isFinite(requestedMm)||requestedMm<=0)throw new Error('Enter a positive spacing in millimetres.');
 const ratio=row.lengthMm/requestedMm;if(!Number.isFinite(ratio)||ratio>1499)throw new Error('That spacing would exceed the 1500-hole row limit.');
 const choices=[...new Set([Math.max(1,Math.floor(ratio)),Math.max(1,Math.ceil(ratio))])];choices.sort((a,b)=>Math.abs(row.lengthMm/a-requestedMm)-Math.abs(row.lengthMm/b-requestedMm)||a-b);
 const intervals=choices[0],actualMm=row.lengthMm/intervals,count=intervals+1;
 if(actualMm<=row.effectiveDiameterMm+.000001)throw new Error('The proposed holes would touch or overlap. Increase spacing or reduce hole diameter.');
 if(objects.length-row.marks.length+count>30000)throw new Error('The resulting page would exceed the geometry limit.');
 const chosenIds=new Set(ids);let serial=1;while(objects.some(o=>o.id.startsWith('sp_'+serial+'_')))serial++;const editId='sp_'+serial;
 const meta={id:editId,requestedMm,actualMm,scaleAtEdit:scale,beforeCount:row.marks.length,afterCount:count,endpoints:[[row.first.x,row.first.y],[row.last.x,row.last.y]],sourceIds:row.marks.map(m=>m.o.id)};
 const template=row.first.o,sourceIds=[...new Set(row.marks.flatMap(m=>m.o.sourceIds))];
 if(JSON.stringify([meta,sourceIds]).length*count>20000000||template.cmds.length*count>500000)throw new Error('This row would create too much project data. Select a smaller row.');
 const proposed=Array.from({length:count},(_,i)=>{const x=i===intervals?row.last.x:row.first.x+(row.last.x-row.first.x)*i/intervals,y=i===intervals?row.last.y:row.first.y+(row.last.y-row.first.y)*i/intervals;
  const cmds=template.cmds.map(c=>[c[0],...c.slice(1).map((v,j)=>v+(j%2?y-row.first.y:x-row.first.x))]);return refresh({...structuredClone(template),id:editId+'_'+i,cmds,sourceIds,layer:'holes',manualLayer:'holes',autoRole:'stitch',omissionCandidate:false,reason:'Stitch spacing explicitly adjusted; endpoints fixed',stitchSpacing:meta});});
 const centers=proposed.map(p=>circleInfo(p,{maxDiameter:10}));
 for(const o of objects){if(chosenIds.has(o.id)||!['holes','hardware'].includes(o.layer))continue;const c=circleInfo(o,{maxDiameter:10});if(!c)continue;const otherDiameter=o.layer==='holes'&&holeDiameter!==null?holeDiameter:c.r*2*scale;if(centers.some(center=>Math.hypot(center.cx-c.cx,center.cy-c.cy)*scale<=(row.effectiveDiameterMm+otherDiameter)/2+.000001))throw new Error('Proposed holes overlap an unselected hole or hardware mark. Adjust the selection or spacing.');}
 return {beforeKey:stitchSpacingKey(objects,ids,{scale,holeDiameter}),ids:[...chosenIds],objects:proposed,requestedMm,scale,holeDiameter,meta,summary:`Requested ${requestedMm.toFixed(2)} mm · actual ${actualMm.toFixed(2)} mm · ${row.marks.length} → ${count} holes. Endpoints fixed; diameter unchanged.`};
}
export function applyStitchSpacing(objects,preview,options={scale:1,holeDiameter:null}){
 if(preview?.kind==='route')return applyRoutedSpacing(objects,preview,options);
 if(!preview||preview.beforeKey!==stitchSpacingKey(objects,preview.ids,options))throw new Error('The pattern, selection, scale or diameter changed. Preview spacing again.');
 // Recompute from validated source data; caller-supplied replacement geometry is never trusted.
 const checked=previewStitchSpacing(objects,preview.ids,preview.requestedMm,options),ids=new Set(checked.ids);
 return [...objects.filter(o=>!ids.has(o.id)),...checked.objects];
}
export function stitchSpacingEdits(objects,scale=1){return [...new Map(objects.filter(o=>o.stitchSpacing).map(o=>[o.stitchSpacing.id,o.stitchSpacing])).values()].map(edit=>({...edit,currentSpacingMm:edit.actualMm*scale/edit.scaleAtEdit,...(['edge','combined'].includes(edit.routeMode)?{currentInsetMm:edit.insetMm*scale/edit.scaleAtEdit}:{}),currentSectionSpacings:edit.sectionSpacings?.map(n=>n*scale/edit.scaleAtEdit)}));}
