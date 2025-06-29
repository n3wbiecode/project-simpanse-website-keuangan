const token = localStorage.getItem('token');
const API_BASE = "https://website-keuangan.onrender.com";
const API_STAT = `${API_BASE}/api/anggaran/statistik/dashboard`;
const API_REVIEW = `${API_BASE}/api/anggaran/review/admin`;
const API_USERS = `${API_BASE}/api/user`;
const API_USER = `${API_BASE}/api/user/me`;

// Load user profile untuk sidebar
async function loadUserProfile() {
  try {
    const res = await fetch(API_USER, { 
      headers: { 'Authorization': 'Bearer ' + token } 
    });
    if (res.ok) {
      const user = await res.json();
      const userNameElement = document.querySelector('.sidebar-user-name');
      const userRoleElement = document.querySelector('.sidebar-user-role');
      
      if (userNameElement) userNameElement.textContent = user.nama || 'Admin';
      if (userRoleElement) userRoleElement.textContent = 'Administrator';
    }
  } catch (err) {
    console.error('Error loading user profile:', err);
  }
}

async function loadDashboard() {
  try {
    // Statistik
    const resStat = await fetch(API_STAT, { headers: { 'Authorization': 'Bearer ' + token } });
    const stat = await resStat.json();
    if (!resStat.ok) throw new Error(stat.message || 'Gagal fetch statistik');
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

async function loadReviewData() {
  try {
    const res = await fetch(API_REVIEW, { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal fetch data review');
    
    const tbody = document.querySelector('#tabelReview tbody');
    tbody.innerHTML = '';
    
    data.forEach(item => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${new Date(item.tanggal).toLocaleDateString('id-ID')}</td>
        <td>${item.kategori}</td>
        <td>${item.judul}</td>
        <td>Rp ${item.jumlah.toLocaleString('id-ID')}</td>
        <td><span class="badge bg-warning">${item.status}</span></td>
        <td>
          <button class="btn-aksi btn-edit" onclick="editPengajuan('${item._id}')">
            <i class="fas fa-edit"></i> Edit
          </button>
          <button class="btn-aksi btn-delete" onclick="deletePengajuan('${item._id}')">
            <i class="fas fa-trash"></i> Hapus
          </button>
          ${item.status === 'Menunggu Review Admin' ? `
            <button class="btn-aksi btn-teruskan" onclick="teruskanPengajuan('${item._id}')">
              <i class="fas fa-share"></i> Teruskan
            </button>
          ` : ''}
        </td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    showNotif(err.message, 'danger');
  }
}

async function loadUsers() {
  try {
    const res = await fetch(API_USERS, { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal fetch data users');
    
    const tbody = document.querySelector('#tabelUsers tbody');
    tbody.innerHTML = '';
    
    data.forEach(user => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${user.nama}</td>
        <td>${user.nip || '-'}</td>
        <td><span class="badge bg-primary">${user.role}</span></td>
        <td>
          <button class="btn-aksi btn-edit" onclick="editUser('${user._id}')">
            <i class="fas fa-edit"></i> Edit
          </button>
          <button class="btn-aksi btn-delete" onclick="deleteUser('${user._id}')">
            <i class="fas fa-trash"></i> Hapus
          </button>
        </td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    showNotif(err.message, 'danger');
  }
}

async function editPengajuan(id) {
  try {
    const res = await fetch(`${API_BASE}/api/anggaran/${id}`, { 
      headers: { 'Authorization': 'Bearer ' + token } 
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal fetch data pengajuan');
    
    document.getElementById('editPengajuanId').value = data._id;
    document.getElementById('editPengajuanKategori').value = data.kategori;
    document.getElementById('editPengajuanJumlah').value = formatRibuan(String(data.jumlah));
    document.getElementById('editPengajuanJudul').value = data.judul;
    document.getElementById('editPengajuanRincian').value = data.rincian || '';
    document.getElementById('editPengajuanDetailKategori').value = data.detailKategori || '';
    
    new bootstrap.Modal(document.getElementById('editPengajuanModal')).show();

    // Pasang event listener format ribuan SETELAH modal dibuka dan value diisi
    const editJumlahInput = document.getElementById('editPengajuanJumlah');
    if (editJumlahInput) {
      // Hapus event listener lama dengan clone node
      const newInput = editJumlahInput.cloneNode(true);
      editJumlahInput.parentNode.replaceChild(newInput, editJumlahInput);
      newInput.addEventListener('input', function(e) {
        let value = this.value.replace(/\D/g, '');
        let oldLength = this.value.length;
        let oldCursor = this.selectionStart;
        let formatted = formatRibuan(value);
        this.value = formatted;
        let newLength = formatted.length;
        let diff = newLength - oldLength;
        this.setSelectionRange(oldCursor + diff, oldCursor + diff);
      });
    }
  } catch (err) {
    showNotif(err.message, 'danger');
  }
}

// Format angka ribuan
function formatRibuan(angka) {
  return angka.replace(/\D/g, '')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

async function updatePengajuan() {
  try {
    const id = document.getElementById('editPengajuanId').value;
    const formData = {
      kategori: document.getElementById('editPengajuanKategori').value,
      jumlah: parseInt(document.getElementById('editPengajuanJumlah').value.replace(/\./g, '')),
      judul: document.getElementById('editPengajuanJudul').value,
      rincian: document.getElementById('editPengajuanRincian').value,
      detailKategori: document.getElementById('editPengajuanDetailKategori').value
    };
    
    const res = await fetch(`${API_BASE}/api/anggaran/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });
    
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal update pengajuan');
    
    showNotif('Pengajuan berhasil diupdate', 'success');
    bootstrap.Modal.getInstance(document.getElementById('editPengajuanModal')).hide();
    loadReviewData();
  } catch (err) {
    showNotif(err.message, 'danger');
  }
}

async function deletePengajuan(id) {
  if (!confirm('Yakin ingin menghapus pengajuan ini?')) return;
  
  try {
    const res = await fetch(`${API_BASE}/api/anggaran/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal hapus pengajuan');
    
    showNotif('Pengajuan berhasil dihapus', 'success');
    loadReviewData();
  } catch (err) {
    showNotif(err.message, 'danger');
  }
}

async function editUser(id) {
  try {
    const res = await fetch(`${API_BASE}/api/user/${id}`, { 
      headers: { 'Authorization': 'Bearer ' + token } 
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal fetch data user');
    
    document.getElementById('editUserId').value = data._id;
    document.getElementById('editUserNama').value = data.nama;
    document.getElementById('editUserTtl').value = data.ttl || '';
    document.getElementById('editUserNip').value = data.nip || '';
    document.getElementById('editUserUsername').value = data.username;
    
    new bootstrap.Modal(document.getElementById('editUserModal')).show();
  } catch (err) {
    showNotif(err.message, 'danger');
  }
}

async function updateUserFromModal() {
  try {
    const id = document.getElementById('editUserId').value;
    const formData = {
      nama: document.getElementById('editUserNama').value,
      ttl: document.getElementById('editUserTtl').value,
      nip: document.getElementById('editUserNip').value,
      username: document.getElementById('editUserUsername').value
    };
    
    const res = await fetch(`${API_BASE}/api/user/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });
    
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal update user');
    
    showNotif('User berhasil diupdate', 'success');
    bootstrap.Modal.getInstance(document.getElementById('editUserModal')).hide();
    loadUsers();
  } catch (err) {
    showNotif(err.message, 'danger');
  }
}

async function deleteUser(id) {
  if (!confirm('Yakin ingin menghapus user ini?')) return;
  
  try {
    const res = await fetch(`${API_BASE}/api/user/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal hapus user');
    
    showNotif('User berhasil dihapus', 'success');
    loadUsers();
  } catch (err) {
    showNotif(err.message, 'danger');
  }
}

function showNotif(msg, type) {
  const notif = document.getElementById('notif');
  notif.className = `alert alert-${type}`;
  notif.textContent = msg;
  notif.classList.remove('d-none');
  setTimeout(() => notif.classList.add('d-none'), 4000);
}

// Tambahkan fungsi teruskanPengajuan jika belum ada
window.teruskanPengajuan = async function(id) {
  if (!confirm('Teruskan pengajuan ini ke bendahara?')) return;
  try {
    const res = await fetch(`${API_BASE}/api/anggaran/${id}/teruskan`, {
      method: 'PATCH',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (res.ok) {
      showNotif('Pengajuan berhasil diteruskan ke bendahara', 'success');
      loadReviewData();
    } else {
      const data = await res.json();
      showNotif(data.message || 'Gagal meneruskan', 'danger');
    }
  } catch (err) {
    showNotif('Koneksi gagal', 'danger');
  }
};

// Initialize dashboard
loadDashboard();
loadReviewData();
loadUsers();
loadUserProfile(); 