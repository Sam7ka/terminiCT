//maquina
const express = require("express");
const { Sequelize, DataTypes } = require("sequelize");
const path = require("path");

const router = express.Router();
router.use(express.json());
router.use(express.static(path.join(__dirname, "../public/caio_maquina")));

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

const Maquina = sequelize.define("Maquina", {
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  descricao: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  status: {
    type: DataTypes.STRING,
    defaultValue: "Ativa",
  },

  salaId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
});

Sala.hasMany(Maquina, { foreignKey: "salaId" });
Maquina.belongsTo(Sala, { foreignKey: "salaId" });

router.post("/", async (req, res) => {
  try {
    const maquina = await Maquina.create(req.body);

    res.status(201).json(maquina);
  } catch (erro) {
    res.status(400).json({
      erro: erro.message,
    });
  }
});

router.get("/", async (req, res) => {
  const maquinas = await Maquina.findAll({ include: Sala });
  res.json(maquinas);
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;

  await Maquina.update(
    req.body,

    {
      where: {
        id,
      },
    },
  );

  res.json({
    mensagem: "Máquina atualizada",
  });
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  await Maquina.destroy({
    where: {
      id,
    },
  });

  res.json({
    mensagem: "Máquina removida",
  });
});

async function iniciarServidor() {
  await sequelize.sync();

  const count = await Sala.count();
}
iniciarServidor();
module.exports = router;
