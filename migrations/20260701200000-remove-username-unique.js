'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      // Remove o index unique do campo 'username' para torná-lo não exclusivo
      await queryInterface.removeIndex('Users', 'username');
    } catch (error) {
      console.warn('Aviso: Não foi possível remover o índice unique diretamente. Tentando alterar a coluna...', error.message);
      // Fallback para alterar a definição da coluna
      await queryInterface.changeColumn('Users', 'username', {
        type: Sequelize.STRING,
        allowNull: false,
        unique: false
      });
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('Users', 'username', {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true
    });
  }
};
