document.addEventListener('DOMContentLoaded', () => {
    // ================= STATE =================
    let cart = [];
    let wishlist = new Set();

    // ================= ELEMENTS =================
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    const searchBtn = document.getElementById('search-btn');
    const searchBar = document.getElementById('search-bar');
    const searchInput = document.getElementById('search-input');
    const searchSubmit = document.getElementById('search-submit');
    const searchClose = document.getElementById('search-close');

    const cartBtn = document.getElementById('cart-btn');
    const cartDrawer = document.getElementById('cart-drawer');
    const closeCartBtn = document.getElementById('close-cart');
    const drawerBackdrop = document.getElementById('drawer-backdrop');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCountBadge = document.getElementById('cart-count');

    const promoStatusBanner = document.getElementById('promo-status-banner');
    const summaryQty = document.getElementById('summary-qty');
    const summarySubtotal = document.getElementById('summary-subtotal');
    const discountRow = document.getElementById('discount-row');
    const summaryDiscount = document.getElementById('summary-discount');
    const summaryTotal = document.getElementById('summary-total');
    const checkoutBtn = document.getElementById('checkout-btn');

    const wishlistBtn = document.getElementById('wishlist-btn');
    const wishlistCountBadge = document.getElementById('wishlist-count');
    const wishlistToggles = document.querySelectorAll('.wishlist-toggle');

    const accountBtn = document.getElementById('account-btn');
    const infoModal = document.getElementById('info-modal');
    const modalClose = document.getElementById('modal-close');
    const loginForm = document.getElementById('login-form');

    const addCartButtons = document.querySelectorAll('.btn-add-cart');
    const promoBundleBtn = document.getElementById('promo-bundle-btn');
    const toast = document.getElementById('toast');

    // ================= TOAST NOTIFICATION =================
    let toastTimer;
    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2800);
    }

    // ================= MOBILE MENU =================
    mobileMenuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('open');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            navMenu.classList.remove('open');
        });
    });

    // ================= SEARCH BAR =================
    searchBtn.addEventListener('click', () => {
        searchBar.classList.toggle('open');
        if (searchBar.classList.contains('open')) {
            searchInput.focus();
        }
    });

    searchClose.addEventListener('click', () => {
        searchBar.classList.remove('open');
        searchInput.value = '';
        filterProducts('');
    });

    function filterProducts(keyword) {
        const term = keyword.trim().toLowerCase();
        const cards = document.querySelectorAll('.product-card');
        let found = 0;

        cards.forEach(card => {
            const name = card.dataset.name.toLowerCase();
            const text = card.textContent.toLowerCase();
            if (name.includes(term) || text.includes(term)) {
                card.style.display = 'block';
                found++;
            } else {
                card.style.display = 'none';
            }
        });

        if (term && found === 0) {
            showToast('ไม่พบสินค้าที่ค้นหา');
        }
    }

    searchInput.addEventListener('input', (e) => {
        filterProducts(e.target.value);
    });

    searchSubmit.addEventListener('click', () => {
        filterProducts(searchInput.value);
        document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
    });

    // ================= CART DRAWER =================
    function openCart() {
        cartDrawer.classList.add('open');
        drawerBackdrop.classList.add('open');
    }

    function closeCart() {
        cartDrawer.classList.remove('open');
        drawerBackdrop.classList.remove('open');
    }

    cartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    drawerBackdrop.addEventListener('click', closeCart);

    function addToCart(product) {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ ...product, qty: 1 });
        }
        renderCart();
        showToast(`เพิ่ม "${product.name}" ลงตะกร้าแล้ว`);
    }

    addCartButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const product = {
                id: btn.dataset.id,
                name: btn.dataset.name,
                price: Number(btn.dataset.price),
                img: btn.dataset.img
            };
            addToCart(product);
        });
    });

    // ปุ่มโปรโมชั่น: จับคู่ 2 ชิ้นสุดคุ้ม (Relax Fit Shirt + Everyday Basic Tee)
    promoBundleBtn.addEventListener('click', () => {
        addToCart({
            id: 'p01',
            name: 'Relax Fit Shirt',
            price: 450,
            img: 'images/product-01.jpg'
        });
        addToCart({
            id: 'p02',
            name: 'Everyday Basic Tee',
            price: 390,
            img: 'images/product-02.jpg'
        });
        openCart();
    });

    function renderCart() {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

        // เงื่อนไขโปรโมชั่น: ซื้อ 2 ชิ้นขึ้นไป ลดทันที 10% จากยอดรวม
        const isPromoEligible = totalQty >= 2;
        const discount = isPromoEligible ? Math.round(subtotal * 0.10) : 0;
        const finalTotal = subtotal - discount;

        cartCountBadge.textContent = totalQty;
        summaryQty.textContent = `${totalQty} ชิ้น`;
        summarySubtotal.textContent = `${subtotal.toLocaleString()} บาท`;
        summaryTotal.textContent = `${finalTotal.toLocaleString()} บาท`;

        if (isPromoEligible) {
            promoStatusBanner.textContent = 'ใช้สิทธิ์โปรโมชั่น ซื้อ 2 ชิ้น ลดทันที 10% เรียบร้อยแล้ว!';
            promoStatusBanner.classList.add('applied');
            discountRow.style.display = 'flex';
            summaryDiscount.textContent = `-${discount.toLocaleString()} บาท`;
        } else {
            const needed = 2 - totalQty;
            promoStatusBanner.textContent = `เพิ่มสินค้าอีก ${needed} ชิ้น เพื่อรับส่วนลดทันที 10%!`;
            promoStatusBanner.classList.remove('applied');
            discountRow.style.display = 'none';
        }

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-msg">ยังไม่มีสินค้าในตะกร้า</p>';
            return;
        }

        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">${item.price.toLocaleString()} บาท / ชิ้น</p>
                    <div class="qty-controls">
                        <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}">-</button>
                        <span>${item.qty}</span>
                        <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
                        <button type="button" class="remove-item" data-action="remove" data-id="${item.id}">ลบ</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    cartItemsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        const id = btn.dataset.id;
        const action = btn.dataset.action;
        const index = cart.findIndex(item => item.id === id);
        if (index === -1) return;

        if (action === 'inc') {
            cart[index].qty += 1;
        } else if (action === 'dec') {
            cart[index].qty -= 1;
            if (cart[index].qty <= 0) cart.splice(index, 1);
        } else if (action === 'remove') {
            cart.splice(index, 1);
        }

        renderCart();
    });

    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showToast('กรุณาเลือกสินค้าลงตะกร้าก่อนสั่งซื้อ');
            return;
        }
        showToast('ขอบคุณที่สั่งซื้อกับ CASUAL COMFORT! ระบบกำลังดำเนินการ');
        cart = [];
        renderCart();
        closeCart();
    });

    // ================= WISHLIST =================
    wishlistToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const id = toggle.dataset.id;
            if (wishlist.has(id)) {
                wishlist.delete(id);
                toggle.classList.remove('active');
                showToast('นำออกจากรายการโปรดแล้ว');
            } else {
                wishlist.add(id);
                toggle.classList.add('active');
                showToast('บันทึกในรายการโปรดแล้ว');
            }
            wishlistCountBadge.textContent = wishlist.size;
        });
    });

    wishlistBtn.addEventListener('click', () => {
        showToast(`คุณมีสินค้าในรายการโปรด ${wishlist.size} รายการ`);
    });

    // ================= ACCOUNT MODAL =================
    accountBtn.addEventListener('click', () => {
        infoModal.classList.add('open');
    });

    modalClose.addEventListener('click', () => {
        infoModal.classList.remove('open');
    });

    infoModal.addEventListener('click', (e) => {
        if (e.target === infoModal) {
            infoModal.classList.remove('open');
        }
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        infoModal.classList.remove('open');
        showToast('เข้าสู่ระบบสำเร็จ ยินดีต้อนรับสู่ CASUAL COMFORT');
        loginForm.reset();
    });
});