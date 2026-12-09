const express = require("express");
const router = express.Router();

const Cadastro = require("../models/cadastro");
const { verificarAdmin } = require("../middlewares/autenticacao");

// Todas as operações deste CRUD exigem administrador
router.use(verificarAdmin);

// Cadastrar pessoa
router.post("/", async (req, res) => {
    try {
        const { nome, email } = req.body;

        if (
            typeof nome !== "string" ||
            !nome.trim() ||
            typeof email !== "string" ||
            !email.trim()
        ) {
            return res.status(400).json({
                erro: "Nome e e-mail são obrigatórios."
            });
        }

        const cadastro = await Cadastro.create({
            nome: nome.trim(),
            email: email.trim().toLowerCase()
        });

        return res.status(201).json(cadastro);

    } catch (erro) {
        if (erro.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                erro: "Este e-mail já está cadastrado."
            });
        }

        console.error("Erro ao cadastrar pessoa:", erro);

        return res.status(500).json({
            erro: "Erro ao cadastrar pessoa."
        });
    }
});

// Listar pessoas
router.get("/", async (req, res) => {
    try {
        const cadastros = await Cadastro.findAll();

        return res.json(cadastros);

    } catch (erro) {
        console.error("Erro ao listar pessoas:", erro);

        return res.status(500).json({
            erro: "Erro ao listar pessoas."
        });
    }
});

// Atualizar pessoa
router.put("/:id", async (req, res) => {
    try {
        const { nome, email } = req.body;

        const cadastro = await Cadastro.findByPk(req.params.id);

        if (!cadastro) {
            return res.status(404).json({
                erro: "Pessoa não encontrada."
            });
        }

        const dadosAtualizados = {};

        if (nome !== undefined) {
            if (typeof nome !== "string" || !nome.trim()) {
                return res.status(400).json({
                    erro: "O nome não pode ficar vazio."
                });
            }

            dadosAtualizados.nome = nome.trim();
        }

        if (email !== undefined) {
            if (typeof email !== "string" || !email.trim()) {
                return res.status(400).json({
                    erro: "O e-mail não pode ficar vazio."
                });
            }

            dadosAtualizados.email = email.trim().toLowerCase();
        }

        if (Object.keys(dadosAtualizados).length === 0) {
            return res.status(400).json({
                erro: "Informe pelo menos um campo para atualizar."
            });
        }

        await cadastro.update(dadosAtualizados);

        return res.json(cadastro);

    } catch (erro) {
        if (erro.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                erro: "Este e-mail já está cadastrado."
            });
        }

        console.error("Erro ao atualizar pessoa:", erro);

        return res.status(500).json({
            erro: "Erro ao atualizar pessoa."
        });
    }
});

// Excluir pessoa
router.delete("/:id", async (req, res) => {
    try {
        const cadastro = await Cadastro.findByPk(req.params.id);

        if (!cadastro) {
            return res.status(404).json({
                erro: "Pessoa não encontrada."
            });
        }

        await cadastro.destroy();

        return res.json({
            mensagem: "Pessoa excluída com sucesso."
        });

    } catch (erro) {
        console.error("Erro ao excluir pessoa:", erro);

        return res.status(500).json({
            erro: "Erro ao excluir pessoa."
        });
    }
});

module.exports = router;