/* Monthly calendar reporting in El Salvador, using recorded events rather than timer ticks. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./tracking-core.js'):root.NexoTracking);if(typeof module==='object'&&module.exports)module.exports=api;else root.NexoReports=api;})(typeof globalThis!=='undefined'?globalThis:this,function(T){
  'use strict';
  const localDay=ms=>new Date(ms).toLocaleDateString('en-CA',{timeZone:'America/El_Salvador'});
  function period(month,now=Date.now()){
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw Error('Elige un mes válido.');
    const [y,m]=month.split('-').map(Number),next=m===12?`${y+1}-01`:`${y}-${String(m+1).padStart(2,'0')}`;
    const start=Date.parse(month+'-01T00:00:00-06:00'),end=Date.parse(next+'-01T00:00:00-06:00');
    return {start,end,cutoff:Math.min(now,end-1),future:start>now};
  }
  function stateAt(c,at){
    const opening=T.sla(c,at).openedAt;if(!opening||Date.parse(opening)>at)return null;
    const events=[];
    for(const s of c.timing?.segments||[])events.push({at:Date.parse(s.startedAt),status:s.status});
    for(const h of c.history||[])if(T.states.includes(h.toStatus))events.push({at:Date.parse(h.at),status:h.toStatus});
    if(c.closedAt&&c.status==='Finalizado')events.push({at:Date.parse(c.closedAt),status:'Finalizado'});
    const prior=events.filter(e=>Number.isFinite(e.at)&&e.at<=at).sort((a,b)=>b.at-a.at);
    if(prior.length)return prior[0].status;
    const first=(c.history||[]).filter(h=>T.states.includes(h.fromStatus)&&Date.parse(h.at)>at).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at))[0];
    if(first)return first.fromStatus;
    return null;
  }
  function monthly(cases,clientId,month,now=Date.now()){
    const p=period(month,now),rows=cases.filter(c=>!clientId||c.clientId===clientId),within=at=>at!==null&&Number.isFinite(at)&&at>=p.start&&at<p.end&&at<=now;
    const opened=[],closed=[],pending=[],unknown=[];let unplacedClosed=0;
    for(const c of rows){const s=T.sla(c,now),start=s.openedAt?Date.parse(s.openedAt):null,end=s.closedAt?Date.parse(s.closedAt):null;
      if(within(start))opened.push(c);
      if(s.closed&&within(end))closed.push({case:c,...s});
      if(s.closed&&!s.closedAt)unplacedClosed++;
      if(p.future||start===null||start>p.cutoff)continue;
      const status=stateAt(c,p.cutoff);
      if(status===null)unknown.push(c);else if(status!=='Finalizado')pending.push({case:c,status});
    }
    const measured=closed.filter(s=>s.totalMs!==null),total=measured.reduce((n,s)=>n+s.totalMs,0);
    return {...p,month,opened,closed,pending,unknown,unplacedClosed,measured:measured.length,excluded:closed.length-measured.length,estimated:measured.filter(s=>s.estimated).length,totalMs:measured.length?total:null,averageMs:measured.length?total/measured.length:null,points:T.groups.map(([id,label,statuses])=>({id,label,count:pending.filter(c=>statuses.includes(c.status)).length}))};
  }
  function attention(cases,now=Date.now()){
    const today=localDay(now),result={overdue:[],today:[],stale:[]};
    for(const c of cases){if(c.status==='Finalizado')continue;
      if(c.due&&/^\d{4}-\d{2}-\d{2}$/.test(c.due)){if(c.due<today)result.overdue.push(c);else if(c.due===today)result.today.push(c);}
      const dates=[Date.parse(T.sla(c,now).openedAt),...(c.history||[]).filter(h=>h.type!=='tracking_started').map(h=>Date.parse(h.at))].filter(d=>Number.isFinite(d)&&d<=now),last=dates.length?Math.max(...dates):null;
      if(last!==null&&now-last>=7*86400000)result.stale.push(c);
    }
    result.overdue.sort((a,b)=>a.due.localeCompare(b.due));return result;
  }
  function dailyActivity(m){
    const count=m.future?0:Math.floor((m.cutoff-m.start)/86400000)+1;
    const days=Array.from({length:count},(_,i)=>({day:m.month+'-'+String(i+1).padStart(2,'0'),opened:0,closed:0})),byDay=new Map(days.map(d=>[d.day,d]));
    for(const c of m.opened){const key=localDay(Date.parse(T.sla(c,m.cutoff).openedAt));if(byDay.has(key))byDay.get(key).opened++;}
    for(const c of m.closed){const key=localDay(Date.parse(c.closedAt));if(byDay.has(key))byDay.get(key).closed++;}
    return days;
  }
  function cell(v){const s=String(v??'');return '"'+(/^[=+\-@\t\r\n]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';}
  function csv(rows){return '\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\r\n');}
  return{period,monthly,stateAt,attention,csv,dailyActivity};
});
