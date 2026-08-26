import { escapeHtml, formatMoney, titleCase } from '../core/format.js';

export const pageHeader = (title, description='', actions='') => `<header class="page-header"><div><h1>${escapeHtml(title)}</h1>${description ? `<p>${escapeHtml(description)}</p>`:''}</div>${actions ? `<div class="toolbar">${actions}</div>`:''}</header>`;
export const statusPill = status => `<span class="status status-${String(status||'pending').toLowerCase().replaceAll(' ','-')}">${escapeHtml(titleCase(status || 'Pending'))}</span>`;
export const emptyState = ({ title, message, action='' }) => `<div class="card empty-state"><div class="empty-state-inner"><h2>${escapeHtml(title)}</h2><p>${escapeHtml(message)}</p>${action}</div></div>`;
export const metricCard = ({ label, value, delta='' }) => `<article class="card metric-card"><span class="metric-label">${escapeHtml(label)}</span><div class="metric-value">${value}</div>${delta ? `<div class="metric-delta">${delta}</div>` : '<div></div>'}</article>`;
export const loadingCards = (count=4) => `<div class="grid grid-4">${Array.from({length:count},()=>`<div class="card section-card"><div class="skeleton" style="height:18px;width:48%;margin-bottom:18px"></div><div class="skeleton" style="height:34px;width:70%;margin-bottom:14px"></div><div class="skeleton" style="height:14px;width:88%"></div></div>`).join('')}</div>`;
export const field = ({ name, label, type='text', value='', placeholder='', required=false, options=null, min=null, step=null, autocomplete='', readonly=false, disabled=false }) => {
  const attrs = `${required?'required':''} ${min!==null?`min="${min}"`:''} ${step!==null?`step="${step}"`:''} ${autocomplete?`autocomplete="${autocomplete}"`:''} ${readonly?'readonly':''} ${disabled?'disabled':''}`;
  const control = options
    ? `<select id="${name}" name="${name}" ${attrs}>${options.map(o => `<option value="${escapeHtml(o.value)}" ${String(o.value)===String(value)?'selected':''}>${escapeHtml(o.label)}</option>`).join('')}</select>`
    : `<input id="${name}" name="${name}" type="${type}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" ${attrs}/>`;
  return `<div class="field"><label for="${name}">${escapeHtml(label)}${required?' *':''}</label>${control}<span class="field-error" data-error-for="${name}"></span></div>`;
};
const productImageMap = {
  'Iced Americano':'./assets/products/iced-americano.jpg',
  'Iced Latte':'./assets/products/iced-latte.jpg',
  'Iced Mochaccino':'./assets/products/iced-mochaccino.jpg',
  'Coffee Jelly':'./assets/products/coffee-jelly.jpg',
  'Iced Salted Caramel':'./assets/products/iced-salted-caramel.jpg',
  'Iced Matcha Espresso':'./assets/products/iced-matcha-espresso.jpg',
  'Iced Almond Macchiatto':'./assets/products/iced-almond-macchiatto.jpg',
  'Iced Caramel Macchiatto':'./assets/products/iced-caramel-macchiatto.jpg',
  'Iced Hazelnut Macchiatto':'./assets/products/iced-hazelnut-macchiatto.jpg',
  'Iced Spanish Latte':'./assets/products/iced-spanish-latte.jpg',
  'Americano':'./assets/products/americano.jpg',
  'Mochaccino':'./assets/products/mochaccino.jpg',
  'Salted Caramel':'./assets/products/salted-caramel.jpg',
  'Matcha Espresso':'./assets/products/matcha-espresso.jpg',
  'Hazelnut Macchiatto':'./assets/products/hazelnut-macchiatto.jpg',
  'Caramel Macchiatto':'./assets/products/caramel-macchiatto.jpg',
  'Blueberry Latte':'./assets/products/blueberry-latte.jpg',
  'Strawberry Latte':'./assets/products/strawberry-latte.jpg',
  'Matcha Latte':'./assets/products/matcha-latte.jpg',
  'Green Apple Latte':'./assets/products/green-apple-latte.jpg',
  'Mango Latte':'./assets/products/mango-latte.jpg',
  'Lychee Latte':'./assets/products/lychee-latte.jpg',
  'Choco Lava Latte':'./assets/products/choco-lava-latte.jpg',
  'Honey Peach Latte':'./assets/products/honey-peach-latte.jpg',
  'Lychee Fruit Tea':'./assets/products/lychee-fruit-tea.jpg',
  'Blueberry Fruit Tea':'./assets/products/blueberry-fruit-tea.jpg',
  'Strawberry Fruit Tea':'./assets/products/strawberry-fruit-tea.jpg',
  'Honey Peach Fruit Tea':'./assets/products/honey-peach-fruit-tea.jpg',
  'Mango Fruit Tea':'./assets/products/mango-fruit-tea.jpg',
  'Green Apple Fruit Tea':'./assets/products/green-apple-fruit-tea.jpg',
  'Strawberry Milk Soda':'./assets/products/strawberry-milk-soda.jpg',
  'Blueberry Milk Soda':'./assets/products/blueberry-milk-soda.jpg',
  'Green Apple Soda':'./assets/products/green-apple-soda.jpg',
  'Strawberry Soda':'./assets/products/strawberry-soda.jpg',
  'Blueberry Soda':'./assets/products/blueberry-soda.jpg',
  'Honey Peach Soda':'./assets/products/honey-peach-soda.jpg',
  'Strawberry Oreo Latte':'./assets/products/strawberry-oreo-latte.jpg',
  'Oreo Latte':'./assets/products/oreo-latte.jpg',
  'Berry Matcha':'./assets/products/berry-matcha.jpg',
  'Chocolate Strawberry':'./assets/products/chocolate-strawberry.jpg',
  'Strawberry Macchiato':'./assets/products/strawberry-macchiato.jpg',
  'Red Velvet Macchiato':'./assets/products/red-velvet-macchiato.jpg',
  'Biscoff Latte':'./assets/products/biscoff-latte.jpg',
  'Biscoff Matcha Latte':'./assets/products/biscoff-matcha-latte.jpg',
  'Biscoff Oreo Latte':'./assets/products/biscoff-oreo-latte.jpg',
  'Biscoff Iced Coffee':'./assets/products/biscoff-iced-coffee.jpg',
  'Classic Cinnamon':'./assets/products/classic-cinnamon.jpg',
  'Cream Cheese Glazed':'./assets/products/cream-cheese-glazed.jpg',
  'Caramel Pecan':'./assets/products/caramel-pecan.jpg',
  'Classic Chocolate Cake':'./assets/products/classic-chocolate-cake.jpg',
  'Red Velvet Cake':'./assets/products/red-velvet-cake.jpg',
  'Coffee Cake':'./assets/products/coffee-cake.jpg',
  'Classic Takoyaki':'./assets/products/classic-takoyaki.jpg',
  'Shrimp Takoyaki':'./assets/products/shrimp-takoyaki.jpg',
  'Bacon Takoyaki':'./assets/products/bacon-takoyaki.jpg',
  'Chicken Ramen':'./assets/products/chicken-ramen.jpg',
  'Beef Ramen':'./assets/products/beef-ramen.jpg',
};

const fallbackCategoryImage = {
  'Coffee':'./assets/products/iced-americano.jpg',
  'Non-Coffee':'./assets/products/matcha-latte.jpg',
  'Secret Menu':'./assets/products/biscoff-latte.jpg',
  'Pastries':'./assets/products/red-velvet-cake.jpg',
  'Takoyaki':'./assets/products/classic-takoyaki.jpg',
  'Ramen':'./assets/products/beef-ramen.jpg',
};

export const productCard = product => {
  const variants = product.variants || [];
  const prices = variants.map(v=>Number(v.price||0)).filter(n=>Number.isFinite(n)&&n>=0);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const stock = variants.reduce((sum,v)=>sum+Number(v.stock||0),0);
  const image = productImageMap[product.name] || fallbackCategoryImage[product.category] || './assets/images/promo.jpg';
  return `<article class="card product-card" data-product-id="${escapeHtml(product.id)}" data-category="${escapeHtml(product.category)}">
    <img class="product-image" src="${image}" alt="${escapeHtml(product.name)}">
    ${!product.active?'<div class="product-availability"><span class="status status-archived">Unavailable</span></div>':''}
    <div class="product-body">
      <div><div class="product-meta"><span>${escapeHtml(product.category)}</span><span>${stock} in stock</span></div><h3 class="product-title">${escapeHtml(product.name)}</h3><p style="font-size:.86rem;margin:6px 0 0">${escapeHtml(product.description || 'Freshly prepared by Gwangju Café.')}</p></div>
      <div class="row-between"><span class="product-price">From ${formatMoney(minPrice)}</span><button class="btn btn-primary btn-sm" data-add-product="${escapeHtml(product.id)}" ${!product.active||stock<=0?'disabled':''}>Add</button></div>
    </div>
  </article>`;
};
