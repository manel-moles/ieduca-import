(()=>{
'use strict';
if(document.querySelector('#ieduca-import-local')) return;
const lockAttr='data-ieduca-import-attempted';
let busy=false, unresolved=null;
const locked=()=>document.documentElement.hasAttribute(lockAttr);
const host=document.createElement('div');host.id='ieduca-import-local';document.body.append(host);
const root=host.attachShadow({mode:'closed'});
const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(parent)parent.append(n);return n;};
const style=el('style',` :host{position:fixed;inset:0;z-index:2147483647;font:14px system-ui;color:#172b43} .shade{position:absolute;inset:0;background:#0007;display:grid;place-items:center} section{background:white;width:min(850px,94vw);max-height:90vh;overflow:auto;padding:24px;border-radius:12px;box-shadow:0 10px 50px #0005} h2{margin:0 0 10px} button{padding:8px 12px;margin:5px;border:1px solid #9aabc0;border-radius:6px;background:#edf3fb;color:#173a63;cursor:pointer} textarea{width:98%;min-height:100px} table{border-collapse:collapse;width:100%} td,th{padding:6px;border-bottom:1px solid #ddd;text-align:left} .error{color:#a21b20;white-space:pre-wrap} .info{color:#36536e;white-space:pre-wrap} label{display:inline-block;margin:6px} `,root);
const shade=el('div',undefined,root);shade.className='shade';const panel=el('section',undefined,shade);const close=el('button','Tancar',panel);close.onclick=()=>{if(!busy&&!locked())host.remove();};el('h2','iEduca Import · 0.1.0 beta',panel);el('p','Importació seqüencial. Les qualificacions es desen realment a iEduca.',panel);
const status=el('p','',panel);status.className='info';
const fields=[...document.querySelectorAll('input.nota_dimensio[data-alumne][data-dimensio][data-avaluacio][data-grup][data-prog]')];
const contexts=new Set(fields.map(x=>[x.dataset.prog,x.dataset.grup,x.dataset.avaluacio].join('/')));
if(!fields.length||contexts.size!==1){status.textContent='No s’ha detectat una graella RA inequívoca.';return;}
const context=[...contexts][0], students=new Map(), ras=new Map(), cells=new Map();
for(const x of fields){const a=x.dataset.alumne,d=x.dataset.dimensio,k=a+'/'+d;const row=x.closest('tr');const name=row?.querySelector('.td-alumne')?.textContent.trim().replace(/\s+/g,' ')||'';if(cells.has(k)){status.textContent='Cel·les duplicades. Operació cancel·lada.';return;}cells.set(k,x);students.set(a,name);ras.set(d,{index:Number(x.getAttribute('col-index')),title:document.getElementById('th_'+d)?.title||''});}
const columns=[...ras].sort((a,b)=>a[1].index-b[1].index);
status.textContent=`${students.size} alumnes · ${ras.size} RA · ${fields.length} cel·les. Context: ${context}`;
const quote=s=>'"'+String(s??'').replace(/"/g,'""')+'"';
function download(){const rows=[['context','id_alumne','nom',...columns.map(([d])=>'RA_'+d)],...[...students].map(([a,n])=>[context,a,n,...columns.map(([d])=>cells.get(a+'/'+d)?.value||'')])];const b=new Blob(['\ufeff'+rows.map(r=>r.map(quote).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(b);const link=document.createElement('a');link.href=url;link.download='ieduca-RA.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
el('button','Exportar CSV / plantilla',panel).onclick=download;
const legend=el('details',undefined,panel);el('summary','Correspondència de columnes RA',legend);for(const [d,r] of columns)el('p',`RA${r.index} · RA_${d} · ${r.title}`,legend);
const file=el('input',undefined,panel);file.type='file';file.accept='.csv,.tsv,.txt';const area=el('textarea',undefined,panel);area.placeholder='Enganxeu aquí les dades de Calc amb capçaleres o carregueu el CSV exportat.';file.onchange=async()=>{const selected=file.files[0];if(!selected)return;const text=await selected.text();if(busy||file.files[0]!==selected)return;area.value=text;clearForNewInput();file.value='';};
const controls=el('div',undefined,panel);const checks=new Map();for(const [d,r] of columns){const l=el('label',undefined,controls),c=el('input',undefined,l);c.type='checkbox';c.checked=true;checks.set(d,c);l.append(' RA'+r.index);c.onchange=()=>clear();}const l=el('label',undefined,panel),overwrite=el('input',undefined,l);overwrite.type='checkbox';l.append(' Permetre sobreescriptures');overwrite.onchange=()=>clear();
const dl=el("label",undefined,panel),erase=el("input",undefined,dl);erase.type="checkbox";dl.append(" Esborrar notes si la cel·la del CSV és buida");erase.onchange=()=>clear();
const out=el('div',undefined,panel);const history=el('div',undefined,panel);function clear(){if(!busy)out.replaceChildren();}function clearForNewInput(){if(busy)return;clear();if(!locked())history.replaceChildren();}area.oninput=clearForNewInput;
function parse(text){text=text.replace(/^\uFEFF/,'');const first=text.split(/\r?\n/)[0];const sep=first.includes('\t')?'\t':first.includes(';')?';':',';let rows=[],row=[],v='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){v+='"';i++;}else q=false;}else v+=c;}else if(c==='"'&&!v)q=true;else if(c===sep){row.push(v);v='';}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(v);rows.push(row);row=[];v='';}else v+=c;}if(q)throw Error('Cometes sense tancar');row.push(v);rows.push(row);return rows.filter(r=>r.some(x=>x.trim()));}
const validate=el('button','Validar i previsualitzar',panel);panel.insertBefore(validate,out);validate.onclick=()=>{if(busy)return;clear();try{const rows=parse(area.value);if(rows.length<2)throw Error('Cal una capçalera i almenys una fila.');const h=rows.shift().map(x=>x.trim());if(new Set(h).size!==h.length)throw Error('Capçaleres duplicades');const ci=h.indexOf('context'),ai=h.indexOf('id_alumne'),ni=h.indexOf('nom');if(ci<0||ai<0)throw Error('Calen context i id_alumne: utilitzeu la plantilla exportada.');const selected=columns.filter(([d])=>checks.get(d).checked&&h.includes('RA_'+d));if(!selected.length)throw Error('No hi ha RA seleccionats presents al fitxer.');const unknown=h.filter(x=>x.startsWith('RA_')&&!ras.has(x.slice(3)));if(unknown.length)throw Error('RA desconeguts: '+unknown.join(', '));const seen=new Set(),errors=[],changes=[];let skipped=0, identical=0;for(const [i,r] of rows.entries()){const a=r[ai]?.trim(),line=i+2;if(r.length!==h.length||r[ci]!==context||!students.has(a)||seen.has(a)){errors.push('Fila '+line+': estructura, context, identificador o duplicat incorrecte');continue;}seen.add(a);if(ni>=0&&r[ni].trim()&&r[ni].trim()!==students.get(a)){errors.push('Fila '+line+': el nom no coincideix');continue;}for(const [d,ra] of selected){const val=r[h.indexOf('RA_'+d)].trim().replace(',','.');if(!val&&!erase.checked)continue;const x=cells.get(a+'/'+d);if(!x||x.disabled||x.readOnly||x.dataset.tipus!=='0'||(val!==''&&(!/^\d+(\.\d{1,2})?$/.test(val)||Number(val)<1||Number(val)>10))){errors.push(`Fila ${line}, RA${ra.index}: valor o camp no admès`);continue;}if(val===''?x.value.trim()==='':x.value.trim()!==''&&Number(x.value.replace(',','.'))===Number(val)){identical++;continue;}if(val!==''&&x.value.trim()&&!overwrite.checked){skipped++;continue;}changes.push({a,d,x,old:x.value,val,display:[students.get(a)||a,'RA'+ra.index,x.value||'—',val||'—']});}}if(errors.length){el('p',errors.join('\n'),out).className='error';return;}if(locked())el('p','Desament bloquejat: verifiqueu la nota incerta al bloc de l’informe.',out).className='error';el('p',`${changes.length} canvis previstos (${changes.filter(r=>r.val==='').length} esborraments) · ${skipped} sobreescriptures omeses · ${identical} notes coincidents. Cap nota modificada.`,out).className='info';const t=el('table',undefined,out),tr=el('tr',undefined,t);for(const v of ['Alumne','RA','Actual','Proposta','Tipus','Acció'])el('th',v,tr);for(const r of changes){const tr=el('tr',undefined,t);for(const v of r.display)el('td',v,tr);const kind=el('td',r.val===''?'Esborrament':r.old.trim()?'Modificació':'Nova',tr);kind.style.color=r.val===''?'#a21b20':r.old.trim()?'#9a5600':'#17643b';const b=el('button',r.val===''?'Esborrar qualificació':'Aplicar qualificació',el('td',undefined,tr));b.disabled=busy||locked();b.onclick=()=>applyBatch([r]);}if(changes.length){const b=el("button",`Aplicar tots els canvis (${changes.length})`,out);b.disabled=busy||locked();b.onclick=()=>applyBatch(changes);}}catch(e){el('p',e.message,out).className='error';}};

function eligible(r){
 const {a,d,x,old}=r;
 const match=[...document.querySelectorAll('input.nota_dimensio')].filter(z=>z.dataset.alumne===a&&z.dataset.dimensio===d&&[z.dataset.prog,z.dataset.grup,z.dataset.avaluacio].join('/')===context);
 return match.length===1&&match[0]===x&&x.isConnected&&!x.disabled&&!x.readOnly&&x.dataset.tipus==='0'&&x.value===old&&x.getAttribute('data-dialog-convocatoria')!=='1'&&x.getClientRects().length&&x.id===`nota_${a}_${d}_${x.dataset.avaluacio}`&&!x.classList.contains('notacompglobal');
}
// Read a fresh, inert copy of the same evaluation page. Never resend a write.
const pageURL=()=>location.href.split('#')[0];
const sameValue=(a,b)=>{a=String(a??'').trim().replace(',','.');b=String(b??'').trim().replace(',','.');return a===''||b===''?a===b:/^\d+(\.\d+)?$/.test(a)&&/^\d+(\.\d+)?$/.test(b)&&Number(a)===Number(b);};
function eligibleContext(r){return r.x.isConnected&&[r.x.dataset.prog,r.x.dataset.grup,r.x.dataset.avaluacio].join('/')===context;}
async function verifySaved(r,url,signal){
 if(pageURL()!==url||!eligibleContext(r))return false;
 const response=await fetch(url,{method:'GET',credentials:'same-origin',cache:'no-store',redirect:'error',signal});
 if(!response.ok||response.url!==url)return false;
 const template=document.createElement('template');template.innerHTML=await response.text();
 const matches=[...template.content.querySelectorAll('input.nota_dimensio')].filter(z=>z.id===r.x.id&&z.dataset.alumne===r.a&&z.dataset.dimensio===r.d&&[z.dataset.prog,z.dataset.grup,z.dataset.avaluacio].join('/')===context);
 return pageURL()===url&&eligibleContext(r)&&matches.length===1&&matches[0].hasAttribute('value')&&sameValue(matches[0].getAttribute('value'),r.val)&&sameValue(r.x.value,r.val);
}
async function verifyWithRetry(r,url,attempts=4){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{for(let i=0;i<attempts&&!controller.signal.aborted;i++){
  await new Promise(resolve=>setTimeout(resolve,i===0?800:1500));
  if(controller.signal.aborted)break;
  try{if(await verifySaved(r,url,controller.signal))return true;}catch(e){if(controller.signal.aborted)break;}
 }return false;}finally{clearTimeout(timer);}
}
function dispatchSave(r){r.x.focus();r.x.blur();r.x.value=r.val;r.x.dispatchEvent(new Event('change',{bubbles:true}));}
function nativeSave(r){return new Promise(resolve=>{
 const {x,val}=r;let timer,done=false;
 function finish(ok){if(done)return;done=true;observer.disconnect();clearTimeout(timer);resolve(ok);}
 const observer=new MutationObserver(()=>{const v=x.getAttribute('data-nota-confirmada');if(v!==null&&sameValue(v,val)&&sameValue(x.value,val))finish(true);});
 observer.observe(x,{attributes:true,attributeOldValue:true,attributeFilter:['data-nota-confirmada']});
 timer=setTimeout(()=>finish(false),20000);
 try{dispatchSave(r);}catch(e){finish(false);}
});}
async function saveOne(r,url,onFallback){
 if(r.val===''){dispatchSave(r);return await verifyWithRetry(r,url,8)?'Servidor':null;}
 if(await nativeSave(r))return 'Nativa';
 onFallback();return await verifyWithRetry(r,url)?'Servidor':null;
}
async function applyBatch(rows){
 if(busy||locked())return;
 if(!rows.every(eligible)){alert('Algun camp ha canviat o no és admès. No s’ha aplicat cap canvi.');return;}
 if(!confirm(`DESAMENT REAL A IEDUCA: ${rows.length} qualificacions.\nContext: ${context}\nEsborraments: ${rows.filter(r=>r.val==='').length}\nConfirmeu les qualificacions revisades?`))return;
 busy=true;document.documentElement.setAttribute(lockAttr,'1');
 const disabledBefore=new Map([...panel.querySelectorAll('button,input,textarea')].map(n=>[n,n.disabled]));
 for(const n of disabledBefore.keys())n.disabled=true;
 let stop=false,confirmed=0,uncertain=0,unexpected=false,inFlight=null;const results=[];const url=pageURL();
 history.replaceChildren();const run=el('div',undefined,history);const summary=el('p','Iniciant importació…',run);summary.className='info';
 const progress=el('progress',undefined,run);progress.max=rows.length;progress.value=0;progress.style.width='100%';
 const cancel=el('button','Aturar després de la nota actual',run);cancel.onclick=()=>{stop=true;cancel.disabled=true;summary.textContent='Aturada sol·licitada; esperant la confirmació actual…';};
 const report=el('div',undefined,run);summary.scrollIntoView({block:'nearest'});
 const guard=e=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',guard);
 try{for(const r of rows){
 if(stop)break;
 if(!eligible(r)){el('p','Camp modificat o no disponible: '+r.display.join(' · '),report).className='error';break;}
 summary.textContent=`Desant ${confirmed+1}/${rows.length} · ${r.display[0]} · ${r.display[1]}`;
 inFlight=r;
 const method=await saveOne(r,url,()=>{summary.textContent=`Verificant al servidor ${r.display[0]} · ${r.display[1]}…`;});
 const ok=Boolean(method);
 results.push([...r.display,ok?'Confirmada ('+method+')':'No confirmada']);
 el('p',r.display.join(' · ')+' — '+(ok?'Confirmada':'No confirmada; comproveu abans de repetir'),report).className=ok?'info':'error';
 if(!ok){uncertain++;unresolved={r,url};break;}inFlight=null;confirmed++;progress.value=confirmed;
 await new Promise(resolve=>setTimeout(resolve,350));
 }}catch(e){unexpected=true;if(inFlight&&!unresolved){unresolved={r:inFlight,url};uncertain++;results.push([...inFlight.display,'No confirmada']);}el('p','Incidència inesperada: '+(e?.name||'Error')+'. No es reenvia cap nota.',report).className='error';}finally{window.removeEventListener('beforeunload',guard);cancel.disabled=true;busy=false;
 const mustVerify=Boolean(unresolved);
 if(!mustVerify)document.documentElement.removeAttribute(lockAttr);
 for(const [n,was] of disabledBefore)n.disabled=was;
 close.disabled=mustVerify;
 const pending=rows.length-confirmed-uncertain;
 summary.textContent=`Final: ${confirmed} confirmades · ${uncertain} incertes · ${pending} no enviades. ${mustVerify?'Desament aturat: manca confirmació. Podeu verificar sense recarregar.':'Podeu fer una altra importació. Es recomana verificar la persistència en acabar.'}`;
 el('button','Descarregar informe CSV',run).onclick=()=>{const data=[['Alumne','RA','Anterior','Proposta','Estat'],...results,...rows.slice(results.length).map(r=>[...r.display,'No enviada'])];const blob=new Blob(['\ufeff'+data.map(r=>r.map(quote).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ieduca-informe.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 el('button','Recarregar i verificar manualment',run).onclick=()=>location.reload();
 validate.click();
 if(mustVerify){
 const recovery=el('button','Verificar i desbloquejar',run);
 const note=el('p','Podeu validar i exportar, però no desar fins a verificar la nota incerta.',run);note.className='error';
 recovery.onclick=async()=>{
  if(busy||!unresolved)return;
  busy=true;recovery.disabled=true;const pendingWrite=unresolved;
  note.textContent='Comprovant la qualificació al servidor, sense reenviar-la…';
  const guard=e=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',guard);
  let verified=false;
  try{verified=await verifyWithRetry(pendingWrite.r,pendingWrite.url);}catch(e){}finally{window.removeEventListener('beforeunload',guard);busy=false;}
  if(verified){
   unresolved=null;document.documentElement.removeAttribute(lockAttr);close.disabled=false;
   confirmed++;uncertain--;progress.value=confirmed;
   const index=results.findIndex(r=>r[4]==='No confirmada');if(index>=0)results[index][4]='Confirmada (verificació posterior)';
   summary.textContent=`Final: ${confirmed} confirmades · ${uncertain} incertes · ${pending} no enviades. Podeu reprendre la importació.`;
   note.className='info';note.textContent='Qualificació confirmada al servidor. Desament desbloquejat.';validate.click();
  }else{note.textContent='No s’ha pogut confirmar la qualificació. No s’ha reenviat res. Torneu a verificar o recarregueu la pàgina.';recovery.disabled=false;}
 };
}
 }
}
})();
