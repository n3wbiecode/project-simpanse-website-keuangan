const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const adminController = require('../controllers/pdfController');
const { verifyToken, requireRole } = require('../middleware/auth');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'backend/uploads'),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, Date.now() + ext);
    }
});

const upload = multer({ storage });

router.get('/users', verifyToken, requireRole('admin'), adminController.getRegisteredUsers);
router.post('/upload', verifyToken, requireRole('admin'), upload.single('file'), adminController.uploadPDF);
router.delete('/delete/:filename', verifyToken, requireRole('admin'), adminController.deletePDF);

module.exports = router;
