const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Maquina = sequelize.define("Maquina", {
    nome: {
        type: DataTypes.STRING,
        allowNull: false
    },

    descricao: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    status: {
        type: DataTypes.STRING,
        defaultValue: "Ativa"
    },

    salaId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: "Maquinas",
    timestamps: true
});

module.exports = Maquina;