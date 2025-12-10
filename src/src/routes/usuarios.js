const express = require('express');
const bcrypt = require('bcrypt');
const { pool } = require('../db');
const { verifyToken } = require('../middlewares/auth');
const { allowRoles } = require('../middlewares/roles');

const router = express.Router();

router.post('/', verifyToken, allowRoles('administrador'), async (req, res) => {
    try {
        const { nombre, email, password, role = 'docente' } = req.body;
        if (!nombre || !email || !password) {
            return res.status(400).json({ error: 'nombre, email y password son obligatorios' });
        }
        if (!['administrador', 'docente'].includes(role)) {
            return res.status(400).json({ error: 'Rol inválido' });
        }

        const rounds = Number(process.env.BCRYPT_SALT_ROUNDS || 10);
        const passwordHash = await bcrypt.hash(password, rounds);

        const q = `INSERT INTO usuarios (nombre, email, password_hash, role)
               VALUES ($1, $2, $3, $4) RETURNING id, nombre, email, role`;
        const { rows } = await pool.query(q, [nombre, email, passwordHash, role]);
        res.status(201).json(rows[0]);
    } catch (e) {
        if (e.code === '23505') return res.status(409).json({ error: 'Email ya registrado' });
        res.status(500).json({ error: 'Error al crear usuario' });
    }
});

module.exports = router;