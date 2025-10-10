    document.getElementById("coverInput").addEventListener("change", function (event) {
        const file = event.target.files[0];
        const preview = document.getElementById("coverPreview");

        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                // ✅ Hiển thị ảnh ở form createstory
                preview.src = e.target.result;
                preview.style.display = "block";

                // ✅ Nếu muốn hiển thị sang article__images trong admin.html
                const articleImages = document.querySelector(".articles-section");
                if (articleImages) {
                    articleImages.innerHTML = `
                        <article class="article">
                            <div class="article-content">
                                <div class="article-meta">Preview</div>
                                <h3 class="article-title">New Story</h3>
                            </div>
                            <img class="article-image" src="${e.target.result}" alt="Uploaded image">
                        </article>
                    `;
                }
            };
            reader.readAsDataURL(file);
        }
    });

    document.addEventListener("DOMContentLoaded", () => {
        const titleInput = document.getElementById("title");
        const descInput = document.getElementById("desc");
        const contentInput = document.getElementById("content");
        const createBtn = document.querySelector(".btn__create--story");

    function checkForm() {
        const isFilled = titleInput.value.trim() && descInput.value.trim() && contentInput.value.trim();
        const isCategoryChecked = document.querySelectorAll("input[name='categories']:checked").length > 0;

        if (isFilled && isCategoryChecked) {
                createBtn.disabled = false;
                createBtn.removeAttribute("title"); // bỏ tooltip khi đã đủ dữ liệu
            } else {
                createBtn.disabled = true;
                createBtn.setAttribute("title", "Vui lòng điền đầy đủ thông tin"); // tooltip hiển thị khi hover
            }
    }

    // Event input cho các trường
    [titleInput, descInput, contentInput].forEach(input => input.addEventListener("input", checkForm));

    // Event change cho checkbox
    document.querySelectorAll("input[name='categories']").forEach(cb => cb.addEventListener("change", checkForm));



        titleInput.addEventListener("input", checkForm);
        descInput.addEventListener("input", checkForm);
        contentInput.addEventListener("input", checkForm);

        // mặc định disable
        createBtn.disabled = true;

        // Xử lý khi ấn Create a story
        createBtn.addEventListener("click", async () => {
            if (createBtn.disabled) return;

            const data = {
                title: titleInput.value.trim(),
                description: descInput.value.trim(),
                content: contentInput.value.trim(),
                // Nếu có ảnh
                image: document.getElementById("coverPreview").src || null,
                categories: Array.from(document.querySelectorAll("input[name='categories']:checked"))
                                .map(c => c.value)
            };


            try {
                const res = await fetch("http://localhost:5000/api/articles", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    alert("Tạo bài báo thành công!");
                    window.location.href = "formcreatestory.html";
                } else {
                    alert("Có lỗi xảy ra khi lưu dữ liệu.");
                }
            } catch (err) {
                console.error(err);
                alert("Không kết nối được server.");
            }
        });
    }); 