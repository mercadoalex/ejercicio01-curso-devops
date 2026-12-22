/**
 * Repositorio de clientes.
 * - Lee los datos una sola vez del almacén (archivo local o S3) y trabaja en memoria.
 * - Escribe de forma asíncrona, en cola (una escritura a la vez).
 * - Cada almacén escribe de forma atómica (ver almacenes.js).
 */
class RepositorioClientes {
  constructor(almacen) {
    this.almacen = almacen;
    this.datos = [];
    this.cola = Promise.resolve();
    this.posiciones = null;
    this.listo = null;
  }

  /** Carga los datos la primera vez. Si falla, el siguiente intento vuelve a leer. */
  cargar() {
    if (!this.listo) {
      this.listo = this.almacen.leer().then(
        (d) => {
          this.datos = Array.isArray(d) ? d : [];
        },
        (err) => {
          this.listo = null;
          throw err;
        }
      );
    }
    return this.listo;
  }

  /**
   * Ranking de mayor a menor desempeño. Empates: apellido y nombre.
   * Cada cliente recibe una posición única (1 = mejor). Se calcula una vez
   * y se invalida cuando cambian los datos.
   */
  ranking() {
    if (!this.posiciones) {
      const orden = [...this.datos].sort(
        (a, b) =>
          (b.desempeno || 0) - (a.desempeno || 0) ||
          a.apellido.localeCompare(b.apellido, 'es') ||
          a.nombre.localeCompare(b.nombre, 'es')
      );
      this.posiciones = new Map(orden.map((c, i) => [c.id, i + 1]));
    }
    return this.posiciones;
  }

  conRanking(c) {
    return c && { ...c, ranking: this.ranking().get(c.id) };
  }

  /** Mejores y peores N clientes (los peores van del último hacia arriba). */
  extremos(n = 5) {
    const lim = Math.min(Math.max(parseInt(n, 10) || 5, 1), 20);
    const ordenados = [...this.datos].map((c) => this.conRanking(c)).sort((a, b) => a.ranking - b.ranking);
    return {
      total: ordenados.length,
      mejores: ordenados.slice(0, lim),
      peores: ordenados.slice(-lim).reverse()
    };
  }

  todos() {
    return this.datos;
  }

  porId(id) {
    return this.conRanking(this.datos.find((x) => x.id === id));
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
      items: filtrados.slice((pag - 1) * lim, pag * lim).map((c) => this.conRanking(c)),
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
    this.posiciones = null;
    const siguiente = this.cola.then(() => this.almacen.escribir(this.datos));
    this.cola = siguiente.catch(() => {});
    return siguiente;
  }
}

module.exports = { RepositorioClientes };
