const isProduction = process.env.NODE_ENV === 'production';

const JWT_SECRET = process.env.JWT_SECRET || (isProduction
  ? (() => {
      console.error('ERRO CRÍTICO DE SEGURANÇA: JWT_SECRET deve ser configurado em produção!');
      process.exit(1);
    })()
  : 'REDACTED_DEV_JWT_FALLBACK');

const TOKEN_EXPIRATION = '1h';

module.exports = {
  JWT_SECRET,
  TOKEN_EXPIRATION
};
