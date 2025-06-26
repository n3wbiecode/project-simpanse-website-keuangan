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
    tbody.innerHTML = '<tr><td colspan="7" class="text-center">Tidak ada pengajuan menunggu validasi</td></tr>';
    return;
  }
  list.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${new Date(item.tanggalPengajuan).toLocaleDateString('id-ID')}</td>
      <td>${item.kategori}</td>
      <td>${item.judul}</td>
      <td>Rp ${item.jumlah.toLocaleString('id-ID')}</td>
      <td>${item.pengaju ? item.pengaju.nama : 'Unknown'}</td>
      <td><span class="badge bg-warning">${item.status}</span></td>
      <td>
        <button class="btn-aksi me-1" onclick="setujuiPengajuan('${item._id}')">Setujui</button>
        <button class="btn-aksi btn-danger" onclick="tolakPengajuan('${item._id}')">Tolak</button>
        <button class="btn-aksi btn-info" onclick="lihatDetail('${item._id}')">Detail</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.setujuiPengajuan = async function(id) {
  if (!confirm('Setujui pengajuan ini?')) return;
  try {
    const res = await fetch(`${API_ANGGARAN}/${id}/validasi`, {
      method: 'PATCH',
      headers: { 
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        status: 'Disetujui',
        catatan: 'Disetujui oleh bendahara'
      })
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
    console.error('Error setujui pengajuan:', err);
    showNotif('Koneksi gagal', 'danger');
  }
};

window.tolakPengajuan = async function(id) {
  const catatan = prompt('Masukkan alasan penolakan:');
  if (!catatan || catatan.trim() === '') {
    showNotif('Alasan penolakan wajib diisi', 'danger');
    return;
  }
  
  if (!confirm('Tolak pengajuan ini?')) return;
  try {
    const res = await fetch(`${API_ANGGARAN}/${id}/validasi`, {
      method: 'PATCH',
      headers: { 
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        status: 'Ditolak',
        catatan: catatan
      })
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
    console.error('Error tolak pengajuan:', err);
    showNotif('Koneksi gagal', 'danger');
  }
};

window.lihatDetail = async function(id) {
  try {
    const res = await fetch(`${API_ANGGARAN}/${id}`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (res.ok) {
      const data = await res.json();
      let detailText = `
Pengajuan ID: ${data._id}
Kategori: ${data.kategori}
Judul: ${data.judul}
Rincian: ${data.rincian || '-'}
Jumlah: Rp ${data.jumlah.toLocaleString('id-ID')}
Pengaju: ${data.pengaju ? data.pengaju.nama : 'Unknown'}
Tanggal: ${new Date(data.tanggalPengajuan).toLocaleDateString('id-ID')}
Status: ${data.status}
      `;
      
      if (data.detailKategori) {
        detailText += '\nDetail Kategori:\n';
        Object.entries(data.detailKategori).forEach(([key, value]) => {
          detailText += `${key}: ${value}\n`;
        });
      }
      
      if (data.dokumen && data.dokumen.length > 0) {
        detailText += '\nDokumen:\n';
        data.dokumen.forEach(doc => {
          detailText += `- ${doc}\n`;
        });
      }
      
      alert(detailText);
    } else {
      const errorData = await res.json();
      showNotif(errorData.message || 'Gagal mengambil detail', 'danger');
    }
  } catch (err) {
    console.error('Error lihat detail:', err);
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