const authService = require('../services/authService');
const User = require('../models/User');
const { TOKEN_EXPIRATION } = require('../config/jwt');

/**
 * Controller para tratar requisições de registro de usuários
 */
async function register(req, res) {
  try {
    const { username, email, password } = req.body;
    console.log(`[AUTH] Nova tentativa de registro para o usuário: ${username}`);
    const result = await authService.register(username, email, password);

    console.log(`[AUTH] Usuário registrado com sucesso: ${username}`);
    return res.status(201).json({
      message: 'Usuário registrado com sucesso!',
      accessToken: result.token,
      tokenType: 'Bearer',
      expiresIn: TOKEN_EXPIRATION
    });
  } catch (error) {
    if (error.message.startsWith('VALIDATION_ERROR:')) {
      return res.status(400).json({ error: error.message.replace('VALIDATION_ERROR: ', '') });
    }
    if (error.message.startsWith('UNIQUE_CONSTRAINT_ERROR:')) {
      return res.status(409).json({ error: error.message.replace('UNIQUE_CONSTRAINT_ERROR: ', '') });
    }
    
    console.error('Erro no registro do usuário (Controller):', error);
    return res.status(500).json({ error: 'Erro interno no servidor ao processar o cadastro.' });
  }
}

/**
 * Controller para tratar requisições de login
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;
    console.log(`[AUTH] Nova tentativa de login para o e-mail: ${email}`);
    const result = await authService.login(email, password);

    console.log(`[AUTH] Login realizado com sucesso para o usuário: ${result.user.username}`);
    return res.status(200).json({
      message: 'Login realizado com sucesso!',
      accessToken: result.token,
      tokenType: 'Bearer',
      expiresIn: TOKEN_EXPIRATION
    });
  } catch (error) {
    if (error.message.startsWith('VALIDATION_ERROR:')) {
      return res.status(400).json({ error: error.message.replace('VALIDATION_ERROR: ', '') });
    }
    if (error.message.startsWith('AUTH_ERROR:')) {
      return res.status(401).json({ error: error.message.replace('AUTH_ERROR: ', '') });
    }

    console.error('Erro no login do usuário (Controller):', error);
    return res.status(500).json({ error: 'Erro interno no servidor ao processar a autenticação.' });
  }
}

/**
 * Controller para tratar visualização de dados protegidos
 */
async function getProtectedData(req, res) {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(401).json({ error: 'Sessão inválida. Usuário não encontrado no banco de dados.' });
    }
    return res.status(200).json({
      message: `Acesso autorizado! Bem-vindo ao painel seguro, ${req.user.username}.`,
      session: {
        userId: req.user.id,
        username: req.user.username,
        role: req.user.role
      }
    });
  } catch (error) {
    console.error('Erro na validação de sessão protegida:', error);
    return res.status(500).json({ error: 'Erro interno ao validar a sessão.' });
  }
}

/**
 * Controller para tratar requisição de logout (simulação)
 */
function logout(req, res) {
  return res.status(200).json({
    message: 'Logout sinalizado com sucesso no servidor.',
    guidance: 'Como o sistema utiliza tokens stateless (JWT), certifique-se de descartar e deletar o token do lado do cliente (ex: localStorage, sessionStorage ou cookies de sessão) para garantir o encerramento completo da sessão.'
  });
}

async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    console.log(`[AUTH] Nova solicitação de redefinição de senha para o e-mail: ${email}`);
    const result = await authService.requestPasswordReset(email);

    console.log(`[AUTH] Código de redefinição gerado para o e-mail: ${email}`);
    return res.status(200).json(result);
  } catch (error) {
    if (error.message.startsWith('VALIDATION_ERROR:')) {
      return res.status(400).json({ error: error.message.replace('VALIDATION_ERROR: ', '') });
    }
    
    console.error('Erro ao processar solicitação de senha (Controller):', error);
    return res.status(500).json({ error: 'Erro interno no servidor ao processar a solicitação de redefinição de senha.' });
  }
}

async function resetPassword(req, res) {
  try {
    const { email, code, newPassword, confirmPassword } = req.body;
    console.log(`[AUTH] Tentativa de redefinição de senha com código para o e-mail: ${email}`);
    const result = await authService.verifyAndResetPassword(email, code, newPassword, confirmPassword);

    console.log(`[AUTH] Senha redefinida com sucesso para o e-mail: ${email}`);
    return res.status(200).json(result);
  } catch (error) {
    if (error.message.startsWith('VALIDATION_ERROR:')) {
      return res.status(400).json({ error: error.message.replace('VALIDATION_ERROR: ', '') });
    }
    
    console.error('Erro ao redefinir a senha (Controller):', error);
    return res.status(500).json({ error: 'Erro interno no servidor ao processar a redefinição de senha.' });
  }
}

module.exports = {
  register,
  login,
  getProtectedData,
  logout,
  forgotPassword,
  resetPassword
};
