const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const { authenticate, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Crear usuario (solo admin)
router.post('/', authenticate, isAdmin, async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    const validRoles = ['admin', 'user'];
    const userRole = role && validRoles.includes(role) ? role : 'user';

    const hashedPassword = await bcrypt.hash(password, 10);
    const database = db.getDb();

    database.run(
      'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
      [email, hashedPassword, userRole],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'El email ya está registrado' });
          }
          return res.status(500).json({ error: 'Error al crear usuario' });
        }

        res.status(201).json({
          id: this.lastID,
          email,
          role: userRole,
          message: 'Usuario creado exitosamente'
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Listar usuarios (solo admin)
router.get('/', authenticate, isAdmin, (req, res) => {
  const database = db.getDb();
  
  database.all('SELECT id, email, role, created_at FROM users ORDER BY created_at DESC', [], (err, users) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener usuarios' });
    }
    res.json(users);
  });
});

module.exports = router;

