const express = require("express");
const bcrypt = require("bcryptjs");

const router = express.Router();

const Usuario = require("../models/usuario");
const Cadastro = require("../models/cadastro");

const { verificarAdmin } = require("../middlewares/autenticacao");

// Todas as operações exigem administrador
router.use(verificarAdmin);

// Listar contas existentes
router.get("/", async (req, res) => {
    try {
        const usuarios = await Usuario.findAll({
            attributes: ["id", "tipo", "cadastroId"],
            include: [{
                model: Cadastro,
                attributes: ["id", "nome", "email"]
            }]
        });

        return res.json(usuarios);

    } catch (erro) {
        console.error("Erro ao listar usuários:", erro);

        return res.status(500).json({
            erro: "Erro ao listar usuários."
        });
    }
});

// Criar conta para uma pessoa cadastrada
router.post("/", async (req, res) => {
    try {
        const { cadastroId, senha, tipo } = req.body;

        if (!cadastroId || !senha || !tipo) {
            return res.status(400).json({
                erro: "Informe a pessoa, a senha e o tipo de conta."
            });
        }

        if (!Number.isInteger(Number(cadastroId)) || Number(cadastroId) <= 0) {
            return res.status(400).json({
                erro: "Identificador de pessoa inválido."
            });
        }

        if (typeof senha !== "string" || senha.length < 8) {
            return res.status(400).json({
                erro: "A senha precisa ter pelo menos 8 caracteres."
            });
        }

        if (!["admin", "funcionario"].includes(tipo)) {
            return res.status(400).json({
                erro: "Tipo de usuário inválido."
            });
        }

        const cadastro = await Cadastro.findByPk(cadastroId);

        if (!cadastro) {
            return res.status(404).json({
                erro: "Pessoa não encontrada."
            });
        }

        const contaExistente = await Usuario.findOne({
            where: { cadastroId }
        });

        if (contaExistente) {
            return res.status(409).json({
                erro: "Essa pessoa já possui uma conta."
            });
        }

        const senhaHash = await bcrypt.hash(senha, 12);

        const usuario = await Usuario.create({
            cadastroId,
            senha: senhaHash,
            tipo
        });

        return res.status(201).json({
            mensagem: "Conta criada com sucesso!",
            usuario: {
                id: usuario.id,
                cadastroId: usuario.cadastroId,
                tipo: usuario.tipo
            }
        });

    } catch (erro) {
        console.error("Erro ao criar conta:", erro);

        return res.status(500).json({
            erro: "Erro ao criar conta."
        });
    }
});

// Editar conta
router.put("/:id", async (req, res) => {
    try {
        const { senha, tipo } = req.body;

        const usuario = await Usuario.findByPk(req.params.id);

        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado."
            });
        }

        // Impedir alteração do próprio tipo de conta
        if (
            usuario.id === req.session.usuario.id &&
            tipo !== undefined &&
            tipo !== "admin"
        ) {
            return res.status(403).json({
                erro: "Você não pode remover seu próprio acesso de administrador."
            });
        }

        if (tipo !== undefined) {
            if (!["admin", "funcionario"].includes(tipo)) {
                return res.status(400).json({
                    erro: "Tipo de usuário inválido."
                });
            }

            usuario.tipo = tipo;
        }

        if (senha !== undefined) {
            if (typeof senha !== "string" || senha.length < 8) {
                return res.status(400).json({
                    erro: "A senha precisa ter pelo menos 8 caracteres."
                });
            }

            usuario.senha = await bcrypt.hash(senha, 12);
        }

        if (tipo === undefined && senha === undefined) {
            return res.status(400).json({
                erro: "Informe a senha ou o tipo para atualizar."
            });
        }

        await usuario.save();

        return res.json({
            mensagem: "Usuário atualizado com sucesso."
        });

    } catch (erro) {
        console.error("Erro ao atualizar usuário:", erro);

        return res.status(500).json({
            erro: "Erro ao atualizar usuário."
        });
    }
});

// Excluir conta
router.delete("/:id", async (req, res) => {
    try {
        const usuario = await Usuario.findByPk(req.params.id);

        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado."
            });
        }

        // Impedir exclusão da própria conta
        if (usuario.id === req.session.usuario.id) {
            return res.status(403).json({
                erro: "Você não pode excluir sua própria conta."
            });
        }

        await usuario.destroy();

        return res.json({
            mensagem: "Conta excluída com sucesso."
        });

    } catch (erro) {
        console.error("Erro ao excluir usuário:", erro);

        return res.status(500).json({
            erro: "Erro ao excluir conta."
        });
    }
});

module.exports = router;