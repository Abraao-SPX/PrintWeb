const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const pdfController = require('../controllers/pdfController');
const { authenticateToken } = require('../middlewares/auth');

// Rotas públicas
router.post('/register', authController.register);
router.post('/login', authController.login);

// Rotas protegidas (Autenticação JWT obrigatória)
router.get('/protected', authenticateToken, authController.getProtectedData);
router.post('/logout', authController.logout);

// Histórico de PDFs (protegidas)
router.post('/pdfs', authenticateToken, pdfController.createPdf);
router.get('/pdfs', authenticateToken, pdfController.listPdfs);
router.get('/pdfs/:id', authenticateToken, pdfController.getPdf);
router.put('/pdfs/:id', authenticateToken, pdfController.updatePdf);
router.delete('/pdfs/:id', authenticateToken, pdfController.deletePdf);

module.exports = router;
