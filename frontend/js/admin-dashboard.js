const API_BASE = "https://website-keuangan.onrender.com";
const token = localStorage.getItem('token');
const API_STAT = `${API_BASE}/api/anggaran/statistik/dashboard`;
const API_REVIEW = `${API_BASE}/api/anggaran?page=1&limit=20&status=Menunggu%20Review%20Admin`;
const API_TERUSKAN = `${API_BASE}/api/anggaran`;

// Fetch statistik
async function loadStatistik() {
  try {
    const res = await fetch(API_STAT, { headers: { 'Authorization': 'Bearer ' + token } });
    const stat = await res.json();
    if (!res.ok) throw new Error(stat.message || 'Gagal fetch statistik');
    document.getElementById('totalPengajuan').textContent = stat.total;
    document.getElementById('totalNominal').textContent = 'Rp ' + (stat.totalNominal || 0).toLocaleString('id-ID');
    document.getElementById('menunggu').textContent = stat.menunggu || 0;
    document.getElementById('diteruskan').textContent = stat.diteruskan || 0;
    document.getElementById('disetujui').textContent = stat.disetujui || 0;
    document.getElementById('ditolak').textContent = stat.ditolak || 0;
  } catch (err) {
    showNotif(err.message, 'danger');
  }
}

// Fetch pengajuan menunggu review
async function loadReview() {
  try {
    const res = await fetch(API_REVIEW, { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal fetch pengajuan');
    renderTabelReview(data.data || []);
  } catch (err) {
    renderTabelReview([]);
    showNotif(err.message, 'danger');
  }
}

function renderTabelReview(list) {
  const tbody = document.querySelector('#tabelReview tbody');
  tbody.innerHTML = '';
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada pengajuan menunggu review</td></tr>';
    return;
  }
  list.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${new Date(item.tanggalPengajuan).toLocaleDateString('id-ID')}</td>
      <td>${item.kategori}</td>
      <td>${item.judul}</td>
      <td>${item.jumlah.toLocaleString('id-ID')}</td>
      <td><span class="badge bg-secondary">${item.status}</span></td>
      <td>
        <button class="btn-aksi me-1" onclick="teruskanPengajuan('${item._id}')">Teruskan</button>
        <button class="btn-aksi btn-danger" onclick="tolakPengajuan('${item._id}')">Tolak</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.teruskanPengajuan = async function(id) {
  if (!confirm('Teruskan pengajuan ini ke bendahara?')) return;
  try {
    const res = await fetch(`${API_TERUSKAN}/${id}/teruskan`, {
      method: 'PATCH',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (res.ok) {
      showNotif('Pengajuan berhasil diteruskan ke bendahara', 'success');
      loadReview();
      loadStatistik();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal meneruskan', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

window.tolakPengajuan = async function(id) {
  let catatan = prompt('Masukkan alasan penolakan (wajib diisi):');
  if (catatan === null) return; // Cancel
  catatan = catatan.trim();
  if (!catatan) {
    alert('Alasan penolakan wajib diisi!');
    return;
  }
  try {
    const res = await fetch(`${API_TERUSKAN}/${id}/tolak`, {
      method: 'PATCH',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ catatan })
    });
    if (res.ok) {
      showNotif('Pengajuan ditolak.', 'success');
      loadReview();
      loadStatistik();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal menolak', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

function showNotif(msg, type) {
  const notif = document.getElementById('notif');
  notif.className = `alert alert-${type}`;
  notif.textContent = msg;
  notif.classList.remove('d-none');
  setTimeout(() => notif.classList.add('d-none'), 4000);
}

// Inisialisasi
loadStatistik();
loadReview(); 