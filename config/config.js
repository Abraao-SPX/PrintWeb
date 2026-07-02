require('dotenv').config();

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

module.exports = {
  development: {
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || 'root',
    database: process.env.DB_NAME || 'secure_auth_db',
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    dialectOptions: {
      ssl: getSSLConfig()
    }
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    dialectOptions: {
      ssl: getSSLConfig()
    }
  }
};
