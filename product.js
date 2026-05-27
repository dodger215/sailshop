import './style.css';
import { cartStore } from './store.js';

lucide.createIcons();
cartStore.updateBadge();

const page = document.getElementById('productPage');
const id = new URLSearchParams(window.location.search).get('id');
let qty = 1;

function updateCartCount() {
  const el = document.getElementById('cartCount');
  if (el) el.textContent = cartStore.getCart().reduce((s, i) => s + i.quantity, 0);
}
updateCartCount();

async function load() {
  if (!id) { page.innerHTML = '<p>No product ID specified.</p>'; return; }
  try {
    const res = await fetch(`https://dummyjson.com/products/${id}`);
    const p = await res.json();
    document.title = `${p.title} — ShopSail`;
    const pJson = JSON.stringify(p).replace(/'/g, "&#39;");
    const imgs = p.images || [p.thumbnail];
    const origPrice = (p.price / (1 - p.discountPercentage / 100)).toFixed(2);

    page.innerHTML = `
      <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:2rem;">
        <a href="/" style="color:var(--primary);text-decoration:none">Home</a> 
        / <a href="/products.html" style="color:var(--primary);text-decoration:none">Shop</a> 
        / <a href="/products.html?category=${p.category}" style="color:var(--primary);text-decoration:none">${p.category.replace(/-/g,' ')}</a>
        / ${p.title}
      </div>
      <div class="product-layout">
        <!-- Gallery -->
        <div class="gallery">
          <div class="main-img"><img src="${p.thumbnail}" alt="${p.title}" id="mainImg"></div>
          <div class="thumb-row">
            ${imgs.slice(0, 5).map((img, i) => `
              <div class="thumb ${i === 0 ? 'active' : ''}" onclick="window.setImg('${img}', this)">
                <img src="${img}" alt="">
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Info -->
        <div>
          <span class="section-label">${p.category.replace(/-/g, ' ')}</span>
          <h1 class="product-title">${p.title}</h1>
          <div class="product-meta">
            <span class="rating">★ ${p.rating}</span>
            <span style="color:var(--text-muted)">SKU: ${p.sku}</span>
            <span class="stock ${p.stock > 0 ? 'in-stock' : ''}">${p.stock > 0 ? '✓ In Stock' : 'Out of Stock'}</span>
          </div>

          <div class="price-display">$${p.price.toFixed(2)}</div>
          <div class="discount">
            <s>$${origPrice}</s>
            <span>${p.discountPercentage}% OFF</span>
          </div>

          <p style="font-size:0.95rem;color:var(--text-muted);line-height:1.7;margin-bottom:2rem;">${p.description}</p>

          <div style="display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap;">
            <div>
              <div style="font-size:0.75rem;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);margin-bottom:0.5rem;">Quantity</div>
              <div class="qty-control">
                <button class="qty-btn" onclick="window.updateQty(-1)"><i data-lucide="minus" style="width:16px;height:16px"></i></button>
                <span class="qty-val" id="qtyDisplay">1</span>
                <button class="qty-btn" onclick="window.updateQty(1)"><i data-lucide="plus" style="width:16px;height:16px"></i></button>
              </div>
            </div>
            <div style="font-size:0.875rem;color:var(--text-muted)">
              ${p.stock} units available
            </div>
          </div>

          <div class="action-row">
            <button onclick='window.addToCart(${pJson})' class="btn-primary btn-large" style="flex:1">
              <i data-lucide="shopping-cart" style="width:18px;height:18px"></i> Add to Cart
            </button>
            <a href="/cart.html" class="btn-outline btn-large">View Cart</a>
          </div>

          <div class="desc-section">
            <h3>Product Details</h3>
            <div class="info-grid">
              <div class="info-item"><label>Brand</label><span>${p.brand || 'N/A'}</span></div>
              <div class="info-item"><label>Warranty</label><span>${p.warrantyInformation || 'N/A'}</span></div>
              <div class="info-item"><label>Shipping</label><span>${p.shippingInformation || 'Standard'}</span></div>
              <div class="info-item"><label>Return</label><span>${p.returnPolicy || '30-day return'}</span></div>
            </div>
            ${p.tags?.length ? `<div class="tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}
          </div>
        </div>
      </div>
    `;
    lucide.createIcons();
  } catch (e) {
    page.innerHTML = '<p style="text-align:center;padding:4rem;color:var(--text-muted)">Error loading product.</p>';
  }
}

window.setImg = (src, el) => {
  document.getElementById('mainImg').src = src;
  document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
};
window.updateQty = d => { qty = Math.max(1, qty + d); document.getElementById('qtyDisplay').textContent = qty; };
window.addToCart = p => { cartStore.addToCart(p, qty); updateCartCount(); };

document.addEventListener('DOMContentLoaded', load);
