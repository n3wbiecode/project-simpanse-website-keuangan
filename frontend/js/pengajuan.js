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