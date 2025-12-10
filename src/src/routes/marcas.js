const express = require('express');
const { pool } = require('../db');
const { verifyToken } = require('../middlewares/auth');
const { allowRoles } = require('../middlewares/roles');

const router = express.Router();

router.get('/', verifyToken, allowRoles('administrador'), async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM estados_equipo ORDER BY id');
        res.json(rows);
    } catch (e) {
        res.status(500).json({ error: 'Error al listar' });
    }
});

router.post('/', verifyToken, allowRoles('administrador'), async (req, res) => {
    try {
        const { nombre } = req.body;
        if (!nombre) return res.status(400).json({ error: 'nombre es obligatorio' });
        const { rows } = await pool.query(
            'INSERT INTO estados_equipo (nombre) VALUES ($1) RETURNING *', [nombre]
        );
        res.status(201).json(rows[0]);
    } catch (e) {
        res.status(500).json({ error: 'Error al crear' });
    }
});

module.exports = router;