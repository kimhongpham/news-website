document.addEventListener("DOMContentLoaded", () => {
  const authArea = document.getElementById("authArea");
  if (!authArea) return; // nếu trang nào không có thì bỏ qua

  function renderAuth() {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || !user) {
      authArea.innerHTML = `<a href="formlogin.html" class="signin-btn">Đăng nhập</a>`;
    } else {
      authArea.innerHTML = `<a href="formprofile.html" class="signin-btn">Tài khoản</a>`;
    }
  }
  renderAuth();
});
