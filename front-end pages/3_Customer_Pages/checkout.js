let discountPercentage = 0;

const promoCodes = {
    "BOOK10": 10,
    "BIK20": 20
};

function renderOrderSummary() {

    const cart = getCart();
    const container = document.getElementById("order-items");

    let subtotal = 0;

    container.innerHTML = cart.map(book => {

        const price = Number(book.price) || 0;
        const quantity = Number(book.quantity) || 1;

        const itemTotal = price * quantity;

        subtotal += itemTotal;

        return `
            <div class="book">
                <span>
                    ${escapeHTML(book.title)} (x${quantity})
                </span>

                <span>
                    ${itemTotal.toFixed(2)} EGP
                </span>
            </div>
        `;

    }).join("");

    document.getElementById("subtotal").textContent =
        subtotal.toFixed(2) + " EGP";

    updateTotal();
}


// Apply Promo Code
function applyPromoCode() {

    const input = document.getElementById("promo-code");
    const message = document.getElementById("promo-message");

    const code = input.value.trim().toUpperCase();

    if (promoCodes[code]) {

        discountPercentage = promoCodes[code];

        message.textContent =
            `Success! ${discountPercentage}% discount applied.`;

        message.style.color = "green";

    } else {

        discountPercentage = 0;

        message.textContent = "Invalid promo code.";

        message.style.color = "red";
    }

    updateTotal();
}


// Update Total
function updateTotal() {

    const subtotalText =
        document.getElementById("subtotal").textContent;

    const subtotal = parseFloat(subtotalText) || 0;

    const discountAmount =
        subtotal * discountPercentage / 100;

    const total = subtotal - discountAmount;

    document.getElementById("discount").textContent =
        discountAmount.toFixed(2) + " EGP";

    document.getElementById("total").textContent =
        total.toFixed(2) + " EGP";
}


// Display order summary
window.addEventListener("DOMContentLoaded", function () {

    renderOrderSummary();

});


function placeOrder() {

    const cart = getCart();

    if (cart.length === 0) {
        alert("Your cart is empty! Please add books first.");
        return;
    }

    const inputs = document.querySelectorAll("input[required]");

    for (const input of inputs) {

        if (!input.value.trim()) {

            alert("Please fill in all required shipping and payment details.");

            input.focus();
            return;
        }
    }

    alert("Order placed successfully! Thank you for shopping with us.");

    saveCart([]);

    window.location.href = "index.html";
}


/**function renderOrderSummary() {

    const cart = getCart();

    const container = document.getElementById("order-items");

    let subtotal = 0;

    container.innerHTML = cart.map(book => {

        const price = Number(book.price) || 0;
        const quantity = Number(book.quantity) || 1;

        const itemTotal = price * quantity;

        subtotal += itemTotal;

        return `
            <div class="book">
                <span>
                    ${escapeHTML(book.title)} (x${quantity})
                </span>

                <span>
                    ${itemTotal.toFixed(2)} EGP
                </span>
            </div>
        `;

    }).join("");


    document.getElementById("subtotal").textContent =
        subtotal.toFixed(2) + " EGP";

    document.getElementById("total").textContent =
        subtotal.toFixed(2) + " EGP";

}


// Display order summary
window.addEventListener("DOMContentLoaded", function () {

    renderOrderSummary();

});

function placeOrder() {
    const cart = getCart();

    if (cart.length === 0) {
        alert("Your cart is empty! Please add books first.");
        return;
    }

    // Check if there are required inputs left empty
    const inputs = document.querySelectorAll("input[required]");
    for (const input of inputs) {
        if (!input.value.trim()) {
            alert("Please fill in all required shipping and payment details.");
            input.focus();
            return;
        }
    }

    alert("Order placed successfully! Thank you for shopping with us.");

    // Clear cart after placing order
    saveCart([]);

    // Redirect back to home page
    window.location.href = "index.html";
}**/