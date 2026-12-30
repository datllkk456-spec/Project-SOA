const form = document.querySelector("[data-account-form], #forgot-form");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventEvent?.();
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const message = document.getElementById("account-message");
    if (form.id === "forgot-form") {
      message.hidden = false;
      message.className = "alert alert-success";
      message.textContent = "Đã gửi yêu cầu khôi phục (mô phỏng).";
      return;
    }
    const data = new FormData(form);
    if (form.dataset.accountForm === "register") {
      localStorage.setItem("soa_store_mock_user", JSON.stringify({
        name: data.get("full_name"),
        email: String(data.get("email")).toLowerCase(),
        phone: data.get("phone"),
        role: "CUSTOMER",
      }));
      window.location.replace("/login.html?registered=1");
      return;
    }
    const email = String(data.get("email") || "").toLowerCase();
    const role = email.includes("admin") ? "ADMIN" : email.includes("manager") ? "MANAGER" : "CUSTOMER";
    localStorage.setItem("soa_store_mock_user", JSON.stringify({
      name: role === "ADMIN" ? "Quản trị viên SOA" : "Khách hàng SOA",
      email,
      phone: "0900000001",
      role,
    }));
    window.location.replace(role === "ADMIN" ? "/admin/" : "/profile.html");
  });
}
