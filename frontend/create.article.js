const API_BASE = "http://127.0.0.1:3000";

/* -------------------- Render danh mục -------------------- */
function renderCategories(categories) {
  const container = document.getElementById("categories");
  if (!container) return;

  if (!Array.isArray(categories) || categories.length === 0) {
    container.innerHTML = "<span>Không có danh mục nào</span>";
    return;
  }

  container.innerHTML = categories
    .map(
      (c) => `
      <label class="category">
        <input type="checkbox" name="categories" value="${c.id}" data-name="${c.name}">
        <span>${c.name}</span>
      </label>
    `
    )
    .join("");

  document.querySelectorAll("input[name='categories']").forEach((cb) =>
    cb.addEventListener("change", checkForm)
  );
}

/* -------------------- Kiểm tra form -------------------- */
function checkForm() {
  const titleInput = document.getElementById("title");
  const descInput = document.getElementById("desc");
  const contentInput = document.getElementById("content");
  const createBtn = document.querySelector(".btn__create--story");

  const isFilled =
    titleInput.value.trim() &&
    descInput.value.trim() &&
    contentInput.value.trim();
  const isCategoryChecked =
    document.querySelectorAll("input[name='categories']:checked").length > 0;

  if (isFilled && isCategoryChecked) {
    createBtn.disabled = false;
    createBtn.removeAttribute("title");
  } else {
    createBtn.disabled = true;
    createBtn.setAttribute("title", "Vui lòng điền đầy đủ thông tin");
  }
}

/* -------------------- Upload ảnh hoặc nhập link -------------------- */
document.getElementById("coverInput").addEventListener("change", function (event) {
  const file = event.target.files[0];
  const preview = document.getElementById("coverPreview");

  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      preview.src = e.target.result;
      preview.style.display = "block";
      document.getElementById("coverUrl").value = ""; // reset link nếu user upload ảnh
    };
    reader.readAsDataURL(file);
  }
});

// Nếu user nhập link ảnh bên ngoài
document.getElementById("coverUrl").addEventListener("input", function (e) {
  const url = e.target.value.trim();
  const preview = document.getElementById("coverPreview");
  if (url) {
    preview.src = url;
    preview.style.display = "block";
    document.getElementById("coverInput").value = ""; // reset file upload
  } else {
    preview.style.display = "none";
  }
});

/* -------------------- Main -------------------- */
document.addEventListener("DOMContentLoaded", async () => {
  const titleInput = document.getElementById("title");
  const descInput = document.getElementById("desc");
  const contentInput = document.getElementById("content");
  const createBtn = document.querySelector(".btn__create--story");

  createBtn.disabled = true;

  [titleInput, descInput, contentInput].forEach((input) =>
    input.addEventListener("input", checkForm)
  );

  // 🟢 Lấy danh mục từ backend
  try {
    const res = await fetch(`${API_BASE}/categories`);
    if (!res.ok) throw new Error("Không thể tải danh mục");
    const json = await res.json();
    const categories = json.data || json;
    renderCategories(categories);
    console.log("✅ Categories loaded:", categories);
  } catch (err) {
    console.error("❌ Lỗi khi tải danh mục:", err);
  }

  /* -------------------- Gửi bài báo -------------------- */
  createBtn.addEventListener("click", async () => {
    if (createBtn.disabled) return;

    const checked = Array.from(
      document.querySelectorAll("input[name='categories']:checked")
    );
    if (checked.length === 0) {
      alert("Vui lòng chọn ít nhất một danh mục!");
      return;
    }

    const main_category_id = parseInt(checked[0].value, 10);
    const sub_categories = checked.slice(1).map((c) => parseInt(c.value, 10));
    const author_id = 1; // 🧩 tạm thời

    // 🖼️ Lấy ảnh từ link hoặc upload
    const linkInput = document.getElementById("coverUrl").value.trim();
    const previewEl = document.getElementById("coverPreview");
    const previewSrc = previewEl && previewEl.src ? previewEl.src.trim() : "";

    let image_url = null;
    if (linkInput && /^https?:\/\//i.test(linkInput)) {
      image_url = linkInput;
    } else if (previewSrc && previewSrc.startsWith("data:")) {
      image_url = previewSrc;
    }

    console.log("🧩 linkInput =", linkInput);
    console.log("🧩 previewSrc =", previewSrc);
    console.log("🧩 image_url gửi đi =", image_url);

    const data = {
      title: titleInput.value.trim(),
      description: descInput.value.trim(),
      content: contentInput.value.trim(),
      main_category_id,
      author_id,
      sub_categories,
      status: "pending",
      image_url,
    };

    console.log("📤 Gửi dữ liệu:", data);

    try {
    const token = localStorage.getItem("token");

    const res = await fetch(`${API_BASE}/admin/articles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`, // 🟢 Gửi kèm token hợp lệ
      },
      body: JSON.stringify(data),
    });

      let result;
      try {
        result = await res.json();
      } catch {
        result = { error: "Phản hồi không hợp lệ từ server." };
      }
      
      if (res.ok) {
        console.log("✅ Tạo bài báo thành công!", result);
        alert("✅ Tạo bài báo thành công!");

        //Reset form
        titleInput.value = ""; 
        descInput.value = "";
        contentInput.value = "";
        document.querySelectorAll("input[name='categories']").forEach(
          (c) => (c.checked = false)
        );
        document.getElementById("coverPreview").style.display = "none";
        document.getElementById("coverUrl").value = "";
        document.getElementById("coverInput").value = "";
        checkForm();
      } else {
        console.error("❌ Lỗi khi lưu bài báo:", result);
        alert(
          "❌ Lỗi khi lưu bài báo: " +
            (result.message || result.error || "Không rõ nguyên nhân")
        );
      }
    } catch (err) {
      console.error("❌ Lỗi kết nối:", err);
      alert("Không kết nối được server.");
    }
  });
});