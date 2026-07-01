const pdfService = require('../services/pdfService');

/**
 * Controller para salvar um novo PDF no histórico do usuário
 */
async function createPdf(req, res) {
  try {
    const { title, htmlContent } = req.body;
    const userId = req.user.id;

    const newPdf = await pdfService.createPdf(userId, title, htmlContent);

    return res.status(201).json({
      message: 'PDF salvo no histórico com sucesso!',
      pdf: {
        id: newPdf.id,
        title: newPdf.title,
        createdAt: newPdf.createdAt
      }
    });
  } catch (error) {
    if (error.message.startsWith('VALIDATION_ERROR:')) {
      return res.status(400).json({ error: error.message.replace('VALIDATION_ERROR: ', '') });
    }
    console.error('Erro ao salvar PDF no histórico:', error);
    return res.status(500).json({ error: 'Erro interno ao salvar PDF no histórico.' });
  }
}

/**
 * Controller para obter a lista de PDFs salvos do usuário autenticado
 */
async function listPdfs(req, res) {
  try {
    const userId = req.user.id;
    const pdfs = await pdfService.getPdfsByUser(userId);
    return res.status(200).json(pdfs);
  } catch (error) {
    console.error('Erro ao listar histórico de PDFs:', error);
    return res.status(500).json({ error: 'Erro interno ao obter histórico.' });
  }
}

/**
 * Controller para buscar os detalhes (incluindo o HTML) de um PDF específico do histórico
 */
async function getPdf(req, res) {
  try {
    const userId = req.user.id;
    const pdfId = req.params.id;

    const pdf = await pdfService.getPdfById(userId, pdfId);
    return res.status(200).json(pdf);
  } catch (error) {
    if (error.message.startsWith('NOT_FOUND:')) {
      return res.status(404).json({ error: error.message.replace('NOT_FOUND: ', '') });
    }
    console.error('Erro ao obter PDF do histórico:', error);
    return res.status(500).json({ error: 'Erro interno ao obter o arquivo do histórico.' });
  }
}

/**
 * Controller para excluir um PDF do histórico
 */
async function deletePdf(req, res) {
  try {
    const userId = req.user.id;
    const pdfId = req.params.id;

    await pdfService.deletePdf(userId, pdfId);
    return res.status(200).json({ message: 'PDF excluído do histórico com sucesso!' });
  } catch (error) {
    if (error.message.startsWith('NOT_FOUND:')) {
      return res.status(404).json({ error: error.message.replace('NOT_FOUND: ', '') });
    }
    console.error('Erro ao deletar PDF do histórico:', error);
    return res.status(500).json({ error: 'Erro interno ao deletar PDF do histórico.' });
  }
}

/**
 * Controller para atualizar um PDF existente no histórico do usuário
 */
async function updatePdf(req, res) {
  try {
    const { title, htmlContent } = req.body;
    const userId = req.user.id;
    const pdfId = req.params.id;

    const updatedPdf = await pdfService.updatePdf(userId, pdfId, title, htmlContent);

    return res.status(200).json({
      message: 'PDF atualizado no histórico com sucesso!',
      pdf: {
        id: updatedPdf.id,
        title: updatedPdf.title,
        createdAt: updatedPdf.createdAt,
        updatedAt: updatedPdf.updatedAt
      }
    });
  } catch (error) {
    if (error.message.startsWith('VALIDATION_ERROR:')) {
      return res.status(400).json({ error: error.message.replace('VALIDATION_ERROR: ', '') });
    }
    if (error.message.startsWith('NOT_FOUND:')) {
      return res.status(404).json({ error: error.message.replace('NOT_FOUND: ', '') });
    }
    console.error('Erro ao atualizar PDF no histórico:', error);
    return res.status(500).json({ error: 'Erro interno ao atualizar PDF no histórico.' });
  }
}

module.exports = {
  createPdf,
  listPdfs,
  getPdf,
  deletePdf,
  updatePdf
};
