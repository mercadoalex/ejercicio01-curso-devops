// Prueba rápida de la API: node server/prueba.js (usa un puerto libre y no deja procesos)
const app = require('./server');
const srv = app.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${srv.address().port}`;
  const j = { 'content-type': 'application/json' };
  try {
    console.log('empresas', await (await fetch(base + '/api/empresas')).json());
    const malo = await fetch(base + '/api/clientes', { method: 'POST', headers: j, body: JSON.stringify({ nombre: 'A', correo: 'x' }) });
    console.log('POST inválido', malo.status);
    const ok = await fetch(base + '/api/clientes', { method: 'POST', headers: j, body: JSON.stringify({ nombre: 'Test', apellido: 'Uno', correo: 't@e.mx', rol: 'Consulta', empresa: 'Prueba' }) });
    const c = await ok.json();
    console.log('POST válido', ok.status);
    console.log('PUT', (await fetch(`${base}/api/clientes/${c.id}`, { method: 'PUT', headers: j, body: JSON.stringify({ ...c, puesto: 'QA' }) })).status);
    console.log('DELETE', (await fetch(`${base}/api/clientes/${c.id}`, { method: 'DELETE' })).status);
    for (const p of ['/', '/mfe/main.js', '/clientes/nuevo']) console.log(p, (await fetch(base + p)).status);
  } finally {
    srv.close();
  }
});
