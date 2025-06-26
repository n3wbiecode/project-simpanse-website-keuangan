const API_BASE = "https://website-keuangan.onrender.com";
const API_STAT = `${API_BASE}/api/anggaran/statistik/dashboard?role=bendahara`;
const API_VALIDASI = `${API_BASE}/api/anggaran?page=1&limit=20&status=Diteruskan%20ke%20Bendahara`;
const API_ANGGARAN = `${API_BASE}/api/anggaran`;

const token = localStorage.getItem('token');

// Fetch statistik
async function loadStatistik() {
  try {
    const res = await fetch(API_STAT, { headers: { 'Authorization': 'Bearer ' + token } });
    const stat = await res.json();
    if (!res.ok) throw new Error(stat.message || 'Gagal fetch statistik');
    document.getElementById('totalPengajuan').textContent = stat.total;
    document.getElementById('totalNominal').textContent = 'Rp ' + (stat.totalNominal || 0).toLocaleString('id-ID');
    document.getElementById('menunggu').textContent = stat.menunggu || 0;
    document.getElementById('disetujui').textContent = stat.disetujui || 0;
    document.getElementById('ditolak').textContent = stat.ditolak || 0;
  } catch (err) {
    showNotif(err.message, 'danger');
  }
}

// Fetch pengajuan menunggu validasi bendahara
async function loadValidasi() {
  try {
    const res = await fetch(API_VALIDASI, { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal fetch pengajuan');
    renderTabelValidasi(data.data || []);
  } catch (err) {
    renderTabelValidasi([]);
    showNotif(err.message, 'danger');
  }
}

function renderTabelValidasi(list) {
  const tbody = document.querySelector('#tabelValidasi tbody');
  tbody.innerHTML = '';
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada pengajuan menunggu validasi</td></tr>';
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
        <button class="btn-aksi me-1" onclick="setujuiPengajuan('${item._id}')">Setujui</button>
        <button class="btn-aksi btn-danger" onclick="tolakPengajuan('${item._id}')">Tolak</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.setujuiPengajuan = async function(id) {
  if (!confirm('Setujui pengajuan ini?')) return;
  try {
    const res = await fetch(`${API_ANGGARAN}/${id}/setujui`, {
      method: 'PATCH',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (res.ok) {
      showNotif('Pengajuan disetujui', 'success');
      loadValidasi();
      loadStatistik();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal menyetujui', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

window.tolakPengajuan = async function(id) {
  if (!confirm('Tolak pengajuan ini?')) return;
  try {
    const res = await fetch(`${API_ANGGARAN}/${id}/tolak`, {
      method: 'PATCH',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (res.ok) {
      showNotif('Pengajuan ditolak', 'success');
      loadValidasi();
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
loadValidasi(); 