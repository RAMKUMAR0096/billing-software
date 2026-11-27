
require('dotenv').config({ path: '.env.client1' });

const { sequelize, Role, RolePermission, User } = require('../src/models');
const { hashPassword } = require('../src/utils/password');
const { STATUS } = require('../src/utils/status');
const readline = require('readline');

const permissions = [
    ['General', 'Dashboard'],
    ['General', 'General'],
    ['General', 'General'],
    ['General', 'Settings'],
    ['System Settings', 'Company'],
    ['System Settings', 'Meta Data'],
    ['System Settings', 'Organization'],
    ['System Settings', 'Reference Number'],
    ['System Settings', 'Roles'],
    ['System Settings', 'System Settings']
];

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(question) {
    return new Promise(resolve => rl.question(question, resolve));
}

async function main() {
    try {
        if (
            process.env.DB_NAME !== 'billing_client1' ||
            !process.env.DB_HOST ||
            !process.env.DB_USER ||
            !process.env.DB_PASSWORD
        ) {
            throw new Error('Client 1 database configuration is missing or incorrect.');
        }

        await sequelize.authenticate();
        console.log('Connected to Client 1 database.');

        const existingRole = await Role.findOne({
            where: { role_code: 'billing_admin' }
        });

        if (existingRole) {
            throw new Error('Admin role already exists. No changes made.');
        }

        const username = await ask('Enter Admin username: ');
        const email = await ask('Enter Admin email: ');
        const password = await ask('Enter Admin password: ');

        if (!username.trim() || !email.trim() || !password) {
            throw new Error('Username, email and password are required.');
        }

        const existingUser = await User.findOne({
            where: {
                [require('sequelize').Op.or]: [
                    { username: username.trim() },
                    { email: email.trim() }
                ]
            }
        });

        if (existingUser) {
            throw new Error('This username or email already exists.');
        }

        await sequelize.transaction(async transaction => {
            const role = await Role.create({
                role_code: 'billing_admin',
                role_name: 'Admin',
                description: 'Client 1 Administrator',
                role_status: 'Active',
                landing_page: '/dashboard',
                status: STATUS.ACTIVE
            }, { transaction });

            await RolePermission.bulkCreate(
                permissions.map(([module_name, menu_item]) => ({
                    role_id: role.role_id,
                    module_name,
                    menu_item,
                    status: STATUS.ACTIVE
                })),
                { transaction }
            );

            await User.create({
                username: username.trim(),
                email: email.trim(),
                password_hash: await hashPassword(password),
                role_id: role.role_id,
                status: STATUS.ACTIVE
            }, { transaction });

            console.log('Admin role, permissions and user created.');
        });

    } catch (error) {
        console.error('Error:', error.message);
        process.exitCode = 1;
    } finally {
        rl.close();
        await sequelize.close();
    }
}

main();
