const sequelize = require("../config/database");
const Usuario = require("../models/usuario");
const Cadastro = require("../models/cadastro");

async function verificarAdm() {
    try {
        await sequelize.authenticate();

        const admin = await Usuario.findOne({
            where: { tipo: "admin" },
            include: [{
                model: Cadastro
            }]
        });

        if (!admin) {
            console.log("Nenhum administrador encontrado.");
            return;
        }

        console.log("Administrador encontrado!");
        console.log({
            id: admin.id,
            tipo: admin.tipo,
            cadastro: admin.Cadastro
                ? {
                    nome: admin.Cadastro.nome,
                    email: admin.Cadastro.email
                }
                : null
        });

    } catch (erro) {
        console.error("Erro ao verificar administrador:", erro);
    } finally {
        await sequelize.close();
    }
}

verificarAdm();