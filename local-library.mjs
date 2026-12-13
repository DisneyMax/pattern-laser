// Pattern bytes stay in this browser's IndexedDB. This module makes no network requests.
export async function openPatternLibrary(indexedDB=globalThis.indexedDB){
 if(!indexedDB)throw new Error('Local browser storage is unavailable. You can still open PDFs and download projects.');
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('pattern-laser-local-library',1);r.onupgradeneeded=()=>{r.result.createObjectStore('entries',{keyPath:'id'}).createIndex('sourceKey','sourceKey');r.result.createObjectStore('projects');r.result.createObjectStore('sources');};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Close other utility tabs and try again.'));});
 db.onversionchange=()=>db.close();
 const read=(store,key)=>new Promise((resolve,reject)=>{const r=db.transaction(store).objectStore(store)[key===undefined?'getAll':'get'](...(key===undefined?[]:[key]));r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
 const write=work=>new Promise((resolve,reject)=>{const tx=db.transaction(['entries','projects','sources'],'readwrite');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||new Error('The library could not be saved. Existing files were retained.'));tx.onerror=()=>{};try{work(tx);}catch(error){tx.abort();reject(error);}});
 function put(tx,record){const {project,...entry}=record;tx.objectStore('entries').put(entry);tx.objectStore('projects').put(project,entry.id);}
 return {
  list:()=>read('entries'),
  project:id=>read('projects',id),source:key=>key?read('sources',key):null,
  save:(record,source)=>write(tx=>{put(tx,record);if(source)tx.objectStore('sources').put(source.blob,source.key);}),
  import:({entries,sources})=>write(tx=>{for(const source of sources){const r=tx.objectStore('sources').get(source.key);r.onsuccess=()=>{if(!r.result)tx.objectStore('sources').put(source.blob,source.key);};}for(const entry of entries){const r=tx.objectStore('entries').get(entry.id);r.onsuccess=()=>{if(!r.result)put(tx,entry);};}}),
  remove:id=>write(tx=>{const store=tx.objectStore('entries'),r=store.get(id);r.onsuccess=()=>{const entry=r.result;if(!entry)return;store.delete(id);tx.objectStore('projects').delete(id);if(entry.sourceKey){const count=store.index('sourceKey').count(entry.sourceKey);count.onsuccess=()=>{if(!count.result)tx.objectStore('sources').delete(entry.sourceKey);};}};}),
 };
}
export async function readPatternLibraryFolder(files,validate){
 const manifests=files.filter(f=>f.name==='manifest.json');if(manifests.length!==1)throw new Error('Select the extracted library folder containing one manifest.json.');
 const file=manifests[0],manifest=JSON.parse(await file.text());if(manifest.format!=='pattern-laser-private-library'||manifest.version!==1||typeof manifest.id!=='string'||!Array.isArray(manifest.files)||!manifest.files.length||manifest.files.length>500)throw new Error('Unsupported pattern library folder.');
 const prefix=file.webkitRelativePath.slice(0,-file.name.length),map=new Map(files.map(f=>[f.webkitRelativePath.slice(prefix.length),f]));
 const local=path=>{if(typeof path!=='string'||path.startsWith('/')||path.split('/').includes('..')||!map.has(path))throw new Error('Missing local library file: '+path);return map.get(path);};
 const entries=[],sources=[],ids=new Set();
 for(const item of manifest.files){
  if(typeof item.id!=='string'||!Array.isArray(item.pages)||!item.pages.length||item.pages.length>2000)throw new Error('Invalid pattern entry.');
  const blob=local(item.sourceFile),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');if(hash!==item.sha256)throw new Error('Original PDF checksum mismatch: '+item.id);
  const sourceKey='sha256:'+hash;sources.push({key:sourceKey,blob});
  for(const page of item.pages){
   const projectFile=local(page.projectFile);if(projectFile.size>40000000)throw new Error('Project is too large.');const project=JSON.parse(await projectFile.text());validate(project);if(project.pageInfo.number!==page.number)throw new Error('Project page does not match the library manifest.');
   const id=JSON.stringify([manifest.id,item.id,page.number]);if(ids.has(id))throw new Error('Repeated library page.');ids.add(id);
   entries.push({id,title:item.id+' · '+String(item.originalName||project.fileName),page:page.number,fileName:project.fileName,sourceKey,updatedAt:new Date().toISOString(),project});
  }
 }
 return {entries,sources};
}
export async function initLocalPatternLibrary({document,capture,validate,open,download,available,setHelp,confirm=message=>globalThis.confirm(message)}){
 const $=id=>document.getElementById(id),status=text=>{$('libraryStatus').textContent=text;};
 let store,entries=[],active=null,inProgress=false;
 const controls=['libraryImport','librarySave','libraryOpen','libraryBackup','libraryRemove'];
 const selected=()=>entries.find(e=>e.id===$('libraryPages').value);
 const lock=value=>{inProgress=value;for(const id of controls)$(id).disabled=value||!store;if(!value)for(const id of ['libraryOpen','libraryBackup','libraryRemove'])$(id).disabled=!selected();};
 const explain=error=>error?.name==='QuotaExceededError'?'Browser storage is full. Existing library files were retained. Download backups and free space, then try again.':error.message||String(error);
 const run=async work=>{if(inProgress)return;lock(true);try{await work();}catch(error){status(explain(error));}finally{lock(false);}};
 function preview(){const entry=selected();for(const id of ['libraryOpen','libraryBackup','libraryRemove'])$(id).disabled=inProgress||!entry;$('libraryPreview').hidden=true;$('libraryInfo').textContent=entry?`Page ${entry.page} · saved ${new Date(entry.updatedAt).toLocaleDateString()}`:'No saved pages match your search.';if(entry)store.project(entry.id).then(project=>{if(selected()?.id!==entry.id)return;const image=project?.referenceImage;if(typeof image==='string'&&image.startsWith('data:image/png;base64,')){$('libraryPreview').src=image;$('libraryPreview').hidden=false;}}).catch(error=>status(explain(error)));}
 function filter(id=$('libraryPages').value){const query=$('librarySearch').value.trim().toLowerCase();$('libraryPages').replaceChildren();for(const entry of entries.filter(e=>(e.title+' page '+e.page).toLowerCase().includes(query))){const o=document.createElement('option');o.value=entry.id;o.textContent=entry.title+' · page '+entry.page;$('libraryPages').append(o);}if([...$('libraryPages').options].some(o=>o.value===id))$('libraryPages').value=id;preview();}
 async function refresh(id){entries=(await store.list()).sort((a,b)=>a.title.localeCompare(b.title)||a.page-b.page);$('libraryCount').textContent=entries.length+' pages';filter(id);}
 try{store=await openPatternLibrary();await refresh();status(entries.length?'Your saved pages are available in this browser.':'Import your extracted library folder, or save the current page here.');}catch(error){status(explain(error));return;}
 lock(false);preview();
 $('librarySearch').oninput=()=>filter();$('libraryPages').onchange=preview;
 $('libraryImport').onclick=()=>$('libraryFolder').click();
 $('libraryFolder').onchange=event=>{const files=[...event.target.files];event.target.value='';if(!files.length)return;run(async()=>{status('Checking and importing local files…');const records=await readPatternLibraryFolder(files,validate);await store.import(records);$('librarySearch').value='';await refresh();status(`Imported ${records.entries.length} pages locally. Existing saved edits were preserved.`);});};
 $('librarySave').onclick=()=>run(async()=>{available();const {project,source}=capture();validate(project);const previous=active&&entries.find(e=>e.id===active.id&&e.page===project.pageInfo.number&&active.fingerprint===project.sourceFingerprint);const id=previous?.id||crypto.randomUUID(),sourceKey=previous?.sourceKey||(source?'pdf:'+project.sourceFingerprint:null);const entry={id,title:previous?.title||project.fileName,page:project.pageInfo.number,fileName:project.fileName,sourceKey,updatedAt:new Date().toISOString(),project};await store.save(entry,source&&{key:sourceKey,blob:source});active={id,fingerprint:project.sourceFingerprint};$('librarySearch').value='';await refresh(id);status('Page saved in this browser. Download a project backup before clearing site data.');});
 $('libraryOpen').onclick=()=>run(async()=>{available();const entry=selected();if(!entry)throw new Error('Choose a saved page.');if(!confirm('Open this saved page? Download or save any current edits first.'))return;const project=await store.project(entry.id),source=await store.source(entry.sourceKey),attached=await open(project,source);active={id:entry.id,fingerprint:project.sourceFingerprint};status(`Opened ${entry.title}, page ${entry.page}.${attached?' Original PDF attached locally.':' Reattach the source PDF to trace more areas.'} Check geometry and scale before export.`);});
 $('libraryBackup').onclick=()=>run(async()=>{const entry=selected();if(!entry)return;download(entry.fileName.replace(/[^a-z0-9_-]+/gi,'_')+'_page'+entry.page+'.pattern.json',JSON.stringify(await store.project(entry.id)),'application/json');status('Project backup ready to download. The library stays in this browser.');});
 $('libraryRemove').onclick=()=>run(async()=>{const entry=selected();if(!entry||!confirm('Remove this saved page from this browser? Download a project backup first.'))return;await store.remove(entry.id);if(active?.id===entry.id)active=null;await refresh();status('Saved page removed from this browser. Your open work and downloaded files are unchanged.');});

}
