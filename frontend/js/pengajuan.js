// Dummy: Ambil role user dari localStorage (ganti dengan integrasi login JWT jika sudah ada)
const userRole = localStorage.getItem('role') || 'user'; // 'user', 'admin', 'bendahara'

// Validasi akses - Bendahara tidak boleh membuat pengajuan
if (userRole === 'bendahara') {
  alert('Bendahara tidak dapat membuat pengajuan. Tugas bendahara hanya memvalidasi pengajuan.');
  window.location.href = 'bendahara-dashboard.html';
}

// API Base URL - konsisten dengan main.js
const API_BASE = "https://website-keuangan.onrender.com";

// Kategori sesuai role
const kategoriUser = [
  { value: 'Kegiatan', label: 'Kegiatan/Acara' },
  { value: 'Pembelian', label: 'Pembelian Barang/Jasa' },
  { value: 'Perjalanan Dinas', label: 'Perjalanan Dinas' },
  { value: 'Operasional', label: 'Operasional Kantor' }
];
const kategoriAdmin = [
  { value: 'Gaji', label: 'Gaji Karyawan' },
  ...kategoriUser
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

// Field dinamis sesuai kategori
const fieldDinamis = document.getElementById('fieldDinamis');
kategoriSelect.addEventListener('change', function() {
  fieldDinamis.innerHTML = '';
  if (this.value === 'Gaji') {
    fieldDinamis.innerHTML = `
      <div class="mb-3">
        <label for="periode" class="form-label">Periode Gaji</label>
        <input type="month" class="form-control" id="periode" name="periode" required>
      </div>
      <div class="mb-3">
        <label for="namaKaryawan" class="form-label">Nama Karyawan</label>
        <input type="text" class="form-control" id="namaKaryawan" name="namaKaryawan" required>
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
  if (kategori === 'Gaji') {
    detailKategori = {
      periode: form.periode.value,
      namaKaryawan: form.namaKaryawan.value,
      jabatan: form.jabatan.value
    };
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