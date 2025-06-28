// Dummy: Ambil role user dari localStorage (ganti dengan integrasi login JWT jika sudah ada)
const userRole = localStorage.getItem('role') || 'user'; // 'user', 'admin', 'bendahara'

// Validasi akses - Bendahara tidak boleh membuat pengajuan
if (userRole === 'bendahara') {
  alert('Bendahara tidak dapat membuat pengajuan. Tugas bendahara hanya memvalidasi pengajuan.');
  window.location.href = 'bendahara-dashboard.html';
}

// API Base URL - konsisten dengan main.js
const API_BASE = "https://website-keuangan.onrender.com";

// Kategori sesuai role - Admin hanya bisa membuat pengajuan gaji
const kategoriUser = [
  { value: 'Kegiatan', label: 'Kegiatan/Acara' },
  { value: 'Pembelian', label: 'Pembelian Barang/Jasa' },
  { value: 'Perjalanan Dinas', label: 'Perjalanan Dinas' },
  { value: 'Operasional', label: 'Operasional Kantor' }
];
const kategoriAdmin = [
  { value: 'Gaji', label: 'Gaji Karyawan' }
];

// Isi dropdown kategori
const kategoriSelect = document.getElementById('kategori');
const kategoriList = userRole === 'admin' ? kategoriAdmin : kategoriUser;
kategoriList.forEach(opt => {
  const option = document.createElement('option');
  option.value = opt.value;
  option.textContent = opt.label;
  kategoriSelect.appendChild(option);
});

// Load daftar user untuk admin
let userList = [];
if (userRole === 'admin') {
  console.log('User role is admin, loading user list...');
  loadUserList();
} else {
  console.log('User role is:', userRole);
}

async function loadUserList() {
  try {
    console.log('Loading user list for admin...');
    const token = localStorage.getItem('token');
    console.log('Token available:', !!token);
    
    const url = `${API_BASE}/api/users/users`;
    console.log('Fetching from URL:', url);
    
    const res = await fetch(url, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    console.log('Response status:', res.status);
    console.log('Response headers:', res.headers);
    
    if (res.ok) {
      const data = await res.json();
      console.log('Received user data:', data);
      userList = data.filter(user => user.role === 'user'); // Hanya user biasa, bukan admin/bendahara
      console.log('Filtered user list:', userList);
      console.log('User list length:', userList.length);
    } else {
      const errorData = await res.json();
      console.error('Error response:', errorData);
      console.error('Response status:', res.status);
    }
  } catch (err) {
    console.error('Error loading user list:', err);
    console.error('Error details:', err.message);
  }
}

// Field dinamis sesuai kategori
const fieldDinamis = document.getElementById('fieldDinamis');
kategoriSelect.addEventListener('change', function() {
  fieldDinamis.innerHTML = '';
  if (this.value === 'Gaji' && userRole === 'admin') {
    // Buat dropdown untuk memilih user
    let userOptions = '<option value="">Pilih Karyawan</option>';
    userList.forEach(user => {
      userOptions += `<option value="${user._id}">${user.nama} (${user.nip})</option>`;
    });
    
    fieldDinamis.innerHTML = `
      <div class="mb-3">
        <label for="periode" class="form-label">Periode Gaji</label>
        <input type="month" class="form-control" id="periode" name="periode" required>
      </div>
      <div class="mb-3">
        <label for="selectedUser" class="form-label">Pilih Karyawan</label>
        <select class="form-select" id="selectedUser" name="selectedUser" required>
          ${userOptions}
        </select>
      </div>
      <div class="mb-3">
        <label for="jabatan" class="form-label">Jabatan</label>
        <input type="text" class="form-control" id="jabatan" name="jabatan" required>
      </div>
    `;
  } else if (this.value === 'Kegiatan') {
    fieldDinamis.innerHTML = `
      <div class="mb-3">
        <label for="tanggalKegiatan" class="form-label">Tanggal Kegiatan</label>
        <input type="date" class="form-control" id="tanggalKegiatan" name="tanggalKegiatan" required>
      </div>
      <div class="mb-3">
        <label for="lokasi" class="form-label">Lokasi</label>
        <input type="text" class="form-control" id="lokasi" name="lokasi" required>
      </div>
    `;
  } else if (this.value === 'Pembelian') {
    fieldDinamis.innerHTML = `
      <div class="mb-3">
        <label for="namaBarang" class="form-label">Nama Barang/Jasa</label>
        <input type="text" class="form-control" id="namaBarang" name="namaBarang" required>
      </div>
      <div class="mb-3">
        <label for="vendor" class="form-label">Vendor/Supplier</label>
        <input type="text" class="form-control" id="vendor" name="vendor">
      </div>
    `;
  } else if (this.value === 'Perjalanan Dinas') {
    fieldDinamis.innerHTML = `
      <div class="mb-3">
        <label for="tujuan" class="form-label">Tujuan</label>
        <input type="text" class="form-control" id="tujuan" name="tujuan" required>
      </div>
      <div class="mb-3">
        <label for="tanggalBerangkat" class="form-label">Tanggal Berangkat</label>
        <input type="date" class="form-control" id="tanggalBerangkat" name="tanggalBerangkat" required>
      </div>
      <div class="mb-3">
        <label for="tanggalPulang" class="form-label">Tanggal Pulang</label>
        <input type="date" class="form-control" id="tanggalPulang" name="tanggalPulang" required>
      </div>
    `;
  }
});

// Trigger field dinamis saat load
kategoriSelect.dispatchEvent(new Event('change'));

// Handle submit form
const form = document.getElementById('formPengajuan');
const notif = document.getElementById('notif');
form.addEventListener('submit', async function(e) {
  e.preventDefault();
  notif.classList.add('d-none');
  const formData = new FormData(form);
  
  // Kumpulkan field dinamis ke detailKategori
  const kategori = kategoriSelect.value;
  let detailKategori = {};
  
  if (kategori === 'Gaji' && userRole === 'admin') {
    const selectedUserId = form.selectedUser.value;
    if (!selectedUserId) {
      showNotif('Pilih karyawan terlebih dahulu', 'danger');
      return;
    }
    
    // Ambil data user yang dipilih
    const selectedUser = userList.find(user => user._id === selectedUserId);
    if (!selectedUser) {
      showNotif('Data karyawan tidak ditemukan', 'danger');
      return;
    }
    
    detailKategori = {
      periode: form.periode.value,
      selectedUserId: selectedUserId,
      namaKaryawan: selectedUser.nama,
      nipKaryawan: selectedUser.nip,
      jabatan: form.jabatan.value
    };
    
    // Set pengaju sebagai admin, tapi untuk user yang dipilih
    formData.append('selectedUserId', selectedUserId);
  } else if (kategori === 'Kegiatan') {
    detailKategori = {
      tanggalKegiatan: form.tanggalKegiatan.value,
      lokasi: form.lokasi.value
    };
  } else if (kategori === 'Pembelian') {
    detailKategori = {
      namaBarang: form.namaBarang.value,
      vendor: form.vendor.value
    };
  } else if (kategori === 'Perjalanan Dinas') {
    detailKategori = {
      tujuan: form.tujuan.value,
      tanggalBerangkat: form.tanggalBerangkat.value,
      tanggalPulang: form.tanggalPulang.value
    };
  }
  
  formData.append('detailKategori', JSON.stringify(detailKategori));

  // Kirim ke backend
  try {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}/api/anggaran`, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token
      },
      body: formData
    });
    const data = await res.json();
    if (res.ok) {
      notif.className = 'alert alert-success';
      notif.textContent = 'Pengajuan berhasil dikirim!';
      notif.classList.remove('d-none');
      form.reset();
      kategoriSelect.dispatchEvent(new Event('change'));
    } else {
      notif.className = 'alert alert-danger';
      notif.textContent = data.message || 'Pengajuan gagal.';
      notif.classList.remove('d-none');
    }
  } catch (err) {
    notif.className = 'alert alert-danger';
    notif.textContent = 'Terjadi kesalahan koneksi.';
    notif.classList.remove('d-none');
  }
});

function showNotif(msg, type) {
  const notif = document.getElementById('notif');
  notif.className = `alert alert-${type}`;
  notif.textContent = msg;
  notif.classList.remove('d-none');
  setTimeout(() => notif.classList.add('d-none'), 4000);
}

// Get user info from localStorage
const userId = localStorage.getItem('userId');
const username = localStorage.getItem('username');
const nama = localStorage.getItem('nama');

// Check if user is logged in
if (!userId) {
  window.location.href = 'index.html';
}

// Update sidebar user info
document.addEventListener('DOMContentLoaded', function() {
  const userNameElement = document.querySelector('.sidebar-user-name');
  const userRoleElement = document.querySelector('.sidebar-user-role');
  
  if (userNameElement) {
    userNameElement.textContent = nama || username || 'User';
  }
  
  if (userRoleElement) {
    const roleLabels = {
      'admin': 'Administrator',
      'bendahara': 'Bendahara',
      'user': 'Pengguna'
    };
    userRoleElement.textContent = roleLabels[userRole] || 'Pengguna';
  }

  // Update dashboard link based on role
  const dashboardLink = document.getElementById('dashboardLink');
  if (dashboardLink) {
    if (userRole === 'admin') {
      dashboardLink.href = 'admin-dashboard.html';
    } else if (userRole === 'bendahara') {
      dashboardLink.href = 'bendahara-dashboard.html';
    } else {
      dashboardLink.href = 'dashboard.html';
    }
  }

  // Load pengajuan data
  loadPengajuan();
});

// Load pengajuan data
async function loadPengajuan() {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/api/anggaran`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const data = await response.json();
      displayPengajuan(data);
    } else {
      showMessage('Gagal memuat data pengajuan', 'error');
    }
  } catch (error) {
    console.error('Error loading pengajuan:', error);
    showMessage('Koneksi gagal', 'error');
  }
}

// Display pengajuan in table
function displayPengajuan(pengajuanList) {
  const tbody = document.querySelector('#tabelPengajuan tbody');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (pengajuanList.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada data pengajuan</td></tr>';
    return;
  }

  pengajuanList.forEach(pengajuan => {
    const row = document.createElement('tr');
    
    const statusClass = getStatusClass(pengajuan.status);
    const statusText = getStatusText(pengajuan.status);
    
    row.innerHTML = `
      <td>${formatDate(pengajuan.createdAt)}</td>
      <td>${pengajuan.kategori}</td>
      <td>${pengajuan.judul}</td>
      <td>Rp ${formatNumber(pengajuan.jumlah)}</td>
      <td><span class="status-badge ${statusClass}">${statusText}</span></td>
      <td>
        ${canEdit(pengajuan) ? `<button class="btn-aksi btn-edit" onclick="editPengajuan('${pengajuan._id}')"><i class="fas fa-edit"></i> Edit</button>` : ''}
        ${canDelete(pengajuan) ? `<button class="btn-aksi btn-delete" onclick="deletePengajuan('${pengajuan._id}')"><i class="fas fa-trash"></i> Hapus</button>` : ''}
      </td>
    `;
    
    tbody.appendChild(row);
  });
}

// Check if user can edit pengajuan
function canEdit(pengajuan) {
  if (userRole === 'admin') return true;
  if (userRole === 'user' && pengajuan.status === 'menunggu') return true;
  return false;
}

// Check if user can delete pengajuan
function canDelete(pengajuan) {
  if (userRole === 'admin') return true;
  if (userRole === 'user' && pengajuan.status === 'menunggu') return true;
  return false;
}

// Get status class for styling
function getStatusClass(status) {
  const statusClasses = {
    'menunggu': 'status-menunggu',
    'diteruskan': 'status-diteruskan',
    'disetujui': 'status-disetujui',
    'ditolak': 'status-ditolak'
  };
  return statusClasses[status] || 'status-menunggu';
}

// Get status text
function getStatusText(status) {
  const statusTexts = {
    'menunggu': 'Menunggu',
    'diteruskan': 'Diteruskan',
    'disetujui': 'Disetujui',
    'ditolak': 'Ditolak'
  };
  return statusTexts[status] || 'Menunggu';
}

// Format date
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

// Format number
function formatNumber(num) {
  return new Intl.NumberFormat('id-ID').format(num);
}

// Show message
function showMessage(message, type) {
  const notif = document.getElementById('notif');
  if (!notif) return;

  notif.className = `alert alert-${type === 'error' ? 'danger' : 'success'}`;
  notif.textContent = message;
  notif.classList.remove('d-none');
  
  setTimeout(() => {
    notif.classList.add('d-none');
  }, 5000);
}

// Add new pengajuan
async function tambahPengajuan() {
  const form = document.getElementById('tambahPengajuanForm');
  const formData = new FormData();

  // Get form values
  const kategori = document.getElementById('kategori').value;
  const jumlah = document.getElementById('jumlah').value;
  const judul = document.getElementById('judul').value;
  const rincian = document.getElementById('rincian').value;
  const detailKategori = document.getElementById('detailKategori').value;
  const file = document.getElementById('file').files[0];

  // Validation
  if (!kategori || !jumlah || !judul) {
    showMessage('Mohon isi semua field yang wajib', 'error');
    return;
  }

  // Append form data
  formData.append('kategori', kategori);
  formData.append('jumlah', jumlah);
  formData.append('judul', judul);
  formData.append('rincian', rincian);
  formData.append('detailKategori', detailKategori);
  if (file) {
    formData.append('file', file);
  }

  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/api/anggaran`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const data = await response.json();

    if (response.ok) {
      showMessage('Pengajuan berhasil ditambahkan', 'success');
      form.reset();
      
      // Close modal
      const modal = bootstrap.Modal.getInstance(document.getElementById('tambahPengajuanModal'));
      if (modal) {
        modal.hide();
      }
      
      // Reload data
      loadPengajuan();
    } else {
      showMessage(data.message || 'Gagal menambahkan pengajuan', 'error');
    }
  } catch (error) {
    console.error('Error adding pengajuan:', error);
    showMessage('Koneksi gagal', 'error');
  }
}

// Edit pengajuan
async function editPengajuan(id) {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/api/anggaran/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const pengajuan = await response.json();
      
      // Fill edit form
      document.getElementById('editPengajuanId').value = pengajuan._id;
      document.getElementById('editPengajuanKategori').value = pengajuan.kategori;
      document.getElementById('editPengajuanJumlah').value = pengajuan.jumlah;
      document.getElementById('editPengajuanJudul').value = pengajuan.judul;
      document.getElementById('editPengajuanRincian').value = pengajuan.rincian || '';
      document.getElementById('editPengajuanDetailKategori').value = pengajuan.detailKategori || '';
      
      // Show modal
      const modal = new bootstrap.Modal(document.getElementById('editPengajuanModal'));
      modal.show();
    } else {
      showMessage('Gagal memuat data pengajuan', 'error');
    }
  } catch (error) {
    console.error('Error loading pengajuan for edit:', error);
    showMessage('Koneksi gagal', 'error');
  }
}

// Update pengajuan
async function updatePengajuan() {
  const id = document.getElementById('editPengajuanId').value;
  const kategori = document.getElementById('editPengajuanKategori').value;
  const jumlah = document.getElementById('editPengajuanJumlah').value;
  const judul = document.getElementById('editPengajuanJudul').value;
  const rincian = document.getElementById('editPengajuanRincian').value;
  const detailKategori = document.getElementById('editPengajuanDetailKategori').value;

  // Validation
  if (!kategori || !jumlah || !judul) {
    showMessage('Mohon isi semua field yang wajib', 'error');
    return;
  }

  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/api/anggaran/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        kategori,
        jumlah,
        judul,
        rincian,
        detailKategori
      })
    });

    const data = await response.json();

    if (response.ok) {
      showMessage('Pengajuan berhasil diupdate', 'success');
      
      // Close modal
      const modal = bootstrap.Modal.getInstance(document.getElementById('editPengajuanModal'));
      if (modal) {
        modal.hide();
      }
      
      // Reload data
      loadPengajuan();
    } else {
      showMessage(data.message || 'Gagal mengupdate pengajuan', 'error');
    }
  } catch (error) {
    console.error('Error updating pengajuan:', error);
    showMessage('Koneksi gagal', 'error');
  }
}

// Delete pengajuan
async function deletePengajuan(id) {
  if (!confirm('Apakah Anda yakin ingin menghapus pengajuan ini?')) {
    return;
  }

  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/api/anggaran/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      showMessage('Pengajuan berhasil dihapus', 'success');
      loadPengajuan();
    } else {
      showMessage(data.message || 'Gagal menghapus pengajuan', 'error');
    }
  } catch (error) {
    console.error('Error deleting pengajuan:', error);
    showMessage('Koneksi gagal', 'error');
  }
} 