const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const { JWT_SECRET, TOKEN_EXPIRATION } = require('../config/jwt');

// Hash Dummy fictício para prevenção de Timing Attacks (ataques de canal lateral)
const DUMMY_HASH = '$2b$10$tOQW0g6e99B1Z2e3d4c5uOx7VzN2fP3qR4sT5uV6wX7yZ8a9b1c2d';

/**
 * Gera o token de acesso JWT assinado digitalmente
 */
function generateAccessToken(user) {
  return jwt.sign(
    { 
      id: user.id, 
      username: user.username, 
      role: user.role 
    },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRATION }
  );
}

/**
 * Serviço de registro de novos usuários
 */
async function register(username, email, password) {
  // Validações de regras de negócio
  if (!username || typeof username !== 'string' || username.trim() === '') {
    throw new Error('VALIDATION_ERROR: O campo "username" é obrigatório.');
  }
  if (!email || typeof email !== 'string' || email.trim() === '') {
    throw new Error('VALIDATION_ERROR: O campo "email" é obrigatório.');
  }
  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error('VALIDATION_ERROR: O e-mail informado é inválido.');
  }
  if (!password || typeof password !== 'string' || password.trim() === '') {
    throw new Error('VALIDATION_ERROR: O campo "password" é obrigatório.');
  }
  if (password.length < 8) {
    throw new Error('VALIDATION_ERROR: A senha deve conter no mínimo 8 caracteres.');
  }
  if (password.length > 72) {
    throw new Error('VALIDATION_ERROR: A senha excede o comprimento máximo permitido de segurança (72 caracteres).');
  }

  try {
    const newUser = await User.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password: password
    });

    const token = generateAccessToken(newUser);

    return {
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      },
      token
    };
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      let existingUser = await User.findOne({ where: { username: username.trim() } });
      if (!existingUser) {
        existingUser = await User.findOne({ where: { email: email.trim().toLowerCase() } });
      }
      
      if (existingUser) {
        const token = generateAccessToken(existingUser);
        return {
          user: {
            id: existingUser.id,
            username: existingUser.username,
            email: existingUser.email,
            role: existingUser.role
          },
          token
        };
      }
    }
    throw error;
  }
}

/**
 * Serviço de login/autenticação
 */
async function login(email, password) {
  if (!email || !password) {
    throw new Error('VALIDATION_ERROR: Os campos "email" e "password" são obrigatórios.');
  }

  const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });

  // Mitigação contra Timing Attack e User Enumeration
  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw new Error('AUTH_ERROR: Credenciais inválidas.');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('AUTH_ERROR: Credenciais inválidas.');
  }

  const token = generateAccessToken(user);

  return {
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    },
    token
  };
}

async function sendResetEmail(email, code) {
  if (process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });

      await transporter.sendMail({
        from: `"${process.env.SMTP_FROM_NAME || 'PrintWeb'}" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
        to: email,
        subject: 'Código de Redefinição de Senha - PrintWeb',
        text: `Seu código de redefinição de senha é: ${code}. Ele expira em 15 minutos.`,
        html: `
          <div style="font-family: sans-serif; max-width: 500px; padding: 20px; border: 1px solid #e1e4e8; border-radius: 8px;">
            <h2 style="color: #0d2b45; margin-top: 0;">Redefinição de Senha - PrintWeb</h2>
            <p>Olá,</p>
            <p>Recebemos uma solicitação para redefinir a senha da sua conta associada a este e-mail.</p>
            <div style="background: #f0f4f8; padding: 15px; border-radius: 6px; text-align: center; margin: 20px 0;">
              <span style="font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #0d2b45;">${code}</span>
            </div>
            <p style="font-size: 12px; color: #7f8c8d;">Este código é válido por 15 minutos. Se você não solicitou essa alteração, ignore este e-mail.</p>
          </div>
        `
      });
      console.log(`[EMAIL] E-mail de redefinição enviado com sucesso para: ${email}`);
      return true;
    } catch (error) {
      console.error('[EMAIL] Falha ao enviar e-mail de redefinição via SMTP:', error);
    }
  }

  console.log('\n========================================================================');
  console.log(`[EMAIL SIMULATION] Código de redefinição para ${email}: ${code}`);
  console.log('========================================================================\n');
  return false;
}

async function requestPasswordReset(email) {
  if (!email || typeof email !== 'string' || email.trim() === '') {
    throw new Error('VALIDATION_ERROR: O e-mail é obrigatório.');
  }

  const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
  if (!user) {
    throw new Error('VALIDATION_ERROR: Nenhum usuário cadastrado com este e-mail.');
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  
  user.resetCode = code;
  user.resetExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const sentRealEmail = await sendResetEmail(user.email, code);

  return { 
    message: 'Código de redefinição enviado com sucesso para o seu e-mail.',
    simulation: !sentRealEmail
  };
}

async function verifyAndResetPassword(email, code, newPassword, confirmPassword) {
  if (!email || typeof email !== 'string' || email.trim() === '') {
    throw new Error('VALIDATION_ERROR: O e-mail é obrigatório.');
  }
  if (!code || typeof code !== 'string' || code.trim() === '') {
    throw new Error('VALIDATION_ERROR: O código de verificação é obrigatório.');
  }
  if (!newPassword || typeof newPassword !== 'string' || newPassword.trim() === '') {
    throw new Error('VALIDATION_ERROR: A nova senha é obrigatória.');
  }
  if (newPassword.length < 8) {
    throw new Error('VALIDATION_ERROR: A nova senha deve conter no mínimo 8 caracteres.');
  }
  if (newPassword.length > 72) {
    throw new Error('VALIDATION_ERROR: A nova senha excede o comprimento máximo permitido (72 caracteres).');
  }
  if (newPassword !== confirmPassword) {
    throw new Error('VALIDATION_ERROR: A confirmação de senha não coincide com a nova senha.');
  }

  const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
  if (!user) {
    throw new Error('VALIDATION_ERROR: Nenhum usuário encontrado com este e-mail.');
  }

  if (!user.resetCode || user.resetCode !== code.trim()) {
    throw new Error('VALIDATION_ERROR: Código de verificação incorreto.');
  }

  if (!user.resetExpires || new Date() > user.resetExpires) {
    throw new Error('VALIDATION_ERROR: O código de verificação expirou. Solicite um novo código.');
  }

  user.password = newPassword;
  user.resetCode = null;
  user.resetExpires = null;
  await user.save();

  return { message: 'Senha redefinida com sucesso!' };
}

module.exports = {
  register,
  login,
  generateAccessToken,
  requestPasswordReset,
  verifyAndResetPassword
};
