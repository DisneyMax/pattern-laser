import {refresh} from '../../geometry.mjs';
import {markHost,roundMark} from './fixtures.mjs';
// Generated notch-and-fold geometry; no third-party artwork.
export function combinedFixture(){
 const cut=refresh({...markHost(),cmds:[['M',0,0],['L',80,0],['L',80,50],['C',80,55.522847,75.522847,60,70,60],['L',60,60],['L',60,90],['L',0,90],['Z']]});
 const points=[...Array.from({length:11},(_,i)=>[10+i*6,56]),[74.242641,54.242641],[76,50],[76,44],[76,38],[76,32],[76,26]];
 return [cut,...points.map((p,i)=>roundMark('h'+i,...p,1,{layer:'holes',manualLayer:'holes'}))];
}
