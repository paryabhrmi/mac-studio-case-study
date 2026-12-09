const products = [
  { sku: "Z1U4000E9", memory: 48, storage: "1TB", gpu: 40, price: 14535, available: false },
  { sku: "MHL64", memory: 36, storage: "512GB", gpu: 32, price: 10319, available: true },
  { sku: "Z1U4000E5", memory: 36, storage: "1TB", gpu: 32, price: 11649, available: true },
];

const selected = products[0];
const alternatives = products.slice(1);
const collectionUrl = "https://alasil.ae/collections/mac-studio";
const productName = (product) =>
  `Apple Mac Studio 2026 M5 Max 18-Core CPU ${product.gpu}-Core GPU ${product.memory}GB ${product.storage} - ${product.sku}`;
const productUrl = (product) =>
  `${collectionUrl}/products/mac-studio-2026-${product.sku.toLowerCase()}-m5-max-chip-18-core-cpu-${product.gpu}-core-gpu-${product.memory}gb-ram-${product.storage.toLowerCase()}-ssd-storage`;
const price = (amount) => `AED ${amount.toLocaleString("en-AE")}`;
const icon = (name) => `<span data-icon="${name}" aria-hidden="true">${name === "search" ? "" : `<img src="assets/${name}.svg" alt="">`}</span>`;
const cart = new Set();
const saved = new Set();
const comparison = new Set();
const dialog = document.querySelector("#recovery");
const content = document.querySelector("#dialog-content");
const catalog = document.querySelector("#collection");
const cartCount = document.querySelector("#cart-count");
let opener;
let returnTarget;
let cameFromRecovery = false;

function card(product, recovery = false) {
  const { sku, available, memory, gpu, storage } = product;
  const action = available ? "View configuration" : "Check availability";
  const difference = storage === selected.storage ? "Same 1TB SSD" : "512GB SSD instead of 1TB";

  return `<article class="pcard">
    <div class="pmedia">
      <img src="assets/studio.webp" alt="Apple Mac Studio in silver" width="600" height="600">
      <span class="stock-tag ${available ? "ready" : ""}">${available ? "In stock" : "Out of stock"}</span>
      <div class="card-tools">
        <button type="button" class="icon-btn" data-action="save" data-sku="${sku}" aria-label="Wishlist ${sku}" aria-pressed="${saved.has(sku)}">${icon("heart")}</button>
        <button type="button" class="icon-btn" data-action="compare" data-sku="${sku}" aria-label="Compare ${sku}" aria-pressed="${comparison.has(sku)}">${icon("compare")}</button>
      </div>
    </div>
    <h4>${productName(product)}</h4>
    <p class="specs">M5 Max · ${memory}GB · ${storage}</p>
    <p class="price">${price(product.price)}</p>
    ${available ? `<p class="payments">or 4 × ${price(Math.round(product.price / 4))} <img src="assets/tabby.png" alt="Tabby"><img src="assets/tamara.png" alt="Tamara"></p><p class="delivery">Free delivery</p>` : ""}
    ${recovery ? `<p class="difference">Compared with ${selected.sku}: 12GB less memory, ${selected.gpu - gpu} fewer GPU cores. ${difference}.</p>` : ""}
    <button type="button" class="store-action ${available ? "solid" : ""}" data-action="${available ? "configuration" : "recovery"}" data-sku="${sku}">${available ? "" : icon("whatsapp")} ${action}</button>
  </article>`;
}

function button(action, label, options = "") {
  return `<button type="button" class="store-action" data-action="${action}" ${options}>${label}</button>`;
}

function show(markup, focusSelector = "#modal-title") {
  content.innerHTML = markup;
  if (!dialog.open) {
    opener = document.activeElement;
    dialog.showModal();
  }
  dialog.scrollTop = 0;
  content.querySelector(focusSelector)?.focus();
}

function recovery(focusSelector) {
  show(`<h3 id="modal-title" tabindex="-1">This configuration is currently out of stock.</h3>
    <p>Apple Mac Studio 2026 M5 Max · 18-core CPU · 40-core GPU · 48GB memory · 1TB SSD</p>
    <p class="dialog-caption">${selected.sku} · ${price(selected.price)}</p>
    <h4>Available configurations</h4>
    <div class="products">${alternatives.map((product) => card(product, true)).join("")}</div>
    <h4>Still looking for this configuration?</h4>
    <p>Request a restock alert for ${selected.sku} or preview a message to sales.</p>
    <div class="dialog-actions">${button("notify", "Notify me")} ${button("whatsapp", `${icon("whatsapp")} WhatsApp preview`)}</div>`, focusSelector);
}

function configuration(product) {
  show(`<h3 id="modal-title" tabindex="-1">${productName(product)}</h3>
    <p class="price">${price(product.price)}</p><p class="delivery">In stock · Free delivery</p>
    <dl class="detail-specs">
      <div><dt>CPU</dt><dd>18 cores</dd></div><div><dt>GPU</dt><dd>${product.gpu} cores</dd></div>
      <div><dt>Unified memory</dt><dd>${product.memory}GB</dd></div><div><dt>SSD</dt><dd>${product.storage}</dd></div>
    </dl>
    <p class="dialog-caption">Demo cart only. Inventory and pricing reflect the assessment snapshot.</p>
    <div class="dialog-actions">${button("add", "Add to prototype cart", `data-sku="${product.sku}"`)}
      <a class="store-action" href="${productUrl(product)}">View on alAsil ↗</a>
      ${cameFromRecovery ? button("back", "Back to availability") : button("close", "Back to collection")}</div>`);
}

function notify() {
  show(`<h3 id="modal-title" tabindex="-1">Get a restock alert</h3>
    <p>Apple Mac Studio M5 Max · 48GB · 1TB · ${selected.sku}</p>
    <p class="dialog-caption" id="notify-note">Prototype only. Use example contact details to try the form. Entries stay in this form until you leave it.</p>
    <form class="notify" id="notify-form" aria-describedby="notify-note">
      <label>Contact method<select name="method"><option value="email">Email</option><option value="tel">Phone</option></select></label>
      <label><span id="contact-label">Email address</span><input id="contact" name="contact" type="email" placeholder="you@example.com" required maxlength="254"></label>
      <label class="consent"><input type="checkbox" name="consent" required> I agree to receive a restock alert about this SKU.</label>
      <div class="dialog-actions"><button class="store-action solid" type="submit">Submit demo request</button>${button("back", "Back to availability")}</div>
    </form>`);
}

function whatsapp() {
  show(`<h3 id="modal-title" tabindex="-1">WhatsApp message preview</h3>
    <p class="message-preview">Hi, I'm interested in ${productName(selected)} (SKU: ${selected.sku}). Can you check availability?</p>
    <p class="dialog-caption">Prototype only. This preview keeps you on the case study and sends no message.</p>
    <div class="dialog-actions">${button("back", "Back to availability")}</div>`);
}

function showCart() {
  show(`<h3 id="modal-title" tabindex="-1">Prototype cart</h3>
    ${cart.size ? `<ul class="cart-items">${products.filter(({ sku }) => cart.has(sku)).map((product) =>
      `<li>${productName(product)} · ${price(product.price)} <br>${button("remove", "Remove", `data-sku="${product.sku}" aria-label="Remove ${product.sku}"`)}</li>`).join("")}</ul>` : "<p>Your prototype cart is empty.</p>"}
    <p class="dialog-caption">This demo cart has no checkout.</p>
    <div class="dialog-actions">${dialog.open && cameFromRecovery ? button("back", "Back to availability") : button("close", "Back to collection")}</div>`);
}

function updateCart() {
  cartCount.hidden = cart.size === 0;
  cartCount.textContent = cart.size;
  document.querySelector("#cart").setAttribute("aria-label", `Prototype cart, ${cart.size} items`);
}

function updateToggle(control, sku, state) {
  if (state.has(sku)) state.delete(sku);
  else state.add(sku);
  document.querySelectorAll(`[data-action="${control}"][data-sku="${sku}"]`).forEach((item) =>
    item.setAttribute("aria-pressed", state.has(sku)));
}

function showComparison() {
  const queue = products.filter(({ sku }) => comparison.has(sku));
  show(`<h3 id="modal-title" tabindex="-1">Compare configurations</h3>
    <dl class="detail-specs">${queue.map((product) => `<div><dt>${product.sku} · ${price(product.price)}</dt><dd>${product.memory}GB memory · ${product.gpu}-core GPU · ${product.storage} SSD</dd></div>`).join("")}</dl>
    <div class="dialog-actions">${cameFromRecovery ? button("back", "Back to availability") : button("close", "Back to collection")}</div>`);
}

catalog.innerHTML = products.map((product) => card(product)).join("");
document.querySelectorAll(".store-header [data-icon]").forEach((element) => {
  const template = document.createElement("template");
  template.innerHTML = icon(element.dataset.icon);
  element.replaceWith(template.content);
});

document.querySelector(".store").addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  const { action, sku } = target.dataset;
  switch (action ?? target.id) {
    case "recovery":
      cameFromRecovery = true;
      returnTarget = undefined;
      recovery();
      break;
    case "back":
      recovery(returnTarget);
      break;
    case "configuration":
      if (dialog.open) returnTarget = `[data-action="configuration"][data-sku="${sku}"]`;
      configuration(products.find((entry) => entry.sku === sku));
      break;
    case "notify":
    case "whatsapp":
      returnTarget = `[data-action="${action}"]`;
      if (action === "notify") notify();
      else whatsapp();
      break;
    case "add":
      cart.add(sku);
      updateCart();
      showCart();
      break;
    case "remove":
      cart.delete(sku);
      updateCart();
      showCart();
      break;
    case "cart":
      showCart();
      break;
    case "save":
      updateToggle("save", sku, saved);
      break;
    case "compare":
      if (dialog.open) returnTarget = `[data-action="compare"][data-sku="${sku}"]`;
      updateToggle("compare", sku, comparison);
      if (comparison.size > 1) showComparison();
      break;
    case "close":
      dialog.close();
      break;
  }
});

dialog.addEventListener("close", () => {
  content.replaceChildren();
  cameFromRecovery = false;
  opener?.focus();
});

content.addEventListener("change", (event) => {
  if (event.target.name !== "method") return;
  const field = content.querySelector("#contact");
  const phone = event.target.value === "tel";
  field.value = "";
  field.setCustomValidity("");
  field.type = phone ? "tel" : "email";
  field.placeholder = phone ? "+971 50 123 4567" : "you@example.com";
  content.querySelector("#contact-label").textContent = phone ? "Phone number" : "Email address";
});

function validatePhone(field) {
  const digits = field.value.replace(/\D/g, "").length;
  const valid = /^\+?[\d\s().-]+$/.test(field.value) && digits >= 7 && digits <= 15;
  field.setCustomValidity(!field.value || field.type !== "tel" || valid ? "" : "Enter a phone number with 7 to 15 digits.");
}

content.addEventListener("input", (event) => {
  if (event.target.id === "contact") validatePhone(event.target);
});

content.addEventListener("submit", (event) => {
  if (event.target.id !== "notify-form") return;
  event.preventDefault();
  const field = event.target.elements.contact;
  validatePhone(field);
  if (!event.target.reportValidity()) return;
  show(`<h3 id="modal-title" tabindex="-1">Restock request simulated</h3>
    <p>In the proposed flow, this requests one alert for ${selected.sku} when it returns to stock. The prototype discarded your contact details and sends no alert.</p>
    <div class="dialog-actions">${button("back", "Back to availability")} ${button("close", "Done")}</div>`);
});

for (const field of document.querySelectorAll("[data-draft]")) {
  const key = `mac-studio-case-study:${field.dataset.draft}`;
  try {
    field.value = localStorage.getItem(key) ?? field.value;
    field.addEventListener("input", () => {
      try { localStorage.setItem(key, field.value); } catch { /* Storage can be disabled. */ }
    });
  } catch { /* Keep the editable field available without storage. */ }
}
