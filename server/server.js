const express = require('express');
const path = require('path');
const crypto = require('crypto');
const { RepositorioClientes } = require('./repositorio');
const { AlmacenArchivo } = require('./almacenes');

const CAMPOS = ['nombre', 'apellido', 'correo', 'direccion', 'telefono', 'puesto', 'rol', 'empresa'];
const ROLES = ['Administrador', 'Operador', 'Consulta'];

function validar(body) {
  const limpio = {};
  for (const c of CAMPOS) limpio[c] = typeof body[c] === 'string' ? body[c].trim() : '';
  const d = body.desempeno === undefined || body.desempeno === '' ? 0 : Number(body.desempeno);
  limpio.desempeno = d;
  const errores = [];
  if (!Number.isFinite(d) || d < 0 || d > 100) errores.push('desempeno debe estar entre 0 y 100');
  for (const c of ['nombre', 'apellido', 'correo', 'rol']) {
    if (!limpio[c]) errores.push(`${c} es obligatorio`);
  }
  if (limpio.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio.correo)) errores.push('correo no es válido');
  if (limpio.rol && !ROLES.includes(limpio.rol)) errores.push('rol no es válido');
  return { limpio, errores };
}

/**
 * @param {string | {leer: Function, escribir: Function}} almacen
 *   Ruta de un archivo JSON (local) o un almacén ya creado (por ejemplo AlmacenS3 en Lambda).
 */
function crearApp(almacen = path.join(__dirname, '..', 'data', 'clientes.json')) {
  const repo = new RepositorioClientes(typeof almacen === 'string' ? new AlmacenArchivo(almacen) : almacen);
  const app = express();
  app.use(express.json());
  const envolver = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

  // Los datos se cargan una vez, antes de la primera petición a la API.
  app.use('/api', (_req, _res, next) => repo.cargar().then(() => next(), next));

  app.get('/api/clientes', (req, res) => res.json(repo.buscar(req.query)));

  app.get('/api/clientes/:id', (req, res) => {
    const c = repo.porId(req.params.id);
    return c ? res.json(c) : res.status(404).json({ error: 'No encontrado' });
  });

  app.post(
    '/api/clientes',
    envolver(async (req, res) => {
      const { limpio, errores } = validar(req.body || {});
      if (errores.length) return res.status(400).json({ errores });
      const nuevo = await repo.agregar({ id: crypto.randomUUID(), ...limpio });
      res.status(201).json(nuevo);
    })
  );

  app.put(
    '/api/clientes/:id',
    envolver(async (req, res) => {
      const { limpio, errores } = validar(req.body || {});
      if (errores.length) return res.status(400).json({ errores });
      const c = await repo.reemplazar(req.params.id, { id: req.params.id, ...limpio });
      return c ? res.json(c) : res.status(404).json({ error: 'No encontrado' });
    })
  );

  app.delete(
    '/api/clientes/:id',
    envolver(async (req, res) => {
      const ok = await repo.borrar(req.params.id);
      return ok ? res.status(204).end() : res.status(404).json({ error: 'No encontrado' });
    })
  );

  app.get('/api/ranking', (req, res) => res.json(repo.extremos(req.query.n)));

  app.get('/api/empresas', (_req, res) => res.json(repo.empresas()));
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  // Sitio compilado. El shell lleva hash en sus archivos: caché larga.
  // El microfrontend no lleva hash: caché corta.
  const dist = path.join(__dirname, '..', 'dist');
  app.use('/mfe', express.static(path.join(dist, 'mfe-empresa', 'browser'), { maxAge: '5m' }));
  app.use(
    express.static(path.join(dist, 'shell', 'browser'), {
      index: false,
      setHeaders: (res, file) => {
        if (/-[A-Z0-9]{8}\.(js|css)$/.test(file)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    })
  );
  app.get(/^\/(?!api|mfe).*/, (_req, res) =>
    res.sendFile(
      'index.html',
      { root: path.join(dist, 'shell', 'browser'), headers: { 'Cache-Control': 'no-cache' } },
      (err) => {
        if (err && !res.headersSent) res.status(404).send('Compila primero: npm run build');
      }
    )
  );

  // Express reconoce el manejador de errores por sus 4 parámetros.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  });
  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  crearApp(process.env.DATA_FILE || undefined).listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}`));
}
module.exports = { crearApp };
