const API_BASE = "http://localhost:3000";

function authHeader() {
  const token = localStorage.getItem("token") || localStorage.getItem("adminToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Chuyển JSON an toàn
async function safeJson(res) {
  const text = await res.text();
  try { return JSON.parse(text); } catch { return text; }
}

let allRequests = []; // lưu tất cả request để filter tab
let currentRequest = null; // request đang xem chi tiết

/* -------------------- Lấy danh sách yêu cầu -------------------- */
async function fetchAuthorRequests() {
  try {
    const res = await fetch(`${API_BASE}/admin/author-requests`, {
      headers: { ...authHeader() },
    });
    if (!res.ok) throw new Error("Không thể tải danh sách yêu cầu.");

    const data = await safeJson(res);
    allRequests = data.requests || [];
    renderAuthorRequests("pending"); // mặc định hiển thị Chờ duyệt
  } catch (err) {
    console.error(err);
    const container = document.querySelector(".profiles-container .row");
    if (container) container.innerHTML = `<p class="text-danger">Lỗi khi tải dữ liệu: ${err.message}</p>`;
  }
}

/* -------------------- Render danh sách -------------------- */
function renderAuthorRequests(filterStatus) {
  const container = document.querySelector(".profiles-container .row");
  if (!container) return;

  const requests = allRequests.filter(r => r.status === filterStatus);
  container.innerHTML = "";

  if (!requests.length) {
    container.innerHTML = `<p class="text-light">Không có yêu cầu nào.</p>`;
    return;
  }

  requests.forEach(req => {
    const card = document.createElement("div");
    card.className = "col-12 col-lg-6 mb-4";

    card.innerHTML = `
      <div class="profile-card bg-dark text-light p-3 rounded-4 shadow-sm">
        <div class="d-flex align-items-start flex-grow-1">
          <div class="avatar-placeholder me-3">
            <img src="https://i.pravatar.cc/60?u=${req.user_id}" class="rounded-circle" alt="avatar">
          </div>
          <div class="text-content">
            <h3 class="name mb-1">Người dùng #${req.user_id}</h3>
            <p class="title text-light opacity-75 mb-2">ID người dùng: ${req.user_id}</p>
            <p class="description mb-0"><strong>Lý do:</strong> ${req.reason || "Không có lý do"}</p>
            <p class="mt-2"><strong>Trạng thái:</strong> 
              <span class="badge bg-${getStatusColor(req.status)}">${req.status}</span>
            </p>
          </div>
        </div>
        <div class="profile-actions mt-3">
          ${req.status === "pending" ? `
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-danger reject-button rounded-pill" data-id="${req.id}">
              <i class="fa-solid fa-xmark me-1"></i>Từ chối
            </button>
            <button class="btn btn-sm btn-outline-success approve-button rounded-pill" data-id="${req.id}">
              <i class="fa-solid fa-check me-1"></i>Duyệt
            </button>
          </div>` : ""}
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  addActionListeners();
}

function getStatusColor(status) {
  switch (status) {
    case "pending": return "warning";
    case "approved": return "success";
    case "rejected": return "danger";
    default: return "secondary";
  }
}

/* -------------------- Event: Filter tab -------------------- */
function setupStatusTabs() {
  const tabs = document.querySelectorAll(".status-tab");
  tabs.forEach(btn => {
    btn.addEventListener("click", () => {
      tabs.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderAuthorRequests(btn.dataset.status);
    });
  });
}

/* -------------------- Duyệt / từ chối -------------------- */
function addActionListeners() {
  document.querySelectorAll(".approve-button").forEach(btn => {
    btn.onclick = () => updateStatus(btn.dataset.id, "approved");
  });
  document.querySelectorAll(".reject-button").forEach(btn => {
    btn.onclick = () => updateStatus(btn.dataset.id, "rejected");
  });

  // thêm nút xem chi tiết
  document.querySelectorAll(".profile-card").forEach(card => {
    let detailBtn = document.createElement("button");
    detailBtn.className = "btn btn-outline-info btn-sm mt-2";
    detailBtn.textContent = "Xem chi tiết";
    card.querySelector(".profile-actions").appendChild(detailBtn);

    detailBtn.onclick = () => {
      const userId = card.querySelector(".reject-button, .approve-button")?.dataset.id;
      currentRequest = allRequests.find(r => r.id == userId);
      if (!currentRequest) return;

      document.getElementById("detailUserId").textContent = currentRequest.user_id;
      document.getElementById("detailReason").textContent = currentRequest.reason;
      document.getElementById("detailStatus").textContent = currentRequest.status;
      document.getElementById("detailCreated").textContent = new Date(currentRequest.created_at).toLocaleString();
      document.getElementById("detailUpdated").textContent = new Date(currentRequest.updated_at).toLocaleString();

      const modal = new bootstrap.Modal(document.getElementById("detailModal"));
      modal.show();
    };
  });

  // Modal approve/reject
  document.getElementById("modalApproveBtn").onclick = () => {
    if (currentRequest) updateStatus(currentRequest.id, "approved");
  };
  document.getElementById("modalRejectBtn").onclick = () => {
    if (currentRequest) updateStatus(currentRequest.id, "rejected");
  };
}

async function updateStatus(id, status) {
  if (!confirm(`Xác nhận ${status === "approved" ? "duyệt" : "từ chối"} yêu cầu này?`)) return;

  try {
    const res = await fetch(`${API_BASE}/admin/author-requests/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeader() },
      body: JSON.stringify({ status })
    });

    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || "Thao tác thất bại.");

    alert(data.message || "Cập nhật thành công!");
    fetchAuthorRequests(); // tải lại danh sách
  } catch (err) {
    alert("Lỗi: " + err.message);
  }
}

/* -------------------- Init DOMContentLoaded -------------------- */
document.addEventListener("DOMContentLoaded", () => {
  fetchAuthorRequests();
  setupStatusTabs();
});
