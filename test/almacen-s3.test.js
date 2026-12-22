const { test } = require('node:test');
const assert = require('node:assert/strict');
const { AlmacenS3 } = require('../server/almacenes');
const { crearApp } = require('../server/server');

/** Cliente S3 falso: guarda los objetos en memoria. */
function s3Falso(inicial) {
  const objetos = new Map(inicial === undefined ? [] : [['b/clientes.json', inicial]]);
  return {
    objetos,
    puts: 0,
    async send(cmd) {
      const { Bucket, Key, Body } = cmd.input;
      const k = `${Bucket}/${Key}`;
      if (cmd.constructor.name === 'GetObjectCommand') {
        if (!objetos.has(k)) throw Object.assign(new Error('no existe'), { name: 'NoSuchKey' });
        const txt = objetos.get(k);
        return { Body: { transformToString: async () => txt } };
      }
      if (cmd.constructor.name === 'PutObjectCommand') {
        this.puts++;
        objetos.set(k, Body);
        return {};
      }
      throw new Error(`comando inesperado ${cmd.constructor.name}`);
    }
  };
}

test('AlmacenS3 lee el JSON y devuelve [] si no existe', async () => {
  assert.deepEqual(await new AlmacenS3('b', 'clientes.json', s3Falso('[{"id":"1"}]')).leer(), [{ id: '1' }]);
  assert.deepEqual(await new AlmacenS3('b', 'clientes.json', s3Falso()).leer(), []);
});

test('AlmacenS3 exige bucket y clave', () => {
  assert.throws(() => new AlmacenS3('', 'k', s3Falso()));
});

test('la API sobre S3 guarda altas y las lee una sola vez', async () => {
  const s3 = s3Falso('[]');
  let lecturas = 0;
  const almacen = new AlmacenS3('b', 'clientes.json', s3);
  const leer = almacen.leer.bind(almacen);
  almacen.leer = () => {
    lecturas++;
    return leer();
  };
  const srv = crearApp(almacen).listen(0, '127.0.0.1');
  await new Promise((r) => srv.once('listening', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try {
    const r = await fetch(`${base}/api/clientes`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nombre: 'Ana', apellido: 'Paz', correo: 'ana@e.mx', rol: 'Operador', desempeno: 70 })
    });
    assert.equal(r.status, 201);
    assert.equal(s3.puts, 1);
    assert.equal(JSON.parse(s3.objetos.get('b/clientes.json')).length, 1);
    const lista = await (await fetch(`${base}/api/clientes`)).json();
    assert.equal(lista.total, 1);
    assert.equal(lecturas, 1);
  } finally {
    srv.close();
  }
});
