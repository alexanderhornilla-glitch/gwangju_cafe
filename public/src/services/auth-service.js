import { repository } from '../data/repository.js';
import { store } from '../core/state.js';
import { events } from '../core/events.js';

export const authService = {
  async init() {
    await repository.init();
    await new Promise(resolve => {
      let first = true;
      repository.onAuthChanged(async session => {
        if (!session) {
          store.resetSession();
          events.emit('auth:changed',{session:null});
        } else {
          const profile = await repository.getProfile();
          store.set({ session, profile });
          await this.refreshUserData();
          events.emit('auth:changed',{session,profile});
        }
        if (first) { first = false; resolve(); }
      });
    });
  },
  async refreshUserData() {
    if (!store.get().session) return;
    const [cart,notifications] = await Promise.all([repository.getCart(),repository.listNotifications().catch(()=>[])]);
    store.set({cart,notifications});
  },
  login: (email,password)=>repository.login(email,password),
  loginDemo: role=>repository.loginDemo(role),
  register: async payload=>{
    const profile=await repository.register(payload);
    store.set({session:profile,profile});
    await authService.refreshUserData();
    events.emit('auth:changed',{session:profile,profile});
    return profile;
  },
  logout: ()=>repository.logout(),
  updateProfile: async patch => { const p=await repository.updateProfile(patch); store.set({profile:p}); return p; },
  isAdmin: ()=>store.get().profile?.role==='admin',
  isCustomer: ()=>store.get().profile?.role==='customer',
};
