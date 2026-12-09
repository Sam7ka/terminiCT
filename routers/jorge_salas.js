const express = require("express");
const router = express.Router();

const Sala = require("../models/sala");

const {
    verificarAutenticacao,
    verificarAdmin
} = require("../middlewares/autenticacao");

// Todas as operações exigem login
router.use(verificarAutenticacao);

// Cadastrar sala (somente administrador)
router.post("/", verificarAdmin, async (req, res) => {
    try {
        const { nome } = req.body;

        if (!nome?.trim()) {
            return res.status(400).json({
                erro: "O nome da sala é obrigatório."
            });
        }

        const sala = await Sala.create({
            nome: nome.trim()
        });

        return res.status(201).json(sala);

    } catch (erro) {
        console.error("Erro ao cadastrar sala:", erro);

        return res.status(500).json({
            erro: "Erro ao cadastrar sala."
        });
    }
});

// Listar salas (administrador e funcionário)
router.get("/", async (req, res) => {
    try {
        const salas = await Sala.findAll();

        return res.json(salas);

    } catch (erro) {
        console.error("Erro ao listar salas:", erro);

        return res.status(500).json({
            erro: "Erro ao listar salas."
        });
    }
});

// Atualizar sala (somente administrador)
router.put("/:id", verificarAdmin, async (req, res) => {
    try {
        const { nome } = req.body;

        if (!nome?.trim()) {
            return res.status(400).json({
                erro: "O nome da sala é obrigatório."
            });
        }

        const sala = await Sala.findByPk(req.params.id);

        if (!sala) {
            return res.status(404).json({
                erro: "Sala não encontrada."
            });
        }

        await sala.update({
            nome: nome.trim()
        });

        return res.json(sala);

    } catch (erro) {
        console.error("Erro ao atualizar sala:", erro);

        return res.status(500).json({
            erro: "Erro ao atualizar sala."
        });
    }
});

// Excluir sala (somente administrador)
router.delete("/:id", verificarAdmin, async (req, res) => {
    try {
        const sala = await Sala.findByPk(req.params.id);

        if (!sala) {
            return res.status(404).json({
                erro: "Sala não encontrada."
            });
        }

        await sala.destroy();

        return res.json({
            mensagem: "Sala excluída com sucesso."
        });

    } catch (erro) {
        console.error("Erro ao excluir sala:", erro);

        return res.status(500).json({
            erro: "Erro ao excluir sala."
        });
    }
});

module.exports = router;