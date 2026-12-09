const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Cadastro = sequelize.define("Cadastro", {
    nome: {
        type: DataTypes.STRING,
        allowNull: false
    },

    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    }
}, {
    tableName: "Cadastros",
    timestamps: false
});

module.exports = Cadastro;