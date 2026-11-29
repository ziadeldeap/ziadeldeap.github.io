
/* =========================
   WISHLIST STORAGE
========================= */

const WISHLIST_KEY = "bikBookWishlist";
const CART_KEY = "bikBookCart";


function getWishlist() {

    return JSON.parse(
        localStorage.getItem(WISHLIST_KEY) || "[]"
    );

}


function saveWishlist(wishlist) {

    localStorage.setItem(
        WISHLIST_KEY,
        JSON.stringify(wishlist)
    );

}


/* =========================
   DISPLAY WISHLIST
========================= */

function renderWishlist() {

    const wishlist = getWishlist();

    const container = document.getElementById("wishlist-content");


    if (wishlist.length === 0) {

        container.innerHTML = `
            <div class="empty-wishlist">

                <h2>Your Wishlist is Empty ❤️</h2>

                <p>
                    You haven't added any books to your wishlist yet.
                </p>

                <a href="booklist.html" class="shop-btn">
                    Browse Books
                </a>

            </div>
        `;

        return;

    }


    container.innerHTML = wishlist.map(book => `

        <div class="wishlist-card">

            <img
                src="${escapeHTML(book.image)}"
                alt="${escapeHTML(book.title)}"
            >

            <h3>${escapeHTML(book.title)}</h3>

            <p class="author">
                ${escapeHTML(book.author || "Author unavailable")}
            </p>

            <p class="price">
                ${(Number(book.price) || 0).toFixed(2)} EGP
            </p>

            <div class="wishlist-actions">

                <button
                    class="add-cart-btn"
                    data-cart-id="${escapeHTML(book.id)}"
                >
                    Add to Cart
                </button>

                <button
                    class="remove-wishlist-btn"
                    data-remove-id="${escapeHTML(book.id)}"
                >
                    Remove
                </button>

            </div>

        </div>

    `).join("");


    /* Remove Events */

    container.querySelectorAll(".remove-wishlist-btn")
        .forEach(button => {

            button.addEventListener("click", function() {

                removeFromWishlist(this.dataset.removeId);

            });

        });


    /* Add to Cart Events */

    container.querySelectorAll(".add-cart-btn")
        .forEach(button => {

            button.addEventListener("click", function() {

                moveToCart(this.dataset.cartId);

            });

        });

}


/* =========================
   ADD TO WISHLIST
========================= */

function addToWishlist(book) {

    const wishlist = getWishlist();

    const exists = wishlist.some(item =>
        String(item.id) === String(book.id)
    );

    if (exists) {

        alert("This book is already in your wishlist.");
        return;

    }

    wishlist.push(book);

    saveWishlist(wishlist);

    alert("Book added to wishlist!");

}


/* =========================
   REMOVE FROM WISHLIST
========================= */

function removeFromWishlist(bookId) {

    const wishlist = getWishlist();

    const updatedWishlist = wishlist.filter(book =>
        String(book.id) !== String(bookId)
    );

    saveWishlist(updatedWishlist);

    renderWishlist();

}


/* =========================
   MOVE TO CART
========================= */

function moveToCart(bookId) {

    const wishlist = getWishlist();

    const book = wishlist.find(item =>
        String(item.id) === String(bookId)
    );

    if (!book) return;


    const cart = JSON.parse(
        localStorage.getItem(CART_KEY) || "[]"
    );

    const exists = cart.find(item =>
        String(item.id) === String(bookId)
    );


    if (exists) {

        exists.quantity = (Number(exists.quantity) || 1) + 1;

    } else {

        cart.push({
            ...book,
            quantity: 1
        });

    }


    localStorage.setItem(CART_KEY, JSON.stringify(cart));

    removeFromWishlist(bookId);

    /*alert("Book added to cart!");*/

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

window.addEventListener("DOMContentLoaded", function() {

    if (localStorage.getItem("userTheme") === "on") {

        document.body.classList.add("dark");

    }

    renderWishlist();

});

function toggleTheme() {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem("userTheme", isDark ? "on" : "off");
}