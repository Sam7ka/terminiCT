const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const Cadastro = require("./cadastro");

const Usuario = sequelize.define("Usuario", {
    senha: {
        type: DataTypes.STRING,
        allowNull: false
    },

    tipo: {
        type: DataTypes.ENUM("admin", "funcionario"),
        allowNull: false,
        defaultValue: "funcionario"
    },

    cadastroId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true
    }
}, {
    tableName: "Usuarios",
    timestamps: false
});

Cadastro.hasOne(Usuario, { foreignKey: "cadastroId" });
Usuario.belongsTo(Cadastro, { foreignKey: "cadastroId" });

module.exports = Usuario;