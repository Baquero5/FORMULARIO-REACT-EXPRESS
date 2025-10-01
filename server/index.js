// server/index.js
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('./data.db'); // archivo SQLite

app.use(cors());
app.use(express.json());

// Crear tabla si no existe
db.prepare(`
  CREATE TABLE IF NOT EXISTS personas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dni TEXT UNIQUE,
    nombres TEXT,
    apellidos TEXT,
    fecha_nac TEXT,
    genero TEXT,
    ciudad TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).run();

/* Helper validations */
function validarCampos(body) {
  const { dni, nombres, apellidos, fecha_nac, genero, ciudad } = body;
  const errors = {};
  if (!dni || !/^\d{7,10}$/.test(dni)) errors.dni = 'DNI inválido (solo números, 7 a 10 dígitos).';
  if (!nombres || nombres.trim().length < 2) errors.nombres = 'Nombres requeridos.';
  if (!apellidos || apellidos.trim().length < 2) errors.apellidos = 'Apellidos requeridos.';
  if (!fecha_nac || isNaN(Date.parse(fecha_nac))) errors.fecha_nac = 'Fecha inválida.';
  if (!genero) errors.genero = 'Género requerido.';
  if (!ciudad) errors.ciudad = 'Ciudad requerida.';
  return errors;
}


// Listar todas las personas
app.get('/api/personas', (req, res) => {
  const rows = db.prepare('SELECT * FROM personas ORDER BY created_at DESC').all();
  res.json(rows);
});

// Obtener persona por id
app.get('/api/personas/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM personas WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'No encontrado' });
  res.json(row);
});

// Comprobar si DNI existe (útil para validación dinámica en cliente)
// acepta ?dni=XXX&ignoreId=123 (ignoreId cuando editas para no contar el propio)
app.get('/api/check-dni', (req, res) => {
  const { dni, ignoreId } = req.query;
  if (!dni) return res.json({ exists: false });
  const row = db.prepare('SELECT id FROM personas WHERE dni = ?').get(dni);
  const exists = !!row && (!ignoreId || Number(ignoreId) !== row.id);
  res.json({ exists });
});

// Crear persona
app.post('/api/personas', (req, res) => {
  const data = req.body;
  const errors = validarCampos(data);
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  // verificar dni duplicado
  const exists = db.prepare('SELECT id FROM personas WHERE dni = ?').get(data.dni);
  if (exists) return res.status(400).json({ errors: { dni: 'DNI ya registrado' } });

  const stmt = db.prepare(`INSERT INTO personas (dni, nombres, apellidos, fecha_nac, genero, ciudad) VALUES (?, ?, ?, ?, ?, ?)`);
  const info = stmt.run(data.dni, data.nombres, data.apellidos, data.fecha_nac, data.genero, data.ciudad);
  const nueva = db.prepare('SELECT * FROM personas WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(nueva);
});

// Actualizar persona
app.put('/api/personas/:id', (req, res) => {
  const id = req.params.id;
  const data = req.body;
  const errors = validarCampos(data);
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  // verificar si existe otra persona con el mismo DNI
  const row = db.prepare('SELECT id FROM personas WHERE dni = ?').get(data.dni);
  if (row && row.id !== Number(id)) return res.status(400).json({ errors: { dni: 'DNI ya registrado por otra persona' } });

  const stmt = db.prepare(`UPDATE personas SET dni=?, nombres=?, apellidos=?, fecha_nac=?, genero=?, ciudad=? WHERE id=?`);
  stmt.run(data.dni, data.nombres, data.apellidos, data.fecha_nac, data.genero, data.ciudad, id);

  const updated = db.prepare('SELECT * FROM personas WHERE id = ?').get(id);
  res.json(updated);
});

// Eliminar persona
app.delete('/api/personas/:id', (req, res) => {
  const id = req.params.id;
  db.prepare('DELETE FROM personas WHERE id = ?').run(id);
  res.json({ success: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server escuchando en http://localhost:${PORT}`));
