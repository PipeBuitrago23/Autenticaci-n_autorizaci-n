const express = require('express');
const { pool } = require('../db');
const { verifyToken } = require('../middlewares/auth');
const { allowRoles } = require('../middlewares/roles');

const router = express.Router();

router.get('/', verifyToken, allowRoles('administrador', 'docente'), async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM inventarios ORDER BY id DESC');
        res.json(rows);
    } catch (e) {
        res.status(500).json({ error: 'Error al listar inventarios' });
    }
});

router.post('/', verifyToken, allowRoles('administrador'), async (req, res) => {
    try {
        const { nombre, marca_id, tipo_equipo_id, estado_id } = req.body;
        if (!nombre || !marca_id || !tipo_equipo_id || !estado_id) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }
        const q = `INSERT INTO inventarios (nombre, marca_id, tipo_equipo_id, estado_id)
               VALUES ($1, $2, $3, $4) RETURNING *`;
        const { rows } = await pool.query(q, [nombre, marca_id, tipo_equipo_id, estado_id]);
        res.status(201).json(rows[0]);
    } catch (e) {
        res.status(500).json({ error: 'Error al crear inventario' });
    }
});

router.put('/:id', verifyToken, allowRoles('administrador'), async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, marca_id, tipo_equipo_id, estado_id } = req.body;
        const q = `UPDATE inventarios
               SET nombre=$1, marca_id=$2, tipo_equipo_id=$3, estado_id=$4
               WHERE id=$5 RETURNING *`;
        const { rows } = await pool.query(q, [nombre, marca_id, tipo_equipo_id, estado_id, id]);
        if (!rows.length) return res.status(404).json({ error: 'Inventario no encontrado' });
        res.json(rows[0]);
    } catch (e) {
        res.status(500).json({ error: 'Error al actualizar inventario' });
    }
});

router.delete('/:id', verifyToken, allowRoles('administrador'), async (req, res) => {
    try {
        const { id } = req.params;
        const { rowCount } = await pool.query('DELETE FROM inventarios WHERE id=$1', [id]);
        if (!rowCount) return res.status(404).json({ error: 'Inventario no encontrado' });
        res.status(204).send();
    } catch (e) {
        res.status(500).json({ error: 'Error al eliminar inventario' });
    }
});

module.exports = router;