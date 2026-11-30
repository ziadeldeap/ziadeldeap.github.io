// Admin and checkout share these defaults. Saved edits, including deletions, take precedence.
BikBook.setPromoDefaults([
  {id: "promo-book10", code: "BOOK10", percent: 10, active: true},
  {id: "promo-bik20", code: "BIK20", percent: 20, active: true}
]);

const checkoutForm = document.getElementById("checkout-form");
if (checkoutForm) initializeCheckout(checkoutForm);

function initializeCheckout(checkoutForm) {
  const orderMessage = document.getElementById("order-message");
  const submitOrder = document.getElementById("place-order");
  const promoInput = document.getElementById("promo-code");
  const promoMessage = document.getElementById("promo-message");
  let appliedCode = "";
  const receiptID = () => new URLSearchParams(location.search).get("order");
  let displayedQuote;
  let submitting = false;

  function showPromoMessage(message, invalid = false) {
    promoMessage.textContent = message;
    promoMessage.dataset.state = invalid ? "invalid" : "";
    promoInput.setAttribute("aria-invalid", String(invalid));
  }

  function applyPromo() {
    const promo = BikBook.activePromo(BikBook.read(), promoInput.value);
    appliedCode = promo?.code || "";
    if (promo) promoInput.value = promo.code;
    else showPromoMessage("Invalid promo code", true);
    renderOrderSummary();
  }
  document.getElementById("apply-promo").addEventListener("click", applyPromo);
  promoInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyPromo();
    }
  });
  promoInput.addEventListener("input", () => {
    appliedCode = "";
    showPromoMessage("");
    renderOrderSummary();
  });

  function renderOrderSummary() {
    const state = BikBook.read();
    const receipt = state.orders.find(order => order.fromCheckout && order.orderID === receiptID());
    if (receipt) {
      checkoutForm.hidden = true;
      checkoutForm.style.display = "none";
      const savings = receipt.promo ? " · " + receipt.promo.code + " saved " + receipt.discountAmount.toFixed(2) + " EGP" : "";
      orderMessage.textContent = "Order " + receipt.orderID + " · " + receipt.status +
        " · " + receipt.totalAmount.toFixed(2) + " EGP" + savings;
      return;
    }
    checkoutForm.hidden = false;
    checkoutForm.style.removeProperty("display");
    const cart = BikBook.lines(state);
    const promo = BikBook.activePromo(state, appliedCode);
    if (promo) {
      showPromoMessage(promo.code + " applied. " + promo.percent + "% discount.");
    } else if (appliedCode) {
      appliedCode = "";
      showPromoMessage("Invalid promo code", true);
    }
    displayedQuote = BikBook.quote(cart, promo);
    document.getElementById("order-items").innerHTML = cart.map(book =>
      `<div class="book"><span>${escapeHTML(book.title)} (×${book.quantity})</span><span>${(book.price * book.quantity).toFixed(2)} EGP</span></div>`
    ).join("") || "Your cart is empty.";
    const {subtotal, discountAmount, totalAmount} = BikBook.priceBreakdown(cart, promo);
    document.getElementById("subtotal").textContent = subtotal.toFixed(2) + " EGP";
    document.getElementById("discount").textContent = (discountAmount > 0 ? "−" : "") + discountAmount.toFixed(2) + " EGP";
    document.getElementById("total").textContent = totalAmount.toFixed(2) + " EGP";
    const shortage = cart.find(book => book.quantity > book.stockQty);
    submitOrder.disabled = submitting || !cart.length || Boolean(shortage);
    if (shortage) orderMessage.textContent = "There are only " + shortage.stockQty +
      " copies of " + shortage.title + " available. Update your cart before checking out.";
    else if (!submitting) orderMessage.textContent = "";
  }

  checkoutForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (submitting || checkoutForm.hidden || !checkoutForm.reportValidity()) return;
    const data = new FormData(checkoutForm);
    const value = name => String(data.get(name) || "").trim();
    if (!value("customer") || !value("email") || !value("phone")) {
      orderMessage.textContent = "Enter your name, email and phone number.";
      return;
    }
    const customer = {customer:value("customer"), email:value("email"), phone:value("phone"),
      address:["street","city","country"].map(value).filter(Boolean).join(", "), paymentType:value("payment")};
    const expected = displayedQuote;
    const code = appliedCode;
    submitting = true;
    submitOrder.disabled = true;
    try {
      const id = await BikBook.update(state => BikBook.placeOrder(state, customer, expected, code));
      const receipt = new URL(location.href);
      receipt.searchParams.set("order", id);
      history.replaceState(null, "", receipt);
      checkoutForm.reset();
      renderOrderSummary();
    } catch (error) {
      submitting = false;
      renderOrderSummary();
      orderMessage.textContent = error.message;
    } finally {
      submitting = false;
    }
  });
  BikBook.onChange(renderOrderSummary);
  renderOrderSummary();
}
