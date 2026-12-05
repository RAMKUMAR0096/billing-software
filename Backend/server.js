require('dotenv').config();

const app = require('./src/app');
const { sequelize } = require('./src/models');
const ensureBillingColumns = require('./src/utils/ensureBillingColumns');

const PORT = process.env.PORT || 3000;
console.log(PORT)

async function start() {
    try {
        await sequelize.authenticate();
        console.log('Database connected');

        // Create missing tables from Sequelize models
        if (process.env.NODE_ENV !== 'production') {
    await sequelize.sync();
    console.log('Database tables synchronized');
}

        await ensureBillingColumns(sequelize);

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Unable to start server:', error);
        process.exit(1);
    }
}

start();