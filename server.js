const express = require("express");
const path = require("path");

const app = express();

// negócio do json
app.use(express.json());

// São os arquivos da pasta do html
app.use(express.static(path.join(__dirname, "public")));

// essas são as de cada um, cada um com seu nome e sua função
app.use("/salas", require("./routers/jorge_salas"));
app.use("/usuario", require("./routers/samuel_cadastro"));
app.use("/api/maquinas", require("./routers/caio_maquina"));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor TerminiCT V0.1 rodando em http://localhost:${PORT}`);
});
