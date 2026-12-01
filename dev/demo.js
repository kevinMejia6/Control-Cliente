/* Used only by scripts/dev-preview.py; never included by the production HTML. */
(function(){
  if(!['localhost','127.0.0.1'].includes(location.hostname))throw Error('La vista de desarrollo solo se permite en este equipo.');
  document.documentElement.dataset.auth='in';
  const loader=document.createElement('div');loader.className='nexo-loading-screen';loader.innerHTML=NexoLoading.markup();document.body.append(loader);
  document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(()=>loader.remove()),{once:true});
  if(!localStorage.getItem('nexo-v1')){
    const now=new Date(),y=now.getFullYear(),m=now.getMonth(),last=Math.max(1,now.getDate()-1);
    const when=(day,hour=9)=>new Date(y,m,Math.min(day,last),hour).toISOString();
    const clients=[{id:'demo-clinica',name:'Clínica Integral',contact:'Andrea · contacto de ejemplo',color:'purple'},{id:'demo-retail',name:'Retail Pro',contact:'Sofía · contacto de ejemplo',color:'teal'},{id:'demo-horizonte',name:'Grupo Horizonte',contact:'Carlos · contacto de ejemplo',color:'blue'}];
    const titles=['Validar bonos en facturación','Actualizar el reporte de inventario','Corregir formulario de pacientes','Configurar notas de crédito','Pruebas de emisión de facturas','Capacitación del módulo de reportes','Revisar permisos de usuarios','Integrar información logística','Corregir guía de despacho','Optimizar la búsqueda de productos','Validar cierre contable','Actualizar dirección de sucursales'];
    const cases=titles.map((title,i)=>{
      const opened=when(2+i),c={id:'demo-case-'+i,number:i+1,title,clientId:clients[i%3].id,assignee:['Rafael','Silvia','Miguel'][i%3],area:'Soporte',priority:i%3===0?'Alta':'Media',description:'Solicitud de ejemplo para revisar el reporte mensual y los puntos del cliente.',status:'Nuevo',opened:opened.slice(0,10),openedAt:opened,history:[{id:'created-'+i,type:'case_created',at:opened,by:'Estefany',text:'Caso creado para la demostración.'}]};
      NexoTracking.start(c,Date.parse(opened),false,'Estefany');
      const next=['Finalizado','En desarrollo','Para pruebas','Finalizado','En corrección','Capacitación'][i%6],at=when(5+i,14);
      const event=NexoTracking.transition(c,next,Date.parse(at),'Estefany');c.history.push({id:'status-'+i,type:'status_change',at,by:'Estefany',text:'Estado actualizado a «'+next+'».',...event});if(next==='Finalizado'){c.closedAt=at;c.approvedBy='Contacto de ejemplo';c.approvedAt=at;}
      if(next!=='Finalizado'){const today=new Date().toLocaleDateString('en-CA',{timeZone:'America/El_Salvador'});c.due=i%2?today:when(last-2).slice(0,10);}
      return c;
    });
    const previous=new Date(y,m-1,24,9).toISOString(),c=cases[0];c.openedAt=previous;c.opened=previous.slice(0,10);c.timing.startedAt=previous;c.timing.segments[0].startedAt=previous;c.history[0].at=previous;
    localStorage.setItem('nexo-v1',JSON.stringify({version:1,profile:'Estefany · Demo',demo:true,clients,cases,reminderSettings:{sound:false},attachmentFiles:[{id:'demo-file',caseId:'demo-case-1',name:'evidencia-demo.txt',type:'text/plain',content:'data:text/plain;base64,RGF0b3MgZGUgZWplbXBsbw==',addedAt:when(3),size:16}],trash:[]}));
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const tag=document.createElement('div');tag.className='dev-preview-banner';tag.innerHTML='<strong>DESARROLLO</strong><span>Datos de ejemplo · sin conexión a tu cuenta</span><button type="button" id="reset-preview">Reiniciar demo</button>';document.body.prepend(tag);
    document.querySelector('#reset-preview').onclick=()=>{if(confirm('¿Reiniciar solo los datos de ejemplo de esta vista de desarrollo?')){localStorage.removeItem('nexo-v1');location.reload();}};
    document.querySelector('#save-status').textContent='Demo guardada en este equipo';
    document.querySelector('#install-app').hidden=true;
    document.querySelector('#user-menu-button').onclick=()=>document.querySelector('#profile-edit').click();
  });
})();
