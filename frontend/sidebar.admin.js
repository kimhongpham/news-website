document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".nav__link");
  const articleSection = document.querySelector(".articles-section");
  const categoriesNav = document.querySelector(".categories__nav"); // 🆕 lấy phần categories
  const profilesContainer = document.querySelector(".profiles-container");

  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();

      // Bỏ active ở tất cả link
      navLinks.forEach(l => l.classList.remove("active"));

      // Thêm active cho link vừa click
      link.classList.add("active");

      // Kiểm tra nội dung link
      if (link.textContent.includes("Kiểm duyệt")) {
        // 🧱 Ẩn bài báo và categories
        profilesContainer.style.display = "block";
        articleSection.style.display = "none";
        categoriesNav.style.display = "none";
    } 
    else if(link.textContent.includes("Quản lý")) {

        articleSection.style.display = "none";
        categoriesNav.style.display = "none";
        profilesContainer.style.display = "none"; 
    }
      else {
        // 🧱 Hiện lại khi quay về Trang chủ
        articleSection.style.display = "block";
        categoriesNav.style.display = "flex";
      }
    });
  });
});
