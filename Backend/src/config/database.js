
require("dotenv").config();

const { Sequelize } = require("sequelize");
const mysql2 = require("mysql2");

const isLocalHost =
  !process.env.DB_HOST ||
  process.env.DB_HOST === "localhost" ||
  process.env.DB_HOST === "127.0.0.1";

const useSsl =
  process.env.DB_SSL === "true" ||
  (!isLocalHost && process.env.DB_SSL !== "false");

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    dialect: "mysql",
    dialectModule: mysql2,

    dialectOptions: useSsl
      ? {
          ssl: {
            minVersion: "TLSv1.2",
            rejectUnauthorized:
              process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false",
          },
        }
      : {},

    logging: false,

    define: {
      freezeTableName: true,
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      underscored: false,
    },
  }
);

module.exports = sequelize;
