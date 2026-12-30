'use strict';
const {HOLES,RATINGS,validScore,clampHandicap,holeStats,totals,normaliseRound}=Scoring;
const KEY='stableford_pwa_v1';
const $=id=>document.getElementById(id);
let data={round:normaliseRound(),history:[],tab:'all'};
try{
  const raw=localStorage.getItem(KEY);
  if(raw){const s=JSON.parse(raw);data={round:normaliseRound(s.round),history:Array.isArray(s.history)?s.history.filter(r=>r&&typeof r.date==='string'&&Number.isFinite(Date.parse(r.date))).map(r=>({...normaliseRound(r),date:r.date})):[],tab:['all','out','in'].includes(s.tab)?s.tab:'all'}}
  else {const legacy=localStorage.getItem('stableford_scorecard_v1');if(legacy){const s=JSON.parse(legacy);data.round=normaliseRound(s);data.tab=['all','out','in'].includes(s.activeTab)?s.activeTab:'all'}}
}catch(e){console.warn('Could not load saved scores',e)}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data));$('save-status').textContent='Saved on device';return true}catch(e){$('save-status').textContent='Not saved — storage unavailable';return false}};
const fmt=t=>t.numeric?t.gross:'—',net=t=>t.numeric?t.net:'—';
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateLabel=d=>new Intl.DateTimeFormat('en-AU',{dateStyle:'medium',timeStyle:'short'}).format(new Date(d));
const badge=s=>!s.played?'blank':s.points>=3?'birdie':s.points===2?'par':s.points===1?'bogey':'wipe';
function renderHeader(){const r=data.round, rating=RATINGS[r.tee];$('player').value=r.player;$('handicap').value=r.handicap;$('white').setAttribute('aria-pressed',r.tee==='white');$('red').setAttribute('aria-pressed',r.tee==='red');$('course-meta').textContent=`Par ${totals(r).par} · Scratch ${rating.scratch} · Slope ${rating.slope}`;$('rating').textContent=`${rating.label} · ${rating.scratch} / ${rating.slope}`;}
function buildCards(){
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',data.tab===b.dataset.tab));
 $('holes').innerHTML=['out','in'].filter(n=>data.tab==='all'||data.tab===n).map(n=>`<div class="section-divider"><span>${n==='out'?'Front 9 (OUT)':'Back 9 (IN)'}</span><span id="total-${n}"></span></div>`+HOLES.filter(h=>h.nine===n).map(h=>`<article class="hole" data-hole="${h.id}"><div class="hole-top"><div class="hole-number"><small>Hole</small><b>${h.id}</b></div><div class="hole-info"><div class="hole-meta"></div><div class="hole-details"><span class="shots"></span><span class="net"></span></div></div><div class="point-label">Pts<b class="blank">—</b></div></div><div class="score-controls"><button data-action="minus" aria-label="Decrease score for hole ${h.id}">−</button><input data-action="input" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="Score" aria-label="Gross score for hole ${h.id}"><button data-action="plus" aria-label="Increase score for hole ${h.id}">+</button><button class="pickup-button" data-action="pickup" aria-label="Pickup on hole ${h.id}" aria-pressed="false">P</button></div></article>`).join('')).join('');
 updateCards();
}
function updateCards(){
 for(const h of HOLES){const card=document.querySelector(`[data-hole="${h.id}"]`);if(!card)continue;const s=holeStats(h,data.round);
 card.classList.toggle('pickup',s.pickup);card.querySelector('.hole-meta').innerHTML=`<b>Par ${s.par}</b><span>·</span><span>${s.m}m</span><span>·</span><span>SI ${s.si}</span>`;
 card.querySelector('.shots').textContent=s.received?`+${s.received} shot${s.received===1?'':'s'}`:'0 shots';card.querySelector('.net').textContent='Net: '+(s.pickup?'P':s.net??'—');const pt=card.querySelector('.point-label b');pt.className=badge(s);pt.textContent=s.points??'—';const input=card.querySelector('input');if(document.activeElement!==input)input.value=s.gross??'';card.querySelector('.pickup-button').setAttribute('aria-pressed',s.pickup)
 }
 for(const n of ['out','in']){const el=$('total-'+n);if(el){const t=totals(data.round,HOLES.filter(h=>h.nine===n));el.textContent=`Par ${t.par} · Gross ${fmt(t)} · ${t.points} pts`}}
}
function updateTotals(){const t=totals(data.round);$('gross').textContent=fmt(t);$('net').textContent=net(t);$('points').textContent=t.points;$('played').textContent=t.played+' / 18';$('pickup-note').hidden=!t.pickups;
 const rows=[['OUT',totals(data.round,HOLES.filter(h=>h.nine==='out'))],['IN',totals(data.round,HOLES.filter(h=>h.nine==='in'))],['TOTAL',t]];
 $('summary').innerHTML=rows.map(([label,v])=>`<tr><th scope="row">${label}</th><td>${v.metres}m</td><td>${v.par}</td><td>${v.shots}</td><td>${fmt(v)}</td><td>${net(v)}</td><td><b>${v.points}</b></td></tr>`).join('');
 $('finish').disabled=!t.played;$('reset').disabled=!t.played;$('round-status').textContent=t.played===18?'All 18 holes played. Save this round to your history.':t.played?`${t.played} of 18 holes played. You can save an unfinished round too.`:'Enter your first score to begin.';
}
function updateScore(id,v){if(validScore(v))data.round.scores[id]=v;else delete data.round.scores[id];save();updateCards();updateTotals()}
function renderHistory(){
 $('export').disabled=!data.history.length;
 if(!data.history.length){$('history').innerHTML='<p class="footnote">Saved rounds will appear here.</p>';return}
 $('history').innerHTML=data.history.map(r=>{const t=totals(r);return `<details class="history-item"><summary><div><strong>${escapeHtml(r.player||'Unnamed player')}</strong><small>${escapeHtml(dateLabel(r.date))} · ${t.played}/18 holes · ${t.played===18?'Complete':'Unfinished'}</small></div><span class="history-points">${t.points} pts</span></summary><div class="history-detail"><p class="footnote">${RATINGS[r.tee].label} · Daily handicap ${r.handicap} · Gross ${fmt(t)} · Net ${net(t)}${t.pickups?' (excluding pickups)':''}</p><table><thead><tr><th>Hole</th><th>Par</th><th>Shots</th><th>Gross</th><th>Net</th><th>Pts</th></tr></thead><tbody>${HOLES.map(h=>{const s=holeStats(h,r);return `<tr><td>${h.id}</td><td>${s.par}</td><td>${s.received}</td><td>${s.gross??'—'}</td><td>${s.pickup?'P':s.net??'—'}</td><td>${s.points??'—'}</td></tr>`}).join('')}</tbody></table></div></details>`}).join('');
}
function refresh(){renderHeader();buildCards();updateTotals();renderHistory()}
$('player').addEventListener('input',e=>{data.round.player=e.target.value;save()});
for(const tee of ['white','red'])$(tee).addEventListener('click',()=>{data.round.tee=tee;save();renderHeader();updateCards();updateTotals()});
function setHc(v){data.round.handicap=clampHandicap(v);$('handicap').value=data.round.handicap;save();updateCards();updateTotals()}
$('hc-minus').addEventListener('click',()=>setHc(data.round.handicap-1));$('hc-plus').addEventListener('click',()=>setHc(data.round.handicap+1));
$('handicap').addEventListener('input',e=>{if(e.target.value!==''&&e.target.validity.valid){data.round.handicap=clampHandicap(e.target.value);save();updateCards();updateTotals()}});
$('handicap').addEventListener('change',e=>setHc(e.target.value===''?data.round.handicap:e.target.value));
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{data.tab=b.dataset.tab;save();buildCards()}));
$('holes').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const id=b.closest('[data-hole]').dataset.hole,h=HOLES.find(h=>h.id===id),current=data.round.scores[id];let v;if(b.dataset.action==='pickup')v=current==='P'?null:'P';else if(typeof current!=='number')v=h[data.round.tee].par;else if(b.dataset.action==='plus')v=Math.min(20,current+1);else v=current>1?current-1:null;updateScore(id,v)});
$('holes').addEventListener('change',e=>{const i=e.target.closest('input[data-action=input]');if(!i)return;const id=i.closest('[data-hole]').dataset.hole,raw=i.value.trim().toUpperCase();if(raw===''||raw==='P'||/^(?:[1-9]|1[0-9]|20)$/.test(raw)){updateScore(id,raw===''?null:raw==='P'?'P':Number(raw))}i.value=data.round.scores[id]??''});
$('holes').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();e.target.blur()}});
const dialog=$('confirm-dialog');let pending=null;
function confirm(title,description,label,callback){$('dialog-title').textContent=title;$('dialog-description').textContent=description;$('dialog-confirm').textContent=label;pending=callback;dialog.returnValue='cancel';dialog.showModal()}
dialog.addEventListener('close',()=>{if(dialog.returnValue==='confirm'&&pending)pending();pending=null});
$('finish').addEventListener('click',()=>{const t=totals(data.round);if(!t.played)return;confirm('Save this round?',t.played<18?'This unfinished round will be saved in your history and a new scorecard will start.':'Your completed round will be saved in your history and a new scorecard will start.','Save & start new',()=>{const prev=data;data={...data,history:[{...normaliseRound(data.round),date:new Date().toISOString()},...data.history],round:{...data.round,scores:{}},tab:'all'};if(!save()){data=prev;alert('Could not save the round. Your current scores have been kept.');return}refresh();window.scrollTo({top:0,behavior:'smooth'})})});
$('reset').addEventListener('click',()=>confirm('Clear current scores?','This removes the current scores without saving them to history. Your player name, tee and handicap will stay.','Clear scores',()=>{const prev=data;data={...data,round:{...data.round,scores:{}},tab:'all'};if(!save()){data=prev;alert('Could not clear saved scores. Your current scores have been kept.');return}refresh();window.scrollTo({top:0,behavior:'smooth'})}));
function csvCell(v){let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
$('export').addEventListener('click',()=>{const rows=[['Saved date','Player','Tees','Daily handicap','Hole','Par','Stroke index','Shots received','Gross','Net','Stableford points']];for(const r of data.history)for(const h of HOLES){const s=holeStats(h,r);rows.push([r.date,r.player,RATINGS[r.tee].label,r.handicap,h.id,s.par,s.si,s.received,s.gross,s.pickup?'P':s.net,s.points])}const url=URL.createObjectURL(new Blob([rows.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='stableford-round-history.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});
$('install').addEventListener('click',async()=>{if(!installPrompt)return;await installPrompt.prompt();installPrompt=null;$('install').hidden=true});
window.addEventListener('appinstalled',()=>{$('install').hidden=true;$('install-help').textContent='Scorecard installed.'});
if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('install-help').textContent='Scorecard installed.';
if('serviceWorker'in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offline-status').textContent='Ready to use offline on this device.'}).catch(()=>{$('offline-status').textContent='Offline setup unavailable. Use HTTPS or localhost to enable it.'})}else $('offline-status').textContent='Open through HTTPS or localhost to enable offline use.';
refresh();save();
