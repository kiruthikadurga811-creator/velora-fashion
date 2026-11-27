
const CART_KEY = "veloraCart";

const productImages = {
    "The Signature Dress":
        "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=300&q=80",

    "Everyday Classic Blazer":
        "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=300&q=80",

    "The Everyday Tote":
        "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=300&q=80",

    "Street Luxe Sneakers":
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80"
};

function getCart() {
    try {
        const items = JSON.parse(localStorage.getItem("veloraCart") || "[]");
        if (!Array.isArray(items)) return [];

        return items.filter(item =>
            item &&
            Number.isInteger(item.id) &&
            typeof item.name === "string" &&
            Number.isFinite(item.price) &&
            item.price >= 0 &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        );
    } catch {
        return [];
    }
}


function saveCart(cart) {
    localStorage.setItem("veloraCart", JSON.stringify(cart));
}

function formatPrice(amount) {
    return "₹" + amount.toLocaleString("en-IN");
}

function updateHeaderCount(cart) {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById("cart-count").textContent = count;
}
function changeQuantity(id, change) {
    const cart = getCart();
    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += change;

    saveCart(cart.filter(product => product.quantity > 0));
    renderCart();
}

function removeItem(id) {
    const cart = getCart().filter(item => item.id !== id);
    saveCart(cart);
    renderCart();
}

function renderCart() {
    const cart = getCart();
    const container = document.getElementById("cart-content");

    updateHeaderCount(cart);

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <h2>Your bag is waiting.</h2>
                <p>Discover something beautiful for your wardrobe.</p>
                <a href="index.html#products" class="primary-btn">
                    EXPLORE COLLECTION ↗
                </a>
            </div>
        `;
        return;
    }

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    // Demo shipping policy: free shipping at ₹1,999.
    const shipping = subtotal >= 1999 ? 0 : 99;
    const total = subtotal + shipping;

    const itemsHTML = cart.map(item => {
        const image = productImages[item.name] || "";

        return `
            <article class="cart-item">
                <img src="${image}" alt="${item.name.replace(/[<>&"]/g, "")}">

                <div>
                    <h3>${item.name.replace(/[<>&"]/g, "")}</h3>
                    <p>Premium Collection</p>

                    <div class="quantity-control">
                        <button
                            onclick="changeQuantity(${item.id}, -1)"
                            aria-label="Decrease quantity">−</button>

                        <span>${item.quantity}</span>

                        <button
                            onclick="changeQuantity(${item.id}, 1)"
                            aria-label="Increase quantity">+</button>
                    </div>

                    <button
                        class="remove-btn"
                        onclick="removeItem(${item.id})"
                        Remove item
                    </button>
                </div>

                <div class="item-price">
                    ${formatPrice(item.price * item.quantity)}
                </div>
            </article>
        `;
    }).join("");

    container.innerHTML = `
        <div class="cart-layout">
            <section aria-label="Shopping bag items">
                ${itemsHTML}
            </section>

            <aside class="order-summary">
                <h2>Order summary</h2>

                <div class="summary-row">
                    <span>Subtotal</span>
                    <span>${formatPrice(subtotal)}</span>
                </div>

                <div class="summary-row">
                    <span>Shipping</span>
                    <span>${shipping === 0 ? "FREE" : formatPrice(shipping)}</span>
                </div>

                <div class="summary-row summary-total">
                    <span>Total</span>
                    <span>${formatPrice(total)}</span>
                </div>

                <button
                    class="checkout-btn"
                    onclick="demoCheckout()">
                    CONTINUE TO CHECKOUT →
                </button>

                <p style="font-size:10px;color:#77756f;margin-top:14px;">
                    Demo only. No payment will be collected.
                </p>
            </aside>
        </div>
    `;
}


async function demoCheckout() {
    const cart = getCart();

    if (cart.length === 0) {
        alert("Your bag is empty!");
        return;
    }

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const shipping = subtotal >= 1999 ? 0 : 99;
    const total = subtotal + shipping;

    const orderButton = document.querySelector(".checkout-btn");
    orderButton.disabled = true;
    orderButton.textContent = "PLACING ORDER...";

    try {
        const response = await fetch(
            "https://9sfrn2qpih.execute-api.eu-north-1.amazonaws.com/prod/orders",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    items: cart.map(item => ({
                        productId: String(item.id),
                        name: item.name,
                        quantity: item.quantity,
                        price: item.price
                    })),
                    total: total
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Order could not be placed.");
        }

        alert(
            "Thank you for shopping with VELORA!\n" +
            "Order ID: " + result.orderId
        );

        localStorage.removeItem(CART_KEY);
        renderCart();

    } catch (error) {
        console.error("Checkout error:", error);

        alert(
            "Unable to place your order right now. " +
            "Please try again.\n" + error.message
        );

    } finally {
        const button = document.querySelector(".checkout-btn");

        if (button) {
            button.disabled = false;
            button.textContent = "CONTINUE TO CHECKOUT →";
        }
    }
}


renderCart();
