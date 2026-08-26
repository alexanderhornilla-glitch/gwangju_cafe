import { repository } from '../data/repository.js';
export const adminService = {
  users: ()=>repository.listUsers(),
  settings: ()=>repository.getSettings(),
  updateSettings: patch=>repository.updateSettings(patch),
  inventoryLogs: ()=>repository.listInventoryLogs(),
};
