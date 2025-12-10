require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRouter = require('./routes/auth');
const usuariosRouter = require('./routes/usuarios');
const inventariosRouter = require('./routes/inventarios');
const estadosRouter = require('./routes/estados');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', authRouter);
app.use('/usuarios', usuariosRouter);
app.use('/inventarios', inventariosRouter);
app.use('/estados', estadosRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API escuchando en puerto ${port}`));