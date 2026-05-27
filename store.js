export const cartStore = {
  KEY: 'shopsail-cart',
  getCart()  { return JSON.parse(localStorage.getItem(this.KEY)) || []; },
  saveCart(c){ localStorage.setItem(this.KEY, JSON.stringify(c)); },
  addToCart(product, quantity = 1) {
    const cart = this.getCart();
    const ex = cart.find(i => i.id === product.id);
    if (ex) ex.quantity += quantity;
    else cart.push({ ...product, quantity });
    this.saveCart(cart);
    this.updateBadge();
    this._toast(`"${product.title.slice(0,28)}..." added to cart`);
  },
  removeFromCart(id) {
    this.saveCart(this.getCart().filter(i => i.id !== id));
    this.updateBadge();
  },
  updateQuantity(id, qty) {
    const cart = this.getCart();
    const item = cart.find(i => i.id === id);
    if (item) { item.quantity = Math.max(1, qty); this.saveCart(cart); this.updateBadge(); }
  },
  updateBadge() {
    const count = this.getCart().reduce((s, i) => s + i.quantity, 0);
    document.querySelectorAll('.cart-badge, #cartCount').forEach(b => { b.textContent = count; });
  },
  formatPrice(p) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(p); },
  _toast(msg) {
    const existing = document.querySelector('.ss-toast');
    if (existing) existing.remove();
    const t = document.createElement('div');
    t.className = 'ss-toast';
    t.style.cssText = `position:fixed;bottom:2rem;right:2rem;background:#0a0f1e;color:white;padding:0.875rem 1.25rem;border-radius:12px;font-size:0.875rem;font-weight:600;z-index:9999;display:flex;align-items:center;gap:0.5rem;box-shadow:0 8px 30px rgba(0,0,0,0.2);animation:slideInRight 0.3s ease;max-width:320px;`;
    t.innerHTML = `<span style="background:#10b981;color:white;width:20px;height:20px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;flex-shrink:0">✓</span>${msg}`;
    document.head.insertAdjacentHTML('beforeend', `<style>@keyframes slideInRight{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}</style>`);
    document.body.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity 0.3s'; setTimeout(() => t.remove(), 300); }, 2800);
  }
};
