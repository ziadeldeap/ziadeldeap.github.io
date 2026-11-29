
/* =========================
   GRID VIEW
========================= */

function setGrid() {
  document.querySelectorAll(".books-container").forEach(container => {
    container.classList.remove("list");
    container.classList.add("grid");
  });
}


/* =========================
   LIST VIEW
========================= */

function setList() {
  document.querySelectorAll(".books-container").forEach(container => {
    container.classList.remove("grid");
    container.classList.add("list");
  });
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
  window.location.href = `BookDetails.html?id=${bookId}`;
}


/* =========================
   ADD TO CART
========================= */

function addToCart(event, button) {

  // Prevent clicking Add to Cart from opening Book Details
  event.stopPropagation();

  const card = button.closest(".book-card");

  // Get book information from the card
  const item = {
    id: card.dataset.id,

    title: card.querySelector("h3").textContent.trim(),

    author: card.querySelector(".author").textContent.trim(),

    price: Number(
      card.querySelector(".price")
        .textContent
        .replace(/[^0-9.]/g, "")
    ),

    image: card.querySelector("img").getAttribute("src"),

    quantity: 1
  };


  // Get saved cart from Local Storage
  let cart = JSON.parse(
    localStorage.getItem("bikBookCart") || "[]"
  );


  // Check if this book already exists in the cart
  const existingBook = cart.find(book => book.id === item.id);


  if (existingBook) {

    // Increase quantity if book already exists
    existingBook.quantity = (existingBook.quantity || 1) + 1;

  } else {

    // Add new book to cart
    cart.push(item);

  }


  // Save updated cart
  localStorage.setItem("bikBookCart", JSON.stringify(cart));


  // Change button appearance
  button.classList.add("added");
  button.textContent = "Added ✓";


  // Optional confirmation
  // alert(item.title + " added to cart!");
}


/* =========================
   CATEGORY FILTER
========================= */

const searchInput = document.getElementById("searchInput");

const sections = document.querySelectorAll(".book-section");

const urlParams = new URLSearchParams(window.location.search);

let selectedCategory = urlParams.get("cat");


/* Category aliases */

const categoryAliases = {

  "selfdev": "self development",

  "self-development": "self development",

  "self development": "self development",

  "science": "science",

  "fiction": "fiction",

  "medical": "medical",

  "tech": "tech",

  "technology": "tech",

  "psychology": "psychology",

  "business": "business",

  "history": "history"

};


/* Normalize category */

if (selectedCategory) {

  selectedCategory = selectedCategory
    .toLowerCase()
    .trim();

  selectedCategory =
    categoryAliases[selectedCategory] || selectedCategory;

}


/* Category descriptions */

const categoryInfo = {

  "self development": {
    title: "Self Development Books",
    description: "Explore books that help you improve yourself and develop new skills."
  },

  "science": {
    title: "Science Books",
    description: "Discover scientific ideas and explore the world around you."
  },

  "fiction": {
    title: "Fiction Books",
    description: "Dive into fictional worlds, unforgettable characters, and exciting stories."
  },

  "medical": {
    title: "Medical Books",
    description: "Explore books related to medicine, health, and the human body."
  },

  "tech": {
    title: "Technology Books",
    description: "Discover books about technology, innovation, and the digital world."
  },

  "psychology": {
    title: "Psychology Books",
    description: "Explore books about the human mind, behavior, and emotions."
  },

  "business": {
    title: "Business Books",
    description: "Learn about business, management, and entrepreneurship."
  },

  "history": {
    title: "History Books",
    description: "Explore historical events, civilizations, and stories from the past."
  }

};


/* Change heading if category is selected */

if (selectedCategory && categoryInfo[selectedCategory]) {

  document.getElementById("page-title").textContent =
    categoryInfo[selectedCategory].title;

  document.getElementById("page-description").textContent =
    categoryInfo[selectedCategory].description;

}


/* =========================
   SEARCH + FILTER
========================= */

function filterBooks() {

  const searchValue = searchInput.value
    .toLowerCase()
    .trim();

  let totalVisibleBooks = 0;


  sections.forEach(section => {

    const sectionCategory = section.dataset.section
      .toLowerCase();

    const cards = section.querySelectorAll(".book-card");

    let visibleBooksInSection = 0;


    // Check category
    const matchesCategory =
      !selectedCategory ||
      sectionCategory === selectedCategory;


    cards.forEach(card => {

      const title = card.querySelector("h3")
        .textContent.toLowerCase();

      const author = card.querySelector(".author")
        .textContent.toLowerCase();


      // Check search
      const matchesSearch =
        title.includes(searchValue) ||
        author.includes(searchValue);


      if (matchesCategory && matchesSearch) {

        card.style.display = "";
        visibleBooksInSection++;

      } else {

        card.style.display = "none";

      }

    });


    // Show section if it contains visible books
    if (visibleBooksInSection > 0) {

      section.style.display = "";
      totalVisibleBooks += visibleBooksInSection;

    } else {

      section.style.display = "none";

    }

  });


  // No results message
  const noResults = document.getElementById("no-results");

  if (totalVisibleBooks === 0) {

    noResults.style.display = "block";

  } else {

    noResults.style.display = "none";

  }

}


/* Search event */

searchInput.addEventListener("input", filterBooks);


/* =========================
   CARD KEYBOARD ACCESS
========================= */

document.querySelectorAll(".book-card").forEach(card => {

  card.addEventListener("keydown", function (event) {

    if (event.key === "Enter" || event.key === " ") {

      event.preventDefault();

      openBook(this.dataset.id);

    }

  });

});


/* =========================
   PAGE LOAD
========================= */

window.addEventListener("DOMContentLoaded", function () {

  // Restore theme
  if (localStorage.getItem("userTheme") === "on") {
    document.body.classList.add("dark");
  }

  // Apply category and search
  filterBooks();

});

/* =========================
   ADD WISHLIST BUTTONS
========================= */

document.addEventListener("DOMContentLoaded", function () {

    const cards = document.querySelectorAll(".book-card");

    cards.forEach(card => {

        const info = card.querySelector(".book-info");

        const button = document.createElement("button");

        button.className = "wishlist-btn";
        button.innerHTML = "♡ Add to Wishlist";

        button.addEventListener("click", function (event) {

            event.stopPropagation();

            const book = {

                id: card.dataset.id,

                title: card.querySelector("h3").textContent,

                author: card.querySelector(".author").textContent.replace(/^By\s*/i, ""),

                price: parseFloat(card.querySelector(".price").textContent.replace(/[^0-9.]/g, "")),

                image: card.querySelector("img").getAttribute("src"),

                quantity: 1

            };

            addToWishlist(book);

        });

        info.appendChild(button);

    });

});

/* =========================
   ADD TO WISHLIST
========================= */

function addToWishlist(book) {

    const wishlist = JSON.parse(
        localStorage.getItem("bikBookWishlist") || "[]"
    );

    const exists = wishlist.some(item =>
        String(item.id) === String(book.id)
    );

    if (exists) {

        alert("This book is already in your wishlist!");
        return;

    }

    wishlist.push(book);

    localStorage.setItem(
        "bikBookWishlist",
        JSON.stringify(wishlist)
    );

    /*alert("Book added to wishlist!");*/

}