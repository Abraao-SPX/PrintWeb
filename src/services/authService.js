const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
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
async function register(username, password) {
  // Validações de regras de negócio
  if (!username || typeof username !== 'string' || username.trim() === '') {
    throw new Error('VALIDATION_ERROR: O campo "username" é obrigatório.');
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
      password: password
    });

    const token = generateAccessToken(newUser);

    return {
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role
      },
      token
    };
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      throw new Error('UNIQUE_CONSTRAINT_ERROR: Este nome de usuário já está em uso.');
    }
    throw error;
  }
}

/**
 * Serviço de login/autenticação
 */
async function login(username, password) {
  if (!username || !password) {
    throw new Error('VALIDATION_ERROR: Os campos "username" e "password" são obrigatórios.');
  }

  const user = await User.findOne({ where: { username } });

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

module.exports = {
  register,
  login,
  generateAccessToken
};
