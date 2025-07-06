// Komentar random: rollback test
const API_BASE = "https://website-keuangan.onrender.com"; // Ganti sesuai server Anda

// ======== Inisialisasi saat halaman dimuat ========
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const logoutBtn = document.getElementById("logoutBtn");
  const editForm = document.getElementById("editUserForm");
  const uploadForm = document.getElementById("uploadForm");
  const filterBulan = document.getElementById("filterBulan");
  const searchInput = document.getElementById("searchInput");

  if (window.location.pathname.includes("dashboard") || window.location.pathname.includes("admin")) {
    cekAutentikasi();
  }

  if (loginForm) loginForm.addEventListener("submit", handleLogin);
  if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);
  if (editForm) {
    fetchUserData();
    editForm.addEventListener("submit", handleUserEdit);
  }

  if (uploadForm) {
    loadAllUsers().then(() => {
      // Inisialisasi Select2 setelah user dimuat
      if (window.$ && $('#userSelect').select2) {
        $('#userSelect').select2({
          placeholder: "Cari nama atau NIP...",
          allowClear: true,
          width: '100%'
        });
      }
    });
    loadPDFs();
    uploadForm.addEventListener("submit", handleUpload);
    if (searchInput) searchInput.addEventListener("input", loadPDFs);
  }

  if (document.getElementById("arsipList")) {
    loadArsipUser();
    if (filterBulan) {
      filterBulan.addEventListener("change", loadArsipUser);
    }
  }
});

// ======== Auth Handlers ========
async function handleLogin(event) {
  event.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) throw new Error('Login gagal');
    const data = await res.json();
    
    // Store all necessary user information
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    localStorage.setItem('userId', data.id || data.userId);
    localStorage.setItem('username', data.username);
    localStorage.setItem('nama', data.nama);
    
    console.log('Login successful:', {
      role: data.role,
      userId: data.id || data.userId,
      username: data.username,
      nama: data.nama
    });
    
    // Redirect sesuai role
    if (data.role === 'bendahara') {
      window.location.href = 'dashboard-bendahara.html';
    } else if (data.role === 'ppabp') {
      window.location.href = 'dashboard-ppabp.html';
    } else if (data.role === 'ppk') {
      window.location.href = 'dashboard-ppk.html';
    } else if (data.role === 'ppspm') {
      window.location.href = 'dashboard-ppspm.html';
    } else if (data.role === 'user') {
      window.location.href = 'dashboard-user.html';
    } else {
      alert('Role tidak dikenali. Hubungi admin.');
    }
  } catch (err) {
    alert('Login gagal: ' + err.message);
  }
}

function handleLogout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}

// ======== User Handlers ========
async function fetchUserData() {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/api/users/me`, {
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

  const res = await fetch(`${API_BASE}/api/users/edit`, {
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
    window.location.href = "dashboard-ppabp.html";
  } else {
    alert(data.message || "Gagal memperbarui");
  }
}

// ======== PDF Upload & Arsip ========
async function handleUpload(e) {
  e.preventDefault();
  const userId = document.getElementById("userSelect").value;
  const file = document.getElementById("pdfFile").files[0];
  const tanggalUpload = document.getElementById("tanggalUpload").value;

  if (!userId || !file || !tanggalUpload) {
    return alert("Pastikan semua kolom sudah diisi!");
  }

  const token = localStorage.getItem("token");
  const formData = new FormData();
  formData.append("userId", userId);
  formData.append("file", file);
  formData.append("tanggalUpload", tanggalUpload);

  const res = await fetch(`${API_BASE}/api/pdf/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });

  const data = await res.json();
  if (res.ok) {
    alert("PDF berhasil diunggah");
    loadPDFs();
    e.target.reset();
    if ($('#userSelect').select2) $('#userSelect').val(null).trigger('change');
  } else {
    alert(data.message || "Gagal mengunggah PDF");
  }
}

async function loadArsipUser() {
  const token = localStorage.getItem("token");
  let url = `${API_BASE}/api/pdf/user`;
  const bulan = document.getElementById("filterBulan")?.value;
  if (bulan) {
    // Format backend: "mm/yyyy"
    const [year, month] = bulan.split("-");
    url += `?bulan=${month}/${year}`;
  }
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const data = await res.json();
  const tbody = document.getElementById("arsipList");
  tbody.innerHTML = "";
  data.forEach((pdf, idx) => {
    const tgl = new Date(pdf.tanggalUpload);
    const tglStr = tgl.toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" });
    tbody.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td>${tglStr}</td>
        <td>${pdf.jenisGaji || '-'}</td>
        <td>${pdf.noGaji || '-'}</td>
        <td>
          <a href="${API_BASE}/api/pdf/files/${pdf.file}" target="_blank" class="btn btn-sm btn-secondary">Lihat PDF</a>
        </td>
      </tr>
    `;
  });
}

async function loadPDFs() {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/api/pdf`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();
  const list = document.getElementById("pdfList");
  const search = document.getElementById("searchInput")?.value?.toLowerCase() || "";
  list.innerHTML = "";

  data
  .filter(item => {
    const nama = item.user?.nama?.toLowerCase() || "";
    const nip = item.user?.nip?.toLowerCase() || "";
    return nama.includes(search) || nip.includes(search);
  })
  .forEach((item, idx) => {
    const tanggalUpload = item.tanggalUpload
      ? new Date(item.tanggalUpload).toLocaleDateString("id-ID")
      : "-";
    const row = `
      <tr>
        <td>${idx + 1}</td>
        <td>${item.user?.nama || "-"}</td>
        <td>${item.user?.nip || "-"}</td>
        <td><a href="${API_BASE}/api/pdf/files/${item.file}" target="_blank">${item.file}</a></td>
        <td>${tanggalUpload}</td>
        <td><button class="btn btn-secondary btn-sm" onclick="deletePDF('${item._id}')">Hapus</button></td>
      </tr>
    `;
    list.innerHTML += row;
  });
}

async function deletePDF(id) {
  if (!confirm("Yakin ingin menghapus arsip ini?")) return;
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/api/pdf/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  if (res.ok) {
    alert("Berhasil dihapus");
    loadPDFs(); // refresh daftar
  } else {
    const data = await res.json();
    alert("Gagal menghapus: " + (data.error || "Unknown error"));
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
  const res = await fetch(`${API_BASE}/api/users/all`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  const users = await res.json();
  const select = document.getElementById("userSelect");
  select.innerHTML = ""; // Bersihkan sebelum isi ulang
  users.forEach(user => {
    const opt = document.createElement("option");
    opt.value = user._id;
    opt.textContent = `${user.nama} (${user.nip})`;
    select.appendChild(opt);
  });
}

// ======== PDF Validasi Multi-Role ========
async function loadPDFValidasi(role) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE}/api/pdf`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const data = await res.json();
  const tbody = document.querySelector('#tabelPengajuan tbody');
  tbody.innerHTML = '';
  let filtered = [];
  if (role === 'bendahara') {
    filtered = data.filter(pdf => pdf.statusValidasi && pdf.statusValidasi.ppabp === 'Disetujui' && pdf.statusValidasi.bendahara === 'Menunggu');
  } else if (role === 'ppk') {
    filtered = data.filter(pdf => pdf.statusValidasi && pdf.statusValidasi.bendahara === 'Disetujui' && pdf.statusValidasi.ppk === 'Menunggu');
  } else if (role === 'ppspm') {
    filtered = data.filter(pdf => pdf.statusValidasi && pdf.statusValidasi.ppk === 'Disetujui' && pdf.statusValidasi.ppspm === 'Menunggu');
  }
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11" class="text-center">Tidak ada data validasi</td></tr>';
    return;
  }
  function statusIcon(status) {
    if (status === 'Disetujui') return '<span style="color:green;font-size:1.2em;">&#10003;</span>';
    if (status === 'Ditolak') return '<span style="color:red;font-size:1.2em;">&#10007;</span>';
    return '<span style="color:#888;font-size:1.2em;">-</span>';
  }
  filtered.forEach((pdf, idx) => {
    const tgl = pdf.tanggalUpload ? new Date(pdf.tanggalUpload).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '-';
    tbody.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td>${pdf.user?.nama || '-'}</td>
        <td>${pdf.noGaji || '-'}</td>
        <td>${pdf.jenisGaji || '-'}</td>
        <td>${tgl}</td>
        <td><a href="${API_BASE}/api/pdf/files/${pdf.file}" target="_blank" class="btn btn-sm btn-secondary">Lihat PDF</a></td>
        <td class="text-center">${statusIcon(pdf.statusValidasi?.ppabp)}</td>
        <td class="text-center">${statusIcon(pdf.statusValidasi?.bendahara)}</td>
        <td class="text-center">${statusIcon(pdf.statusValidasi?.ppk)}</td>
        <td class="text-center">${statusIcon(pdf.statusValidasi?.ppspm)}</td>
        <td>
          <button class="btn btn-sm btn-success" onclick="approvePDF('${pdf._id}', '${role}', 'Disetujui')">Approve</button>
          <button class="btn btn-sm btn-danger" onclick="approvePDF('${pdf._id}', '${role}', 'Ditolak')">Reject</button>
        </td>
      </tr>
    `;
  });
}

async function approvePDF(id, role, status) {
  const token = localStorage.getItem('token');
  let endpoint = '';
  if (role === 'bendahara') endpoint = `/api/pdf/${id}/approve-bendahara`;
  else if (role === 'ppk') endpoint = `/api/pdf/${id}/approve-ppk`;
  else if (role === 'ppspm') endpoint = `/api/pdf/${id}/approve-ppspm`;
  else return;
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ status })
  });
  if (res.ok) {
    alert('Berhasil memvalidasi');
    loadPDFValidasi(role);
  } else {
    const data = await res.json();
    alert(data.message || 'Gagal memvalidasi');
  }
}