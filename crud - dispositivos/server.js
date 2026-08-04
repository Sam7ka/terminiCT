const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'site')));

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite'
});



const Sala = sequelize.define('Sala', {

    nome: {
        type: DataTypes.STRING,
        allowNull: false
    }

});


const Maquina = sequelize.define('Maquina', {

    nome: {
        type: DataTypes.STRING,
        allowNull: false
    },

    descricao: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    status: {
        type: DataTypes.STRING,
        defaultValue: 'Ativa'
    },

    salaId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }

});

Sala.hasMany(Maquina);
Maquina.belongsTo(Sala);


app.post('/api/maquinas', async (req, res) => {

    try {

        const maquina = await Maquina.create(req.body);

        res.status(201).json(maquina);

    } catch (erro) {

        res.status(400).json({
            erro: erro.message
        });

    }

});


app.get('/api/maquinas', async (req, res) => {

    const maquinas = await Maquina.findAll();

    res.json(maquinas);

});


app.put('/api/maquinas/:id', async (req, res) => {

    const { id } = req.params;

    await Maquina.update(

        req.body,

        {
            where: {
                id
            }
        }

    );


    res.json({
        mensagem: 'Máquina atualizada'
    });

});


app.delete('/api/maquinas/:id', async (req, res) => {

    const { id } = req.params;


    await Maquina.destroy({

        where: {
            id
        }

    });


    res.json({
        mensagem: 'Máquina removida'
    });

});


async function iniciarServidor(){

    await sequelize.sync();


    await Sala.bulkCreate([
        {nome:"Laboratório 1"},
        {nome:"Sala dos Professores"},
        {nome:"Biblioteca"}
    ]);


    app.listen(3000, () => {

        console.log(
            "Servidor rodando em http://localhost:3000"
        );

    });

}


iniciarServidor();