const readline = require("readline/promises");
const { stdin, stdout } = require("process");
const bcrypt = require("bcryptjs");

const sequelize = require("../config/database");
const Cadastro = require("../models/cadastro");
const Usuario = require("../models/usuario");

async function criarAdm() {
    const rl = readline.createInterface({
        input: stdin,
        output: stdout
    });

    try {
        await sequelize.authenticate();
        await sequelize.sync();

        const adminExistente = await Usuario.findOne({
            where: { tipo: "admin" }
        });

        if (adminExistente) {
            console.log("Já existe um administrador cadastrado.");
            return;
        }

        const nome = (await rl.question("Nome do administrador: ")).trim();
        const email = (await rl.question("E-mail: ")).trim().toLowerCase();
        const senha = await rl.question("Senha: ");

        if (!nome || !email || !senha) {
            console.log("Todos os campos são obrigatórios.");
            return;
        }

        if (senha.length < 8) {
            console.log("A senha precisa ter pelo menos 8 caracteres.");
            return;
        }

        let cadastro = await Cadastro.findOne({
            where: { email }
        });

        if (!cadastro) {
            cadastro = await Cadastro.create({
                nome,
                email
            });
        }

        const contaExistente = await Usuario.findOne({
            where: { cadastroId: cadastro.id }
        });

        if (contaExistente) {
            console.log("Essa pessoa já possui uma conta.");
            return;
        }

        const senhaHash = await bcrypt.hash(senha, 12);

        await Usuario.create({
            senha: senhaHash,
            tipo: "admin",
            cadastroId: cadastro.id
        });

        console.log("Administrador criado com sucesso!");

    } catch (erro) {
        console.error("Erro ao criar administrador:", erro);
    } finally {
        rl.close();
        await sequelize.close();
    }
}

criarAdm();