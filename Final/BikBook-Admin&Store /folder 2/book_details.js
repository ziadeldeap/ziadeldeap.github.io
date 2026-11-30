
// Default Audio

let defaultAudio =
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";


// Books Data

let books = [

  {
    id: 1,
    title: "Alice in Wonderland",
    author: "Lewis Carroll",
    desc: "Fantasy adventure book.",
    img: "images/alice.jpg",
    pdf: "https://www.gutenberg.org/files/11/11-h/11-h.htm",
    audio: "",

    publisher: "Diwan Bookstore",
    location: "https://www.google.com/maps?q=Diwan+Bookstore+Zamalek+Cairo&output=embed",

    aboutBook: "A curious girl embarks on a fascinating trip into a fantastical sphere full of odd creatures and inventiveness.",
    aboutAuthor: "Lewis Carroll was an English writer famous for his imaginative fantasy storytelling.",

    fakeRating: 4.7,
    reviews: 236
  },

  {
    id: 2,
    title: "Frankenstein",
    author: "Mary Shelley",
    desc: "A scientist creates life.",
    img: "images/frank.jpg",
    pdf: "https://www.gutenberg.org/files/84/84-h/84-h.htm",
    audio: "",

    publisher: "AUC Bookstore",
    location: "https://www.google.com/maps?q=AUC+Bookstore+Tahrir+Cairo&output=embed",

    aboutBook: "A powerful story about science, ambition, and creating life beyond human limits.",
    aboutAuthor: "Mary Shelley was one of the first science fiction writers in history.",

    fakeRating: 4.3,
    reviews: 184
  },

  {
    id: 3,
    title: "Dracula",
    author: "Bram Stoker",
    desc: "Vampire story.",
    img: "images/dracula.jpg",
    pdf: "https://www.gutenberg.org/files/345/345-h/345-h.htm",
    audio: "",

    publisher: "Shorouk Bookstore",
    location: "https://www.google.com/maps?q=Shorouk+Bookstore+Cairo&output=embed",

    aboutBook: "A dark horror story about Count Dracula and his terrifying influence.",
    aboutAuthor: "Bram Stoker was an Irish writer known for creating Dracula, the iconic vampire.",

    fakeRating: 4.8,
    reviews: 312
  },

  {
    id: 4,
    title: "Sherlock Holmes",
    author: "Arthur Conan Doyle",
    desc: "Detective stories.",
    img: "images/sherlock.jpg",
    pdf: "https://www.gutenberg.org/files/1661/1661-h/1661-h.htm",
    audio: "",

    publisher: "Madbouly Bookstore",
    location: "https://www.google.com/maps?q=Madbouly+Bookstore+Downtown+Cairo&output=embed",

    aboutBook: "A series of detective cases solved through logic and observation.",
    aboutAuthor: "Arthur Conan Doyle was the creator of the legendary detective Sherlock Holmes.",

    fakeRating: 4.6,
    reviews: 95
  },

  {
    id: 5,
    title: "The Time Machine",
    author: "H.G. Wells",
    desc: "Time travel story.",
    img: "images/time.jpg",
    pdf: "https://www.gutenberg.org/files/35/35-h/35-h.htm",
    audio: "",

    publisher: "Alef Bookstore",
    location: "https://www.google.com/maps?q=Alef+Bookstore+Cairo&output=embed",

    aboutBook: "A science fiction journey exploring the future of humanity.",
    aboutAuthor: "H.G. Wells is known as the father of science fiction.",

    fakeRating: 4.4,
    reviews: 167
  },

  {
    id: 6,
    title: "Treasure Island",
    author: "Robert Louis Stevenson",
    desc: "Pirate adventure.",
    img: "images/treasure.jpg",
    pdf: "https://www.gutenberg.org/files/120/120-h/120-h.htm",
    audio: "",

    publisher: "Dar El Shorouk",
    location: "https://www.google.com/maps?q=Dar+El+Shorouk+Cairo&output=embed",

    aboutBook: "A thrilling pirate adventure full of treasure hunts and danger.",
    aboutAuthor: "Robert Louis Stevenson was a Scottish novelist known for adventure stories.",

    fakeRating: 4.2,
    reviews: 143
  },

  {
    id: 7,
    title: "Pride and Prejudice",
    author: "Jane Austen",
    desc: "Romance novel.",
    img: "images/pride.jpg",
    pdf: "https://www.gutenberg.org/files/1342/1342-h/1342-h.htm",
    audio: "",

    publisher: "Diwan Bookstore",
    location: "https://www.google.com/maps?q=Diwan+Bookstore+Zamalek+Cairo&output=embed",

    aboutBook: "A romantic novel about love, society, and misunderstandings.",
    aboutAuthor: "Jane Austen was one of the greatest English novelists.",

    fakeRating: 4.9,
    reviews: 421
  },

  {
    id: 8,
    title: "War of the Worlds",
    author: "H.G. Wells",
    desc: "Alien invasion story.",
    img: "images/war.jpg",
    pdf: "https://www.gutenberg.org/files/36/36-h/36-h.htm",
    audio: "audios/waroftheworlds_03_wells_64kb.mp3",

    publisher: "AUC Bookstore",
    location: "https://www.google.com/maps?q=AUC+Bookstore+Tahrir+Cairo&output=embed",

    aboutBook: "A science fiction story about humanity fighting alien invaders.",
    aboutAuthor: "H.G. Wells was a visionary writer who shaped modern science fiction.",

    fakeRating: 4.5,
    reviews: 208
  }

];


const requested = new URLSearchParams(location.search).get("id") || 1;
const bookID = BikBook.canonicalID(requested);
const detailID = BikBook.classicID(bookID);
const extras = books.find(entry => entry.id === detailID);
const book = {...extras, id:detailID};

function renderDetails() {
  const state = BikBook.read();
  const record = state.books.find(row => row.bookID === bookID);
  const main = document.querySelector("main");
  const missing = document.getElementById("book-unavailable");
  main.hidden = !record;
  missing.hidden = Boolean(record);
  if (!record) return;
  Object.assign(book, {title:record.title, author:record.author, price:record.price, img:BikBook.image(record)});
  document.getElementById("title").textContent = book.title;
  document.getElementById("author").textContent = book.author;
  const category = state.categories.find(row => row.categoryID === record.categoryID)?.categoryName;
  document.getElementById("desc").textContent = [extras?.desc, category, record.price + " EGP",
    record.stockQty ? record.stockQty + " in stock" : "Out of stock"].filter(Boolean).join(" · ");
  document.getElementById("img").src = book.img;
  updateFavoriteButton();
}
BikBook.onChange(renderDetails);
renderDetails();

// Display Fake Rating

function displayFakeRating() {

  let fullStars = Math.round(book.fakeRating);

  let starsHTML = "";

  for (let i = 1; i <= 5; i++) {

    starsHTML += i <= fullStars ? "★" : "☆";

  }

  document.getElementById("fakeRating").innerHTML = `

        <span class="fake-stars">${starsHTML}</span>

        <span class="rating-number">${book.fakeRating}/5</span>

        <small>(${book.reviews} reviews)</small>

    `;

}

if (extras) displayFakeRating();


// Display About Book and Author

if (extras) document.getElementById("content").innerHTML += `

    <section class="box">

        <h3>About the Book</h3>

        <p>${book.aboutBook}</p>

    </section>


    <section class="box">

        <h3>About the Author</h3>

        <p>${book.aboutAuthor}</p>

    </section>

`;


// Publisher Location

if (extras) document.getElementById("content").innerHTML += `

    <section class="box">

        <h3>Publisher Location</h3>

        <iframe
            src="${book.location}"
            width="100%"
            height="300"
            style="border:0; border-radius:10px;">
        </iframe>

    </section>

`;


// Open PDF

function openPDF() {

  document.getElementById("content").innerHTML = `

        <section class="box">

            <h3>PDF Version</h3>

            <iframe
                src="${book.pdf}"
                width="100%"
                height="500px"
                style="border:none;">
            </iframe>

        </section>

    `;

}


// Show Audio

function showAudio() {

  let audioSrc = book.audio ? book.audio : defaultAudio;

  document.getElementById("content").innerHTML = `

        <section class="box">

            <h3>Audio Version</h3>

            <audio controls style="width:100%">

                <source src="${audioSrc}" type="audio/mpeg">

            </audio>

        </section>

    `;

}


// User Rating

let currentRating = 0;

const stars = document.querySelectorAll("#stars span");


// Load Saved Rating

function loadRating() {

  let savedRating = localStorage.getItem("rating_" + book.id);

  if (savedRating) {

    currentRating = Number(savedRating);

    updateStars();

    document.getElementById("ratingText").innerText =
      "Your rating: " + currentRating + "/5";

  }

}


// Update Stars Appearance

function updateStars() {

  stars.forEach(star => {

    let value = Number(star.dataset.value);

    if (value <= currentRating) {

      star.classList.add("active");

    } else {

      star.classList.remove("active");

    }

  });

}


// Save Rating Immediately When Clicking a Star

stars.forEach(star => {

  star.addEventListener("click", function () {

    currentRating = Number(this.dataset.value);

    // Update Stars

    updateStars();

    // Save Rating

    localStorage.setItem(
      "rating_" + book.id,
      currentRating
    );

    // Update Text

    document.getElementById("ratingText").innerText =
      "Your rating: " + currentRating + "/5";


    // Update Favorite Rating If Book Is Already Saved

    let favs = JSON.parse(
      localStorage.getItem("myFavorites")
    ) || [];

    let existingBook = favs.find(item => item.id == book.id);

    if (existingBook) {

      existingBook.rating = currentRating;

      localStorage.setItem(
        "myFavorites",
        JSON.stringify(favs)
      );

    }

  });

});


// Favorite Heart


async function toggleFavorite() {
  try {
    await BikBook.update(state => {
      if (!state.books.some(row => row.bookID === bookID)) throw new Error("This book is no longer available.");
      if (state.wishlist.includes(bookID)) state.wishlist = state.wishlist.filter(id => id !== bookID);
      else state.wishlist.push(bookID);
    });
  } catch (error) { alert(error.message); }
}
function updateFavoriteButton() {
  const saved = BikBook.read().wishlist.includes(bookID);
  const button = document.getElementById("favoriteBtn");
  button.textContent = saved ? "♥" : "♡";
  button.classList.toggle("active", saved);
  button.setAttribute("aria-pressed", String(saved));
}

document.getElementById("versions").hidden = !extras;

// Theme Toggle

function toggleTheme() {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem("userTheme", isDark ? "on" : "off");
}


// Load Saved Settings

window.onload = function () {

  // Restore Theme

  if (localStorage.getItem("userTheme") === "on") {

    document.body.classList.add("dark");

  }

  // Restore Rating

  loadRating();

  // Restore Favorite Heart

  updateFavoriteButton();

};


// Reader Comments (stored locally per book on this browser)
const commentForm = document.getElementById("commentForm");
const commentsList = document.getElementById("commentsList");
const commentStorageKey = "bookComments_" + book.id;

function escapeCommentText(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  }[char]));
}

function getBookComments() {
  try { return JSON.parse(localStorage.getItem(commentStorageKey) || "[]"); }
  catch { return []; }
}

function renderComments() {
  const comments = getBookComments();
  if (!comments.length) {
    commentsList.innerHTML = '<p class="no-comments">No comments yet. Be the first to share your opinion!</p>';
    return;
  }
  commentsList.innerHTML = comments.map(comment => `
    <article class="comment-card">
      <div class="comment-head"><strong>${escapeCommentText(comment.name)}</strong><time>${escapeCommentText(comment.date)}</time></div>
      <p>${escapeCommentText(comment.text)}</p>
      <button class="delete-comment" type="button" data-comment-id="${escapeCommentText(comment.id)}" aria-label="Delete comment">Delete</button>
    </article>
  `).join("");
}


commentForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("commentName").value.trim();
  const text = document.getElementById("commentText").value.trim();
  if (!name || !text) return;
  const comments = getBookComments();
  comments.unshift({
    id: String(Date.now()) + Math.random().toString(16).slice(2),
    name, text,
    date: new Date().toLocaleString()
  });
  localStorage.setItem(commentStorageKey, JSON.stringify(comments));
  commentForm.reset();
  renderComments();
});

commentsList.addEventListener("click", event => {
  const button = event.target.closest(".delete-comment");
  if (!button) return;
  const comments = getBookComments().filter(comment => comment.id !== button.dataset.commentId);
  localStorage.setItem(commentStorageKey, JSON.stringify(comments));
  renderComments();
});
renderComments();
