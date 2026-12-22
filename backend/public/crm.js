/* ===================== CRM (prototipe) ===================== */
const ST=['Baru','Dikualifikasi','Konsultasi','Penawaran','Selesai'];
let CFG={};const HR=36e5,DAY=864e5;
const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let DB={leads:[],logs:[],cfg:{},users:[]};
async function api(path,o={}){const h={'X-Requested-With':'fetch'};let body;if(o.body!==undefined){h['Content-Type']='application/json';body=JSON.stringify(o.body)}const r=await fetch('/api'+path,{method:o.method||'GET',headers:h,body,credentials:'same-origin'});let d={};try{d=await r.json()}catch(e){}if(!r.ok)throw Object.assign(new Error(d.error||'Terjadi kesalahan.'),{status:r.status});return d}
async function refresh(){DB=await api('/state');CFG=DB.cfg}
async function run(fn,ok){try{await fn();await refresh();if(ok)toast(ok);draw()}catch(e){if(e.status===401){U.u=null;draw();return}toast(e.message)}}
const picNames=()=>DB.users.filter(u=>u.peran==='pic'&&u.aktif).map(u=>u.nama);
const U={u:null,view:'dash',open:null,tab:'ring',per:30,P:{q:'',s:'',p:'',pic:'',sort:'created',dir:-1,page:1},K:{pic:'',p:''},T:'all',lq:''};
const $c=document.getElementById('crm'),$d=document.getElementById('cd');
const $m=document.body.appendChild(Object.assign(document.createElement('div'),{id:'cmod'})),$t=document.body.appendChild(Object.assign(document.createElement('div'),{id:'ctoast'}));
const ICON={dash:'<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',pipe:'<path d="M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v5h-4z"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',task:'<path d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',cli:'<path d="M3 21V7l9-4 9 4v14M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01"/>',log:'<path d="M12 8v5l3 2M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/>',set:'<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',bell:'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',plus:'<path d="M12 5v14M5 12h14"/>',dl:'<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"/>',ul:'<path d="M12 15V3m0 0l-4 4m4-4l4 4M4 21h16"/>',mail:'<path d="M4 4h16v16H4zM4 7l8 6 8-6"/>',out:'<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const fmt=t=>new Date(t).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),fd=t=>new Date(t).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'});
const ago=t=>{const m=(Date.now()-t)/6e4;return m<60?Math.max(1,Math.round(m))+' mnt':m<1440?Math.round(m/60)+' jam':Math.round(m/1440)+' hari'};
const closed=l=>l.stage>=4,init=n=>(n||'?').trim().slice(0,2).toUpperCase();
const slaS=l=>l.first?(l.first<=l.due?'Terpenuhi':'Terlewat'):(closed(l)?'-':(Date.now()>l.due?'Terlambat':(l.due-Date.now()<(l.due-l.created)*.25?'Mendekati':'Aman')));
const slaC=s=>s==='Terpenuhi'||s==='Aman'?'ok':s==='Mendekati'?'warn':s==='-'?'':'bad';
const slaChip=l=>{const s=slaS(l);return s==='-'?'':`<span class="k-chip ${slaC(s)}">${s}</span>`};
const can=l=>U.u&&(U.u.role==='manajer'||(U.u.role==='pic'&&l.picId===U.u.id)),mine=l=>U.u.role!=='pic'||l.picId===U.u.id;
const vis=()=>DB.leads.filter(mine),mgr=()=>U.u.role==='manajer';
const pChip=l=>`<span class="k-chip ${l.prio}">${l.prio} · ${l.skor}</span>`;
function toast(m){const e=document.createElement('div');e.textContent=m;$t.appendChild(e);setTimeout(()=>e.remove(),3200)}
function modal(h){$m.innerHTML='<div>'+h+'</div>';$m.classList.add('on')}function mc(){$m.classList.remove('on')}
$m.addEventListener('click',e=>{if(e.target===$m)mc()});
let askCb=null;function ask(t,lab,cb){askCb=cb;modal(`<h3>${t}</h3><label class="k-lab">${lab}</label><textarea id="mi" class="k-in w" rows="3"></textarea><div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="askOk()">Simpan</button></div>`);setTimeout(()=>document.getElementById('mi').focus(),30)}
function askOk(){const v=document.getElementById('mi').value.trim();if(!v){toast('Kolom wajib diisi.');return}mc();askCb(v)}
const pageRole=()=>document.body.dataset.crmRole||null;
const crmRole=()=>pageRole()||(location.hash==='#crm'?'':null);
async function staffPath(){const s=await api('/staff-path');history.replaceState({},'',s.path)}
async function route(){const on=crmRole()!==null;document.body.classList.toggle('crm-open',on);if(!on)return;if(!U.u){try{const m=await api('/me');U.u={id:m.id,name:m.nama,role:m.peran};await refresh()}catch(e){}}const want=pageRole();if(U.u&&want!==U.u.role){try{await staffPath()}catch(e){}}draw()}
async function login(){const er=document.getElementById('lerr');er.textContent='';try{await api('/login',{method:'POST',body:{email:document.getElementById('le').value,password:document.getElementById('lp').value}});const m=await api('/me');U.u={id:m.id,name:m.nama,role:m.peran};await refresh();try{await staffPath()}catch(e){};U.view='dash';U.open=null;draw()}catch(x){er.textContent=x.message}}
function out(){api('/logout',{method:'POST'}).catch(()=>{}).finally(()=>{U.u=null;U.open=null;DB={leads:[],logs:[],cfg:CFG,users:[]};location.href=document.body.dataset.homeUrl||'/'})}
function draw(){if(!U.open)$d.classList.remove('on');if(!U.u){$c.innerHTML=`<div class="k-login"><div class="k-lb"><div class="k-brand"><i>IBB</i>PT Indo Buana Berkah</div><h1>Pusat pengelolaan prospek B2B</h1><p>Catat setiap inquiry, tentukan prioritas, pantau batas respons, dan lihat perkembangan pipeline dalam satu tempat.</p><ul><li>Skor prioritas dan SLA otomatis</li><li>Pipeline dan riwayat tahapan</li><li>Tugas tindak lanjut dan log audit</li></ul></div><div class="k-lf"><form class="k-lc" onsubmit="login();return false"><h2>Masuk ke CRM</h2><p>Gunakan akun staf yang diberikan manajer.</p><label class="k-lab">Email</label><input id="le" class="k-in w" type="email" autocomplete="username" required><label class="k-lab">Password</label><input id="lp" class="k-in w" type="password" autocomplete="current-password" required><div id="lerr" style="color:#c0392b;margin-top:.6rem;min-height:1.2rem" role="alert"></div><div style="display:flex;gap:.5rem;margin-top:.8rem"><button class="k-b" type="submit">Masuk</button><button type="button" class="k-b s" onclick="location.href=document.body.dataset.homeUrl||'/'">Kembali ke situs</button></div></form></div></div>`;return}
 const od=vis().filter(l=>!closed(l)&&slaS(l)==='Terlambat').length,nav=[['dash','Dashboard'],['pipe','Pipeline'],['list','Prospek'],['task','Tugas'],['cli','Klien']],ad=[['log','Log audit']].concat(mgr()?[['set','Pengaturan']]:[]);
 const tk=taskList().filter(x=>!x.a.done&&x.a.rem<Date.now()).length,bd={list:od,task:tk};
 const roleLbl=U.u.role==='admin'?'Owner (Pantau)':U.u.role;
 $c.innerHTML=`<div class="k-app"><aside class="k-side"><div class="k-brand"><i>IBB</i>CRM</div><div class="k-sec">Menu</div>${nav.map(n=>`<button class="k-nv ${U.view===n[0]?'on':''}" onclick="go('${n[0]}')">${ic(n[0])}${n[1]}${bd[n[0]]?`<b>${bd[n[0]]}</b>`:''}</button>`).join('')}<div class="k-sec">Administrasi</div>${ad.map(n=>`<button class="k-nv ${U.view===n[0]?'on':''}" onclick="go('${n[0]}')">${ic(n[0])}${n[1]}</button>`).join('')}</aside>
 <header class="k-top"><div class="k-search">${ic('search')}<input id="gs" placeholder="Cari prospek, instansi, atau tiket   ( / )" oninput="gsearch(this.value)" autocomplete="off"><div id="gsr" class="k-sr" style="display:none"></div></div><div class="k-user"><button class="k-ico" aria-label="Notifikasi" onclick="np()">${ic('bell')}${od+tk?`<b>${od+tk}</b>`:''}</button><div class="k-av">${init(U.u.name)}</div><div><b>${esc(U.u.name)}</b><br><small style="color:var(--mu)">${roleLbl}</small></div><button class="k-ico" aria-label="Keluar" title="Keluar" onclick="out()">${ic('out')}</button></div><div id="npn"></div></header><main class="k-main" id="kv"></main></div>`;rc();if(U.open)drawer()}
function go(v){U.view=v;U.open=null;draw()}
function rc(keep){const f=keep&&document.activeElement&&document.activeElement.id,v=({dash:vDash,pipe:vPipe,list:vList,task:vTask,cli:vCli,log:vLog,set:vSet})[U.view]();document.getElementById('kv').innerHTML=v;if(f){const e=document.getElementById(f);if(e){e.focus();try{e.setSelectionRange(e.value.length,e.value.length)}catch(x){}}}}
const ph=(t,s,a)=>`<div class="k-ph"><div><h2>${t}</h2><p>${s||''}</p></div><div style="display:flex;gap:.5rem;flex-wrap:wrap">${a||''}</div></div>`;
function gsearch(q){const b=document.getElementById('gsr');q=q.trim().toLowerCase();if(!q){b.style.display='none';return}const r=vis().filter(l=>(l.instansi+l.no+l.nama+l.email).toLowerCase().includes(q)).slice(0,6);b.innerHTML=r.length?r.map(l=>`<div onclick="openLead('${l.no}');document.getElementById('gsr').style.display='none'"><b>${esc(l.instansi)}</b><small>${l.no} · ${ST[l.stage]} · ${esc(l.kat)}</small></div>`).join(''):'<div><small>Tidak ada hasil.</small></div>';b.style.display='block'}
document.addEventListener('keydown',e=>{if(!U.u||!document.body.classList.contains('crm-open'))return;if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();document.getElementById('gs').focus()}if(e.key==='Escape'){mc();if(U.open){U.open=null;$d.classList.remove('on')}}});
function taskList(){const r=[];DB.leads.filter(mine).forEach(l=>l.acts.forEach((a,i)=>{if(a.rem)r.push({l,a,i})}));return r.sort((x,y)=>x.a.rem-y.a.rem)}
function np(){const b=document.getElementById('npn');if(b.innerHTML){b.innerHTML='';return}const o=vis().filter(l=>!closed(l)&&['Terlambat','Mendekati'].includes(slaS(l))),t=taskList().filter(x=>!x.a.done&&x.a.rem<Date.now()+DAY);
 b.innerHTML=`<div class="k-np"><h4>Notifikasi</h4>${o.map(l=>`<div onclick="openLead('${l.no}');np()"><b>${esc(l.instansi)}</b> <span class="k-chip ${slaC(slaS(l))}">${slaS(l)}</span><br><small>Batas respons ${fmt(l.due)}</small></div>`).join('')}${t.map(x=>`<div onclick="openLead('${x.l.no}');np()"><b>Tugas: ${esc(x.a.cat)}</b><br><small>${esc(x.l.instansi)} · ${fmt(x.a.rem)}</small></div>`).join('')}${o.length+t.length?'':'<div><small>Tidak ada notifikasi.</small></div>'}</div>`}
/* ---------- Dashboard ---------- */
let SLA_F = 'all';
let PIPE_SLA_F = 'all';

function picLabel(l){
  return l.pic_name || l.pic || l.owner_name || l.assigned_to || 'Belum ada PIC';
}
function setSlaFilter(f){
  SLA_F = f;
  rc();
}
function goPipelineSla(f){
  PIPE_SLA_F = f || 'all';
  if (typeof go === 'function') go('pipe');
  else if (typeof U === 'object' && 'v' in U) { U.v = 'pipe'; rc(); }
}
function vDash(){const P=U.per,all=vis(),L=P?all.filter(l=>l.created>=Date.now()-P*DAY):all,fr=L.filter(l=>l.first),met=fr.filter(l=>l.first<=l.due).length,avg=fr.length?fr.reduce((a,l)=>a+(l.first-l.created),0)/fr.length/HR:0;
 const open=all.filter(l=>!closed(l)),late=open.filter(l=>['Terlambat','Mendekati'].includes(slaS(l))),done=L.filter(l=>l.stage===4).length;
 const isNoPic=l=>!l.pic;
 const lateF=late.filter(l=>SLA_F==='all'?true:SLA_F==='nopic'?isNoPic(l):slaS(l)===SLA_F);
 const cntLate=late.filter(l=>slaS(l)==='Terlambat').length,cntSoon=late.filter(l=>slaS(l)==='Mendekati').length,cntNoPic=late.filter(isNoPic).length;
 const reach=l=>Math.max(0,...l.hist.map(h=>({Baru:0,Dikualifikasi:1,Konsultasi:2,Penawaran:3,Selesai:4}[h.ke]||0)));
 const fn=['Masuk','Dikualifikasi','Konsultasi','Penawaran','Selesai'].map((k,i)=>[k,L.filter(l=>reach(l)>=i).length]);
 const bar=(k,v,m,c)=>`<div class="k-bar"><span>${esc(k)}</span><i style="width:${m?Math.max(v/m*100,v?3:0):0}%;${c?'background:'+c:''}"></i><span>${v}</span></div>`;
 const wk=[];for(let i=7;i>=0;i--){const a=Date.now()-(i+1)*7*DAY,b=Date.now()-i*7*DAY;wk.push(all.filter(l=>l.created>=a&&l.created<b).length)}const wm=Math.max(1,...wk);
 const trend=`<svg viewBox="0 0 320 120" style="width:100%">${wk.map((v,i)=>`<rect x="${i*40+8}" y="${100-v/wm*80}" width="26" height="${v/wm*80}" rx="4" fill="#1a7a4a" opacity="${.45+i*.07}"/><text x="${i*40+21}" y="${96-v/wm*80}" font-size="10" text-anchor="middle" fill="#44564d">${v}</text><text x="${i*40+21}" y="114" font-size="9" text-anchor="middle" fill="#6a7a72">M-${7-i||'0'}</text>`).join('')}</svg>`;
 const pr=['Tinggi','Sedang','Rendah'].map(p=>[p,L.filter(l=>l.prio===p).length]),tot=Math.max(1,L.length),cl=['#c0661a','#3a5a8c','#9aa8a0'];let off=0;
 const donut=`<svg viewBox="0 0 120 120" style="width:130px">${pr.map((x,i)=>{const len=x[1]/tot*251.3,s=`<circle cx="60" cy="60" r="40" fill="none" stroke="${cl[i]}" stroke-width="18" stroke-dasharray="${len} ${251.3-len}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`;off+=len;return s}).join('')}<text x="60" y="64" text-anchor="middle" font-size="18" font-weight="800">${L.length}</text></svg>`;
 const kt={};L.forEach(l=>kt[l.kat]=(kt[l.kat]||0)+1);const km=Math.max(1,...Object.values(kt)),src={};L.forEach(l=>src[l.src]=(src[l.src]||0)+1);const sm=Math.max(1,...Object.values(src));
 const tasks=taskList().filter(x=>!x.a.done&&x.a.rem<Date.now()+DAY).slice(0,5);
 const subTitle=U.u.role==='admin'?'Mode pemantauan Owner (hanya baca)':'Ringkasan kinerja pengelolaan prospek';
 return ph('Dashboard',subTitle,`<div class="k-seg">${[[7,'7 hari'],[30,'30 hari'],[90,'90 hari'],[0,'Semua']].map(x=>`<button class="${U.per===x[0]?'on':''}" onclick="U.per=${x[0]};rc()">${x[1]}</button>`).join('')}</div>`)+
 `<div class="k-kpis"><div class="k-card k-kpi"><small>Total prospek</small><b>${L.length}</b><em>${L.filter(l=>l.stage===0).length} masih Baru</em></div><div class="k-card k-kpi"><small>Kepatuhan SLA</small><b>${fr.length?Math.round(met/fr.length*100):0}%</b><em>${met} dari ${fr.length} respons tepat waktu</em></div><div class="k-card k-kpi"><small>Respons pertama rata-rata</small><b>${avg.toFixed(1)} jam</b><em>jam kalender</em></div><div class="k-card k-kpi ${late.length?'w':''}" style="cursor:pointer" title="Klik untuk melihat tugas mendekati deadline (H-7)" onclick="U.T='h7';go('task')"><small>Mendekati atau lewat SLA</small><b>${late.length}</b><em>prospek terbuka</em></div><div class="k-card k-kpi"><small>Selesai</small><b>${done}</b><em>${L.length?Math.round(done/L.length*100):0}% dari seluruh prospek</em></div></div>
 <div class="k-g2"><div class="k-card"><h3>Prospek masuk per minggu</h3>${trend}</div><div class="k-card"><h3>Distribusi prioritas</h3><div style="display:flex;align-items:center;gap:1rem">${donut}<div>${pr.map((x,i)=>`<div style="margin:.3rem 0"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${cl[i]};margin-right:.4rem"></span>${x[0]} <b>${x[1]}</b></div>`).join('')}</div></div></div></div>
 <div class="k-g3"><div class="k-card"><h3>Funnel</h3>${fn.map((f,i)=>bar(f[0],f[1],fn[0][1])+(i&&fn[i-1][1]?`<div style="text-align:right;font-size:.68rem;color:var(--mu);margin-top:-.2rem">${Math.round(f[1]/fn[i-1][1]*100)}% dari tahap sebelumnya</div>`:'')).join('')}</div><div class="k-card"><h3>Kategori layanan</h3>${Object.entries(kt).sort((a,b)=>b[1]-a[1]).map(e=>bar(e[0],e[1],km)).join('')||'<div class="k-empty">Belum ada data.</div>'}</div><div class="k-card"><h3>Sumber inquiry</h3>${Object.entries(src).map(e=>bar(e[0],e[1],sm,'#3a5a8c')).join('')||'<div class="k-empty">Belum ada data.</div>'}</div></div>
 <div class="k-g2" style="grid-template-columns:1fr 1fr"><div class="k-card"><div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;flex-wrap:wrap;margin-bottom:.5rem"><h3 style="margin:0">Perlu perhatian (SLA)</h3><div style="display:flex;align-items:center;gap:.35rem;flex-wrap:wrap">${[['all','Semua',late.length,'#1f5c3f','#eef5f0'],['Terlambat','Terlambat',cntLate,'#9e2a2b','#fdecec'],['Mendekati','Mendekati',cntSoon,'#8a5a00','#fff4d6'],['nopic','Tanpa PIC',cntNoPic,'#334155','#f1f5f9']].map(([k,lbl,n,fg,bg])=>{const on=SLA_F===k;const st=on?'background:#1f5c3f;color:#fff;border-color:#1f5c3f':`background:${bg};color:${fg};border-color:transparent`;const nSt=on?'background:rgba(255,255,255,.22);color:#fff':'background:rgba(0,0,0,.06);color:inherit';return`<button type="button" onclick="setSlaFilter('${k}')" style="display:inline-flex;align-items:center;gap:.32rem;padding:.24rem .62rem;border-radius:999px;border:1px solid;font-size:.73rem;font-weight:600;cursor:pointer;line-height:1.2;${st}">${lbl}<span style="padding:.06rem .36rem;border-radius:999px;font-size:.68rem;font-weight:700;${nSt}">${n}</span></button>`}).join('')}<a href="#crm" onclick="goPipelineSla('${SLA_F}');return false" style="display:inline-flex;align-items:center;gap:.25rem;padding:.26rem .65rem;border-radius:999px;background:#f4f6f5;color:#1f2937;font-size:.73rem;font-weight:600;text-decoration:none;margin-left:.15rem">Lihat Detail →</a></div></div>${lateF.length?lateF.map(l=>`<div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.45rem 0;border-bottom:1px solid #eef2ef;cursor:pointer" onclick="openLead('${l.no}')"><span><b>${esc(l.instansi)}</b><br><small style="color:var(--mu)">${l.no} · batas ${fmt(l.due)} · PIC: ${esc(picLabel(l))}</small></span><span style="display:inline-flex;align-items:center;gap:.35rem;flex-shrink:0">${pChip(l)}${slaChip(l)}</span></div>`).join(''):'<div class="k-empty">Tidak ada prospek yang perlu perhatian.</div>'}</div><div class="k-card"><h3>Tugas hari ini <a href="#crm" onclick="go('task');return false" style="font-weight:500;font-size:.74rem">Lihat semua</a></h3>${tasks.length?tasks.map(x=>`<div style="padding:.4rem 0;border-bottom:1px solid #eef2ef;cursor:pointer" onclick="openLead('${x.l.no}')"><b>${esc(x.a.cat)}</b><br><small style="color:var(--mu)">${esc(x.l.instansi)} · <span style="color:${x.a.rem<Date.now()?'#c0392b':'inherit'}">${fmt(x.a.rem)}</span></small></div>`).join(''):'<div class="k-empty">Tidak ada tugas.</div>'}</div></div>`}

/* ---------- Pipeline ---------- */
function vPipe(){const cols=[['Baru',[0]],['Dikualifikasi',[1]],['Konsultasi',[2]],['Penawaran',[3]],['Selesai',[4]]],K=U.K,sf=typeof PIPE_SLA_F!=='undefined'?PIPE_SLA_F:'all',A=vis().filter(l=>(!K.pic||l.pic===K.pic||(K.pic==='-'&&!l.pic))&&(!K.p||l.prio===K.p)&&(sf==='all'?true:sf==='nopic'?(!l.pic&&l.stage!==4):slaS(l)===sf));
 return ph('Pipeline',U.u.role==='admin'?'Mode pantau perkembangan tahapan prospek':'Seret kartu untuk mengubah tahapan','')+`<div class="k-tb"><select class="k-in" onchange="U.K.pic=this.value;rc()"><option value="">Semua PIC</option>${picNames().map(p=>`<option ${K.pic===p?'selected':''}>${p}</option>`).join('')}<option value="-" ${K.pic==='-'?'selected':''}>Belum ditugaskan</option></select><select class="k-in" onchange="U.K.p=this.value;rc()"><option value="">Semua prioritas</option>${['Tinggi','Sedang','Rendah'].map(p=>`<option ${K.p===p?'selected':''}>${p}</option>`).join('')}</select><select class="k-in" onchange="PIPE_SLA_F=this.value;rc()"><option value="all" ${sf==='all'?'selected':''}>Semua SLA</option><option value="Terlambat" ${sf==='Terlambat'?'selected':''}>Terlambat</option><option value="Mendekati" ${sf==='Mendekati'?'selected':''}>Mendekati</option><option value="Terpenuhi" ${sf==='Terpenuhi'?'selected':''}>Terpenuhi</option><option value="nopic" ${sf==='nopic'?'selected':''}>Belum ditugaskan</option></select></div>
 <div class="k-kb">${cols.map(c=>{const a=A.filter(l=>c[1].includes(l.stage));return`<div class="k-col" ondragover="event.preventDefault()" ondrop="dp(event,${c[1][0]})"><h4>${c[0]}<b>${a.length}</b></h4>${a.map(l=>`<div class="k-lc2" ${can(l)&&!closed(l)?`draggable="true" ondragstart="dg(event,'${l.no}')"`:''} onclick="openLead('${l.no}')"><b>${esc(l.instansi)}</b><small>${esc(l.kat)}</small><div class="f">${pChip(l)}${l.stage===4?'<span class="k-chip ok">Selesai</span>':slaChip(l)}</div><div class="f"><small>${l.pic?`<span class="k-av" style="display:inline-grid;width:20px;height:20px;font-size:.6rem;vertical-align:middle">${init(l.pic)}</span> ${l.pic}`:'Belum ditugaskan'}</small><small>${ago(l.created)}</small></div></div>`).join('')||'<div class="k-empty" style="padding:1rem">Kosong</div>'}</div>`}).join('')}</div>`}
function dg(e,no){e.dataTransfer.setData('text/plain',no)}
function dp(e,to){e.preventDefault();const l=DB.leads.find(x=>x.no===e.dataTransfer.getData('text/plain'));if(!l||to===l.stage)return;setStage(l.no,to)}
function setStage(no,to){const l=DB.leads.find(x=>x.no===no);if(!l||!can(l)||to===l.stage)return;
  if(to===4){
    modal(`<h3>Tutup prospek</h3><p style="color:var(--mu)">Pilih hasil akhir prospek ${esc(no)}.</p>
    <label class="k-lab">Hasil *</label><select id="hs" class="k-in w"><option value="menang">Menang</option><option value="kalah">Kalah</option></select>
    <label class="k-lab">Nilai estimasi (Rp, opsional)</label><input id="hn" class="k-in w" type="number" min="0" step="1000" placeholder="contoh: 150000000">
    <label class="k-lab">Alasan kalah (wajib jika kalah)</label><textarea id="ha" class="k-in w" rows="3" placeholder="Contoh: kalah harga / memilih vendor lain / kebutuhan ditunda"></textarea>
    <div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="saveStage('${no}',4,true)">Simpan</button></div>`);
    return;
  }
  run(()=>api('/leads/'+no+'/stage',{method:'POST',body:{to}}),'Tahapan diubah ke '+ST[to])}
function saveStage(no,to,close){
  const body={to};
  if(close){body.hasil=document.getElementById('hs').value;body.alasan_kalah=document.getElementById('ha').value.trim();const nv=document.getElementById('hn').value;body.nilai_estimasi=nv===''?null:Number(nv);if(body.hasil==='kalah'&&!body.alasan_kalah){toast('Alasan kalah wajib diisi.');return}}
  run(async()=>{await api('/leads/'+no+'/stage',{method:'POST',body});mc()},'Tahapan diubah ke '+ST[to])
}
function setPic(no,v){if(U.u.role!=='manajer')return;run(()=>api('/leads/'+no+'/pic',{method:'POST',body:{pic_id:v||null}}),'PIC diperbarui')}

/* ---------- Prospek & Impor CSV ---------- */
function filt(){const P=U.P;let a=vis().filter(l=>(!P.q||(l.instansi+l.no+l.nama+l.email).toLowerCase().includes(P.q.toLowerCase()))&&(P.s===''||l.stage==P.s)&&(!P.p||l.prio===P.p)&&(!P.pic||l.pic===P.pic));const g={created:l=>l.created,skor:l=>l.skor,instansi:l=>l.instansi.toLowerCase(),stage:l=>l.stage,due:l=>l.due,kat:l=>l.kat};return a.sort((x,y)=>{const A=g[P.sort](x),B=g[P.sort](y);return(A>B?1:A<B?-1:0)*P.dir})}
function sortBy(c){const P=U.P;if(P.sort===c)P.dir*=-1;else{P.sort=c;P.dir=1}rc()}
function vList(){const P=U.P,a=filt(),pages=Math.max(1,Math.ceil(a.length/10));if(P.page>pages)P.page=pages;const rows=a.slice((P.page-1)*10,P.page*10),arr=c=>P.sort===c?(P.dir>0?' ▲':' ▼'):'';
 const actBtns=`<button type="button" class="k-b s" onclick="csv()">${ic('dl')}Ekspor CSV</button>`+(U.u.role==='admin'?'':`<button type="button" class="k-b s" onclick="importModal()">${ic('ul')}Impor CSV</button><button type="button" class="k-b" style="background:#1a7a4a;color:#fff" onclick="addLead()">${ic('plus')}Tambah prospek</button>`);
 return ph('Prospek',a.length+' prospek ditemukan',actBtns)+`<div class="k-tb"><input id="fq" class="k-in" style="width:260px" placeholder="Cari instansi, tiket, nama" value="${esc(P.q)}" oninput="U.P.q=this.value;U.P.page=1;rc(true)"><select class="k-in" onchange="U.P.s=this.value;U.P.page=1;rc()"><option value="">Semua tahapan</option>${ST.map((s,i)=>`<option value="${i}" ${P.s!==''&&P.s==i?'selected':''}>${s}</option>`).join('')}</select><select class="k-in" onchange="U.P.p=this.value;U.P.page=1;rc()"><option value="">Semua prioritas</option>${['Tinggi','Sedang','Rendah'].map(p=>`<option ${P.p===p?'selected':''}>${p}</option>`).join('')}</select><select class="k-in" onchange="U.P.pic=this.value;U.P.page=1;rc()"><option value="">Semua PIC</option>${picNames().map(p=>`<option ${P.pic===p?'selected':''}>${p}</option>`).join('')}</select></div>
 <table class="k-tbl"><tr><th onclick="sortBy('instansi')">Instansi${arr('instansi')}</th><th onclick="sortBy('kat')">Kategori${arr('kat')}</th><th onclick="sortBy('skor')">Prioritas${arr('skor')}</th><th onclick="sortBy('stage')">Tahapan${arr('stage')}</th><th>PIC</th><th onclick="sortBy('due')">SLA${arr('due')}</th><th onclick="sortBy('created')">Masuk${arr('created')}</th></tr>${rows.map(l=>`<tr class="r" onclick="openLead('${l.no}')"><td><b>${esc(l.instansi)}</b><br><small style="color:var(--mu)">${l.no} · ${esc(l.jenis)}</small></td><td>${esc(l.kat)}</td><td>${pChip(l)}</td><td>${ST[l.stage]}</td><td>${l.pic||'<span style="color:var(--mu)">-</span>'}</td><td>${slaChip(l)}</td><td>${ago(l.created)} lalu</td></tr>`).join('')||'<tr><td colspan="7" class="k-empty">Tidak ada prospek yang cocok.</td></tr>'}</table>
 <div class="k-pg"><span>Halaman ${P.page} dari ${pages}</span><span><button class="k-b s sm" ${P.page<=1?'disabled':''} onclick="U.P.page--;rc()">Sebelumnya</button> <button class="k-b s sm" ${P.page>=pages?'disabled':''} onclick="U.P.page++;rc()">Berikutnya</button></span></div>`}
function csv(){location.href='/api/export.csv'}
let IMP_ROWS=[];
function dlTemplate(){
  const hdr=['Nama','Email','Instansi','Jenis','Kategori','Target','Anggaran','Keterangan','Sumber'];
  const ex=['Budi Santoso','budi@contoh.co.id','PT Contoh Nusantara','Swasta','Pengembangan Perangkat Lunak','Dalam 1 bulan','Rp100 juta sampai Rp500 juta','Kebutuhan pengembangan sistem portal internal perusahaan beserta integrasi API.','Email'];
  const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
  const blob=new Blob(['\ufeff'+[hdr,ex].map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(blob),download:'template-impor-prospek.csv'});
  document.body.appendChild(a);a.click();a.remove();
}
function parseCSV(txt){
  const lines=[],sep=(txt.split(/\r?\n/)[0]||'').includes(';')?';':',';
  let cur='',row=[],q=false;
  for(let i=0;i<txt.length;i++){
    const c=txt[i],n=txt[i+1];
    if(c==='"'&&q&&n==='"'){cur+='"';i++}
    else if(c==='"'){q=!q}
    else if(c===sep&&!q){row.push(cur.trim());cur=''}
    else if((c==='\n'||(c==='\r'&&n==='\n'))&&!q){if(c==='\r')i++;row.push(cur.trim());if(row.some(Boolean))lines.push(row);row=[];cur=''}
    else cur+=c;
  }
  if(cur||row.length){row.push(cur.trim());if(row.some(Boolean))lines.push(row)}
  return lines;
}
function importModal(){
  if(U.u.role==='admin'){toast('Administrator (Owner) hanya memiliki akses pantau.');return}
  IMP_ROWS=[];
  modal(`<h3>Impor prospek dari CSV</h3>
  <p style="color:var(--mu)">Unggah berkas <b>.csv</b> sesuai format template. Sistem akan memeriksa validitas kolom sebelum data disimpan.</p>
  <div style="margin:.6rem 0"><button type="button" class="k-b s sm" onclick="dlTemplate()">${ic('dl')}Unduh template CSV</button></div>
  <label class="k-lab">Pilih berkas CSV *</label>
  <input id="impf" type="file" accept=".csv,text/csv" class="k-in w" onchange="checkImportFile(this.files[0])">
  <div id="impst" style="margin-top:.8rem;padding:.7rem;border-radius:8px;display:none;font-size:.82rem"></div>
 <div class="k-mf"><button type="button" class="k-b s" onclick="mc()">Batal</button><button id="impbtn" type="button" class="k-b" style="display:none;background:#1a7a4a;color:#fff" onclick="runImport()">Impor ke CRM</button></div>`);
}
function checkImportFile(f){
  const st=document.getElementById('impst'),btn=document.getElementById('impbtn');
  IMP_ROWS=[];btn.style.display='none';st.style.display='block';
  const fail=(msg,det=[])=>{st.style.background='#fdf0ef';st.style.border='1px solid #e6b0aa';st.style.color='#922b21';st.innerHTML=`<b>Format tidak sesuai:</b> ${esc(msg)}${det.length?`<ul style="margin:.4rem 0 0 1.1rem">${det.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`:''}`;toast('Format CSV belum sesuai.')};
  if(!f)return fail('Berkas belum dipilih.');
  if(!f.name.toLowerCase().endsWith('.csv'))return fail('Ekstensi berkas harus .csv');
  if(f.size>1024*1024)return fail('Ukuran berkas maksimal 1 MB.');
  const rd=new FileReader();
  rd.onload=()=>{
    const txt=String(rd.result||'').replace(/^\ufeff/,'');
    const rows=parseCSV(txt);
    if(rows.length<2)return fail('Berkas CSV kosong atau hanya berisi header.');
    const reqHdr=['nama','email','instansi','jenis','kategori','target','anggaran','keterangan','sumber'];
    const hdr=rows[0].map(h=>h.toLowerCase().trim());
    const miss=reqHdr.filter(k=>!hdr.includes(k));
    if(miss.length)return fail('Kolom header wajib tidak lengkap: '+miss.join(', '));
    const idx=Object.fromEntries(reqHdr.map(k=>[k,hdr.indexOf(k)]));
    const validJenis=['BUMN','Swasta','BUMD'];
    const validKat=['Pengembangan Perangkat Lunak','Pengadaan Hardware & Software','IT Infrastructure','Solusi IoT','IT Professional Staffing','Networking & Security','Kartu dan Chip Uang Elektronik','Produk Prabayar','Lainnya'];
    const validTgt=Object.keys(CFG.tgt||{});
    const validAng=['',...Object.keys(CFG.ang||{}).filter(Boolean)];
    const validSrc=['Formulir web','Email','WhatsApp','Telepon','Referral','Lainnya'];
    const errs=[],parsed=[];
    rows.slice(1).forEach((r,i)=>{
      const ln=i+2,d={nama:r[idx.nama]||'',email:(r[idx.email]||'').toLowerCase(),instansi:r[idx.instansi]||'',jenis:r[idx.jenis]||'',kategori:r[idx.kategori]||'',target:r[idx.target]||'',anggaran:r[idx.anggaran]||'',keterangan:r[idx.keterangan]||'',sumber:r[idx.sumber]||'Email'};
      if(!d.nama||!d.instansi||!d.keterangan)errs.push(`Baris ${ln}: Nama, Instansi, dan Keterangan wajib diisi.`);
      else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email))errs.push(`Baris ${ln}: Format email "${d.email}" tidak valid.`);
      else if(!validJenis.includes(d.jenis))errs.push(`Baris ${ln}: Jenis "${d.jenis}" harus BUMN, Swasta, atau BUMD.`);
      else if(!validKat.includes(d.kategori))errs.push(`Baris ${ln}: Kategori "${d.kategori}" tidak terdaftar.`);
      else if(!validTgt.includes(d.target))errs.push(`Baris ${ln}: Target "${d.target}" tidak sesuai pilihan.`);
      else if(!validAng.includes(d.anggaran))errs.push(`Baris ${ln}: Anggaran "${d.anggaran}" tidak sesuai pilihan.`);
      else if(!validSrc.includes(d.sumber))errs.push(`Baris ${ln}: Sumber "${d.sumber}" tidak sesuai pilihan.`);
      else parsed.push(d);
    });
    if(errs.length)return fail(`Ditemukan ${errs.length} kesalahan format.`,errs.slice(0,6));
    IMP_ROWS=parsed;btn.style.display='inline-flex';
    st.style.background='#eafaf1';st.style.border='1px solid #a9dfbf';st.style.color='#1e8449';
    st.innerHTML=`<b>Format sesuai!</b> Ditemukan <b>${parsed.length} prospek</b> valid dan siap ditambahkan (skor prioritas & SLA akan dihitung otomatis).`;
    toast('Format CSV sesuai ('+parsed.length+' baris siap diimpor)');
  };
  rd.readAsText(f,'UTF-8');
}
function runImport(){
  if(!IMP_ROWS.length)return;
  run(async()=>{const r=await api('/leads/import',{method:'POST',body:{rows:IMP_ROWS}});mc();toast(r.count+' prospek berhasil diimpor')});
}
function addLead(){if(U.u.role==='admin'){toast('Administrator (Owner) hanya memiliki akses pantau.');return}const o=(a,c)=>a.map(x=>`<option>${x}</option>`).join('');modal(`<h3>Tambah prospek</h3><p style="color:var(--mu)">Untuk inquiry yang masuk lewat email, WhatsApp, telepon, atau referral.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:.2rem .7rem"><div><label class="k-lab">Nama kontak *</label><input id="an" class="k-in w"></div><div><label class="k-lab">Email *</label><input id="ae" class="k-in w" type="email"></div><div><label class="k-lab">Instansi *</label><input id="ai" class="k-in w"></div><div><label class="k-lab">Jenis instansi *</label><select id="aj" class="k-in w">${o(['BUMN','Swasta','BUMD'])}</select></div><div><label class="k-lab">Kategori *</label><select id="ak" class="k-in w">${o(['Pengembangan Perangkat Lunak','Pengadaan Hardware & Software','IT Infrastructure','Solusi IoT','IT Professional Staffing','Networking & Security','Kartu dan Chip Uang Elektronik','Produk Prabayar','Lainnya'])}</select></div><div><label class="k-lab">Sumber *</label><select id="as" class="k-in w">${o(['Email','WhatsApp','Telepon','Referral','Lainnya'])}</select></div><div><label class="k-lab">Target mulai *</label><select id="at" class="k-in w">${o(Object.keys(CFG.tgt))}</select></div><div><label class="k-lab">Anggaran</label><select id="aa" class="k-in w"><option value="">Belum ditentukan</option>${o(Object.keys(CFG.ang).filter(Boolean))}</select></div></div><label class="k-lab">Keterangan *</label><textarea id="ax" class="k-in w" rows="3"></textarea><div class="k-mf"><button type="button" class="k-b s" onclick="mc()">Batal</button><button type="button" class="k-b" style="background:#1a7a4a;color:#fff" onclick="saveLead()">Simpan</button></div>`)}
function saveLead(){const g=id=>document.getElementById(id).value.trim();if(!g('an')||!g('ae')||!g('ai')||!g('ax')){toast('Lengkapi kolom yang bertanda *.');return}run(async()=>{const r=await api('/leads',{method:'POST',body:{nama:g('an'),email:g('ae'),instansi:g('ai'),jenis:g('aj'),kategori:g('ak'),sumber:g('as'),target:g('at'),anggaran:g('aa'),keterangan:g('ax')}});mc();toast('Prospek '+r.no+' ditambahkan')})}
/* ---------- Tugas, Klien, Log, Pengaturan ---------- */
function vTask(){const now=Date.now(),H7=7*DAY,a=taskList(),f=U.T,sel=a.filter(x=>f==='all'?!x.a.done:f==='late'?!x.a.done&&x.a.rem<now:f==='h7'?!x.a.done&&x.a.rem>=now&&x.a.rem<=now+H7:f==='soon'?!x.a.done&&x.a.rem>now+H7:x.a.done);
 const hBadge=rem=>{const d=Math.ceil((rem-now)/DAY);return rem<now?'Terlambat':d===0?'Hari ini':`H-${d}`};
 return ph('Tugas tindak lanjut','Pengingat dari catatan aktivitas prospek')+`<div class="k-tb"><div class="k-seg">${[['all','Aktif'],['late','Terlambat'],['h7','Mendatang (H-7)'],['done','Selesai']].map(x=>`<button class="${f===x[0]?'on':''}" onclick="U.T='${x[0]}';rc()">${x[1]}</button>`).join('')}</div></div><table class="k-tbl"><tr><th>Tugas</th><th>Prospek</th><th>Jatuh tempo</th><th></th></tr>${sel.map(x=>`<tr><td><b>${esc(x.a.cat)}</b><br><small style="color:var(--mu)">${x.a.jenis}</small></td><td><a href="#crm" onclick="openLead('${x.l.no}');return false">${esc(x.l.instansi)}</a></td><td><span class="k-chip ${x.a.done?'ok':x.a.rem<now?'bad':x.a.rem<=now+H7?'warn':''}">${fmt(x.a.rem)}${x.a.done?'':' · '+hBadge(x.a.rem)}</span></td><td>${!x.a.done&&can(x.l)?`<button class="k-b s sm" onclick="remDone('${x.l.no}',${x.a.id})">Tandai selesai</button>`:''}</td></tr>`).join('')||'<tr><td colspan="4" class="k-empty">Tidak ada tugas pada filter ini.</td></tr>'}</table>`}
function remDone(no,aid){run(()=>api('/leads/'+no+'/activities/'+aid+'/done',{method:'POST'}),'Tugas selesai')}
function vCli(){const m={};vis().forEach(l=>(m[l.instansi]=m[l.instansi]||[]).push(l));return ph('Klien',Object.keys(m).length+' instansi')+`<table class="k-tbl"><tr><th>Instansi</th><th>Jenis</th><th>Inquiry</th><th>Terakhir</th><th>Tiket dan tahapan</th></tr>${Object.entries(m).map(([k,a])=>`<tr><td><b>${esc(k)}</b></td><td>${esc(a[0].jenis)}</td><td>${a.length}</td><td>${ago(Math.max(...a.map(l=>l.created)))} lalu</td><td>${a.map(l=>`<a href="#crm" onclick="openLead('${l.no}');return false">${l.no}</a> <span class="k-chip">${ST[l.stage]}</span>`).join('<br>')}</td></tr>`).join('')}</table>`}
function vLog(){const q=U.lq.toLowerCase(),a=DB.logs.filter(x=>!q||(x.a+x.d+x.u+x.no).toLowerCase().includes(q)).slice(0,100);return ph('Log audit','Rekam jejak perubahan data (100 terbaru)')+`<div class="k-tb"><input id="lq" class="k-in" style="width:260px" placeholder="Cari aksi, pengguna, atau tiket" value="${esc(U.lq)}" oninput="U.lq=this.value;rc(true)"></div><table class="k-tbl"><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Rincian</th><th>Tiket</th></tr>${a.map(x=>`<tr><td>${fmt(x.t)}</td><td>${esc(x.u)}</td><td><b>${esc(x.a)}</b></td><td>${esc(x.d)}</td><td>${esc(x.no)}</td></tr>`).join('')||'<tr><td colspan="5" class="k-empty">Belum ada catatan.</td></tr>'}</table>`}
function vSet(){const lbl=k=>k||'Belum ditentukan',row=(t,k,v)=>`<label style="display:flex;justify-content:space-between;align-items:center;margin:.4rem 0;gap:.6rem">${esc(t)}<input class="k-in" style="width:80px" type="number" min="0" data-k="${k}" value="${v}"></label>`,grp=(t,o)=>`<div class="k-card"><h3>${t}</h3>${Object.entries(CFG[o]).map(([k,v])=>row(lbl(k),o+'.'+k,v)).join('')}</div>`,num=[['ketStrongMin','Keterangan sangat lengkap (min. karakter)'],['ketStrongPts','Skor keterangan sangat lengkap'],['ketMin','Keterangan lengkap (min. karakter)'],['ketPts','Skor keterangan lengkap'],['ketShortMin','Keterangan singkat (min. karakter)'],['ketShortPts','Skor keterangan singkat'],['katHigh','Skor kategori software, IoT, staffing, hardware'],['katLow','Skor kategori kartu, chip, prabayar'],['katOther','Skor kategori lainnya'],['hi','Prioritas Tinggi (skor mulai)'],['mid','Prioritas Sedang (skor mulai)']];
 return ph('Pengaturan','Scoring, SLA, dan pengguna. Dikelola oleh Manajer.',`<button class="k-b s" onclick="setSave(true)">Simpan dan hitung ulang prospek terbuka</button><button class="k-b" onclick="setSave(false)">Simpan</button>`)+`<div class="k-g3">${grp('Urgensi (target mulai)','tgt')}${grp('Kejelasan anggaran','ang')}${grp('Batas respons pertama (jam kerja)','sla')}</div><div class="k-g2" style="grid-template-columns:1fr 1fr"><div class="k-card"><h3>Komponen lain</h3>${num.map(n=>row(n[1],n[0],CFG[n[0]])).join('')}</div><div class="k-card"><h3>Pengguna</h3><table class="k-tbl" style="margin-bottom:.8rem">${DB.users.map(u=>`<tr><td><b>${esc(u.nama)}</b><br><small style="color:var(--mu)">${esc(u.email)}</small></td><td>${u.peran}</td><td>${u.aktif?'<span class="k-chip ok">Aktif</span>':'<span class="k-chip">Nonaktif</span>'}</td><td><button class="k-b s sm" onclick="toggleUser(${u.id})">${u.aktif?'Nonaktifkan':'Aktifkan'}</button></td></tr>`).join('')}</table><h3>Tambah pengguna</h3><input id="un" class="k-in w" placeholder="Nama"><input id="ue" class="k-in w" style="margin-top:.4rem" type="email" placeholder="Email"><select id="ur" class="k-in w" style="margin-top:.4rem"><option value="pic">PIC penjualan</option><option value="manajer">Manajer</option><option value="admin">Administrator (Owner)</option></select><input id="up" class="k-in w" style="margin-top:.4rem" type="password" placeholder="Password (min. 10 karakter)" autocomplete="new-password"><div class="k-mf"><button class="k-b" onclick="addUser()">Tambah</button></div></div></div>`}
function addUser(){const g=id=>document.getElementById(id).value;run(()=>api('/users',{method:'POST',body:{nama:g('un'),email:g('ue'),peran:g('ur'),password:g('up')}}),'Pengguna ditambahkan')}
function toggleUser(id){run(()=>api('/users/'+id+'/toggle',{method:'POST'}),'Status pengguna diubah')}
function setSave(re){if(U.u.role!=='manajer')return;const c=JSON.parse(JSON.stringify(CFG));document.querySelectorAll('[data-k]').forEach(i=>{const p=i.dataset.k.split('.');let o=c;while(p.length>1)o=o[p.shift()];o[p[0]]=+i.value});run(()=>api('/config',{method:'PUT',body:{cfg:c,recalc:!!re}}),'Pengaturan disimpan')}
/* ---------- Detail prospek ---------- */
function openLead(no){U.open=no;U.tab='ring';drawer()}
function closeLead(){U.open=null;$d.classList.remove('on')}
function drawer(){const l=DB.leads.find(x=>x.no===U.open);if(!l){closeLead();return}const ed=can(l)&&!closed(l),max={'Urgensi kebutuhan':30,'Kejelasan anggaran':25,'Kelengkapan kebutuhan':25,'Kesesuaian layanan':20};
 const tabs={ring:`<dl class="k-dl"><dt>Kontak</dt><dd>${esc(l.nama)} · ${esc(l.email)}</dd><dt>Jenis instansi</dt><dd>${esc(l.jenis)}</dd><dt>Kategori</dt><dd>${esc(l.kat)}</dd><dt>Target mulai</dt><dd>${esc(l.tgt)}</dd><dt>Anggaran</dt><dd>${esc(l.ang)||'Belum ditentukan'}</dd><dt>Sumber</dt><dd>${esc(l.src)}</dd><dt>Keterangan</dt><dd style="white-space:pre-wrap">${esc(l.ket)}</dd><dt>Dokumen</dt><dd>${l.file?`<a href="/api/leads/${l.no}/file">${esc(l.file)}</a>`:'-'}</dd><dt>Jadwal konsultasi</dt><dd>${esc(l.jadwal)||'-'}</dd>${l.hasil?`<dt>Hasil</dt><dd><b>${l.hasil==='menang'?'Menang':'Kalah'}</b>${l.nilaiEstimasi!=null?` · Rp ${Number(l.nilaiEstimasi).toLocaleString('id-ID')}`:''}${l.alasanKalah?`<br><small style=\"color:var(--mu)\">Alasan: ${esc(l.alasanKalah)}</small>`:''}</dd>`:''}</dl>
  <h4 style="margin:1.3rem 0 .4rem">Skor prioritas ${pChip(l)}</h4>${Object.entries(l.parts).map(([k,v])=>`<div class="k-sc"><span>${k}</span><div><i style="width:${v/(max[k]||30)*100}%"></i></div><b>${v}</b></div>`).join('')}<p style="margin-top:.7rem">Batas respons pertama: <b>${fmt(l.due)}</b> ${slaChip(l)}${l.first?`<br><small style="color:var(--mu)">Respons pertama ${fmt(l.first)} (${((l.first-l.created)/HR).toFixed(1)} jam setelah masuk)</small>`:''}</p>
  <h4 style="margin:1.3rem 0 .4rem">Penanganan</h4><label class="k-lab">PIC</label><select class="k-in w" ${U.u.role==='manajer'&&!closed(l)?'':'disabled'} onchange="setPic('${l.no}',this.value)"><option value="">Belum ditugaskan</option>${DB.users.filter(u=>u.peran==='pic'&&u.aktif).map(u=>`<option value="${u.id}" ${l.picId===u.id?'selected':''}>${esc(u.nama)}</option>`).join('')}</select>${ed?'':'<p style="color:var(--mu);font-size:.76rem;margin-top:.5rem">Anda dalam mode pantau, tidak memiliki hak mengubah prospek ini, atau prospek sudah selesai.</p>'}`,
  akt:`${ed?`<div class="k-card" style="margin-bottom:1rem"><select id="aj2" class="k-in w"><option>Email</option><option>Telepon / WhatsApp</option><option>Rapat</option><option>Catatan</option></select><label class="k-lab">Catatan</label><textarea id="ac" class="k-in w" rows="2" placeholder="Ringkasan interaksi"></textarea><label class="k-lab">Pengingat tindak lanjut (opsional)</label><input id="ar" type="datetime-local" class="k-in w"><div class="k-mf"><button class="k-b" onclick="addNote('${l.no}')">Simpan aktivitas</button></div></div>`:''}<div class="k-tl">${l.acts.slice().reverse().map(a=>`<div><b>${a.jenis}</b> ${esc(a.cat)}<br><small>${fmt(a.t)}${a.by?' · '+esc(a.by):''}${a.rem?' · Pengingat '+fmt(a.rem)+(a.done?' (selesai)':''):''}</small></div>`).join('')||'<div class="k-empty">Belum ada aktivitas.</div>'}</div>`,
  riw:`<div class="k-tl">${l.hist.slice().reverse().map(h=>`<div><b>${h.dari} â†’ ${h.ke}</b><br><small>${fmt(h.t)} · ${esc(h.by)}</small></div>`).join('')}</div>${U.u.role==='pic'?'':`<h4 style="margin:1.2rem 0 .6rem">Log audit prospek</h4><div class="k-tl">${DB.logs.filter(x=>x.no===l.no).slice(0,15).map(x=>`<div><b>${esc(x.a)}</b> ${esc(x.d)}<br><small>${fmt(x.t)} · ${esc(x.u)}</small></div>`).join('')||'<small style="color:var(--mu)">Belum ada catatan.</small>'}</div>`}`};
 $d.innerHTML=`<div><div class="k-dh"><div style="display:flex;justify-content:space-between;gap:1rem"><div><h3>${esc(l.instansi)}</h3><small>${l.no} · diterima ${fd(l.created)} · ${esc(l.kat)}</small></div><button class="k-b s sm" onclick="closeLead()">Tutup</button></div><div style="margin:.7rem 0;display:flex;gap:.5rem;flex-wrap:wrap">${pChip(l)}${slaChip(l)}${ed?`<button class="k-b s sm" onclick="mailModal('${l.no}')">${ic('mail')}Kirim email</button>`:''}</div><div class="k-trk">${ST.map((s,i)=>`<button class="${l.stage===i?'cur':l.stage>i?'done':''}" ${ed&&i!==l.stage?`onclick="setStage('${l.no}',${i})"`:'disabled'}>${s}</button>`).join('')}</div></div><div class="k-tabs">${[['ring','Ringkasan'],['akt','Aktivitas ('+l.acts.length+')'],['riw','Riwayat']].map(t=>`<button class="${U.tab===t[0]?'on':''}" onclick="U.tab='${t[0]}';drawer()">${t[1]}</button>`).join('')}</div><div class="k-db">${tabs[U.tab]}</div></div>`;$d.classList.add('on')}
$d.addEventListener('click',e=>{if(e.target===$d)closeLead()});
function mailModal(no){const l=DB.leads.find(x=>x.no===no);modal(`<h3>Kirim email ke ${esc(l.email)}</h3><label class="k-lab">Subjek</label><input id="ms" class="k-in w" value="${esc('Tindak lanjut '+l.no)}"><label class="k-lab">Isi</label><textarea id="mb" class="k-in w" rows="8">${esc('Yth. '+l.nama+',\n\nTerima kasih telah menghubungi PT Indo Buana Berkah terkait kebutuhan '+l.kat+' (tiket '+l.no+'). Kami ingin berdiskusi lebih lanjut mengenai kebutuhan Anda.\n\nSalam,\nPT Indo Buana Berkah')}</textarea><div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="sendMailLead('${l.no}')">Kirim email</button></div>`)}
function sendMailLead(no){run(async()=>{const r=await api('/leads/'+no+'/email',{method:'POST',body:{subjek:document.getElementById('ms').value,isi:document.getElementById('mb').value}});mc();toast('Email '+r.status)})}
function addNote(no){const c=document.getElementById('ac').value.trim();if(!c){toast('Catatan wajib diisi.');return}const rv=document.getElementById('ar').value;run(()=>api('/leads/'+no+'/activities',{method:'POST',body:{jenis:document.getElementById('aj2').value,catatan:c,pengingat:rv?+new Date(rv):null}}),'Aktivitas disimpan')}
window.addEventListener('hashchange',route);route();
