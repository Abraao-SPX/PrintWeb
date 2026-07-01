const PdfHistory = require('../models/PdfHistory');

/**
 * Salva um novo PDF no histórico do usuário
 */
async function createPdf(userId, title, htmlContent) {
  if (!title || typeof title !== 'string' || title.trim() === '') {
    throw new Error('VALIDATION_ERROR: O título do PDF é obrigatório.');
  }
  if (!htmlContent || typeof htmlContent !== 'string' || htmlContent.trim() === '') {
    throw new Error('VALIDATION_ERROR: O conteúdo HTML do PDF é obrigatório.');
  }

  const newPdf = await PdfHistory.create({
    userId,
    title: title.trim(),
    htmlContent
  });

  return newPdf;
}

/**
 * Lista todos os PDFs gerados por um determinado usuário
 */
async function getPdfsByUser(userId) {
  return await PdfHistory.findAll({
    where: { userId },
    attributes: ['id', 'title', 'createdAt'], // Não traz o htmlContent na listagem principal por performance
    order: [['createdAt', 'DESC']]
  });
}

/**
 * Recupera os detalhes (incluindo o HTML) de um PDF específico
 */
async function getPdfById(userId, pdfId) {
  const pdf = await PdfHistory.findOne({
    where: { id: pdfId, userId }
  });

  if (!pdf) {
    throw new Error('NOT_FOUND: PDF não encontrado no histórico deste usuário.');
  }

  return pdf;
}

/**
 * Exclui um PDF do histórico
 */
async function deletePdf(userId, pdfId) {
  const deletedCount = await PdfHistory.destroy({
    where: { id: pdfId, userId }
  });

  if (deletedCount === 0) {
    throw new Error('NOT_FOUND: PDF não encontrado ou você não tem permissão para excluí-lo.');
  }

  return true;
}

/**
 * Atualiza um PDF existente no histórico do usuário
 */
async function updatePdf(userId, pdfId, title, htmlContent) {
  const pdf = await PdfHistory.findOne({
    where: { id: pdfId, userId }
  });

  if (!pdf) {
    throw new Error('NOT_FOUND: PDF não encontrado ou você não tem permissão para editá-lo.');
  }

  if (title && typeof title === 'string' && title.trim() !== '') {
    pdf.title = title.trim();
  }
  if (htmlContent && typeof htmlContent === 'string') {
    pdf.htmlContent = htmlContent;
  }

  await pdf.save();
  return pdf;
}

module.exports = {
  createPdf,
  getPdfsByUser,
  getPdfById,
  deletePdf,
  updatePdf
};
