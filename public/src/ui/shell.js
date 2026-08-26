import { store } from '../core/state.js';
import { navigate } from '../core/router.js';
import { authService } from '../services/auth-service.js';
import { openModal } from './modal.js';
import { escapeHtml, formatDateTime } from '../core/format.js';

const customerNav=[
  {path:'#/home',label:'Home'}, {path:'#/menu',label:'Menu'}, {path:'#/orders',label:'Orders'}, {path:'#/profile',label:'Profile'},
];
const adminNav=[
  {group:'Overview',items:[{path:'#/admin/dashboard',label:'Dashboard'}]},
  {group:'Operations',items:[{path:'#/admin/inventory',label:'Inventory'},{path:'#/admin/orders',label:'Orders'}]},
  {group:'Insights',items:[{path:'#/admin/sales',label:'Sales'},{path:'#/admin/customers',label:'Customers'}]},
  {group:'Store',items:[{path:'#/admin/settings',label:'Settings'}]},
];
const isActive=(path,active)=>path===active;
function navLink(item,active,badge='') { return `<a class="nav-item ${isActive(item.path,active)?'active':''}" href="${item.path}"><span>${escapeHtml(item.label)}</span>${badge?`<span class="nav-badge">${badge}</span>`:''}</a>`; }
const themeLabel = theme => theme==='dark' ? 'Light mode' : 'Dark mode';

export function publicShell(content,{active='#/home'}={}){
  const state=store.get(); const signed=!!state.session;
  return `<div class="public-shell"><header class="public-header"><div class="public-header-inner"><a class="brand-logo-link" href="#/home" aria-label="Gwangju Café home"><img class="brand-logo" src="./assets/images/logo.png" alt="Gwangju Café"></a><nav class="public-links" aria-label="Main navigation"><a class="public-link ${active==='#/home'?'active':''}" href="#/home">Home</a><a class="public-link ${active==='#/menu'?'active':''}" href="#/menu">Menu</a>${signed?`<a class="public-link" href="${state.profile?.role==='admin'?'#/admin/dashboard':'#/orders'}">${state.profile?.role==='admin'?'Dashboard':'My Orders'}</a>`:`<a class="public-link keep-mobile" href="#/login">Sign in</a>`}<button class="btn btn-ghost btn-sm keep-mobile" data-theme-toggle>${themeLabel(state.theme)}</button>${signed?`<a class="btn btn-primary keep-mobile" href="${state.profile?.role==='admin'?'#/admin/dashboard':'#/profile'}">Account</a>`:`<a class="btn btn-primary" href="#/register">Create account</a>`}</nav></div></header><main class="public-main" id="app-content">${content}</main></div>`;
}
function customerSidebar(active){ const cartCount=store.get().cart.reduce((s,i)=>s+Number(i.quantity||0),0); return `<div class="nav-group"><div class="nav-group-label">Explore</div>${navLink(customerNav[0],active)}${navLink(customerNav[1],active)}${navLink({path:'#/cart',label:'Cart'},active,cartCount||'')}</div><div class="nav-group"><div class="nav-group-label">Account</div>${navLink(customerNav[2],active)}${navLink(customerNav[3],active)}</div>`; }
function adminSidebar(active){ return adminNav.map(group=>`<div class="nav-group"><div class="nav-group-label">${group.group}</div>${group.items.map(i=>navLink(i,active)).join('')}</div>`).join(''); }
function mobileNav(active,role){
  const cartCount=store.get().cart.reduce((s,i)=>s+Number(i.quantity||0),0);
  const items=role==='admin'
    ? [{path:'#/admin/dashboard',label:'Home'},{path:'#/admin/inventory',label:'Inventory'},{path:'#/admin/orders',label:'Orders'},{path:'#/admin/sales',label:'Sales'},{path:'#/admin/customers',label:'Customers'}]
    : [{path:'#/home',label:'Home'},{path:'#/menu',label:'Menu'},{path:'#/cart',label:'Cart',badge:cartCount||''},{path:'#/orders',label:'Orders'},{path:'#/profile',label:'Profile'}];
  return items.map(i=>navLink(i,active,i.badge)).join('');
}
export function appShell(content,{active,title='Gwangju Café'}={}){
  const state=store.get(); const role=state.profile?.role||'customer'; const notifications=state.notifications?.filter(n=>!n.read).length||0;
  return `<div class="app-shell"><aside class="sidebar"><div class="sidebar-brand"><a class="brand-logo-link" href="${role==='admin'?'#/admin/dashboard':'#/home'}"><img class="brand-logo" src="./assets/images/logo.png" alt="Gwangju Café"></a></div><nav class="sidebar-nav">${role==='admin'?adminSidebar(active):customerSidebar(active)}</nav><div class="sidebar-footer"><button class="nav-item" data-logout><span>Sign out</span></button></div></aside>
  <header class="topbar"><div><div class="topbar-title">${escapeHtml(title)}</div></div><div class="topbar-actions">${role!=='admin'?`<a class="btn btn-ghost btn-sm" href="#/cart">Cart</a>`:''}<button class="btn btn-ghost btn-sm" data-notifications>Notifications${notifications?` <span class="nav-badge">${notifications}</span>`:''}</button><button class="btn btn-ghost btn-sm" data-theme-toggle>${themeLabel(state.theme)}</button><a class="btn btn-ghost btn-sm" href="${role==='admin'?'#/admin/settings':'#/profile'}">${role==='admin'?'Settings':'Profile'}</a></div></header>
  <header class="mobile-topbar"><a class="brand-logo-link" href="${role==='admin'?'#/admin/dashboard':'#/home'}"><img class="brand-logo brand-logo-mobile" src="./assets/images/logo.png" alt="Gwangju Café"></a><div class="row mobile-actions">${role==='admin'?`<a class="btn btn-ghost btn-sm" href="#/admin/settings">Settings</a>`:''}<button class="btn btn-ghost btn-sm" data-notifications>Alerts${notifications?` (${notifications})`:''}</button><button class="btn btn-ghost btn-sm" data-theme-toggle>${state.theme==='dark'?'Light':'Dark'}</button></div></header>
  <main class="main"><div class="page" id="app-content">${content}</div></main><nav class="mobile-nav" aria-label="Mobile navigation">${mobileNav(active,role)}</nav></div>`;
}
export function authShell(content){ return `<div class="auth-shell"><section class="auth-brand auth-brand-photo"><div class="auth-brand-overlay"></div><div class="auth-brand-content"><a class="auth-logo-wrap" href="#/home"><img class="auth-business-logo" src="./assets/images/logo.png" alt="Gwangju Café"></a><div class="auth-brand-copy"><span class="auth-brand-kicker">GWANGJU CAFÉ</span><h1>Good food. Good coffee. Your kind of break.</h1><p>San Luis, Batangas</p></div><div class="auth-brand-menu"><span>Coffee</span><span>Pastries</span><span>Takoyaki</span><span>Ramen</span></div></div></section><main class="auth-panel" id="app-content">${content}</main></div>`; }
export function bindShellActions(){
  document.querySelectorAll('[data-theme-toggle]').forEach(btn=>btn.addEventListener('click',()=>{ const next=store.get().theme==='dark'?'light':'dark'; localStorage.setItem('gwangju_theme',next); store.set({theme:next}); document.documentElement.dataset.theme=next; document.querySelectorAll('[data-theme-toggle]').forEach(x=>x.textContent=x.closest('.mobile-topbar')?(next==='dark'?'Light':'Dark'):themeLabel(next)); }));
  document.querySelectorAll('[data-logout]').forEach(btn=>btn.addEventListener('click',async()=>{ await authService.logout(); navigate('/home'); }));
  document.querySelectorAll('[data-notifications]').forEach(btn=>btn.addEventListener('click',()=>{
    const notes=store.get().notifications||[];
    openModal({title:'Notifications',body:notes.length?`<div class="list">${notes.map(n=>`<div class="list-row"><div><strong>${escapeHtml(n.title)}</strong><p style="margin:3px 0 0;font-size:.86rem">${escapeHtml(n.message)}</p><small>${formatDateTime(n.createdAt)}</small></div></div>`).join('')}</div>`:`<div class="empty-state" style="min-height:180px"><div class="empty-state-inner"><h3>No notifications</h3><p>Order and account updates will appear here.</p></div></div>`});
  }));
}
