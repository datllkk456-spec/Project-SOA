import { loadMockCategories, loadMockProducts } from "../mock-store.js";

const page = document.body.dataset.adminPage;
const main = document.getElementById("admin-main");
const access = document.getElementById("admin-access");
const content = document.getElementById("admin-content");

const nav = [
  ["dashboard", "/admin/", "Tổng quan"],
  ["categories", "/admin/categories.html", "Danh mục"],
  ["products", "/admin/products.html", "Sản phẩm"],
  ["inventory", "/admin/inventory.html", "Kho hàng"],
  ["orders", "/admin/orders.html", "Đơn hàng"],
  ["customers", "/admin/customers.html", "Khách hàng"],
  ["vouchers", "/admin/vouchers.html", "Khuyến mãi"],
];

const aside = document.createElement("aside");
aside.className = "admin-sidebar";
aside.innerHTML = `<a class="admin-brand" href="/">SOA Store<span>Quản trị cửa hàng</span></a><nav class="admin-links" aria-label="Điều hướng quản trị"></nav>`;
for (const [key, href, label] of nav) {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = label;
  if (key === page) link.setAttribute("aria-current", "page");
  aside.querySelector("nav").append(link);
}
document.body.prepend(aside);

const topbar = document.createElement("header");
topbar.className = "admin-topbar";
topbar.innerHTML = `<span>Quản trị viên · admin@soa.local</span><a class="admin-button" href="/">Về cửa hàng</a><a class="admin-button" href="/login.html">Đăng xuất</a>`;
main.prepend(topbar);
access.hidden = true;
content.hidden = false;

const money = (value) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(Number(value));

function addCell(row, text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  row.append(cell);
  return cell;
}

async function setupProducts() {
  const products = await loadMockProducts();
  const categories = await loadMockCategories();
  const names = new Map(categories.map((item) => [item.id, item.name]));
  const rows = document.getElementById("list-rows");
  rows.replaceChildren(...products.slice(0, 15).map((product) => {
    const row = document.createElement("tr");
    addCell(row, `${product.name} · ${product.sku}`);
    addCell(row, names.get(product.category_id) || "—");
    addCell(row, money(product.sale_price || product.price));
    addCell(row, product.status === "ACTIVE" ? "Đang bán" : "Ngừng bán");
    const actions = addCell(row, "");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "admin-button";
    button.textContent = "Sửa";
    button.addEventListener("click", () => {
      const dialog = document.getElementById("editor");
      const form = document.getElementById("editor-form");
      document.getElementById("editor-title").textContent = `Sửa ${product.name}`;
      form.elements.name.value = product.name;
      form.elements.sku.value = product.sku;
      form.elements.price.value = product.sale_price || product.price;
      form.elements.status.value = product.status;
      dialog.showModal();
    });
    actions.append(button);
    return row;
  }));
  document.getElementById("add-record")?.addEventListener("click", () => document.getElementById("editor")?.showModal());
  document.querySelectorAll("#editor [data-close]").forEach((button) => button.addEventListener("click", () => document.getElementById("editor").close()));
  document.getElementById("editor-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const feedback = document.querySelector("#editor [data-feedback]");
    feedback.hidden = false;
    feedback.textContent = "Đã lưu sản phẩm vào dữ liệu mô phỏng.";
  });
}

async function setupCategories() {
  const categories = await loadMockCategories();
  const rows = document.getElementById("list-rows");
  rows.replaceChildren(...categories.map((category) => {
    const row = document.createElement("tr");
    addCell(row, category.name);
    addCell(row, category.slug);
    addCell(row, "Đang hoạt động");
    addCell(row, "Sửa");
    return row;
  }));
  document.getElementById("add-record")?.addEventListener("click", () => document.getElementById("editor")?.showModal());
  document.querySelectorAll("#editor [data-close]").forEach((button) => button.addEventListener("click", () => document.getElementById("editor").close()));
}

async function setupInventory() {
  const products = await loadMockProducts();
  const rows = document.getElementById("list-rows");
  rows.replaceChildren(...products.map((product) => {
    const row = document.createElement("tr");
    addCell(row, `${product.name} · ${product.sku}`);
    addCell(row, String(product.available_qty));
    addCell(row, "0");
    const cell = addCell(row, "");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "admin-button";
    button.textContent = "Nhập kho";
    button.addEventListener("click", () => {
      document.getElementById("stock-panel").hidden = false;
      document.getElementById("inventory-stock").hidden = false;
      document.getElementById("stock-product").textContent = product.name;
      document.getElementById("stock-available").textContent = product.available_qty;
      document.getElementById("stock-reserved").textContent = "0";
    });
    cell.append(button);
    return row;
  }));
  document.getElementById("stock-import")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = document.getElementById("import-message");
    message.hidden = false;
    message.textContent = "Đã mô phỏng nhập hàng thành công.";
  });
}

function setupOrders() {
  const rows = document.getElementById("list-rows");
  const orders = [
    ["SOA120001", "Nguyễn Văn An", "28.990.000 ₫", "Đang giao hàng"],
    ["SOA120002", "Trần Thị Bình", "7.490.000 ₫", "Đã hoàn thành"],
    ["SOA120003", "Lê Minh Cường", "16.990.000 ₫", "Chờ xác nhận"],
  ];
  rows.replaceChildren(...orders.map((item) => {
    const row = document.createElement("tr");
    item.forEach((value) => addCell(row, value));
    addCell(row, "Xem chi tiết");
    return row;
  }));
}

function setupCustomers() {
  const rows = document.getElementById("list-rows");
  const customers = [
    ["Nguyễn Văn An", "an@example.com", "0900000001", "Khách hàng"],
    ["Trần Thị Bình", "binh@example.com", "0900000002", "Khách hàng"],
    ["Lê Minh Cường", "cuong@example.com", "0900000003", "Khách hàng"],
  ];
  rows.replaceChildren(...customers.map((item) => {
    const row = document.createElement("tr");
    item.forEach((value) => addCell(row, value));
    addCell(row, "Hoạt động");
    return row;
  }));
}

function setupVouchers() {
  const rows = document.getElementById("list-rows");
  const vouchers = [
    ["SOA10", "10%", "0 ₫", "24 / 100", "31/12/2026"],
    ["WELCOME10", "10%", "500.000 ₫", "8 / 50", "31/12/2026"],
  ];
  rows.replaceChildren(...vouchers.map((item) => {
    const row = document.createElement("tr");
    item.forEach((value) => addCell(row, value));
    addCell(row, "Sửa");
    return row;
  }));
  document.getElementById("add-record")?.addEventListener("click", () => document.getElementById("editor")?.showModal());
  document.querySelectorAll("#editor [data-close]").forEach((button) => button.addEventListener("click", () => document.getElementById("editor").close()));
}

function setupDashboard() {
  document.getElementById("revenue-total").textContent = "284.600.000 ₫";
  document.getElementById("order-total").textContent = "128";
  document.getElementById("report-results").hidden = false;
  const topRows = document.getElementById("top-rows");
  topRows.replaceChildren(
    Object.assign(document.createElement("tr"), {}),
  );
  topRows.replaceChildren();
  for (const [name, quantity, revenue] of [["iPhone 16 Pro", "24", "695.760.000 ₫"], ["Galaxy S25 Ultra", "18", "521.820.000 ₫"], ["MacBook Air M3", "12", "323.880.000 ₫"]]) {
    const row = document.createElement("tr");
    addCell(row, name);
    addCell(row, quantity);
    addCell(row, revenue);
    topRows.append(row);
  }
  document.getElementById("revenue-data").hidden = false;
  const revenueRows = document.getElementById("revenue-rows");
  revenueRows.replaceChildren();
  for (const [month, revenue] of [["12/2026", "284.600.000 ₫"], ["11/2026", "248.300.000 ₫"], ["10/2026", "232.100.000 ₫"]]) {
    const row = document.createElement("tr");
    addCell(row, month);
    addCell(row, revenue);
    revenueRows.append(row);
  }
}

if (page === "products") void setupProducts();
if (page === "categories") void setupCategories();
if (page === "inventory") void setupInventory();
if (page === "orders") setupOrders();
if (page === "customers") setupCustomers();
if (page === "vouchers") setupVouchers();
if (page === "dashboard") setupDashboard();
