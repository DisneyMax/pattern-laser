import {circleInfo,refresh} from './geometry.mjs';
import ClipperLib from 'clipper-lib';
const srDist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const srMedian=a=>{const v=[...a].sort((x,y)=>x-y);return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2;};
export function stitchRouteKey(objects,ids,o={}){const mode=o.routeMode||'straight';return JSON.stringify([objects,[...ids].sort(),o.scale??1,o.holeDiameter??null,mode,...(mode==='straight'?[]:[o.anchorIds??null,o.startId||'',!!o.reverse,!!o.routeConfirmed]),...(['edge','combined'].includes(mode)?[o.edgeId||'',o.insetMm]:[])]);}
function srPolyline(points){if(!Array.isArray(points)||points.length>10000||points.some(p=>!Array.isArray(p)||p.length!==2||p.some(n=>!Number.isFinite(n)||Math.abs(n)>1e6)))throw Error('Route geometry is invalid or too complex. Select a shorter stitching guide.');const clean=points.filter((p,i)=>!i||srDist(p,points[i-1])>1e-9);if(clean.length<2)throw Error('The stitching route has no length.');let total=0;const lengths=[0];for(let i=1;i<clean.length;i++){total+=srDist(clean[i-1],clean[i]);lengths.push(total);}return {points:clean,lengths,total};}
function srAt(path,t){t=Math.max(0,Math.min(path.total,t));let lo=1,hi=path.points.length-1;while(lo<hi){const m=(lo+hi)>>1;if(path.lengths[m]<t)lo=m+1;else hi=m;}const i=lo,a=path.points[i-1],b=path.points[i],u=(t-path.lengths[i-1])/(path.lengths[i]-path.lengths[i-1]);return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];}
function srProject(path,p){let best={distance:Infinity,t:0};for(let i=1;i<path.points.length;i++){const a=path.points[i-1],b=path.points[i],dx=b[0]-a[0],dy=b[1]-a[1],q=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy))),point=[a[0]+q*dx,a[1]+q*dy],distance=srDist(point,p);if(distance<best.distance-1e-9)best={distance,t:path.lengths[i-1]+q*(path.lengths[i]-path.lengths[i-1])};}return best;}
function srSlice(path,a,b){return srPolyline([srAt(path,a),...path.points.filter((p,i)=>path.lengths[i]>a+1e-8&&path.lengths[i]<b-1e-8),srAt(path,b)]).points;}
function srBezier(a,b,c,d,tol,out,depth=0){const line=srDist(a,d),flat=p=>line?Math.abs((d[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(d[1]-a[1]))/line:srDist(p,a);if(depth>=14||Math.max(flat(b),flat(c))<=tol){out.push(d);return;}const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ab=mid(a,b),bc=mid(b,c),cd=mid(c,d),abc=mid(ab,bc),bcd=mid(bc,cd),m=mid(abc,bcd);srBezier(a,ab,abc,m,tol,out,depth+1);srBezier(m,bcd,cd,d,tol,out,depth+1);if(out.length>10000)throw Error('Choose a shorter stitching guide.');}
function srGuide(cmds,tol){const out=[];let current,start;for(const c of cmds){if(c[0]==='M'){if(out.length)throw Error('Select a guide with one continuous subpath.');current=[c[1],c[2]];start=current;out.push(current);}else if(c[0]==='L'){current=[c[1],c[2]];out.push(current);}else if(c[0]==='C'){const end=[c[5],c[6]];srBezier(current,[c[1],c[2]],[c[3],c[4]],end,tol,out);current=end;}else if(c[0]==='Q'){const q=[c[1],c[2]],end=[c[3],c[4]],b=current.map((x,i)=>x+(q[i]-x)*2/3),d=end.map((x,i)=>x+(q[i]-x)*2/3);srBezier(current,b,d,end,tol,out);current=end;}else if(c[0]==='Z'){out.push(start);current=start;}else throw Error('Unsupported stitching-guide command.');}return srPolyline(out);}
function srOrder(marks,closed){const graph=marks.map(()=>[]),nearest=marks.map((a,i)=>Math.min(...marks.filter((b,j)=>i!==j).map(b=>srDist(a.p,b.p))));for(let i=0;i<marks.length;i++)for(let j=i+1;j<marks.length;j++){const d=srDist(marks[i].p,marks[j].p);if(d<Math.min(marks[i].d,marks[j].d)*.1)throw Error('Resolve overlapping hole copies before routing.');if(d<=1.4*Math.min(nearest[i],nearest[j])+1e-8){graph[i].push(j);graph[j].push(i);}}
 if(graph.some(g=>g.length>2||!g.length))throw Error('Ambiguous branches, gaps or competing rows. Select one route or supply a stitching guide.');const ends=graph.map((g,i)=>g.length===1?i:-1).filter(i=>i>=0);if(closed?ends.length!==0:ends.length!==2)throw Error(closed?'This selection is not one closed loop.':'This selection loops or has several components. Choose Closed loop or supply a guide.');
 const start=(closed?marks.map((m,i)=>i):ends).sort((i,j)=>marks[i].p[0]-marks[j].p[0]||marks[i].p[1]-marks[j].p[1]||marks[i].o.id.localeCompare(marks[j].o.id))[0],order=[];let current=start,previous=-1;
 while(!order.includes(current)){order.push(current);const next=graph[current].filter(i=>i!==previous).sort((i,j)=>marks[i].o.id.localeCompare(marks[j].o.id))[0];previous=current;current=next;if(current===undefined)break;}
 if(order.length!==marks.length)throw Error('Selection contains disconnected stitching rows. Narrow it or select a guide.');return order.map(i=>marks[i]);}
function srCorners(marks,closed){return marks.filter((m,i)=>{if(!closed&&(i===0||i===marks.length-1))return false;const a=marks[(i-1+marks.length)%marks.length].p,b=marks[(i+1)%marks.length].p,u=[m.p[0]-a[0],m.p[1]-a[1]],v=[b[0]-m.p[0],b[1]-m.p[1]];return (u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v))<Math.cos(35*Math.PI/180);}).map(m=>m.o.id);}
function srFit(marks,closed,corners,tol){
 const out=[marks[0].p],n=marks.length,straight=new Set();
 for(let i=closed?0:1;i<(closed?n:n-1);i++){
  const a=marks[(i-1+n)%n].p,b=marks[i].p,c=marks[(i+1)%n].p,dx=c[0]-a[0],dy=c[1]-a[1],length=srDist(a,c);
  const projection=(b[0]-a[0])*dx+(b[1]-a[1])*dy;
  if(length&&projection>0&&projection<length*length&&Math.abs(dx*(b[1]-a[1])-dy*(b[0]-a[0]))/length<=tol){straight.add((i-1+n)%n);straight.add(i);}
 }
 // Limit each coordinate independently: a centered tangent can pull a flat
 // stitch row sideways before a bend. Harmonic slopes preserve flat runs and
 // cannot invent extrema beyond the neighboring hole centers.
 const tangent=(point,neighbor,other,edge)=>{
  const outgoing=neighbor.p.map((x,j)=>x-point.p[j]);
  if(edge||corners.includes(point.o.id))return outgoing;
  return outgoing.map((v,j)=>{const incoming=point.p[j]-other.p[j];return incoming*v>0?2*incoming*v/(incoming+v):0;});
 };
 for(let i=0;i<(closed?n:n-1);i++){
  const a=marks[i],b=marks[(i+1)%n],prev=marks[(i-1+n)%n],next=marks[(i+2)%n],span=srDist(a.p,b.p);
  if(straight.has(i)){out.push(b.p);continue;}
  const limit=v=>{const len=Math.hypot(...v);return len?v.map(x=>x*Math.min(1,span/len)):v;};
  const va=limit(tangent(a,b,prev,!closed&&i===0)),vb=limit(tangent(b,a,next,!closed&&i+1===n-1));
  srBezier(a.p,a.p.map((x,j)=>x+va[j]/3),b.p.map((x,j)=>x+vb[j]/3),b.p,tol,out);
 }
 return srPolyline(out);
}
// Offsets use integer polygon clipping; source curves are flattened adaptively
// in final millimetres. No cut commands or original source holes are modified.
function srEdgeRoute(objects,marks,{edgeId,insetMm,scale,startId}){
 if(marks.length<3)throw Error('Edge inset needs at least three holes to identify the open edge section.');
 if(!Number.isFinite(insetMm)||insetMm<=0||insetMm>100)throw Error('Enter an edge inset greater than 0 and at most 100 mm.');
 const edge=objects.find(o=>o.id===edgeId);
 if(!edge||edge.layer!=='cut'||!edge.closed||edge.clipped||edge.outsideClip||edge.dash?.length)throw Error('Choose one closed, unclipped Outer cut as the edge.');
 const flattened=srGuide(edge.cmds,.003/scale),boundary=srPolyline([...flattened.points,flattened.points[0]]),unit=100000*Math.max(1,scale);
 if(boundary.points.some(p=>p.some(v=>Math.abs(v)*unit>1e14)))throw Error('The edge exceeds the inset precision range. Reduce output scale.');
 const toInt=p=>({X:Math.round(p[0]*unit),Y:Math.round(p[1]*unit)}),polygon=boundary.points.slice(0,-1).map(toInt);
 if(polygon.length<3||marks.some(m=>ClipperLib.Clipper.PointInPolygon(toInt(m.p),polygon)!==1))throw Error('All selected holes must be inside the chosen outer cut.');
 const margins=marks.map(m=>srProject(boundary,m.p).distance*scale);
 if(Math.max(...margins)-Math.min(...margins)>Math.max(.3,srMedian(margins)*.1))throw Error('This selection includes an internal row or does not follow the cut edge consistently. Select only the edge-following section; use a curve or guide for fold rows.');
 const simple=ClipperLib.Clipper.SimplifyPolygon(polygon,ClipperLib.PolyFillType.pftNonZero);
 if(simple.length!==1||Math.abs(Math.abs(ClipperLib.Clipper.Area(simple[0]))-Math.abs(ClipperLib.Clipper.Area(polygon)))>unit)throw Error('Resolve self-intersections in the outer cut before offsetting.');
 const offset=new ClipperLib.ClipperOffset(2,.002/scale*unit),result=[];
 offset.AddPath(polygon,ClipperLib.JoinType.jtRound,ClipperLib.EndType.etClosedPolygon);offset.Execute(result,-insetMm/scale*unit);
 if(result.length!==1)throw Error(result.length?'This inset splits the piece into multiple regions. Reduce the inset.':'This inset removes the entire piece. Reduce the inset.');
 const points=result[0].map(p=>[p.X/unit,p.Y/unit]);points.push(points[0]);let ring=srPolyline(points);
 marks=srOrder(marks,false);
 if(marks.at(-1).o.id===startId)marks.reverse();
 const projections=marks.map(m=>srProject(ring,m.p));
 if(projections.some(p=>p.distance*scale>Math.max(10,insetMm)))throw Error('The selected row is too far from this inset. Check the outer cut and inset.');
 const forward=projections.slice(1).reduce((s,p,i)=>s+(p.t-projections[i].t+ring.total)%ring.total,0),backward=projections.slice(1).reduce((s,p,i)=>s+(projections[i].t-p.t+ring.total)%ring.total,0);
 if(backward<forward){ring=srPolyline([...ring.points].reverse());}
 const projected=marks.map(m=>srProject(ring,m.p));let length=0;for(let i=1;i<projected.length;i++){const gap=(projected[i].t-projected[i-1].t+ring.total)%ring.total;if(gap*scale<.001)throw Error('Several holes project onto the same inset position. Narrow the selection.');length+=gap;}
 if(length>=ring.total-1e-7)throw Error('The selected holes do not follow one open edge section. Select one continuous row.');
 const start=projected[0].t,rotated=srPolyline([...srSlice(ring,start,ring.total),...(start>1e-8?srSlice(ring,0,start).slice(1):[])]),path=srPolyline(srSlice(rotated,0,length));
 let t=0;marks=marks.map((m,i)=>{if(i)t+=(projected[i].t-projected[i-1].t+ring.total)%ring.total;const p=srAt(path,t);return {...m,p,x:p[0],y:p[1]};});
 return {path,marks,edge,boundary};
}
function srValidateCombined(def){
 if(!def||!Array.isArray(def.straight)||def.straight.length!==2||!Array.isArray(def.edgePoints)||def.edgePoints.length<3||def.edgePoints.length>1500)throw Error('Invalid saved combined route.');
 srPolyline(def.straight);srPolyline(def.edgePoints);
}
function srCombinedRoute(objects,marks,options){
 const {scale,edgeId,startId}=options,saved=marks[0].o.stitchSpacing;
 const reuse=saved?.routeMode==='combined'&&saved.afterCount===marks.length&&marks.every(m=>m.o.stitchSpacing?.id===saved.id);
 let definition,ordered;
 if(reuse){srValidateCombined(saved.combinedDefinition);definition=structuredClone(saved.combinedDefinition);const savedPath=srPolyline(saved.routePoints);ordered=marks.map(m=>({...m,t:srProject(savedPath,m.p).t})).sort((a,b)=>a.t-b.t);}
 else{
  ordered=srOrder(marks,false);const edge=objects.find(o=>o.id===edgeId);
  if(!edge||edge.layer!=='cut'||!edge.closed||edge.clipped||edge.outsideClip)throw Error('Choose one closed, unclipped Outer cut as the edge.');
  const boundary=srGuide(edge.cmds,.003/scale),marginById=new Map(marks.map(m=>[m.o.id,srProject(boundary,m.p).distance*scale]));let candidate=null;
  for(const direction of [ordered,[...ordered].reverse()])for(let split=3;split<=direction.length-3;split++){
   const internal=direction.slice(0,split),following=direction.slice(split),line=srPolyline([internal[0].p,internal.at(-1).p]);
   if(internal.some(m=>srProject(line,m.p).distance*scale>.05))continue;
   const margins=following.map(m=>marginById.get(m.o.id)),median=srMedian(margins);
   if(Math.max(...margins)-Math.min(...margins)>Math.max(.3,median*.1)||!internal.some(m=>marginById.get(m.o.id)>median+Math.max(.5,median*.2)))continue;
   if(!candidate||split>candidate.split)candidate={straight:[internal[0].p,internal.at(-1).p],edgePoints:following.map(m=>m.p),split};
  }
  if(!candidate)throw Error('Select one internal straight row joined to one edge-following section (at least three holes in each). For an entirely outer-edge row, use Follow cut edge.');
  definition={straight:candidate.straight,edgePoints:candidate.edgePoints};
 }
 const references=definition.edgePoints.map((p,i)=>({...marks[0],p,x:p[0],y:p[1],o:{...marks[0].o,id:'combined_ref_'+i}}));
 const edgeData=srEdgeRoute(objects,references,{...options,startId:references[0].o.id}),straight=srPolyline(definition.straight),a=straight.points.at(-1),u=straight.points[0].map((v,i)=>(a[i]-v)/straight.total),normal=[-u[1],u[0]];
 let bridge=null,edgePath;
 // The inset can move relative to the fold row. Find a nearby join with
 // forward tangents, then constrain the bridge in the straight row's frame.
 const maxAdvance=Math.min(edgeData.path.total*.4,srMedian(definition.edgePoints.slice(1).map((p,i)=>srDist(p,definition.edgePoints[i]))));
 const step=Math.max(.2/scale,maxAdvance/64);
 for(let advance=0;advance<=maxAdvance+1e-8;advance+=step){
  edgePath=srPolyline(srSlice(edgeData.path,advance,edgeData.path.total));const b=edgePath.points[0],after=srAt(edgePath,Math.min(.05/scale,edgePath.total)),length=srDist(b,after),tangent=after.map((v,i)=>(v-b[i])/length),chord=b.map((v,i)=>v-a[i]),x=chord[0]*u[0]+chord[1]*u[1],y=chord[0]*normal[0]+chord[1]*normal[1],tx=tangent[0]*u[0]+tangent[1]*u[1],ty=tangent[0]*normal[0]+tangent[1]*normal[1];
  if(srDist(a,b)<.003/scale&&tx>.99){bridge=[a,b];break;}
  if(x<=.001/scale||tx<-.01||y*ty< -1e-8||Math.abs(y)<1e-8&&Math.abs(ty)>.01)continue;
  const handle=Math.hypot(x,y)/3,ha=Math.min(handle,x/3),hb=Math.min(handle,Math.abs(ty)>1e-8?Math.abs(y/ty)*.8:handle,tx>1e-8?(x-ha)/tx:handle),points=[a];
  if(hb<handle*.25)continue;
  srBezier(a,a.map((v,i)=>v+u[i]*ha),b.map((v,i)=>v-tangent[i]*hb),b,.003/scale,points);bridge=points;break;
 }
 if(!bridge)throw Error('This inset cannot join the straight row smoothly. Change the inset or use a stitching guide.');
 let path=srPolyline([...straight.points,...bridge.slice(1),...edgePath.points.slice(1)]);
 const preferred=marks.find(m=>m.o.id===startId)||ordered[0];
 if(srDist(preferred.p,path.points.at(-1))<srDist(preferred.p,path.points[0]))path=srPolyline([...path.points].reverse());
 marks=marks.map(m=>{const t=srProject(path,m.p).t,p=srAt(path,t);return {...m,p,x:p[0],y:p[1],t};}).sort((a,b)=>a.t-b.t);
 return {...edgeData,path,marks,combinedDefinition:definition,transition:[a,edgePath.points[0]]};
}
export function analyzeStitchRoute(objects,ids,options={}){
 const {scale=1,holeDiameter=null,routeMode='curve',reverse=false,startId='',anchorIds=null}=options;if(!['straight','curve','loop','guide','edge','combined'].includes(routeMode))throw Error('Choose a supported stitching route.');if(!Number.isFinite(scale)||scale<=0)throw Error('Choose a positive output scale.');if(holeDiameter!==null&&(!Number.isFinite(holeDiameter)||holeDiameter<.25||holeDiameter>5))throw Error('Choose a hole diameter from 0.25 to 5 mm.');
 const selection=new Set(ids),all=objects.filter(o=>selection.has(o.id)),chosen=all.filter(o=>o.layer==='holes'),guides=all.filter(o=>o.layer!=='holes');if(all.length!==selection.size||chosen.length<3&&!(chosen.length===2&&chosen.every(o=>o.stitchSpacing)))throw Error('Select at least three confirmed round Stitch holes.');if(chosen.length>1500)throw Error('Maximum 1500 selected holes.');if(routeMode==='guide'?guides.length!==1:guides.length)throw Error('Guide mode needs exactly one non-hole guide; other modes need only Stitch holes.');
 let marks=chosen.map(o=>{const c=circleInfo(o,{maxDiameter:10});if(!c||!o.closed||o.clipped||o.outsideClip||o.dash?.length||o.alpha<.7)throw Error('Use compatible, unclipped round Stitch holes.');return {o,p:[c.cx,c.cy],x:c.cx,y:c.cy,d:c.r*2};});const sizes=marks.map(m=>m.d);if(Math.max(...sizes)-Math.min(...sizes)>Math.max(.02/scale,Math.min(...sizes)*.05))throw Error('Mixed hole diameters need separate edits.');
 let closed=routeMode==='loop'||routeMode==='guide'&&guides[0].closed,path,edgeData,approximate=routeMode==='curve'||routeMode==='loop'||routeMode==='combined';const saved=marks[0].o.stitchSpacing;
 if(routeMode==='straight'){const axis=Math.max(...marks.map(m=>m.x))-Math.min(...marks.map(m=>m.x))>=Math.max(...marks.map(m=>m.y))-Math.min(...marks.map(m=>m.y))?'x':'y';marks.sort((a,b)=>a[axis]-b[axis]);path=srPolyline([marks[0].p,marks.at(-1).p]);if(marks.some(m=>srProject(path,m.p).distance*scale>.05))throw Error('Choose a curve or guide route for this selection.');}
 else if(routeMode==='edge'||routeMode==='combined'){
  edgeData=(routeMode==='combined'?srCombinedRoute:srEdgeRoute)(objects,marks,{...options,scale});({path,marks}=edgeData);
  if(options.insetMm<=(holeDiameter??srMedian(sizes)*scale)/2+.003)throw Error('Inset must exceed the hole radius so the holes clear the cut edge.');
 }
 else if(routeMode==='guide'){
  const guide=guides[0];if(guide.clipped||guide.outsideClip)throw Error('Use an unclipped stitching guide.');path=srGuide(guide.cmds,.01/scale);marks.forEach(m=>{const p=srProject(path,m.p);if(p.distance*scale>.15)throw Error('Holes do not follow this guide. Select the stitching line, not the outer cut edge.');m.t=p.t;});marks.sort((a,b)=>a.t-b.t);if(closed){const start=marks.find(m=>m.o.id===startId)||marks[0],t=start.t;if(t>1e-8&&t<path.total-1e-8)path=srPolyline([...srSlice(path,t,path.total),...srSlice(path,0,t).slice(1)]);const i=marks.indexOf(start);marks=[...marks.slice(i),...marks.slice(0,i)];path.points[0]=start.p;path.points[path.points.length-1]=start.p;path=srPolyline(path.points);}else{path=srPolyline(srSlice(path,marks[0].t,marks.at(-1).t));path.points[0]=marks[0].p;path.points[path.points.length-1]=marks.at(-1).p;path=srPolyline(path.points);}
 }
 else if(saved?.routePoints&&saved.closed===closed&&marks.every(m=>m.o.stitchSpacing?.id===saved.id)&&marks.length===saved.afterCount){path=srPolyline(saved.routePoints);marks.sort((a,b)=>srProject(path,a.p).t-srProject(path,b.p).t);}
 else{marks=srOrder(marks,closed);if(closed&&startId){const i=marks.findIndex(m=>m.o.id===startId);if(i>=0)marks=[...marks.slice(i),...marks.slice(0,i)];}path=srFit(marks,closed,anchorIds===null?srCorners(marks,closed):anchorIds,.01/scale);}
 if(closed&&routeMode!=='guide'&&startId){const start=marks.find(m=>m.o.id===startId);if(start){const t=srProject(path,start.p).t;if(t>1e-8&&t<path.total-1e-8)path=srPolyline([...srSlice(path,t,path.total),...srSlice(path,0,t).slice(1)]);marks.sort((a,b)=>srProject(path,a.p).t-srProject(path,b.p).t);}}
 if(reverse){path=srPolyline([...path.points].reverse());marks=closed?[marks[0],...marks.slice(1).reverse()]:[...marks].reverse();}
 const reusePins=saved?.routePoints&&saved.closed===closed&&marks.length===saved.afterCount&&marks.every(m=>m.o.stitchSpacing?.id===saved.id)&&Array.isArray(saved.pinPositions),cornerIds=['edge','combined'].includes(routeMode)?[]:reusePins?marks.filter(m=>saved.pinPositions.some(p=>srDist(p,m.p)<1e-7)).map(m=>m.o.id):srCorners(marks,closed),pins=['edge','combined'].includes(routeMode)?[]:anchorIds===null?cornerIds:anchorIds;if(pins.some(id=>!chosen.some(o=>o.id===id)))throw Error('Corner anchors changed. Select the route again.');
 const anchorMarks=marks.filter((m,i)=>i===0||!closed&&i===marks.length-1||pins.includes(m.o.id));let anchors=anchorMarks.map(m=>({id:m.o.id,p:m.p,t:srProject(path,m.p).t})).sort((a,b)=>a.t-b.t);anchors[0].t=0;if(!closed)anchors.at(-1).t=path.total;else anchors.push({id:anchors[0].id,p:anchors[0].p,t:path.total});
 if(routeMode==='guide'){const pinned=[];for(let i=1;i<anchors.length;i++){const section=srSlice(path,anchors[i-1].t,anchors[i].t);section[0]=anchors[i-1].p;section[section.length-1]=anchors[i].p;pinned.push(...(i===1?section:section.slice(1)));}path=srPolyline(pinned);for(let i=0;i<anchors.length;i++)anchors[i].t=i===anchors.length-1?path.total:srProject(path,anchors[i].p).t;}
 const segments=anchors.slice(1).map((a,i)=>({length:(a.t-anchors[i].t)*scale,from:anchors[i],to:a}));if(segments.some(s=>s.length<=.001))throw Error('Duplicate or ambiguous anchors. Resolve overlapping holes first.');
 for(const o of objects){if(selection.has(o.id)||!['holes','hardware','unassigned'].includes(o.layer))continue;const c=circleInfo(o,{maxDiameter:10});if(c&&srProject(path,[c.cx,c.cy]).distance*scale<=.05)throw Error('The route contains an unselected round mark. Include its holes and resolve duplicates.');}
 const distances=marks.map(m=>srProject(path,m.p).t),gaps=distances.slice(1).map((t,i)=>Math.abs(t-distances[i])*scale);if(closed)gaps.push((path.total-distances.at(-1)+distances[0])*scale);
 return {marks,first:marks[0],last:marks.at(-1),path,route:path.points,closed,approximate,cornerIds,pinIds:pins,anchorIds:anchors.slice(0,closed?-1:undefined).map(a=>a.id),anchors,segments,lengthMm:path.total*scale,currentSpacingMm:srMedian(gaps),diameterMm:srMedian(sizes)*scale,effectiveDiameterMm:holeDiameter??srMedian(sizes)*scale,guideId:guides[0]?.id,edgeData,transition:edgeData?.transition,options};
}
function srIntervals(length,p,min=1){const ratio=length/p;if(!Number.isFinite(ratio)||ratio>1500)throw Error('Requested spacing exceeds the hole limit.');return [...new Set([Math.max(min,Math.floor(ratio)),Math.max(min,Math.ceil(ratio))])].sort((a,b)=>Math.abs(length/a-p)-Math.abs(length/b-p)||a-b)[0];}
export function previewRoutedSpacing(objects,ids,pitch,options={},intervals=null,linkId=null){
 const row=analyzeStitchRoute(objects,ids,options),{scale=1,holeDiameter=null}=options;if(!Number.isFinite(pitch)||pitch<=0)throw Error('Enter positive spacing in millimetres.');if((options.routeMode||'curve')!=='straight'&&!options.routeConfirmed)throw Error('Check the visible route, start and corner anchors before previewing.');
 const counts=intervals||row.segments.map(s=>srIntervals(s.length,pitch,row.closed&&row.segments.length===1?3:1));if(counts.length!==row.segments.length||counts.some(n=>!Number.isInteger(n)||n<1))throw Error('Invalid matching-seam interval counts.');const total=counts.reduce((a,b)=>a+b,0)+(row.closed?0:1);if(total>1500||objects.length-row.marks.length+total>30000)throw Error('Result exceeds the geometry limit.');
 const positions=[];for(const [i,s]of row.segments.entries()){const k=counts[i];for(let j=0;j<k;j++)positions.push(j===0?s.from.p:srAt(row.path,s.from.t+(s.to.t-s.from.t)*j/k));}if(!row.closed)positions.push(row.anchors.at(-1).p);
 if(row.edgeData){
  if(total<3)throw Error('Edge inset needs at least three resulting holes. Reduce the requested spacing.');
  const radius=row.effectiveDiameterMm/2,outer=row.edgeData.boundary.points.map(p=>({X:Math.round(p[0]*100000),Y:Math.round(p[1]*100000)})),obstacles=objects.filter(o=>o.layer==='inner').map(o=>({path:srGuide(o.cmds,.003/scale),closed:o.closed}));
  for(const p of positions){
   if(ClipperLib.Clipper.PointInPolygon({X:Math.round(p[0]*100000),Y:Math.round(p[1]*100000)},outer)!==1||srProject(row.edgeData.boundary,p).distance*scale<=radius+.001)throw Error('An inset hole would cross or touch the cut edge. Increase inset or reduce diameter.');
   for(const obstacle of obstacles){const polygon=obstacle.closed?obstacle.path.points.map(q=>({X:Math.round(q[0]*100000),Y:Math.round(q[1]*100000)})):null;
    if(srProject(obstacle.path,p).distance*scale<=radius+.001||polygon&&ClipperLib.Clipper.PointInPolygon({X:Math.round(p[0]*100000),Y:Math.round(p[1]*100000)},polygon)!==0)throw Error('An inset hole would cross an internal cut. Change the inset or selection.');
   }
  }
 }
 for(let i=0;i<positions.length;i++)for(let j=i+1;j<positions.length;j++)if(srDist(positions[i],positions[j])*scale<=row.effectiveDiameterMm+1e-6)throw Error('Proposed holes touch or overlap around this route. Increase spacing or reduce diameter.');
 const holeIds=new Set(row.marks.map(m=>m.o.id));for(const o of objects){if(holeIds.has(o.id)||!['holes','hardware'].includes(o.layer))continue;const c=circleInfo(o,{maxDiameter:10});if(c&&positions.some(p=>srDist(p,[c.cx,c.cy])*scale<=(row.effectiveDiameterMm+(o.layer==='holes'&&holeDiameter!==null?holeDiameter:c.r*2*scale))/2+1e-6))throw Error('Proposed holes overlap unselected holes or hardware.');}
 let serial=1;while(objects.some(o=>o.id.startsWith('spr_'+serial+'_')))serial++;const id='spr_'+serial,actuals=row.segments.map((s,i)=>s.length/counts[i]),meta={id,kind:'route',requestedMm:pitch,actualMm:row.lengthMm/counts.reduce((a,b)=>a+b,0),scaleAtEdit:scale,beforeCount:row.marks.length,afterCount:total,closed:row.closed,approximate:row.approximate,routePoints:row.route,anchorPositions:row.anchors.map(a=>a.p),pinPositions:row.marks.filter(m=>row.pinIds.includes(m.o.id)).map(m=>m.p),sectionCounts:counts,sectionSpacings:actuals,sourceIds:[...holeIds],linkId};
 if(row.edgeData){meta.routeMode=options.routeMode;meta.edgeId=options.edgeId;meta.insetMm=options.insetMm;if(row.edgeData.combinedDefinition)meta.combinedDefinition=row.edgeData.combinedDefinition;}
 const template=row.first.o,center=circleInfo(template,{maxDiameter:10}),sourceIds=[...new Set(row.marks.flatMap(m=>m.o.sourceIds))];if(JSON.stringify([meta,sourceIds]).length*total>20000000||template.cmds.length*total>500000)throw Error('Choose a smaller route to keep project data within limits.');
 const proposed=positions.map((p,i)=>refresh({...structuredClone(template),id:id+'_'+i,cmds:template.cmds.map(c=>[c[0],...c.slice(1).map((v,j)=>v+(j%2?p[1]-center.cy:p[0]-center.cx))]),sourceIds,layer:'holes',manualLayer:'holes',autoRole:'stitch',omissionCandidate:false,reason:'Stitch route explicitly redistributed',stitchSpacing:meta}));
 const nextAnchors=row.anchors.slice(0,row.closed?-1:undefined).map(a=>proposed[positions.findIndex(p=>srDist(p,a.p)<1e-7)]?.id).filter(Boolean),nextOptions={...options,anchorIds:nextAnchors,startId:proposed[0].id,reverse:['straight','guide'].includes(options.routeMode)?!!options.reverse:false,routeConfirmed:false};
 return {kind:'route',beforeKey:stitchRouteKey(objects,ids,options),selectionIds:[...ids],ids:[...holeIds],objects:proposed,requestedMm:pitch,options,route:row.route,anchors:row.anchors,transition:row.transition,meta,nextOptions,summary:`Requested ${pitch.toFixed(2)} mm · actual ${Math.min(...actuals).toFixed(2)}–${Math.max(...actuals).toFixed(2)} mm along route · ${row.marks.length} → ${total} holes · ${row.closed?'closed loop; start appears once':row.edgeData?.combinedDefinition?'straight endpoint fixed; edge endpoint on inset':row.edgeData?'endpoints moved onto inset':'endpoints fixed'} · ${row.segments.length} anchored sections.${row.edgeData?' Edge inset '+options.insetMm.toFixed(2)+' mm to hole centers; inspect flattened cut geometry.':''}${row.edgeData?.combinedDefinition?' Internal straight row retained; smooth transition is approximate.':row.approximate?' Fitted hole-center route is approximate.':''}`};
}
export function applyRoutedSpacing(objects,preview,options){if(preview.beforeKey!==stitchRouteKey(objects,preview.selectionIds,options))throw Error('Route or pattern changed. Preview again.');const checked=previewRoutedSpacing(objects,preview.selectionIds,preview.requestedMm,options),ids=new Set(checked.ids);return [...objects.filter(o=>!ids.has(o.id)),...checked.objects];}
export function previewMatchingRoutes(pageA,rowA,pageB,rowB,pitch,linkId){
 const a=analyzeStitchRoute(pageA.objects,rowA.ids,rowA.options),b=analyzeStitchRoute(pageB.objects,rowB.ids,rowB.options);if(a.closed!==b.closed||a.segments.length!==b.segments.length)throw Error('Matching seams need the same open/closed type and corresponding corner-anchor count.');const counts=a.segments.map((s,i)=>srIntervals((s.length+b.segments[i].length)/2,pitch,a.closed&&a.segments.length===1?3:1));
 const pa=previewRoutedSpacing(pageA.objects,rowA.ids,pitch,{...rowA.options,routeConfirmed:true},counts,linkId),pb=previewRoutedSpacing(pageB.objects,rowB.ids,pitch,{...rowB.options,routeConfirmed:true},counts,linkId);if(pageA===pageB){const prefix='sprb_'+String(linkId).replace(/[^a-zA-Z0-9_-]/g,'_'),mapping=new Map(pb.objects.map((o,i)=>[o.id,prefix+'_'+i]));pb.meta={...pb.meta,id:prefix};pb.objects=pb.objects.map(o=>({...o,id:mapping.get(o.id),stitchSpacing:pb.meta}));pb.nextOptions.anchorIds=pb.nextOptions.anchorIds.map(id=>mapping.get(id));pb.nextOptions.startId=mapping.get(pb.nextOptions.startId);for(const x of pa.objects){const cx=circleInfo(x);for(const y of pb.objects){const cy=circleInfo(y),dx=pa.options.holeDiameter??cx.r*2*pageA.scale,dy=pb.options.holeDiameter??cy.r*2*pageA.scale;if(Math.hypot(cx.cx-cy.cx,cx.cy-cy.cy)*pageA.scale<=(dx+dy)/2+1e-6)throw Error('The proposed matching rows overlap on this page.');}}}return {a:pa,b:pb,counts};
}

export function validateStoredStitchData(project){for(const o of project.objects||[]){const m=o.stitchSpacing;if(!m)continue;if(typeof m.id!=='string'||![m.requestedMm,m.actualMm,m.scaleAtEdit].every(n=>Number.isFinite(n)&&n>0)||![m.beforeCount,m.afterCount].every(n=>Number.isInteger(n)&&n>0&&n<=1500))throw Error('Invalid saved stitch-spacing metadata.');if(['edge','combined'].includes(m.routeMode)&&(typeof m.edgeId!=='string'||!Number.isFinite(m.insetMm)||m.insetMm<=0||m.insetMm>100))throw Error('Invalid saved edge inset.');if(m.routeMode==='combined')srValidateCombined(m.combinedDefinition);if(m.routePoints)srPolyline(m.routePoints);if(m.sectionCounts&&(!Array.isArray(m.sectionCounts)||!m.sectionCounts.length||m.sectionCounts.some(n=>!Number.isInteger(n)||n<1||n>1500)))throw Error('Invalid saved corner intervals.');if(m.sectionSpacings&&(!Array.isArray(m.sectionSpacings)||m.sectionSpacings.length!==m.sectionCounts?.length||m.sectionSpacings.some(n=>!Number.isFinite(n)||n<=0)))throw Error('Invalid saved route spacing.');}}
