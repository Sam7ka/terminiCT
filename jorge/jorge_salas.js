//rota salas
const express = require("express");
const { Sequelize, DataTypes } = require("sequelize");
const path = require("path");

const router = express.Router();
router.use(express.json());

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(__dirname, "../database.sqlite"),
});

const Sala = sequelize.define("Sala", {
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

sequelize
  .sync()
  .then(() => console.log("Banco de dados SQLite sincronizado com sucesso."))
  .catch((err) => console.error("Erro ao sincronizar o banco:", err));

//CRUD
router.use(express.static(path.join(__dirname, "site")));
// 1. CREATE
router.post("/", async (req, res) => {
  try {
    const { nome } = req.body;
    const novaSala = await Sala.create({ nome });
    res.status(201).json(novaSala);
  } catch (error) {
    res.status(400).json({ erro: "Erro ao criar sala." });
  }
});

// 2. READ
router.get("/", async (req, res) => {
  try {
    const salas = await Sala.findAll();
    res.json(salas);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao buscar salas." });
  }
});

// 3. UPDATE
router.put("/:id", async (req, res) => {
  try {
    const { nome } = req.body;
    await Sala.update({ nome }, { where: { id: req.params.id } });
    res.json({ mensagem: "Sala atualizada com sucesso!" });
  } catch (error) {
    res.status(400).json({ erro: "Erro ao atualizar sala." });
  }
});

// 4. DELETE
router.delete("/:id", async (req, res) => {
  try {
    await Sala.destroy({ where: { id: req.params.id } });
    res.json({ mensagem: "Sala deletada com sucesso!" });
  } catch (error) {
    res.status(500).json({ erro: "Erro ao deletar sala." });
  }
});

module.exports = router;
