const token = localStorage.getItem('token');
const userRole = localStorage.getItem('role') || 'user';
const API_BASE = "https://website-keuangan.onrender.com";
const API_STAT = `${API_BASE}/api/anggaran/statistik/dashboard`;
const API_REKAP = `${API_BASE}/api/anggaran/laporan/rekap`;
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
      
      if (userNameElement) userNameElement.textContent = user.nama || 'User';
      if (userRoleElement) {
        const roleText = user.role === 'admin' ? 'Administrator' : 
                        user.role === 'bendahara' ? 'Keuangan' : 'Pengguna';
        userRoleElement.textContent = roleText;
      }
    }
  } catch (err) {
    console.error('Error loading user profile:', err);
  }
}

async function loadDashboard() {
  try {
    // Statistik status
    const resStat = await fetch(API_STAT, { headers: { 'Authorization': 'Bearer ' + token } });
    const stat = await resStat.json();
    if (!resStat.ok) throw new Error(stat.message || 'Gagal fetch statistik');
    
    document.getElementById('totalPengajuan').textContent = stat.total;
    document.getElementById('totalNominal').textContent = 'Rp ' + (stat.totalNominal || 0).toLocaleString('id-ID');
    document.getElementById('menunggu').textContent = stat.menunggu || 0;
    document.getElementById('diteruskan').textContent = stat.diteruskan || 0;
    document.getElementById('disetujui').textContent = stat.disetujui || 0;
    document.getElementById('ditolak').textContent = stat.ditolak || 0;
    
    // Pie status
    new Chart(document.getElementById('pieStatus'), {
      type: 'pie',
      data: {
        labels: ['Menunggu', 'Diteruskan', 'Disetujui', 'Ditolak'],
        datasets: [{
          data: [stat.menunggu, stat.diteruskan, stat.disetujui, stat.ditolak],
          backgroundColor: ['#6c757d', '#0d6efd', '#198754', '#dc3545']
        }]
      },
      options: { plugins: { legend: { position: 'bottom' } } }
    });
    
    // Rekap kategori - hanya untuk admin
    if (userRole === 'admin') {
      try {
        const resRekap = await fetch(API_REKAP, { headers: { 'Authorization': 'Bearer ' + token } });
        const rekap = await resRekap.json();
        if (!resRekap.ok) throw new Error(rekap.message || 'Gagal fetch rekap');
        
        const labels = rekap.perKategori.map(k => k._id);
        const dataBar = rekap.perKategori.map(k => k.jumlah);
        
        new Chart(document.getElementById('barKategori'), {
          type: 'bar',
          data: {
            labels,
            datasets: [{
              label: 'Jumlah Pengajuan',
              data: dataBar,
              backgroundColor: '#0d6efd'
            }]
          },
          options: {
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
          }
        });
      } catch (err) {
        console.error('Error loading rekap data:', err);
        // Show empty chart for non-admin users
        new Chart(document.getElementById('barKategori'), {
          type: 'bar',
          data: {
            labels: ['Tidak ada data'],
            datasets: [{
              label: 'Jumlah Pengajuan',
              data: [0],
              backgroundColor: '#6c757d'
            }]
          },
          options: {
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
          }
        });
      }
    } else {
      // Show empty chart for non-admin users
      new Chart(document.getElementById('barKategori'), {
        type: 'bar',
        data: {
          labels: ['Tidak ada data'],
          datasets: [{
            label: 'Jumlah Pengajuan',
            data: [0],
            backgroundColor: '#6c757d'
          }]
        },
        options: {
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true } }
        }
      });
    }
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

// Initialize dashboard
loadDashboard();
loadUserProfile(); 