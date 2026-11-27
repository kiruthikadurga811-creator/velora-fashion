
/* ===== VELORA PRODUCT CATALOGUE ===== */

const CART_KEY = "veloraCart";
const WISHLIST_KEY = "veloraWishlist";

const products = [
    {
        id: 1,
        name: "The Signature Dress",
        category: "Women",
        price: 2499,
        label: "BESTSELLER",
        image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 2,
        name: "Everyday Classic Blazer",
        category: "Men",
        price: 3299,
        label: "NEW",
        image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        name: "The Everyday Tote",
        category: "Accessories",
        price: 1899,
        label: "TRENDING",
        image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 4,
        name: "Street Luxe Sneakers",
        category: "Footwear",
        price: 2799,
        label: "POPULAR",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 5,
        name: "Minimal Everyday Look",
        category: "Women",
        price: 2199,
        label: "NEW",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 6,
        name: "Modern Streetwear",
        category: "Men",
        price: 1999,
        label: "TRENDING",
        image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 7,
        name: "Classic Shoulder Bag",
        category: "Accessories",
        price: 1599,
        label: "ESSENTIAL",
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 8,
        name: "Everyday Sneakers",
        category: "Footwear",
        price: 2399,
        label: "NEW",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80"
    }
];

function readStorage(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    } catch {
        return fallback;
    }
}

let cart = readStorage(CART_KEY, []);
let wishlist = readStorage(WISHLIST_KEY, []);

if (!Array.isArray(cart)) cart = [];
if (!Array.isArray(wishlist)) wishlist = [];

function formatPrice(price) {
    return "₹" + price.toLocaleString("en-IN");
}

function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const count = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const element = document.getElementById("cart-count");
    if (element) element.textContent = count;
}

function addToCart(id) {
    const product = products.find(item => item.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    saveCart();
    alert(product.name + " added to your bag!");
}

function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
    } else {
        wishlist.push(id);
    }

    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    renderProducts();
}

function renderProducts() {
    const grid = document.getElementById("product-grid");
    if (!grid) return;

    const search = document.getElementById("product-search")
        .value.trim().toLowerCase();

    const category = document.getElementById("category-filter").value;
    const sort = document.getElementById("price-sort").value;

    let filtered = products.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(search) ||
            product.category.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || product.category === category;

        return matchesSearch && matchesCategory;
    });

    if (sort === "low") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
        filtered.sort((a, b) => b.price - a.price);
    }

    grid.innerHTML = filtered.map(product => {
        const isWishlisted = wishlist.includes(product.id);

        return `
            <article class="product-card">
                <div class="product-image">
                    <span class="product-tag">${product.label}</span>

                    <button
                        class="wishlist ${isWishlisted ? "active" : ""}"
                        onclick="toggleWishlist(${product.id})"
                        aria-label="Toggle wishlist"
                        aria-pressed="${isWishlisted}">
                        ${isWishlisted ? "♥" : "♡"}
                    </button>

                    <img
                        src="${product.image}"
                        alt="${product.name}"
                        loading="lazy">

                    <button
                        class="quick-add"
                        onclick="addToCart(${product.id})">
                        ADD TO BAG +
                    </button>
                </div>

                <div class="product-info">
                    <div>
                        <h3>${product.name}</h3>
                        <p>${product.category} Collection</p>
                    </div>
                    <span class="price">${formatPrice(product.price)}</span>
                </div>
            </article>
        `;
    }).join("");

    document.getElementById("results-count").textContent =
        `Showing ${filtered.length} of ${products.length} products`;

    document.getElementById("no-products").hidden =
        filtered.length !== 0;
}

// Connect the search and filters
document.getElementById("product-search")
    .addEventListener("input", renderProducts);

document.getElementById("category-filter")
    .addEventListener("change", renderProducts);

document.getElementById("price-sort")
    .addEventListener("change", renderProducts);

// Initial render
renderProducts();
updateCartCount();

