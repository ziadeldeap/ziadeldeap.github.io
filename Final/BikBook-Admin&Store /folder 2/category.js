const categoryArt = {
  "Personal Development": ["a1", "Build new skills and habits."],
  "Science": ["a2", "Explore scientific ideas and discoveries."],
  "Classics": ["a3", "Discover stories loved by generations."],
  "Technology": ["a5", "Explore technology and its impact."],
  "Psychology": ["a6", "Explore the human mind and behavior."],
  "Business": ["a7", "Explore management and entrepreneurship."],
  "History": ["a8", "Explore people and events from the past."]
};
function renderCategories() {
  const state = BikBook.read();
  const cards = state.categories.map((category, index) => {
    const art = categoryArt[category.categoryName];
    const card = document.createElement("a");
    card.className = "card " + (art?.[0] || "a" + (index % 8 + 1));
    card.href = "booklist.html?cat=" + encodeURIComponent(category.categoryID);
    card.target = "_blank";
    const body = document.createElement("div");
    body.className = "a";
    const title = document.createElement("h3");
    title.textContent = category.categoryName;
    const description = document.createElement("p");
    const count = state.books.filter(book => book.categoryID === category.categoryID).length;
    description.textContent = art?.[1] || count + (count === 1 ? " book" : " books");
    body.append(title, description);
    card.append(body);
    return card;
  });
  const list = document.getElementById("category-list");
  list.replaceChildren(...cards);
  if (!cards.length) list.textContent = "No categories yet.";
}
BikBook.onChange(renderCategories);
renderCategories();
