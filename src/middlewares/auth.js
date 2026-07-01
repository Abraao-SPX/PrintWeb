const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/jwt');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      error: 'Acesso negado. Token de autenticação não fornecido ou formato inválido (Esperado: Bearer <token>).' 
    });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Acesso negado. Token nulo ou vazio.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido ou expirado.' });
    }

    req.user = decoded;
    next();
  });
}

module.exports = {
  authenticateToken
};
