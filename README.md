# ⚛️ Frontend Base React — Evaluación Fullstack

Proyecto base estandarizado en **React + Vite** diseñado como punto de partida para conectar e implementar las vistas funcionales de cualquiera de los tres sistemas de la evaluación:

* 🏔️ **Nómada Austral** (Agencia de Turismo — Puerto Backend `8081`)
* 🚙 **AndesDrive** (Rent a Car — Puerto Backend `8082`)
* 🏋️ **Pulso Urbano Gym** (Gestión de Gimnasio — Puerto Backend `8083`)

---

## 1. 🎯 Definición del Proyecto

Este *Starter Kit* entrega la arquitectura base, la configuración de enrutamiento, el cliente HTTP con manejo centralizado de excepciones de negocio (`400 Bad Request`) y el entorno de pruebas unitarias/integración. Incluye un módulo de ejemplo funcional (`/sucursales`) que sirve como plantilla para construir los **5 casos de uso** exigidos en la pauta de evaluación.

---

## 2. 📦 Dependencias Instaladas

### Producción (`dependencies`)
| Paquete | Propósito en el Proyecto |
| :--- | :--- |
| **`react` & `react-dom`** | Librería principal para la construcción de interfaces basadas en componentes y estado. |
| **`react-router-dom`** | Enrutamiento SPA (Single Page Application) para navegar entre los módulos sin recargar la página. |
| **`axios`** | Cliente HTTP para consumir los endpoints REST (`/api/v1/...`) e interceptar respuestas de error. |
| **`bootstrap` & `react-bootstrap`** | Sistema de grillas, formularios, tablas, alertas y navegación responsiva. |

### Desarrollo y Testing (`devDependencies`)
| Paquete | Propósito en el Proyecto |
| :--- | :--- |
| **`vite` & `@vitejs/plugin-react`** | Empaquetador y servidor de desarrollo ultrarrápido. |
| **`vitest` & `jsdom`** | Motor de ejecución de pruebas automatizadas con simulación de DOM en memoria. |
| **`@testing-library/react`** | Utilidades para renderizar componentes y consultar elementos como lo haría un usuario real. |
| **`@testing-library/user-event`** | Simulación realista de interacciones (clics, escritura en inputs, envío de formularios). |
| **`@testing-library/jest-dom`** | Matchers semánticos para aserciones (`toBeInTheDocument()`, `toHaveTextContent()`, etc.). |

---

## 3. 🚀 Instalación y Ejecución

1. **Instalar dependencias:**
   ```bash
   npm install
   ```
2. **Levantar servidor de desarrollo (`http://localhost:5173`):**
   ```bash
   npm run dev
   ```
3. **Ejecutar suite de pruebas automatizadas:**
   ```bash
   npm test
   ```

---

## 4. 🛠️ Instrucciones para Adaptar y Complementar según tu Proyecto

Para completar los **5 casos de uso** del sistema asignado, sigue estos 5 pasos en orden:

### Paso 1: Configurar el Puerto del Backend
Abre `src/api/axiosConfig.js` y ajusta la constante `PUERTO_BACKEND` según el sistema que te corresponda:

```javascript
// 8081 -> Nómada Austral
// 8082 -> AndesDrive
// 8083 -> Pulso Urbano Gym
const PUERTO_BACKEND = 8082;
```

### Paso 2: Declarar los Servicios de tus Entidades
En `src/api/entidadService.js`, instancia los servicios necesarios utilizando `crearServicioCrud('nombre-endpoint')` o agrega métodos personalizados (como `PATCH` o filtros `GET`) según los endpoints documentados en tu **Swagger UI**:

* **Si te tocó Nómada Austral (`8081`):**
  * `destinos`, `paquetes`, `clientes`, `reservas` (incluir `PATCH /reservas/{id}/cancelar`) y `servicios-adicionales`.
* **Si te tocó AndesDrive (`8082`):**
  * `sucursales`, `vehiculos` (incluir `GET /vehiculos/disponibles`), `clientes`, `arriendos` e `inspecciones`.
* **Si te tocó Pulso Urbano Gym (`8083`):**
  * `sucursales`, `planes`, `socios` (incluir `PATCH /socios/{id}/estado`), `clases` (incluir `GET /clases/disponibles`) y `reservas` (incluir `PATCH /reservas/{id}/cancelar`).

### Paso 3: Crear las Páginas de cada Caso de Uso (`src/pages/`)
Duplica `src/pages/CrudEntidadPage.jsx` para cada módulo de tu sistema y adapta:
1. **El estado del formulario (`useState`)** para que coincida exactamente con los atributos JSON que espera el backend (puedes revisar los esquemas en `http://localhost:<PUERTO>/swagger-ui/index.html`).
2. **Los selectores de relaciones (`<Form.Select>`):** Cuando una entidad dependa de otra (por ejemplo, elegir un `cliente` y un `vehiculo` para crear un `arriendo`), carga ambas listas en `useEffect` y envía el objeto anidado requerido por JPA:
   ```javascript
   // Ejemplo de payload con relación ManyToOne
   {
     diasArriendo: 3,
     cliente: { id: Number(clienteId) },
     vehiculo: { id: Number(vehiculoId) }
   }
   ```
3. **El manejo de errores:** Mantén siempre `<AlertaError mensaje={error} />` conectado al `catch (err)` para evidenciar en pantalla las validaciones de negocio del backend (cupos agotados, socio suspendido, vehículo ocupado, etc.).

### Paso 4: Registrar las Rutas y el Menú de Navegación
1. Agrega los enlaces `<Nav.Link as={NavLink} to="/...">` en `src/components/NavbarApp.jsx` siguiendo el **Mapa del Sitio** de tu proyecto.
2. Declara cada `<Route path="/..." element={<TuPagina />} />` dentro de `src/App.jsx`.

### Paso 5: Agregar Pruebas Unitarias en Vitest (`src/tests/`)
Crea al menos un archivo `*.test.jsx` por cada módulo principal implementado, verificando:
1. Renderizado correcto de datos simulados (`vi.mock`).
2. Envío de formulario y actualización de vista.
3. Despliegue de alerta visual (`role="alert"`) cuando el servicio retorna un error de negocio.

---

## 5. ✅ Checklist Pre-Defensa Oral
- [ ] El backend corre sin errores y Swagger UI responde en su puerto correspondiente.
- [ ] Las 5 vistas del mapa del sitio navegan sin recargar la página ni mostrar errores en la consola del navegador.
- [ ] Se visualizan correctamente los mensajes de error `400 Bad Request` provenientes de `GlobalExceptionHandler`.
- [ ] Todos los tests ejecutados con `npm test` finalizan en verde (`PASS`).
