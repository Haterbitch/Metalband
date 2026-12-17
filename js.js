/* =====================================================
   KATLA – js.js
   ===================================================== */

/* 1. SLIDE-IN EFFEKT PÅ FORSIDEN (Får sektioner til at glide ind når man scroller) */
const slideBoxes = document.querySelectorAll('.slideBox');

function checkSections() {
    const triggerHeight = (window.innerHeight / 5) * 4;

    slideBoxes.forEach(box => {
        const sectionTop = box.parentElement.getBoundingClientRect().top;
        box.classList.toggle('show', sectionTop < triggerHeight);
    });
}

window.addEventListener('scroll', checkSections);
window.addEventListener('load', checkSections);


/* 2. BURGERMENU PÅ MOBIL (Åbner og lukker mobilmenuen) */
const burger = document.querySelector('.burger');
const mainNav = document.querySelector('.site-header .nav');

burger?.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    burger.setAttribute('aria-expanded', isOpen);
});

mainNav?.addEventListener('click', e => {
    if (e.target.tagName === 'A') mainNav.classList.remove('open');
});


/* 3. KOSMETISK KURV, STØRRELSER & SHOP-FILTER */
document.addEventListener('click', e => {
    const target = e.target;

    // Åbner og lukker det kosmetiske kurv-panel
    if (target.closest('.cart-btn')) document.body.classList.add('cart-open');
    if (target.closest('.cart-close') || target.classList.contains('overlay')) {
        document.body.classList.remove('cart-open');
    }

    // Marker valgt tøjstørrelse med rød baggrund
    if (target.classList.contains('size-btn')) {
        target.parentElement.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('selected'));
        target.classList.add('selected');
    }

    // Filtrerer varer på shop.html (Alle, Tøj, Musik, Alt til vesten, Andet)
    if (target.closest('.filters button')) {
        const category = target.dataset.filter;
        document.querySelectorAll('.filters button').forEach(btn => btn.classList.toggle('active', btn === target));
        document.querySelectorAll('.product[data-cat]').forEach(product => {
            product.classList.toggle('hidden', category !== 'alle' && product.dataset.cat !== category);
        });
    }
});

// Forhindrer Tour T-shirt formularen i at genindlæse siden ved klik på bestil
document.querySelectorAll('.tour-form').forEach(form => {
    form.addEventListener('submit', e => e.preventDefault());
});


/* 4. HORISONTAL SLIDER PÅ FORSIDEN (Ruller produktkortene til venstre/højre) */
const marketSlider = document.getElementById('marketSlider');
const prevSliderBtn = document.querySelector('.slider-btn.prev');
const nextSliderBtn = document.querySelector('.slider-btn.next');

if (marketSlider && prevSliderBtn && nextSliderBtn) {
    nextSliderBtn.addEventListener('click', () => {
        const step = marketSlider.querySelector('.product').offsetWidth + 24;
        marketSlider.scrollBy({ left: step, behavior: 'smooth' });
    });

    prevSliderBtn.addEventListener('click', () => {
        const step = marketSlider.querySelector('.product').offsetWidth + 24;
        marketSlider.scrollBy({ left: -step, behavior: 'smooth' });
    });
}


/* 5. ÅRSTALSFANER PÅ LIVE-SIDEN (Folder 2027 og 2028 ind og ud) */
document.querySelectorAll('.year-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
        const accordion = btn.parentElement;
        const isOpen = accordion.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen);
    });
});


/* 6. BILLEDKARRUSEL & POP-UP MODAL (Virker både på forside-slider og shop.html) */
function setupCarousel(box, imageList, startIndex = 0) {
    box.querySelectorAll('.c-arrow, .c-dots').forEach(el => el.remove());

    const img = box.querySelector('img');
    if (!img) return;

    let index = startIndex;
    img.src = encodeURI(imageList[index]);
    box.dataset.currentIndex = index;

    if (imageList.length <= 1) return;

    // Opretter venstre og højre pil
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

    // Opretter prikker i bunden af billedet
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

        const video = box.querySelector('video');
        if (video) {
            video.classList.toggle('hidden', index !== 0);
        }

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

// Sætter karrusel og pop-up modal op på alle produktkort (både forside og shop)
const productModal = document.getElementById('productModal');

document.querySelectorAll('.product').forEach(card => {
    const rawImages = card.dataset.images || '';
    const imageList = rawImages.split(',').map(s => s.trim()).filter(Boolean);
    const box = card.querySelector('.carousel-box');

    if (box && imageList.length) {
        setupCarousel(box, imageList, 0);
    }

    // Åbner det store produktvindue ved klik på kortet (undtagen klik på knapper)
    card.addEventListener('click', e => {
        if (e.target.closest('button') || !productModal) return;

        const modalCarousel = document.getElementById('modalCarousel');
        const currentIndex = parseInt(box?.dataset.currentIndex || '0', 10);

        if (imageList.length) {
            setupCarousel(modalCarousel, imageList, currentIndex);
        }

        document.getElementById('modalTitle').textContent = card.dataset.name || '';
        document.getElementById('modalPrice').textContent = card.dataset.price + ' Kr';
        document.getElementById('modalDesc').textContent = card.dataset.desc || '';

        const cardSizes = card.querySelector('.sizes');
        const modalSizes = document.getElementById('modalSizes');
        modalSizes.innerHTML = cardSizes ? cardSizes.innerHTML : '';
        modalSizes.style.display = cardSizes ? 'flex' : 'none';

        productModal.classList.add('open');
        productModal.setAttribute('aria-hidden', 'false');
    });
});

// Lukker pop-up modalen på kryds, klik udenfor eller Escape-tasten
if (productModal) {
    const closeModal = () => {
        productModal.classList.remove('open');
        productModal.setAttribute('aria-hidden', 'true');
    };

    productModal.querySelector('.modal-close')?.addEventListener('click', closeModal);
    productModal.addEventListener('click', e => {
        if (e.target === productModal) closeModal();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && productModal.classList.contains('open')) closeModal();
    });
}


/* 7. 360 GRADERS TOUR T-SHIRT (Skifter mellem de 27 billeder når man trækker) */
const spinBox = document.getElementById('tourSpin');
const spinImg = document.getElementById('tourSpinImg');

if (spinBox && spinImg) {
    const folder = spinBox.dataset.folder;
    const total = parseInt(spinBox.dataset.total, 10) || 27;
    let currentFrame = 1;
    let isDragging = false;
    let startX = 0;

    // Forudindlæser alle 27 billeder så rotationen glider uden hak
    for (let i = 1; i <= total; i++) {
        const preload = new Image();
        preload.src = `${folder}/${i}.jpg`;
    }

    const updateFrame = step => {
        currentFrame = ((currentFrame - 1 + step) % total + total) % total + 1;
        spinImg.src = `${folder}/${currentFrame}.jpg`;
    };

    // Træk med mus på computer
    spinBox.addEventListener('mousedown', e => {
        isDragging = true;
        startX = e.clientX;
    });

    window.addEventListener('mousemove', e => {
        if (!isDragging) return;
        const diff = e.clientX - startX;
        if (Math.abs(diff) >= 10) {
            updateFrame(diff > 0 ? 1 : -1);
            startX = e.clientX;
        }
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
    });

    // Swipe med finger på mobil og tablet
    spinBox.addEventListener('touchstart', e => {
        isDragging = true;
        startX = e.touches[0].clientX;
    }, { passive: true });

    spinBox.addEventListener('touchmove', e => {
        if (!isDragging) return;
        const diff = e.touches[0].clientX - startX;
        if (Math.abs(diff) >= 10) {
            updateFrame(diff > 0 ? 1 : -1);
            startX = e.touches[0].clientX;
        }
    }, { passive: true });

    spinBox.addEventListener('touchend', () => {
        isDragging = false;
    });
}