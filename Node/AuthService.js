const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

class AuthService {
    constructor() {
        this.filePath = path.join(__dirname, 'produtos.json');
        
        // 1. MANTIDO: Sua lista original para garantir que o login não pare
        this.usuarios = [
            { username: "admin", password: "admin", tela: "cadastrar_produtos" }
        ];
        
        // 2. MANTIDO: Configuração do banco
        this.dbConfig = {
            host: 'localhost',
            user: 'root',
            password: 'senac', 
            database: 'SystemDB'
        };

        this.produtos = this.carregarDoArquivo();
    }

    // FUNÇÃO DE LOGIN AJUSTADA: Tenta no Banco, se não achar, olha na lista fixa
    async validarLogin(user, senha) {
        let connection;
        try {
            // Tenta buscar no MySQL primeiro
            connection = await mysql.createConnection(this.dbConfig);
            const [rows] = await connection.execute(
                "SELECT nome, perfil FROM usuario WHERE nome = ? AND senha = ?",
                [user, senha]
            );
            
            if (rows.length > 0) {
                const u = rows[0];
                return { username: u.nome, tela: u.perfil === "Admin" ? "cadastrar_produtos" : "vendas" };
            }
        } catch (error) {
            console.log("Aviso: Banco de dados inacessível, tentando lista local...");
        } finally {
            if (connection) await connection.end();
        }

        // Se não funcionou o banco, usa a sua lista fixa (admin/admin)
        return this.usuarios.find(u => u.username === user && u.password === senha);
    }

    // ADICIONADO: Cadastro no banco
    async adicionarUsuarioBanco(dados) {
        let connection;
        try {
            connection = await mysql.createConnection(this.dbConfig);
            const sql = "INSERT INTO usuario (nome, senha, perfil) VALUES (?, ?, ?)";
            await connection.execute(sql, [dados.nome, dados.senha, dados.perfil]);
            return { sucesso: true };
        } finally {
            if (connection) await connection.end();
        }
    }

    // MANTIDAS TODAS AS SUAS FUNÇÕES DE PRODUTOS IGUAIS
    carregarDoArquivo() {
        if (fs.existsSync(this.filePath)) {
            return JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
        }
        return [{ id: 1, nome: "Café Expresso", preco: 5.50, quantidade: 10 }];
    }

    salvarNoArquivo() {
        fs.writeFileSync(this.filePath, JSON.stringify(this.produtos, null, 2));
    }

    listarProdutos() { return this.produtos; }

    adicionarProduto(p) {
        const novo = {
            id: this.produtos.length > 0 ? Math.max(...this.produtos.map(pr => pr.id)) + 1 : 1,
            nome: p.nome,
            preco: parseFloat(p.preco) || 0,
            quantidade: parseInt(p.quantidade) || 0
        };
        this.produtos.push(novo);
        this.salvarNoArquivo();
        return { sucesso: true };
    }
}
module.exports = new AuthService();