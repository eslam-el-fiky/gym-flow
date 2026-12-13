const { Sequelize } = require('sequelize');

const dialect = process.env.DB_DIALECT || 'sqlite';
const databaseUrl = process.env.DATABASE_URL;

if (databaseUrl && dialect !== 'postgres') {
    throw new Error('DATABASE_URL is only supported with DB_DIALECT=postgres.');
}

const sequelize = dialect === 'sqlite'
    ? new Sequelize({
        dialect: 'sqlite',
        storage: process.env.DB_STORAGE || '/tmp/gymflow.sqlite',
        logging: false
    })
    : databaseUrl
    ? new Sequelize(databaseUrl, {
        dialect,
        logging: false,
        dialectOptions: {
            ssl: { require: true, rejectUnauthorized: false }
        }
    })
    : new Sequelize(
        process.env.DB_NAME,
        process.env.DB_USER,
        process.env.DB_PASSWORD,
        {
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT) || 3306,
            dialect,
            logging: false
        }
    );

module.exports = sequelize;