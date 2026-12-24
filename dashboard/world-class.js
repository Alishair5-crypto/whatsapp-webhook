
(()=>{'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
const money=v=>new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0}).format(Number(v)||0);
const navItems=[['dashboard','Dashboard'],['chat','Inbox'],['orders','Orders'],['leads','Customers'],['settings','More']];
const icons={dashboard:'<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',chat:'<path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 9.5 9.5 0 0 1-4-.8L4 20l1.2-3.5A7.2 7.2 0 0 1 4.5 12 7.5 7.5 0 0 1 12 4.5a7.5 7.5 0 0 1 8 7z"/>',orders:'<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',leads:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.2 2.7-5 6-5s6 1.8 6 5"/>',settings:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="4"/>'};
let snapshot=null,refreshTimer=null;
function activeSection(){return document.querySelector('.page.active')?.id?.replace('sec-','')||'dashboard'}
function setSection(section){
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='sec-'+section));
 document.querySelectorAll('nav a[data-section]').forEach(a=>a.classList.toggle('active',a.dataset.section===section));
 const titles={dashboard:'Overview',chat:'WhatsApp Inbox',orders:'Orders',leads:'Customers',products:'Product Catalog',analytics:'Sales Analytics',pitch:'Sales Playbook',settings:'Settings'};
 if($('pageTitle'))$('pageTitle').textContent=titles[section]||'Dashboard';
 document.querySelector('.sidebar')?.classList.remove('open');
 document.querySelectorAll('.mobile-bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.section===section||(section==='products'||section==='analytics'||section==='pitch'||section==='settings')&&b.dataset.section==='settings'));
 if(section==='products')window.zaraLoadProducts?.();
 if(section==='chat')window.zaraRefreshSummary?.();
}
function installNav(){
 const menu=$('menuToggle');menu?.addEventListener('click',()=>document.querySelector('.sidebar')?.classList.toggle('open'));
 document.querySelectorAll('nav a[data-section]').forEach(a=>a.addEventListener('click',()=>setTimeout(()=>setSection(a.dataset.section),0)));
 document.querySelectorAll('[data-section-jump]').forEach(a=>a.addEventListener('click',()=>setSection(a.dataset.sectionJump)));
 const nav=document.createElement('nav');nav.className='mobile-bottom-nav';nav.setAttribute('aria-label','Primary navigation');
 nav.innerHTML=navItems.map(([section,label])=>'<button type="button" data-section="'+section+'" aria-label="'+label+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+icons[section]+'</svg><span>'+label+'</span></button>').join('');
 document.body.appendChild(nav);nav.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>setSection(b.dataset.section)));
 setSection(activeSection());
}
function singleTitle(){
 document.querySelector('.hero-row h2')?.remove();
 document.querySelectorAll('.section-title h2').forEach(h=>h.remove());
 document.querySelectorAll('.section-title .eyebrow').forEach(e=>e.remove());
 const hero=document.querySelector('.hero-row');if(hero){const p=hero.querySelector('p');if(p)p.textContent='Your live sales, customers and conversations in one workspace.'}
}
function installAgentStatus(){
 const host=document.querySelector('.top-actions');if(!host||$('agentControl'))return;
 const status=document.createElement('span');status.id='agentControl';status.className='agent-control';status.setAttribute('role','status');status.setAttribute('aria-label','Zara is on');
 status.innerHTML='<span class="agent-switch is-on" aria-hidden="true"></span><span>Zara ON</span>';
 host.insertBefore(status,host.firstChild);
}
function needsYou(){const panel=$('needsYouPanel');if(panel)panel.remove()}
function labelTableCells(){
 document.querySelectorAll('.table-wrap table').forEach(table=>{
  const labels=[...table.querySelectorAll('thead th')].map(th=>th.textContent.trim());
  table.querySelectorAll('tbody tr').forEach(row=>[...row.children].forEach((cell,i)=>{if(cell.tagName==='TD'&&!cell.classList.contains('empty'))cell.dataset.label=labels[i]||'Details'}));
 });
}
function decorateMessages(){
 document.querySelectorAll('.chat-bubble').forEach(b=>{
  const label=b.querySelector('small')?.textContent?.trim();
  if(label==='Human')b.classList.add('human-message');
 });
 const give=$('takeoverBtn');if(give&&/resume zara/i.test(give.textContent))give.textContent='Give back to Zara';
}
function applyBidi(){
 document.querySelectorAll('.chat-bubble,.conversation-copy,.product-info,.funnel span,.needs-you-list p,.system-note').forEach(el=>{
  if(/[\\u0600-\\u06FF]/.test(el.textContent||'')){el.setAttribute('dir','auto');el.style.fontFamily='"Noto Sans Arabic",Inter,system-ui,sans-serif'}
 });
}
function installImages(){
 document.querySelectorAll('.product-media img').forEach(img=>{
  const box=img.closest('.product-media');if(!box||img.dataset.worldReady)return;img.dataset.worldReady='1';
  box.classList.add('image-loading');
  if(img.complete){box.classList.remove('image-loading');if(!img.naturalWidth)box.classList.add('image-failed')}
  img.addEventListener('load',()=>{box.classList.remove('image-loading','image-failed')},{once:true});
  img.addEventListener('error',()=>{box.classList.remove('image-loading');box.classList.add('image-failed');img.remove()},{once:true});
 });
}
function stockBadges(){
 document.querySelectorAll('.product-info').forEach(info=>{
  const spans=[...info.querySelectorAll('span')];
  spans.forEach(s=>{
   if(s.dataset.stockStyled)return;s.dataset.stockStyled='1';
   const t=s.textContent.trim();const match=t.match(/^(\d+(?:\.\d+)?)\s+in stock$/i);
   if(match){const q=Number(match[1]);s.textContent=q===0?'Out of stock':q<=5?'Low stock':'In stock';s.className='stock-badge '+(q===0?'out-stock':q<=5?'low-stock':'in-stock')}
   else if(/stock not verified/i.test(t)){s.textContent='Stock not verified';s.className='stock-badge'}
  });
 });
}
function applyVerifiedMetrics(data=snapshot){
 if(!data)return;
 const today=new Date();today.setHours(0,0,0,0);
 const count=(Array.isArray(data.orders)?data.orders:[]).filter(o=>{const date=new Date(o.date);return !Number.isNaN(date.getTime())&&date>=today}).length;
 if($('statOrders')&&$('statOrders').textContent!==String(count))$('statOrders').textContent=String(count);
 if($('statHotLeads')&&$('statHotLeads').textContent!=='—')$('statHotLeads').textContent='—';
 if($('statAiChats')&&$('statAiChats').textContent!=='—')$('statAiChats').textContent='—';
 if($('statCredits')&&$('statCredits').textContent!=='—')$('statCredits').textContent='—';
}
function chartAndFunnel(data){
 const orders=Array.isArray(data.orders)?data.orders:[],leads=Array.isArray(data.leads)?data.leads:[],chats=Array.isArray(data.conversations)?data.conversations:[];
 const chart=$('orderChart');
 if(chart){
  if(!orders.length){chart.innerHTML='<div class="chart-empty">No saved orders yet. Sales activity will appear when the first order is recorded.</div>'}
  else{
   const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(6-i));return d});
   const vals=days.map(day=>orders.filter(o=>{const d=new Date(o.date);return !Number.isNaN(d.getTime())&&d.toDateString()===day.toDateString()}).reduce((s,o)=>s+Number(o.total||0),0));
   const max=Math.max(...vals,1),w=620,h=205,pad=22;
   const pts=vals.map((v,i)=>[pad+i*((w-pad*2)/6),h-pad-(v/max)*(h-pad*2)]);
   const path=pts.map((p,i)=>(i?'L':'M')+p[0]+','+p[1]).join(' ');
   const area=path+' L'+pts[6][0]+','+(h-pad)+' L'+pts[0][0]+','+(h-pad)+' Z';
   chart.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Sales activity from real saved orders" style="width:100%;height:100%;overflow:visible"><defs><linearGradient id="zaraArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#10B981" stop-opacity=".25"/><stop offset="1" stop-color="#10B981" stop-opacity="0"/></linearGradient></defs><path d="'+area+'" fill="url(#zaraArea)"/><path d="'+path+'" fill="none" stroke="#10B981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+pts.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#0F172A" stroke="#34D399" stroke-width="2"><title>'+days[i].toLocaleDateString('en-PK')+': '+money(vals[i])+'</title></circle>').join('')+'</svg>';
   const note=document.createElement('div');note.className='chart-caption';note.textContent='Last 7 days · based on saved orders';chart.appendChild(note);
  }
 }
 const funnel=document.querySelector('#sec-dashboard .funnel');
 if(funnel){const rows=[['Conversations',chats.length],['Customer leads',leads.length],['Saved orders',orders.length],['Saved order value',money(orders.reduce((s,o)=>s+Number(o.total||0),0))]];funnel.innerHTML=rows.map(([label,value])=>'<div><span>'+label+'</span><b>'+value+'</b></div>').join('')}
}
function showDashboardError(){
 const host=$('sec-dashboard');if(!host)return;
 let card=$('dashboardDataError');
 if(!card){card=document.createElement('article');card.id='dashboardDataError';card.className='panel dashboard-data-error';card.setAttribute('role','alert');card.innerHTML='<div><b>Dashboard data is not connected yet</b><p>Workspace data is temporarily unavailable. Please check the data connection and try again.</p></div><button type="button" class="ghost" id="retryDashboardData">Retry</button>';const hero=host.querySelector('.hero-row');(hero||host.firstElementChild)?.insertAdjacentElement('afterend',card);}
 card.hidden=false;
 const retry=$('retryDashboardData');if(retry&&!retry.dataset.bound){retry.dataset.bound='1';retry.addEventListener('click',()=>{retry.disabled=true;retry.textContent='Retrying…';Promise.resolve(window.zaraRefreshDashboard?.()).finally(()=>{retry.disabled=false;retry.textContent='Retry'})})}
}
window.zaraShowDashboardError=showDashboardError;
async function loadSource(){
 try{
  const r=await fetch('/api/dashboard-live?scope=summary',{headers:{Accept:'application/json'}});
  const d=await r.json();if(!r.ok||!d.ok||!d.available)throw Error(d.error||'Live dashboard data unavailable');
  const errorCard=$('dashboardDataError');if(errorCard)errorCard.hidden=true;
  const needs=$('needsYouPanel');if(needs)needs.remove();
  snapshot=d;chartAndFunnel(d);applyVerifiedMetrics(d);
  const today=new Date();today.setHours(0,0,0,0);
  const todayOrders=(Array.isArray(d.orders)?d.orders:[]).filter(o=>{const date=new Date(o.date);return !Number.isNaN(date.getTime())&&date>=today});
  if($('statOrders'))$('statOrders').textContent=String(todayOrders.length);
  if($('statHotLeads'))$('statHotLeads').textContent='—';
  if($('statAiChats'))$('statAiChats').textContent='—';
  if($('statCredits'))$('statCredits').textContent='—';
 }catch(e){
  showDashboardError();
  const c=$('orderChart');if(c)c.innerHTML='<div class="chart-empty">Sales activity will appear here when the workspace is connected.</div>';
  const f=document.querySelector('#sec-dashboard .funnel');if(f)f.innerHTML='<div class="empty">Sales activity will appear here when the workspace is connected.</div>';
 }
}
window.zaraLoadDashboardLive=loadSource;
window.zaraRefreshDashboard=()=>Promise.allSettled([loadSource(),window.zaraLoadDashboardLegacy?.()]);

function patchCatalog(){
 const observer=new MutationObserver(()=>{installImages();stockBadges();labelTableCells();decorateMessages();applyVerifiedMetrics();applyBidi()});
 observer.observe(document.body,{childList:true,subtree:true});
 installImages();stockBadges();labelTableCells();decorateMessages();
}
function boot(){
 document.documentElement.dataset.theme='Obsidian';
 document.documentElement.style.setProperty('--bg','#0F172A');
 document.documentElement.style.setProperty('--panel','#1E293B');
 document.documentElement.style.setProperty('--panel2','#263449');
 document.documentElement.style.setProperty('--line','rgba(255,255,255,.08)');
 document.documentElement.style.setProperty('--text','#F8FAFC');
 document.documentElement.style.setProperty('--muted','#94A3B8');
 document.documentElement.style.setProperty('--accent','#10B981');
 document.documentElement.style.setProperty('--accent-strong','#34D399');
 $('themeToggle')?.remove();
 document.querySelectorAll('.theme-controls').forEach(x=>x.remove());
 singleTitle();installNav();installAgentStatus();patchCatalog();applyBidi();loadSource();
 document.querySelectorAll('[data-section="products"]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{installImages();stockBadges()},100)));
 $('refreshBtn')?.addEventListener('click',()=>setTimeout(loadSource,500));
 refreshTimer=setInterval(()=>document.visibilityState==='visible'&&loadSource(),30000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,0),{once:true});else setTimeout(boot,0);
})();