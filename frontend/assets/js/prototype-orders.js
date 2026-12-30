const list = document.getElementById("orders-list");
const state = document.getElementById("orders-state");
const count = document.getElementById("orders-count");
const refresh = document.getElementById("orders-refresh");
const template = document.getElementById("order-card-template");

const orders = [
  { code: "SOA120001", date: "03/12/2026", status: "Đang giao hàng", total: "28.990.000 ₫", items: 1 },
  { code: "SOA120002", date: "28/11/2026", status: "Đã hoàn thành", total: "7.490.000 ₫", items: 2 },
  { code: "SOA120003", date: "20/11/2026", status: "Đã hủy", total: "1.890.000 ₫", items: 1 },
];

function render() {
  list.replaceChildren(...orders.map((order) => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector("[data-order-code]").textContent = order.code;
    card.querySelector("[data-order-date]").textContent = order.date;
    card.querySelector("[data-item-count]").textContent = `${order.items} sản phẩm`;
    card.querySelector("[data-order-status]").textContent = order.status;
    card.querySelector("[data-order-total]").textContent = order.total;
    card.querySelector("[data-order-detail]").addEventListener("click", () => {
      const dialog = document.getElementById("order-dialog");
      document.getElementById("order-dialog-code").textContent = order.code;
      document.getElementById("order-address").textContent = "72 Nguyễn Trãi, Quận Thanh Xuân, Hà Nội";
      document.getElementById("order-phone").textContent = "0900000001";
      document.getElementById("order-detail-badge").textContent = order.status;
      document.getElementById("order-detail-date").textContent = order.date;
      document.getElementById("order-subtotal").textContent = order.total;
      document.getElementById("order-discount").textContent = "0 ₫";
      document.getElementById("order-total").textContent = order.total;
      document.getElementById("order-detail").hidden = false;
      dialog.showModal();
    });
    return card;
  }));
  state.hidden = true;
  count.textContent = `${orders.length} đơn hàng`;
  refresh.disabled = false;
}

render();
refresh.addEventListener("click", render);
document.getElementById("order-dialog-close")?.addEventListener("click", () => document.getElementById("order-dialog").close());
