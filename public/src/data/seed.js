const threeSizes = [{name:'Tall',price:49},{name:'Grande',price:59},{name:'Venti',price:79}];
const twoSizes = [{name:'Tall',price:49},{name:'Grande',price:59}];
const today = new Date();
const isoAfter = days => { const d = new Date(today); d.setDate(d.getDate()+days); return d.toISOString().slice(0,10); };
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
let stockSeed = 17;
const stock = () => { stockSeed = (stockSeed * 29 + 11) % 47; return 7 + stockSeed; };
const make = (name, category, variants, expiryDays) => ({
  id: slug(`${category}-${name}`), name, category,
  description: category === 'Coffee' ? 'Smooth café coffee made fresh to order.' : category === 'Pastries' ? 'A café-baked treat for coffee breaks.' : `A Gwangju Café ${category.toLowerCase()} favorite.`,
  active: true,
  createdAt: today.toISOString(),
  updatedAt: today.toISOString(),
  variants: variants.map(v => ({ id: slug(v.name), name:v.name, price:v.price, stock:stock(), expirationDate:isoAfter(expiryDays) })),
});

export function seedProducts() {
  const products = [];
  ["Iced Americano","Iced Latte","Iced Mochaccino","Coffee Jelly","Iced Salted Caramel","Iced Matcha Espresso","Iced Almond Macchiatto","Iced Caramel Macchiatto","Iced Hazelnut Macchiatto","Iced Spanish Latte"].forEach(n=>products.push(make(n,'Coffee',threeSizes,30)));
  ["Americano","Mochaccino","Salted Caramel","Matcha Espresso","Hazelnut Macchiatto","Caramel Macchiatto"].forEach(n=>products.push(make(n,'Non-Coffee',twoSizes,20)));
  ["Blueberry Latte","Strawberry Latte","Matcha Latte","Green Apple Latte","Mango Latte","Lychee Latte","Choco Lava Latte","Honey Peach Latte","Lychee Fruit Tea","Blueberry Fruit Tea","Strawberry Fruit Tea","Honey Peach Fruit Tea","Mango Fruit Tea","Green Apple Fruit Tea"].forEach(n=>products.push(make(n,'Non-Coffee',threeSizes,20)));
  ["Strawberry Milk Soda","Blueberry Milk Soda","Green Apple Soda","Strawberry Soda","Blueberry Soda","Honey Peach Soda","Strawberry Oreo Latte","Oreo Latte","Berry Matcha","Chocolate Strawberry","Strawberry Macchiato","Red Velvet Macchiato"].forEach(n=>products.push(make(n,'Secret Menu',threeSizes,25)));
  ["Biscoff Latte","Biscoff Matcha Latte","Biscoff Oreo Latte","Biscoff Iced Coffee"].forEach(n=>products.push(make(n,'Secret Menu',[{name:'Grande',price:59}],25)));
  ["Classic Cinnamon","Cream Cheese Glazed","Caramel Pecan","Classic Chocolate Cake","Red Velvet Cake","Coffee Cake"].forEach(n=>products.push(make(n,'Pastries',[{name:'Regular',price:65}],5)));
  ["Classic Takoyaki","Shrimp Takoyaki","Bacon Takoyaki"].forEach(n=>products.push(make(n,'Takoyaki',[{name:'Regular',price:120},{name:'Spicy',price:130}],3)));
  products.push(make('Chicken Ramen','Ramen',[{name:'Original',price:190},{name:'Spicy',price:200}],2));
  products.push(make('Beef Ramen','Ramen',[{name:'Original',price:220},{name:'Spicy',price:230}],2));
  return products;
}

export const seedSettings = {
  storeName: 'Gwangju Café',
  shippingFee: 50,
  orderingEnabled: true,
  promoEnabled: true,
  promoMinItems: 10,
  promoProductName: 'Matcha Latte',
  promoVariantName: 'Tall',
  promoProductId: 'non-coffee-matcha-latte',
  promoVariantId: 'tall',
  promoLabel: 'Free Tall Matcha Latte on 10+ items',
  contactPhone: '0917 000 0000',
  address: 'San Luis, Batangas, Philippines',
};
