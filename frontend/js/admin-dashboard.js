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
    tbody.innerHTML = '<tr><td colspan="7" class="text-center">Tidak ada pengajuan menunggu review</td></tr>';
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
        <button class="btn-aksi btn-edit" onclick="editPengajuan('${item._id}')">Edit</button>
        <button class="btn-aksi btn-delete" onclick="deletePengajuan('${item._id}')">Hapus</button>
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

// Load all users for admin management
async function loadUsers() {
  try {
    const res = await fetch(`${API_BASE}/api/users`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    if (res.ok) {
      const users = await res.json();
      renderTabelUsers(users);
    } else {
      renderTabelUsers([]);
      showNotif('Gagal memuat data user', 'danger');
    }
  } catch (err) {
    renderTabelUsers([]);
    showNotif('Koneksi gagal', 'danger');
  }
}

function renderTabelUsers(list) {
  const tbody = document.querySelector('#tabelUsers tbody');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center">Tidak ada data user</td></tr>';
    return;
  }
  
  list.forEach(user => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${user.nama || '-'}</td>
      <td>${user.nip || '-'}</td>
      <td><span class="badge bg-primary">${user.role}</span></td>
      <td>
        <button class="btn-aksi btn-edit" onclick="editUser('${user._id}')">Edit</button>
        ${user.role !== 'admin' ? `<button class="btn-aksi btn-delete" onclick="deleteUser('${user._id}')">Hapus</button>` : ''}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Edit user
window.editUser = async function(id) {
  try {
    const res = await fetch(`${API_BASE}/api/users/${id}`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    if (res.ok) {
      const user = await res.json();
      
      // Populate modal (assuming you have a user edit modal)
      if (document.getElementById('editUserId')) {
        document.getElementById('editUserId').value = user._id;
        document.getElementById('editUserNama').value = user.nama || '';
        document.getElementById('editUserTtl').value = user.ttl || '';
        document.getElementById('editUserNip').value = user.nip || '';
        document.getElementById('editUserUsername').value = user.username || '';
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('editUserModal'));
        modal.show();
      } else {
        // Fallback to prompt
        const nama = prompt('Nama:', user.nama || '');
        const ttl = prompt('Tempat, Tanggal Lahir:', user.ttl || '');
        const nip = prompt('NIP:', user.nip || '');
        const username = prompt('Username:', user.username || '');
        
        if (nama !== null) {
          await updateUser(id, { nama, ttl, nip, username });
        }
      }
    } else {
      showNotif('Gagal memuat data user', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

// Update user
window.updateUser = async function(id, formData) {
  try {
    const res = await fetch(`${API_BASE}/api/users/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });
    
    if (res.ok) {
      showNotif('User berhasil diupdate', 'success');
      loadUsers();
      
      // Hide modal if exists
      const modal = bootstrap.Modal.getInstance(document.getElementById('editUserModal'));
      if (modal) modal.hide();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal update user', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

// Delete user
window.deleteUser = async function(id) {
  if (!confirm('Apakah Anda yakin ingin menghapus user ini?')) {
    return;
  }
  
  try {
    const res = await fetch(`${API_BASE}/api/users/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    if (res.ok) {
      showNotif('User berhasil dihapus', 'success');
      loadUsers();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal hapus user', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

// Edit pengajuan (admin can edit any proposal)
window.editPengajuan = async function(id) {
  try {
    const res = await fetch(`${API_BASE}/api/anggaran/${id}`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    if (res.ok) {
      const pengajuan = await res.json();
      
      // Populate modal
      if (document.getElementById('editPengajuanId')) {
        document.getElementById('editPengajuanId').value = pengajuan._id;
        document.getElementById('editPengajuanKategori').value = pengajuan.kategori;
        document.getElementById('editPengajuanJudul').value = pengajuan.judul;
        document.getElementById('editPengajuanRincian').value = pengajuan.rincian || '';
        document.getElementById('editPengajuanJumlah').value = pengajuan.jumlah;
        document.getElementById('editPengajuanDetailKategori').value = pengajuan.detailKategori || '';
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('editPengajuanModal'));
        modal.show();
      }
    } else {
      showNotif('Gagal memuat data pengajuan', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

// Update pengajuan
window.updatePengajuan = async function() {
  const id = document.getElementById('editPengajuanId').value;
  const formData = {
    kategori: document.getElementById('editPengajuanKategori').value,
    judul: document.getElementById('editPengajuanJudul').value,
    rincian: document.getElementById('editPengajuanRincian').value,
    jumlah: parseInt(document.getElementById('editPengajuanJumlah').value),
    detailKategori: document.getElementById('editPengajuanDetailKategori').value
  };
  
  try {
    const res = await fetch(`${API_BASE}/api/anggaran/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });
    
    if (res.ok) {
      showNotif('Pengajuan berhasil diupdate', 'success');
      const modal = bootstrap.Modal.getInstance(document.getElementById('editPengajuanModal'));
      modal.hide();
      loadReview();
      loadStatistik();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal update pengajuan', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

// Delete pengajuan
window.deletePengajuan = async function(id) {
  if (!confirm('Apakah Anda yakin ingin menghapus pengajuan ini?')) {
    return;
  }
  
  try {
    const res = await fetch(`${API_BASE}/api/anggaran/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    if (res.ok) {
      showNotif('Pengajuan berhasil dihapus', 'success');
      loadReview();
      loadStatistik();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal hapus pengajuan', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

// Load users on page load if user management section exists
if (document.getElementById('tabelUsers')) {
  loadUsers();
}

// Delete semua pengajuan (admin only)
window.deleteAllPengajuan = async function() {
  // Konfirmasi pertama
  const confirm1 = confirm('⚠️ PERINGATAN: Anda akan menghapus SEMUA riwayat pengajuan!\n\nIni akan menghapus semua data pengajuan yang ada di sistem.\n\nLanjutkan?');
  if (!confirm1) return;

  // Konfirmasi kedua dengan input
  const confirm2 = prompt('Untuk mengkonfirmasi, ketik "HAPUS_SEMUA" (tanpa tanda kutip):');
  if (confirm2 !== 'HAPUS_SEMUA') {
    showNotif('Konfirmasi dibatalkan. Tidak ada data yang dihapus.', 'warning');
    return;
  }

  // Konfirmasi ketiga
  const confirm3 = confirm('⚠️ PERINGATAN AKHIR!\n\nAnda yakin ingin menghapus SEMUA riwayat pengajuan?\n\nTindakan ini TIDAK DAPAT DIBATALKAN!');
  if (!confirm3) {
    showNotif('Penghapusan dibatalkan.', 'info');
    return;
  }

  try {
    showNotif('Sedang menghapus semua pengajuan...', 'info');
    
    const res = await fetch(`${API_BASE}/api/anggaran`, {
      method: 'DELETE',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ confirm: 'HAPUS_SEMUA' })
    });
    
    if (res.ok) {
      const data = await res.json();
      showNotif(`✅ ${data.message}`, 'success');
      
      // Refresh data
      loadReview();
      loadStatistik();
    } else {
      const errorData = await res.json();
      showNotif(errorData.message || 'Gagal menghapus semua pengajuan', 'danger');
    }
  } catch (err) {
    console.error('Error delete all pengajuan:', err);
    showNotif('Koneksi gagal', 'danger');
  }
};

// Update user from modal
window.updateUserFromModal = async function() {
  const id = document.getElementById('editUserId').value;
  const formData = {
    nama: document.getElementById('editUserNama').value,
    ttl: document.getElementById('editUserTtl').value,
    nip: document.getElementById('editUserNip').value,
    username: document.getElementById('editUserUsername').value
  };
  
  await updateUser(id, formData);
}; 