document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".nav__link");
  const articleSection = document.querySelector(".articles-section");
  const categoriesNav = document.querySelector(".categories__nav"); 
  const profilesContainer = document.querySelector(".profiles-container");

  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();

      navLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");

      if (link.textContent.includes("Kiểm duyệt")) {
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
        articleSection.style.display = "block";
        categoriesNav.style.display = "flex";
      }
    });
  });

  // -------------------- Xử lý đăng xuất --------------------
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "formlogin.html"; // chuyển về login
    });
  }
});
