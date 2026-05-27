import './style.css';
import { cartStore } from './store.js';

lucide.createIcons();

function updateCartCount() {
  const el = document.getElementById('cartCount');
  if (el) el.textContent = cartStore.getCart().reduce((s, i) => s + i.quantity, 0);
}

const layout = document.getElementById('cartLayout');

function render() {
  const cart = cartStore.getCart();
  updateCartCount();

  if (!cart.length) {
    layout.innerHTML = `
      <div class="empty-cart" style="grid-column:1/-1">
        <div style="font-size:4rem;margin-bottom:1rem;">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet. Start exploring our collection!</p>
        <a href="/products.html" class="btn-primary btn-large">
          <i data-lucide="arrow-right" style="width:18px;height:18px"></i> Start Shopping
        </a>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  let sub = 0;
  const itemsHTML = cart.map(item => {
    const lineTotal = item.price * item.quantity;
    sub += lineTotal;
    return `
      <div class="cart-item">
        <a href="/product.html?id=${item.id}" class="cart-item-img" style="text-decoration:none">
          <img src="${item.thumbnail}" alt="${item.title}">
        </a>
        <div class="cart-item-info">
          <div class="cart-item-cat">${(item.category || '').replace(/-/g, ' ')}</div>
          <a href="/product.html?id=${item.id}" style="text-decoration:none;color:inherit">
            <div class="cart-item-name">${item.title}</div>
          </a>
          <div class="cart-item-price">$${item.price.toFixed(2)}</div>
          <div class="qty-sm">
            <button onclick="window.updateQty(${item.id}, ${item.quantity - 1})">
              <i data-lucide="minus" style="width:14px;height:14px"></i>
            </button>
            <span>${item.quantity}</span>
            <button onclick="window.updateQty(${item.id}, ${item.quantity + 1})">
              <i data-lucide="plus" style="width:14px;height:14px"></i>
            </button>
          </div>
        </div>
        <div style="text-align:right;flex-shrink:0">
          <div style="font-weight:800;font-size:1rem;margin-bottom:0.5rem;">$${lineTotal.toFixed(2)}</div>
          <button class="remove-btn" onclick="window.removeItem(${item.id})">
            <i data-lucide="trash-2" style="width:18px;height:18px"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  const shipping = sub > 50 ? 0 : 5.99;
  const tax = sub * 0.08;
  const total = sub + shipping + tax;

  layout.innerHTML = `
    <div>
      <div style="font-size:0.875rem;color:var(--text-muted);margin-bottom:1rem;">
        ${cart.length} item${cart.length > 1 ? 's' : ''} in your cart
      </div>
      ${itemsHTML}
      <div style="margin-top:1.5rem;">
        <a href="/products.html" style="font-size:0.875rem;color:var(--primary);font-weight:600;text-decoration:none;">← Continue Shopping</a>
      </div>
    </div>
    <div>
      <div class="summary-box">
        <div class="summary-title">Order Summary</div>
        <div class="summary-row"><span>Subtotal (${cart.length} items)</span><strong>$${sub.toFixed(2)}</strong></div>
        <div class="summary-row"><span>Shipping</span><strong>${shipping === 0 ? '<span style="color:var(--green)">FREE</span>' : '$' + shipping.toFixed(2)}</strong></div>
        <div class="summary-row"><span>Estimated Tax</span><strong>$${tax.toFixed(2)}</strong></div>
        ${sub < 50 ? `<div style="background:#eff6ff;border-radius:8px;padding:0.75rem;font-size:0.8rem;color:var(--primary);margin:0.5rem 0">Add <strong>$${(50 - sub).toFixed(2)}</strong> more for free shipping!</div>` : ''}
        <hr class="summary-divider">
        <div class="summary-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
        <button class="btn-primary btn-large" style="width:100%;justify-content:center;margin-bottom:1rem;" onclick="alert('Checkout coming soon!')">
          <i data-lucide="lock" style="width:16px;height:16px"></i> Secure Checkout
        </button>
        <div style="text-align:center;font-size:0.75rem;color:var(--text-muted);">
          🔒 SSL encrypted · Free 30-day returns
        </div>
        <hr class="summary-divider">
        <div style="font-size:0.75rem;color:var(--text-muted);text-align:center;">
          <div style="margin-bottom:0.5rem;font-weight:600;">Accepted Payments</div>
          <div style="display:flex;justify-content:center;gap:0.5rem;font-size:0.875rem;">💳 Visa &nbsp;·&nbsp; Mastercard &nbsp;·&nbsp; Apple Pay &nbsp;·&nbsp; Momo</div>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();
}

window.updateQty = (id, q) => { if (q >= 1) { cartStore.updateQuantity(id, q); render(); } };
window.removeItem = id => { cartStore.removeFromCart(id); render(); };

document.addEventListener('DOMContentLoaded', render);
