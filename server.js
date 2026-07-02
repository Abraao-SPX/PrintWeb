/**
 * SISTEMA DE AUTENTICAÇÃO SEGURO COM EXPRESS, JWT, BCRYPT E SEQUELIZE
 * 
 * Este arquivo serve como o ponto de entrada principal (Entrypoint) da aplicação.
 * Ele realiza a inicialização segura do banco de dados (retry de conexão + migrações)
 * e inicia o servidor HTTP do Express.
 */

require('dotenv').config();
const app = require('./src/app');
const sequelize = require('./src/config/db');

const PORT = process.env.PORT || 3000;

async function startServer() {
  let retries = 10;
  const delay = 3000;

  while (retries > 0) {
    try {
      console.log(`Tentando conectar ao banco de dados MySQL (Tentativas restantes: ${retries})...`);
      
      // Testa se a conexão com o banco de dados está ativa
      await sequelize.authenticate();
      console.log('Conexão com o banco de dados estabelecida com sucesso.');

      // Executa as migrações usando o sequelize-cli de forma automática
      console.log('Executando as migrações do banco de dados...');
      const { execSync } = require('child_process');
      const path = require('path');
      
      let migrateSuccess = false;
      const localSequelizeCli = path.join('node_modules', 'sequelize-cli', 'lib', 'sequelize');
      
      try {
        console.log('Tentando executar migrações com Node local...');
        execSync(`"${process.execPath}" "${localSequelizeCli}" db:migrate`, { stdio: 'inherit' });
        migrateSuccess = true;
      } catch (err) {
        console.warn('Aviso: Falha ao rodar com Node local. Tentando com npx...', err.message);
      }
      
      if (!migrateSuccess) {
        execSync('npx sequelize-cli db:migrate', { stdio: 'inherit' });
      }
      console.log('Migrações aplicadas com sucesso.');

      // Inicia a escuta das requisições na porta especificada
      app.listen(PORT, () => {
        console.log(`=======================================================`);
        console.log(`Servidor rodando de forma segura na porta ${PORT}`);
        console.log(`Ambiente atual: ${process.env.NODE_ENV || 'development'}`);
        console.log(`Acesse a rota protegida em: http://localhost:${PORT}/protected`);
        console.log(`=======================================================`);
      });
      return; // Conexão e migrações bem-sucedidas, sai do loop e da função
    } catch (error) {
      retries -= 1;
      console.error(`Erro ao conectar ao banco de dados: ${error.message}`);
      if (retries === 0) {
        console.error('FALHA CRÍTICA NA INICIALIZAÇÃO DO SERVIDOR: Esgotadas todas as tentativas de conexão com o banco de dados.');
        process.exit(1); // Finaliza o processo Node com status de erro
      }
      console.log(`Aguardando ${delay / 1000} segundos antes de tentar novamente...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

// Inicializa a aplicação
startServer();
