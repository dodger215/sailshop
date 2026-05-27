import './style.css';
import { cartStore } from './store.js';

lucide.createIcons();
cartStore.updateBadge();

const API = 'https://dummyjson.com/products';
const grid = document.getElementById('productGrid');
const catListEl = document.getElementById('catList');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const loadMoreBtn = document.getElementById('loadMore');
const resultCount = document.getElementById('resultCount');

function updateCartCount() {
  const el = document.getElementById('cartCount');
  if (el) el.textContent = cartStore.getCart().reduce((s, i) => s + i.quantity, 0);
}
updateCartCount();

let skip = 0, LIMIT = 9, total = 0;
let currentCat = new URLSearchParams(window.location.search).get('category') || '';
let searchQuery = '';

const cats = [
  { slug: '', label: 'All Products' },
  { slug: 'smartphones', label: 'Smartphones' },
  { slug: 'laptops', label: 'Laptops' },
  { slug: 'tablets', label: 'Tablets' },
  { slug: 'mobile-accessories', label: 'Accessories' },
  { slug: 'mens-shirts', label: "Men's Shirts" },
  { slug: 'mens-shoes', label: "Men's Shoes" },
  { slug: 'mens-watches', label: "Men's Watches" },
  { slug: 'womens-bags', label: "Women's Bags" },
  { slug: 'womens-dresses', label: "Women's Dresses" },
  { slug: 'womens-jewellery', label: 'Jewellery' },
  { slug: 'fragrances', label: 'Fragrances' },
  { slug: 'beauty', label: 'Beauty' },
  { slug: 'furniture', label: 'Furniture' },
];

function renderCats() {
  catListEl.innerHTML = cats.map(c => `
    <a href="#" class="sidebar-cat ${c.slug === currentCat ? 'active' : ''}" data-slug="${c.slug}">
      <span>${c.label}</span>
      <i data-lucide="chevron-right" style="width:14px;height:14px;opacity:0.4"></i>
    </a>
  `).join('');
  lucide.createIcons();
  catListEl.querySelectorAll('.sidebar-cat').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      currentCat = a.dataset.slug;
      const url = new URL(window.location);
      currentCat ? url.searchParams.set('category', currentCat) : url.searchParams.delete('category');
      window.history.pushState({}, '', url);
      renderCats();
      loadProducts(true);
    });
  });
}

function renderCard(p) {
  const pJson = JSON.stringify(p).replace(/'/g, "&#39;");
  const card = document.createElement('div');
  card.className = 'pcard';
  card.innerHTML = `
    <a href="/product.html?id=${p.id}" style="text-decoration:none;color:inherit">
      <div class="pcard-img"><img src="${p.thumbnail}" alt="${p.title}" loading="lazy"></div>
      <div class="pcard-body">
        <div class="pcard-cat">${p.category.replace(/-/g, ' ')}</div>
        <div class="pcard-name">${p.title}</div>
        <div style="display:flex;align-items:center;gap:4px;font-size:0.75rem;color:#f59e0b;margin:0.25rem 0">
          ${'★'.repeat(Math.round(p.rating))} <span style="color:var(--text-muted);margin-left:2px">(${p.rating})</span>
        </div>
        <div class="pcard-price">$${p.price.toFixed(2)}</div>
      </div>
    </a>
    <div style="padding:0 1.25rem 1.25rem">
      <button class="pcard-btn" onclick='window.addToCart(${pJson})'>Add to Cart</button>
    </div>
  `;
  return card;
}

async function loadProducts(reset = false) {
  if (reset) { skip = 0; grid.innerHTML = '<div style="grid-column:1/-1"><div class="loader"></div></div>'; loadMoreBtn.style.display = 'none'; }
  try {
    let url;
    if (searchQuery) {
      url = `${API}/search?q=${encodeURIComponent(searchQuery)}&limit=${LIMIT}&skip=${skip}`;
    } else if (currentCat) {
      url = `${API}/category/${currentCat}?limit=${LIMIT}&skip=${skip}`;
    } else {
      url = `${API}?limit=${LIMIT}&skip=${skip}`;
    }
    const res = await fetch(url);
    const data = await res.json();
    total = data.total;
    if (reset) grid.innerHTML = '';
    if (!data.products.length && reset) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:4rem">No products found.</p>';
      resultCount.textContent = '0 results';
      return;
    }
    data.products.forEach(p => grid.appendChild(renderCard(p)));
    lucide.createIcons();
    skip += LIMIT;
    resultCount.textContent = `Showing ${Math.min(skip, total)} of ${total} products`;
    loadMoreBtn.style.display = skip < total ? 'inline-block' : 'none';
  } catch {
    grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:4rem">Failed to load products.</p>';
  }
}

window.addToCart = p => { cartStore.addToCart(p); updateCartCount(); };
loadMoreBtn.addEventListener('click', () => loadProducts(false));

let searchTimeout;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    searchQuery = searchInput.value.trim();
    loadProducts(true);
  }, 400);
});

sortSelect.addEventListener('change', () => {
  const val = sortSelect.value;
  const cards = [...grid.querySelectorAll('.pcard')];
  if (!cards.length) return;
  cards.sort((a, b) => {
    const pa = parseFloat(a.querySelector('.pcard-price').textContent.replace('$', ''));
    const pb = parseFloat(b.querySelector('.pcard-price').textContent.replace('$', ''));
    if (val === 'price-asc') return pa - pb;
    if (val === 'price-desc') return pb - pa;
    return 0;
  });
  cards.forEach(c => grid.appendChild(c));
});

document.addEventListener('DOMContentLoaded', () => { renderCats(); loadProducts(true); });
