const API_BASE = "https://website-keuangan.onrender.com";

// Get user info from localStorage
const userRole = localStorage.getItem('role') || 'user';
const userId = localStorage.getItem('userId');
const username = localStorage.getItem('username');
const nama = localStorage.getItem('nama');
const token = localStorage.getItem('token');

// Check if user is logged in
if (!userId || !token) {
  console.log('User not logged in, redirecting to login page');
  window.location.href = 'index.html';
}

// Update sidebar user info and load data when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded, initializing pengajuan page');
  updateSidebarInfo();
  loadPengajuan();
});

// Update sidebar user info
function updateSidebarInfo() {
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
}

// Load pengajuan data
async function loadPengajuan() {
  try {
    console.log('Loading pengajuan data...');
    const response = await fetch(`${API_BASE}/api/anggaran`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const responseData = await response.json();
      console.log('Pengajuan data loaded:', responseData);
      
      // Handle both paginated and non-paginated responses
      const pengajuanList = responseData.data || responseData;
      displayPengajuan(pengajuanList);
    } else if (response.status === 401) {
      console.log('Unauthorized, redirecting to login');
      localStorage.clear();
      window.location.href = 'index.html';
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
  if (!tbody) {
    console.error('Table body not found');
    return;
  }

  tbody.innerHTML = '';

  if (!pengajuanList || pengajuanList.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada data pengajuan</td></tr>';
    return;
  }

  pengajuanList.forEach(pengajuan => {
    const row = document.createElement('tr');
    
    const statusClass = getStatusClass(pengajuan.status);
    const statusText = getStatusText(pengajuan.status);
    
    row.innerHTML = `
      <td>${formatDate(pengajuan.createdAt || pengajuan.tanggalPengajuan)}</td>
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
  if (userRole === 'user' && (pengajuan.status === 'Menunggu Review Admin' || pengajuan.status === 'menunggu')) return true;
  return false;
}

// Check if user can delete pengajuan
function canDelete(pengajuan) {
  if (userRole === 'admin') return true;
  if (userRole === 'user' && (pengajuan.status === 'Menunggu Review Admin' || pengajuan.status === 'menunggu')) return true;
  return false;
}

// Get status class for styling
function getStatusClass(status) {
  const statusClasses = {
    'Menunggu Review Admin': 'status-menunggu',
    'menunggu': 'status-menunggu',
    'Diteruskan ke Bendahara': 'status-diteruskan',
    'diteruskan': 'status-diteruskan',
    'Disetujui': 'status-disetujui',
    'disetujui': 'status-disetujui',
    'Ditolak': 'status-ditolak',
    'ditolak': 'status-ditolak'
  };
  return statusClasses[status] || 'status-menunggu';
}

// Get status text
function getStatusText(status) {
  const statusTexts = {
    'Menunggu Review Admin': 'Menunggu',
    'menunggu': 'Menunggu',
    'Diteruskan ke Bendahara': 'Diteruskan',
    'diteruskan': 'Diteruskan',
    'Disetujui': 'Disetujui',
    'disetujui': 'Disetujui',
    'Ditolak': 'Ditolak',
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

// Format angka ribuan
function formatRibuan(angka) {
  return angka.replace(/\D/g, '')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Event listener untuk input jumlah
const jumlahInput = document.getElementById('jumlah');
if (jumlahInput) {
  jumlahInput.addEventListener('input', function(e) {
    // Simpan posisi kursor sebelum format
    let value = this.value.replace(/\D/g, '');
    let oldLength = this.value.length;
    let oldCursor = this.selectionStart;

    // Format angka
    let formatted = formatRibuan(value);
    this.value = formatted;

    // Hitung posisi kursor baru
    let newLength = formatted.length;
    let diff = newLength - oldLength;
    this.setSelectionRange(oldCursor + diff, oldCursor + diff);
  });
}

// Add new pengajuan
async function tambahPengajuan() {
  const form = document.getElementById('tambahPengajuanForm');
  const formData = new FormData();

  // Get form values
  const kategori = document.getElementById('kategori').value;
  const jumlah = document.getElementById('jumlah').value.replace(/\./g, '');
  const judul = document.getElementById('judul').value;
  const rincian = document.getElementById('rincian').value;
  const detailKategori = document.getElementById('detailKategori').value;
  const file = document.getElementById('file').files[0];
  const tanggalPengajuan = document.getElementById('tanggalPengajuan').value;

  // Validation
  if (!kategori || !jumlah || !judul) {
    showMessage('Mohon isi semua field yang wajib', 'error');
      return;
    }
    
  // Append form data
  formData.append('kategori', kategori);
  formData.append('jumlah', Number(jumlah));
  formData.append('judul', judul);
  formData.append('rincian', rincian);
  formData.append('detailKategori', detailKategori);
  if (file) {
    formData.append('dokumen', file);
  }
  formData.append('tanggalPengajuan', tanggalPengajuan);

  try {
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