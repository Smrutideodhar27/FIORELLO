const products = [
    {
        id: 1,
        name: "Cactus in Pot",
        category: "cactuses",
        tags: ["popular", "greens", "exotic"],
        price: 34,
        image: "./assets/images/product.1.jpg",
        description: "A sculptural cactus in a handcrafted pot, easy to care for and full of character."
    },
    {
        id: 2,
        name: "Pink Lily",
        category: "popular",
        tags: ["popular", "winter", "various"],
        price: 48,
        image: "./assets/images/product.2.jpg",
        description: "Graceful pink lilies arranged by hand for a soft, elegant gift."
    },
    {
        id: 3,
        name: "Snake Plant",
        category: "greens",
        tags: ["greens", "popular", "exotic"],
        price: 42,
        image: "./assets/images/product.3.jpg",
        description: "A resilient statement plant with upright leaves and a modern profile."
    },
    {
        id: 4,
        name: "Pink Tulip",
        category: "winter",
        tags: ["winter", "various", "popular"],
        price: 38,
        image: "./assets/images/product.4.jpg",
        description: "Fresh pink tulips gathered into a cheerful, seasonal bouquet."
    }
];

const productGrid = document.querySelector("#products");
const resultCount = document.querySelector("#result-count");
const categoryButtons = document.querySelectorAll(".category-button");
const cartDrawer = document.querySelector(".cart-drawer");
const cartBackdrop = document.querySelector(".cart-backdrop");
const cartItems = document.querySelector(".cart-items");
const cartCount = document.querySelector(".cart-count");
const cartTotal = document.querySelector("#cart-total");
const searchPanel = document.querySelector(".search-panel");
const searchInput = document.querySelector("#product-search");
const modal = document.querySelector(".product-modal");
const toast = document.querySelector(".toast");

let activeCategory = "all";
let searchTerm = "";
let cart = JSON.parse(localStorage.getItem("fiorello-cart")) || [];
let selectedProductId = null;

function formatPrice(price) {
    return `$${price.toFixed(2)}`;
}

function getVisibleProducts() {
    return products.filter((product) => {
        const matchesCategory = activeCategory === "all"
            || product.category === activeCategory
            || product.tags.includes(activeCategory);
        const searchableText = `${product.name} ${product.category} ${product.tags.join(" ")}`.toLowerCase();
        return matchesCategory && searchableText.includes(searchTerm);
    });
}

function renderProducts() {
    const visibleProducts = getVisibleProducts();
    resultCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "item" : "items"}`;

    if (!visibleProducts.length) {
        productGrid.innerHTML = `<p class="no-results">No flowers match your search.</p>`;
        return;
    }

    productGrid.innerHTML = visibleProducts.map((product) => `
        <article class="product-card" data-id="${product.id}">
            <div class="product-image" role="button" tabindex="0" aria-label="View ${product.name}">
                <img src="${product.image}" alt="${product.name}">
                <button class="quick-add" type="button" data-add="${product.id}">Add to cart</button>
            </div>
            <div class="product-info">
                <div>
                    <h3>${product.name}</h3>
                    <p>${product.category}</p>
                </div>
                <strong class="product-price">${formatPrice(product.price)}</strong>
            </div>
        </article>
    `).join("");
}

function saveCart() {
    localStorage.setItem("fiorello-cart", JSON.stringify(cart));
}

function renderCart() {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartCount.textContent = itemCount;
    cartTotal.textContent = formatPrice(total);
    document.querySelector(".checkout-button").disabled = cart.length === 0;

    if (!cart.length) {
        cartItems.innerHTML = `<p class="cart-empty">Your cart is waiting for something beautiful.</p>`;
        return;
    }

    cartItems.innerHTML = cart.map((item) => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div>
                <h3>${item.name}</h3>
                <strong>${formatPrice(item.price)}</strong>
                <div class="quantity-control">
                    <button type="button" data-decrease="${item.id}" aria-label="Decrease ${item.name} quantity">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-increase="${item.id}" aria-label="Increase ${item.name} quantity">+</button>
                </div>
            </div>
            <button class="remove-item" type="button" data-remove="${item.id}" aria-label="Remove ${item.name}">&times;</button>
        </div>
    `).join("");
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function addToCart(productId) {
    const product = products.find((item) => item.id === Number(productId));
    if (!product) return;
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, quantity: 1 });
    }
    saveCart();
    renderCart();
    showToast(`${product.name} added to your cart`);
}

function openCart() {
    cartDrawer.classList.add("open");
    cartBackdrop.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
    cartBackdrop.setAttribute("aria-hidden", "false");
}

function closeCart() {
    cartDrawer.classList.remove("open");
    cartBackdrop.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartBackdrop.setAttribute("aria-hidden", "true");
}

function openModal(productId) {
    const product = products.find((item) => item.id === Number(productId));
    if (!product) return;
    selectedProductId = product.id;
    modal.querySelector(".modal-image img").src = product.image;
    modal.querySelector(".modal-image img").alt = product.name;
    modal.querySelector(".modal-details h2").textContent = product.name;
    modal.querySelector(".modal-description").textContent = product.description;
    modal.querySelector(".modal-price").textContent = formatPrice(product.price);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
}

categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
        activeCategory = button.dataset.category;
        categoryButtons.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        renderProducts();
    });
});

productGrid.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    if (addButton) {
        addToCart(addButton.dataset.add);
        return;
    }
    const card = event.target.closest(".product-card");
    if (card) openModal(card.dataset.id);
});

productGrid.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.classList.contains("product-image")) {
        event.preventDefault();
        openModal(event.target.closest(".product-card").dataset.id);
    }
});

cartItems.addEventListener("click", (event) => {
    const increaseButton = event.target.closest("[data-increase]");
    const decreaseButton = event.target.closest("[data-decrease]");
    const removeButton = event.target.closest("[data-remove]");
    let item;

    if (increaseButton) item = cart.find((cartItem) => cartItem.id === Number(increaseButton.dataset.increase));
    if (decreaseButton) item = cart.find((cartItem) => cartItem.id === Number(decreaseButton.dataset.decrease));
    if (removeButton) item = cart.find((cartItem) => cartItem.id === Number(removeButton.dataset.remove));
    if (!item) return;

    if (increaseButton) item.quantity += 1;
    if (decreaseButton) item.quantity -= 1;
    if (removeButton || item.quantity <= 0) {
        cart = cart.filter((cartItem) => cartItem.id !== item.id);
    }
    saveCart();
    renderCart();
});

document.querySelector(".cart-toggle").addEventListener("click", openCart);
document.querySelector(".drawer-close").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

document.querySelector(".search-toggle").addEventListener("click", () => {
    searchPanel.classList.add("open");
    searchPanel.setAttribute("aria-hidden", "false");
    window.setTimeout(() => searchInput.focus(), 100);
});
document.querySelector(".search-close").addEventListener("click", () => {
    searchPanel.classList.remove("open");
    searchPanel.setAttribute("aria-hidden", "true");
});
searchPanel.addEventListener("click", (event) => {
    if (event.target === searchPanel) {
        searchPanel.classList.remove("open");
        searchPanel.setAttribute("aria-hidden", "true");
    }
});
searchInput.addEventListener("input", () => {
    searchTerm = searchInput.value.trim().toLowerCase();
    renderProducts();
});

document.querySelector(".modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
});
document.querySelector(".modal-add-button").addEventListener("click", () => {
    addToCart(selectedProductId);
    closeModal();
});

document.querySelector(".checkout-button").addEventListener("click", () => {
    if (!cart.length) return;
    showToast("Checkout is ready for your delivery details");
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});
mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeCart();
    closeModal();
    searchPanel.classList.remove("open");
    searchPanel.setAttribute("aria-hidden", "true");
});

document.querySelector("#year").textContent = new Date().getFullYear();
renderProducts();
renderCart();