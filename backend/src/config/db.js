const { Sequelize } = require('sequelize');
const logger = require('./logger');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: (msg) => logger.debug(msg)
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    logger.info('MySQL connection established successfully');
  } catch (err) {
    logger.error({ err }, 'Unable to connect to the database');
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
