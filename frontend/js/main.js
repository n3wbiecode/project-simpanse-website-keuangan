const API_BASE = "https://arsip-keuangan.onrender.com/api"; // ✅ Tambahkan /api

// ======== Inisialisasi saat halaman dimuat ========
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const logoutBtn = document.getElementById("logoutBtn");
  const editForm = document.getElementById("editUserForm");
  const uploadForm = document.getElementById("uploadForm");
  const filterBulan = document.getElementById("filterBulan");

  // Cek autentikasi jika di dashboard atau admin
  if (window.location.pathname.includes("dashboard") || window.location.pathname.includes("admin")) {
    cekAutentikasi();
  }

  if (loginForm) loginForm.addEventListener("submit", handleLogin);
  if (registerForm) registerForm.addEventListener("submit", handleRegister);
  if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);
  if (editForm) {
    fetchUserData();
    editForm.addEventListener("submit", handleUserEdit);
  }

  if (uploadForm) {
    loadAllUsers();
    loadPDFs();
    uploadForm.addEventListener("submit", handleUpload);
  }

  if (document.getElementById("arsipList")) {
    loadArsipUser();
    if (filterBulan) {
      filterBulan.addEventListener("change", loadArsipUser);
    }
  }
});

// ======== Auth Handlers ========
async function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();
  if (data.token) {
    localStorage.setItem("token", data.token);
    window.location.href = data.role === "admin" ? "admin.html" : "dashboard.html";
  } else {
    alert(data.message || "Login gagal");
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const payload = {
    nama: document.getElementById("nama").value,
    ttl: document.getElementById("ttl").value,
    nip: document.getElementById("nip").value,
    username: document.getElementById("username").value,
    password: document.getElementById("password").value
  };

 const res = await fetch(`${API_BASE}/api/auth/register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload)
});

  const data = await res.json();
  if (res.ok) {
    alert("Registrasi berhasil, silakan login.");
    window.location.href = "index.html";
  } else {
    alert(data.message || "Registrasi gagal");
  }
}

function handleLogout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}

// ======== User Handlers ========
async function fetchUserData() {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/users/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const data = await res.json();
  if (res.ok) {
    document.getElementById("editNama").value = data.nama;
    document.getElementById("editTTL").value = data.ttl;
    document.getElementById("editNIP").value = data.nip;
  } else {
    alert("Gagal mengambil data user");
  }
}

async function handleUserEdit(e) {
  e.preventDefault();
  const payload = {
    nama: document.getElementById("editNama").value,
    ttl: document.getElementById("editTTL").value,
    nip: document.getElementById("editNIP").value
  };
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE}/users/edit`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (res.ok) {
    alert("Data berhasil diperbarui");
    window.location.href = "dashboard.html";
  } else {
    alert(data.message || "Gagal memperbarui");
  }
}

// ======== PDF Upload & Arsip ========
async function handleUpload(e) {
  e.preventDefault();
  const userId = document.getElementById("userSelect").value;
  const file = document.getElementById("pdfFile").files[0];
  const bulan = document.getElementById("bulanSelect").value;

  if (!userId || !file || !bulan) {
    return alert("Pastikan semua kolom sudah diisi!");
  }

  const token = localStorage.getItem("token");
  const formData = new FormData();
  formData.append("userId", userId);
  formData.append("file", file);
  formData.append("bulan", bulan);

  const res = await fetch(`${API_BASE}/pdf/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });

  const data = await res.json();
  if (res.ok) {
    alert("PDF berhasil diunggah");
    loadPDFs();
  } else {
    alert(data.message || "Gagal mengunggah PDF");
  }
}

async function loadArsipUser() {
  const token = localStorage.getItem("token");
  const bulan = document.getElementById("filterBulan")?.value;
  const res = await fetch(`${API_BASE}/pdf/user${bulan ? `?bulan=${bulan}` : ""}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();
  const table = document.getElementById("arsipList");
  table.innerHTML = "";

  data.forEach(item => {
    const row = `
      <tr>
        <td>${item.nama || item.user?.nama || "-"}</td>
        <td>${item.user?.ttl || "-"}</td>
        <td>${item.user?.nip || "-"}</td>
        <td><a href="${API_BASE.replace('/api', '')}/pdf/files/${item.file}" target="_blank">Lihat PDF</a></td>
      </tr>
    `;
    table.innerHTML += row;
  });
}

async function loadPDFs() {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/pdf`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();
  const list = document.getElementById("pdfList");
  list.innerHTML = "";

  data.forEach(item => {
    const row = `
      <tr>
        <td>${item.user?.nama || "Tanpa Nama"}</td>
        <td><a href="${API_BASE.replace('/api', '')}/pdf/files/${item.file}" target="_blank">${item.file}</a></td>
        <td><button class="btn btn-secondary btn-sm" onclick="deletePDF('${item._id}')">Hapus</button></td>
      </tr>
    `;
    list.innerHTML += row;
  });
}

async function deletePDF(id) {
  const token = localStorage.getItem("token");
  if (!confirm("Yakin ingin menghapus file ini?")) return;

  const res = await fetch(`${API_BASE}/pdf/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });

  if (res.ok) {
    alert("File berhasil dihapus");
    loadPDFs();
  } else {
    alert("Gagal menghapus file");
  }
}

// ======== Utilitas Umum ========
function cekAutentikasi() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Silakan login terlebih dahulu");
    window.location.href = "index.html";
  }
}

async function loadAllUsers() {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/users/all`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  const users = await res.json();
  const select = document.getElementById("userSelect");
  users.forEach(user => {
    const opt = document.createElement("option");
    opt.value = user._id;
    opt.textContent = `${user.nama} (${user.nip})`;
    select.appendChild(opt);
  });
}
