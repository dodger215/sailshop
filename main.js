import './style.css';
import { cartStore } from './store.js';

AOS.init({ duration: 700, once: true, offset: 60 });
lucide.createIcons();
cartStore.updateBadge();

const API = 'https://dummyjson.com/products';

// Update cart count in nav
function updateCartCount() {
  const el = document.getElementById('cartCount');
  if (el) el.textContent = cartStore.getCart().reduce((s, i) => s + i.quantity, 0);
}
updateCartCount();

// Mini grids for platform section
async function loadMiniGrid(containerId, category) {
  const el = document.getElementById(containerId);
  if (!el) return;
  try {
    const res = await fetch(`${API}/category/${category}?limit=4`);
    const data = await res.json();
    el.innerHTML = data.products.slice(0, 4).map(p => `
      <div class="product-mini-card">
        <img src="${p.thumbnail}" alt="${p.title}">
        <div class="pname">${p.title}</div>
        <div class="pprice">$${p.price}</div>
      </div>
    `).join('');
  } catch {
    el.innerHTML = '<p style="font-size:0.75rem; color:#888; text-align:center; grid-column:1/-1">Could not load.</p>';
  }
}

// Featured products
async function loadFeatured() {
  const grid = document.getElementById('featuredProducts');
  if (!grid) return;
  try {
    const cats = ['smartphones', 'mens-shoes', 'fragrances', 'womens-bags'];
    let all = [];
    for (const cat of cats) {
      const r = await fetch(`${API}/category/${cat}?limit=2`);
      const d = await r.json();
      all = [...all, ...d.products];
    }
    all = all.sort(() => 0.5 - Math.random()).slice(0, 8);
    grid.innerHTML = all.map((p, i) => {
      const pJson = JSON.stringify(p).replace(/'/g, "&#39;");
      return `
        <div class="pcard" data-aos="fade-up" data-aos-delay="${(i % 4) * 80}">
          <a href="/product.html?id=${p.id}" style="text-decoration:none;color:inherit">
            <div class="pcard-img"><img src="${p.thumbnail}" alt="${p.title}"></div>
            <div class="pcard-body">
              <div class="pcard-cat">${p.category.replace(/-/g, ' ')}</div>
              <div class="pcard-name">${p.title}</div>
              <div class="pcard-price">$${p.price}</div>
            </div>
          </a>
          <div style="padding:0 1.25rem 1.25rem">
            <button class="pcard-btn" onclick='window.addToCart(${pJson})'>Add to Cart</button>
          </div>
        </div>
      `;
    }).join('');
    lucide.createIcons();
  } catch (e) {
    grid.innerHTML = '<p>Failed to load products.</p>';
  }
}

window.addToCart = p => { cartStore.addToCart(p); updateCartCount(); };

document.addEventListener('DOMContentLoaded', () => {
  loadMiniGrid('techMiniGrid', 'mobile-accessories');
  loadMiniGrid('fashionMiniGrid', 'mens-shoes');
  loadFeatured();
});
