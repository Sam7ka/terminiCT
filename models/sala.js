const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Sala = sequelize.define("Sala", {
    nome: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: "Salas",
    timestamps: true
});

module.exports = Sala;