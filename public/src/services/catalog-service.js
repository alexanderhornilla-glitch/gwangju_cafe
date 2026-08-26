import { repository } from '../data/repository.js';
export const catalogService = {
  list: options=>repository.listProducts(options),
  get: id=>repository.getProduct(id),
  upsert: product=>repository.upsertProduct(product),
  archive: id=>repository.archiveProduct(id),
};
