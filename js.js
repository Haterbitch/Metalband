/* =====================================================
   KATLA – js.js
   ===================================================== */

/* 1. SLIDE EFFEKT PÅ FORSIDEN */
const slideBoxes = document.querySelectorAll('.slideBox');

function checkSections() {
    const checkHeight = (window.innerHeight / 5) * 4;

    slideBoxes.forEach((box) => {
        const sectionTop = box.parentElement.getBoundingClientRect().top;

        if (sectionTop < checkHeight) {
            box.classList.add('show');
        } else {
            box.classList.remove('show');
        }
    });
}

window.addEventListener('scroll', checkSections);
window.addEventListener('load', checkSections);
checkSections();

/* 2. BURGERMENU */
const burger = document.querySelector('.burger');
const mainNav = document.querySelector('.site-header .nav');
burger?.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
});
mainNav?.addEventListener('click', e => { if (e.target.tagName === 'A') mainNav.classList.remove('open'); });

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

/* 7. BLACK MARKET HORISONTAL SLIDER (Forsiden) */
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

/* 9. PRODUKT KARRUSEL & MODAL */
function setupCarousel(box, imageList, startIndex = 0) {
    box.querySelectorAll('.c-arrow, .c-dots').forEach(el => el.remove());

    let img = box.querySelector('img');
    if (!img) {
        img = document.createElement('img');
        box.appendChild(img);
    }

    let index = startIndex;
    img.src = encodeURI(imageList[index]);
    box.dataset.currentIndex = index;

    if (imageList.length <= 1) return;

    const prevArrow = document.createElement('button');
    prevArrow.type = 'button';
    prevArrow.className = 'c-arrow c-prev';
    prevArrow.setAttribute('aria-label', 'Forrige billede');
    prevArrow.innerHTML = '&#10094;';

    const nextArrow = document.createElement('button');
    nextArrow.type = 'button';
    nextArrow.className = 'c-arrow c-next';
    nextArrow.setAttribute('aria-label', 'Næste billede');
    nextArrow.innerHTML = '&#10095;';

    const dotsWrap = document.createElement('div');
    dotsWrap.className = 'c-dots';

    const dots = imageList.map((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'c-dot' + (i === index ? ' active' : '');
        dot.setAttribute('aria-label', `Billede ${i + 1}`);
        dot.addEventListener('click', e => {
            e.stopPropagation();
            goTo(i);
        });
        dotsWrap.appendChild(dot);
        return dot;
    });

    function goTo(newIndex) {
        index = (newIndex + imageList.length) % imageList.length;
        img.src = encodeURI(imageList[index]);
        box.dataset.currentIndex = index;
        dots.forEach((d, i) => d.classList.toggle('active', i === index));
    }

    prevArrow.addEventListener('click', e => {
        e.stopPropagation();
        goTo(index - 1);
    });

    nextArrow.addEventListener('click', e => {
        e.stopPropagation();
        goTo(index + 1);
    });

    box.append(prevArrow, nextArrow, dotsWrap);
}

document.querySelectorAll('.product-grid .product').forEach(card => {
    const rawImages = card.dataset.images || '';
    const imageList = rawImages.split(',').map(s => s.trim()).filter(Boolean);
    const box = card.querySelector('.carousel-box');
    if (box && imageList.length) {
        setupCarousel(box, imageList, 0);
    }
});

const productModal = document.getElementById('productModal');
let activeModalProduct = null;

if (productModal) {
    const modalCarousel = document.getElementById('modalCarousel');
    const modalTitle = document.getElementById('modalTitle');
    const modalPrice = document.getElementById('modalPrice');
    const modalDesc = document.getElementById('modalDesc');
    const modalSizes = document.getElementById('modalSizes');
    const modalAddBtn = productModal.querySelector('.modal-add-btn');
    const modalCloseBtn = productModal.querySelector('.modal-close');

    document.querySelectorAll('.product-grid .product').forEach(card => {
        card.addEventListener('click', e => {
            if (e.target.closest('button')) return;

            activeModalProduct = card.dataset;
            const rawImages = card.dataset.images || '';
            const imageList = rawImages.split(',').map(s => s.trim()).filter(Boolean);
            const cardBox = card.querySelector('.carousel-box');
            const currentIndex = parseInt(cardBox?.dataset.currentIndex || '0', 10);

            if (imageList.length) {
                setupCarousel(modalCarousel, imageList, currentIndex);
            }

            modalTitle.textContent = card.dataset.name || '';
            modalPrice.textContent = card.dataset.price + ' Kr';
            modalDesc.textContent = card.dataset.desc || '';

            const cardSizes = card.querySelector('.sizes');
            modalSizes.innerHTML = cardSizes ? cardSizes.innerHTML : '';
            modalSizes.style.display = cardSizes ? 'flex' : 'none';

            productModal.classList.add('open');
            productModal.setAttribute('aria-hidden', 'false');
        });
    });

    modalAddBtn.addEventListener('click', () => {
        if (!activeModalProduct) return;
        const hasSizes = modalSizes.querySelector('.size-btn');
        const selectedSize = modalSizes.querySelector('.size-btn.selected')?.textContent || '';

        if (hasSizes && !selectedSize) {
            return toast('Vælg først en størrelse');
        }

        addItem(activeModalProduct.id, activeModalProduct.name, +activeModalProduct.price, selectedSize);
        toast(activeModalProduct.name + ' lagt i kurven');
        closeProductModal();
    });

    function closeProductModal() {
        productModal.classList.remove('open');
        productModal.setAttribute('aria-hidden', 'true');
    }

    modalCloseBtn.addEventListener('click', closeProductModal);
    productModal.addEventListener('click', e => {
        if (e.target === productModal) closeProductModal();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && productModal.classList.contains('open')) closeProductModal();
    });
}

renderCart();