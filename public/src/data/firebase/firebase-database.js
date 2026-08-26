const SDK = 'https://www.gstatic.com/firebasejs/11.2.0';

function normalize(value) {
  if (!value) return value;
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'object') {
    if (typeof value.toDate === 'function') return value.toDate().toISOString();
    return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,normalize(v)]));
  }
  return value;
}

export class FirebaseDatabase {
  constructor(config, region='asia-southeast1') { this.config=config; this.region=region; this.session=null; this.profile=null; this.ready=null; }
  async init() {
    const [{initializeApp},{getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut},{getFirestore,doc,getDoc,setDoc,updateDoc,collection,getDocs,query,where,orderBy,limit,serverTimestamp},{getFunctions,httpsCallable}] = await Promise.all([
      import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`), import(`${SDK}/firebase-firestore.js`), import(`${SDK}/firebase-functions.js`)
    ]);
    this.api={onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut,doc,getDoc,setDoc,updateDoc,collection,getDocs,query,where,orderBy,limit,serverTimestamp,httpsCallable};
    this.app=initializeApp(this.config); this.auth=getAuth(this.app); this.db=getFirestore(this.app); this.functions=getFunctions(this.app,this.region);
    this.ready=true; return this;
  }
  onAuthChanged(cb){ return this.api.onAuthStateChanged(this.auth, async user=>{ if(!user){this.session=null;this.profile=null;cb(null);return;} this.session=user; this.profile=await this.getProfile(); cb({...this.profile,uid:user.uid,email:user.email}); }); }
  async login(email,password){ await this.api.signInWithEmailAndPassword(this.auth,email,password); const profile=await this.getProfile(); if(!profile||!['customer','admin'].includes(profile.role)){await this.api.signOut(this.auth);throw Object.assign(new Error('Account profile is unavailable.'),{safeMessage:'We could not open this account. Please contact the café.'});} return profile; }
  async loginDemo(){ throw Object.assign(new Error('Quick access is unavailable right now.'),{safeMessage:'Quick access is unavailable right now.'}); }
  async register({name,email,password,phone}){
    const credential=await this.api.createUserWithEmailAndPassword(this.auth,email,password); const now=this.api.serverTimestamp();
    try{
      await this.api.setDoc(this.api.doc(this.db,'users',credential.user.uid),{name,email,phone,role:'customer',active:true,address:null,createdAt:now,updatedAt:now});
    }catch(error){
      await this.api.signOut(this.auth).catch(()=>{});
      throw error;
    }
    this.session=credential.user;
    this.profile=await this.getProfile();
    if(!this.profile){await this.api.signOut(this.auth);throw Object.assign(new Error('Profile creation failed.'),{safeMessage:'We could not finish creating your account. Please try again.'});}
    return this.profile;
  }
  async logout(){ await this.api.signOut(this.auth); }
  async getProfile(){ const u=this.auth.currentUser; if(!u)return null; const snap=await this.api.getDoc(this.api.doc(this.db,'users',u.uid)); return snap.exists()?{id:u.uid,uid:u.uid,...normalize(snap.data())}:null; }
  async updateProfile(patch){ const u=this.auth.currentUser;if(!u)throw Object.assign(new Error('Sign in'),{code:'functions/unauthenticated'}); const safe={}; for(const k of ['name','phone','address']) if(k in patch)safe[k]=patch[k]; safe.updatedAt=this.api.serverTimestamp(); await this.api.updateDoc(this.api.doc(this.db,'users',u.uid),safe); return this.getProfile(); }
  async listProducts({includeInactive=false}={}){ const parts=[this.api.collection(this.db,'products')]; if(!includeInactive) parts.push(this.api.where('active','==',true)); parts.push(this.api.orderBy('name')); const q=this.api.query(...parts); const snap=await this.api.getDocs(q); return snap.docs.map(d=>({id:d.id,...normalize(d.data())})); }
  async getProduct(productId){ const snap=await this.api.getDoc(this.api.doc(this.db,'products',productId)); return snap.exists()?{id:snap.id,...normalize(snap.data())}:null; }
  async upsertProduct(product){ const fn=this.api.httpsCallable(this.functions,'adminUpsertProduct'); const res=await fn({product}); return normalize(res.data); }
  async archiveProduct(productId){ const fn=this.api.httpsCallable(this.functions,'adminArchiveProduct'); await fn({productId}); }
  async getCart(){ const u=this.auth.currentUser;if(!u)return[]; const snap=await this.api.getDoc(this.api.doc(this.db,'carts',u.uid)); return normalize(snap.data()?.items||[]); }
  async saveCart(items){ const u=this.auth.currentUser;if(!u)throw Object.assign(new Error('Sign in'),{code:'functions/unauthenticated'}); await this.api.setDoc(this.api.doc(this.db,'carts',u.uid),{userId:u.uid,items,updatedAt:this.api.serverTimestamp()},{merge:true}); return items; }
  async placeOrder(){ const fn=this.api.httpsCallable(this.functions,'placeOrder'); const res=await fn({}); return normalize(res.data); }
  async listMyOrders(){ const u=this.auth.currentUser;if(!u)return[]; const q=this.api.query(this.api.collection(this.db,'orders'),this.api.where('userId','==',u.uid),this.api.orderBy('createdAt','desc'),this.api.limit(200)); const snap=await this.api.getDocs(q); return snap.docs.map(d=>({id:d.id,...normalize(d.data())})); }
  async listOrders({limit=200}={}){ const q=this.api.query(this.api.collection(this.db,'orders'),this.api.orderBy('createdAt','desc'),this.api.limit(limit)); const snap=await this.api.getDocs(q); return snap.docs.map(d=>({id:d.id,...normalize(d.data())})); }
  async updateOrderStatus(orderId,status){ const fn=this.api.httpsCallable(this.functions,'adminUpdateOrderStatus'); const res=await fn({orderId,status}); return normalize(res.data); }
  async markReceived(orderId){ const fn=this.api.httpsCallable(this.functions,'markOrderReceived'); const res=await fn({orderId}); return normalize(res.data); }
  async submitReview(orderId,rating,comment=''){ const fn=this.api.httpsCallable(this.functions,'submitReview'); const res=await fn({orderId,rating,comment}); return normalize(res.data); }
  async listUsers(){ const q=this.api.query(this.api.collection(this.db,'users'),this.api.where('role','==','customer'),this.api.orderBy('createdAt','desc'),this.api.limit(200)); const snap=await this.api.getDocs(q); return snap.docs.map(d=>({id:d.id,...normalize(d.data())})); }
  async getSettings(){ const snap=await this.api.getDoc(this.api.doc(this.db,'settings','store')); return snap.exists()?{id:'store',...normalize(snap.data())}:null; }
  async updateSettings(patch){ const fn=this.api.httpsCallable(this.functions,'adminUpdateSettings'); const res=await fn({patch}); return normalize(res.data); }
  async listNotifications(){ const u=this.auth.currentUser;if(!u)return[]; const q=this.api.query(this.api.collection(this.db,'notifications'),this.api.where('userId','==',u.uid),this.api.orderBy('createdAt','desc'),this.api.limit(20)); const snap=await this.api.getDocs(q); return snap.docs.map(d=>({id:d.id,...normalize(d.data())})); }
  async listInventoryLogs(){ const q=this.api.query(this.api.collection(this.db,'inventoryLogs'),this.api.orderBy('createdAt','desc'),this.api.limit(100)); const snap=await this.api.getDocs(q); return snap.docs.map(d=>({id:d.id,...normalize(d.data())})); }
}
