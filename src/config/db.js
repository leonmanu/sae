const mongoose = require('mongoose');
require('dotenv').config();

const conectarDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Conectado');
    } catch (error) {
        console.error('❌ Error de conexión:', error.message);
        throw error;
    }
};

module.exports = conectarDB;