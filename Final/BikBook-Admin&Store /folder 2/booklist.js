const search = document.getElementById("searchInput");
const sections = document.getElementById("books-sections");
const params = new URLSearchParams(location.search);
const categoryFilter = params.get("cat") || location.hash.slice(1);
// Preserve category bookmarks shared before categories had stable IDs.
const legacyCategories = {
  self:"Personal Development", selfdev:"Personal Development", "self-development":"Personal Development",
  "self development":"Personal Development", tech:"Technology", medical:"Science",
  fiction:["Classics","Adventure","Horror","Mystery","Science Fiction","Children’s Books"]
};
let view = "grid";
function setGrid() { view = "grid"; renderCatalogue(); }
function setList() { view = "list"; renderCatalogue(); }
const cardRatings = {"1": ["★★★★☆", "4.2"], "18": ["★★★★★", "4.9"], "21": ["★★★★★", "4.8"], "2": ["★★★★★", "4.8"], "15": ["★★★★☆", "4.2"], "25": ["★★★★☆", "4.4"], "3": ["★★★★☆", "4.4"], "12": ["★★★★☆", "4.1"], "14": ["★★★★☆", "4.4"], "16": ["★★★★★", "4.6"], "23": ["★★★★☆", "4.5"], "4": ["★★★★☆", "4.1"], "10": ["★★★★★", "4.7"], "5": ["★★★★★", "4.7"], "11": ["★★★★★", "4.6"], "6": ["★★★★☆", "4.3"], "9": ["★★★★☆", "4.3"], "19": ["★★★★★", "4.7"], "7": ["★★★★☆", "4.5"], "20": ["★★★★☆", "4.5"], "24": ["★★★★★", "4.6"], "8": ["★★★★★", "4.9"], "13": ["★★★★★", "4.8"], "17": ["★★★★☆", "4.2"], "22": ["★★★★☆", "4.3"]};
function renderCatalogue() {
  const state = BikBook.read();
  const query = search.value.trim().toLowerCase();
  const sectionsHTML = [];
  const key = (categoryFilter || "").toLowerCase();
  const names = [].concat(legacyCategories[key] || key).map(name => name.toLowerCase());
  const matches = state.categories.filter(row => row.categoryID === categoryFilter ||
    names.includes(row.categoryName.toLowerCase()));
  document.getElementById("page-title").textContent = categoryFilter
    ? (matches.length === 1 ? matches[0].categoryName : key === "fiction" ? "Fiction" : "Category") + " Books" : "Explore Our Books";
  for (const row of state.categories) {
    if (categoryFilter && !matches.includes(row)) continue;
    const books = state.books.filter(book => book.categoryID === row.categoryID &&
      (book.title + " " + book.author).toLowerCase().includes(query));
    if (!books.length) continue;
    sectionsHTML.push(`<section class="book-section"><div class="section-header"><h2>${escapeHTML(row.categoryName)}</h2></div>
      <div class="books-container ${view}">${books.map(book => {
        const rating = cardRatings[BikBook.classicID(book.bookID)];
        const saved = state.wishlist.includes(book.bookID);
        return `<article class="book-card" data-id="${escapeHTML(book.bookID)}" tabindex="0" role="link" aria-label="View details for ${escapeHTML(book.title)}">
          <div class="book-image"><img src="${escapeHTML(BikBook.image(book))}" loading="lazy" alt="${escapeHTML(book.title)} book cover"></div>
          <div class="book-info"><h3>${escapeHTML(book.title)}</h3><p class="author">By ${escapeHTML(book.author)}</p>
          <p class="price">${book.price} EGP</p>
          ${rating ? `<div class="rating"><span class="stars">${rating[0]}</span><span class="rating-number">${rating[1]}</span></div>` : ""}
          <button class="cart-btn" ${book.stockQty > 0 ? "" : "disabled"}>${book.stockQty > 0 ? "Add to Cart" : "Out of stock"}</button>
          <button class="wishlist-btn" aria-pressed="${saved}">${saved ? "♥ In Wishlist" : "♡ Add to Wishlist"}</button></div></article>`;
      }).join("")}</div></section>`);
  }
  sections.innerHTML = sectionsHTML.join("");
  document.getElementById("no-results").style.display = sectionsHTML.length ? "none" : "block";
}
sections.addEventListener("click", async event => {
  const card = event.target.closest(".book-card");
  if (!card) return;
  const id = card.dataset.id;
  try {
    if (event.target.closest(".cart-btn")) {
      await BikBook.update(state => BikBook.addToCart(state, id));
      const button = Array.from(sections.querySelectorAll(".book-card")).find(row => row.dataset.id === id)?.querySelector(".cart-btn");
      if (button) button.textContent = "Added ✓";
    } else if (event.target.closest(".wishlist-btn")) {
      await BikBook.update(state => {
        if (!state.books.some(book => book.bookID === id)) throw new Error("This book is no longer available.");
        if (!state.wishlist.includes(id)) state.wishlist.push(id);
      });
    } else openBook(id);
  } catch (error) { alert(error.message); }
});
sections.addEventListener("keydown", event => {
  if (event.target.matches(".book-card") && ["Enter", " "].includes(event.key)) {
    event.preventDefault();
    openBook(event.target.dataset.id);
  }
});
search.value = params.get("q") || "";
search.addEventListener("input", renderCatalogue);
BikBook.onChange(renderCatalogue);
window.addEventListener("DOMContentLoaded", renderCatalogue);
