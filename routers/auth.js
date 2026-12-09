const express = require("express");
const bcrypt = require("bcryptjs");

const Usuario = require("../models/usuario");
const Cadastro = require("../models/cadastro");

const router = express.Router();

// Login
router.post("/login", async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (
            typeof email !== "string" ||
            !email.trim() ||
            typeof senha !== "string" ||
            !senha
        ) {
            return res.status(400).json({
                erro: "Informe o e-mail e a senha."
            });
        }

        const cadastro = await Cadastro.findOne({
            where: {
                email: email.trim().toLowerCase()
            }
        });

        if (!cadastro) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        const usuario = await Usuario.findOne({
            where: {
                cadastroId: cadastro.id
            }
        });

        if (!usuario) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        req.session.regenerate((erro) => {
            if (erro) {
                console.error("Erro ao renovar sessão:", erro);

                return res.status(500).json({
                    erro: "Erro ao iniciar sessão."
                });
            }

            req.session.usuario = {
                id: usuario.id,
                cadastroId: cadastro.id,
                nome: cadastro.nome,
                email: cadastro.email,
                tipo: usuario.tipo
            };

            req.session.save((erro) => {
                if (erro) {
                    console.error("Erro ao salvar sessão:", erro);

                    return res.status(500).json({
                        erro: "Erro ao salvar sessão."
                    });
                }

                return res.json({
                    mensagem: "Login realizado com sucesso!",
                    usuario: req.session.usuario
                });
            });
        });

    } catch (erro) {
        console.error("Erro no login:", erro);

        return res.status(500).json({
            erro: "Erro interno ao realizar login."
        });
    }
});

// Verificar usuário conectado
router.get("/me", (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).json({
            erro: "Usuário não autenticado."
        });
    }

    return res.json({
        usuario: req.session.usuario
    });
});

// Logout
router.post("/logout", (req, res) => {
    req.session.destroy((erro) => {
        if (erro) {
            return res.status(500).json({
                erro: "Não foi possível encerrar a sessão."
            });
        }

        res.clearCookie("connect.sid");

        return res.json({
            mensagem: "Logout realizado com sucesso!"
        });
    });
});

module.exports = router;