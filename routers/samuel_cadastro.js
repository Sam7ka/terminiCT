//rota cadastro
const express = require("express");
const { Sequelize, DataTypes } = require("sequelize");
const path = require("path");

const Router = express.Router(); //router com "R"maiusculo, caso nao funcione, esse pode ser o culpado
Router.use(express.json());
Router.use(express.urlencoded({ extended: true }));

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(__dirname, "../database.sqlite"),
});

const Cadastro = sequelize.define("Cadastro", {
  Nome: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  Email: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  senha: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

sequelize.sync();
// Serve arquivos estáticos da pasta "site"
Router.use(express.static(path.join(__dirname, "site")));

// (CREATE)
Router.post("/", async (req, res) => {
  try {
    const { Nome, Email, senha } = req.body;
    const novoCadastro = await Cadastro.create({ Nome, Email, senha });
    res.status(201).json(novoCadastro);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

//esse é o read
Router.get("/", async (req, res) => {
  const cadastros = await Cadastro.findAll();
  res.json(cadastros);
});
//update aqui pai
Router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { Nome, Email, senha } = req.body;

    await Cadastro.update({ Nome, Email, senha }, { where: { id } });

    res.json({ message: "Cadastro atualizado com sucesso" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

//delete
Router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await Cadastro.destroy({ where: { id } });
  res.json({ message: "Cadastro deletado" });
});

module.exports = Router;
