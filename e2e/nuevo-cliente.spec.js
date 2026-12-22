// E2E: alta de un cliente por el formulario.
// Pasos: clic en "Nuevo cliente", llenar los campos requeridos con datos dummy,
// desempeño 50, rol Operador, empresa "Servicios Delta" (microfrontend) y clic en "Guardar".
const { test, expect } = require('@playwright/test');

// Datos únicos por corrida, para encontrarlos y borrarlos después.
const marca = `${Date.now()}`;
const cliente = {
  nombre: 'E2E',
  apellido: `Prueba${marca}`,
  correo: `e2e.${marca}@ejemplo.mx`,
  desempeno: '50',
  rol: 'Operador',
  empresa: 'Servicios Delta'
};

let creadoId = null;

/** URL de la API: la que el sitio lee de config.json (en local, el mismo servidor). */
async function urlApi(request, baseURL) {
  const r = await request.get('config.json');
  const c = r.ok() ? await r.json() : {};
  return (c.apiUrl || baseURL).replace(/\/+$/, '');
}

test('crea un cliente nuevo desde el formulario', async ({ page }) => {
  await page.goto('/');

  // 1. Clic en el botón "Nuevo cliente".
  await page.getByRole('link', { name: 'Nuevo cliente' }).click();
  await expect(page.getByRole('heading', { name: 'Nuevo cliente' })).toBeVisible();

  // 2. Campos requeridos con datos dummy.
  await page.getByLabel('Nombre *').fill(cliente.nombre);
  await page.getByLabel('Apellido *').fill(cliente.apellido);
  await page.getByLabel('Correo *').fill(cliente.correo);
  await page.getByLabel('Desempeño (0 a 100)').fill(cliente.desempeno);
  await page.getByLabel('Rol *').selectOption(cliente.rol);

  // 3. Empresa: campo del microfrontend <mfe-empresa>.
  const empresa = page.locator('#empresa');
  await expect(empresa).toBeVisible();
  await empresa.fill(cliente.empresa);

  // 4. Guardar y esperar la respuesta de la API.
  const [respuesta] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/clientes') && r.request().method() === 'POST'),
    page.getByRole('button', { name: 'Guardar' }).click()
  ]);
  expect(respuesta.status()).toBe(201);
  const guardado = await respuesta.json();
  creadoId = guardado.id;
  expect(guardado).toMatchObject({
    nombre: cliente.nombre,
    apellido: cliente.apellido,
    correo: cliente.correo,
    desempeno: 50,
    rol: cliente.rol,
    empresa: cliente.empresa
  });

  // 5. Vuelve a la lista y el cliente aparece al buscarlo.
  await expect(page).toHaveURL(/\/clientes$/);
  await page.getByPlaceholder('Buscar por nombre, correo o empresa').fill(cliente.correo);
  const fila = page.getByRole('row', { name: new RegExp(cliente.apellido) });
  await expect(fila).toBeVisible();
  await expect(fila).toContainText(cliente.empresa);
  await expect(fila).toContainText(cliente.rol);
});

// Limpieza: borra el cliente de prueba para no llenar los datos de dev.
test.afterAll(async ({ request, baseURL }) => {
  if (!creadoId) return;
  const api = await urlApi(request, baseURL);
  const r = await request.delete(`${api}/api/clientes/${creadoId}`);
  expect([204, 404]).toContain(r.status());
});
