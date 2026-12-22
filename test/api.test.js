const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { crearApp } = require('../server/server');

let srv, base, archivo, dir;
const j = { 'content-type': 'application/json' };
const valido = { nombre: 'Ana', apellido: 'Paz', correo: 'ana@e.mx', rol: 'Operador', empresa: 'Zeta' };

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clientes-'));
  archivo = path.join(dir, 'clientes.json');
  fs.writeFileSync(
    archivo,
    JSON.stringify([
      {
        id: '1',
        nombre: 'María',
        apellido: 'López',
        correo: 'm@e.mx',
        direccion: '',
        telefono: '',
        puesto: 'Gerente',
        rol: 'Administrador',
        empresa: 'Alfa',
        desempeno: 90
      },
      {
        id: '2',
        nombre: 'Carlos',
        apellido: 'Ramírez',
        correo: 'c@e.mx',
        direccion: '',
        telefono: '',
        puesto: 'Analista',
        rol: 'Operador',
        empresa: 'Beta',
        desempeno: 40
      }
    ])
  );
  srv = crearApp(archivo).listen(0, '127.0.0.1');
  await new Promise((r) => srv.once('listening', r));
  base = `http://127.0.0.1:${srv.address().port}`;
});

after(() => {
  srv.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

test('GET /health', async () => {
  assert.deepEqual(await (await fetch(`${base}/health`)).json(), { status: 'ok' });
});

test('GET /api/clientes pagina', async () => {
  const r = await (await fetch(`${base}/api/clientes?page=2&limit=1`)).json();
  assert.equal(r.total, 2);
  assert.equal(r.items.length, 1);
  assert.equal(r.items[0].id, '2');
});

test('GET /api/clientes busca por texto', async () => {
  const r = await (await fetch(`${base}/api/clientes?q=beta`)).json();
  assert.equal(r.total, 1);
  assert.equal(r.items[0].nombre, 'Carlos');
});

test('POST rechaza datos inválidos', async () => {
  const r = await fetch(`${base}/api/clientes`, {
    method: 'POST',
    headers: j,
    body: JSON.stringify({ nombre: 'A', correo: 'x' })
  });
  assert.equal(r.status, 400);
  assert.ok((await r.json()).errores.length >= 3);
});

test('POST, PUT y DELETE guardan en el archivo', async () => {
  const post = await fetch(`${base}/api/clientes`, { method: 'POST', headers: j, body: JSON.stringify(valido) });
  assert.equal(post.status, 201);
  const c = await post.json();
  assert.ok(c.id);
  assert.ok(JSON.parse(fs.readFileSync(archivo, 'utf8')).some((x) => x.id === c.id));

  const put = await fetch(`${base}/api/clientes/${c.id}`, {
    method: 'PUT',
    headers: j,
    body: JSON.stringify({ ...valido, puesto: 'QA' })
  });
  assert.equal((await put.json()).puesto, 'QA');

  assert.equal((await fetch(`${base}/api/clientes/${c.id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await fetch(`${base}/api/clientes/${c.id}`)).status, 404);
  assert.ok(!JSON.parse(fs.readFileSync(archivo, 'utf8')).some((x) => x.id === c.id));
});

test('escrituras simultáneas no corrompen el archivo', async () => {
  const antes = JSON.parse(fs.readFileSync(archivo, 'utf8')).length;
  const rs = await Promise.all(
    Array.from({ length: 20 }, (_, i) =>
      fetch(`${base}/api/clientes`, {
        method: 'POST',
        headers: j,
        body: JSON.stringify({ ...valido, nombre: `N${i}` })
      })
    )
  );
  assert.ok(rs.every((r) => r.status === 201));
  assert.equal(JSON.parse(fs.readFileSync(archivo, 'utf8')).length, antes + 20);
  assert.deepEqual(fs.readdirSync(dir), ['clientes.json']);
});

test('GET /api/empresas devuelve empresas únicas', async () => {
  const e = await (await fetch(`${base}/api/empresas`)).json();
  assert.ok(e.includes('Alfa') && e.includes('Beta'));
});

test('GET /api/ranking devuelve mejores y peores en orden', async () => {
  const r = await (await fetch(`${base}/api/ranking?n=2`)).json();
  assert.equal(r.mejores.length, 2);
  assert.equal(r.mejores[0].id, '1');
  assert.equal(r.mejores[0].ranking, 1);
  assert.ok(r.mejores[0].desempeno >= r.mejores[1].desempeno);
  assert.equal(r.peores[0].ranking, r.total);
  assert.ok(r.peores[0].desempeno <= r.peores[1].desempeno);
});

test('cada cliente de la lista trae su ranking, único y de 1 a N', async () => {
  const r = await (await fetch(`${base}/api/clientes?limit=100`)).json();
  const pos = r.items.map((c) => c.ranking).sort((a, b) => a - b);
  assert.deepEqual(
    pos,
    Array.from({ length: r.total }, (_, i) => i + 1)
  );
});

test('desempeno fuera de 0 a 100 se rechaza', async () => {
  const r = await fetch(`${base}/api/clientes`, {
    method: 'POST',
    headers: j,
    body: JSON.stringify({ ...valido, desempeno: 150 })
  });
  assert.equal(r.status, 400);
});

test('el ranking se recalcula al cambiar el desempeno', async () => {
  const c = await (
    await fetch(`${base}/api/clientes`, {
      method: 'POST',
      headers: j,
      body: JSON.stringify({ ...valido, desempeno: 100 })
    })
  ).json();
  const r = await (await fetch(`${base}/api/ranking?n=1`)).json();
  assert.equal(r.mejores[0].id, c.id);
  await fetch(`${base}/api/clientes/${c.id}`, { method: 'DELETE' });
});
