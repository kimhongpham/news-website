document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".nav__link");
  const articleSection = document.querySelector(".articles-section");
  const categoriesNav = document.querySelector(".categories__nav");
  const profilesContainer = document.querySelector(".profiles-container");

  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();

      // Gỡ active tất cả link
      navLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");

      // Kiểm duyệt tác giả
      if (link.textContent.includes("Kiểm duyệt")) {
        profilesContainer.style.display = "block";
        articleSection.style.display = "none";
        categoriesNav.style.display = "none";

        // Gọi fetchAuthorRequests nếu hàm tồn tại
        if (typeof fetchAuthorRequests === "function") {
          fetchAuthorRequests();
        }
      } 
      // Quản lý tài khoản
      else if (link.textContent.includes("Quản lý")) {
        articleSection.style.display = "none";
        categoriesNav.style.display = "none";
        profilesContainer.style.display = "none";
      } 
      // Trang chủ / bài báo
      else {
        articleSection.style.display = "block";
        categoriesNav.style.display = "flex";
        profilesContainer.style.display = "none";
      }
    });
  });

  // Xử lý đăng xuất
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("token");
      localStorage.removeItem("adminToken");
      localStorage.removeItem("user");
      window.location.href = "formlogin.html";
    });
  }
});
