import { publicShell, appShell, bindShellActions } from '../../ui/shell.js';
import { store } from '../../core/state.js';

const categoryImages = {
  'Coffee': './assets/products/iced-americano.jpg',
  'Non-Coffee': './assets/products/matcha-latte.jpg',
  'Secret Menu': './assets/products/biscoff-latte.jpg',
  'Pastries': './assets/products/red-velvet-cake.jpg',
  'Takoyaki': './assets/products/classic-takoyaki.jpg',
  'Ramen': './assets/products/beef-ramen.jpg',
};

export async function renderHome(){
  const categories=[
    ['Coffee','Espresso, iced coffee, and café classics.'],
    ['Non-Coffee','Lattes, fruit teas, and refreshing drinks.'],
    ['Secret Menu','Special sodas, premium lattes, and Biscoff drinks.'],
    ['Pastries','Cinnamon rolls, cakes, and café treats.'],
    ['Takoyaki','Classic, shrimp, bacon, and spicy options.'],
    ['Ramen','Chicken and beef bowls in original or spicy.']
  ];

  const content=`
    <section class="hero">
      <div class="hero-copy">
        <span class="status">Gwangju Café</span>
        <h1>Made for your coffee break.</h1>
        <p>Coffee, drinks, pastries, takoyaki, and ramen.</p>
        <div class="hero-actions">
          <a class="btn btn-accent" href="#/menu">Menu</a>
          ${store.get().session?`<a class="btn btn-secondary" href="#/orders">Track orders</a>`:`<a class="btn btn-secondary" href="#/register">Create account</a>`}
        </div>
      </div>
      <div class="hero-media"><img src="./assets/images/hero.jpg" alt="Gwangju Café Matcha Latte promotion"></div>
    </section>

    <section class="home-section">
      <div class="home-section-heading">
        <div><h2>Menu categories</h2></div>
        <a href="#/menu" class="text-link">View full menu</a>
      </div>
      <div class="grid grid-3">
        ${categories.map(([title,description])=>`<article class="card category-card"><img class="category-image" src="${categoryImages[title]}" alt="${title}"><div class="category-card-body"><h3>${title}</h3><p>${description}</p><a href="#/menu" class="text-link">Browse ${title}</a></div></article>`).join('')}
      </div>
    </section>

    <section class="card promo-strip">
      <img src="./assets/images/promo.jpg" alt="Gwangju Café free Matcha Latte promotion">
      <div class="promo-strip-copy"><small>PROMOTION</small><h2>Get a free Tall Matcha Latte with 10 items.</h2><p>Add 10 items to your order and enjoy a free Tall Matcha Latte.</p></div>
      <div class="promo-strip-action"><a href="#/menu" class="btn btn-primary">Start an order</a></div>
    </section>

    <footer class="footer">
      <div class="footer-grid">
        <div><img class="footer-logo" src="./assets/images/logo.png" alt="Gwangju Café"></div>
        <div><h3>Customer</h3><div class="stack" style="gap:6px"><a href="#/menu">Menu</a><a href="#/orders">Orders</a></div></div>
        <div><h3>Visit us</h3><p>San Luis, Batangas</p></div>
      </div>
    </footer>`;

  document.getElementById('app').innerHTML=store.get().session?appShell(content,{active:'#/home',title:'Welcome'}):publicShell(content,{active:'#/home'});
  bindShellActions();
}
