function renderMyOrders() {
  const user = JSON.parse(localStorage.getItem("currentUser") || "null");
  const email = user?.email?.trim().toLowerCase();
  const orders = email ? BikBook.read().orders.filter(order =>
    order.fromCheckout && order.email.toLowerCase() === email) : [];
  document.getElementById("my-orders").hidden = !orders.length;
  const list = document.getElementById("my-order-list");
  const items = orders.map(order => {
    const link = document.createElement("a");
    link.href = "checkout.html?order=" + encodeURIComponent(order.orderID);
    link.textContent = order.orderID + " · " + order.status + " · " + order.totalAmount.toFixed(2) + " EGP";
    const item = document.createElement("li");
    item.append(link);
    return item;
  });
  list.replaceChildren(...items);
}
BikBook.onChange(renderMyOrders);
window.addEventListener("storage", event => {
  if (event.key === "currentUser") renderMyOrders();
});
renderMyOrders();
