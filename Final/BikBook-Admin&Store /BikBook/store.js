window.BikBook = (() => {
// Sample records for the front-end project. Prices are in Egyptian pounds.
const adminDataKey = "bikbook.admin.store.v1";
const currentCatalogVersion = 3;

// The covers are bundled locally. Prices and stock are editable demo values.
const featuredCatalog = [
  {"bookID": "cover-liverpool", "title": "Liverpool: A Story of Britain", "author": "Sam Wetherell", "category": "History", "cover": "liverpool.webp", "price": 280, "stockQty": 18},
  {"bookID": "cover-lord-of-the-flies", "title": "Lord of the Flies", "author": "William Golding", "category": "Classics", "cover": "lord-of-the-flies.webp", "price": 180, "stockQty": 4},
  {"bookID": "cover-made-to-stick", "title": "Made to Stick: Why Some Ideas Survive and Others Die", "author": "Chip Heath & Dan Heath", "category": "Business", "cover": "made-to-stick.webp", "price": 310, "stockQty": 9},
  {"bookID": "cover-microbiology", "title": "Microbiology", "author": "OpenStax & ASM Press", "category": "Science", "cover": "microbiology.webp", "price": 360, "stockQty": 5},
  {"bookID": "cover-alice-in-wonderland", "title": "Alice’s Adventures in Wonderland", "author": "Lewis Carroll", "category": "Children’s Books", "cover": "alice-in-wonderland.webp", "price": 140, "stockQty": 12},
  {"bookID": "cover-dracula", "title": "Dracula", "author": "Bram Stoker", "category": "Horror", "cover": "dracula.webp", "price": 220, "stockQty": 10},
  {"bookID": "cover-frankenstein", "title": "Frankenstein", "author": "Mary Shelley", "category": "Horror", "cover": "frankenstein.webp", "price": 200, "stockQty": 6},
  {"bookID": "cover-pride-and-prejudice", "title": "Pride and Prejudice", "author": "Jane Austen", "category": "Classics", "cover": "pride-and-prejudice.webp", "price": 210, "stockQty": 14},
  {"bookID": "cover-sherlock-holmes", "title": "Favorite Sherlock Holmes Detective Stories", "author": "Arthur Conan Doyle", "category": "Mystery", "cover": "sherlock-holmes.webp", "price": 240, "stockQty": 7},
  {"bookID": "cover-the-time-machine", "title": "The Time Machine", "author": "H. G. Wells", "category": "Science Fiction", "cover": "the-time-machine.webp", "price": 190, "stockQty": 8},
  {"bookID": "cover-treasure-island", "title": "Treasure Island", "author": "Robert Louis Stevenson", "category": "Adventure", "cover": "treasure-island.webp", "price": 175, "stockQty": 6},
  {"bookID": "cover-the-war-of-the-worlds", "title": "The War of the Worlds", "author": "H. G. Wells", "category": "Science Fiction", "cover": "the-war-of-the-worlds.webp", "price": 200, "stockQty": 5},
  {"bookID": "cover-the-cosmic-experience-of-one", "title": "The Cosmic Experience of One", "author": "Jasun Ether", "category": "Philosophy", "cover": "the-cosmic-experience-of-one.webp", "price": 250, "stockQty": 4},
  {"bookID": "cover-letters-from-a-stoic", "title": "Letters from a Stoic", "author": "Seneca", "category": "Philosophy", "cover": "letters-from-a-stoic.webp", "price": 175, "stockQty": 11},
  {"bookID": "cover-influence", "title": "Influence: The Psychology of Persuasion", "author": "Robert B. Cialdini", "category": "Psychology", "cover": "influence.webp", "price": 290, "stockQty": 15},
  {"bookID": "cover-how-to-win-friends", "title": "How to Win Friends and Influence People", "author": "Dale Carnegie", "category": "Personal Development", "cover": "how-to-win-friends.webp", "price": 225, "stockQty": 12},
  {"bookID": "cover-leading-change", "title": "Leading Change", "author": "John P. Kotter", "category": "Business", "cover": "leading-change.webp", "price": 275, "stockQty": 9},
  {"bookID": "cover-hitler", "title": "Hitler", "author": "Ian Kershaw", "category": "History", "cover": "hitler.webp", "price": 350, "stockQty": 3},
  {"bookID": "cover-green-eggs-and-ham", "title": "Green Eggs and Ham", "author": "Dr. Seuss", "category": "Children’s Books", "cover": "green-eggs-and-ham.webp", "price": 125, "stockQty": 16},
  {"bookID": "cover-every-last-fish", "title": "Every Last Fish", "author": "Rose George", "category": "Nonfiction", "cover": "every-last-fish.webp", "price": 270, "stockQty": 4},
  {"bookID": "cover-atlas-of-ai", "title": "Atlas of AI", "author": "Kate Crawford", "category": "Technology", "cover": "atlas-of-ai.webp", "price": 300, "stockQty": 7},
  {"bookID": "cover-bloodlands", "title": "Bloodlands: Europe Between Hitler and Stalin", "author": "Timothy Snyder", "category": "History", "cover": "bloodlands.webp", "price": 335, "stockQty": 8},
  {"bookID": "cover-anxiety-toolbox", "title": "Anxiety Toolbox: Student Workbook", "author": "Liberty University", "category": "Psychology", "cover": "anxiety-toolbox.webp", "price": 145, "stockQty": 10},
  {"bookID": "cover-bad-influence", "title": "Bad Influence: How the Internet Hijacked Our Health", "author": "Deborah Cohen", "category": "Nonfiction", "cover": "bad-influence.webp", "price": 260, "stockQty": 5},
  {"bookID": "cover-anatomy-and-physiology", "title": "Anatomy and Physiology 2e", "author": "OpenStax", "category": "Science", "cover": "anatomy-and-physiology.webp", "price": 390, "stockQty": 3}
];

// Recognize untouched examples from the first release while keeping user edits.
const originalDemoBooks = [
    { bookID: "B01", title: "The Midnight Library", author: "Matt Haig", categoryID: "C01", price: 280, stockQty: 18 },
    { bookID: "B02", title: "Death on the Nile", author: "Agatha Christie", categoryID: "C02", price: 220, stockQty: 4 },
    { bookID: "B03", title: "The Secret Garden", author: "Frances Hodgson Burnett", categoryID: "C03", price: 180, stockQty: 12 },
    { bookID: "B04", title: "The Art of Noticing", author: "Rob Walker", categoryID: "C04", price: 310, stockQty: 0 },
    { bookID: "B05", title: "Palace Walk", author: "Naguib Mahfouz", categoryID: "C01", price: 260, stockQty: 9 },
    { bookID: "B06", title: "Little Women", author: "Louisa May Alcott", categoryID: "C03", price: 240, stockQty: 5 }
  ];

function addCoverCatalog(store) {
  const usedIDs = new Set(store.categories.map(category => category.categoryID));
  const categoryIDs = new Map(store.categories.map(category =>
    [category.categoryName.trim().toLowerCase(), category.categoryID]));
  const newBooks = [];
  for (const {category, ...book} of featuredCatalog) {
    const key = category.toLowerCase();
    let categoryID = categoryIDs.get(key);
    if (!categoryID) {
      const baseID = "cat-" + key.replace(/[^a-z0-9]+/g, "-");
      categoryID = baseID;
      let suffix = 2;
      while (usedIDs.has(categoryID)) categoryID = baseID + "-" + suffix++;
      store.categories.push({categoryID, categoryName: category});
      usedIDs.add(categoryID);
      categoryIDs.set(key, categoryID);
    }
    const matching = store.books.find(existing => existing.bookID === book.bookID ||
      (existing.title.trim().toLowerCase() === book.title.toLowerCase() &&
       existing.author.trim().toLowerCase() === book.author.toLowerCase()));
    if (matching) {
      matching.cover ??= book.cover;
    } else {
      newBooks.push({...book, categoryID});
    }
  }
  store.books.unshift(...newBooks);
  store.coverCatalogVersion = currentCatalogVersion;
}

function sampleStore() {
  const store = {books: [], categories: [], orders: [], demo: true};
  addCoverCatalog(store);
  const {books, categories} = store;
  // Each order keeps the purchase-time price, title and category.
  function makeOrder(orderID, customer, daysAgo, status, paymentType, quantities) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const items = quantities.map(([bookID, quantity]) => {
      const book = books.find(row => row.bookID === bookID);
      const category = categories.find(row => row.categoryID === book.categoryID);
      return { bookID, title: book.title, categoryID: category.categoryID,
        categoryName: category.categoryName, unitPrice: book.price, quantity };
    });
    return { orderID, customer, orderDate: date.toISOString(), status, paymentType, items,
      totalAmount: items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) };
  }
  store.orders = [
    makeOrder("BK-1005", "Mariam Ali", 0, "Pending", "Cash on delivery", [["cover-liverpool",1],["cover-alice-in-wonderland",1]]),
    makeOrder("BK-1004", "Youssef Sami", 1, "Processing", "Card", [["cover-lord-of-the-flies",2]]),
    makeOrder("BK-1003", "Hana Adel", 2, "Shipped", "Cash on delivery", [["cover-dracula",1]]),
    makeOrder("BK-1002", "Omar Salah", 3, "Delivered", "Card", [["cover-pride-and-prejudice",1],["cover-alice-in-wonderland",2]]),
    makeOrder("BK-1001", "Salma Amin", 5, "Delivered", "Card", [["cover-made-to-stick",1]])
  ];
  return store;
}

function readStore() {
  const saved = localStorage.getItem(adminDataKey);
  if (saved !== null) {
    const data = JSON.parse(saved);
    if (![data.books, data.categories, data.orders].every(Array.isArray)) {
      throw new Error("Invalid store data.");
    }
    const savedVersion = data.coverCatalogVersion || 0;
    if (savedVersion < currentCatalogVersion) {
      if (savedVersion < 2) {
        if (data.demo && !data.coverCatalogVersion) {
          data.books = data.books.filter(book => !originalDemoBooks.some(original =>
            Object.entries(original).every(([key, value]) => book[key] === value) &&
            Object.keys(book).length === Object.keys(original).length));
          addCoverCatalog(data);
        }
        // These three first-release titles can have edited stock, prices, or generated IDs.
        const retiredTitles = new Map(originalDemoBooks.slice(0, 3).map(book =>
          [book.title.toLowerCase(), book]));
        data.books = data.books.filter(book => {
          const original = retiredTitles.get(book.title.trim().toLowerCase());
          return !original || (original.bookID !== book.bookID &&
            original.author.toLowerCase() !== book.author.trim().toLowerCase());
        });
        for (const category of data.categories) delete category.description;
      }
      data.books = data.books.filter(book =>
        book.bookID !== "cover-epidemiology" &&
        !(book.title.trim().toLowerCase() === "epidemiology" &&
          book.author.trim().toLowerCase() === "charlotte baker"));
      data.coverCatalogVersion = currentCatalogVersion;
    }
    return data;
  }
  const data = sampleStore();
  return data;
}

// IDs used by earlier store links, reading history, carts and wishlists.
const classicIDs = [
  "alice-in-wonderland", "frankenstein", "dracula", "sherlock-holmes",
  "the-time-machine", "treasure-island", "pride-and-prejudice", "the-war-of-the-worlds",
  "anxiety-toolbox", "anatomy-and-physiology", "atlas-of-ai", "bad-influence",
  "bloodlands", "the-cosmic-experience-of-one", "every-last-fish", "green-eggs-and-ham",
  "hitler", "how-to-win-friends", "influence", "leading-change", "letters-from-a-stoic",
  "liverpool", "lord-of-the-flies", "made-to-stick", "microbiology"
].map(slug => "cover-" + slug);
const covers = new Set(featuredCatalog.map(book => book.cover));
function canonicalID(id) {
  return classicIDs[Number(id) - 1] || String(id);
}
function classicID(id) {
  const index = classicIDs.indexOf(id);
  return index < 0 ? id : index + 1;
}
let defaultPromoCodes;
function setPromoDefaults(codes) {
  defaultPromoCodes = codes;
}
function read() {
  const state = readStore();
  if (state.promoCodes === undefined && defaultPromoCodes) {
    state.promoCodes = defaultPromoCodes.map(promo => ({...promo}));
  }
  if (!Array.isArray(state.cart)) {
    const old = JSON.parse(localStorage.getItem("bikBookCart") || "[]");
    const counts = new Map();
    for (const item of old) {
      const id = canonicalID(item.id);
      const qty = Number(item.quantity ?? 1);
      if (state.books.some(book => book.bookID === id) && Number.isSafeInteger(qty) && qty > 0) {
        counts.set(id, (counts.get(id) || 0) + qty);
      }
    }
    state.cart = Array.from(counts, ([id, quantity]) => ({id, quantity}));
  }
  if (!Array.isArray(state.wishlist)) {
    const old = JSON.parse(localStorage.getItem("bikBookWishlist") || "[]");
    state.wishlist = [...new Set(old.map(item => canonicalID(item.id)))].filter(id =>
      state.books.some(book => book.bookID === id));
  }
  return state;
}
const eventName = "bikbook-change";
function update(change) {
  function save() {
    const state = read();
    const result = change(state);
    localStorage.setItem(adminDataKey, JSON.stringify(state));
    window.dispatchEvent(new Event(eventName));
    return result;
  }
  return navigator.locks ? navigator.locks.request(adminDataKey, save) : Promise.resolve().then(save);
}
function onChange(render) {
  window.addEventListener(eventName, render);
  window.addEventListener("storage", event => {
    if (event.key === adminDataKey || event.key === null) render();
  });
  window.addEventListener("pageshow", event => { if (event.persisted) render(); });
}
function image(book) {
  return covers.has(book.cover)
    ? "../BikBook/Admin/covers/" + book.cover
    : "books5.png";
}
function lines(state) {
  return state.cart.map(({id, quantity}) => {
    const book = state.books.find(row => row.bookID === id);
    return book && {...book, id, image: image(book), quantity};
  }).filter(Boolean);
}
function addToCart(state, id) {
  const book = state.books.find(row => row.bookID === id);
  const current = state.cart.find(item => item.id === id);
  if (!book || (current?.quantity || 0) >= book.stockQty) {
    throw new Error("No more copies are available to add.");
  }
  if (current) current.quantity++;
  else state.cart.push({id, quantity:1});
}
function activePromo(state, code) {
  const normalized = code.trim().toUpperCase();
  return state.promoCodes?.find(promo => promo.active && promo.code === normalized);
}
function discountCents(grossCents, percent) {
  return Math.round(grossCents * Math.round(percent * 100) / 10000);
}
function priceBreakdown(items, promo) {
  const cents = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0);
  const discount = discountCents(cents, promo?.percent ?? 0);
  return {subtotal: cents / 100, discountAmount: discount / 100, totalAmount: (cents - discount) / 100};
}
function quote(items, promo) {
  const lines = items.map(item => [item.id, item.title, item.price, item.quantity]);
  return JSON.stringify([lines, promo ? [promo.id, promo.code, promo.percent] : null]);
}
function placeOrder(state, customer, displayedQuote, code = "") {
  const cart = lines(state);
  if (!cart.length) throw new Error("Your cart is empty.");
  const promo = activePromo(state, code);
  if (code && !promo) throw new Error("Invalid promo code");
  if (quote(cart, promo) !== displayedQuote) throw new Error("Your cart or discount changed. Review the updated total and try again.");
  let grossCents = 0;
  const items = cart.map(book => {
    if (!Number.isSafeInteger(book.quantity) || book.quantity < 1 || book.stockQty < book.quantity) {
      throw new Error("Insufficient stock for " + book.title + ". Update your cart first.");
    }
    const categoryName = state.categories.find(category => category.categoryID === book.categoryID)?.categoryName || "Unlisted";
    const item = {bookID: book.id, title: book.title, categoryID: book.categoryID, categoryName,
      quantity: book.quantity, unitPrice: book.price};
    if (promo) {
      // Round the running discount so category sales add up to the exact amount paid.
      const lineCents = Math.round(book.price * 100) * book.quantity;
      const previousDiscount = discountCents(grossCents, promo.percent);
      grossCents += lineCents;
      item.netAmount = (lineCents - (discountCents(grossCents, promo.percent) - previousDiscount)) / 100;
    }
    return item;
  });
  const orderID = "BK-" + Array.from(crypto.getRandomValues(new Uint32Array(2)), n => n.toString(36)).join("-").toUpperCase();
  const order = {...customer, orderID, orderDate:new Date().toISOString(), status:"Pending",
    fromCheckout:true, items, ...priceBreakdown(cart, promo)};
  if (promo) order.promo = {code: promo.code, percent: promo.percent};
  for (const item of items) state.books.find(book => book.bookID === item.bookID).stockQty -= item.quantity;
  state.orders.unshift(order);
  state.cart = [];
  return orderID;
}
function setStatus(state, order, status) {
  // Only real checkout orders reserve stock. Historic sample orders have no reservation.
  if (order.fromCheckout && (order.status === "Cancelled") !== (status === "Cancelled")) {
    for (const item of order.items) {
      const book = state.books.find(row => row.bookID === item.bookID);
      if (status === "Cancelled") {
        if (book) book.stockQty += item.quantity;
      } else {
        if (!book || book.stockQty < item.quantity) throw new Error("Insufficient stock to reopen this order.");
        book.stockQty -= item.quantity;
      }
    }
  }
  order.status = status;
}
return {read, update, onChange, covers, image, canonicalID, classicID, lines, addToCart,
  setPromoDefaults, activePromo, priceBreakdown, quote, placeOrder, setStatus};
})();
