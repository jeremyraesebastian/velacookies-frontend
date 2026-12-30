console.log("Velacookies website loaded!");

/* =========================
   CONFIG
   ========================= */

const API_BASE = "https://velacookies-production-d6e05223.up.railway.app";


/* =========================
   HERO IMAGE SLIDER
   ========================= */

const heroImages = [
    { src: "images/lotushero.jpeg", alt: "Vela Lotus Biscoff" },
    { src: "images/strawhero.jpeg", alt: "Scoopable Strawberry Nutella" },
    { src: "images/butterhero.jpeg", alt: "Butter Cookies" },
    { src: "images/nutthero.jpeg", alt: "Nutella Cookies" },
    { src: "images/chocohero.jpeg", alt: "Velaclassic Chocochip" },
    { src: "images/lotuscream.jpeg", alt: "Lotus Cream Cookies" }
];

const heroImageContainer = document.querySelector(".hero-image");
const heroImage = document.getElementById("hero-slider-image");
const dotsContainer = document.getElementById("hero-dots");

let currentSlide = 0;
let sliderInterval;
let startX = 0;
let isDragging = false;
let isAnimating = false;

heroImages.forEach((item) => {
    const image = new Image();
    image.src = item.src;
});

const nextImage = document.createElement("img");
nextImage.className = "hero-slider-next";
if (heroImageContainer && dotsContainer) {
    heroImageContainer.insertBefore(nextImage, dotsContainer);
}

if (dotsContainer) {
    dotsContainer.innerHTML = "";
    heroImages.forEach((_, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "hero-dot" + (index === 0 ? " active" : "");
        dot.setAttribute("aria-label", `Tampilkan gambar produk ${index + 1}`);

        dot.addEventListener("click", () => {
            if (isAnimating || index === currentSlide) return;
            stopSlider();
            showSlide(index, index > currentSlide ? "next" : "prev");
        });

        dotsContainer.appendChild(dot);
    });
}

function updateDots() {
    const dots = document.querySelectorAll(".hero-dot");
    dots.forEach((dot, index) => {
        dot.classList.toggle("active", index === currentSlide);
    });
}

function showSlide(index, direction = "next") {
    if (!heroImage || isAnimating || index === currentSlide) return;
    isAnimating = true;

    nextImage.src = heroImages[index].src;
    nextImage.alt = heroImages[index].alt;

    const startPos = direction === "next" ? "100%" : "-100%";
    const exitPos = direction === "next" ? "-100%" : "100%";

    nextImage.style.transition = "none";
    nextImage.style.transform = `translateX(${startPos})`;
    nextImage.style.opacity = "1";

    void nextImage.offsetWidth;

    nextImage.style.transition = "transform 0.5s ease-in-out";
    heroImage.style.transition = "transform 0.5s ease-in-out";

    heroImage.style.transform = `translateX(${exitPos})`;
    nextImage.style.transform = "translateX(0)";

    setTimeout(() => {
        currentSlide = index;
        heroImage.style.transition = "none";
        heroImage.src = heroImages[currentSlide].src;
        heroImage.alt = heroImages[currentSlide].alt;
        heroImage.style.transform = "translateX(0)";
        nextImage.style.opacity = "0";

        updateDots();
        isAnimating = false;
        restartSlider();
    }, 500);
}

function nextSlide() {
    if (isAnimating) return;
    showSlide((currentSlide + 1) % heroImages.length, "next");
}

function prevSlide() {
    if (isAnimating) return;
    showSlide((currentSlide - 1 + heroImages.length) % heroImages.length, "prev");
}

if (heroImageContainer) {
    heroImageContainer.addEventListener("touchstart", (e) => {
        if (isAnimating) return;
        startX = e.touches[0].clientX;
        isDragging = true;
        stopSlider();
    }, { passive: true });

    heroImageContainer.addEventListener("touchend", (e) => {
        if (!isDragging) return;
        isDragging = false;
        handleSwipe(startX, e.changedTouches[0].clientX);
    });

    heroImageContainer.addEventListener("mousedown", (e) => {
        if (isAnimating) return;
        startX = e.clientX;
        isDragging = true;
        stopSlider();
        heroImageContainer.classList.add("is-dragging");
    });

    heroImageContainer.addEventListener("mouseup", (e) => {
        if (!isDragging) return;
        isDragging = false;
        heroImageContainer.classList.remove("is-dragging");
        handleSwipe(startX, e.clientX);
    });

    heroImageContainer.addEventListener("mouseleave", () => {
        if (!isDragging) return;
        isDragging = false;
        heroImageContainer.classList.remove("is-dragging");
        restartSlider();
    });
}

function handleSwipe(start, end) {
    const diffX = start - end;
    if (diffX > 40) nextSlide();
    else if (diffX < -40) prevSlide();
    else restartSlider();
}

function startSlider() {
    stopSlider();
    sliderInterval = setInterval(nextSlide, 4500);
}

function stopSlider() {
    clearInterval(sliderInterval);
}

function restartSlider() {
    stopSlider();
    startSlider();
}

if (heroImage) {
    heroImage.src = heroImages[0].src;
    heroImage.alt = heroImages[0].alt;
    startSlider();
}


/* =========================
   COUNTDOWN TIMER (PO STATUS)
   ========================= */

let poEndDate = null;

async function loadPOCountdown() {
    try {
        const response = await fetch(`${API_BASE}/api/po/status`);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Gagal mengambil data PO.");
        }

        if (!result.isOpen || !result.po || !result.po.tanggalTutup) {
            poEndDate = null;
            return;
        }

        poEndDate = new Date(result.po.tanggalTutup).getTime();
        updateCountdown();

    } catch (error) {
        console.error("Error loading PO countdown:", error);
    }
}

function updateCountdown() {
    const poCountdownEl = document.getElementById("po-countdown");

    if (!poEndDate) return;

    const now = new Date().getTime();
    const distance = poEndDate - now;

    if (distance < 0) {
        if (poCountdownEl) {
            poCountdownEl.innerHTML =
                "<span style='color: var(--gold); font-weight: bold;'>PO Telah Ditutup</span>";
        }
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    const elDays = document.getElementById("cd-days");
    const elHours = document.getElementById("cd-hours");
    const elMinutes = document.getElementById("cd-minutes");
    const elSeconds = document.getElementById("cd-seconds");

    if (elDays) elDays.innerText = String(days).padStart(2, "0");
    if (elHours) elHours.innerText = String(hours).padStart(2, "0");
    if (elMinutes) elMinutes.innerText = String(minutes).padStart(2, "0");
    if (elSeconds) elSeconds.innerText = String(seconds).padStart(2, "0");
}

setInterval(updateCountdown, 1000);
loadPOCountdown();


/* =========================
   PRODUCT DATA
   ========================= */

const PRODUCTS = {
    "chocochip": {
        name: "Velaclassic Chocochip",
        category: "CLASSIC",
        price: 12000,
        image: "images/chocochip.jpeg",
        description: "Klasik, lembut, penuh choco chip — teman ngemil yang nggak pernah gagal.",
        hasAddon: false,
        addons: []
    },
    "biscoff": {
        name: "Vela Lotus Biscoff",
        category: "FAVORITE",
        price: 15000,
        image: "images/biscoff.jpeg",
        description: "Lelehan Lotus Biscoff, crunchy biscuit, sejuta candu dalam satu gigitan.",
        hasAddon: false,
        addons: []
    },
    "scoopable": {
        name: "Scoopable Nutella Cookies",
        category: "SPECIAL",
        price: 28000,
        image: "images/scoopable.jpeg",
        description: "Nutella lumer dengan pilihan topping Extra Nutella atau Strawberry segar, tinggal scoop — momen self-reward kamu.",
        hasAddon: true,
        addonName: "Strawberry + Extra Nutella",
        addonPrice: 10000,
        addons: [
            { name: "Extra Nutella", price: 5000 },
            { name: "Extra Strawberry", price: 5000 },
            { name: "Strawberry + Extra Nutella", price: 10000 }
        ]
    },
    "nutella-tin": {
        name: "Cookie Nutella Tin",
        category: "PREMIUM",
        price: 80000,
        image: "images/nutella-tin.jpeg",
        description: "Giant cookie gold, jaring Nutella & strawberry — favorit untuk dinikmati bersama.",
        hasAddon: true,
        addonName: "Strawberry + Extra Nutella",
        addonPrice: 15000,
        addons: [
            { name: "Strawberry + Extra Nutella", price: 15000 }
        ]
    }
};

function formatRupiah(number) {
    return "Rp" + number.toLocaleString("id-ID");
}


/* =========================
   STOCK STATE & HELPERS
   ========================= */

let stockData = {};

async function loadStockStatus() {
    try {
        const response = await fetch(`${API_BASE}/api/stocks/status`);
        const result = await response.json();

        if (result.success && result.stocks) {
            stockData = result.stocks;
            renderStockLabels();
        }
    } catch (error) {
        console.error("Load stock status error:", error);
    }
}

function getStockInfo(key) {
    const info = stockData[key];
    if (!info) {
        return { status: "out", stock: 0 };
    }
    return info;
}

function getProductAddons(product) {
    return product && Array.isArray(product.addons) ? product.addons : [];
}

function hasAnyAvailableAddon(productId) {
    const product = PRODUCTS[productId];
    const addons = getProductAddons(product);
    if (!product || !product.hasAddon || addons.length === 0) return false;
    return addons.some((a) => getStockInfo(`${productId}||${a.name}`).status !== "out");
}

function getSelectedModalAddon(product) {
    if (!product || !product.hasAddon || !activeSelectedAddonName) return null;
    const addons = getProductAddons(product);
    return addons.find((a) => a.name === activeSelectedAddonName) || null;
}

function renderStockLabels() {
    const stockElements = document.querySelectorAll(".product-stock");

    stockElements.forEach((el) => {
        const key = el.dataset.stockKey;
        const info = getStockInfo(key);

        el.classList.remove("available", "low", "out");

        const addonAvailable = hasAnyAvailableAddon(key);

        if (info.status === "out") {
            // Polos habis
            if (addonAvailable) {
                // Addon masih ada
                el.innerText = "Ori habis — addon tersedia";
                el.classList.add("low");
            } else {
                el.innerText = "Stok habis";
                el.classList.add("out");
            }
        } else if (info.status === "low") {
            el.innerText = `Stok : ${info.stock} pcs — terbatas!`;
            el.classList.add("low");
        } else {
            el.innerText = `Stok : ${info.stock} pcs`;
            el.classList.add("available");
        }
    });

    // Update tombol Add to Cart
    const productCards = document.querySelectorAll(".product-card");

    productCards.forEach((card) => {
        const productId = card.dataset.id;
        const info = getStockInfo(productId);
        const addonAvailable = hasAnyAvailableAddon(productId);

        // Tombol disabled kalau polos DAN semua addon habis
        const allOut = info.status === "out" && !addonAvailable;

        const addBtn = card.querySelector(".add-button");
        if (addBtn) {
            if (allOut) {
                addBtn.disabled = true;
                addBtn.style.opacity = "0.4";
                addBtn.style.cursor = "not-allowed";
            } else {
                addBtn.disabled = false;
                addBtn.style.opacity = "";
                addBtn.style.cursor = "";
            }
        }
    });
}

/* =========================
   CART STATE
   ========================= */

let cart = [];

const cartCountElement = document.querySelector(".cart-count");
const cartButton = document.querySelector(".cart-button");

function updateCartBadge() {
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);

    if (cartCountElement) cartCountElement.innerText = totalQty;

    if (cartButton) {
        cartButton.classList.add("bounce");
        setTimeout(() => cartButton.classList.remove("bounce"), 350);
    }

    updateFloatingCart();
}


/* =========================
   FLOATING CART
   ========================= */

const floatingCartBtn = document.getElementById("floating-cart");
const floatingCartCountEl = document.getElementById("floating-cart-count");
const floatingCartTotalEl = document.getElementById("floating-cart-total");

function updateFloatingCart() {
    if (!floatingCartBtn) return;

    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => {
        return sum + (item.price + item.addonPrice) * item.quantity;
    }, 0);

    if (totalQty === 0) {
        floatingCartBtn.classList.remove("visible", "pulse");
        return;
    }

    if (floatingCartCountEl) {
        floatingCartCountEl.innerText = totalQty + (totalQty === 1 ? " item" : " items");
    }

    if (floatingCartTotalEl) {
        floatingCartTotalEl.innerText = formatRupiah(totalPrice);
    }

    const wasHidden = !floatingCartBtn.classList.contains("visible");
    floatingCartBtn.classList.add("visible");

    if (!wasHidden) {
        floatingCartBtn.classList.remove("pulse");
        void floatingCartBtn.offsetWidth;
        floatingCartBtn.classList.add("pulse");
    }
}

if (floatingCartBtn) {
    floatingCartBtn.addEventListener("click", openCart);
}


/* =========================
   PRODUCT MODAL
   ========================= */

const productModal = document.getElementById("product-modal");
const modalClose = document.getElementById("modal-close");
const modalImg = document.getElementById("modal-img");
const modalCategory = document.getElementById("modal-category");
const modalName = document.getElementById("modal-name");
const modalDescription = document.getElementById("modal-description");
const modalBasePrice = document.getElementById("modal-base-price");
const modalAddonWrap = document.getElementById("modal-addon-wrap");
const modalAddonOptionsEl = document.getElementById("modal-addon-options");
const qtyMinusBtn = document.getElementById("qty-minus");
const qtyPlusBtn = document.getElementById("qty-plus");
const qtyValueEl = document.getElementById("qty-value");
const modalSubtotalEl = document.getElementById("modal-subtotal");
const modalAddToCartBtn = document.getElementById("modal-add-to-cart");

let activeProductId = null;
let activeQty = 1;
let activeSelectedAddonName = "";

const addButtons = document.querySelectorAll(".add-button");

function renderModalAddonOptions(productId) {
    const product = PRODUCTS[productId];
    const addons = getProductAddons(product);
    if (!modalAddonOptionsEl) return;
    modalAddonOptionsEl.innerHTML = "";

    if (!product || !product.hasAddon || addons.length === 0) {
        if (modalAddonWrap) modalAddonWrap.hidden = true;
        activeSelectedAddonName = "";
        return;
    }

    if (modalAddonWrap) modalAddonWrap.hidden = false;

    const options = [
        {
            addonName: "",
            label: "Original (Tanpa Add-on)",
            priceDelta: 0,
            stockKey: productId
        },
        ...addons.map((a) => ({
            addonName: a.name,
            label: a.name,
            priceDelta: a.price,
            stockKey: `${productId}||${a.name}`
        }))
    ];

    const firstAvailable = options.find((opt) => getStockInfo(opt.stockKey).status !== "out");
    activeSelectedAddonName = firstAvailable ? firstAvailable.addonName : "";

    options.forEach((opt) => {
        const optStock = getStockInfo(opt.stockKey);
        const isOut = optStock.status === "out";
        const isSelected = opt.addonName === activeSelectedAddonName;

        const card = document.createElement("label");
        card.className = "addon-option-card";
        if (isSelected) card.classList.add("selected");
        if (isOut) card.classList.add("is-disabled");

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "modal-addon-option";
        radio.value = opt.addonName;
        radio.checked = isSelected;
        radio.disabled = isOut;

        radio.addEventListener("change", () => {
            if (!radio.checked) return;
            activeSelectedAddonName = opt.addonName;
            const allCards = modalAddonOptionsEl.querySelectorAll(".addon-option-card");
            allCards.forEach((c) => c.classList.remove("selected"));
            card.classList.add("selected");
            updateModalSubtotal();
        });

        const body = document.createElement("span");
        body.className = "addon-option-body";

        const top = document.createElement("span");
        top.className = "addon-option-top";

        const nameEl = document.createElement("span");
        nameEl.className = "addon-option-name";
        nameEl.textContent = opt.label;

        const priceEl = document.createElement("span");
        priceEl.className = "addon-option-price";
        priceEl.textContent = opt.priceDelta > 0
            ? `+${formatRupiah(opt.priceDelta)}`
            : "Harga dasar";

        top.appendChild(nameEl);
        top.appendChild(priceEl);

        const stockEl = document.createElement("span");
        stockEl.className = "addon-option-stock";
        if (isOut) {
            stockEl.classList.add("out");
            stockEl.textContent = "Stok habis";
        } else if (optStock.status === "low") {
            stockEl.classList.add("low");
            stockEl.textContent = `Sisa ${optStock.stock} pcs — terbatas!`;
        } else {
            stockEl.textContent = `Sisa ${optStock.stock} pcs`;
        }

        body.appendChild(top);
        body.appendChild(stockEl);

        card.appendChild(radio);
        card.appendChild(body);
        modalAddonOptionsEl.appendChild(card);
    });
}

function openProductModal(productId) {
    const product = PRODUCTS[productId];
    if (!product) return;

    activeProductId = productId;
    activeQty = 1;
    activeSelectedAddonName = "";

    modalImg.src = product.image;
    modalImg.alt = product.name;
    modalCategory.innerText = product.category;
    modalName.innerText = product.name;
    modalDescription.innerText = product.description;
    modalBasePrice.innerText = formatRupiah(product.price);
    qtyValueEl.innerText = activeQty;

    renderModalAddonOptions(productId);
    updateModalSubtotal();
    if (productModal) productModal.classList.add("active");
}

function closeProductModal() {
    if (productModal) productModal.classList.remove("active");
    activeProductId = null;
    activeSelectedAddonName = "";
}

function updateModalSubtotal() {
    const product = PRODUCTS[activeProductId];
    if (!product) return;

    const selectedAddon = getSelectedModalAddon(product);
    const unitPrice = product.price + (selectedAddon ? selectedAddon.price : 0);

    const subtotal = unitPrice * activeQty;
    modalSubtotalEl.innerText = formatRupiah(subtotal);

    const selectedStockKey = selectedAddon
        ? `${activeProductId}||${selectedAddon.name}`
        : activeProductId;
    const selInfo = getStockInfo(selectedStockKey);
    if (modalAddToCartBtn) {
        modalAddToCartBtn.disabled = selInfo.status === "out";
    }
}

addButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const card = button.closest(".product-card");
        const productId = card ? card.dataset.id : null;
        if (!productId) return;

        const info = getStockInfo(productId);
        const addonAvailable = hasAnyAvailableAddon(productId);

        // Block cuma kalau POLOS habis DAN semua addon habis (atau gak punya addon)
        if (info.status === "out" && !addonAvailable) {
            alert("Stok produk ini sedang habis. Coba lagi nanti ya!");
            return;
        }

        openProductModal(productId);
    });
});

if (modalClose) modalClose.addEventListener("click", closeProductModal);

if (productModal) {
    productModal.addEventListener("click", (e) => {
        if (e.target === productModal) closeProductModal();
    });
}

if (qtyMinusBtn) {
    qtyMinusBtn.addEventListener("click", () => {
        if (activeQty > 1) {
            activeQty--;
            qtyValueEl.innerText = activeQty;
            updateModalSubtotal();
        }
    });
}

if (qtyPlusBtn) {
    qtyPlusBtn.addEventListener("click", () => {
        activeQty++;
        qtyValueEl.innerText = activeQty;
        updateModalSubtotal();
    });
}

if (modalAddToCartBtn) {
    modalAddToCartBtn.addEventListener("click", () => {
        const product = PRODUCTS[activeProductId];
        if (!product) return;

        const selectedAddon = getSelectedModalAddon(product);
        const selectedStockKey = selectedAddon
            ? `${activeProductId}||${selectedAddon.name}`
            : activeProductId;
        if (getStockInfo(selectedStockKey).status === "out") {
            alert("Stok varian ini sedang habis. Pilih varian lain ya!");
            return;
        }

        const key = selectedAddon ? `${activeProductId}||${selectedAddon.name}` : activeProductId;

        const existing = cart.find((item) => item.key === key);

        if (existing) {
            existing.quantity += activeQty;
        } else {
            cart.push({
                key: key,
                productId: activeProductId,
                name: product.name,
                image: product.image,
                price: product.price,
                addonName: selectedAddon ? selectedAddon.name : null,
                addonPrice: selectedAddon ? selectedAddon.price : 0,
                quantity: activeQty
            });
        }

        renderCart();
        updateCartBadge();
        closeProductModal();
        openCart();
    });
}


/* =========================
   CART DRAWER
   ========================= */

const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const cartCloseBtn = document.getElementById("cart-close");
const cartItemsContainer = document.getElementById("cart-items");
const cartEmptyEl = document.getElementById("cart-empty");
const cartTotalEl = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");
const cartNoteEl = document.getElementById("cart-note");

function openCart() {
    if (cartDrawer) cartDrawer.classList.add("active");
    if (cartOverlay) cartOverlay.classList.add("active");
}

function closeCart() {
    if (cartDrawer) cartDrawer.classList.remove("active");
    if (cartOverlay) cartOverlay.classList.remove("active");
}

if (cartButton) cartButton.addEventListener("click", openCart);
if (cartCloseBtn) cartCloseBtn.addEventListener("click", closeCart);
if (cartOverlay) cartOverlay.addEventListener("click", closeCart);

function renderCart() {
    if (!cartItemsContainer) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML =
            '<p class="cart-empty" id="cart-empty">Keranjang masih kosong. Yuk pilih cookies favoritmu!</p>';
        cartTotalEl.innerText = formatRupiah(0);
        checkoutBtn.disabled = true;
        return;
    }

    let total = 0;
    let html = "";

    cart.forEach((item) => {
        const unitPrice = item.price + item.addonPrice;
        const lineSubtotal = unitPrice * item.quantity;
        total += lineSubtotal;

        html += `
            <div class="cart-item" data-key="${escapeShippingHtml(item.key)}">
                <img src="${escapeShippingHtml(item.image)}" alt="${escapeShippingHtml(item.name)}">
                <div class="cart-item-info">
                    <p class="cart-item-name">${escapeShippingHtml(item.name)}</p>
                    ${item.addonName ? `<p class="cart-item-addon">+ ${escapeShippingHtml(item.addonName)}</p>` : ""}
                    <div class="cart-item-qty">
                        <button type="button" class="cart-qty-minus">-</button>
                        <span>${Number(item.quantity) || 0}</span>
                        <button type="button" class="cart-qty-plus">+</button>
                    </div>
                </div>
                <div class="cart-item-right">
                    <strong>${formatRupiah(lineSubtotal)}</strong>
                    <button type="button" class="cart-item-remove">Hapus</button>
                </div>
            </div>
        `;
    });

    cartItemsContainer.innerHTML = html;
    cartTotalEl.innerText = formatRupiah(total);
    checkoutBtn.disabled = false;
}

if (cartItemsContainer) {
    cartItemsContainer.addEventListener("click", (e) => {
        const itemEl = e.target.closest(".cart-item");
        if (!itemEl) return;

        const key = itemEl.dataset.key;
        const item = cart.find((c) => c.key === key);
        if (!item) return;

        if (e.target.classList.contains("cart-qty-plus")) {
            item.quantity++;
        } else if (e.target.classList.contains("cart-qty-minus")) {
            item.quantity--;
            if (item.quantity <= 0) {
                cart = cart.filter((c) => c.key !== key);
            }
        } else if (e.target.classList.contains("cart-item-remove")) {
            cart = cart.filter((c) => c.key !== key);
        } else {
            return;
        }

        selectedShippingRate = null;
        availableShippingRates = [];
        renderCart();
        updateCartBadge();
    });
}

if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) return;
        closeCart();
        openCheckoutModal();
    });
}


/* =========================
   CHECKOUT & API INTEGRATION
   ========================= */

function buildOrderItemsHTML(items) {
    let html = "";

    items.forEach((item) => {
        const unitPrice = item.price + item.addonPrice;
        const lineSubtotal = unitPrice * item.quantity;

        html += `
            <div class="checkout-summary-row">
                <span class="row-name">
                    ${item.quantity}x ${item.name}
                    ${item.addonName ? `<span class="row-addon">+ ${item.addonName}</span>` : ""}
                </span>
                <span class="row-price">${formatRupiah(lineSubtotal)}</span>
            </div>
        `;
    });

    return html;
}

function calculateCartTotal(items) {
    return items.reduce((sum, item) => {
        return sum + (item.price + item.addonPrice) * item.quantity;
    }, 0);
}


/* =========================
   PAYMENT HELPERS
   ========================= */

let paymentSettings = {
    adminWaNumber: "6285117122454",
    qrisImageUrl: "/images/qris.jpeg",
    qrisOwnerName: "Vela Business"
};

let confirmationRedirectTimer = null;

async function loadPaymentSettings() {
    try {
        const response = await fetch(`${API_BASE}/api/payment-settings`);
        const result = await response.json();

        if (result.success && result.settings) {
            paymentSettings = result.settings;
        }
    } catch (error) {
        console.error("Load payment settings error:", error);
    }
}

function getSelectedPaymentMethod() {
    let selected = "cash";
    checkoutPaymentRadios.forEach((radio) => {
        if (!radio.disabled && radio.checked) selected = radio.value;
    });
    return selected;
}

function syncPaymentOptionsWithLocation(location) {
    let cashRadio = null;
    let qrisRadio = null;

    checkoutPaymentRadios.forEach((radio) => {
        if (radio.value === "cash") cashRadio = radio;
        if (radio.value === "qris") qrisRadio = radio;
    });

    const isOthers = location === "others";

    if (cashRadio) {
        cashRadio.disabled = isOthers;
        if (isOthers) {
            cashRadio.checked = false;
        }
    }

    if (isOthers && qrisRadio) {
        qrisRadio.checked = true;
    }

    if (checkoutPaymentCashOption) {
        checkoutPaymentCashOption.classList.toggle("is-disabled", isOthers);
    }

    if (checkoutPaymentCashLockNote) {
        checkoutPaymentCashLockNote.hidden = !isOthers;
    }
}

function resetPaymentField() {
    syncPaymentOptionsWithLocation(null);
    checkoutPaymentRadios.forEach((radio) => {
        radio.checked = radio.value === "cash";
    });
}

function getLocationLabel(location) {
    const map = {
        "sman1": "SMAN 1 Karawang",
        "sman5": "SMAN 5 Karawang",
        "others": "Kirim ke Alamat (Karawang & Luar Kota)"
    };
    return map[location] || "Kirim ke Alamat (Karawang & Luar Kota)";
}

function openWhatsApp(phone, message) {
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
}

function buildCashWhatsAppMessage(order) {
    const lines = [];

    /* Hitung total pcs langsung dari order.items
       (gak bergantung ke field order.totalPcs yang bisa ketinggalan) */
    const totalPcs = (order.items || []).reduce(
        (sum, item) => sum + (item.quantity || 0),
        0
    );

    lines.push("Halo Velacookies! \uD83C\uDF6A");
    lines.push("");
    lines.push("Saya mau order dengan metode COD:");
    lines.push("");
    lines.push(`Order ID: ${order.orderId}`);
    lines.push(`Nama: ${order.name}`);
    lines.push(`Total: ${formatRupiah(order.total)} (${totalPcs} pcs)`);
    lines.push(`Lokasi: ${order.locationLabel}`);
    if (order.locationDetail) {
        lines.push(`Kelas/Alamat: ${order.locationDetail}`);
    }
    if (order.referralCode) {
        lines.push(`Kode Referral: ${order.referralCode}`);
    }

    if (totalPcs >= 3) {
        const dp = Math.round(order.total * 0.5);
        lines.push("");
        lines.push(`Karena order saya \u22653 pcs, saya siap DP 50% dulu = ${formatRupiah(dp)}.`);
        lines.push("Mohon diinfo cara DP-nya ya. Terima kasih!");
    } else {
        lines.push("");
        lines.push("Mohon diinfo kapan bisa COD ya. Terima kasih!");
    }

    return lines.join("\n");
}

function clearConfirmationRedirect() {
    if (confirmationRedirectTimer) {
        clearInterval(confirmationRedirectTimer);
        confirmationRedirectTimer = null;
    }

    if (confirmationActionBtn) {
        confirmationActionBtn.disabled = false;
    }
}

function startCashRedirectCountdown(waMessage) {
    clearConfirmationRedirect();

    let secondsLeft = 2;
    const baseText = "Membuka WhatsApp...";

    if (confirmationActionBtn) {
        confirmationActionBtn.innerText = baseText;
        confirmationActionBtn.disabled = true;
    }

    confirmationRedirectTimer = setInterval(() => {
        secondsLeft--;

        if (secondsLeft <= 0) {
            clearConfirmationRedirect();
            openWhatsApp(paymentSettings.adminWaNumber, waMessage);
            return;
        }
    }, 1000);
}

function startQrisRedirectCountdown(orderId) {
    clearConfirmationRedirect();

    let secondsLeft = 3;
    const baseText = "Lanjut ke Pembayaran";

    if (confirmationActionBtn) {
        confirmationActionBtn.innerText = `${baseText} (${secondsLeft})`;
    }

    confirmationRedirectTimer = setInterval(() => {
        secondsLeft--;

        if (secondsLeft <= 0) {
            clearConfirmationRedirect();
            window.location.href = `payment.html?orderId=${orderId}`;
            return;
        }

        if (confirmationActionBtn) {
            confirmationActionBtn.innerText = `${baseText} (${secondsLeft})`;
        }
    }, 1000);
}


/* =========================
   CHECKOUT MODAL
   ========================= */

const checkoutModal = document.getElementById("checkout-modal");
const checkoutModalClose = document.getElementById("checkout-modal-close");
const checkoutSummaryItemsEl = document.getElementById("checkout-summary-items");
const checkoutSummaryTotalEl = document.getElementById("checkout-summary-total");
const checkoutNameInput = document.getElementById("checkout-name");
const checkoutWaInput = document.getElementById("checkout-wa");
const checkoutNoteInput = document.getElementById("checkout-note");
const checkoutReferralGroup = document.getElementById("checkout-referral-group");
const checkoutReferralInput = document.getElementById("checkout-referral");
const checkoutReferralError = document.getElementById("checkout-referral-error");
const checkoutNameError = document.getElementById("checkout-name-error");
const checkoutWaError = document.getElementById("checkout-wa-error");
const checkoutSubmitBtn = document.getElementById("checkout-submit");

/* LOKASI — DOM */
const checkoutLocationRadios = document.querySelectorAll('input[name="checkout-location"]');
const checkoutLocationError = document.getElementById("checkout-location-error");
const checkoutLocationDetailGroup = document.getElementById("checkout-location-detail-group");
const checkoutLocationDetailInput = document.getElementById("checkout-location-detail");
const checkoutLocationDetailError = document.getElementById("checkout-location-detail-error");

/* SHIPPING EKSPEDISI — DOM */
const checkoutAreaSearchInput = document.getElementById("checkout-area-search");
const checkoutAreaGpsBtn = document.getElementById("checkout-area-gps-btn");
const checkoutAreaClearBtn = document.getElementById("checkout-area-clear");
const checkoutAreaSelectedEl = document.getElementById("checkout-area-selected");
const checkoutAreaResultsEl = document.getElementById("checkout-area-results");
const checkoutMapSection = document.getElementById("checkout-map-section");
const checkoutUseGpsBtn = document.getElementById("checkout-use-gps-btn");
const checkoutPinMapEl = document.getElementById("checkout-pin-map");
const checkoutPinCoordsEl = document.getElementById("checkout-pin-coords");
const checkoutCourierNoteInput = document.getElementById("checkout-courier-note");
const checkoutStrawberryNoticeEl = document.getElementById("checkout-strawberry-shipping-notice");
const checkoutStrawberryRuleCopyEl = document.getElementById("checkout-strawberry-rule-copy");
const checkoutRefreshRatesBtn = document.getElementById("checkout-refresh-rates-btn");
const checkoutCourierListEl = document.getElementById("checkout-courier-list");
const checkoutShippingErrorEl = document.getElementById("checkout-shipping-error");
const checkoutPriceBreakdownEl = document.getElementById("checkout-price-breakdown");
const checkoutBreakdownItemsEl = document.getElementById("checkout-breakdown-items");
const checkoutBreakdownPackagingLabel = document.getElementById("checkout-breakdown-packaging-label");
const checkoutBreakdownPackagingEl = document.getElementById("checkout-breakdown-packaging");
const checkoutBreakdownShippingLabel = document.getElementById("checkout-breakdown-shipping-label");
const checkoutBreakdownShippingEl = document.getElementById("checkout-breakdown-shipping");
const checkoutBreakdownGrandEl = document.getElementById("checkout-breakdown-grand");

/* KELAS SEKOLAH — DOM */
const checkoutSchoolClassGroup = document.getElementById("checkout-school-class-group");
const checkoutGradePills = document.querySelectorAll(".grade-pill");
const checkoutSchoolClassDetailInput = document.getElementById("checkout-school-class-detail");
const checkoutSchoolClassError = document.getElementById("checkout-school-class-error");
let selectedGrade = null;

/* SHIPPING EKSPEDISI — STATE */
let selectedShippingArea = null;
let selectedDestLat = null;
let selectedDestLng = null;
let availableShippingRates = [];
let selectedShippingRate = null;
let areaSearchTimer = null;
let areaSearchSeq = 0;
let rateFetchSeq = 0;
let reverseAreaSeq = 0;
let areaCoordRefineSeq = 0;
let currentPinSource = "area";
let checkoutLeafletPromise = null;
let checkoutLeafletMap = null;
let checkoutLeafletMarker = null;

/* PAYMENT — DOM */
const checkoutPaymentRadios = document.querySelectorAll('input[name="checkout-payment"]');
const checkoutPaymentCashOption = document.getElementById("checkout-payment-cash-option");
const checkoutPaymentCashLockNote = document.getElementById("checkout-payment-cash-lock-note");
const checkoutPaymentError = document.getElementById("checkout-payment-error");

/* ANTI DOUBLE-ORDER STATE */
let isSubmittingOrder = false;
let currentCheckoutIdempotencyKey = null;

function escapeShippingHtml(str) {
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function cartHasFreshStrawberry() {
    return Array.isArray(cart) && cart.some((item) => {
        const addon = String(item && item.addonName ? item.addonName : "").toLowerCase();
        return addon.includes("strawberry");
    });
}

function refreshStrawberryNoticeFromCart(serverOverrideText = "", hideForKarawang = false) {
    if (!checkoutStrawberryNoticeEl) return;
    const selectedLoc = getSelectedLocation();
    const areaIsKarawang = Boolean(
        hideForKarawang
        || (typeof selectedShippingArea !== "undefined" && selectedShippingArea && selectedShippingArea.isKarawang)
    );
    const suppressForKarawang = areaIsKarawang && !serverOverrideText;
    const shouldShow = selectedLoc === "others" && !suppressForKarawang && (cartHasFreshStrawberry() || Boolean(serverOverrideText));
    checkoutStrawberryNoticeEl.hidden = !shouldShow;
    if (shouldShow && serverOverrideText && checkoutStrawberryRuleCopyEl) {
        checkoutStrawberryRuleCopyEl.innerText = serverOverrideText;
    }
}

function formatAreaOptionLabel(area) {
    if (!area) return "";
    if (area.name) return String(area.name);
    const parts = [
        area.district || area.administrative_division_level_3_name,
        area.city || area.administrative_division_level_2_name,
        area.province || area.administrative_division_level_1_name
    ].filter(Boolean);
    const rawPostal = area.postalCode || area.postal_code || "";
    const postal = rawPostal ? ` (${rawPostal})` : "";
    return `${parts.join(", ")}${postal}`;
}

function ensureCheckoutLeafletLoaded() {
    if (typeof window !== "undefined" && typeof window.L !== "undefined") {
        return Promise.resolve(window.L);
    }
    if (typeof document === "undefined" || !document.head || typeof document.head.appendChild !== "function") {
        return Promise.resolve(null);
    }
    if (checkoutLeafletPromise) return checkoutLeafletPromise;

    checkoutLeafletPromise = new Promise((resolve) => {
        try {
            if (!document.querySelector('link[data-leaflet-css="1"]')) {
                const link = document.createElement("link");
                link.setAttribute("data-leaflet-css", "1");
                link.rel = "stylesheet";
                link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
                document.head.appendChild(link);
            }
            const existingScript = document.querySelector('script[data-leaflet-js="1"]');
            if (existingScript) {
                if (typeof window !== "undefined" && typeof window.L !== "undefined") {
                    resolve(window.L);
                    return;
                }
                existingScript.addEventListener("load", () => resolve(typeof L !== "undefined" ? L : null), { once: true });
                existingScript.addEventListener("error", () => resolve(null), { once: true });
                return;
            }
            const scriptEl = document.createElement("script");
            scriptEl.setAttribute("data-leaflet-js", "1");
            scriptEl.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
            scriptEl.async = true;
            scriptEl.onload = () => resolve(typeof L !== "undefined" ? L : null);
            scriptEl.onerror = () => resolve(null);
            document.head.appendChild(scriptEl);
        } catch (_e) {
            resolve(null);
        }
    });
    return checkoutLeafletPromise;
}

function updatePinCoordsText(lat, lng, source = currentPinSource) {
    if (!checkoutPinCoordsEl) return;
    if (lat === null || lng === null || Number.isNaN(Number(lat)) || Number.isNaN(Number(lng))) {
        checkoutPinCoordsEl.innerText = "Geser pin di peta agar ongkir kurir instan (GoSend / Grab) lebih akurat.";
        return;
    }
    const coordStr = `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`;
    if (source === "gps" || source === "drag") {
        checkoutPinCoordsEl.innerText = `Titik pin akurat: ${coordStr} (geser pin jika perlu)`;
    } else {
        checkoutPinCoordsEl.innerText = `Titik estimasi area: ${coordStr} — klik Gunakan Lokasi Saya atau geser pin ke rumah agar kurir instan akurat`;
    }
}

function haversineKmCoords(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (Number(deg) * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = (
        Math.sin(dLat / 2) ** 2
        + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * (Math.sin(dLng / 2) ** 2)
    );
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

function initOrMoveCheckoutPinMap(lat, lng, source = "area") {
    if (lat === null || lng === null || Number.isNaN(Number(lat)) || Number.isNaN(Number(lng))) {
        return;
    }
    const numLat = Number(lat);
    const numLng = Number(lng);
    currentPinSource = source || "area";
    selectedDestLat = numLat;
    selectedDestLng = numLng;
    if (checkoutMapSection) checkoutMapSection.hidden = false;
    updatePinCoordsText(numLat, numLng, currentPinSource);

    if (!checkoutPinMapEl) return;
    ensureCheckoutLeafletLoaded().then((Leaflet) => {
        if (!Leaflet || !checkoutPinMapEl) return;
        if (!checkoutLeafletMap) {
            checkoutLeafletMap = Leaflet.map(checkoutPinMapEl, { zoomControl: true }).setView([numLat, numLng], 15);
            Leaflet.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                maxZoom: 19,
                attribution: "&copy; OpenStreetMap"
            }).addTo(checkoutLeafletMap);
            checkoutLeafletMarker = Leaflet.marker([numLat, numLng], { draggable: true }).addTo(checkoutLeafletMap);
            checkoutLeafletMarker.on("dragend", () => {
                const pos = checkoutLeafletMarker.getLatLng();
                selectedDestLat = Number(pos.lat.toFixed(6));
                selectedDestLng = Number(pos.lng.toFixed(6));
                currentPinSource = "drag";
                updatePinCoordsText(selectedDestLat, selectedDestLng, "drag");
                if (getSelectedLocation() === "others") {
                    const prevLat = selectedShippingArea ? selectedShippingArea.lat : null;
                    const prevLng = selectedShippingArea ? selectedShippingArea.lng : null;
                    const movedFar = (
                        prevLat === null
                        || prevLng === null
                        || haversineKmCoords(prevLat, prevLng, selectedDestLat, selectedDestLng) >= 0.25
                    );
                    if (selectedShippingArea) {
                        selectedShippingArea.lat = selectedDestLat;
                        selectedShippingArea.lng = selectedDestLng;
                    }
                    if (movedFar) {
                        syncShippingAreaFromCoordinates(selectedDestLat, selectedDestLng, "drag");
                    } else {
                        fetchCheckoutShippingRates();
                    }
                }
            });
        } else {
            checkoutLeafletMap.setView([numLat, numLng], 15);
            if (checkoutLeafletMarker) {
                checkoutLeafletMarker.setLatLng([numLat, numLng]);
            }
        }
        setTimeout(() => {
            if (checkoutLeafletMap && typeof checkoutLeafletMap.invalidateSize === "function") {
                checkoutLeafletMap.invalidateSize();
            }
        }, 120);
    });
}

function updateCheckoutPriceBreakdown() {
    const itemsSubtotal = calculateCartTotal(cart);
    const selectedLoc = getSelectedLocation();

    if (selectedLoc !== "others") {
        if (checkoutPriceBreakdownEl) checkoutPriceBreakdownEl.hidden = true;
        if (checkoutSummaryTotalEl) checkoutSummaryTotalEl.innerText = formatRupiah(itemsSubtotal);
        return;
    }

    if (checkoutPriceBreakdownEl) checkoutPriceBreakdownEl.hidden = false;
    if (checkoutBreakdownItemsEl) checkoutBreakdownItemsEl.innerText = formatRupiah(itemsSubtotal);

    if (selectedShippingRate) {
        const pkgFee = Number(selectedShippingRate.packagingFee || 0);
        const shipFee = Number(selectedShippingRate.shippingCost || 0);
        const grandTotal = itemsSubtotal + pkgFee + shipFee;

        if (checkoutBreakdownPackagingLabel) {
            checkoutBreakdownPackagingLabel.innerText = selectedShippingRate.requiresIceGel
                ? "Cold Packaging (Thermal Pouch + Ice Gel)"
                : "Packaging Dus Pengaman";
        }
        if (checkoutBreakdownPackagingEl) {
            checkoutBreakdownPackagingEl.innerText = formatRupiah(pkgFee);
        }
        if (checkoutBreakdownShippingLabel) {
            const cName = selectedShippingRate.courierName || selectedShippingRate.courierCompany || "Kurir";
            const sName = selectedShippingRate.courierServiceName || "";
            checkoutBreakdownShippingLabel.innerText = `Ongkos Kirim (${cName}${sName ? " - " + sName : ""})`;
        }
        if (checkoutBreakdownShippingEl) {
            checkoutBreakdownShippingEl.innerText = formatRupiah(shipFee);
        }
        if (checkoutBreakdownGrandEl) {
            checkoutBreakdownGrandEl.innerText = formatRupiah(grandTotal);
        }
        if (checkoutSummaryTotalEl) {
            checkoutSummaryTotalEl.innerText = formatRupiah(grandTotal);
        }
    } else {
        if (checkoutBreakdownPackagingLabel) checkoutBreakdownPackagingLabel.innerText = "Packaging & Pengaman";
        if (checkoutBreakdownPackagingEl) checkoutBreakdownPackagingEl.innerText = "Rp0";
        if (checkoutBreakdownShippingLabel) checkoutBreakdownShippingLabel.innerText = "Ongkos Kirim";
        if (checkoutBreakdownShippingEl) checkoutBreakdownShippingEl.innerText = "Belum dipilih";
        if (checkoutBreakdownGrandEl) checkoutBreakdownGrandEl.innerText = formatRupiah(itemsSubtotal);
        if (checkoutSummaryTotalEl) checkoutSummaryTotalEl.innerText = formatRupiah(itemsSubtotal);
    }
}

function renderCourierRateCards(rates) {
    if (!checkoutCourierListEl) return;
    if (!Array.isArray(rates) || rates.length === 0) {
        checkoutCourierListEl.innerHTML = `<div class="shipping-rates-placeholder">Belum ada layanan kurir tersedia untuk titik lokasi ini. Coba geser pin atau pilih kecamatan terdekat.</div>`;
        selectedShippingRate = null;
        updateCheckoutPriceBreakdown();
        return;
    }

    const firstSelectable = rates.find((r) => r && r.selectable && r.rateToken);
    if (checkoutShippingErrorEl) {
        if (!firstSelectable) {
            checkoutShippingErrorEl.innerText = "Alamat tujuan ini belum terjangkau layanan Next Day 1 Hari (JNE YES) atau kurir Instan (GoSend / Grab) untuk varian Strawberry segar. Silakan cek titik pin lokasi atau pilih menu non-Strawberry.";
        } else if (checkoutShippingErrorEl.innerText.includes("varian Strawberry segar")) {
            checkoutShippingErrorEl.innerText = "";
        }
    }
    if (!selectedShippingRate || !rates.some((r) => r.rateToken && r.rateToken === selectedShippingRate.rateToken)) {
        selectedShippingRate = firstSelectable || null;
    }

    checkoutCourierListEl.innerHTML = "";
    rates.forEach((rate, idx) => {
        const isSelected = Boolean(selectedShippingRate && rate.rateToken && selectedShippingRate.rateToken === rate.rateToken);
        const card = document.createElement("label");
        card.className = "courier-option-card" + (isSelected ? " selected" : "") + (rate.selectable ? "" : " disabled");

        const badgeClass = rate.isColdStorage ? "cold" : "fast";
        const badgeHtml = rate.badgeLabel
            ? `<span class="courier-badge-pill ${badgeClass}">${escapeShippingHtml(rate.badgeLabel)}</span>`
            : "";
        const disabledHtml = !rate.selectable && rate.disabledReason
            ? `<div class="courier-disabled-reason">${escapeShippingHtml(rate.disabledReason)}</div>`
            : "";

        card.innerHTML = `
            <div class="courier-card-top">
                <div class="courier-card-left">
                    <input type="radio" name="checkout-courier-rate" value="${idx}" ${isSelected ? "checked" : ""} ${rate.selectable ? "" : "disabled"}>
                    <div class="courier-title-group">
                        <div class="courier-name-row">
                            <span class="courier-name-text">${escapeShippingHtml(rate.courierName || rate.courierCompany)} &middot; ${escapeShippingHtml(rate.courierServiceName || rate.courierType)}</span>
                            ${badgeHtml}
                        </div>
                        <span class="courier-etd-text">Estimasi: ${escapeShippingHtml(rate.etdText || "-")}${rate.requiresIceGel ? " &middot; Wajib Thermal Pouch + Ice Gel" : ""}</span>
                    </div>
                </div>
                <div class="courier-price-text">${formatRupiah(rate.shippingCost)}</div>
            </div>
            ${disabledHtml}
        `;

        if (rate.selectable) {
            card.addEventListener("click", () => {
                selectedShippingRate = rate;
                if (checkoutShippingErrorEl) checkoutShippingErrorEl.innerText = "";
                const allCards = checkoutCourierListEl.querySelectorAll(".courier-option-card");
                allCards.forEach((c) => c.classList.remove("selected"));
                card.classList.add("selected");
                const radioEl = card.querySelector('input[type="radio"]');
                if (radioEl) radioEl.checked = true;
                updateCheckoutPriceBreakdown();
            });
        }
        checkoutCourierListEl.appendChild(card);
    });

    updateCheckoutPriceBreakdown();
}

async function fetchCheckoutShippingRates() {
    if (getSelectedLocation() !== "others") return;
    if (!checkoutCourierListEl) return;

    const hasArea = Boolean(selectedShippingArea && (selectedShippingArea.id || selectedShippingArea.postalCode));
    const hasCoords = selectedDestLat !== null && selectedDestLng !== null;
    if (!hasArea && !hasCoords) {
        checkoutCourierListEl.innerHTML = `<div class="shipping-rates-placeholder">Pilih kecamatan atau kota tujuan terlebih dahulu untuk mengecek ongkos kirim.</div>`;
        selectedShippingRate = null;
        updateCheckoutPriceBreakdown();
        return;
    }

    if (!Array.isArray(cart) || cart.length === 0) return;

    const mySeq = ++rateFetchSeq;
    selectedShippingRate = null;
    updateCheckoutPriceBreakdown();
    if (checkoutShippingErrorEl) checkoutShippingErrorEl.innerText = "";
    checkoutCourierListEl.innerHTML = `<div class="shipping-rates-placeholder">Mengambil tarif kurir resmi dari Biteship...</div>`;
    if (checkoutRefreshRatesBtn) checkoutRefreshRatesBtn.disabled = true;

    try {
        const res = await fetch(`${API_BASE}/api/shipping/rates`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                destinationAreaId: selectedShippingArea ? selectedShippingArea.id : "",
                destinationAreaLabel: selectedShippingArea ? selectedShippingArea.label : "",
                destinationPostalCode: selectedShippingArea ? selectedShippingArea.postalCode : "",
                destLat: selectedDestLat,
                destLng: selectedDestLng,
                items: cart.map((item) => ({ ...item }))
            })
        });
        if (mySeq !== rateFetchSeq) return;
        const result = await res.json();
        if (!res.ok || !result.success) {
            availableShippingRates = [];
            selectedShippingRate = null;
            updateCheckoutPriceBreakdown();
            checkoutCourierListEl.innerHTML = `<div class="shipping-rates-placeholder">${escapeShippingHtml((result && result.message) || "Gagal memuat tarif ongkos kirim.")}</div>`;
            return;
        }
        refreshStrawberryNoticeFromCart(
            result.strawberryRuleNotice || "",
            Boolean(result.isKarawangDestination) && !result.strawberryRuleNotice
        );
        availableShippingRates = Array.isArray(result.rates) ? result.rates : [];
        renderCourierRateCards(availableShippingRates);
    } catch (_err) {
        if (mySeq !== rateFetchSeq) return;
        availableShippingRates = [];
        selectedShippingRate = null;
        updateCheckoutPriceBreakdown();
        checkoutCourierListEl.innerHTML = `<div class="shipping-rates-placeholder">Koneksi bermasalah saat memuat tarif ongkir. Tekan "Cek Ulang Ongkir".</div>`;
    } finally {
        if (checkoutRefreshRatesBtn) checkoutRefreshRatesBtn.disabled = false;
    }
}

function applySelectedShippingArea(area, opts = {}) {
    if (!area) return null;
    const label = formatAreaOptionLabel(area);
    const rawPostal = String(area.postalCode || area.postal_code || "").replace(/\D/g, "");
    const isKrwArea = Boolean(area.isKarawang) || rawPostal.startsWith("413") || /\bkarawang\b/i.test(label);
    const hasExactOverride = opts.exactLat != null && opts.exactLng != null;
    const hasApproxCoord = area.approxLat != null && area.approxLng != null;
    const finalLat = hasExactOverride
        ? Number(opts.exactLat)
        : (hasApproxCoord ? Number(area.approxLat) : (isKrwArea ? -6.3227 : null));
    const finalLng = hasExactOverride
        ? Number(opts.exactLng)
        : (hasApproxCoord ? Number(area.approxLng) : (isKrwArea ? 107.3376 : null));

    selectedShippingArea = {
        id: String(area.areaId || area.id || ""),
        label: label,
        postalCode: rawPostal,
        isKarawang: isKrwArea,
        lat: finalLat,
        lng: finalLng
    };
    selectedShippingRate = null;
    if (checkoutAreaSearchInput) checkoutAreaSearchInput.value = label;
    if (checkoutAreaClearBtn) checkoutAreaClearBtn.hidden = false;
    if (checkoutAreaSelectedEl) {
        checkoutAreaSelectedEl.hidden = false;
        const villageNote = (
            opts.detectedVillage
            && !label.toLowerCase().includes(String(opts.detectedVillage).toLowerCase())
        ) ? ` (Area: ${opts.detectedVillage})` : "";
        checkoutAreaSelectedEl.innerText = `Tujuan: ${label}${villageNote}`;
    }
    if (checkoutAreaResultsEl) checkoutAreaResultsEl.hidden = true;
    if (checkoutShippingErrorEl) checkoutShippingErrorEl.innerText = "";
    refreshStrawberryNoticeFromCart("", isKrwArea);
    return selectedShippingArea;
}

async function syncShippingAreaFromCoordinates(lat, lng, source = "gps") {
    const mySeq = ++reverseAreaSeq;
    areaCoordRefineSeq++;
    if (checkoutAreaSelectedEl) {
        checkoutAreaSelectedEl.hidden = false;
        checkoutAreaSelectedEl.innerText = "Mendeteksi kecamatan & kode pos dari titik pin...";
    }
    try {
        const res = await fetch(`${API_BASE}/api/shipping/reverse-area?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`);
        if (mySeq !== reverseAreaSeq) return;
        const result = await res.json();
        if (res.ok && result && result.success && result.area) {
            applySelectedShippingArea(result.area, {
                exactLat: lat,
                exactLng: lng,
                detectedVillage: result.detectedVillage || "",
            });
            updatePinCoordsText(lat, lng, source);
        } else if (selectedShippingArea && checkoutAreaSelectedEl) {
            checkoutAreaSelectedEl.innerText = `Tujuan: ${selectedShippingArea.label}`;
        }
    } catch (_err) {
        if (mySeq !== reverseAreaSeq) return;
        if (selectedShippingArea && checkoutAreaSelectedEl) {
            checkoutAreaSelectedEl.innerText = `Tujuan: ${selectedShippingArea.label}`;
        }
    } finally {
        if (mySeq === reverseAreaSeq && getSelectedLocation() === "others") {
            fetchCheckoutShippingRates();
        }
    }
}

async function refineSelectedAreaPinCoordinate(area, expectedAreaId) {
    if (!area || area.coordPrecision === "postal") return;
    const rawPostal = String(area.postalCode || area.postal_code || "").replace(/\D/g, "");
    const dist = String(area.district || area.administrative_division_level_3_name || "").trim();
    const city = String(area.city || area.administrative_division_level_2_name || "").trim();
    const prov = String(area.province || area.administrative_division_level_1_name || "").trim();
    if (!rawPostal && !dist && !city) return;

    const mySeq = ++areaCoordRefineSeq;
    try {
        const qs = new URLSearchParams({
            postalCode: rawPostal,
            district: dist,
            city: city,
            province: prov,
        }).toString();
        const res = await fetch(`${API_BASE}/api/shipping/area-coord?${qs}`);
        if (mySeq !== areaCoordRefineSeq || currentPinSource !== "area") return;
        if (!selectedShippingArea || String(selectedShippingArea.id) !== String(expectedAreaId)) return;
        const data = await res.json();
        if (res.ok && data && data.success && typeof data.lat === "number" && typeof data.lng === "number") {
            const movedKm = (
                selectedDestLat !== null && selectedDestLng !== null
                    ? haversineKmCoords(selectedDestLat, selectedDestLng, data.lat, data.lng)
                    : 1.0
            );
            selectedShippingArea.lat = data.lat;
            selectedShippingArea.lng = data.lng;
            initOrMoveCheckoutPinMap(data.lat, data.lng, "area");
            if (movedKm >= 0.25 && getSelectedLocation() === "others") {
                fetchCheckoutShippingRates();
            }
        }
    } catch (_e) {
        // biarkan koordinat estimasi area tetap aktif
    }
}

async function searchCheckoutAreas(query) {
    if (!checkoutAreaResultsEl) return;
    const trimmed = String(query || "").trim();
    if (trimmed.length < 3) {
        checkoutAreaResultsEl.hidden = true;
        checkoutAreaResultsEl.innerHTML = "";
        return;
    }

    const mySeq = ++areaSearchSeq;
    checkoutAreaResultsEl.hidden = false;
    checkoutAreaResultsEl.innerHTML = `<div class="shipping-area-status">Mencari wilayah tujuan...</div>`;

    try {
        const res = await fetch(`${API_BASE}/api/shipping/areas?q=${encodeURIComponent(trimmed)}`);
        if (mySeq !== areaSearchSeq) return;
        const result = await res.json();
        if (!res.ok || !result.success) {
            checkoutAreaResultsEl.innerHTML = `<div class="shipping-area-status">${escapeShippingHtml((result && result.message) || "Gagal mencari wilayah.")}</div>`;
            return;
        }
        const areas = Array.isArray(result.areas) ? result.areas : [];
        if (areas.length === 0) {
            checkoutAreaResultsEl.innerHTML = `<div class="shipping-area-status">Wilayah tidak ditemukan. Coba ketik nama kecamatan, kota, atau kode pos.</div>`;
            return;
        }
        checkoutAreaResultsEl.innerHTML = "";
        areas.forEach((area) => {
            const label = formatAreaOptionLabel(area);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "shipping-area-item";
            const rawPostal = String(area.postalCode || area.postal_code || "").replace(/\D/g, "");
            btn.innerHTML = `
                <span class="shipping-area-item-title">${escapeShippingHtml(label)}</span>
                <span class="shipping-area-item-sub">${escapeShippingHtml(rawPostal ? "Kode Pos " + rawPostal : "Wilayah Terdaftar Biteship")}</span>
            `;
            btn.addEventListener("click", () => {
                reverseAreaSeq++;
                areaCoordRefineSeq++;
                const picked = applySelectedShippingArea(area);
                if (picked && picked.lat != null && picked.lng != null) {
                    initOrMoveCheckoutPinMap(picked.lat, picked.lng, "area");
                } else {
                    selectedDestLat = null;
                    selectedDestLng = null;
                    if (checkoutMapSection) checkoutMapSection.hidden = true;
                }
                fetchCheckoutShippingRates();
                refineSelectedAreaPinCoordinate(area, picked ? picked.id : "");
            });
            checkoutAreaResultsEl.appendChild(btn);
        });
    } catch (_err) {
        if (mySeq !== areaSearchSeq) return;
        checkoutAreaResultsEl.innerHTML = `<div class="shipping-area-status">Gagal terhubung ke server pencarian wilayah.</div>`;
    }
}

function invalidateSelectedShippingAreaKeepTypedText() {
    reverseAreaSeq++;
    areaCoordRefineSeq++;
    currentPinSource = "area";
    selectedShippingArea = null;
    selectedDestLat = null;
    selectedDestLng = null;
    availableShippingRates = [];
    selectedShippingRate = null;
    if (checkoutAreaSelectedEl) checkoutAreaSelectedEl.hidden = true;
    if (checkoutMapSection) checkoutMapSection.hidden = true;
    if (checkoutCourierListEl) {
        checkoutCourierListEl.innerHTML = `<div class="shipping-rates-placeholder">Pilih kecamatan atau kota tujuan terlebih dahulu untuk mengecek ongkos kirim.</div>`;
    }
    if (checkoutShippingErrorEl) checkoutShippingErrorEl.innerText = "";
    refreshStrawberryNoticeFromCart();
    updateCheckoutPriceBreakdown();
}

if (checkoutAreaSearchInput) {
    checkoutAreaSearchInput.addEventListener("input", () => {
        const val = checkoutAreaSearchInput.value.trim();
        if (checkoutAreaClearBtn) checkoutAreaClearBtn.hidden = val.length === 0;
        if (selectedShippingArea && val !== selectedShippingArea.label) {
            invalidateSelectedShippingAreaKeepTypedText();
        }
        if (areaSearchTimer) clearTimeout(areaSearchTimer);
        if (val.length < 3) {
            if (checkoutAreaResultsEl) checkoutAreaResultsEl.hidden = true;
            return;
        }
        areaSearchTimer = setTimeout(() => {
            searchCheckoutAreas(val);
        }, 320);
    });
}

if (checkoutAreaClearBtn) {
    checkoutAreaClearBtn.addEventListener("click", () => {
        reverseAreaSeq++;
        areaCoordRefineSeq++;
        currentPinSource = "area";
        selectedShippingArea = null;
        selectedDestLat = null;
        selectedDestLng = null;
        availableShippingRates = [];
        selectedShippingRate = null;
        if (checkoutAreaSearchInput) {
            checkoutAreaSearchInput.value = "";
            checkoutAreaSearchInput.focus();
        }
        checkoutAreaClearBtn.hidden = true;
        if (checkoutAreaSelectedEl) checkoutAreaSelectedEl.hidden = true;
        if (checkoutAreaResultsEl) checkoutAreaResultsEl.hidden = true;
        if (checkoutMapSection) checkoutMapSection.hidden = true;
        if (checkoutCourierListEl) {
            checkoutCourierListEl.innerHTML = `<div class="shipping-rates-placeholder">Pilih kecamatan atau kota tujuan terlebih dahulu untuk mengecek ongkos kirim.</div>`;
        }
        if (checkoutShippingErrorEl) checkoutShippingErrorEl.innerText = "";
        refreshStrawberryNoticeFromCart();
        updateCheckoutPriceBreakdown();
    });
}

if (checkoutRefreshRatesBtn) {
    checkoutRefreshRatesBtn.addEventListener("click", () => {
        fetchCheckoutShippingRates();
    });
}

function triggerCheckoutGpsLocate() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
        alert("Browser Anda tidak mendukung fitur GPS lokasi.");
        return;
    }
    if (checkoutUseGpsBtn) checkoutUseGpsBtn.disabled = true;
    if (checkoutAreaGpsBtn) checkoutAreaGpsBtn.disabled = true;
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            if (checkoutUseGpsBtn) checkoutUseGpsBtn.disabled = false;
            if (checkoutAreaGpsBtn) checkoutAreaGpsBtn.disabled = false;
            const gpsLat = Number(pos.coords.latitude.toFixed(6));
            const gpsLng = Number(pos.coords.longitude.toFixed(6));
            initOrMoveCheckoutPinMap(gpsLat, gpsLng, "gps");
            syncShippingAreaFromCoordinates(gpsLat, gpsLng, "gps");
        },
        () => {
            if (checkoutUseGpsBtn) checkoutUseGpsBtn.disabled = false;
            if (checkoutAreaGpsBtn) checkoutAreaGpsBtn.disabled = false;
            alert("Tidak dapat mengambil lokasi GPS. Silakan cari kecamatan manual lalu geser pin di peta.");
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

if (checkoutUseGpsBtn) {
    checkoutUseGpsBtn.addEventListener("click", triggerCheckoutGpsLocate);
}
if (checkoutAreaGpsBtn) {
    checkoutAreaGpsBtn.addEventListener("click", triggerCheckoutGpsLocate);
}

function generateIdempotencyKey() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return "vc-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
}

function openCheckoutModal() {
    if (checkoutSummaryItemsEl) {
        checkoutSummaryItemsEl.innerHTML = buildOrderItemsHTML(cart);
    }
    if (checkoutSummaryTotalEl) {
        checkoutSummaryTotalEl.innerText = formatRupiah(calculateCartTotal(cart));
    }

    if (checkoutNameInput) checkoutNameInput.value = "";
    if (checkoutWaInput) checkoutWaInput.value = "";
    if (checkoutNoteInput) checkoutNoteInput.value = "";
    if (checkoutReferralInput) checkoutReferralInput.value = "";
    if (checkoutReferralGroup) checkoutReferralGroup.classList.remove("has-value");
    resetLocationFields();
    resetPaymentField();
    clearCheckoutErrors();

    isSubmittingOrder = false;
    currentCheckoutIdempotencyKey = generateIdempotencyKey();
    if (checkoutSubmitBtn) {
        checkoutSubmitBtn.disabled = false;
        checkoutSubmitBtn.innerText = "Kirim Pesanan";
    }

    if (checkoutModal) checkoutModal.classList.add("active");
}

function closeCheckoutModal() {
    if (checkoutModal) checkoutModal.classList.remove("active");
}

function clearCheckoutErrors() {
    if (checkoutNameError) checkoutNameError.innerText = "";
    if (checkoutWaError) checkoutWaError.innerText = "";
    if (checkoutLocationError) checkoutLocationError.innerText = "";
    if (checkoutLocationDetailError) checkoutLocationDetailError.innerText = "";
    if (checkoutShippingErrorEl) checkoutShippingErrorEl.innerText = "";
    if (checkoutSchoolClassError) checkoutSchoolClassError.innerText = "";
    if (checkoutPaymentError) checkoutPaymentError.innerText = "";
    if (checkoutReferralError) checkoutReferralError.innerText = "";
    if (checkoutNameInput) checkoutNameInput.classList.remove("invalid");
    if (checkoutWaInput) checkoutWaInput.classList.remove("invalid");
    if (checkoutLocationDetailInput) checkoutLocationDetailInput.classList.remove("invalid");
    if (checkoutSchoolClassDetailInput) checkoutSchoolClassDetailInput.classList.remove("invalid");
    if (checkoutReferralInput) checkoutReferralInput.classList.remove("invalid");
    if (checkoutReferralGroup) checkoutReferralGroup.classList.remove("has-error");
}

/* LOKASI — helper */
function getSelectedLocation() {
    let selected = null;
    checkoutLocationRadios.forEach((radio) => {
        if (radio.checked) selected = radio.value;
    });
    return selected;
}

function resetLocationFields() {
    checkoutLocationRadios.forEach((radio) => {
        radio.checked = false;
    });
    if (checkoutLocationDetailInput) {
        checkoutLocationDetailInput.value = "";
    }
    if (checkoutLocationDetailGroup) {
        checkoutLocationDetailGroup.hidden = true;
    }
    if (checkoutSchoolClassGroup) {
        checkoutSchoolClassGroup.hidden = true;
    }
    if (checkoutSchoolClassDetailInput) {
        checkoutSchoolClassDetailInput.value = "";
    }
    reverseAreaSeq++;
    areaCoordRefineSeq++;
    currentPinSource = "area";
    selectedShippingArea = null;
    selectedDestLat = null;
    selectedDestLng = null;
    availableShippingRates = [];
    selectedShippingRate = null;
    if (checkoutAreaSearchInput) checkoutAreaSearchInput.value = "";
    if (checkoutAreaClearBtn) checkoutAreaClearBtn.hidden = true;
    if (checkoutAreaSelectedEl) checkoutAreaSelectedEl.hidden = true;
    if (checkoutAreaResultsEl) {
        checkoutAreaResultsEl.hidden = true;
        checkoutAreaResultsEl.innerHTML = "";
    }
    if (checkoutMapSection) checkoutMapSection.hidden = true;
    if (checkoutCourierNoteInput) checkoutCourierNoteInput.value = "";
    if (checkoutStrawberryNoticeEl) checkoutStrawberryNoticeEl.hidden = true;
    if (checkoutCourierListEl) {
        checkoutCourierListEl.innerHTML = `<div class="shipping-rates-placeholder">Pilih kecamatan atau kota tujuan terlebih dahulu untuk mengecek ongkos kirim.</div>`;
    }
    if (checkoutPriceBreakdownEl) checkoutPriceBreakdownEl.hidden = true;
    checkoutGradePills.forEach((p) => p.classList.remove("active"));
    selectedGrade = null;
}

/* Pill klik untuk tingkat kelas */
checkoutGradePills.forEach((pill) => {
    pill.addEventListener("click", () => {
        checkoutGradePills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        selectedGrade = pill.dataset.grade;
        if (checkoutSchoolClassError) checkoutSchoolClassError.innerText = "";
    });
});

checkoutLocationRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
        const selected = getSelectedLocation();

        if (selected === "others") {
            if (checkoutLocationDetailGroup) checkoutLocationDetailGroup.hidden = false;
            if (checkoutSchoolClassGroup) checkoutSchoolClassGroup.hidden = true;
            refreshStrawberryNoticeFromCart();
            updateCheckoutPriceBreakdown();
            ensureCheckoutLeafletLoaded();
        } else if (selected === "sman1" || selected === "sman5") {
            if (checkoutLocationDetailGroup) checkoutLocationDetailGroup.hidden = true;
            if (checkoutSchoolClassGroup) checkoutSchoolClassGroup.hidden = false;
            if (checkoutStrawberryNoticeEl) checkoutStrawberryNoticeEl.hidden = true;
            updateCheckoutPriceBreakdown();
        } else {
            if (checkoutLocationDetailGroup) checkoutLocationDetailGroup.hidden = true;
            if (checkoutSchoolClassGroup) checkoutSchoolClassGroup.hidden = true;
            if (checkoutStrawberryNoticeEl) checkoutStrawberryNoticeEl.hidden = true;
            updateCheckoutPriceBreakdown();
        }

        syncPaymentOptionsWithLocation(selected);

        if (checkoutLocationError) checkoutLocationError.innerText = "";
        if (checkoutLocationDetailError) checkoutLocationDetailError.innerText = "";
        if (checkoutShippingErrorEl) checkoutShippingErrorEl.innerText = "";
        if (checkoutSchoolClassError) checkoutSchoolClassError.innerText = "";
        if (checkoutPaymentError) checkoutPaymentError.innerText = "";
    });
});

checkoutPaymentRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
        if (checkoutPaymentError) checkoutPaymentError.innerText = "";
    });
});

if (checkoutReferralInput) {
    checkoutReferralInput.addEventListener("input", () => {
        const hasVal = checkoutReferralInput.value.trim() !== "";
        if (checkoutReferralGroup) {
            checkoutReferralGroup.classList.toggle("has-value", hasVal);
            checkoutReferralGroup.classList.remove("has-error");
        }
        checkoutReferralInput.classList.remove("invalid");
        if (checkoutReferralError) checkoutReferralError.innerText = "";
    });
}

if (checkoutModalClose) checkoutModalClose.addEventListener("click", closeCheckoutModal);

if (checkoutModal) {
    checkoutModal.addEventListener("click", (e) => {
        if (e.target === checkoutModal) closeCheckoutModal();
    });
}

function isValidWhatsApp(value) {
    return /^08[0-9]{8,12}$/.test(value);
}


/* =========================
  PO STATUS
  ========================= */

async function checkPOStatus() {
    try {
        const response = await fetch(`${API_BASE}/api/po/status`);
        const result = await response.json();

        if (!response.ok || !result.success) return false;
        return result.isOpen === true;

    } catch (error) {
        console.error("Error checking PO status:", error);
        return false;
    }
}

async function updatePOStatusUI() {
    const poIndicator = document.querySelector(".po-indicator");
    const poTitle = document.querySelector(".po-status h2");
    const poDescription = document.querySelector(".po-status p");
    const poCountdown = document.getElementById("po-countdown");

    try {
        const response = await fetch(`${API_BASE}/api/po/status`);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Gagal mengambil status PO.");
        }

        if (result.isOpen) {
            if (poIndicator) poIndicator.classList.remove("closed");
            if (poTitle) poTitle.innerText = "PO Sedang Dibuka";
            if (poDescription) {
                poDescription.innerText = "Yuk amankan cookies favoritmu sebelum PO ditutup.";
            }
            if (poCountdown) poCountdown.style.display = "";
        } else {
            if (poIndicator) poIndicator.classList.add("closed");
            if (poTitle) poTitle.innerText = "PO Sedang Ditutup";
            if (poDescription) {
                poDescription.innerText = "Pemesanan sedang ditutup. Tunggu PO berikutnya ya!";
            }
            if (poCountdown) poCountdown.style.display = "none";
        }

    } catch (error) {
        console.error("Error loading PO status:", error);
        if (poTitle) poTitle.innerText = "Status PO Tidak Diketahui";
        if (poDescription) {
            poDescription.innerText = "Gagal terhubung ke server. Silakan coba lagi.";
        }
    }
}


/* =========================
  CHECKOUT SUBMIT
  ========================= */

if (checkoutSubmitBtn) {
    checkoutSubmitBtn.addEventListener("click", async () => {
        if (isSubmittingOrder || checkoutSubmitBtn.disabled) return;

        clearCheckoutErrors();

        const name = checkoutNameInput.value.trim();
        const wa = checkoutWaInput.value.trim();
        const note = checkoutNoteInput.value.trim();
        const referralCode = checkoutReferralInput ? checkoutReferralInput.value.trim() : "";

        let hasError = false;

        /* VALIDASI NAMA */
        if (name === "") {
            checkoutNameError.innerText = "Nama wajib diisi.";
            checkoutNameInput.classList.add("invalid");
            hasError = true;
        }

        /* VALIDASI WHATSAPP */
        if (wa === "") {
            checkoutWaError.innerText = "Nomor WhatsApp wajib diisi.";
            checkoutWaInput.classList.add("invalid");
            hasError = true;
        } else if (!isValidWhatsApp(wa)) {
            checkoutWaError.innerText =
                "Harus diawali 08 dan hanya berisi angka (contoh: 08123456789).";
            checkoutWaInput.classList.add("invalid");
            hasError = true;
        }

        /* VALIDASI LOKASI */
        const selectedLocation = getSelectedLocation();
        let finalLocationDetail = "";

        if (!selectedLocation) {
            if (checkoutLocationError) {
                checkoutLocationError.innerText = "Lokasi pengiriman wajib dipilih.";
            }
            hasError = true;
        } else if (selectedLocation === "others") {
            const locDetail = checkoutLocationDetailInput
                ? checkoutLocationDetailInput.value.trim()
                : "";
            if (!locDetail) {
                if (checkoutLocationDetailError) {
                    checkoutLocationDetailError.innerText = "Alamat lengkap wajib diisi.";
                }
                if (checkoutLocationDetailInput) {
                    checkoutLocationDetailInput.classList.add("invalid");
                }
                hasError = true;
            } else {
                finalLocationDetail = locDetail;
            }

            const shippingUiEnabled = Boolean(checkoutAreaSearchInput && checkoutCourierListEl);
            if (shippingUiEnabled) {
                const typedAreaVal = checkoutAreaSearchInput ? checkoutAreaSearchInput.value.trim() : "";
                const hasValidSelectedArea = Boolean(
                    selectedShippingArea
                    && (selectedShippingArea.id || selectedShippingArea.postalCode || (selectedDestLat !== null && selectedDestLng !== null))
                    && (!selectedShippingArea.label || !typedAreaVal || typedAreaVal === selectedShippingArea.label)
                );
                if (!hasValidSelectedArea) {
                    if (checkoutShippingErrorEl) {
                        checkoutShippingErrorEl.innerText = "Pilih kecamatan atau kota tujuan dari daftar pencarian terlebih dahulu.";
                    }
                    hasError = true;
                } else if (!selectedShippingRate || !selectedShippingRate.rateToken) {
                    if (checkoutShippingErrorEl) {
                        checkoutShippingErrorEl.innerText = "Pilih layanan kurir pengiriman terlebih dahulu.";
                    }
                    hasError = true;
                }
            }
        } else if (selectedLocation === "sman1" || selectedLocation === "sman5") {
            const classDetail = checkoutSchoolClassDetailInput
                ? checkoutSchoolClassDetailInput.value.trim()
                : "";
            if (!selectedGrade || !classDetail) {
                if (checkoutSchoolClassError) {
                    checkoutSchoolClassError.innerText = "Pilih tingkat kelas (X, XI, XII) dan isi detail kelas.";
                }
                if (!classDetail && checkoutSchoolClassDetailInput) {
                    checkoutSchoolClassDetailInput.classList.add("invalid");
                }
                hasError = true;
            } else {
                finalLocationDetail = `${selectedGrade} - ${classDetail}`;
            }
        }

        /* VALIDASI PEMBAYARAN */
        const selectedPaymentMethod = getSelectedPaymentMethod();
        if (selectedLocation === "others" && selectedPaymentMethod !== "qris") {
            syncPaymentOptionsWithLocation("others");
            if (checkoutPaymentError) {
                checkoutPaymentError.innerText =
                    "Untuk pengiriman luar / alamat lainnya, metode pembayaran hanya tersedia melalui QRIS.";
            }
            hasError = true;
        }

        /* VALIDASI CART */
        if (cart.length === 0) hasError = true;

        if (hasError) return;

        /* KUNCI TOMBOL SECARA INSTAN (0ms) SEBELUM PROSES ASYNC APA PUN */
        isSubmittingOrder = true;
        checkoutSubmitBtn.disabled = true;
        checkoutSubmitBtn.innerText = "Mengirim...";

        if (!currentCheckoutIdempotencyKey) {
            currentCheckoutIdempotencyKey = generateIdempotencyKey();
        }

        /* SIAPKAN ORDER */
        const orderItems = cart.map((item) => ({ ...item }));

        const orderPayload = {
            customerName: name,
            whatsapp: wa,
            note: note,
            referralCode: referralCode,
            location: selectedLocation,
            locationDetail: finalLocationDetail,
            paymentMethod: selectedPaymentMethod,
            items: orderItems,
            idempotencyKey: currentCheckoutIdempotencyKey
        };

        if (selectedLocation === "others" && selectedShippingRate && selectedShippingRate.rateToken) {
            orderPayload.shipping = {
                rateToken: selectedShippingRate.rateToken,
                destinationAreaId: selectedShippingArea ? selectedShippingArea.id : "",
                destinationAreaLabel: selectedShippingArea ? selectedShippingArea.label : "",
                destinationPostalCode: selectedShippingArea ? selectedShippingArea.postalCode : "",
                destLat: selectedDestLat,
                destLng: selectedDestLng,
                courierNote: checkoutCourierNoteInput ? checkoutCourierNoteInput.value.trim() : ""
            };
        }

        /* KIRIM KE FLASK */
        try {
            const response = await fetch(`${API_BASE}/api/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Idempotency-Key": currentCheckoutIdempotencyKey
                },
                body: JSON.stringify(orderPayload)
            });

            const result = await response.json();

            if (result.success) {
                const confirmedItems = Array.isArray(result.items) && result.items.length > 0
                    ? result.items
                    : orderItems;
                const totalPcs = confirmedItems.reduce(
                    (sum, item) => sum + (item.quantity || 0),
                    0
                );

                currentCheckoutIdempotencyKey = null;
                cart = [];
                renderCart();
                updateCartBadge();
                closeCheckoutModal();

                showConfirmation({
                    orderId: result.orderId,
                    name: name,
                    wa: wa,
                    note: note,
                    referralCode: result.referralCode || referralCode || null,
                    items: confirmedItems,
                    itemsSubtotal: result.itemsSubtotal != null ? result.itemsSubtotal : result.total,
                    shippingCost: result.shippingCost || 0,
                    packagingFee: result.packagingFee || 0,
                    total: result.total,
                    paymentMethod: selectedPaymentMethod,
                    totalPcs: totalPcs,
                    locationLabel: getLocationLabel(selectedLocation),
                    locationDetail: finalLocationDetail
                });

            } else if (result.field === "shipping" && checkoutShippingErrorEl) {
                checkoutShippingErrorEl.innerText =
                    result.message || "Data pengiriman atau tarif kurir tidak valid. Silakan cek ulang ongkos kirim.";
            } else if (result.field === "referralCode" && checkoutReferralError && checkoutReferralInput) {
                checkoutReferralError.innerText =
                    result.message || "Kode referral tidak valid. Periksa kembali atau kosongkan jika tidak menggunakan kode.";
                checkoutReferralInput.classList.add("invalid");
                if (checkoutReferralGroup) checkoutReferralGroup.classList.add("has-error");
                checkoutReferralInput.focus();
            } else {
                alert(result.message || "Gagal membuat pesanan.");
            }

        } catch (error) {
            console.error("Error submitting order:", error);
            alert("Terjadi kesalahan koneksi ke server.");

        } finally {
            isSubmittingOrder = false;
            checkoutSubmitBtn.disabled = false;
            checkoutSubmitBtn.innerText = "Kirim Pesanan";
        }
    });
}


/* =========================
   ORDER CONFIRMATION MODAL
   ========================= */

const confirmationModal = document.getElementById("confirmation-modal");
const confirmationOrderIdEl = document.getElementById("confirmation-order-id");
const confirmationCustomerEl = document.getElementById("confirmation-customer");
const confirmationItemsEl = document.getElementById("confirmation-items");
const confirmationTotalEl = document.getElementById("confirmation-total");
const confirmationDoneBtn = document.getElementById("confirmation-done");
const confirmationActionBtn = document.getElementById("confirmation-action");
const confirmationInfoBox = document.getElementById("confirmation-info-box");

function showConfirmation(order) {
    if (confirmationOrderIdEl) confirmationOrderIdEl.innerText = order.orderId;

    if (confirmationCustomerEl) {
        confirmationCustomerEl.innerText = order.name + " \u00B7 " + order.wa;
    }

    if (confirmationItemsEl) {
        confirmationItemsEl.innerHTML = buildOrderItemsHTML(order.items);
    }

    if (confirmationTotalEl) {
        confirmationTotalEl.innerText = formatRupiah(order.total);
    }

    /* Info box — cuma muncul untuk COD */
    if (confirmationInfoBox) {
        if (order.paymentMethod === "cash") {
            confirmationInfoBox.hidden = false;
        } else {
            confirmationInfoBox.hidden = true;
        }
    }

    /* Atur tombol action berdasarkan metode pembayaran */
    if (confirmationActionBtn) {
        if (order.paymentMethod === "qris") {
            confirmationActionBtn.onclick = () => {
                clearConfirmationRedirect();
                window.location.href = `payment.html?orderId=${order.orderId}`;
            };
            startQrisRedirectCountdown(order.orderId);
        } else {
            const waMessage = buildCashWhatsAppMessage(order);

            confirmationActionBtn.onclick = () => {
                clearConfirmationRedirect();
                openWhatsApp(paymentSettings.adminWaNumber, waMessage);
            };
            startCashRedirectCountdown(waMessage);
        }
    }

    if (confirmationModal) confirmationModal.classList.add("active");
}

function closeConfirmationModal() {
    clearConfirmationRedirect();

    if (confirmationInfoBox) {
        confirmationInfoBox.hidden = true;
    }

    if (confirmationModal) confirmationModal.classList.remove("active");
}

if (confirmationDoneBtn) {
    confirmationDoneBtn.addEventListener("click", () => {
        clearConfirmationRedirect();
        closeConfirmationModal();
    });
}

if (confirmationModal) {
    confirmationModal.addEventListener("click", (e) => {
        if (e.target === confirmationModal) {
            clearConfirmationRedirect();
            closeConfirmationModal();
        }
    });
}


/* =========================
   INIT
   ========================= */

updateFloatingCart();
updatePOStatusUI();
loadPaymentSettings();
loadStockStatus();

/* =========================
   SCROLLBAR AUTO-HIDE
   ========================= */

function attachScrollbarAutoHide(el) {
    if (!el) return;

    let hideTimeout;

    el.addEventListener("scroll", () => {
        el.classList.add("is-scrolling");

        clearTimeout(hideTimeout);
        hideTimeout = setTimeout(() => {
            el.classList.remove("is-scrolling");
        }, 800);
    }, { passive: true });
}

document
    .querySelectorAll(".modal-box, .cart-items, .checkout-summary-items")
    .forEach(attachScrollbarAutoHide);