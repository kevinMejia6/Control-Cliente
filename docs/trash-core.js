/* Reversible removals preserve each case, history, timestamps and attachment bytes. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexoTrash=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function archive(data,kind,id,entryId,at=new Date().toISOString()){
    const owner=kind==='client'?data.clients.find(c=>c.id===id):data.clients.find(c=>c.id===data.cases.find(c=>c.id===id)?.clientId);
    if(!owner)throw Error('No se encontró el registro.');
    const cases=data.cases.filter(c=>kind==='client'?c.clientId===id:c.id===id);if(kind==='case'&&!cases.length)throw Error('No se encontró el caso.');
    const ids=new Set(cases.map(c=>c.id)),files=data.attachmentFiles||[];
    const entry={id:entryId,kind,deletedAt:at,client:structuredClone(owner),cases:structuredClone(cases),attachmentFiles:structuredClone(files.filter(f=>ids.has(f.caseId)))};
    return{...data,clients:kind==='client'?data.clients.filter(c=>c.id!==id):data.clients,cases:data.cases.filter(c=>!ids.has(c.id)),attachmentFiles:files.filter(f=>!ids.has(f.caseId)),trash:[entry,...(data.trash||[])]};
  }
  function restore(data,id){
    const e=(data.trash||[]).find(e=>e.id===id);if(!e)throw Error('No se encontró el registro en la papelera.');
    if(e.kind==='client'&&data.clients.some(c=>c.id===e.client.id))throw Error('Ya existe un cliente con ese identificador.');
    if(e.kind==='case'&&!data.clients.some(c=>c.id===e.client.id))throw Error('Restaura primero el cliente de este caso.');
    if(e.cases.some(c=>data.cases.some(x=>x.id===c.id)))throw Error('Uno de los casos ya existe.');
    if(e.attachmentFiles.some(f=>(data.attachmentFiles||[]).some(x=>x.id===f.id)))throw Error('Uno de los archivos ya existe.');
    return{...data,clients:e.kind==='client'?[...data.clients,e.client]:data.clients,cases:[...e.cases,...data.cases],attachmentFiles:[...(data.attachmentFiles||[]),...e.attachmentFiles],trash:data.trash.filter(x=>x.id!==id)};
  }
  return{archive,restore};
});
