const fs = require('fs');
const fsp = require('fs/promises');

/**
 * Repositorio de clientes sobre un archivo JSON.
 * - Lee el archivo una sola vez y trabaja en memoria.
 * - Escribe de forma asíncrona, en cola (una escritura a la vez).
 * - Escritura atómica: archivo temporal + rename.
 */
class RepositorioClientes {
  constructor(archivo) {
    this.archivo = archivo;
    this.datos = JSON.parse(fs.readFileSync(archivo, 'utf8'));
    this.cola = Promise.resolve();
  }

  todos() {
    return this.datos;
  }

  porId(id) {
    return this.datos.find((x) => x.id === id);
  }

  empresas() {
    return [...new Set(this.datos.map((c) => c.empresa).filter(Boolean))].sort();
  }

  /** Búsqueda y paginación. */
  buscar({ q = '', page = 1, limit = 20 } = {}) {
    const texto = q.toLowerCase().trim();
    const filtrados = texto
      ? this.datos.filter((c) =>
          [c.nombre, c.apellido, c.correo, c.empresa, c.puesto].some((v) => (v || '').toLowerCase().includes(texto))
        )
      : this.datos;
    const lim = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const pag = Math.max(parseInt(page, 10) || 1, 1);
    return {
      items: filtrados.slice((pag - 1) * lim, pag * lim),
      total: filtrados.length,
      page: pag,
      limit: lim
    };
  }

  async agregar(cliente) {
    this.datos.push(cliente);
    await this.persistir();
    return cliente;
  }

  async reemplazar(id, cliente) {
    const i = this.datos.findIndex((x) => x.id === id);
    if (i < 0) return null;
    this.datos[i] = cliente;
    await this.persistir();
    return cliente;
  }

  async borrar(id) {
    const antes = this.datos.length;
    this.datos = this.datos.filter((x) => x.id !== id);
    if (this.datos.length === antes) return false;
    await this.persistir();
    return true;
  }

  /** Encola la escritura; las llamadas simultáneas no se pisan. */
  persistir() {
    const siguiente = this.cola.then(async () => {
      const tmp = `${this.archivo}.${process.pid}.tmp`;
      await fsp.writeFile(tmp, JSON.stringify(this.datos, null, 2) + '\n');
      await fsp.rename(tmp, this.archivo);
    });
    this.cola = siguiente.catch(() => {});
    return siguiente;
  }
}

module.exports = { RepositorioClientes };
