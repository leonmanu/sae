const express = require('express');
const path = require('path'); // Módulo nativo de Node para manejar rutas
const app = express();
const mongoose = require('mongoose');
require('dotenv').config(); // Para leer el archivo .env

mongoose.connect('mongodb+srv://admin:Gusanito1@sae.pjljr1g.mongodb.net/maindb?retryWrites=true&w=majority')
    .then(() => console.log('✅ MongoDB Conectado'))
    .catch((error) => console.log('❌ Error de conexión:', error.message));

// Configuración del motor de plantillas EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views')); // Indica que las vistas estarán en la carpeta /views

// Middleware para archivos estáticos (CSS, imágenes)
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Ruta de inicio que renderiza el archivo index.ejs
app.get('/', (req, res) => {
    // Aquí puedes pasar datos a la vista
    const datos = {
        titulo: "Panel de Administración",
        usuario: "Admin",
        estudiantesCount: 0 // Luego esto vendrá de MongoDB
    };
    res.render('index', datos); 
});

module.exports = app;