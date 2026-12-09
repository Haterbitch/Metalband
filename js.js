/* =====================================================
   KATLA – script.js
   ===================================================== */

/* 1. BURGERMENU */
const burger = document.querySelector('.burger');
const mainNav = document.querySelector('.site-header .nav');
burger?.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
});
mainNav?.addEventListener('click', e => { if (e.target.tagName === 'A') mainNav.classList.remove('open'); });

/* 2. PARALLAX */
const PARALLAX_STYRKE = 3;
const RESPEKTER_REDUCERET_BEVÆGELSE = true;
const pItems = [...document.querySelectorAll('[data-speed]')];
const reduceMotion = RESPEKTER_REDUCERET_BEVÆGELSE && matchMedia('(prefers-reduced-motion: reduce)').matches;
let ticking = false;

function parallax() {
    ticking = false;
    if (reduceMotion) return;
    const prog = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    document.documentElement.style.setProperty('--paper-y', ((0.5 - prog) * 0.26 * innerHeight).toFixed(1) + 'px');
    const factor = (innerWidth < 768 ? 0.4 : 1) * PARALLAX_STYRKE;
    pItems.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -400 || r.top > innerHeight + 400) return;
        const offset = Math.max(-innerHeight, Math.min(innerHeight, r.top + r.height / 2 - innerHeight / 2));
        el.style.transform = `translate3d(0,${(-offset * el.dataset.speed * factor).toFixed(1)}px,0)`;
    });
}
function requestParallax() { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }
addEventListener('scroll', requestParallax, { passive: true });
addEventListener('resize', requestParallax);
addEventListener('load', parallax);
parallax();

/* 3. INDKØBSKURV */
let cart = [];
try { cart = JSON.parse(localStorage.getItem('katlaCart')) || []; } catch (e) {}
const kr = n => n.toLocaleString('da-DK') + ' kr';

function addItem(id, name, price, variant = '') {
    const item = cart.find(i => i.id === id && i.variant === variant);
    item ? item.qty++ : cart.push({ id, name, price, variant, qty: 1 });
    saveCart();
}
function changeQty(id, variant, delta) {
    const item = cart.find(i => i.id === id && i.variant === variant);
    if (!item) return;
    item.qty += delta;
    cart = cart.filter(i => i.qty > 0);
    saveCart();
}
function saveCart() {
    try { localStorage.setItem('katlaCart', JSON.stringify(cart)); } catch (e) {}
    renderCart();
}
function renderCart() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const total = cart.reduce((s, i) => s + i.qty * i.price, 0);
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = count);
    const list = document.querySelector('.cart-items');
    if (list) {
        list.innerHTML = cart.length ? cart.map(i => `
      <li class="cart-item">
        <strong>${i.name}</strong><span>${kr(i.qty * i.price)}</span>
        <small>${i.variant}</small>
        <span>
          <button class="qty-btn" data-cart="-1" data-id="${i.id}" data-variant="${i.variant}" aria-label="Fjern en">−</button>
          ${i.qty}
          <button class="qty-btn" data-cart="1" data-id="${i.id}" data-variant="${i.variant}" aria-label="Tilføj en">+</button>
        </span>
      </li>`).join('') : '<li>Din kurv er tom.</li>';
    }
    const totalEl = document.querySelector('.cart-total-value');
    if (totalEl) totalEl.textContent = kr(total);
    document.querySelectorAll('.product').forEach(p => {
        const q = p.querySelector('.qty');
        if (q) q.textContent = cart.filter(i => i.id === p.dataset.id).reduce((s, i) => s + i.qty, 0);
    });
}
function toast(msg) {
    const t = document.querySelector('.toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
}
const toggleCart = open => document.body.classList.toggle('cart-open', open);

/* 4. KLIK-HÅNDTERING */
document.addEventListener('click', e => {
    const t = e.target;

    if (t.closest('.cart-btn')) return toggleCart(true);
    if (t.closest('.cart-close') || t.classList.contains('overlay')) return toggleCart(false);

    if (t.dataset.cart) return changeQty(t.dataset.id, t.dataset.variant, +t.dataset.cart);

    if (t.classList.contains('size-btn')) {
        t.parentElement.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
        return t.classList.add('selected');
    }

    const card = t.closest('.product');
    if (card && t.closest('.qty-plus, .add-to-cart, .qty-minus')) {
        const hasSizes = card.querySelector('.size-btn');
        const size = card.querySelector('.size-btn.selected')?.textContent || '';
        if (hasSizes && !size) return toast('Vælg først en størrelse');
        const { id, name, price } = card.dataset;
        if (t.closest('.qty-minus')) return changeQty(id, size, -1);
        addItem(id, name, +price, size);
        toast(name + ' lagt i kurven');
    }

    /* 5. SHOP-FILTER */
    if (t.closest('.filters button')) {
        const cat = t.dataset.filter;
        document.querySelectorAll('.filters button').forEach(b => b.classList.toggle('active', b === t));
        document.querySelectorAll('.product[data-cat]').forEach(p =>
            p.classList.toggle('hidden', cat !== 'alle' && p.dataset.cat !== cat));
    }

    if (t.closest('.checkout')) alert('Her kobler du din betaling på (fx MobilePay/Stripe).');
});

/* 6. TOUR T-SHIRT */
document.querySelectorAll('.tour-form').forEach(form => {
    form.addEventListener('submit', e => {
        e.preventDefault();
        const size = form.querySelector('.tour-size').value;
        const concert = form.querySelector('.tour-concert').value;
        if (!size || !concert) return toast('Vælg størrelse og koncert');
        addItem('tour-shirt', 'Limited Tour T-shirt', 250, `${size} · hentes: ${concert}`);
        toast('Tour t-shirt lagt i kurven');
    });
});

/* 7. BLACK MARKET HORISONTAL SLIDER (Desktop knapper) */
const marketSlider = document.getElementById('marketSlider');
const prevBtn = document.querySelector('.slider-btn.prev');
const nextBtn = document.querySelector('.slider-btn.next');

if (marketSlider && prevBtn && nextBtn) {
    nextBtn.addEventListener('click', () => {
        const cardWidth = marketSlider.querySelector('.product').offsetWidth + 24;
        marketSlider.scrollBy({ left: cardWidth, behavior: 'smooth' });
    });

    prevBtn.addEventListener('click', () => {
        const cardWidth = marketSlider.querySelector('.product').offsetWidth + 24;
        marketSlider.scrollBy({ left: -cardWidth, behavior: 'smooth' });
    });
}

/* 8. LIVE ÅRSTALSFANER (Accordions) */
document.querySelectorAll('.year-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
        const accordion = btn.parentElement;
        const isOpen = accordion.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen);
    });
});

renderCart();