import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createHash} from 'node:crypto';
const repo=new URL('../../',import.meta.url),pdf=new URL('CARD HOLDER YOMMY.pdf',repo),snapshot=new URL('examples/YOMMY_reviewed.pattern.json',repo);
async function fixture({corrupt=false}={}){
 const folder=await fs.mkdtemp(path.join(os.tmpdir(),'pattern-library-test-'));
 const bytes=await fs.readFile(pdf),project=JSON.parse(await fs.readFile(snapshot));
 const source=await getDocument({data:new Uint8Array(bytes),isEvalSupported:false}).promise;project.sourceFingerprint=source.fingerprints[0];await source.destroy();
 const manifest={format:'pattern-laser-private-library',version:1,id:'synthetic-public-fixture',files:[]};
 for(const id of ['fixture-A','fixture-B']){const sourceFile=id+'.pdf',projectFile=id+'.pattern.json';await fs.writeFile(path.join(folder,sourceFile),bytes);await fs.writeFile(path.join(folder,projectFile),JSON.stringify(project));manifest.files.push({id,sourceFile,originalName:'public-sample.pdf',sha256:corrupt?'wrong':createHash('sha256').update(bytes).digest('hex'),pages:[{number:1,projectFile}]});}
 await fs.writeFile(path.join(folder,'manifest.json'),JSON.stringify(manifest));return folder;
}
async function start(page,url=''){
 await page.goto(url);await expect(page.locator('#drop')).toBeEnabled();await page.locator('#localLibrary summary').click();await expect(page.locator('#libraryImport')).toBeEnabled();
}
async function importFolder(page,folder){await page.locator('#libraryFolder').setInputFiles(folder);await expect(page.locator('#libraryStatus')).toContainText('Imported 2 pages locally');}
async function openSaved(page){page.once('dialog',dialog=>dialog.accept());await page.locator('#libraryOpen').click();await expect(page.locator('#libraryStatus')).toContainText('Original PDF attached locally.');}
async function backup(page){await page.locator('#libraryBackup').click();await expect(page.locator('#downloadDialog')).toBeVisible();const href=await page.locator('#downloadSaveLink').getAttribute('href');const data=await page.evaluate(async href=>JSON.parse(await (await fetch(href)).text()),href);await page.locator('#downloadClose').click();return data;}
test('folder import, edit persistence, search, backup and reimport keep all bytes local',async({page})=>{
 const folder=await fixture(),requests=[];page.on('request',r=>requests.push({url:r.url(),method:r.method(),body:r.postData()}));
 try{
 await start(page);await importFolder(page,folder);await expect(page.locator('#libraryPages option')).toHaveCount(2);await page.locator('#librarySearch').fill('fixture-A');await expect(page.locator('#libraryPages option')).toHaveCount(1);await openSaved(page);await expect(page.locator('#paper .geom')).toHaveCount(444);
 await page.locator('#filter').selectOption('holes');await page.locator('#objectList .object-row').nth(1).click();await page.locator('#assignment').selectOption('score');await page.locator('#librarySave').click();await expect(page.locator('#libraryStatus')).toContainText('Page saved in this browser');const saved=await backup(page);expect(saved.objects.filter(o=>o.manualLayer==='score')).toHaveLength(1);expect(saved.objects).toHaveLength(JSON.parse(await fs.readFile(snapshot)).objects.length);
 await page.reload();await expect(page.locator('#drop')).toBeEnabled();await page.locator('#localLibrary summary').click();await expect(page.locator('#libraryCount')).toHaveText('2 pages');await page.locator('#librarySearch').fill('fixture-A');await openSaved(page);const reloaded=await backup(page);expect(reloaded.objects).toEqual(saved.objects);
 await importFolder(page,folder);await page.locator('#librarySearch').fill('fixture-A');expect((await backup(page)).objects).toEqual(saved.objects);
 expect(requests.every(r=>r.method==='GET'&&!r.body&&(r.url.startsWith('blob:')||new URL(r.url).hostname==='127.0.0.1'))).toBe(true);expect(requests.some(r=>/fixture-A|\.pattern\.json/.test(r.url))).toBe(false);
 }finally{await fs.rm(folder,{recursive:true,force:true});}
});
test('a newly imported PDF can be saved with its source and restored in the offline utility',async({page,context})=>{
 await start(page,'standalone/Pattern_Laser_Utility.html');await context.setOffline(true);await page.locator('#file').setInputFiles(fileURLToPath(pdf));await expect(page.locator('#busy')).toBeHidden();await expect(page.locator('#fileName')).toHaveText('CARD HOLDER YOMMY.pdf');await page.locator('#librarySave').click();await expect(page.locator('#libraryCount')).toHaveText('1 pages');const before=await backup(page);
 await page.locator('#sample').click();await expect(page.locator('#fileName')).toContainText('reviewed sample');await openSaved(page);await expect(page.locator('#fileName')).toContainText('saved project');expect((await backup(page)).objects).toEqual(before.objects);await expect(page.locator('#selectRasterArea')).toBeEnabled();
});
test('storage denial leaves normal conversion usable and reports the limitation',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'indexedDB',{get:()=>undefined}));await startWithoutLibrary();
 async function startWithoutLibrary(){await page.goto('');await expect(page.locator('#drop')).toBeEnabled();await page.locator('#localLibrary summary').click();await expect(page.locator('#libraryStatus')).toContainText('Local browser storage is unavailable');await expect(page.locator('#libraryImport')).toBeDisabled();await page.locator('#sample').click();await expect(page.locator('#paper .geom')).toHaveCount(444);await expect(page.locator('#export')).toBeEnabled();}
});
test('invalid folder imports are rejected without storing partial projects',async({page})=>{
 const folder=await fixture({corrupt:true});try{await start(page);await page.locator('#libraryFolder').setInputFiles(folder);await expect(page.locator('#libraryStatus')).toContainText('checksum mismatch');await expect(page.locator('#libraryCount')).toHaveText('0 pages');await expect(page.locator('#libraryOpen')).toBeDisabled();}finally{await fs.rm(folder,{recursive:true,force:true});}
});
test('removing pages deletes only their snapshots and retains shared source until its last page',async({page})=>{
 const folder=await fixture();try{await start(page);await importFolder(page,folder);await openSaved(page);for(const count of ['1 pages','0 pages']){page.once('dialog',d=>d.accept());await page.locator('#libraryRemove').click();await expect(page.locator('#libraryCount')).toHaveText(count);}await expect(page.locator('#paper .geom')).toHaveCount(444);const counts=await page.evaluate(async()=>{const db=await new Promise(ok=>{const r=indexedDB.open('pattern-laser-local-library');r.onsuccess=()=>ok(r.result);});return await Promise.all(['entries','projects','sources'].map(name=>new Promise(ok=>{const r=db.transaction(name).objectStore(name).count();r.onsuccess=()=>ok(r.result);})));});expect(counts).toEqual([0,0,0]);}finally{await fs.rm(folder,{recursive:true,force:true});}
});
test('opening another snapshot with the same filename and no fingerprint saves an independent project',async({page})=>{await start(page);await page.locator('#sample').click();await expect(page.locator('#paper .geom')).toHaveCount(444);await page.locator('#librarySave').click();await expect(page.locator('#libraryCount')).toHaveText('1 pages');const other=JSON.parse(await fs.readFile(snapshot));other.scale=2;await page.locator('#projectFile').setInputFiles({name:'other.pattern.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(other))});await expect(page.locator('#scaleLabel')).toHaveText('200.000%');await page.locator('#librarySave').click();await expect(page.locator('#libraryCount')).toHaveText('2 pages');const scales=await page.evaluate(async()=>{const db=await new Promise(ok=>{const r=indexedDB.open('pattern-laser-local-library');r.onsuccess=()=>ok(r.result);});return await new Promise(ok=>{const r=db.transaction('projects').objectStore('projects').getAll();r.onsuccess=()=>ok(r.result.map(p=>p.scale).sort());});});expect(scales).toEqual([1,2]);});
