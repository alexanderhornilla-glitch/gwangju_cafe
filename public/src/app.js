import { registerRoute, setFallback, startRouter, navigate, currentPath } from './core/router.js';
import { store } from './core/state.js';
import { events } from './core/events.js';
import { authService } from './services/auth-service.js';
import { toast } from './ui/toast.js';
import { friendlyError } from './core/errors.js';
import { escapeHtml } from './core/format.js';
import { renderHome } from './features/public/home.js';
import { renderLogin } from './features/auth/login.js';
import { renderRegister } from './features/auth/register.js';
import { renderMenu } from './features/menu/menu.js';
import { renderCart } from './features/cart/cart.js';
import { renderCheckout } from './features/cart/checkout.js';
import { renderOrders } from './features/orders/orders.js';
import { renderProfile } from './features/profile/profile.js';
import { renderAdminDashboard } from './features/admin/dashboard.js';
import { renderInventory } from './features/admin/inventory.js';
import { renderAdminOrders } from './features/admin/orders.js';
import { renderSales } from './features/admin/sales.js';
import { renderCustomers } from './features/admin/customers.js';
import { renderSettings } from './features/admin/settings.js';

const app = document.getElementById('app');


document.documentElement.dataset.theme = store.get().theme;

function guarded(handler,{role=null}={}){
  return async ctx=>{
    const {session,profile}=store.get();
    if(!session){ navigate('/login',{replace:true}); return; }
    if(role && profile?.role!==role){ navigate(profile?.role==='admin'?'/admin/dashboard':'/home',{replace:true}); toast('You do not have access to that page.','error'); return; }
    try{ await handler(ctx); }catch(err){ console.error(err); app.innerHTML=`<main class="public-main"><div class="card empty-state"><div class="empty-state-inner"><h1>Could not load this page</h1><p>${escapeHtml(friendlyError(err))}</p><a class="btn btn-primary" href="#/home">Go home</a></div></div></main>`; }
  };
}
function guestOnly(handler){ return ctx=>{ const {profile}=store.get(); if(profile){navigate(profile.role==='admin'?'/admin/dashboard':'/home',{replace:true});return;} return handler(ctx); }; }

registerRoute('#/home',renderHome);
registerRoute('#/menu',renderMenu);
registerRoute('#/login',guestOnly(renderLogin));
registerRoute('#/register',guestOnly(renderRegister));
registerRoute('#/cart',guarded(renderCart,{role:'customer'}));
registerRoute('#/checkout',guarded(renderCheckout,{role:'customer'}));
registerRoute('#/orders',guarded(renderOrders,{role:'customer'}));
registerRoute('#/profile',guarded(renderProfile,{role:'customer'}));
registerRoute('#/admin/dashboard',guarded(renderAdminDashboard,{role:'admin'}));
registerRoute('#/admin/inventory',guarded(renderInventory,{role:'admin'}));
registerRoute('#/admin/orders',guarded(renderAdminOrders,{role:'admin'}));
registerRoute('#/admin/sales',guarded(renderSales,{role:'admin'}));
registerRoute('#/admin/customers',guarded(renderCustomers,{role:'admin'}));
registerRoute('#/admin/settings',guarded(renderSettings,{role:'admin'}));
setFallback(()=>navigate('/home',{replace:true}));

app.innerHTML='<main class="public-main"><div class="card empty-state"><div class="empty-state-inner"><div class="skeleton" style="width:70px;height:70px;margin:0 auto 18px"></div><h2>Gwangju Café</h2></div></div></main>';

try{
  await authService.init();
  await startRouter();
  window.__GWANGJU_APP_READY = true;
  events.on('auth:changed',()=>{
    const path=currentPath();
    if(path==='#/login'||path==='#/register'){
      const p=store.get().profile;
      if(p) navigate(p.role==='admin'?'/admin/dashboard':'/home',{replace:true});
    }
  });
}catch(err){
  window.__GWANGJU_APP_READY = true;
  console.error('Open failed',err);
  app.innerHTML=`<main class="public-main"><div class="card empty-state"><div class="empty-state-inner"><h1>We couldn’t open the café</h1><p>${escapeHtml(friendlyError(err,'Something went wrong while opening the site.'))}</p></div></div></main>`;
}
