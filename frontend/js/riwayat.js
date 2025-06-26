// Dummy: Ambil role user dan id dari localStorage (ganti dengan integrasi login JWT jika sudah ada)
const userRole = localStorage.getItem('role') || 'user'; // 'user', 'admin', 'bendahara'
const userId = localStorage.getItem('userId') || '';
const token = localStorage.getItem('token');

const API_BASE = "https://website-keuangan.onrender.com";
const API_URL = `${API_BASE}/api/anggaran`;

const kategoriList = [
  { value: 'Gaji', label: 'Gaji Karyawan' },
  { value: 'Kegiatan', label: 'Kegiatan/Acara' },
  { value: 'Pembelian', label: 'Pembelian Barang/Jasa' },
  { value: 'Perjalanan Dinas', label: 'Perjalanan Dinas' },
  { value: 'Operasional', label: 'Operasional Kantor' }
];

// Isi filter kategori
const filterKategori = document.getElementById('filterKategori');
kategoriList.forEach(opt => {
  const option = document.createElement('option');
  option.value = opt.value;
  option.textContent = opt.label;
  filterKategori.appendChild(option);
});

// State
let page = 1;
let totalPages = 1;
let pengajuanData = [];

// Fetch dan render data
async function fetchPengajuan() {
  const status = document.getElementById('filterStatus').value;
  const kategori = filterKategori.value;
  const search = document.getElementById('searchBox').value.trim().toLowerCase();
  let url = `${API_URL}?page=${page}&limit=10`;
  if (kategori) url += `&kategori=${kategori}`;
  if (status) url += `&status=${encodeURIComponent(status)}`;
  // User hanya lihat miliknya
  if (userRole === 'user') url += `&pengaju=${userId}`;
  try {
    const res = await fetch(url, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await res.json();
    if (res.ok) {
      pengajuanData = data.data.filter(item => {
        if (!search) return true;
        return (
          (item.judul && item.judul.toLowerCase().includes(search)) ||
          (item.rincian && item.rincian.toLowerCase().includes(search))
        );
      });
      totalPages = data.totalPages;
      renderTabel();
      renderPagination();
    } else {
      showNotif(data.message || 'Gagal mengambil data', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi ke server gagal', 'danger');
  }
}

function renderTabel() {
  const tbody = document.querySelector('#tabelPengajuan tbody');
  tbody.innerHTML = '';
  if (pengajuanData.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada data</td></tr>';
    return;
  }
  pengajuanData.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${new Date(item.tanggalPengajuan).toLocaleDateString('id-ID')}</td>
      <td>${item.kategori}</td>
      <td>${item.judul}</td>
      <td>${item.jumlah.toLocaleString('id-ID')}</td>
      <td><span class="badge bg-${statusColor(item.status)}">${item.status}</span></td>
      <td>
        <button class="btn btn-sm btn-info me-1" onclick="showDetail('${item._id}')">Detail</button>
        ${userRole === 'admin' && item.status === 'Menunggu Review Admin' ? `<button class="btn btn-sm btn-warning" onclick="teruskanPengajuan('${item._id}')">Teruskan</button>` : ''}
        ${userRole === 'bendahara' && item.status === 'Diteruskan ke Bendahara' ? `<button class="btn btn-sm btn-success" onclick="validasiPengajuan('${item._id}', 'Disetujui')">Setujui</button> <button class="btn btn-sm btn-danger" onclick="validasiPengajuan('${item._id}', 'Ditolak')">Tolak</button>` : ''}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderPagination() {
  const pag = document.getElementById('pagination');
  pag.innerHTML = '';
  for (let i = 1; i <= totalPages; i++) {
    const li = document.createElement('li');
    li.className = 'page-item' + (i === page ? ' active' : '');
    li.innerHTML = `<a class="page-link" href="#">${i}</a>`;
    li.onclick = e => { e.preventDefault(); page = i; fetchPengajuan(); };
    pag.appendChild(li);
  }
}

function statusColor(status) {
  if (status === 'Disetujui') return 'success';
  if (status === 'Ditolak') return 'danger';
  if (status === 'Diteruskan ke Bendahara') return 'primary';
  return 'secondary';
}

// Filter & search event
filterKategori.onchange = () => { page = 1; fetchPengajuan(); };
document.getElementById('filterStatus').onchange = () => { page = 1; fetchPengajuan(); };
document.getElementById('searchBox').oninput = () => { page = 1; fetchPengajuan(); };

// Modal detail
window.showDetail = async function(id) {
  const modal = new bootstrap.Modal(document.getElementById('modalDetail'));
  const body = document.getElementById('detailBody');
  body.innerHTML = 'Memuat...';
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await res.json();
    if (res.ok) {
      let dokumenHtml = '';
      if (data.dokumen && data.dokumen.length > 0) {
        dokumenHtml = '<ul>' + data.dokumen.map(f => `<li><a href="../backend/${f}" target="_blank">${f.split('/').pop()}</a></li>`).join('') + '</ul>';
      }
      let komentarHtml = '';
      if (data.komentar && data.komentar.length > 0) {
        komentarHtml = '<ul>' + data.komentar.map(k => `<li><b>${k.user?.nama || 'User'}:</b> ${k.isi} <small class="text-muted">${new Date(k.tanggal).toLocaleString('id-ID')}</small></li>`).join('') + '</ul>';
      }
      body.innerHTML = `
        <div class="mb-2"><b>Kategori:</b> ${data.kategori}</div>
        <div class="mb-2"><b>Judul:</b> ${data.judul}</div>
        <div class="mb-2"><b>Rincian:</b> ${data.rincian || '-'}</div>
        <div class="mb-2"><b>Jumlah:</b> Rp ${data.jumlah.toLocaleString('id-ID')}</div>
        <div class="mb-2"><b>Status:</b> <span class="badge bg-${statusColor(data.status)}">${data.status}</span></div>
        <div class="mb-2"><b>Dokumen:</b> ${dokumenHtml || '-'}</div>
        <div class="mb-2"><b>Komentar:</b> ${komentarHtml || '-'}</div>
        <div class="mb-2"><b>Audit Trail:</b><ul>${(data.auditTrail||[]).map(a => `<li>${a.aksi} oleh ${a.user || '-'} <small class="text-muted">${new Date(a.tanggal).toLocaleString('id-ID')}</small></li>`).join('')}</ul></div>
        <div class="mb-2">
          <form id="formKomentar">
            <div class="input-group">
              <input type="text" class="form-control" id="isiKomentar" placeholder="Tulis komentar...">
              <button class="btn btn-outline-primary" type="submit">Kirim</button>
            </div>
          </form>
        </div>
      `;
      document.getElementById('formKomentar').onsubmit = async function(e) {
        e.preventDefault();
        const isi = document.getElementById('isiKomentar').value.trim();
        if (!isi) return;
        await fetch(`${API_URL}/${id}/komentar`, {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
          body: JSON.stringify({ isi })
        });
        showDetail(id);
      };
      modal.show();
    } else {
      body.innerHTML = data.message || 'Gagal memuat detail';
      modal.show();
    }
  } catch (err) {
    body.innerHTML = 'Koneksi gagal';
    modal.show();
  }
};

// Aksi teruskan (admin)
window.teruskanPengajuan = async function(id) {
  if (!confirm('Teruskan pengajuan ini ke bendahara?')) return;
  try {
    const res = await fetch(`${API_URL}/${id}/teruskan`, {
      method: 'PATCH',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (res.ok) {
      showNotif('Pengajuan berhasil diteruskan ke bendahara', 'success');
      fetchPengajuan();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal meneruskan', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

// Aksi validasi (bendahara)
window.validasiPengajuan = async function(id, status) {
  const catatan = prompt(`Catatan untuk ${status === 'Disetujui' ? 'persetujuan' : 'penolakan'}:`);
  if (catatan === null) return;
  try {
    const res = await fetch(`${API_URL}/${id}/validasi`, {
      method: 'PATCH',
      headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, catatan })
    });
    if (res.ok) {
      showNotif('Pengajuan berhasil divalidasi', 'success');
      fetchPengajuan();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal validasi', 'danger');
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
fetchPengajuan(); 