const orderStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
const lowStockLimit = 5;
const openStatuses = new Set(["Pending", "Processing", "Shipped"]);

function matchesOrderStatus(order, filter) {
  if (filter === "open") return openStatuses.has(order.status);
  return !filter || order.status === filter;
}

// The shared theme stylesheet swaps the SVGs when the body has the dark class.
const themeKey = "bikbook.theme";
const themeButton = document.querySelector("#theme-toggle");

function applyTheme(theme) {
  const dark = theme === "dark";
  document.body.classList.toggle("dark", dark);
  const label = dark ? "Switch to light theme" : "Switch to dark theme";
  themeButton.setAttribute("aria-label", label);
  themeButton.title = label;
}

try {
  const preference = localStorage.getItem(themeKey);
  applyTheme(preference ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
} catch {
  applyTheme("light");
}
themeButton.addEventListener("click", () => {
  const theme = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(theme);
  try { localStorage.setItem(themeKey, theme); } catch { /* Keep this page's theme. */ }
});
window.addEventListener("storage", event => {
  if (event.key === themeKey) applyTheme(event.newValue);
});


const byId = id => document.getElementById(id);
const dialog = byId("editor");
const tabs = [...document.querySelectorAll('[role="tab"]')];
const currency = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
const money = value => `EGP ${currency.format(value)}`;
const dateText = value => new Date(value).toLocaleDateString("en-GB", {year:"numeric", month:"short", day:"numeric"});
const entities = { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" };
const safe = value => String(value ?? "").replace(/[&<>"']/g, char => entities[char]);
const option = (value, name, current) => `<option value="${safe(value)}" ${value === current ? "selected" : ""}>${safe(name)}</option>`;
const emptyRow = (n, message) => `<tr><td class="empty" colspan="${n}">${message}</td></tr>`;
const categoryName = id => state.categories.find(row => row.categoryID === id)?.categoryName ?? "Unlisted";
let state;
let timer;

function notify(message) {
  clearTimeout(timer);
  byId("notice").textContent = message;
  timer = setTimeout(() => { byId("notice").textContent = ""; }, 4800);
}

function buttons(type, id, name) {
  const paths = {
    Edit:'<path d="m15 5 4 4M4 20l4.5-1 12-12a2.8 2.8 0 0 0-4-4l-12 12z"/>',
    Delete:'<path d="M3 6h18M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4-6v6"/>'
  };
  return `<div class="actions">${Object.entries(paths).map(([verb,path]) => `<button type="button" class="icon-btn ${verb === "Delete" ? "danger":""}" data-action="${verb.toLowerCase()}-${type}" data-id="${safe(id)}" aria-label="${verb} ${safe(name)}" title="${verb} ${safe(name)}"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">${path}</svg></button>`).join("")}</div>`;
}

const localCovers = BikBook.covers;

function renderBookCover(book) {
  if (localCovers.has(book.cover)) {
    return `<img class="book-thumbnail" src="covers/${book.cover}" alt="" width="46" height="64" decoding="async">`;
  }
  const initials = book.title.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("");
  return `<span aria-hidden="true" class="cover"><span>${safe(initials)}</span></span>`;
}

function renderBooks() {
  const filter = byId("book-filter").value;
  const query = byId("book-search").value.toLowerCase().trim();
  const books = state.books.filter(book => (!filter || filter === book.categoryID) &&
    `${book.title} ${book.author}`.toLowerCase().includes(query));
  byId("book-rows").innerHTML = books.map(book => {
    const tone = book.stockQty === 0 ? "none" : book.stockQty <= lowStockLimit ? "low" : "";
    const qty = book.stockQty === 0 ? "Out of stock" : `${book.stockQty} ${book.stockQty === 1 ? "copy" : "copies"}`;
    const cover = renderBookCover(book);
    return `<tr><td><div class="book-cell">${cover}
      <div><span class="book-title">${safe(book.title)}</span><span class="secondary-text">${safe(book.author)}</span></div></div></td>
      <td>${safe(categoryName(book.categoryID))}</td><td class="money">${money(book.price)}</td><td><span class="badge ${tone}">${safe(qty)}</span></td>
      <td>${buttons("book",book.bookID,book.title)}</td></tr>`;
  }).join("") || emptyRow(5,"No books match this view.");
  byId("book-count").textContent = `Showing ${books.length} of ${state.books.length} titles`;
}

function renderCategories() {
  const query = byId("category-search").value.trim().toLowerCase();
  const visible = state.categories
    .filter(category => category.categoryName.toLowerCase().includes(query))
    .sort((a, b) => a.categoryName.localeCompare(b.categoryName, "en", {sensitivity: "base"}));
  const counts = new Map();
  for (const book of state.books) {
    counts.set(book.categoryID, (counts.get(book.categoryID) || 0) + 1);
  }
  const cards = visible.map(category => {
    const id = safe(category.categoryID);
    const name = safe(category.categoryName);
    const count = counts.get(category.categoryID) || 0;
    const label = count === 1 ? "book" : "books";
    return `<li class="category-card">
      <button type="button" class="category-open" data-action="browse-category" data-id="${id}" aria-label="View ${count} ${label} in ${name}">
        <span class="category-name" dir="auto">${name}</span>
        <span class="category-count">${count} ${label} <span aria-hidden="true">→</span></span>
      </button>
      ${buttons("category", category.categoryID, category.categoryName)}
    </li>`;
  });
  const empty = state.categories.length ? "No categories match your search." : "No categories yet.";
  byId("category-rows").innerHTML = cards.join("") || `<li class="category-empty">${empty}</li>`;
  byId("category-results").textContent = `${visible.length} of ${state.categories.length} categories`;
}

function renderOrders() {
  const filter = byId("order-filter").value;
  const query = byId("order-search").value.toLowerCase().trim();
  const orders = state.orders.filter(order => matchesOrderStatus(order, filter) &&
    `${order.orderID} ${order.customer}`.toLowerCase().includes(query));
  byId("order-rows").innerHTML = orders.map(order => `<tr><td><strong>${safe(order.orderID)}</strong>
    <span class="secondary-text">${safe(dateText(order.orderDate))}</span></td><td>${safe(order.customer)}</td>
    <td class="money">${money(order.totalAmount)}</td><td>${safe(order.paymentType)}</td>
    <td><select data-order="${safe(order.orderID)}" aria-label="Status of ${safe(order.orderID)}">${orderStatuses.map(s => option(s,s,order.status)).join("")}</select></td>
    <td><button class="text-btn" type="button" data-action="view-order" data-id="${safe(order.orderID)}" aria-label="View ${safe(order.orderID)}">View</button></td></tr>`).join("") || emptyRow(6,"No orders match this view.");
  byId("order-count").textContent = `Showing ${orders.length} of ${state.orders.length} orders`;
}

function renderPromos() {
  byId("promo-rows").innerHTML = state.promoCodes.map(promo => `<tr>
    <td><strong>${safe(promo.code)}</strong></td>
    <td>${safe(promo.percent)}%</td>
    <td><span class="badge ${promo.active ? "" : "none"}">${promo.active ? "Active" : "Inactive"}</span></td>
    <td>${buttons("promo", promo.id, promo.code)}</td></tr>`).join("") || emptyRow(4, "No promo codes yet.");
}

function bar(label, value, max, display, status) {
  const width = max ? 100 * value / max : 0;
  const caption = status
    ? `<button type="button" class="detail-link" data-action="orders-by-status" data-id="${safe(status)}" aria-label="View ${safe(status.toLowerCase())} orders">${safe(label)}</button>`
    : `<span>${safe(label)}</span>`;
  return `<div class="bar-row"><div class="bar-caption">${caption}<strong>${safe(display)}</strong></div>
    <div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${width}%"></div></div></div>`;
}

function renderReports() {
  const delivered = state.orders.filter(order => order.status === "Delivered");
  byId("metric-books").textContent = state.books.length;
  byId("metric-stock").textContent = state.books.reduce((sum,book) => sum + book.stockQty,0);
  byId("metric-open").textContent = state.orders.filter(order => matchesOrderStatus(order, "open")).length;
  byId("metric-sales").textContent = money(delivered.reduce((sum,order) => sum + order.totalAmount,0));
  byId("status-report").innerHTML = orderStatuses.map(status => {
    const n = state.orders.filter(order => order.status === status).length;
    return bar(status,n,state.orders.length,n,status);
  }).join("");
  const totals = new Map();
  for (const order of delivered) {
    for (const item of order.items) {
      const currentCategory = state.categories.find(category => category.categoryID === item.categoryID);
      const group = totals.get(item.categoryID) ?? {name: currentCategory?.categoryName ?? item.categoryName, total: 0};
      group.total += item.netAmount ?? item.unitPrice * item.quantity;
      totals.set(item.categoryID,group);
    }
  }
  const groups = [...totals.values()].sort((a,b) => b.total-a.total);
  byId("sales-report").innerHTML = groups.map(group => bar(group.name,group.total,groups[0].total,money(group.total))).join("")
    || '<p class="secondary-text">No delivered sales yet.</p>';
  const low = state.books.filter(book => book.stockQty <= lowStockLimit).sort((a,b) => a.stockQty-b.stockQty);
  byId("stock-report").innerHTML = low.map(book => `<tr><td>${safe(book.title)}</td><td>${safe(categoryName(book.categoryID))}</td><td>${safe(book.stockQty)}</td></tr>`).join("")
    || emptyRow(3,"All books are above the low-stock threshold.");
}

function renderAll() {
  const selected = byId("book-filter").value;
  const filter = state.categories.some(c => c.categoryID === selected) ? selected : "";
  byId("book-filter").innerHTML = option("","All categories",filter) + state.categories.map(c => option(c.categoryID,c.categoryName,filter)).join("");
  renderBooks();
  renderCategories();
  renderOrders();
  renderReports();
  renderPromos();
}

function activateTab(tab) {
  for (const button of tabs) {
    const active = button === tab;
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
    byId(button.getAttribute("aria-controls")).hidden = !active;
  }
}
function openPanel(id) {
  const tab = byId("tab-" + id);
  activateTab(tab);
  tab.focus();
}

function showFilteredOrders(status) {
  byId("order-search").value = "";
  byId("order-filter").value = status;
  renderOrders();
  openPanel("orders");
}

byId("open-orders").addEventListener("click", () => showFilteredOrders("open"));
byId("delivered-sales").addEventListener("click", () => openPanel("reports"));
byId("delivered-orders").addEventListener("click", () => showFilteredOrders("Delivered"));

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", event => {
    const keys = {ArrowRight:(index+1)%tabs.length, ArrowLeft:(index+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1};
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = tabs[keys[event.key]];
    activateTab(next);
    next.focus();
  });
}

function showDialog(title, html) {
  byId("dialog-title").textContent = title;
  byId("dialog-body").innerHTML = html;
  dialog.showModal();
}
byId("close-dialog").addEventListener("click", () => dialog.close());

async function commit(change) {
  const message = await BikBook.update(change);
  notify(message);
}
function showForm(title, fields, submitLabel, save) {
  showDialog(title, `<form id="record-form">${fields}<p class="form-error" role="alert" hidden></p><div class="form-actions">
    <button type="button" class="secondary" id="dismiss">Cancel</button><button class="primary" type="submit">${submitLabel}</button></div></form>`);
  byId("dismiss").addEventListener("click", () => dialog.close());
  const form = byId("record-form");
  form.querySelector("input, select, textarea, #dismiss").focus();
  form.addEventListener("submit", async event => {
    event.preventDefault();
    try {
      const fields = new FormData(form);
      const submit = form.querySelector('[type="submit"]');
      if (submit.disabled) return;
      submit.disabled = true;
      await commit(draft => save(draft,fields));
      dialog.close();
    } catch (error) {
      const box = form.querySelector(".form-error");
      box.textContent = error instanceof DOMException ? "The browser could not save this change." : error.message;
      box.hidden = false;
      form.querySelector('[type="submit"]').disabled = false;
    }
  });
}

function newId(prefix) {
  const bytes = crypto.getRandomValues(new Uint32Array(3));
  return `${prefix}-${[...bytes].map(value => value.toString(36)).join("-")}`;
}

function editBook(book) {
  if (!state.categories.length) { notify("Add a category before adding a book."); return; }
  const choices = state.categories.map(c => option(c.categoryID,c.categoryName,book?.categoryID)).join("");
  const fields = `<label>Title<input name="title" required maxlength="180" value="${safe(book?.title)}"></label>
    <label>Author<input name="author" required maxlength="120" value="${safe(book?.author)}"></label>
    <label>Category<select name="categoryID" required>${choices}</select></label><div class="form-row">
    <label>Price (EGP)<input type="number" name="price" min="0" max="99999999" step="0.01" required value="${safe(book?.price)}"></label>
    <label>Stock quantity<input type="number" name="stockQty" min="0" max="9999999" step="1" required value="${safe(book?.stockQty)}"></label></div>`;
  showForm(book ? "Edit book" : "Add book", fields, "Save book", (draft,form) => {
    const title = form.get("title").trim();
    const author = form.get("author").trim();
    const categoryID = form.get("categoryID");
    if (!title || !author) throw new Error("Enter a title and an author.");
    if (!draft.categories.some(c => c.categoryID === categoryID)) throw new Error("This category is no longer available.");
    const values = {title,author,categoryID,price:Number(form.get("price")),stockQty:Number(form.get("stockQty"))};
    if (book) {
      const current = draft.books.find(row => row.bookID === book.bookID);
      if (!current) throw new Error("This book was removed.");
      if (values.stockQty === book.stockQty) values.stockQty = current.stockQty;
      else if (current.stockQty !== book.stockQty) throw new Error("Stock changed. Reopen this book to edit the current quantity.");
      Object.assign(current,values);
    } else {
      draft.books.unshift({bookID:newId("B"),...values});
    }
    return book ? "Book updated." : "Book added.";
  });
}

function editCategory(category) {
  const fields = `<label>Category name<input name="name" maxlength="80" required value="${safe(category?.categoryName)}"></label>`;
  showForm(category ? "Edit category" : "Add category", fields, "Save category", (draft,form) => {
    const categoryName = form.get("name").trim();
    if (!categoryName) throw new Error("Enter a category name.");
    if (draft.categories.some(c => c.categoryID !== category?.categoryID && c.categoryName.toLowerCase() === categoryName.toLowerCase())) {
      throw new Error("A category with this name already exists.");
    }
    const values = {categoryName};
    if (category) {
      const current = draft.categories.find(c => c.categoryID === category.categoryID);
      if (!current) throw new Error("This category was removed.");
      Object.assign(current,values);
    } else {
      draft.categories.push({categoryID:newId("C"),...values});
    }
    return category ? "Category updated." : "Category added.";
  });
}

function editPromo(promo) {
  const status = promo?.active === false ? "inactive" : "active";
  const fields = `<label>Code<input name="code" required maxlength="40" autocapitalize="characters" value="${safe(promo?.code)}"></label>
    <div class="form-row"><label>Discount %<input name="percent" type="number" min="0.01" max="100" step="0.01" required value="${safe(promo?.percent)}"></label>
    <label>Status<select name="status">${option("active", "Active", status)}${option("inactive", "Inactive", status)}</select></label></div>`;
  showForm(promo ? "Edit Promo Code" : "Add Promo Code", fields, "Save Promo Code", (draft, form) => {
    const code = form.get("code").trim().toUpperCase();
    const percent = Number(form.get("percent"));
    if (!code || code.length > 40) throw new Error("Enter a code of up to 40 characters.");
    if (!Number.isFinite(percent) || percent <= 0 || percent > 100 || Number(percent.toFixed(2)) !== percent)
      throw new Error("Enter a discount between 0.01% and 100%, with up to two decimal places.");
    if (draft.promoCodes.some(row => row.id !== promo?.id && row.code === code))
      throw new Error("This promo code already exists.");
    const values = {code, percent, active: form.get("status") === "active"};
    if (promo) {
      const current = draft.promoCodes.find(row => row.id === promo.id);
      if (!current) throw new Error("This promo code was removed.");
      Object.assign(current, values);
    } else {
      draft.promoCodes.push({id: newId("P"), ...values});
    }
    return promo ? "Promo code updated." : "Promo code added.";
  });
}

function deletePromo(promo) {
  showForm("Delete Promo Code?", `<p>Delete <strong>${safe(promo.code)}</strong>?</p>`, "Delete Promo Code", draft => {
    draft.promoCodes = draft.promoCodes.filter(row => row.id !== promo.id);
    return "Promo code deleted.";
  });
}

function removeRecord(type, id, name) {
  const isBook = type === "book";
  if (!isBook && state.books.some(book => book.categoryID === id)) {
    notify("Move the books in this category before deleting it.");
    return;
  }
  showForm(`Delete ${type}?`,`<p>Remove <strong>${safe(name)}</strong> from the catalog?</p>`,`Delete ${type}`,draft => {
    if (!isBook && draft.books.some(book => book.categoryID === id)) throw new Error("This category still contains books.");
    if (isBook) {
      draft.books = draft.books.filter(book => book.bookID !== id);
      draft.cart = draft.cart.filter(line => line.id !== id);
      draft.wishlist = draft.wishlist.filter(bookID => bookID !== id);
    }
    else draft.categories = draft.categories.filter(c => c.categoryID !== id);
    return isBook ? "Book deleted." : "Category deleted.";
  });
}

function showOrder(order) {
  showDialog(`Order ${order.orderID}`, `<dl class="order-info"><dt>Customer</dt><dd>${safe(order.customer)}</dd>
    ${[["Email",order.email],["Phone",order.phone],["Shipping address",order.address]].filter(([,v]) => v).map(([label,value]) => `<dt>${label}</dt><dd>${safe(value)}</dd>`).join("")}
    <dt>Placed</dt><dd>${safe(dateText(order.orderDate))}</dd><dt>Status</dt><dd>${safe(order.status)}</dd><dt>Payment</dt><dd>${safe(order.paymentType)}</dd></dl>
    <div class="table-wrap"><table><thead><tr><th>Book</th><th>Qty</th><th>Amount</th></tr></thead><tbody>
    ${order.items.map(item => `<tr><td>${safe(item.title)}</td><td>${safe(item.quantity)}</td><td class="money">${money(item.unitPrice*item.quantity)}</td></tr>`).join("")}
    </tbody><tfoot>${order.promo ? `<tr><th colspan="2">Subtotal</th><td class="money">${money(order.subtotal)}</td></tr>
    <tr><th colspan="2">Discount · ${safe(order.promo.code)} (${safe(order.promo.percent)}%)</th><td class="money">−${money(order.discountAmount)}</td></tr>` : ""}
    <tr><th colspan="2">Total</th><td class="money">${money(order.totalAmount)}</td></tr></tfoot></table></div>`);
}

document.querySelector(".panel").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const {action,id} = button.dataset;
  const book = state.books.find(row => row.bookID === id);
  const category = state.categories.find(row => row.categoryID === id);
  const promo = state.promoCodes.find(row => row.id === id);
  if (action.endsWith("-book") && !book || action.endsWith("-category") && !category || action.endsWith("-promo") && !promo) {
    loadDashboard();
    notify("This record has already been removed.");
    return;
  }
  switch (action) {
    case "orders-by-status": return showFilteredOrders(id);
    case "browse-category":
      byId("book-search").value = "";
      byId("book-filter").value = id;
      renderBooks();
      return openPanel("books");
    case "edit-book": return editBook(book);
    case "edit-category": return editCategory(category);
    case "edit-promo": return editPromo(promo);
    case "delete-promo": return deletePromo(promo);
    case "delete-book": return removeRecord("book",id,book.title);
    case "delete-category": return removeRecord("category",id,category.categoryName);
    case "view-order": return showOrder(state.orders.find(order => order.orderID === id));
  }
});
byId("order-rows").addEventListener("change", async event => {
  const select = event.target.closest("select[data-order]");
  if (!select) return;
  try {
    await commit(draft => {
      const order = draft.orders.find(row => row.orderID === select.dataset.order);
      if (!order || !orderStatuses.includes(select.value)) throw new Error("Invalid order or status.");
      BikBook.setStatus(draft, order, select.value);
      return `${order.orderID} marked ${order.status.toLowerCase()}.`;
    });
  } catch (error) {
    renderOrders();
    notify(error.message || "The order status could not be saved.");
  }
});

byId("add-book").addEventListener("click", () => editBook());
byId("add-category").addEventListener("click", () => editCategory());
byId("add-promo").addEventListener("click", () => editPromo());
byId("book-search").addEventListener("input", renderBooks);
byId("book-filter").addEventListener("change", renderBooks);
byId("order-search").addEventListener("input", renderOrders);
byId("category-search").addEventListener("input", renderCategories);
byId("order-filter").addEventListener("change", renderOrders);
byId("order-filter").innerHTML = option("","All statuses","") + option("open","Open orders","") + orderStatuses.map(status => option(status,status)).join("");

function loadDashboard() {
  try {
    state = BikBook.read();
  } catch {
    state = { books: [], categories: [], orders: [], promoCodes: [] };
    notify("Saved data could not be loaded.");
  }
  renderAll();
}
BikBook.onChange(loadDashboard);
loadDashboard();
