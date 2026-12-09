const express = require("express");
const router = express.Router();

const Maquina = require("../models/maquina");
const Sala = require("../models/sala");

const {
    verificarAutenticacao,
    verificarAdmin
} = require("../middlewares/autenticacao");

// Todas as operações exigem login
router.use(verificarAutenticacao);

// Cadastrar máquina (somente administrador)
router.post("/", verificarAdmin, async (req, res) => {
    try {
        const { nome, descricao, status, salaId } = req.body;

        if (!nome?.trim() || !salaId) {
            return res.status(400).json({
                erro: "Nome e sala são obrigatórios."
            });
        }

        const sala = await Sala.findByPk(salaId);

        if (!sala) {
            return res.status(404).json({
                erro: "Sala não encontrada."
            });
        }

        const maquina = await Maquina.create({
            nome: nome.trim(),
            descricao,
            status,
            salaId
        });

        return res.status(201).json(maquina);

    } catch (erro) {
        console.error("Erro ao cadastrar máquina:", erro);

        return res.status(500).json({
            erro: "Erro ao cadastrar máquina."
        });
    }
});

// Listar máquinas (administrador e funcionário)
router.get("/", async (req, res) => {
    try {
        const maquinas = await Maquina.findAll({
            include: [{
                model: Sala,
                attributes: ["id", "nome"]
            }]
        });

        return res.json(maquinas);

    } catch (erro) {
        console.error("Erro ao listar máquinas:", erro);

        return res.status(500).json({
            erro: "Erro ao listar máquinas."
        });
    }
});

// Atualizar máquina (somente administrador)
router.put("/:id", verificarAdmin, async (req, res) => {
    try {
        const { nome, descricao, status, salaId } = req.body;

        const maquina = await Maquina.findByPk(req.params.id);

        if (!maquina) {
            return res.status(404).json({
                erro: "Máquina não encontrada."
            });
        }

        if (nome !== undefined && !nome.trim()) {
            return res.status(400).json({
                erro: "O nome não pode ficar vazio."
            });
        }

        if (salaId !== undefined) {
            const sala = await Sala.findByPk(salaId);

            if (!sala) {
                return res.status(404).json({
                    erro: "Sala não encontrada."
                });
            }
        }

        await maquina.update({
            ...(nome !== undefined && { nome: nome.trim() }),
            ...(descricao !== undefined && { descricao }),
            ...(status !== undefined && { status }),
            ...(salaId !== undefined && { salaId })
        });

        return res.json(maquina);

    } catch (erro) {
        console.error("Erro ao atualizar máquina:", erro);

        return res.status(500).json({
            erro: "Erro ao atualizar máquina."
        });
    }
});

// Excluir máquina (somente administrador)
router.delete("/:id", verificarAdmin, async (req, res) => {
    try {
        const maquina = await Maquina.findByPk(req.params.id);

        if (!maquina) {
            return res.status(404).json({
                erro: "Máquina não encontrada."
            });
        }

        await maquina.destroy();

        return res.json({
            mensagem: "Máquina excluída com sucesso."
        });

    } catch (erro) {
        console.error("Erro ao excluir máquina:", erro);

        return res.status(500).json({
            erro: "Erro ao excluir máquina."
        });
    }
});

module.exports = router;