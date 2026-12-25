/* ===================== CRM (prototipe) ===================== */
const ST=['Baru','Dikualifikasi','Konsultasi','Penawaran','Selesai'];
let CFG={};const HR=36e5,DAY=864e5;
const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let DB={leads:[],logs:[],cfg:{},users:[]};
async function api(path,o={}){const h={'X-Requested-With':'fetch'};let body;if(o.body!==undefined){h['Content-Type']='application/json';body=JSON.stringify(o.body)}const r=await fetch('/api'+path,{method:o.method||'GET',headers:h,body,credentials:'same-origin'});let d={};try{d=await r.json()}catch(e){}if(!r.ok)throw Object.assign(new Error(d.error||'Terjadi kesalahan.'),{status:r.status});return d}
/* MOVES: perpindahan tahap yang belum selesai disimpan. SEQ naik setiap kali ada yang mulai atau selesai, agar
   data /state yang diambil di tengah penyimpanan tidak mengembalikan kartu ke kolom lama. */
const MOVES={};let SEQ=0;
async function refresh(){for(let i=0;;i++){const v=SEQ,d=await api('/state');if(v!==SEQ&&i<3)continue;DB=d;CFG=d.cfg;DB.leads.forEach(l=>{if(MOVES[l.no])Object.assign(l,MOVES[l.no].local)});newLeads();return}}
/* Prospek yang belum pernah terlihat di sesi ini ditandai baru sampai dibuka atau halaman Prospek dilihat.
   OWN: tiket yang baru dibuat pengguna sendiri, tidak perlu diberitahukan. */
let SEEN=null;const NEW=new Set();let OWN=false;
function newLeads(){const f=SEEN&&!OWN?own().filter(l=>!SEEN.has(l.no)):[],w=U.u.role==='pic'?'Prospek ditugaskan ke Anda':'Prospek baru';SEEN=new Set(own().map(l=>l.no));NEW.forEach(n=>{if(!SEEN.has(n))NEW.delete(n)});if(!f.length)return;f.forEach(l=>NEW.add(l.no));toast(f.length===1?`${w}: ${f[0].instansi} (${f[0].no})`:U.u.role==='pic'?f.length+' prospek ditugaskan ke Anda':f.length+' prospek baru masuk',6000)}
async function run(fn,ok,own){try{await fn();OWN=!!own;try{await refresh()}finally{OWN=false}if(ok)toast(ok);draw()}catch(e){if(e.status===401){U.u=null;draw();return}toast(e.message)}}
const picNames=()=>DB.users.filter(u=>u.peran==='pic'&&u.aktif).map(u=>u.nama);
const U={u:null,view:'dash',open:null,tab:'ring',per:30,P:{q:'',s:'',p:'',pic:'',sort:'created',dir:-1,page:1},K:{pic:'',p:''},T:'all',TP:'',lq:'',cli:null,rep:90};
const $c=document.getElementById('crm'),$d=document.getElementById('cd');
const $m=document.body.appendChild(Object.assign(document.createElement('div'),{id:'cmod'})),$t=document.body.appendChild(Object.assign(document.createElement('div'),{id:'ctoast',ariaLive:'polite'}));
const ICON={rep:'<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.1 3.9M6.6 6.6A17.2 17.2 0 0 0 2 12s3.6 7 10 7a10.4 10.4 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18"/>',dash:'<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',pipe:'<path d="M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v5h-4z"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',task:'<path d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',cli:'<path d="M3 21V7l9-4 9 4v14M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01"/>',log:'<path d="M12 8v5l3 2M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/>',set:'<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',bell:'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',plus:'<path d="M12 5v14M5 12h14"/>',dl:'<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"/>',ul:'<path d="M12 15V3m0 0l-4 4m4-4l4 4M4 21h16"/>',mail:'<path d="M4 4h16v16H4zM4 7l8 6 8-6"/>',out:'<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const fmt=t=>new Date(t).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),fd=t=>new Date(t).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'});
const ago=t=>{const m=(Date.now()-t)/6e4;return m<60?Math.max(1,Math.round(m))+' mnt':m<1440?Math.round(m/60)+' jam':Math.round(m/1440)+' hari'};
const closed=l=>l.stage>=4,init=n=>(n||'?').trim().slice(0,2).toUpperCase();
const slaS=l=>l.first?(l.first<=l.due?'Terpenuhi':'Terlewat'):(closed(l)?'-':(Date.now()>l.due?'Terlambat':(l.due-Date.now()<(l.due-l.created)*.25?'Mendekati':'Aman')));
const slaC=s=>s==='Terpenuhi'||s==='Aman'?'ok':s==='Mendekati'?'warn':s==='-'?'':'bad';
const slaChip=l=>{const s=slaS(l);return s==='-'?'':`<span class="k-chip ${slaC(s)}">${s}</span>`};
const can=l=>U.u&&(U.u.role==='manajer'||(U.u.role==='pic'&&l.picId===U.u.id)),mine=l=>U.u.role!=='pic'||l.picId===U.u.id;
/* vis: yang boleh dilihat (semua akun sama). own: yang menjadi tanggungan pengguna; untuk PIC hanya prospek miliknya. */
const vis=()=>DB.leads,own=()=>DB.leads.filter(mine),mgr=()=>U.u.role==='manajer';
const pChip=l=>`<span class="k-chip ${l.prio}">${l.prio} · ${l.skor}</span>`;
function toast(m,ms=3200){const e=document.createElement('div');e.textContent=m;$t.appendChild(e);setTimeout(()=>e.remove(),ms)}
function modal(h){$m.innerHTML='<div>'+h+'</div>';$m.classList.add('on')}function mc(){$m.classList.remove('on')}
$m.addEventListener('click',e=>{if(e.target===$m)mc()});
let askCb=null;function ask(t,lab,cb){askCb=cb;modal(`<h3>${t}</h3><label class="k-lab" for="mi">${lab}</label><textarea id="mi" class="k-in w" rows="3"></textarea><div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="askOk()">Simpan</button></div>`);setTimeout(()=>document.getElementById('mi').focus(),30)}
function askOk(){const v=document.getElementById('mi').value.trim();if(!v){toast('Kolom wajib diisi.');return}mc();askCb(v)}
const pageRole=()=>document.body.dataset.crmRole||null;
const crmRole=()=>pageRole()||(location.hash==='#crm'?'':null);
async function staffPath(){const s=await api('/staff-path');history.replaceState({},'',s.path)}
async function route(){const on=crmRole()!==null;document.body.classList.toggle('crm-open',on);if(!on)return;if(!U.u){try{const m=await api('/me');U.u={id:m.id,name:m.nama,role:m.peran};await refresh()}catch(e){}}const want=pageRole();if(U.u&&want!==U.u.role){try{await staffPath()}catch(e){}}draw()}
/* Tombol mata di kolom password; showPw(id,false) selalu menyembunyikan. */
const pwField=(id,ac)=>`<div class="k-pw"><input id="${id}" class="k-in w" type="password" autocomplete="${ac}" autocapitalize="none" spellcheck="false" required><button type="button" id="${id}t" aria-controls="${id}" aria-label="Lihat password" onclick="showPw('${id}')">${ic('eye')}</button></div>`;
function showPw(id,on){const i=document.getElementById(id),b=document.getElementById(id+'t');if(on===undefined)on=i.type==='password';i.type=on?'text':'password';b.innerHTML=ic(on?'eyeoff':'eye');b.setAttribute('aria-label',on?'Sembunyikan password':'Lihat password')}
async function login(){showPw('lp',false);SEEN=null;NEW.clear();forget();const er=document.getElementById('lerr');er.textContent='';try{await api('/login',{method:'POST',body:{email:document.getElementById('le').value,password:document.getElementById('lp').value}});const m=await api('/me');U.u={id:m.id,name:m.nama,role:m.peran};await refresh();try{await staffPath()}catch(e){};U.view='dash';U.open=null;draw()}catch(x){er.textContent=x.message}}
function out(){api('/logout',{method:'POST'}).catch(()=>{}).finally(()=>{U.u=null;U.open=null;SEEN=null;NEW.clear();DB={leads:[],logs:[],cfg:CFG,users:[]};location.href=document.body.dataset.homeUrl||'/'})}
let DRAWN='';
const roleLabel=()=>({admin:'Owner (Pantau)',manajer:'Manajer',pic:'PIC'})[U.u.role]||U.u.role;
function draw(){if(!U.open)$d.classList.remove('on');if(!U.u){$c.innerHTML=`<div class="k-login"><div class="k-lb"><div class="k-brand"><img src="/logo-ibb.png" alt="" width="36" height="36">Indo Buana Berkah</div><h1>Pusat pengelolaan prospek B2B</h1><p>Catat setiap inquiry, tentukan prioritas, pantau batas respons, dan lihat perkembangan pipeline dalam satu tempat.</p><ul><li>Skor prioritas dan SLA otomatis</li><li>Pipeline dan riwayat tahapan</li><li>Tugas tindak lanjut dan log audit</li></ul></div><div class="k-lf"><form class="k-lc" onsubmit="login();return false"><h2>Masuk ke CRM</h2><p>Gunakan akun staf yang diberikan manajer.</p><label class="k-lab" for="le">Email</label><input id="le" class="k-in w" type="email" autocomplete="username" required><label class="k-lab" for="lp">Password</label>${pwField('lp','current-password')}<div id="lerr" class="k-err" role="alert"></div><div style="display:flex;gap:.5rem;margin-top:.8rem"><button class="k-b" type="submit">Masuk</button><button type="button" class="k-b s" onclick="location.href=document.body.dataset.homeUrl||'/'">Kembali ke situs</button></div></form></div></div>`;return}
 const nav=[['dash','Dashboard'],['pipe','Pipeline'],['list','Prospek'],['task','Tugas'],['cli','Klien']].concat(U.u.role==='pic'?[]:[['rep','Laporan']]),ad=[['log','Log audit']].concat(mgr()?[['set','Pengaturan']]:[]);
 const kv=document.getElementById('kv'),kb=document.querySelector('.k-kb'),pos=kv&&DRAWN===U.view?[kv.scrollTop,kb?kb.scrollLeft:0]:null;DRAWN=U.view;
 $c.innerHTML=`<div class="k-app"><aside class="k-side" id="kside"><div class="k-brand"><img src="/logo-ibb.png" alt="" width="36" height="36">Indo Buana Berkah</div><div class="k-sec">Menu</div>${nav.map(n=>`<button class="k-nv ${U.view===n[0]?'on':''}" onclick="go('${n[0]}')">${ic(n[0])}${n[1]}<b data-c="${n[0]}" hidden></b></button>`).join('')}<div class="k-sec">Administrasi</div>${ad.map(n=>`<button class="k-nv ${U.view===n[0]?'on':''}" onclick="go('${n[0]}')">${ic(n[0])}${n[1]}</button>`).join('')}</aside><div class="k-scrim" onclick="navToggle(false)"></div>
 <header class="k-top"><button class="k-ico k-menu" aria-label="Buka menu" aria-controls="kside" aria-expanded="false" onclick="navToggle()">${ic('list')}</button><div class="k-search">${ic('search')}<input id="gs" aria-label="Cari prospek" placeholder="Cari prospek, instansi, atau tiket ( / )" oninput="gsearch(this.value)" autocomplete="off"><div id="gsr" class="k-sr" style="display:none"></div></div><div class="k-user"><button class="k-ico" aria-label="Notifikasi" onclick="np()">${ic('bell')}<b data-c="all" hidden></b></button><button class="k-acc" title="Ganti password" aria-label="Akun ${esc(U.u.name)}, ganti password" onclick="pwModal()"><span class="k-av">${esc(init(U.u.name))}</span><span class="k-who"><b>${esc(U.u.name)}</b><br><small>${roleLabel()}</small></span></button><button class="k-ico" aria-label="Keluar" title="Keluar" onclick="out()">${ic('out')}</button></div><div id="npn"></div></header><main class="k-main" id="kv"></main></div>`;rc();counts();if(pos){document.getElementById('kv').scrollTop=pos[0];const b=document.querySelector('.k-kb');if(b)b.scrollLeft=pos[1]}if(U.open)drawer()}
function counts(){const c={list:own().filter(l=>NEW.has(l.no)||(!closed(l)&&slaS(l)==='Terlambat')).length,task:taskList().filter(x=>!x.a.done&&x.a.rem<Date.now()).length};c.all=c.list+c.task;$c.querySelectorAll('[data-c]').forEach(b=>{const n=c[b.dataset.c]||0;b.textContent=n;b.hidden=!n})}
function navToggle(on){const a=document.querySelector('.k-app');if(!a)return;const o=a.classList.toggle('nav-on',on);a.querySelector('.k-menu').setAttribute('aria-expanded',o)}
function go(v){U.view=v;U.open=null;U.cli=null;if(v==='list')NEW.clear();draw()}
function rc(keep){const x=document.activeElement,f=keep&&x&&x.id,sel=f&&x.selectionStart!=null?[x.selectionStart,x.selectionEnd]:null,v=({dash:vDash,pipe:vPipe,list:vList,task:vTask,cli:vCli,log:vLog,set:vSet,rep:vRep})[U.view]();document.getElementById('kv').innerHTML=v;if(f){const e=document.getElementById(f);if(e){e.focus();try{sel?e.setSelectionRange(...sel):e.setSelectionRange(e.value.length,e.value.length)}catch(x){}}}}
const ph=(t,s,a)=>`<div class="k-ph"><div><h2>${t}</h2><p>${s||''}</p></div><div style="display:flex;gap:.5rem;flex-wrap:wrap">${a||''}</div></div>`;
function gsearch(q){const b=document.getElementById('gsr');q=q.trim().toLowerCase();if(!q){b.style.display='none';return}const r=vis().filter(l=>(l.instansi+l.no+l.nama+l.email+(l.telepon||'')).toLowerCase().includes(q)).slice(0,6);b.innerHTML=r.length?r.map(l=>`<div onclick="openLead('${l.no}');document.getElementById('gsr').style.display='none'"><b>${esc(l.instansi)}</b><small>${l.no} · ${ST[l.stage]} · ${esc(l.kat)}</small></div>`).join(''):'<div><small>Tidak ada hasil.</small></div>';b.style.display='block'}
document.addEventListener('keydown',e=>{if(!U.u||!document.body.classList.contains('crm-open'))return;if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();document.getElementById('gs').focus()}if(e.key==='Escape'){if(DRAG){dragEnd(true);return}navToggle(false);mc();if(U.open){U.open=null;$d.classList.remove('on')}}});
function taskList(){const r=[];own().forEach(l=>l.acts.forEach((a,i)=>{if(a.rem)r.push({l,a,i})}));return r.sort((x,y)=>x.a.rem-y.a.rem)}
function np(){const b=document.getElementById('npn');if(b.innerHTML){b.innerHTML='';return}const o=own().filter(l=>!NEW.has(l.no)&&!closed(l)&&['Terlambat','Mendekati'].includes(slaS(l))),nw=own().filter(l=>NEW.has(l.no)),t=taskList().filter(x=>!x.a.done&&x.a.rem<Date.now()+DAY);
 b.innerHTML=`<div class="k-np"><h4>Notifikasi</h4>${nw.map(l=>`<div onclick="openLead('${l.no}');np()"><b>${esc(l.instansi)}</b> <span class="k-chip ok">${U.u.role==='pic'?'Ditugaskan ke Anda':'Baru masuk'}</span><br><small>${esc(l.kat)} · batas respons ${fmt(l.due)}</small></div>`).join('')}${o.map(l=>`<div onclick="openLead('${l.no}');np()"><b>${esc(l.instansi)}</b> <span class="k-chip ${slaC(slaS(l))}">${slaS(l)}</span><br><small>Batas respons ${fmt(l.due)}</small></div>`).join('')}${t.map(x=>`<div onclick="openLead('${x.l.no}');np()"><b>Tugas: ${esc(x.a.cat)}</b><br><small>${esc(x.l.instansi)} · ${fmt(x.a.rem)}</small></div>`).join('')}${nw.length+o.length+t.length?'':'<div><small>Tidak ada notifikasi.</small></div>'}</div>`}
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
 const trend=`<svg viewBox="0 0 320 120" style="width:100%">${wk.map((v,i)=>`<rect x="${i*40+8}" y="${100-v/wm*80}" width="26" height="${v/wm*80}" rx="4" fill="${i===7?'#00804c':'#74c365'}"/><text x="${i*40+21}" y="${96-v/wm*80}" font-size="10" text-anchor="middle" fill="#001f3f" font-weight="600">${v}</text><text x="${i*40+21}" y="114" font-size="9" text-anchor="middle" fill="#3b4f6b">M-${7-i||'0'}</text>`).join('')}</svg>`;
 const pr=['Tinggi','Sedang','Rendah'].map(p=>[p,L.filter(l=>l.prio===p).length]),tot=Math.max(1,L.length),cl=['#001f3f','#6f93d1','#cfd6c0'];let off=0;
 const donut=`<svg viewBox="0 0 120 120" style="width:130px">${pr.map((x,i)=>{const len=x[1]/tot*251.3,s=`<circle cx="60" cy="60" r="40" fill="none" stroke="${cl[i]}" stroke-width="18" stroke-dasharray="${len} ${251.3-len}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`;off+=len;return s}).join('')}<text x="60" y="64" text-anchor="middle" font-size="20" font-weight="600" fill="#001f3f">${L.length}</text></svg>`;
 const kt={};L.forEach(l=>kt[l.kat]=(kt[l.kat]||0)+1);const km=Math.max(1,...Object.values(kt)),src={};L.forEach(l=>src[l.src]=(src[l.src]||0)+1);const sm=Math.max(1,...Object.values(src));
 const tasks=taskList().filter(x=>!x.a.done&&x.a.rem<Date.now()+DAY).slice(0,5);
 const subTitle=U.u.role==='admin'?'Mode pemantauan Owner (hanya baca)':'Ringkasan kinerja pengelolaan prospek';
 return ph('Dashboard',subTitle,`<div class="k-seg">${[[7,'7 hari'],[30,'30 hari'],[90,'90 hari'],[0,'Semua']].map(x=>`<button class="${U.per===x[0]?'on':''}" onclick="U.per=${x[0]};rc()">${x[1]}</button>`).join('')}</div>`)+
 `<div class="k-kpis"><div class="k-card k-kpi"><small>Total prospek</small><b>${L.length}</b><em>${L.filter(l=>l.stage===0).length} masih Baru</em></div><div class="k-card k-kpi"><small>Kepatuhan SLA</small><b>${fr.length?Math.round(met/fr.length*100):0}%</b><em>${met} dari ${fr.length} respons tepat waktu</em></div><div class="k-card k-kpi"><small>Respons pertama rata-rata</small><b>${avg.toFixed(1)} jam</b><em>jam kalender</em></div><div class="k-card k-kpi ${late.length?'w':''}" style="cursor:pointer" title="Klik untuk melihat tugas mendekati deadline (H-7)" onclick="U.T='h7';go('task')"><small>Mendekati atau lewat SLA</small><b>${late.length}</b><em>prospek terbuka</em></div><div class="k-card k-kpi"><small>Selesai</small><b>${done}</b><em>${L.length?Math.round(done/L.length*100):0}% dari seluruh prospek</em></div></div>
 <div class="k-g2"><div class="k-card"><h3>Prospek masuk per minggu</h3>${trend}</div><div class="k-card"><h3>Distribusi prioritas</h3><div style="display:flex;align-items:center;gap:1rem">${donut}<div>${pr.map((x,i)=>`<div style="margin:.3rem 0"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${cl[i]};margin-right:.4rem"></span>${x[0]} <b>${x[1]}</b></div>`).join('')}</div></div></div></div>
 <div class="k-g3"><div class="k-card"><h3>Funnel</h3>${fn.map((f,i)=>bar(f[0],f[1],fn[0][1])+(i&&fn[i-1][1]?`<div style="text-align:right;font-size:.68rem;color:var(--mu);margin-top:-.2rem">${Math.round(f[1]/fn[i-1][1]*100)}% dari tahap sebelumnya</div>`:'')).join('')}</div><div class="k-card"><h3>Kategori layanan</h3>${Object.entries(kt).sort((a,b)=>b[1]-a[1]).map(e=>bar(e[0],e[1],km)).join('')||'<div class="k-empty">Belum ada data.</div>'}</div><div class="k-card"><h3>Sumber inquiry</h3>${Object.entries(src).map(e=>bar(e[0],e[1],sm,'#1e488f')).join('')||'<div class="k-empty">Belum ada data.</div>'}</div></div>
 <div class="k-g2 e"><div class="k-card"><div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;flex-wrap:wrap;margin-bottom:.5rem"><h3 style="margin:0">Perlu perhatian (SLA)</h3><div style="display:flex;align-items:center;gap:.35rem;flex-wrap:wrap">${[['all','Semua',late.length,''],['Terlambat','Terlambat',cntLate,'bad'],['Mendekati','Mendekati',cntSoon,'warn'],['nopic','Tanpa PIC',cntNoPic,'']].map(([k,lbl,n,c])=>`<button type="button" class="k-pill ${c} ${SLA_F===k?'on':''}" aria-pressed="${SLA_F===k}" onclick="setSlaFilter('${k}')">${lbl}<span>${n}</span></button>`).join('')}<a href="#crm" onclick="goPipelineSla('${SLA_F}');return false" class="k-more">Lihat Detail →</a></div></div>${lateF.length?lateF.map(l=>`<div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.45rem 0;border-bottom:1px solid var(--bd);cursor:pointer" onclick="openLead('${l.no}')"><span><b>${esc(l.instansi)}</b><br><small style="color:var(--mu)">${l.no} · batas ${fmt(l.due)} · PIC: ${esc(picLabel(l))}</small></span><span style="display:inline-flex;align-items:center;gap:.35rem;flex-shrink:0">${pChip(l)}${slaChip(l)}</span></div>`).join(''):'<div class="k-empty">Tidak ada prospek yang perlu perhatian.</div>'}</div><div class="k-card"><h3>${U.u.role==='pic'?'Tugas saya hari ini':'Tugas hari ini'} <a href="#crm" onclick="go('task');return false" style="font-weight:500;font-size:.74rem">Lihat semua</a></h3>${tasks.length?tasks.map(x=>`<div style="padding:.4rem 0;border-bottom:1px solid var(--bd);cursor:pointer" onclick="openLead('${x.l.no}')"><b>${esc(x.a.cat)}</b><br><small style="color:var(--mu)">${esc(x.l.instansi)}${U.u.role==='pic'?'':' · '+esc(x.l.pic||'Belum ditugaskan')} · <span style="color:${x.a.rem<Date.now()?'var(--bad)':'inherit'}">${fmt(x.a.rem)}</span></small></div>`).join(''):'<div class="k-empty">Tidak ada tugas.</div>'}</div></div>`}

/* ---------- Nilai, closing, dan data yang diambil terpisah ---------- */
const rp=n=>'Rp '+Math.round(Number(n)||0).toLocaleString('id-ID');
const rpS=n=>{const f=(d,s)=>'Rp '+(n/d).toLocaleString('id-ID',{maximumFractionDigits:1})+' '+s;return n>=1e12?f(1e12,'triliun'):n>=1e9?f(1e9,'miliar'):n>=1e6?f(1e6,'juta'):rp(n)};
const thou=v=>{const d=String(v??'').replace(/\D/g,'');return d?Number(d).toLocaleString('id-ID'):''};
/* Kolom rupiah: titik ribuan muncul saat mengetik. */
const rpField=(id,v,x='')=>`<input id="${id}" class="k-in w" inputmode="numeric" autocomplete="off" maxlength="15" placeholder="150.000.000" value="${v==null?'':thou(Math.round(v))}" oninput="this.value=thou(this.value)" ${x}>`;
const rpVal=id=>{const d=digits(document.getElementById(id).value);return d?Number(d):null};
const staff=()=>U.u.role!=='admin';
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const lateClose=l=>!closed(l)&&!!l.perkiraanClosing&&l.perkiraanClosing<today();
const closeDate=l=>fd(l.perkiraanClosing+'T00:00');
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'-';
/* Data di luar /state (laporan, profil klien, pesan). Yang tersimpan langsung ditampilkan, lalu diambil ulang bila data berubah. */
const CACHE={},LOADING={};
function forget(){Object.keys(CACHE).forEach(k=>delete CACHE[k])}
function need(k,path){const c=CACHE[k];if((!c||c.v!==DB.versi)&&!LOADING[k]){LOADING[k]=true;const v=DB.versi,u=U.u;
 api(path).then(d=>({d,v}),e=>({e:e.message,s:e.status,v,d:c&&c.d})).then(r=>{delete LOADING[k];if(U.u!==u)return;if(r.s===401){U.u=null;U.open=null;draw();return}CACHE[k]=r;
  if(k.startsWith('msg:')){const b=document.getElementById('pml');if(b&&U.open===k.slice(4))b.innerHTML=msgList(U.open)}else if(picking())STALE=true;else repaint()})}
 return c||{}}
const waiting=c=>`<div class="k-empty">${c.e?esc(c.e):'Memuat data…'}</div>`;
function saveValue(no){const n=rpVal('nv');if(n!=null&&n>=1e12){toast('Nilai estimasi terlalu besar.');return}run(()=>api('/leads/'+no,{method:'PUT',body:{nilai_estimasi:n,perkiraan_closing:document.getElementById('nd').value}}),'Nilai dan target closing disimpan')}
/* Pesan satu arah ke klien; terbaca di halaman Cek Status. */
const noCode=l=>l.src!=='Formulir web'?'Prospek ini dimasukkan oleh staf, jadi klien tidak punya kode akses untuk membuka Cek Status. Hubungi klien lewat email atau telepon.':l.kodeKedaluwarsa&&l.kodeKedaluwarsa<Date.now()?'Kode akses klien sudah kedaluwarsa, jadi pesan baru tidak akan terbaca. Hubungi klien lewat email atau telepon.':'';
function msgList(no){const c=need('msg:'+no,'/leads/'+no+'/messages');return !c.d?waiting(c):c.d.items.length?`<div class="k-tl">${c.d.items.slice().reverse().map(m=>`<div><span style="white-space:pre-wrap">${esc(m.isi)}</span><br><small>${fmt(m.waktu)} · ${esc(m.pengirim)}</small></div>`).join('')}</div>`:'<div class="k-empty">Belum ada pesan untuk klien ini.</div>'}
function msgTab(l){const x=noCode(l);return (can(l)?x?`<p class="k-note">${x}</p>`:`<div class="k-card" style="margin-bottom:1rem"><label class="k-lab" for="pm" style="margin-top:0">Pesan untuk klien</label><textarea id="pm" class="k-in w" rows="3" maxlength="2000" placeholder="Contoh: Penawaran sedang kami siapkan dan akan dikirim lewat email."></textarea><p class="k-hint"><b>Klien akan membaca pesan ini</b> di halaman Cek Status, lengkap dengan nama Anda. Pesan tidak bisa diubah setelah dikirim dan tidak dihitung sebagai respons SLA.</p><div class="k-mf"><button class="k-b" onclick="sendMsg('${l.no}')">Kirim ke klien</button></div></div>`:'')+`<div id="pml">${msgList(l.no)}</div>`}
function sendMsg(no){const isi=document.getElementById('pm').value.trim();if(!isi){toast('Pesan wajib diisi.');return}run(()=>api('/leads/'+no+'/messages',{method:'POST',body:{isi}}),'Pesan dikirim ke halaman Cek Status')}
/* Checklist legal: daftar periksa saja, tidak menghalangi penutupan prospek. */
const LEGAL={akta:'Akta perusahaan',NIB:'NIB',NPWP:'NPWP',identitas_pengurus:'Identitas pengurus',perizinan_khusus:'Perizinan khusus',pks_po:'PKS / PO'};
const legalOf=(l,k)=>(l.legal||[]).find(x=>x.komponen===k)||{status:'belum',catatan:''};
const legalSum=l=>`${Object.keys(LEGAL).filter(k=>legalOf(l,k).status==='lengkap').length} dari ${Object.keys(LEGAL).length} lengkap`;
function legalTab(l){const ed=can(l);return `<p style="color:var(--mu);margin-bottom:.6rem">${legalSum(l)}. Daftar periksa ini tidak menghalangi prospek ditutup.</p>${Object.entries(LEGAL).map(([k,t])=>{const x=legalOf(l,k);return`<div class="k-lg"><label><input type="checkbox" id="lc-${k}" ${x.status==='lengkap'?'checked':''} ${ed?'':'disabled'}>${t}</label>${ed?`<input id="ln-${k}" class="k-in w" maxlength="300" aria-label="Catatan ${t}" placeholder="Catatan (opsional)" value="${esc(x.catatan)}">`:`<span>${esc(x.catatan)||'-'}</span>`}</div>`}).join('')}${ed?`<div class="k-mf"><button class="k-b" onclick="saveLegal('${l.no}')">Simpan checklist</button></div>`:''}`}
function saveLegal(no){const l=DB.leads.find(x=>x.no===no),items=Object.keys(LEGAL).map(k=>({komponen:k,status:document.getElementById('lc-'+k).checked?'lengkap':'belum',catatan:document.getElementById('ln-'+k).value.trim()})).filter(i=>{const o=legalOf(l,i.komponen);return o.status!==i.status||(o.catatan||'')!==i.catatan});
 if(!items.length){toast('Belum ada yang diubah.');return}run(()=>api('/leads/'+no+'/legal',{method:'PUT',body:{items}}),'Checklist legal disimpan')}
/* ---------- Laporan (Manajer dan Owner) ---------- */
function vRep(){const c=need('rep:'+U.rep,'/dashboard?hari='+U.rep),d=c.d,seg=`<div class="k-seg">${[[30,'30 hari'],[90,'90 hari'],[365,'1 tahun'],[0,'Semua']].map(x=>`<button class="${U.rep===x[0]?'on':''}" aria-pressed="${U.rep===x[0]}" onclick="U.rep=${x[0]};rc()">${x[1]}</button>`).join('')}</div>`,head=ph('Laporan','Dihitung dari prospek yang masuk pada periode terpilih',seg);if(!d)return head+waiting(c);
 const s=d.summary,done=s.menang+s.kalah,tbl=(t,h,a,f)=>`<h3 class="k-h">${t}</h3><div class="k-tw k-gap"><table class="k-tbl s"><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${a.map(x=>`<tr>${f(x).map(y=>`<td>${y}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" class="k-empty">Belum ada data pada periode ini.</td></tr>`}</table></div>`,wr=x=>pct(x.menang,x.menang+x.kalah);
 return head+`<div class="k-kpis"><div class="k-card k-kpi"><small>Win rate</small><b>${pct(s.menang,done)}</b><em>${s.menang} menang dari ${done} yang ditutup</em></div><div class="k-card k-kpi"><small>Nilai menang</small><b class="k-rp">${rpS(s.nilai_menang)}</b><em>dari ${s.menang} prospek</em></div><div class="k-card k-kpi"><small>Potensi yang masih berjalan</small><b class="k-rp">${rpS(s.nilai_berjalan)}</b><em>${s.tanpa_nilai} dari ${s.total-s.selesai} prospek belum diisi nilainya</em></div><div class="k-card k-kpi"><small>Prospek masuk</small><b>${s.total}</b><em>${s.selesai} sudah ditutup</em></div></div>`
 +tbl('Kinerja PIC',['PIC','Prospek','Menang','Kalah','Win rate','Nilai menang'],d.byPic,x=>[`<b>${esc(x.pic)}</b>`,x.total,x.menang,x.kalah,wr(x),rpS(x.nilai_menang)])
 +`<div class="k-g2 e"><div>${tbl('Kategori layanan',['Kategori','Prospek','Menang','Win rate'],d.conversionByCat,x=>[esc(x.kat),x.total,x.menang,wr(x)])}</div><div>${tbl('Sumber prospek',['Sumber','Prospek','Menang','Win rate'],d.bySource,x=>[esc(x.src),x.total,x.menang,wr(x)])}${tbl('Alasan kalah',['Alasan','Jumlah'],d.topLoseReasons,x=>[esc(x.alasan),x.c])}</div></div>`}
/* ---------- Profil klien ---------- */
function openCli(id){U.cli=id;rc();document.getElementById('kv').scrollTop=0}
/* Tiap inquiry membuat catatan kontak sendiri; orang yang sama ditampilkan sekali. */
function people(a){const m={};a.forEach(k=>{const id=(k.email||k.nama+k.telepon).toLowerCase(),o=m[id];if(!o)m[id]={...k,ids:[k.id]};else{o.ids.push(k.id);['jabatan','telepon'].forEach(f=>{if(!o[f])o[f]=k[f]})}});return Object.values(m)}
function vCliOne(){const c=need('cli:'+U.cli,'/clients/'+U.cli),d=c.d,back=`<button class="k-lnk k-back" onclick="openCli(null)">← Semua klien</button>`;if(!d)return back+waiting(c);
 const ls=vis().filter(l=>l.clientId===U.cli),val=ls.filter(l=>l.hasil!=='kalah').reduce((a,l)=>a+(l.nilaiEstimasi||0),0),web=/^https?:\/\//i.test(d.situsWeb||'')?`<a href="${esc(d.situsWeb)}" target="_blank" rel="noopener noreferrer">${esc(d.situsWeb)}</a>`:'-',pp=people(d.contacts);
 return back+ph(esc(d.nama),`${esc(d.jenis)} · ${ls.length} prospek${val?' · '+rpS(val)+' menang atau berjalan':''}`,mgr()?`<button class="k-b s" onclick="mergeModal()">Gabungkan klien dobel</button><button class="k-b" onclick="cliModal()">Ubah profil</button>`:'')
 +`<div class="k-card k-gap"><h3 class="k-h">Profil</h3><dl class="k-dl"><dt>Alamat</dt><dd>${esc(d.alamat)||'-'}</dd><dt>Kota</dt><dd>${esc(d.kota)||'-'}</dd><dt>Bidang usaha</dt><dd>${esc(d.bidangUsaha)||'-'}</dd><dt>Situs web</dt><dd>${web}</dd></dl></div>
 <div class="k-hrow"><h3 class="k-h">Kontak</h3>${staff()&&!d.kontakTerbatas?`<button class="k-b s sm" onclick="conModal()">${ic('plus')}Tambah kontak</button>`:''}</div><div class="k-tw k-gap"><table class="k-tbl s"><tr><th>Nama</th><th>Jabatan</th><th>Email</th><th>Telepon</th>${staff()?'<th></th>':''}</tr>${pp.map((k,i)=>`<tr><td><b>${esc(k.nama)}</b></td><td>${esc(k.jabatan)||'-'}</td><td>${k.email?`<a href="mailto:${esc(k.email)}">${esc(k.email)}</a>`:'-'}</td><td>${telHtml(k.telepon)}</td>${staff()?`<td><button class="k-b s sm" aria-label="Hapus kontak ${esc(k.nama)}" onclick="conDel(${i})">Hapus</button></td>`:''}</tr>`).join('')||`<tr><td colspan="5" class="k-empty">${d.kontakTerbatas?'Kontak klien ini hanya terlihat oleh PIC yang menanganinya, Manajer, dan Owner.':'Belum ada kontak.'}</td></tr>`}</table></div>
 <h3 class="k-h">Prospek</h3><div class="k-tw"><table class="k-tbl s"><tr><th>Tiket</th><th>Kategori</th><th>Tahapan</th><th>Nilai</th><th>PIC</th><th>Masuk</th></tr>${ls.map(l=>`<tr class="r" onclick="openLead('${l.no}')"><td><button class="k-lnk">${l.no}</button></td><td>${esc(l.kat)}</td><td>${l.stage===4?(l.hasil==='kalah'?'Kalah':'Menang'):ST[l.stage]}</td><td>${l.nilaiEstimasi!=null?rpS(l.nilaiEstimasi):'-'}</td><td>${esc(l.pic)||'-'}</td><td>${fd(l.created)}</td></tr>`).join('')||'<tr><td colspan="6" class="k-empty">Belum ada prospek.</td></tr>'}</table></div>`}
const cliData=()=>(CACHE['cli:'+U.cli]||{}).d;
const fld=(id,t,v,x='')=>`<div><label class="k-lab" for="${id}">${t}</label><input id="${id}" class="k-in w" value="${esc(v)}" ${x}></div>`;
function cliModal(){const d=cliData();modal(`<h3>Ubah profil klien</h3><p style="color:var(--mu)">${esc(d.nama)}</p>${fld('ca','Alamat',d.alamat,'maxlength="200"')}<div class="k-f2">${fld('ck','Kota',d.kota,'maxlength="100"')}${fld('cb','Bidang usaha',d.bidangUsaha,'maxlength="120"')}</div>${fld('cw','Situs web',d.situsWeb,'maxlength="200" placeholder="contoh.co.id"')}<div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="cliSave()">Simpan</button></div>`)}
function cliSave(){const g=id=>document.getElementById(id).value.trim();run(async()=>{await api('/clients/'+U.cli,{method:'PUT',body:{alamat:g('ca'),kota:g('ck'),bidang_usaha:g('cb'),situs_web:g('cw')}});mc()},'Profil klien disimpan')}
function conModal(){modal(`<h3>Tambah kontak</h3><p style="color:var(--mu)">${esc(cliData().nama)}</p><div class="k-f2">${fld('kn','Nama *','','maxlength="100"')}${fld('kj','Jabatan','','maxlength="100" placeholder="Contoh: Procurement"')}${fld('ke','Email','','type="email" maxlength="120"')}${fld('kt','Telepon / WhatsApp','','type="tel" inputmode="tel" maxlength="25" placeholder="0812 3456 7890"')}</div><div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="conSave()">Simpan</button></div>`)}
function conSave(){const g=id=>document.getElementById(id).value.trim();if(!g('kn')){toast('Nama kontak wajib diisi.');return}if(g('kt')&&!telOk(g('kt'))){toast('Nomor telepon tidak valid. Contoh: 0812 3456 7890.');return}run(async()=>{await api('/clients/'+U.cli+'/contacts',{method:'POST',body:{nama:g('kn'),jabatan:g('kj'),email:g('ke'),telepon:g('kt')}});mc()},'Kontak ditambahkan')}
let DEL=[];
function conDel(i){const k=people(cliData().contacts)[i];DEL=k.ids;modal(`<h3>Hapus kontak ${esc(k.nama)}?</h3><p style="color:var(--mu)">Kontak ini hilang dari profil ${esc(cliData().nama)}, dan nomor teleponnya tidak lagi tampil di prospek. Tindakan ini tidak bisa dibatalkan.</p><div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="conDelOk()">Hapus kontak</button></div>`)}
function conDelOk(){mc();run(async()=>{for(const id of DEL)await api('/contacts/'+id,{method:'DELETE'})},'Kontak dihapus')}
let MERGE=null;
async function mergeModal(){try{const t=cliData(),a=(await api('/clients')).items.filter(x=>x.id!==t.id).sort((x,y)=>x.nama.localeCompare(y.nama));MERGE={t,a};modal(`<h3>Gabungkan klien dobel</h3><p style="color:var(--mu)">Pilih klien yang sebenarnya sama dengan <b>${esc(t.nama)}</b>. Nama yang dipertahankan adalah ${esc(t.nama)}.</p><label class="k-lab" for="mg">Klien dobel</label><select id="mg" class="k-in w"><option value="">Pilih klien</option>${a.map(x=>`<option value="${x.id}">${esc(x.nama)} (${x.jumlah_inquiry} prospek)</option>`).join('')}</select><div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="mergeAsk()">Lanjut</button></div>`)}catch(e){toast(e.message)}}
function mergeAsk(){const s=MERGE.a.find(x=>x.id===+document.getElementById('mg').value);if(!s){toast('Pilih klien dobel dulu.');return}MERGE.s=s;modal(`<h3>Gabungkan "${esc(s.nama)}" ke "${esc(MERGE.t.nama)}"?</h3><p style="color:var(--mu)">${s.jumlah_inquiry} prospek dan semua kontak ${esc(s.nama)} dipindahkan ke ${esc(MERGE.t.nama)}, lalu ${esc(s.nama)} dihapus. <b>Tindakan ini tidak bisa dibatalkan.</b></p><div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="mergeOk()">Ya, gabungkan</button></div>`)}
function mergeOk(){const {s,t}=MERGE;mc();run(()=>api('/clients/merge',{method:'POST',body:{targetId:t.id,sourceId:s.id}}),`${s.nama} digabung ke ${t.nama}`)}
/* ---------- Ganti password sendiri ---------- */
function pwModal(){const f=(id,t,a)=>`<label class="k-lab" for="${id}">${t}</label>${pwField(id,a)}`;modal(`<form onsubmit="pwSave();return false"><h3>Ganti password</h3><p style="color:var(--mu)">${esc(U.u.name)} · ${roleLabel()}. Setelah diganti, Anda perlu masuk lagi di semua perangkat.</p>${f('p0','Password saat ini','current-password')}${f('p1','Password baru (minimal 10 karakter)','new-password')}${f('p2','Ulangi password baru','new-password')}<div id="perr" class="k-err" role="alert"></div><div class="k-mf"><button type="button" class="k-b s" onclick="mc()">Batal</button><button class="k-b" type="submit">Ganti password</button></div></form>`)}
async function pwSave(){const g=id=>document.getElementById(id).value,er=document.getElementById('perr'),bad=m=>{er.textContent=m};['p0','p1','p2'].forEach(i=>showPw(i,false));bad('');
 if(!g('p0'))return bad('Isi password saat ini.');if(g('p1').length<10)return bad('Password baru minimal 10 karakter.');if(g('p1')!==g('p2'))return bad('Ulangan password baru tidak sama.');if(g('p1')===g('p0'))return bad('Password baru harus berbeda dari yang lama.');
 try{await api('/me/password',{method:'POST',body:{password:g('p0'),passwordBaru:g('p1')}});$m.innerHTML='';mc();U.u=null;U.open=null;SEEN=null;NEW.clear();forget();draw();toast('Password diganti. Silakan masuk dengan password baru.',6000)}catch(e){bad(e.message)}}
/* ---------- Pipeline ---------- */
const pipeLeads=()=>{const K=U.K,f=PIPE_SLA_F;return vis().filter(l=>(!K.pic||l.pic===K.pic||(K.pic==='-'&&!l.pic))&&(!K.p||l.prio===K.p)&&(f==='all'?true:f==='nopic'?(!l.pic&&l.stage!==4):slaS(l)===f))};
const canMove=l=>can(l)&&!closed(l);
const sumV=a=>a.reduce((s,l)=>s+(l.nilaiEstimasi||0),0);
const valHtml=l=>{const c=!closed(l)&&l.perkiraanClosing,n=l.nilaiEstimasi!=null;return n||c?`<small class="v">${n?`<strong>${rpS(l.nilaiEstimasi)}</strong>`:''}${n&&c?' · ':''}${c?'target '+closeDate(l):''}</small>${lateClose(l)?'<span class="k-chip warn">Lewat target closing</span>':''}`:''};
const cardHtml=l=>`<div class="k-lc2 ${canMove(l)?'mv':''}" data-no="${esc(l.no)}" role="button" tabindex="0"><b>${esc(l.instansi)}</b><small>${esc(l.kat)}</small>${valHtml(l)}<div class="f">${pChip(l)}${l.stage===4?`<span class="k-chip ok">${l.hasil==='kalah'?'Kalah':l.hasil==='menang'?'Menang':'Selesai'}</span>`:slaChip(l)}</div><div class="f"><small>${U.u.role==='pic'&&mine(l)?'<span class="k-chip own">Tugas saya</span>':l.pic?`<span class="k-av xs">${esc(init(l.pic))}</span> ${esc(l.pic)}`:'Belum ditugaskan'}</small><small>${ago(l.created)}</small></div></div>`;
const colHtml=(i,A)=>{const a=A.filter(l=>l.stage===i),t=sumV(i===4?a.filter(l=>l.hasil!=='kalah'):a);return`<h4>${ST[i]}<b>${a.length}</b></h4>${t?`<p class="k-sum">${i===4?'Menang ':''}${rpS(t)}</p>`:''}${a.map(cardHtml).join('')||'<div class="k-empty">Kosong</div>'}`};
/* Hanya kolom yang isinya berubah yang digambar ulang. */
function paintPipe(){const A=pipeLeads();document.querySelectorAll('.k-col').forEach(c=>{const h=colHtml(+c.dataset.s,A);if(c._h!==h){c.innerHTML=h;c._h=h}})}
function vPipe(){const K=U.K,sf=PIPE_SLA_F,A=pipeLeads(),o=(v,t,on)=>`<option value="${esc(v)}" ${on?'selected':''}>${esc(t)}</option>`;
 return ph('Pipeline',U.u.role==='admin'?'Mode pantau perkembangan tahapan prospek':U.u.role==='pic'?'Geser kartu bertanda "Tugas saya" untuk mengubah tahapan. Kartu lain hanya bisa dilihat. Di ponsel, tahan kartu sebentar lalu geser.':'Geser kartu untuk mengubah tahapan. Di ponsel, tahan kartu sebentar lalu geser.','')+`<div class="k-tb"><select class="k-in" aria-label="PIC" onchange="U.K.pic=this.value;paintPipe()">${o('','Semua PIC',!K.pic)}${picNames().map(p=>o(p,p,K.pic===p)).join('')}${o('-','Belum ditugaskan',K.pic==='-')}</select><select class="k-in" aria-label="Prioritas" onchange="U.K.p=this.value;paintPipe()">${o('','Semua prioritas',!K.p)}${['Tinggi','Sedang','Rendah'].map(p=>o(p,p,K.p===p)).join('')}</select><select class="k-in" aria-label="SLA" onchange="PIPE_SLA_F=this.value;paintPipe()">${[['all','Semua SLA'],['Terlambat','Terlambat'],['Mendekati','Mendekati'],['Terpenuhi','Terpenuhi'],['nopic','Belum ditugaskan']].map(x=>o(x[0],x[1],sf===x[0])).join('')}</select></div>
 <div class="k-kb">${ST.map((n,i)=>`<section class="k-col" data-s="${i}" aria-label="${n}">${colHtml(i,A)}</section>`).join('')}</div>`}

/* Geser kartu dengan pointer event: tetikus mulai setelah bergerak 6 px, sentuhan setelah ditahan 220 ms
   supaya gulir biasa tetap jalan. Bayangan kartu digerakkan lewat transform sekali per frame. */
let DRAG=null,PRESS=null,EATCLICK=false;
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
$c.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary||DRAG)return;EATCLICK=false;const c=e.target.closest('.k-lc2.mv');if(!c)return;
 PRESS={c,id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType!=='mouse'};if(PRESS.touch)PRESS.t=setTimeout(()=>PRESS&&dragStart(),220)});
addEventListener('pointermove',e=>{if(DRAG){if(e.pointerId!==DRAG.id)return;DRAG.x=e.clientX;DRAG.y=e.clientY;return}
 if(!PRESS||e.pointerId!==PRESS.id)return;const d=Math.hypot(e.clientX-PRESS.x,e.clientY-PRESS.y);
 if(PRESS.touch){if(d>10)pressEnd()}else if(d>6){dragStart();DRAG.x=e.clientX;DRAG.y=e.clientY}});
function pressEnd(){if(PRESS)clearTimeout(PRESS.t);PRESS=null}
addEventListener('pointerup',e=>{pressEnd();if(DRAG&&e.pointerId===DRAG.id){DRAG.x=e.clientX;DRAG.y=e.clientY;dragEnd(false)}});
addEventListener('pointercancel',e=>{pressEnd();if(DRAG&&e.pointerId===DRAG.id)dragEnd(true)});
addEventListener('blur',()=>{pressEnd();if(DRAG)dragEnd(true)});
document.addEventListener('touchmove',e=>{if(DRAG)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(DRAG||(PRESS&&PRESS.touch))e.preventDefault()});
$c.addEventListener('click',e=>{if(EATCLICK){EATCLICK=false;e.preventDefault();e.stopPropagation();return}const c=e.target.closest('.k-lc2');if(c)openLead(c.dataset.no)},true);
$c.addEventListener('keydown',e=>{const c=e.target.closest('.k-lc2');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openLead(c.dataset.no)}});
function dragStart(){const {c,id,x,y}=PRESS;pressEnd();if(!c.isConnected)return;const r=c.getBoundingClientRect(),g=c.cloneNode(true);
 g.className='k-lc2 k-ghost';g.removeAttribute('tabindex');g.style.width=r.width+'px';g.style.height=r.height+'px';document.body.appendChild(g);
 DRAG={c,g,id,no:c.dataset.no,x,y,dx:x-r.left,dy:y-r.top,to:null,board:c.closest('.k-kb'),main:document.getElementById('kv')};
 c.classList.add('lift');document.body.classList.add('k-dragging');dragFrame()}
function dragPlace(D){D.g.style.transform=`translate3d(${D.x-D.dx}px,${D.y-D.dy}px,0) rotate(1.5deg)`}
function dragCol(D){const b=D.board.getBoundingClientRect();if(D.y<b.top-40||D.y>innerHeight||D.x<b.left-20||D.x>b.right+20)return null;return [...D.board.children].find(k=>{const r=k.getBoundingClientRect();return D.x>=r.left-6&&D.x<=r.right+6})||null}
function dragFrame(){const D=DRAG;if(!D)return;const b=D.board.getBoundingClientRect(),m=D.main.getBoundingClientRect(),near=(p,a,z)=>p<a+56?-(a+56-p)/4:p>z-56?(p-z+56)/4:0,lim=v=>Math.max(-12,Math.min(12,v));
 const col=dragCol(D),sx=lim(near(D.x,Math.max(b.left,0),Math.min(b.right,innerWidth))),sy=lim(near(D.y,m.top,Math.min(m.bottom,innerHeight)));
 if(sx)D.board.scrollLeft+=sx;if(sy)D.main.scrollTop+=sy;
 if(col!==D.to){if(D.to)D.to.classList.remove('over');if(col)col.classList.add('over');D.to=col}
 dragPlace(D);D.raf=requestAnimationFrame(dragFrame)}
function dragEnd(cancel){const D=DRAG;if(!D)return;cancelAnimationFrame(D.raf);DRAG=null;EATCLICK=true;setTimeout(()=>EATCLICK=false,60);
 const col=cancel?null:dragCol(D);if(D.to)D.to.classList.remove('over');document.body.classList.remove('k-dragging');D.c.classList.remove('lift');dragPlace(D);
 const l=DB.leads.find(x=>x.no===D.no),to=col?+col.dataset.s:null;if(l&&to!==null&&to!==l.stage)setStage(l.no,to);
 const el=[...document.querySelectorAll('.k-lc2[data-no]')].find(x=>x!==D.g&&x.dataset.no===D.no);
 if(!el||calm()){D.g.remove();return}
 const r=el.getBoundingClientRect(),done=()=>{D.g.remove();el.classList.remove('land')};el.classList.add('land');
 D.g.animate([{transform:D.g.style.transform},{transform:`translate3d(${r.left}px,${r.top}px,0)`}],{duration:180,easing:'cubic-bezier(.2,0,0,1)'}).finished.then(done,done)}

const stageOf=l=>({stage:l.stage,first:l.first,hist:l.hist,hasil:l.hasil,alasanKalah:l.alasanKalah,nilaiEstimasi:l.nilaiEstimasi});
/* Layar berubah lebih dulu, penyimpanan menyusul. Perpindahan beruntun pada satu prospek disimpan berurutan;
   bila gagal, kartu kembali ke keadaan terakhir yang tersimpan. */
function moveStage(no,body){const l=DB.leads.find(x=>x.no===no);if(!l||l.stage===body.to)return;
 const m=MOVES[no]||(MOVES[no]={n:0,saved:stageOf(l),fail:false,p:Promise.resolve()}),now=Date.now();
 m.local={...stageOf(l),stage:body.to,hist:[...l.hist,{t:now,dari:ST[l.stage],ke:ST[body.to],by:U.u.name}]};
 if(body.to===4)Object.assign(m.local,{hasil:body.hasil,alasanKalah:body.alasan_kalah||'',nilaiEstimasi:body.nilai_estimasi??l.nilaiEstimasi});
 const next=m.local,kontakDulu=l.stage===0&&body.to!==4&&!l.first;Object.assign(l,next);m.n++;SEQ++;repaint();
 m.p=m.p.then(async()=>{if(m.fail)return;try{await api('/leads/'+encodeURIComponent(no)+'/stage',{method:'POST',body});m.saved=next;toast(body.to===4?'Prospek selesai':'Tahapan diubah ke '+ST[body.to]);if(kontakDulu)toast('Klien belum tercatat dihubungi. Catat telepon, rapat, atau email di tab Aktivitas agar SLA terhitung.',7000)}
  catch(e){m.fail=true;m.local=m.saved;const c=DB.leads.find(x=>x.no===no);if(c)Object.assign(c,m.saved);if(e.status===401){U.u=null;U.open=null;draw();return}repaint();toast((e.status?e.message:'Koneksi terputus.')+' Kartu dikembalikan ke '+ST[m.saved.stage]+'.')}
 }).finally(()=>{SEQ++;if(!--m.n)delete MOVES[no];syncSoon()})}
/* Perbarui tampilan tanpa menggambar ulang kerangka. */
function repaint(){STALE=false;if(!U.u)return;const y=[...document.querySelectorAll('#kv,#kv .k-tw,#cd>div,#cd .k-db')].map(e=>[e.scrollLeft,e.scrollTop]);repaintNow();document.querySelectorAll('#kv,#kv .k-tw,#cd>div,#cd .k-db').forEach((e,i)=>{if(y[i]){e.scrollLeft=y[i][0];e.scrollTop=y[i][1]}})}
function repaintNow(){if(U.view==='pipe'&&document.querySelector('.k-kb'))paintPipe();else if(U.view!=='set')rc(true);counts();if(U.open&&!drawerBusy())drawer()}
/* Isian yang sudah diubah atau sedang diketik di panel detail tidak boleh tertimpa pembaruan. */
const dirty=e=>e.type==='checkbox'?e.checked!==e.defaultChecked:e.tagName==='SELECT'?e.selectedIndex>0&&!e.options[e.selectedIndex].defaultSelected:e.value!==e.defaultValue;
const drawerBusy=()=>[...$d.querySelectorAll('input,textarea,select')].some(e=>dirty(e)||(e===document.activeElement&&e.tagName!=='SELECT'&&e.type!=='checkbox'));
/* Daftar pilihan yang sedang dibuka tidak digambar ulang; tampilannya menyusul setelah ditinggalkan. */
let STALE=false;const picking=()=>{const e=document.activeElement;return e&&e.tagName==='SELECT'&&!!e.closest('#kv,#cd')&&!(U.view==='pipe'&&e.closest('#kv'))};
document.addEventListener('focusout',()=>setTimeout(()=>{if(STALE&&!picking())repaint()},0));
let SYNC=0;
function syncSoon(ms=1200){clearTimeout(SYNC);SYNC=setTimeout(async()=>{if(!U.u)return;if(DRAG||PRESS||Object.keys(MOVES).length){syncSoon();return}try{const v=SEQ;await refresh();if(DRAG||PRESS||v!==SEQ){syncSoon();return}if(picking()){STALE=true;counts()}else repaint()}catch(e){if(e.status===401){U.u=null;U.open=null;draw()}}},ms)}
/* Pembaruan otomatis: tiap 30 detik, dan saat tab dibuka lagi, server ditanya apakah ada perubahan.
   Data lengkap baru diambil bila penandanya (versi) berbeda. Dijeda saat kartu digeser atau disimpan. */
let POLLING=false;
async function poll(){if(POLLING||!U.u||!DB.versi||document.hidden||DRAG||PRESS||Object.keys(MOVES).length)return;POLLING=true;
 try{const c=await api('/changes');if(U.u){if(c.versi!==DB.versi)syncSoon(0);else counts()}}catch(e){if(e.status===401&&U.u){U.u=null;U.open=null;draw()}}finally{POLLING=false}}
setInterval(poll,30000);document.addEventListener('visibilitychange',poll);
function setStage(no,to){const l=DB.leads.find(x=>x.no===no);if(!l||!canMove(l)||to===l.stage)return;
  if(to===4){
    modal(`<h3>Tutup prospek</h3><p style="color:var(--mu)">Pilih hasil akhir prospek ${esc(no)}.</p>
    <label class="k-lab" for="hs">Hasil *</label><select id="hs" class="k-in w"><option value="menang">Menang</option><option value="kalah">Kalah</option></select>
    <label class="k-lab" for="hn">Nilai akhir (Rp, opsional)</label>${rpField('hn',l.nilaiEstimasi)}
    <label class="k-lab" for="ha">Alasan kalah (wajib jika kalah)</label><textarea id="ha" class="k-in w" rows="3" placeholder="Contoh: kalah harga / memilih vendor lain / kebutuhan ditunda"></textarea>
    <div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="closeStage('${esc(no)}')">Simpan</button></div>`);
    return;
  }
  moveStage(no,{to})}
function closeStage(no){const v=id=>document.getElementById(id).value.trim(),body={to:4,hasil:v('hs'),alasan_kalah:v('ha'),nilai_estimasi:rpVal('hn')};if(body.nilai_estimasi>=1e12){toast('Nilai terlalu besar.');return}
 if(body.hasil==='kalah'&&!body.alasan_kalah){toast('Alasan kalah wajib diisi.');return}mc();moveStage(no,body)}
function setPic(no,v){if(U.u.role!=='manajer')return;run(()=>api('/leads/'+no+'/pic',{method:'POST',body:{pic_id:v||null}}),'PIC diperbarui')}

/* ---------- Prospek & Impor CSV ---------- */
const digits=s=>String(s||'').replace(/\D/g,'');
/* Nomor untuk wa.me (62...); kosong bila bukan nomor seluler Indonesia. */
function waNo(t){let n=digits(t);if(n.startsWith('0'))n='62'+n.slice(1);else if(n.startsWith('8'))n='62'+n;return /^628\d{7,12}$/.test(n)?n:''}
const telHtml=t=>t?`<a href="tel:${esc(t)}">${esc(t)}</a>${waNo(t)?` · <a href="https://wa.me/${waNo(t)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`:''}`:'-';
function filt(){const P=U.P;let a=vis().filter(l=>(!P.q||(l.instansi+l.no+l.nama+l.email+(l.telepon||'')).toLowerCase().includes(P.q.toLowerCase()))&&(P.s===''||l.stage==P.s)&&(!P.p||l.prio===P.p)&&(!P.pic||l.pic===P.pic));const g={created:l=>l.created,skor:l=>l.skor,instansi:l=>l.instansi.toLowerCase(),stage:l=>l.stage,due:l=>l.due,kat:l=>l.kat};return a.sort((x,y)=>{const A=g[P.sort](x),B=g[P.sort](y);return(A>B?1:A<B?-1:0)*P.dir})}
function sortBy(c){const P=U.P;if(P.sort===c)P.dir*=-1;else{P.sort=c;P.dir=1}rc()}
function vList(){const P=U.P,a=filt(),pages=Math.max(1,Math.ceil(a.length/10));if(P.page>pages)P.page=pages;const rows=a.slice((P.page-1)*10,P.page*10),arr=c=>P.sort===c?(P.dir>0?' ▲':' ▼'):'';
 const actBtns=`<button type="button" class="k-b s" onclick="csv()">${ic('dl')}Ekspor CSV</button>`+(U.u.role==='admin'?'':`<button type="button" class="k-b s" onclick="importModal()">${ic('ul')}Impor CSV</button><button type="button" class="k-b" onclick="addLead()">${ic('plus')}Tambah prospek</button>`);
 return ph('Prospek',a.length+' prospek ditemukan',actBtns)+`<div class="k-tb"><input id="fq" class="k-in" style="width:260px" placeholder="Cari instansi, tiket, nama" value="${esc(P.q)}" oninput="U.P.q=this.value;U.P.page=1;rc(true)"><select class="k-in" onchange="U.P.s=this.value;U.P.page=1;rc()"><option value="">Semua tahapan</option>${ST.map((s,i)=>`<option value="${i}" ${P.s!==''&&P.s==i?'selected':''}>${s}</option>`).join('')}</select><select class="k-in" onchange="U.P.p=this.value;U.P.page=1;rc()"><option value="">Semua prioritas</option>${['Tinggi','Sedang','Rendah'].map(p=>`<option ${P.p===p?'selected':''}>${p}</option>`).join('')}</select><select class="k-in" onchange="U.P.pic=this.value;U.P.page=1;rc()"><option value="">Semua PIC</option>${picNames().map(p=>`<option ${P.pic===p?'selected':''}>${p}</option>`).join('')}</select></div>
 <div class="k-tw"><table class="k-tbl"><tr><th onclick="sortBy('instansi')">Instansi${arr('instansi')}</th><th onclick="sortBy('kat')">Kategori${arr('kat')}</th><th onclick="sortBy('skor')">Prioritas${arr('skor')}</th><th onclick="sortBy('stage')">Tahapan${arr('stage')}</th><th>PIC</th><th onclick="sortBy('due')">SLA${arr('due')}</th><th onclick="sortBy('created')">Masuk${arr('created')}</th></tr>${rows.map(l=>`<tr class="r" onclick="openLead('${l.no}')"><td><b>${esc(l.instansi)}</b><br><small style="color:var(--mu)">${l.no} · ${esc(l.jenis)}</small></td><td>${esc(l.kat)}</td><td>${pChip(l)}</td><td>${ST[l.stage]}</td><td>${esc(l.pic)||'<span style="color:var(--mu)">-</span>'}</td><td>${slaChip(l)}</td><td>${ago(l.created)} lalu</td></tr>`).join('')||'<tr><td colspan="7" class="k-empty">Tidak ada prospek yang cocok.</td></tr>'}</table></div>
 <div class="k-pg"><span>Halaman ${P.page} dari ${pages}</span><span><button class="k-b s sm" ${P.page<=1?'disabled':''} onclick="U.P.page--;rc()">Sebelumnya</button> <button class="k-b s sm" ${P.page>=pages?'disabled':''} onclick="U.P.page++;rc()">Berikutnya</button></span></div>`}
function csv(){location.href='/api/export.csv'}
let IMP_ROWS=[];
const telOk=t=>/^\+?[\d\s().-]+$/.test(t)&&digits(t).length>=8&&digits(t).length<=15;
function dlTemplate(){
  const hdr=['Nama','Email','Telepon','Instansi','Jenis','Kategori','Target','Anggaran','Keterangan','Sumber'];
  const ex=['Budi Santoso','budi@contoh.co.id','0812 3456 7890','PT Contoh Nusantara','Swasta','Pengembangan Perangkat Lunak','Dalam 1 bulan','Rp100 juta sampai Rp500 juta','Kebutuhan pengembangan sistem portal internal perusahaan beserta integrasi API.','Email'];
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
 <div class="k-mf"><button type="button" class="k-b s" onclick="mc()">Batal</button><button id="impbtn" type="button" class="k-b" style="display:none" onclick="runImport()">Impor ke CRM</button></div>`);
}
function checkImportFile(f){
  const st=document.getElementById('impst'),btn=document.getElementById('impbtn');
  IMP_ROWS=[];btn.style.display='none';st.style.display='block';
  const fail=(msg,det=[])=>{st.style.background='#fdeceb';st.style.border='1px solid #f0c4bf';st.style.color='#b42318';st.innerHTML=`<b>Format tidak sesuai:</b> ${esc(msg)}${det.length?`<ul style="margin:.4rem 0 0 1.1rem">${det.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`:''}`;toast('Format CSV belum sesuai.')};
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
    idx.telepon=hdr.indexOf('telepon');
    const validJenis=['BUMN','Swasta','BUMD'];
    const validKat=['Pengembangan Perangkat Lunak','Pengadaan Hardware & Software','IT Infrastructure','Solusi IoT','IT Professional Staffing','Networking & Security','Kartu dan Chip Uang Elektronik','Produk Prabayar','Lainnya'];
    const validTgt=Object.keys(CFG.tgt||{});
    const validAng=['',...Object.keys(CFG.ang||{}).filter(Boolean)];
    const validSrc=['Formulir web','Email','WhatsApp','Telepon','Referral','Lainnya'];
    const errs=[],parsed=[];
    rows.slice(1).forEach((r,i)=>{
      const ln=i+2,d={nama:r[idx.nama]||'',email:(r[idx.email]||'').toLowerCase(),instansi:r[idx.instansi]||'',jenis:r[idx.jenis]||'',kategori:r[idx.kategori]||'',target:r[idx.target]||'',anggaran:r[idx.anggaran]||'',keterangan:r[idx.keterangan]||'',sumber:r[idx.sumber]||'Email',telepon:idx.telepon<0?'':r[idx.telepon]||''};
      if(!d.nama||!d.instansi||!d.keterangan)errs.push(`Baris ${ln}: Nama, Instansi, dan Keterangan wajib diisi.`);
      else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email))errs.push(`Baris ${ln}: Format email "${d.email}" tidak valid.`);
      else if(d.telepon&&!telOk(d.telepon))errs.push(`Baris ${ln}: Telepon "${d.telepon}" tidak valid. Contoh: 0812 3456 7890.`);
      else if(!validJenis.includes(d.jenis))errs.push(`Baris ${ln}: Jenis "${d.jenis}" harus BUMN, Swasta, atau BUMD.`);
      else if(!validKat.includes(d.kategori))errs.push(`Baris ${ln}: Kategori "${d.kategori}" tidak terdaftar.`);
      else if(!validTgt.includes(d.target))errs.push(`Baris ${ln}: Target "${d.target}" tidak sesuai pilihan.`);
      else if(!validAng.includes(d.anggaran))errs.push(`Baris ${ln}: Anggaran "${d.anggaran}" tidak sesuai pilihan.`);
      else if(!validSrc.includes(d.sumber))errs.push(`Baris ${ln}: Sumber "${d.sumber}" tidak sesuai pilihan.`);
      else parsed.push(d);
    });
    if(errs.length)return fail(`Ditemukan ${errs.length} kesalahan format.`,errs.slice(0,6));
    IMP_ROWS=parsed;btn.style.display='inline-flex';
    st.style.background='#dcebd2';st.style.border='1px solid #a9cf9c';st.style.color='#00603a';
    st.innerHTML=`<b>Format sesuai!</b> Ditemukan <b>${parsed.length} prospek</b> valid dan siap ditambahkan (skor prioritas & SLA akan dihitung otomatis).`;
    toast('Format CSV sesuai ('+parsed.length+' baris siap diimpor)');
  };
  rd.readAsText(f,'UTF-8');
}
function runImport(){
  if(!IMP_ROWS.length)return;
  run(async()=>{const r=await api('/leads/import',{method:'POST',body:{rows:IMP_ROWS}});mc();toast(r.count+' prospek berhasil diimpor')},'',true);
}
function addLead(){if(U.u.role==='admin'){toast('Administrator (Owner) hanya memiliki akses pantau.');return}const o=(a,c)=>a.map(x=>`<option>${x}</option>`).join('');modal(`<h3>Tambah prospek</h3><p style="color:var(--mu)">Untuk inquiry yang masuk lewat email, WhatsApp, telepon, atau referral.</p><div class="k-f2"><div><label class="k-lab">Nama kontak *</label><input id="an" class="k-in w"></div><div><label class="k-lab">Email *</label><input id="ae" class="k-in w" type="email"></div><div><label class="k-lab" for="ap">Telepon / WhatsApp</label><input id="ap" class="k-in w" type="tel" inputmode="tel" maxlength="25" placeholder="0812 3456 7890"></div><div><label class="k-lab">Instansi *</label><input id="ai" class="k-in w"></div><div><label class="k-lab">Jenis instansi *</label><select id="aj" class="k-in w">${o(['BUMN','Swasta','BUMD'])}</select></div><div><label class="k-lab">Kategori *</label><select id="ak" class="k-in w">${o(['Pengembangan Perangkat Lunak','Pengadaan Hardware & Software','IT Infrastructure','Solusi IoT','IT Professional Staffing','Networking & Security','Kartu dan Chip Uang Elektronik','Produk Prabayar','Lainnya'])}</select></div><div><label class="k-lab">Sumber *</label><select id="as" class="k-in w">${o(['Email','WhatsApp','Telepon','Referral','Lainnya'])}</select></div><div><label class="k-lab">Target mulai *</label><select id="at" class="k-in w">${o(Object.keys(CFG.tgt))}</select></div><div><label class="k-lab">Anggaran</label><select id="aa" class="k-in w"><option value="">Belum ditentukan</option>${o(Object.keys(CFG.ang).filter(Boolean))}</select></div></div><label class="k-lab">Keterangan *</label><textarea id="ax" class="k-in w" rows="3"></textarea><div class="k-mf"><button type="button" class="k-b s" onclick="mc()">Batal</button><button type="button" class="k-b" onclick="saveLead()">Simpan</button></div>`)}
function saveLead(){const g=id=>document.getElementById(id).value.trim();if(!g('an')||!g('ae')||!g('ai')||!g('ax')){toast('Lengkapi kolom yang bertanda *.');return}if(g('ap')&&!telOk(g('ap'))){toast('Nomor telepon tidak valid. Contoh: 0812 3456 7890.');return}run(async()=>{const r=await api('/leads',{method:'POST',body:{nama:g('an'),email:g('ae'),telepon:g('ap'),instansi:g('ai'),jenis:g('aj'),kategori:g('ak'),sumber:g('as'),target:g('at'),anggaran:g('aa'),keterangan:g('ax')}});mc();toast('Prospek '+r.no+' ditambahkan')},'',true)}
/* ---------- Tugas, Klien, Log, Pengaturan ---------- */
function vTask(){const now=Date.now(),H7=7*DAY,all=taskList(),pic=U.u.role!=='pic',who=x=>x.l.pic||'Belum ditugaskan',names=[...new Set(all.map(who))].sort(),wp=names.includes(U.TP)?U.TP:'',a=wp?all.filter(x=>who(x)===wp):all,f=U.T,sel=a.filter(x=>f==='all'?!x.a.done:f==='late'?!x.a.done&&x.a.rem<now:f==='h7'?!x.a.done&&x.a.rem>=now&&x.a.rem<=now+H7:f==='soon'?!x.a.done&&x.a.rem>now+H7:x.a.done);
 const hBadge=rem=>{const d=Math.ceil((rem-now)/DAY);return rem<now?'Terlambat':d===0?'Hari ini':`H-${d}`};
 return ph('Tugas tindak lanjut',pic?'Pengingat dari catatan aktivitas semua PIC':'Pengingat dari prospek yang ditugaskan kepada Anda')+`<div class="k-tb"><div class="k-seg">${[['all','Aktif'],['late','Terlambat'],['h7','Mendatang (H-7)'],['done','Selesai']].map(x=>`<button class="${f===x[0]?'on':''}" onclick="U.T='${x[0]}';rc()">${x[1]}</button>`).join('')}</div>${pic?`<select class="k-in" aria-label="PIC" onchange="U.TP=this.value;rc()"><option value="">Semua PIC</option>${names.map(n=>`<option ${wp===n?'selected':''}>${esc(n)}</option>`).join('')}</select>`:''}</div><div class="k-tw"><table class="k-tbl"><tr><th>Tugas</th><th>Prospek</th>${pic?'<th>PIC</th>':''}<th>Jatuh tempo</th><th></th></tr>${sel.map(x=>`<tr><td><b>${esc(x.a.cat)}</b><br><small style="color:var(--mu)">${x.a.jenis}</small></td><td><a href="#crm" onclick="openLead('${x.l.no}');return false">${esc(x.l.instansi)}</a></td>${pic?`<td>${esc(who(x))}</td>`:''}<td><span class="k-chip ${x.a.done?'ok':x.a.rem<now?'bad':x.a.rem<=now+H7?'warn':''}">${fmt(x.a.rem)}${x.a.done?'':' · '+hBadge(x.a.rem)}</span></td><td>${!x.a.done&&can(x.l)?`<button class="k-b s sm" onclick="remDone('${x.l.no}',${x.a.id})">Tandai selesai</button>`:''}</td></tr>`).join('')||'<tr><td colspan="5" class="k-empty">Tidak ada tugas pada filter ini.</td></tr>'}</table></div>`}
function remDone(no,aid){run(()=>api('/leads/'+no+'/activities/'+aid+'/done',{method:'POST'}),'Tugas selesai')}
function vCli(){if(U.cli)return vCliOne();const m={};vis().forEach(l=>(m[l.instansi]=m[l.instansi]||[]).push(l));return ph('Klien',Object.keys(m).length+' instansi')+`<div class="k-tw"><table class="k-tbl"><tr><th>Instansi</th><th>Jenis</th><th>Inquiry</th><th>Terakhir</th><th>Tiket dan tahapan</th></tr>${Object.entries(m).map(([k,a])=>`<tr><td><button class="k-lnk" onclick="openCli(${a[0].clientId})">${esc(k)}</button></td><td>${esc(a[0].jenis)}</td><td>${a.length}</td><td>${ago(Math.max(...a.map(l=>l.created)))} lalu</td><td>${a.map(l=>`<a href="#crm" onclick="openLead('${l.no}');return false">${l.no}</a> <span class="k-chip">${ST[l.stage]}</span>`).join('<br>')}</td></tr>`).join('')}</table></div>`}
function vLog(){const q=U.lq.toLowerCase(),a=DB.logs.filter(x=>!q||(x.a+x.d+x.u+x.no).toLowerCase().includes(q)).slice(0,100);return ph('Log audit','Rekam jejak perubahan data (100 terbaru)')+`<div class="k-tb"><input id="lq" class="k-in" style="width:260px" placeholder="Cari aksi, pengguna, atau tiket" value="${esc(U.lq)}" oninput="U.lq=this.value;rc(true)"></div><div class="k-tw"><table class="k-tbl"><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Rincian</th><th>Tiket</th></tr>${a.map(x=>`<tr><td>${fmt(x.t)}</td><td>${esc(x.u)}</td><td><b>${esc(x.a)}</b></td><td>${esc(x.d)}</td><td>${esc(x.no)}</td></tr>`).join('')||'<tr><td colspan="5" class="k-empty">Belum ada catatan.</td></tr>'}</table></div>`}
function vSet(){const lbl=k=>k||'Belum ditentukan',row=(t,k,v)=>`<label style="display:flex;justify-content:space-between;align-items:center;margin:.4rem 0;gap:.6rem">${esc(t)}<input class="k-in" style="width:96px" type="number" min="0" data-k="${k}" value="${v}"></label>`,grp=(t,o)=>`<div class="k-card"><h3>${t}</h3>${Object.entries(CFG[o]).map(([k,v])=>row(lbl(k),o+'.'+k,v)).join('')}</div>`,num=[['ketStrongMin','Keterangan sangat lengkap (min. karakter)'],['ketStrongPts','Skor keterangan sangat lengkap'],['ketMin','Keterangan lengkap (min. karakter)'],['ketPts','Skor keterangan lengkap'],['ketShortMin','Keterangan singkat (min. karakter)'],['ketShortPts','Skor keterangan singkat'],['katHigh','Skor kategori software, IoT, staffing, hardware'],['katLow','Skor kategori kartu, chip, prabayar'],['katOther','Skor kategori lainnya'],['hi','Prioritas Tinggi (skor mulai)'],['mid','Prioritas Sedang (skor mulai)']],vol=[['volHighMin','Volume besar (mulai dari, unit)'],['volHighPts','Skor volume besar'],['volMidMin','Volume sedang (mulai dari, unit)'],['volMidPts','Skor volume sedang'],['volLowPts','Skor volume kecil']];
 return ph('Pengaturan','Scoring, SLA, dan pengguna. Dikelola oleh Manajer.',`<button class="k-b s" onclick="setSave(true)">Simpan dan hitung ulang prospek terbuka</button><button class="k-b" onclick="setSave(false)">Simpan</button>`)+`<div class="k-g3">${grp('Jenis instansi','jenis')}${grp('Urgensi (target mulai)','tgt')}${grp('Kejelasan anggaran','ang')}<div class="k-card"><h3>Volume kebutuhan</h3>${vol.map(n=>row(n[1],n[0],CFG[n[0]]??0)).join('')}</div>${grp('Batas respons pertama (jam kerja)','sla')}</div><div class="k-g2 e"><div class="k-card"><h3>Komponen lain</h3>${num.map(n=>row(n[1],n[0],CFG[n[0]])).join('')}</div><div class="k-card"><h3>Pengguna</h3><div class="k-tw"><table class="k-tbl">${DB.users.map(u=>`<tr><td><b>${esc(u.nama)}</b><br><small style="color:var(--mu)">${esc(u.email)}</small></td><td>${u.peran}</td><td>${u.aktif?'<span class="k-chip ok">Aktif</span>':'<span class="k-chip">Nonaktif</span>'}</td><td><button class="k-b s sm" onclick="toggleUser(${u.id})">${u.aktif?'Nonaktifkan':'Aktifkan'}</button></td></tr>`).join('')}</table></div><h3>Tambah pengguna</h3><input id="un" class="k-in w" placeholder="Nama"><input id="ue" class="k-in w" style="margin-top:.4rem" type="email" placeholder="Email"><select id="ur" class="k-in w" style="margin-top:.4rem"><option value="pic">PIC penjualan</option><option value="manajer">Manajer</option><option value="admin">Administrator (Owner)</option></select><input id="up" class="k-in w" style="margin-top:.4rem" type="password" placeholder="Password (min. 10 karakter)" autocomplete="new-password"><div class="k-mf"><button class="k-b" onclick="addUser()">Tambah</button></div></div></div>`}
function addUser(){const g=id=>document.getElementById(id).value;run(()=>api('/users',{method:'POST',body:{nama:g('un'),email:g('ue'),peran:g('ur'),password:g('up')}}),'Pengguna ditambahkan')}
function toggleUser(id){run(()=>api('/users/'+id+'/toggle',{method:'POST'}),'Status pengguna diubah')}
function setSave(re){if(U.u.role!=='manajer')return;const c=JSON.parse(JSON.stringify(CFG));document.querySelectorAll('[data-k]').forEach(i=>{const p=i.dataset.k.split('.');let o=c;while(p.length>1)o=o[p.shift()];o[p[0]]=+i.value});if(c.volMidMin>=c.volHighMin){toast('Batas volume sedang harus lebih kecil dari volume besar.');return}run(()=>api('/config',{method:'PUT',body:{cfg:c,recalc:!!re}}),'Pengaturan disimpan')}
/* ---------- Detail prospek ---------- */
function openLead(no){U.open=no;U.tab='ring';if(NEW.delete(no))counts();drawer()}
function closeLead(){U.open=null;$d.classList.remove('on')}
function drawer(){const l=DB.leads.find(x=>x.no===U.open);if(!l){closeLead();return}const ed=can(l)&&!closed(l),top=(...a)=>Math.max(0,...a.map(Number).filter(Number.isFinite)),max={'Jenis instansi':top(...Object.values(CFG.jenis||{})),'Urgensi kebutuhan':top(...Object.values(CFG.tgt||{})),'Kejelasan anggaran':top(...Object.values(CFG.ang||{})),'Kelengkapan kebutuhan':top(CFG.ketStrongPts,CFG.ketPts,CFG.ketShortPts),'Kesesuaian layanan':top(CFG.katHigh,CFG.katLow,CFG.katOther),'Volume kebutuhan':top(CFG.volHighPts,CFG.volMidPts,CFG.volLowPts)};
 const hid='<span style="color:var(--mu)">Hanya terlihat oleh PIC yang menangani</span>',lock=t=>`<p class="k-note">${t} prospek ini hanya terlihat oleh PIC yang menanganinya, Manajer, dan Owner.</p>`,tabs={psn:l.terbatas?lock('Pesan'):U.tab==='psn'?msgTab(l):'',leg:legalTab(l),ring:`<dl class="k-dl"><dt>Kontak</dt><dd>${l.terbatas?hid:`${esc(l.nama)} · ${esc(l.email)}`}</dd><dt>Telepon</dt><dd>${l.terbatas?hid:telHtml(l.telepon)}</dd><dt>Jenis instansi</dt><dd>${esc(l.jenis)}</dd><dt>Kategori</dt><dd>${esc(l.kat)}</dd><dt>Target mulai</dt><dd>${esc(l.tgt)}</dd><dt>Anggaran</dt><dd>${esc(l.ang)||'Belum ditentukan'}</dd><dt>Sumber</dt><dd>${esc(l.src)}</dd><dt>Keterangan</dt><dd style="white-space:pre-wrap">${esc(l.ket)}</dd><dt>Dokumen</dt><dd>${l.terbatas?hid:l.file?`<a href="/api/leads/${l.no}/file">${esc(l.file)}</a>`:'-'}</dd><dt>Jadwal konsultasi</dt><dd>${esc(l.jadwal)||'-'}</dd><dt>Dokumen legal</dt><dd>${legalSum(l)}</dd>${ed?'':`<dt>Nilai estimasi</dt><dd>${l.nilaiEstimasi!=null?rp(l.nilaiEstimasi):'-'}</dd>${!closed(l)&&l.perkiraanClosing?`<dt>Target closing</dt><dd>${closeDate(l)}</dd>`:''}`}${l.hasil?`<dt>Hasil</dt><dd><b>${l.hasil==='menang'?'Menang':'Kalah'}</b>${l.alasanKalah?`<br><small style=\"color:var(--mu)\">Alasan: ${esc(l.alasanKalah)}</small>`:''}</dd>`:''}</dl>
  ${ed?`<h4 style="margin:1.3rem 0 .2rem">Nilai dan closing ${lateClose(l)?'<span class="k-chip warn">Lewat target closing</span>':''}</h4><div class="k-f2"><div><label class="k-lab" for="nv">Nilai estimasi (Rp)</label>${rpField('nv',l.nilaiEstimasi)}</div><div><label class="k-lab" for="nd">Perkiraan tanggal closing</label><input id="nd" class="k-in w" type="date" value="${esc(l.perkiraanClosing)}"></div></div><div class="k-mf" style="margin-top:.7rem"><button class="k-b s sm" onclick="saveValue('${l.no}')">Simpan nilai</button></div>`:''}
  <h4 style="margin:1.3rem 0 .4rem">Skor prioritas ${pChip(l)}</h4>${Object.entries(l.parts).map(([k,v])=>`<div class="k-sc"><span>${k}</span><div><i style="width:${Math.min(100,v/(max[k]||v||1)*100)}%"></i></div><b>${v}</b></div>`).join('')}<p style="margin-top:.7rem">Batas respons pertama: <b>${fmt(l.due)}</b> ${slaChip(l)}${l.first?`<br><small style="color:var(--mu)">Respons pertama ${fmt(l.first)} (${((l.first-l.created)/HR).toFixed(1)} jam setelah masuk)</small>`:l.stage>0?'<br><small style="color:var(--mu)">Klien belum tercatat dihubungi.</small>':''}</p>
  <h4 style="margin:1.3rem 0 .4rem">Penanganan</h4><label class="k-lab">PIC</label><select class="k-in w" ${U.u.role==='manajer'&&!closed(l)?'':'disabled'} onchange="setPic('${l.no}',this.value)"><option value="">Belum ditugaskan</option>${DB.users.filter(u=>u.peran==='pic'&&u.aktif).map(u=>`<option value="${u.id}" ${l.picId===u.id?'selected':''}>${esc(u.nama)}</option>`).join('')}</select>${ed?'':`<p style="color:var(--mu);font-size:.76rem;margin-top:.5rem">${l.terbatas?(l.pic?'Prospek ini ditangani '+esc(l.pic)+'. ':'Prospek ini belum ditugaskan. ')+'Anda hanya bisa melihatnya.':'Anda dalam mode pantau, atau prospek sudah selesai.'}</p>`}`,
  akt:l.terbatas?lock('Catatan aktivitas'):`${ed?`<div class="k-card" style="margin-bottom:1rem"><select id="aj2" class="k-in w" aria-label="Jenis aktivitas"><option>Email</option><option>Telepon / WhatsApp</option><option>Rapat</option><option value="Catatan">Catatan internal</option></select><p class="k-hint">Email, telepon, dan rapat dihitung sebagai respons ke klien. Catatan internal tidak.</p><label class="k-lab" for="ac">Catatan</label><textarea id="ac" class="k-in w" rows="2" placeholder="Ringkasan interaksi"></textarea><label class="k-lab">Pengingat tindak lanjut (opsional)</label><input id="ar" type="datetime-local" class="k-in w"><div class="k-mf"><button class="k-b" onclick="addNote('${l.no}')">Simpan aktivitas</button></div></div>`:''}<div class="k-tl">${l.acts.slice().reverse().map(a=>`<div><b>${a.jenis}</b> ${esc(a.cat)}<br><small>${fmt(a.t)}${a.by?' · '+esc(a.by):''}${a.rem?' · Pengingat '+fmt(a.rem)+(a.done?' (selesai)':''):''}</small></div>`).join('')||'<div class="k-empty">Belum ada aktivitas.</div>'}</div>`,
  riw:`<div class="k-tl">${l.hist.slice().reverse().map(h=>`<div><b>${h.dari} → ${h.ke}</b><br><small>${fmt(h.t)} · ${esc(h.by)}</small></div>`).join('')}</div>${U.u.role==='pic'?'':`<h4 style="margin:1.2rem 0 .6rem">Log audit prospek</h4><div class="k-tl">${DB.logs.filter(x=>x.no===l.no).slice(0,15).map(x=>`<div><b>${esc(x.a)}</b> ${esc(x.d)}<br><small>${fmt(x.t)} · ${esc(x.u)}</small></div>`).join('')||'<small style="color:var(--mu)">Belum ada catatan.</small>'}</div>`}`};
 $d.innerHTML=`<div><div class="k-dh"><div style="display:flex;justify-content:space-between;gap:1rem"><div><h3>${esc(l.instansi)}</h3><small>${l.no} · diterima ${fd(l.created)} · ${esc(l.kat)}</small></div><button class="k-b s sm" onclick="closeLead()">Tutup</button></div><div style="margin:.7rem 0;display:flex;align-items:center;gap:.5rem;flex-wrap:wrap">${pChip(l)}${slaChip(l)}${ed?`<button class="k-b s sm" onclick="mailModal('${l.no}')">${ic('mail')}Kirim email</button>`:''}</div><div class="k-trk">${ST.map((s,i)=>`<button class="${l.stage===i?'cur':l.stage>i?'done':''}" ${ed&&i!==l.stage?`onclick="setStage('${l.no}',${i})"`:'disabled'}>${s}</button>`).join('')}</div></div><div class="k-tabs">${[['ring','Ringkasan'],['akt',l.terbatas?'Aktivitas':'Aktivitas ('+l.acts.length+')'],['psn','Pesan'],['leg','Dokumen legal'],['riw','Riwayat']].map(t=>`<button class="${U.tab===t[0]?'on':''}" onclick="U.tab='${t[0]}';drawer()">${t[1]}</button>`).join('')}</div><div class="k-db">${tabs[U.tab]}</div></div>`;$d.classList.add('on');const tb=$d.querySelector('.k-tabs'),o=tb.querySelector('.on').getBoundingClientRect(),r=tb.getBoundingClientRect();if(o.right>r.right||o.left<r.left)tb.scrollLeft+=o.right-r.right+24}
$d.addEventListener('click',e=>{if(e.target===$d)closeLead()});
function mailModal(no){const l=DB.leads.find(x=>x.no===no);modal(`<h3>Kirim email ke ${esc(l.email)}</h3><label class="k-lab">Subjek</label><input id="ms" class="k-in w" value="${esc('Tindak lanjut '+l.no)}"><label class="k-lab">Isi</label><textarea id="mb" class="k-in w" rows="8">${esc('Yth. '+l.nama+',\n\nTerima kasih telah menghubungi PT Indo Buana Berkah terkait kebutuhan '+l.kat+' (tiket '+l.no+'). Kami ingin berdiskusi lebih lanjut mengenai kebutuhan Anda.\n\nSalam,\nPT Indo Buana Berkah')}</textarea><div class="k-mf"><button class="k-b s" onclick="mc()">Batal</button><button class="k-b" onclick="sendMailLead('${l.no}')">Kirim email</button></div>`)}
function sendMailLead(no){run(async()=>{const r=await api('/leads/'+no+'/email',{method:'POST',body:{subjek:document.getElementById('ms').value,isi:document.getElementById('mb').value}});mc();toast(r.status==='terkirim'?'Email terkirim':r.status.startsWith('gagal')?'Email gagal terkirim. Coba lagi atau hubungi klien lewat telepon.':'Email hanya tersimpan karena server email belum diatur. SLA belum terhitung.',r.status==='terkirim'?3200:7000)})}
function addNote(no){const c=document.getElementById('ac').value.trim();if(!c){toast('Catatan wajib diisi.');return}const rv=document.getElementById('ar').value;run(()=>api('/leads/'+no+'/activities',{method:'POST',body:{jenis:document.getElementById('aj2').value,catatan:c,pengingat:rv?+new Date(rv):null}}),'Aktivitas disimpan')}
window.addEventListener('hashchange',route);route();
