function getCart() {
    return BikBook.lines(BikBook.read());
}

/* =========================
   DARK MODE
========================= */

function toggleTheme() {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem("userTheme", isDark ? "on" : "off");
}

/* =========================
   OPEN BOOK DETAILS
========================= */

function openBook(bookId) {
    window.location.href = `BookDetails.html?id=${encodeURIComponent(bookId)}`;
}

/* =========================
   REMOVE BOOK
========================= */

async function removeFromCart(bookId, event) {
    event.stopPropagation();
    try {
        await BikBook.update(state => {
            state.cart = state.cart.filter(line => line.id !== bookId);
        });
    } catch (error) { alert(error.message); }
}

/* =========================
   CHECKOUT
========================= */

function checkout() {

    const cart = getCart();

    // Check if cart is empty
    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    // Go to checkout page
    window.location.href = "checkout.html";
}

/* =========================
   RENDER CART
========================= */

function renderCart() {

    const cart = getCart();

    const container = document.getElementById("cart-content");

    const navCount = document.getElementById("cart-nav-count");

    // Calculate total quantity
    const totalQuantity = cart.reduce((sum, book) => {
        return sum + (Number(book.quantity) || 1);
    }, 0);

    // Update cart counter in navbar
    if (navCount) {
        navCount.textContent = totalQuantity;
    }

    if (!container) return;

    /* =========================
       EMPTY CART
    ========================= */

    if (cart.length === 0) {

        container.innerHTML = `
            <div class="empty-cart">

                <h2>No items here</h2>

                <p>
                    Your cart is empty.
                    Find a book you love and add it here.
                </p>

                <a class="shop-btn" href="booklist.html">
                    Browse Books
                </a>

            </div>
        `;

        return;
    }

    /* =========================
       CALCULATE TOTAL
    ========================= */

    const subtotal = cart.reduce((sum, book) => {

        const price = Number(book.price) || 0;

        const quantity = Number(book.quantity) || 1;

        return sum + (price * quantity);

    }, 0);

    /* =========================
       DISPLAY CART ITEMS
    ========================= */

    container.innerHTML = `

        <div class="cart-layout">

            <!-- CART ITEMS -->

            <div class="cart-items">

                ${cart.map(book => `

                    <article
                        class="cart-item"
                        data-book-id="${escapeHTML(book.id)}"
                        tabindex="0"
                        role="link"
                    >

                        <img
                            src="${escapeHTML(book.image)}"
                            alt="${escapeHTML(book.title)} book cover"
                        >

                        <div class="cart-item-info">

                            <h3>${escapeHTML(book.title)}</h3>

                            <p class="author">
                                ${escapeHTML(book.author || "Author unavailable")}
                            </p>

                            <p class="cart-price">
                                ${(Number(book.price) || 0).toFixed(2)} EGP
                            </p>

                            <p class="cart-quantity">
                                Quantity: ${Number(book.quantity) || 1}
                            </p>

                        </div>

                        <div class="cart-item-actions">

                            <button
                                class="remove-btn"
                                data-remove-id="${escapeHTML(book.id)}"
                            >
                                Remove
                            </button>

                        </div>

                    </article>

                `).join("")}

            </div>

            <!-- ORDER SUMMARY -->

            <aside class="cart-summary">

                <h2>Order Summary</h2>

                <div class="summary-row">

                    <span>Items (${totalQuantity})</span>

                    <span>${subtotal.toFixed(2)} EGP</span>

                </div>

                <div class="summary-row">

                    <span>Shipping</span>

                    <span>Free</span>

                </div>

                <div class="summary-row summary-total">

                    <span>Total</span>

                    <span>${subtotal.toFixed(2)} EGP</span>

                </div>

                <button
                    class="checkout-btn"
                    onclick="checkout()"
                >
                    Checkout
                </button>

            </aside>

        </div>

    `;

    /* =========================
       CART CARD CLICK
    ========================= */

    container.querySelectorAll(".cart-item").forEach(card => {

        // Click card to open details
        card.addEventListener("click", function () {

            const bookId = this.dataset.bookId;

            openBook(bookId);

        });

        // Keyboard navigation
        card.addEventListener("keydown", function (event) {

            if (event.key === "Enter" && event.target === this) {
                openBook(this.dataset.bookId);
            }

        });

    });

    /* =========================
       REMOVE BUTTON EVENTS
    ========================= */

    container.querySelectorAll(".remove-btn").forEach(button => {

        button.addEventListener("click", function (event) {

            const bookId = this.dataset.removeId;

            removeFromCart(bookId, event);

        });

    });

}

/* =========================
   ESCAPE HTML
========================= */

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];

    });

}

/* =========================
   PAGE LOAD
========================= */

window.addEventListener("DOMContentLoaded", function () {

    // Restore dark mode
    if (localStorage.getItem("userTheme") === "on") {
        document.body.classList.add("dark");
    }

    // Display cart
    renderCart();

});
BikBook.onChange(renderCart);
