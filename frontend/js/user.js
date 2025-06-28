const API_BASE = "https://website-keuangan.onrender.com";
const token = localStorage.getItem('token');
const userId = localStorage.getItem('userId');

// Load user profile data
async function loadUserProfile() {
  try {
    const res = await fetch(`${API_BASE}/api/users/${userId}`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    if (res.ok) {
      const user = await res.json();
      document.getElementById('nama').value = user.nama || '';
      document.getElementById('ttl').value = user.ttl || '';
      document.getElementById('nip').value = user.nip || '';
      document.getElementById('username').value = user.username || '';
    } else {
      showNotif('Gagal memuat data profil', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
}

// Update user profile
document.getElementById('profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = {
    nama: document.getElementById('nama').value,
    ttl: document.getElementById('ttl').value,
    nip: document.getElementById('nip').value,
    username: document.getElementById('username').value
  };
  
  const password = document.getElementById('password').value;
  if (password) {
    formData.password = password;
  }
  
  try {
    const res = await fetch(`${API_BASE}/api/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });
    
    if (res.ok) {
      showNotif('Profil berhasil diupdate', 'success');
      document.getElementById('password').value = '';
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal update profil', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
});

// Load user's budget proposals
async function loadUserPengajuan() {
  try {
    const res = await fetch(`${API_BASE}/api/anggaran?page=1&limit=50`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    if (res.ok) {
      const data = await res.json();
      // Filter only user's own proposals
      const userProposals = data.data.filter(item => item.pengaju === userId);
      renderTabelPengajuan(userProposals);
    } else {
      renderTabelPengajuan([]);
      showNotif('Gagal memuat data pengajuan', 'danger');
    }
  } catch (err) {
    renderTabelPengajuan([]);
    showNotif('Koneksi gagal', 'danger');
  }
}

function renderTabelPengajuan(list) {
  const tbody = document.querySelector('#tabelPengajuan tbody');
  tbody.innerHTML = '';
  
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada pengajuan</td></tr>';
    return;
  }
  
  list.forEach(item => {
    const tr = document.createElement('tr');
    const canEdit = item.status === 'Menunggu Review Admin' || item.status === 'Diteruskan ke Bendahara';
    
    tr.innerHTML = `
      <td>${new Date(item.tanggalPengajuan).toLocaleDateString('id-ID')}</td>
      <td>${item.kategori}</td>
      <td>${item.judul}</td>
      <td>Rp ${item.jumlah.toLocaleString('id-ID')}</td>
      <td><span class="badge bg-secondary">${item.status}</span></td>
      <td>
        ${canEdit ? `
          <button class="btn-aksi btn-edit" onclick="editPengajuan('${item._id}')">Edit</button>
          <button class="btn-aksi btn-delete" onclick="deletePengajuan('${item._id}')">Hapus</button>
        ` : '<span class="text-muted">Tidak dapat diubah</span>'}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Edit pengajuan
window.editPengajuan = async function(id) {
  try {
    const res = await fetch(`${API_BASE}/api/anggaran/${id}`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    if (res.ok) {
      const pengajuan = await res.json();
      
      // Populate modal
      document.getElementById('editId').value = pengajuan._id;
      document.getElementById('editKategori').value = pengajuan.kategori;
      document.getElementById('editJudul').value = pengajuan.judul;
      document.getElementById('editRincian').value = pengajuan.rincian || '';
      document.getElementById('editJumlah').value = pengajuan.jumlah;
      document.getElementById('editDetailKategori').value = pengajuan.detailKategori || '';
      
      // Show modal
      const modal = new bootstrap.Modal(document.getElementById('editModal'));
      modal.show();
    } else {
      showNotif('Gagal memuat data pengajuan', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

// Update pengajuan
window.updatePengajuan = async function() {
  const id = document.getElementById('editId').value;
  const formData = {
    kategori: document.getElementById('editKategori').value,
    judul: document.getElementById('editJudul').value,
    rincian: document.getElementById('editRincian').value,
    jumlah: parseInt(document.getElementById('editJumlah').value),
    detailKategori: document.getElementById('editDetailKategori').value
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
      const modal = bootstrap.Modal.getInstance(document.getElementById('editModal'));
      modal.hide();
      loadUserPengajuan();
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
      loadUserPengajuan();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal hapus pengajuan', 'danger');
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

// Initialize
loadUserProfile();
loadUserPengajuan(); 