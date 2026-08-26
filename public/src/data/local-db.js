import { seedProducts, seedSettings } from './seed.js';

const DB_NAME = 'gwangju_cafe_fresh';
const DB_VERSION = 1;
const SESSION_KEY = 'gwangju_demo_session';

function requestAsPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function txDone(tx) { return new Promise((resolve,reject)=>{ tx.oncomplete=()=>resolve(); tx.onerror=()=>reject(tx.error); tx.onabort=()=>reject(tx.error); }); }
async function hashPassword(value) {
  const bytes = new TextEncoder().encode(String(value));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
function id(prefix='id') { return `${prefix}_${Date.now().toString(36)}_${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}`; }
function clone(v) { return structuredClone(v); }

export class DemoDatabase {
  constructor() { this.db = null; this.session = null; this.authListeners = new Set(); }
  async init() {
    const open = indexedDB.open(DB_NAME, DB_VERSION);
    open.onupgradeneeded = () => {
      const db = open.result;
      for (const store of ['products','users','orders','carts','reviews','inventoryLogs','notifications','settings']) {
        if (!db.objectStoreNames.contains(store)) db.createObjectStore(store, { keyPath:'id' });
      }
    };
    this.db = await requestAsPromise(open);
    await this.#seed();
    const sessionId = sessionStorage.getItem(SESSION_KEY);
    this.session = sessionId ? await this.#get('users',sessionId) : null;
    queueMicrotask(()=>this.#emitAuth());
    return this;
  }
  onAuthChanged(cb) { this.authListeners.add(cb); queueMicrotask(()=>cb(this.session ? clone(this.session) : null)); return ()=>this.authListeners.delete(cb); }
  #emitAuth(){ for(const cb of this.authListeners) cb(this.session ? clone(this.session) : null); }
  async #seed() {
    const settings = await this.#get('settings','store');
    if (!settings) await this.#put('settings',{ id:'store', ...seedSettings });
    const products = await this.#all('products');
    if (!products.length) for (const p of seedProducts()) await this.#put('products',p);
    const users = await this.#all('users');
    if (!users.length) {
      const now = new Date().toISOString();
      await this.#put('users',{ id:'demo_customer', uid:'demo_customer', email:'customer@gwangjucafe.com', name:'Gwangju Customer', phone:'09171234567', role:'customer', address:{recipientName:'Demo Customer',phone:'09171234567',houseNumber:'12',street:'Cafe Street',barangay:'Poblacion',city:'San Luis',province:'Batangas'}, passwordHash:await hashPassword('Customer123'), createdAt:now, active:true });
      await this.#put('users',{ id:'demo_admin', uid:'demo_admin', email:'staff@gwangjucafe.com', name:'Cafe Manager', phone:'09179876543', role:'admin', address:null, passwordHash:await hashPassword('FreshCafe2026'), createdAt:now, active:true });
    }
  }
  async #get(store,key){ const tx=this.db.transaction(store,'readonly'); return requestAsPromise(tx.objectStore(store).get(key)); }
  async #all(store){ const tx=this.db.transaction(store,'readonly'); return requestAsPromise(tx.objectStore(store).getAll()); }
  async #put(store,value){ const tx=this.db.transaction(store,'readwrite'); tx.objectStore(store).put(clone(value)); await txDone(tx); return clone(value); }
  async #delete(store,key){ const tx=this.db.transaction(store,'readwrite'); tx.objectStore(store).delete(key); await txDone(tx); }

  async login(email,password){
    const users=await this.#all('users'); const user=users.find(u=>u.email.toLowerCase()===String(email).toLowerCase());
    if(!user || user.passwordHash !== await hashPassword(password)){ const e=new Error('Invalid credentials'); e.code='auth/invalid-credential'; throw e; }
    if(user.active===false) throw Object.assign(new Error('Account is disabled'),{code:'permission-denied'});
    this.session=user; sessionStorage.setItem(SESSION_KEY,user.id); this.#emitAuth(); return clone(user);
  }
  async loginDemo(role='customer'){ const user=await this.#get('users',role==='admin'?'demo_admin':'demo_customer'); this.session=user; sessionStorage.setItem(SESSION_KEY,user.id); this.#emitAuth(); return clone(user); }
  async register({name,email,password,phone}){
    const users=await this.#all('users'); if(users.some(u=>u.email.toLowerCase()===email.toLowerCase())) throw Object.assign(new Error('Email in use'),{code:'auth/email-already-in-use'});
    const uid=id('usr'); const user={id:uid,uid,email,name,phone,role:'customer',address:null,passwordHash:await hashPassword(password),createdAt:new Date().toISOString(),active:true}; await this.#put('users',user); this.session=user; sessionStorage.setItem(SESSION_KEY,uid); this.#emitAuth(); return clone(user);
  }
  async logout(){ this.session=null; sessionStorage.removeItem(SESSION_KEY); this.#emitAuth(); }
  async getProfile(){ return this.session ? clone(await this.#get('users',this.session.id)) : null; }
  async updateProfile(patch){ if(!this.session) throw Object.assign(new Error('Sign in'),{code:'functions/unauthenticated'}); const user=await this.#get('users',this.session.id); const next={...user,...clone(patch),id:user.id,uid:user.uid,role:user.role,passwordHash:user.passwordHash,updatedAt:new Date().toISOString()}; await this.#put('users',next); this.session=next; this.#emitAuth(); return clone(next); }
  async listProducts({includeInactive=false}={}){ const list=await this.#all('products'); return list.filter(p=>includeInactive||p.active!==false).sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name)); }
  async getProduct(productId){ return this.#get('products',productId); }
  async upsertProduct(product){ this.#requireAdmin(); const now=new Date().toISOString(); const record={...clone(product),id:product.id||id('prd'),createdAt:product.createdAt||now,updatedAt:now,active:product.active!==false}; await this.#put('products',record); return clone(record); }
  async archiveProduct(productId){ this.#requireAdmin(); const p=await this.#get('products',productId); if(!p) return; p.active=false; p.updatedAt=new Date().toISOString(); await this.#put('products',p); }
  async getCart(){ if(!this.session) return []; const doc=await this.#get('carts',this.session.id); return clone(doc?.items||[]); }
  async saveCart(items){ if(!this.session) throw Object.assign(new Error('Sign in'),{code:'functions/unauthenticated'}); await this.#put('carts',{id:this.session.id,userId:this.session.id,items:clone(items),updatedAt:new Date().toISOString()}); return clone(items); }
  async placeOrder(){
    if(!this.session) throw Object.assign(new Error('Sign in'),{code:'functions/unauthenticated'});
    if(this.session.role!=='customer') throw Object.assign(new Error('Customer account required'),{code:'permission-denied'});
    const cart=await this.getCart();
    if(!cart.length) throw Object.assign(new Error('Cart is empty'),{code:'functions/failed-precondition'});
    const settings=await this.getSettings();
    if(settings.orderingEnabled===false) throw Object.assign(new Error('Ordering is temporarily disabled.'),{code:'functions/failed-precondition'});
    const user=await this.#get('users',this.session.id);
    if(!user?.address?.recipientName||!user?.address?.phone||!user?.address?.houseNumber||!user?.address?.street||!user?.address?.barangay||!user?.address?.city||!user?.address?.province){
      throw Object.assign(new Error('Complete a delivery address first.'),{code:'functions/failed-precondition'});
    }

    const requested=[]; let itemCount=0;
    for(const c of cart){
      const productId=String(c.productId||'').trim();
      const variantId=String(c.variantId||'').trim();
      const quantity=Math.trunc(Number(c.quantity));
      if(!productId||!variantId||!Number.isInteger(quantity)||quantity<1||quantity>25) throw Object.assign(new Error('Cart contains an invalid item.'),{code:'functions/failed-precondition'});
      requested.push({productId,variantId,quantity}); itemCount+=quantity;
    }
    if(itemCount>100) throw Object.assign(new Error('The order contains too many items.'),{code:'functions/failed-precondition'});

    const grouped=new Map();
    for(const req of requested){ if(!grouped.has(req.productId)) grouped.set(req.productId,[]); grouped.get(req.productId).push(req); }
    const promoEligible=Boolean(settings.promoEnabled)&&itemCount>=Number(settings.promoMinItems||10);
    const promoProductId=String(settings.promoProductId||'').trim();
    const promoVariantId=String(settings.promoVariantId||'').trim();
    const productIds=new Set(grouped.keys()); if(promoEligible&&promoProductId) productIds.add(promoProductId);

    const tx=this.db.transaction(['products','orders','carts','inventoryLogs','notifications'],'readwrite');
    const productsStore=tx.objectStore('products');
    const getRequests=new Map([...productIds].map(productId=>[productId,productsStore.get(productId)]));
    const productMap=new Map();
    for(const [productId,request] of getRequests) productMap.set(productId,await requestAsPromise(request));

    const lines=[]; let subtotal=0; const updates=new Map();
    for(const [productId,requests] of grouped){
      const product=productMap.get(productId);
      if(!product||product.active===false){tx.abort();throw Object.assign(new Error('A cart item is no longer available.'),{code:'functions/failed-precondition'});}
      const movements=[];
      for(const req of requests){
        const variant=product.variants?.find(v=>v.id===req.variantId);
        if(!variant||Number(variant.stock)<req.quantity){tx.abort();throw Object.assign(new Error(`${product.name} does not have enough stock.`),{code:'functions/resource-exhausted'});}
        const unitPrice=Number(variant.price);
        if(!Number.isFinite(unitPrice)||unitPrice<0){tx.abort();throw Object.assign(new Error('Product pricing is invalid.'),{code:'functions/failed-precondition'});}
        variant.stock=Number(variant.stock)-req.quantity;
        const lineTotal=Math.round(unitPrice*req.quantity*100)/100;
        lines.push({productId:product.id,productName:product.name,category:product.category,variantId:variant.id,variantName:variant.name,quantity:req.quantity,unitPrice,lineTotal});
        subtotal+=lineTotal;
        movements.push({variantId:variant.id,quantity:-req.quantity,type:'sale',reason:'Customer order'});
      }
      product.updatedAt=new Date().toISOString(); updates.set(productId,{product,movements});
    }

    let promotion=null;
    if(promoEligible){
      promotion={label:settings.promoLabel||'Free item',productId:promoProductId,productName:settings.promoProductName||'',variantId:promoVariantId,variantName:settings.promoVariantName||'',value:0};
      if(promoProductId&&promoVariantId){
        const product=productMap.get(promoProductId);
        if(!product||product.active===false){tx.abort();throw Object.assign(new Error('The promotional item is temporarily unavailable.'),{code:'functions/failed-precondition'});}
        let update=updates.get(promoProductId);
        if(!update) update={product,movements:[]};
        const variant=update.product.variants?.find(v=>v.id===promoVariantId);
        if(!variant||Number(variant.stock)<1){tx.abort();throw Object.assign(new Error('The free promotional item is out of stock.'),{code:'functions/resource-exhausted'});}
        variant.stock=Number(variant.stock)-1; update.product.updatedAt=new Date().toISOString();
        promotion.productName=update.product.name||promotion.productName; promotion.variantName=variant.name||promotion.variantName; promotion.value=Number(variant.price||0);
        update.movements.push({variantId:promoVariantId,quantity:-1,type:'promotion',reason:'Free-item promotion'}); updates.set(promoProductId,update);
      }
    }

    const orderId=id('ord'); const createdAt=new Date().toISOString();
    for(const [productId,update] of updates){
      productsStore.put(update.product);
      for(const movement of update.movements){
        tx.objectStore('inventoryLogs').put({id:id('log'),productId,variantId:movement.variantId,type:movement.type,quantity:movement.quantity,reason:movement.reason,orderId,createdAt,createdBy:this.session.id});
      }
    }

    const shippingFee=Math.max(0,Number(settings.shippingFee||0)); subtotal=Math.round(subtotal*100)/100;
    const order={id:orderId,orderId,userId:this.session.id,customerName:user.name,email:user.email,address:clone(user.address),items:lines,promotion,subtotal,shippingFee,total:Math.round((subtotal+shippingFee)*100)/100,status:'Pending',rating:0,createdAt,updatedAt:createdAt};
    tx.objectStore('orders').put(order);
    tx.objectStore('carts').put({id:this.session.id,userId:this.session.id,items:[],updatedAt:createdAt});
    tx.objectStore('notifications').put({id:id('ntf'),userId:this.session.id,title:'Order received',message:`Order ${orderId} is pending confirmation.`,read:false,createdAt});
    await txDone(tx);

    return clone(order);
  }
  async listMyOrders(){ if(!this.session) return []; return (await this.#all('orders')).filter(o=>o.userId===this.session.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)); }
  async listOrders({limit=200}={}){ this.#requireAdmin(); return (await this.#all('orders')).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,limit); }
  async updateOrderStatus(orderId,status){
    this.#requireAdmin();
    const transitions={Pending:['Preparing','Cancelled'],Preparing:['Out for Delivery','Cancelled'],'Out for Delivery':['Completed'],Completed:[],Received:[],Cancelled:[]};
    const existing=await this.#get('orders',orderId);
    if(!existing) throw new Error('Order not found');
    if(!transitions[existing.status]?.includes(status)) throw Object.assign(new Error(`Cannot move ${existing.status} to ${status}.`),{code:'functions/failed-precondition'});

    const stores=status==='Cancelled'?['orders','products','inventoryLogs','notifications']:['orders','notifications'];
    const tx=this.db.transaction(stores,'readwrite');
    const orderStore=tx.objectStore('orders');
    const order=await requestAsPromise(orderStore.get(orderId));
    if(!order){tx.abort();throw new Error('Order not found');}
    if(!transitions[order.status]?.includes(status)){tx.abort();throw Object.assign(new Error(`Cannot move ${order.status} to ${status}.`),{code:'functions/failed-precondition'});}

    if(status==='Cancelled'){
      const restoreLines=[...(order.items||[])];
      if(order.promotion?.productId&&order.promotion?.variantId) restoreLines.push({productId:order.promotion.productId,variantId:order.promotion.variantId,quantity:1,promotion:true});
      const grouped=new Map(); for(const line of restoreLines){if(!grouped.has(line.productId))grouped.set(line.productId,[]);grouped.get(line.productId).push(line);}
      const productStore=tx.objectStore('products');
      const gets=new Map([...grouped.keys()].map(productId=>[productId,productStore.get(productId)]));
      for(const [productId,request] of gets){
        const product=await requestAsPromise(request); if(!product) continue;
        for(const line of grouped.get(productId)){
          const variant=product.variants?.find(v=>v.id===line.variantId); if(!variant) continue;
          const qty=Math.max(1,Math.trunc(Number(line.quantity||1))); variant.stock=Number(variant.stock||0)+qty;
          tx.objectStore('inventoryLogs').put({id:id('log'),productId,variantId:line.variantId,type:'cancellation',quantity:qty,reason:line.promotion?'Cancelled promotional item':'Order cancelled',orderId,createdAt:new Date().toISOString(),createdBy:this.session.id});
        }
        product.updatedAt=new Date().toISOString(); productStore.put(product);
      }
    }

    order.status=status; order.updatedAt=new Date().toISOString(); orderStore.put(order);
    tx.objectStore('notifications').put({id:id('ntf'),userId:order.userId,title:'Order updated',message:`Your order is now ${status}.`,read:false,createdAt:new Date().toISOString()});
    await txDone(tx); return clone(order);
  }
  async markReceived(orderId){ if(!this.session) throw Object.assign(new Error('Sign in'),{code:'functions/unauthenticated'}); const order=await this.#get('orders',orderId); if(!order||order.userId!==this.session.id) throw Object.assign(new Error('Not allowed'),{code:'permission-denied'}); if(order.status!=='Completed') throw Object.assign(new Error('Order is not ready to receive.'),{code:'functions/failed-precondition'}); order.status='Received'; order.updatedAt=new Date().toISOString(); await this.#put('orders',order); return clone(order); }
  async submitReview(orderId,rating,comment=''){ if(!this.session) throw Object.assign(new Error('Sign in'),{code:'functions/unauthenticated'}); const order=await this.#get('orders',orderId); if(!order||order.userId!==this.session.id||order.status!=='Received') throw Object.assign(new Error('This order cannot be reviewed.'),{code:'functions/failed-precondition'}); if(order.rating) throw Object.assign(new Error('This order has already been reviewed.'),{code:'functions/failed-precondition'}); const review={id:id('rev'),orderId,userId:this.session.id,rating:Number(rating),comment:String(comment).trim().slice(0,600),createdAt:new Date().toISOString()}; await this.#put('reviews',review); order.rating=Number(rating); await this.#put('orders',order); return review; }
  async listUsers(){ this.#requireAdmin(); return (await this.#all('users')).filter(u=>u.role==='customer').map(({passwordHash,...u})=>u).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)); }
  async getSettings(){ return clone(await this.#get('settings','store')); }
  async updateSettings(patch){ this.#requireAdmin(); const current=await this.getSettings(); const next={...current,...clone(patch),id:'store',updatedAt:new Date().toISOString()}; await this.#put('settings',next); return clone(next); }
  async listNotifications(){ if(!this.session)return[]; return (await this.#all('notifications')).filter(n=>n.userId===this.session.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,20); }
  async listInventoryLogs(){ this.#requireAdmin(); return (await this.#all('inventoryLogs')).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,100); }
  #requireAdmin(){ if(this.session?.role!=='admin') throw Object.assign(new Error('Admin access required'),{code:'permission-denied'}); }
}
