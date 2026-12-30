import { catalogHref, formatPrice, isPositiveId, readStoreData, showInventory, showProductImage } from "./storefront.js?v=shopping-address-2";
import { loadMockCategories, loadMockProducts } from "./mock-store.js";

const query = new URLSearchParams(window.location.search);
const id = query.get("id");
const panel = document.getElementById("product-detail");
const status = document.getElementById("detail-status");
const retry = document.getElementById("detail-retry");
const stockRetry = document.getElementById("stock-retry");
const stock = panel.querySelector("[data-stock]");
const addForm = document.getElementById("add-to-cart");
const addQuantity = document.getElementById("add-quantity");
const addButton = addForm.querySelector("button");
const addMessage = document.getElementById("add-cart-message");
const viewCart = document.getElementById("view-cart");
const favoriteButton = document.getElementById("favorite-button");

function syncFavorite() {
  const favorites = JSON.parse(localStorage.getItem("soa_store_mock_favorites") || "[]");
  const active = favorites.includes(Number(id));
  favoriteButton.textContent = active ? "Đã yêu thích" : "Thêm vào yêu thích";
  favoriteButton.setAttribute("aria-pressed", String(active));
}

favoriteButton?.addEventListener("click", () => {
  const favorites = JSON.parse(localStorage.getItem("soa_store_mock_favorites") || "[]");
  const numericId = Number(id);
  const index = favorites.indexOf(numericId);
  if (index >= 0) favorites.splice(index, 1);
  else favorites.push(numericId);
  localStorage.setItem("soa_store_mock_favorites", JSON.stringify(favorites));
  syncFavorite();
});
syncFavorite();

document.getElementById("catalog-back").href = catalogHref(query);

async function loadCategory(categoryId) {
  try {
    const categories = await loadMockCategories();
    const category = categories.find((item) => String(item.id) === String(categoryId));
    if (!category) return;
    if (!category.is_active) return;
    const link = panel.querySelector("[data-category]");
    link.textContent = category.name;
    link.href = catalogHref(new URLSearchParams({ category_id: String(category.id) }));
    link.hidden = false;
  } catch {
    // The product can still be viewed when its category cannot be loaded.
  }
}

async function loadStock() {
  stockRetry.hidden = true;
  addForm.hidden = true;
  const products = await loadMockProducts();
  const product = products.find((item) => String(item.id) === String(id));
  const available = product?.available_qty ?? 0;
  stock.dataset.stockState = available > 0 ? "available" : "sold-out";
  stock.textContent = available > 0 ? `Còn ${available.toLocaleString("vi-VN")} sản phẩm` : "Hết hàng";
  if (available > 0) {
    addQuantity.max = available;
    if (Number(addQuantity.value) > available) addQuantity.value = available;
    addForm.hidden = false;
  }
}

addForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (addButton.disabled || addForm.hidden) return;
  const quantity = addQuantity.valueAsNumber;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > Number(addQuantity.max)) return;
  addButton.disabled = true;
  addQuantity.disabled = true;
  addMessage.hidden = true;
  try {
    const cart = JSON.parse(localStorage.getItem("soa_store_mock_cart") || "[]");
    const existing = cart.find((item) => String(item.product_id) === String(id));
    if (existing) existing.quantity += quantity;
    else cart.push({ product_id: Number(id), quantity });
    localStorage.setItem("soa_store_mock_cart", JSON.stringify(cart));
    addMessage.textContent = "Đã thêm sản phẩm vào giỏ hàng.";
    addMessage.dataset.state = "success";
    viewCart.hidden = false;
  } catch (error) {
    addMessage.textContent = error.message;
    addMessage.dataset.state = "error";
    if ([404, 409].includes(error.status)) void loadStock();
  } finally {
    addMessage.hidden = false;
    addButton.disabled = false;
    addQuantity.disabled = false;
  }
});

async function loadProduct() {
  retry.hidden = true;
  status.hidden = false;
  status.textContent = "Đang tải sản phẩm…";
  try {
    const products = await loadMockProducts();
    const product = products.find((item) => String(item.id) === String(id));
    if (!product) throw Object.assign(new Error("Không tìm thấy sản phẩm."), { status: 404 });
    panel.querySelector("[data-name]").textContent = product.name;
    panel.querySelector("[data-sku]").textContent = product.sku;
    panel.querySelector("[data-price]").textContent = formatPrice(product.price);
    panel.querySelector("[data-description]").textContent = product.description || "Sản phẩm chưa có mô tả.";
    const colorOptions = panel.querySelector("[data-color-options]");
    colorOptions.replaceChildren(...(product.colors || []).map((color, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "detail-option";
      button.textContent = color;
      if (index === 0) button.setAttribute("aria-pressed", "true");
      button.addEventListener("click", () => {
        colorOptions.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", "false"));
        button.setAttribute("aria-pressed", "true");
      });
      return button;
    }));
    document.getElementById("color-options").hidden = !product.colors?.length;
    const variantOptions = panel.querySelector("[data-variant-options]");
    variantOptions.replaceChildren(...(product.variants || []).map((variant, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "detail-option";
      button.textContent = variant;
      if (index === 0) button.setAttribute("aria-pressed", "true");
      button.addEventListener("click", () => {
        variantOptions.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", "false"));
        button.setAttribute("aria-pressed", "true");
      });
      return button;
    }));
    document.getElementById("variant-options").hidden = !product.variants?.length;
    const specs = panel.querySelector("[data-spec-list]");
    specs.replaceChildren(...Object.entries(product.specs || {}).map(([key, value]) => {
      const row = document.createElement("div");
      row.innerHTML = `<dt>${key}</dt><dd>${value}</dd>`;
      return row;
    }));
    document.getElementById("spec-section").hidden = !product.specs || Object.keys(product.specs).length === 0;
    showProductImage(panel.querySelector("[data-product-media]"), product, product.name);
    document.title = `${product.name} · SOA Store`;
    status.hidden = true;
    panel.hidden = false;
    void loadCategory(product.category_id);
    void loadStock();
  } catch (error) {
    status.textContent = error.status === 404 ? "Không tìm thấy sản phẩm." : error.message || "Chưa tải được sản phẩm.";
    retry.hidden = error.status === 404;
  }
}

retry.addEventListener("click", loadProduct);
stockRetry.addEventListener("click", loadStock);
window.addEventListener("pageshow", (event) => {
  if (event.persisted && !panel.hidden) void loadStock();
});

if (isPositiveId(id)) {
  void loadProduct();
} else {
  status.textContent = "Đường dẫn sản phẩm không hợp lệ.";
}
