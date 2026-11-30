function getWishlist() {
    const state = BikBook.read();
    return state.wishlist.map(id => state.books.find(book => book.bookID === id))
        .filter(Boolean).map(book => ({...book, id:book.bookID, image:BikBook.image(book)}));
}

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
                    data-cart-id="${escapeHTML(book.id)}" ${book.stockQty > 0 ? "" : "disabled"}
                >
                    ${book.stockQty > 0 ? "Add to Cart" : "Out of stock"}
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


async function removeFromWishlist(id) {
    try {
        await BikBook.update(state => {
            state.wishlist = state.wishlist.filter(bookID => bookID !== id);
        });
    } catch (error) { alert(error.message); }
}

async function moveToCart(id) {
    try {
        await BikBook.update(state => {
            BikBook.addToCart(state, id);
            state.wishlist = state.wishlist.filter(bookID => bookID !== id);
        });
    } catch (error) { alert(error.message); }
}

BikBook.onChange(renderWishlist);

/* =========================
   PAGE LOAD
========================= */

window.addEventListener("DOMContentLoaded", function() {

    if (localStorage.getItem("userTheme") === "on") {

        document.body.classList.add("dark");

    }

    renderWishlist();

});
