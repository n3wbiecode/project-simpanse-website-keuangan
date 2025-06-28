# Fitur Update dan Delete - Arsip Keuangan

## Overview
Sistem arsip keuangan telah diperluas dengan fitur **Update** dan **Delete** untuk semua role (User, Admin, dan Bendahara). Fitur ini memungkinkan pengguna untuk mengelola data mereka dengan lebih fleksibel.

## Fitur yang Diimplementasikan

### 1. Update dan Delete Pengajuan Anggaran

#### User
- **Update**: User dapat mengedit pengajuan mereka sendiri yang masih dalam status "Menunggu Review Admin" atau "Diteruskan ke Bendahara"
- **Delete**: User dapat menghapus pengajuan mereka sendiri yang masih dalam status "Menunggu Review Admin"
- **Lokasi**: Halaman `user.html` - Tab "Pengajuan Saya"

#### Admin
- **Update**: Admin dapat mengedit semua pengajuan anggaran
- **Delete**: Admin dapat menghapus semua pengajuan anggaran
- **Lokasi**: Halaman `admin-dashboard.html` - Tabel "Pengajuan Menunggu Review Admin"

#### Bendahara
- **Update**: Bendahara dapat mengedit pengajuan yang sedang dalam review mereka (status "Diteruskan ke Bendahara")
- **Delete**: Bendahara tidak dapat menghapus pengajuan (hanya dapat menyetujui/menolak)
- **Lokasi**: Halaman `bendahara-dashboard.html` - Tabel "Pengajuan Menunggu Validasi Bendahara"

### 2. Update dan Delete User

#### Admin
- **Update**: Admin dapat mengedit data semua user
- **Delete**: Admin dapat menghapus user (kecuali admin lain)
- **Lokasi**: Halaman `admin-dashboard.html` - Tabel "Manajemen User"

#### User
- **Update**: User dapat mengedit profil mereka sendiri
- **Delete**: User tidak dapat menghapus akun (hanya admin yang bisa)
- **Lokasi**: Halaman `user.html` - Form "Profil Saya"

### 3. Update PDF (Admin Only)
- **Update**: Admin dapat mengupdate metadata dan file PDF
- **Delete**: Admin dapat menghapus PDF dan file terkait
- **Lokasi**: Halaman admin PDF management

## API Endpoints

### Pengajuan Anggaran
```
PUT /api/anggaran/:id - Update pengajuan
DELETE /api/anggaran/:id - Delete pengajuan
```

### User Management
```
GET /api/users/:id - Get user by ID
PUT /api/users/:id - Update user
DELETE /api/users/:id - Delete user
```

### PDF Management
```
PUT /api/pdf/:id - Update PDF
DELETE /api/pdf/:id - Delete PDF
```

## Authorization Rules

### Pengajuan Anggaran
- **User**: Hanya bisa update/delete pengajuan miliknya sendiri
- **Admin**: Bisa update/delete semua pengajuan
- **Bendahara**: Bisa update pengajuan yang sedang direview

### User Management
- **User**: Hanya bisa update profilnya sendiri
- **Admin**: Bisa update/delete semua user (kecuali admin lain)

### PDF Management
- **Admin**: Hanya admin yang bisa update/delete PDF

## Status Restrictions

### Update Pengajuan
- **User**: Hanya jika status "Menunggu Review Admin" atau "Diteruskan ke Bendahara"
- **Admin**: Semua status
- **Bendahara**: Hanya jika status "Diteruskan ke Bendahara"

### Delete Pengajuan
- **User**: Hanya jika status "Menunggu Review Admin"
- **Admin**: Semua status
- **Bendahara**: Tidak dapat delete

## UI Components

### Modal Edit
- Modal Bootstrap untuk edit pengajuan
- Form dengan validasi
- Tombol Update dan Cancel

### Tombol Aksi
- **Edit**: Tombol kuning dengan ikon edit
- **Delete**: Tombol merah dengan ikon delete
- **Info**: Tombol biru untuk detail

### Notifikasi
- Alert Bootstrap untuk feedback
- Auto-hide setelah 4 detik
- Warna sesuai status (success/danger/warning)

## File Structure

### Backend
```
backend/
├── routes/
│   ├── anggaran.js (update/delete routes)
│   ├── user.js (update/delete routes)
│   └── pdf.js (update/delete routes)
├── controllers/
│   ├── anggaranController.js (updateAnggaran, deleteAnggaran)
│   ├── pdfController.js (updatePDF)
│   └── userController.js (existing)
└── middleware/
    └── auth.js (authorization checks)
```

### Frontend
```
frontend/
├── user.html (user profile & proposals management)
├── admin-dashboard.html (admin management)
├── bendahara-dashboard.html (bendahara management)
├── js/
│   ├── user.js (user functionality)
│   ├── admin-dashboard.js (admin functionality)
│   └── bendahara-dashboard.js (bendahara functionality)
└── css/
    └── style.css (button styles)
```

## Security Features

### Authorization
- Role-based access control
- User can only access their own data
- Admin has full access
- Bendahara has limited access

### Validation
- Status-based restrictions
- Required field validation
- Confirmation dialogs for delete actions

### Audit Trail
- All updates are logged in audit trail
- User ID and timestamp recorded
- Action description included

## Usage Examples

### User Update Profile
1. Navigate to `user.html`
2. Fill in profile form
3. Click "Update Profil"
4. Success notification appears

### Admin Edit Proposal
1. Navigate to `admin-dashboard.html`
2. Click "Edit" button on proposal
3. Modal opens with current data
4. Make changes and click "Update"
5. Table refreshes with updated data

### Bendahara Edit Proposal
1. Navigate to `bendahara-dashboard.html`
2. Click "Edit" button on proposal under review
3. Modal opens with current data
4. Make changes and click "Update"
5. Table refreshes with updated data

## Error Handling

### Common Errors
- **404**: Resource not found
- **403**: Access denied
- **400**: Invalid request (e.g., wrong status)
- **500**: Server error

### User Feedback
- Error messages displayed in notifications
- Form validation errors
- Confirmation dialogs for destructive actions

## Future Enhancements

### Planned Features
- Bulk update/delete operations
- Advanced filtering and search
- Export functionality
- Email notifications for changes
- Version history tracking

### Technical Improvements
- Optimistic updates
- Offline support
- Real-time updates
- Advanced caching
- Performance optimization 