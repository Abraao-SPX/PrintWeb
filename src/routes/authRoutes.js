const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const pdfController = require('../controllers/pdfController');
const { authenticateToken } = require('../middlewares/auth');
const sequelize = require('../config/db');

// Rota de Health Check para AWS ALB / ECS
router.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: 'UP', database: 'CONNECTED' });
  } catch (error) {
    res.status(500).json({ status: 'DOWN', error: error.message });
  }
});

// Rotas públicas
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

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
