const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, '..', 'data', 'clientes.json');
const CAMPOS = ['nombre', 'apellido', 'correo', 'direccion', 'telefono', 'puesto', 'rol', 'empresa'];
const ROLES = ['Administrador', 'Operador', 'Consulta'];

const app = express();
app.use(express.json());

const leer = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const guardar = (datos) => fs.writeFileSync(DATA_FILE, JSON.stringify(datos, null, 2) + '\n');

function validar(body) {
  const limpio = {};
  for (const c of CAMPOS) limpio[c] = typeof body[c] === 'string' ? body[c].trim() : '';
  const errores = [];
  for (const c of ['nombre', 'apellido', 'correo', 'rol']) {
    if (!limpio[c]) errores.push(`${c} es obligatorio`);
  }
  if (limpio.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio.correo)) errores.push('correo no es válido');
  if (limpio.rol && !ROLES.includes(limpio.rol)) errores.push('rol no es válido');
  return { limpio, errores };
}

app.get('/api/clientes', (_req, res) => res.json(leer()));

app.get('/api/clientes/:id', (req, res) => {
  const c = leer().find((x) => x.id === req.params.id);
  return c ? res.json(c) : res.status(404).json({ error: 'No encontrado' });
});

app.post('/api/clientes', (req, res) => {
  const { limpio, errores } = validar(req.body || {});
  if (errores.length) return res.status(400).json({ errores });
  const datos = leer();
  const nuevo = { id: crypto.randomUUID(), ...limpio };
  datos.push(nuevo);
  guardar(datos);
  res.status(201).json(nuevo);
});

app.put('/api/clientes/:id', (req, res) => {
  const { limpio, errores } = validar(req.body || {});
  if (errores.length) return res.status(400).json({ errores });
  const datos = leer();
  const i = datos.findIndex((x) => x.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'No encontrado' });
  datos[i] = { id: datos[i].id, ...limpio };
  guardar(datos);
  res.json(datos[i]);
});

app.delete('/api/clientes/:id', (req, res) => {
  const datos = leer();
  const resto = datos.filter((x) => x.id !== req.params.id);
  if (resto.length === datos.length) return res.status(404).json({ error: 'No encontrado' });
  guardar(resto);
  res.status(204).end();
});

app.get('/api/empresas', (_req, res) => {
  const set = new Set(leer().map((c) => c.empresa).filter(Boolean));
  res.json([...set].sort());
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Microfrontend (Angular Elements) y shell compilados
const dist = path.join(__dirname, '..', 'dist');
app.use('/mfe', express.static(path.join(dist, 'mfe-empresa', 'browser')));
app.use(express.static(path.join(dist, 'shell', 'browser')));
app.get(/^\/(?!api|mfe).*/, (_req, res) =>
  res.sendFile('index.html', { root: path.join(dist, 'shell', 'browser') })
);

if (require.main === module) {
  app.listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}`));
}
module.exports = app;
