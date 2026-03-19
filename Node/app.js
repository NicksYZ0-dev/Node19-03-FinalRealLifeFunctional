const express = require('express');
const cors = require('cors'); 
const app = express();
const authController = require('./AuthController');

app.use(cors()); 
app.use(express.json());

// Rotas
app.post('/login', (req, res) => authController.login(req, res));
app.get('/produtos', (req, res) => res.json(require('./AuthService').listarProdutos()));
app.post('/produtos', (req, res) => authController.cadastrarProduto(req, res));
app.post('/usuarios', (req, res) => authController.cadastrarUsuario(req, res));

app.listen(3000, () => {
    console.log("Servidor Rodando: http://localhost:3000");
});