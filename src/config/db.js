const { Sequelize } = require('sequelize');

const getSSLConfig = () => {
  if (process.env.DB_SSL !== 'true') return false;
  
  const sslOpts = {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
  };
  
  if (process.env.DB_CA_CERT) {
    sslOpts.ca = Buffer.from(process.env.DB_CA_CERT, 'base64').toString('utf-8');
  }
  
  return sslOpts;
};

const sequelize = new Sequelize(
  process.env.DB_NAME || 'secure_auth_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASS || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false, // Desabilita logs de SQL no console para evitar vazamento de dados sensíveis
    dialectOptions: {
      ssl: getSSLConfig()
    }
  }
);

module.exports = sequelize;
