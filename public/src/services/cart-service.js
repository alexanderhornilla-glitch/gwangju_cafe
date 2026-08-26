import { repository } from '../data/repository.js';
import { store } from '../core/state.js';
import { events } from '../core/events.js';

async function persist(items){ store.set({cart:items}); await repository.saveCart(items); events.emit('cart:changed',{items}); return items; }
export const cartService = {
  async refresh(){ const items=await repository.getCart(); store.set({cart:items}); return items; },
  async add({product,variant,quantity=1}){
    const items=[...store.get().cart]; const key=`${product.id}:${variant.id}`; const found=items.find(i=>i.key===key); const qty=Math.max(1,Math.trunc(Number(quantity||1)));
    if(found){found.maxStock=Number(variant.stock||0);found.quantity=Math.min(found.maxStock,found.quantity+qty);} else items.push({key,productId:product.id,name:product.name,category:product.category,variantId:variant.id,variantName:variant.name,price:Number(variant.price),maxStock:Number(variant.stock||0),quantity:Math.min(qty,Number(variant.stock||0))});
    return persist(items);
  },
  async setQuantity(key,quantity){ const items=store.get().cart.map(i=>{if(i.key!==key)return i;const requested=Math.max(1,Math.trunc(Number(quantity||1)));const max=Number(i.maxStock||0);return{...i,quantity:max>0?Math.min(max,requested):requested};}); return persist(items); },
  async remove(key){ return persist(store.get().cart.filter(i=>i.key!==key)); },
  async clear(){ return persist([]); },
  count(){ return store.get().cart.reduce((s,i)=>s+Number(i.quantity||0),0); },
};
