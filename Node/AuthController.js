const authService = require('./AuthService');

class AuthController {
    // LOGIN: Agora espera a resposta do AuthService (que olha banco ou lista)
    async login(req, res) {
        const { Login, Senha } = req.body;
        try {
            const user = await authService.validarLogin(Login, Senha);
            if (user) {
                res.status(200).json({ sucesso: true, token: "token-sessao", redirect: user.tela });
            } else {
                res.status(401).json({ sucesso: false, mensagem: "Erro no login" });
            }
        } catch (error) {
            res.status(500).json({ sucesso: false, mensagem: "Erro interno" });
        }
    }

    // MANTIDO: Cadastro de Produto
    cadastrarProduto(req, res) {
        const dados = { nome: req.body.Nome, preco: req.body.Preco, quantidade: req.body.Quantidade };
        const resultado = authService.adicionarProduto(dados);
        res.status(201).json(resultado);
    }

    // ADICIONADO: Cadastro de Usuário
    async cadastrarUsuario(req, res) {
        try {
            const dados = { nome: req.body.Nome, senha: req.body.Senha, perfil: req.body.Perfil };
            const resultado = await authService.adicionarUsuarioBanco(dados);
            res.status(201).json(resultado);
        } catch (error) {
            res.status(500).json({ sucesso: false });
        }
    }
}
module.exports = new AuthController();