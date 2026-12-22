const fsp = require('fs/promises');

/**
 * Dónde se guarda la lista de clientes. Cada almacén tiene dos métodos:
 *   leer()        -> Promise<Cliente[]>
 *   escribir(lst) -> Promise<void>
 */

/** Archivo JSON en disco (desarrollo local y pruebas). Escritura atómica. */
class AlmacenArchivo {
  constructor(archivo) {
    this.archivo = archivo;
  }

  async leer() {
    return JSON.parse(await fsp.readFile(this.archivo, 'utf8'));
  }

  async escribir(datos) {
    const tmp = `${this.archivo}.${process.pid}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(datos, null, 2) + '\n');
    await fsp.rename(tmp, this.archivo);
  }
}

/**
 * Archivo JSON en un bucket S3 (Lambda). PutObject reemplaza el objeto completo,
 * así que cada escritura es atómica. El SDK v3 ya viene en el runtime de Lambda.
 */
class AlmacenS3 {
  constructor(bucket, clave, cliente) {
    if (!bucket || !clave) throw new Error('AlmacenS3 necesita bucket y clave');
    this.bucket = bucket;
    this.clave = clave;
    this.sdk = require('@aws-sdk/client-s3');
    this.cliente = cliente || new this.sdk.S3Client({});
  }

  async leer() {
    try {
      const r = await this.cliente.send(new this.sdk.GetObjectCommand({ Bucket: this.bucket, Key: this.clave }));
      return JSON.parse(await r.Body.transformToString('utf-8'));
    } catch (err) {
      if (err && (err.name === 'NoSuchKey' || err.$metadata?.httpStatusCode === 404)) return [];
      throw err;
    }
  }

  async escribir(datos) {
    await this.cliente.send(
      new this.sdk.PutObjectCommand({
        Bucket: this.bucket,
        Key: this.clave,
        Body: JSON.stringify(datos, null, 2) + '\n',
        ContentType: 'application/json'
      })
    );
  }
}

module.exports = { AlmacenArchivo, AlmacenS3 };
