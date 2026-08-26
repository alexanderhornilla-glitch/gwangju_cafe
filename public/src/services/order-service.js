import { repository } from '../data/repository.js';
import { store } from '../core/state.js';
export const orderService = {
  async place(){ const order=await repository.placeOrder(); store.set({cart:[]}); return order; },
  myOrders: ()=>repository.listMyOrders(),
  allOrders: options=>repository.listOrders(options),
  updateStatus: (id,status)=>repository.updateOrderStatus(id,status),
  markReceived: id=>repository.markReceived(id),
  review: (id,rating,comment)=>repository.submitReview(id,rating,comment),
};
