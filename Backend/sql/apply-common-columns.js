require('dotenv').config();
const sequelize = require('../src/config/database');

const TABLES = [
    'roles',
    'users',
    'role_permissions',
    'customer',
    'customer_contact_details',
    'item_master',
    'item_master_price',
    'billing',
    'billing_details',
    'billing_payment'
];

async function columnExists(table, column) {
    const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS c
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = ?
           AND COLUMN_NAME = ?`,
        { replacements: [table, column] }
    );
    return Number(rows[0].c) > 0;
}

async function addColumn(table, column, definition) {
    if (await columnExists(table, column)) {
        console.log(`skip ${table}.${column}`);
        return;
    }
    await sequelize.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
    console.log(`added ${table}.${column}`);
}

async function run() {
    await sequelize.authenticate();

    const [typeRows] = await sequelize.query(
        `SELECT DATA_TYPE
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = 'roles'
           AND COLUMN_NAME = 'status'`
    );

    const dataType = typeRows[0] ? String(typeRows[0].DATA_TYPE).toLowerCase() : '';
    if (['varchar', 'char', 'text', 'tinytext', 'mediumtext'].includes(dataType)) {
        await sequelize.query(
            "ALTER TABLE `roles` CHANGE COLUMN `status` `role_status` VARCHAR(20) NULL DEFAULT 'Active'"
        );
        console.log('renamed roles.status -> role_status');
    }

    await addColumn('roles', 'role_status', "VARCHAR(20) NULL DEFAULT 'Active'");

    for (const table of TABLES) {
        await addColumn(table, 'status', 'TINYINT NOT NULL DEFAULT 1');
        await addColumn(table, 'created_at', 'DATETIME NULL DEFAULT CURRENT_TIMESTAMP');
        await addColumn(table, 'updated_at', 'DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
    }

    for (const table of TABLES) {
        await sequelize.query(`UPDATE \`${table}\` SET status = 1 WHERE status IS NULL OR status = 0`);
        await sequelize.query(`UPDATE \`${table}\` SET created_at = CURRENT_TIMESTAMP WHERE created_at IS NULL`);
        await sequelize.query(`UPDATE \`${table}\` SET updated_at = CURRENT_TIMESTAMP WHERE updated_at IS NULL`);
    }

    console.log('schema update done');
    await sequelize.close();
}

run().catch(async (error) => {
    console.error(error.message);
    process.exit(1);
});
