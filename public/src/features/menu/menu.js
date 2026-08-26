import { publicShell, appShell, bindShellActions } from '../../ui/shell.js';
import { pageHeader, productCard, field } from '../../ui/components.js';
import { catalogService } from '../../services/catalog-service.js';
import { cartService } from '../../services/cart-service.js';
import { store } from '../../core/state.js';
import { openModal } from '../../ui/modal.js';
import { formatMoney, escapeHtml } from '../../core/format.js';
import { toast } from '../../ui/toast.js';
import { navigate } from '../../core/router.js';

let products=[]; let category='All'; let search='';
const categories=['All','Coffee','Non-Coffee','Secret Menu','Pastries','Takoyaki','Ramen'];

function filtered(){return products.filter(p=>(category==='All'||p.category===category)&&(!search||`${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase())));}
function menuMarkup(){ const items=filtered(); return `${pageHeader('Menu','',`<a class="btn btn-secondary" href="#/cart">Cart <span data-cart-count>${cartService.count()}</span></a>`)}<div class="card section-card" style="margin-bottom:18px"><div class="toolbar"><div class="search-field"><input id="menu-search" aria-label="Search menu" placeholder="Search drinks or food" value="${escapeHtml(search)}"></div></div><div class="category-tabs" role="tablist" style="margin-top:14px">${categories.map(c=>`<button class="tab-chip" role="tab" aria-selected="${c===category}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}</div></div><div id="product-grid" class="grid grid-3">${items.length?items.map(productCard).join(''):`<div class="card empty-state" style="grid-column:1/-1"><div class="empty-state-inner"><h2>No menu items found</h2></div></div>`}</div>`; }
function renderContent(){ const root=document.getElementById('app'); const signed=!!store.get().session; root.innerHTML=signed?appShell(menuMarkup(),{active:'#/menu',title:'Menu'}):publicShell(menuMarkup(),{active:'#/menu'}); bindShellActions(); bindMenu(); }
function bindMenu(){
  document.getElementById('menu-search')?.addEventListener('input',e=>{search=e.target.value; document.getElementById('product-grid').innerHTML=filtered().map(productCard).join('')||`<div class="card empty-state" style="grid-column:1/-1"><div class="empty-state-inner"><h2>No menu items found</h2></div></div>`; bindProductButtons();});
  document.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{category=btn.dataset.category;renderContent();})); bindProductButtons();
}
function bindProductButtons(){ document.querySelectorAll('[data-add-product]').forEach(btn=>btn.addEventListener('click',()=>openProduct(btn.dataset.addProduct))); }
function openProduct(id){
  if(!store.get().session){toast('Sign in to add items to your cart.');navigate('/login');return;} if(store.get().profile?.role!=='customer'){toast('Staff accounts cannot place customer orders.');return;}
  const p=products.find(x=>x.id===id); if(!p)return; const variants=p.variants.filter(v=>Number(v.stock)>0); const modal=openModal({title:p.name,body:`<p>${escapeHtml(p.description||'Freshly prepared by Gwangju Café.')}</p><form id="add-product-form"><div class="form-grid">${field({name:'variant',label:'Size / option',options:variants.map(v=>({value:v.id,label:`${v.name} - ${formatMoney(v.price)} - ${v.stock} left`}))})}${field({name:'quantity',label:'Quantity',type:'number',value:'1',min:1,step:1})}</div></form>`,footer:`<button class="btn btn-secondary" data-modal-cancel>Cancel</button><button class="btn btn-primary" data-add-confirm>Add to cart</button>`,onMount:({modal:el,close})=>{el.querySelector('[data-modal-cancel]').onclick=close;el.querySelector('[data-add-confirm]').onclick=async()=>{const form=el.querySelector('#add-product-form');const v=p.variants.find(x=>x.id===form.variant.value);const qty=Math.max(1,Number(form.quantity.value||1));if(qty>v.stock){toast(`Only ${v.stock} available.`,'error');return;}await cartService.add({product:p,variant:v,quantity:qty});toast(`${p.name} added to cart.`,'success');close();document.querySelectorAll('[data-cart-count]').forEach(n=>n.textContent=cartService.count());};}}); return modal;
}
export async function renderMenu(){ document.getElementById('app').innerHTML=store.get().session?appShell(`${pageHeader('Menu','')}<div class="grid grid-3"><div class="skeleton" style="height:320px"></div><div class="skeleton" style="height:320px"></div><div class="skeleton" style="height:320px"></div></div>`,{active:'#/menu',title:'Menu'}):publicShell('<div class="skeleton" style="height:420px"></div>',{active:'#/menu'}); bindShellActions(); products=await catalogService.list(); renderContent(); }
