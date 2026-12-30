const user = JSON.parse(localStorage.getItem("soa_store_mock_user") || "null") || {
  name: "Nguyễn Văn An",
  email: "khach@soastore.vn",
  phone: "0900000001",
  role: "CUSTOMER",
};

const fullName = document.getElementById("full-name");
const email = document.getElementById("email");
const phone = document.getElementById("phone");
if (fullName) fullName.value = user.name;
if (email) email.value = user.email;
if (phone) phone.value = user.phone || "";

const fieldset = document.querySelector("[data-account-form='profile'] fieldset");
if (fieldset) fieldset.disabled = false;

document.getElementById("account-logout")?.addEventListener("click", () => {
  localStorage.removeItem("soa_store_mock_user");
  window.location.replace("/login.html");
});

document.querySelector("[data-account-form='profile']")?.addEventListener("submit", (event) => {
  event.preventDefault();
  user.name = document.getElementById("full-name").value;
  user.phone = document.getElementById("phone").value;
  localStorage.setItem("soa_store_mock_user", JSON.stringify(user));
  const message = document.getElementById("account-message");
  message.className = "alert alert-success";
  message.textContent = "Đã lưu thông tin tài khoản mô phỏng.";
});

document.getElementById("favorite-toggle")?.addEventListener("click", () => {
  const favorites = JSON.parse(localStorage.getItem("soa_store_mock_favorites") || "[]");
  document.getElementById("account-message").textContent =
    "Danh sách yêu thích đang lưu " + favorites.length + " sản phẩm.";
});

document.getElementById("address-toggle")?.addEventListener("click", () => {
  document.querySelector(".profile-address")?.scrollIntoView({ behavior: "smooth" });
});
