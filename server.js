const express = require("express");
const path = require("path");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);

const sequelize = require("./config/database");

// Carregar modelos
require("./models/cadastro");
require("./models/usuario");

const Sala = require("./models/sala");
const Maquina = require("./models/maquina");

// Associação entre salas e máquinas
Sala.hasMany(Maquina, { foreignKey: "salaId" });
Maquina.belongsTo(Sala, { foreignKey: "salaId" });

const app = express();

// Interpretar dados enviados pelo navegador
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuração das sessões
app.use(session({
    store: new SQLiteStore({
        db: "sessions.sqlite",
        dir: __dirname
    }),
    secret: process.env.SESSION_SECRET || "terminiCT",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 8,
        sameSite: "lax",
        secure: false
    }
}));

// Página inicial
app.get("/", (req, res) => {
    if (!req.session.usuario) {
        return res.redirect("/teste-login.html");
    }

    return res.redirect("/index.html");
});

// Proteger páginas HTML
app.use((req, res, next) => {
    const caminho = req.path.toLowerCase();

    // A página de login continua pública
    if (caminho === "/teste-login.html") {
        return next();
    }

    // Todas as outras páginas HTML exigem autenticação
    if (caminho.endsWith(".html") && !req.session.usuario) {
        return res.redirect("/teste-login.html");
    }

    // Somente administradores podem acessar Cadastros
    if (
        caminho === "/samuel_cadastro.html" &&
        req.session.usuario.tipo !== "admin"
    ) {
        return res.redirect("/index.html");
    }

    next();
});

// Disponibilizar arquivos públicos
app.use(express.static(path.join(__dirname, "public"), {
    index: false
}));

// Rotas dos CRUDs
app.use("/salas", require("./routers/jorge_salas"));
app.use("/usuario", require("./routers/samuel_cadastro"));
app.use("/usuarios", require("./routers/usuarios"));
app.use("/api/maquinas", require("./routers/caio_maquina"));

// Rota de autenticação
app.use("/auth", require("./routers/auth"));

// Iniciar servidor após conectar e sincronizar o banco
const PORT = 3000;

async function iniciarServidor() {
    try {
        await sequelize.authenticate();
        console.log("Conexão com o banco estabelecida.");

        await sequelize.sync();
        console.log("Tabelas sincronizadas.");

        app.listen(PORT, () => {
            console.log(`Servidor TerminiCT rodando em http://localhost:${PORT}`);
        });

    } catch (erro) {
        console.error("Erro ao iniciar o servidor:", erro);
    }
}

iniciarServidor();