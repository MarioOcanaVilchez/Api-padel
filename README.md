# Padel API — Backend de Reservas de Pistas de Pádel

API REST desarrollada con **Node.js**, **Express 5**, **TypeScript** y **MongoDB (Mongoose)** para la gestión de pistas de pádel, reservas y claves de acceso (API Keys).

> **Despliegue en producción (Render):**  
> - **URL base:** https://api-padel.onrender.com  
> - **API v1:** https://api-padel.onrender.com/api/v1/  
> - **Ejemplo de uso:** `https://api-padel.onrender.com/api/v1/bookings?api_key=<tu-api-key>` o `https://api-padel.onrender.com/api/v1/courts`  
> - **Health check:** https://api-padel.onrender.com/health

---

## Tabla de contenidos

- [Tecnologías y requisitos](#tecnologías-y-requisitos)
- [Arquitectura del proyecto](#arquitectura-del-proyecto)
- [Instalación y configuración](#instalación-y-configuración)
- [Scripts disponibles](#scripts-disponibles)
- [Base de datos y datos de ejemplo](#base-de-datos-y-datos-de-ejemplo)
- [Autenticación (API Key)](#autenticación-api-key)
- [Endpoints de la API](#endpoints-de-la-api)
  - [Estado del servidor (Health)](#estado-del-servidor-health)
  - [Claves de acceso (Keys)](#claves-de-acceso-keys)
  - [Pistas (Courts)](#pistas-courts)
  - [Reservas (Bookings)](#reservas-bookings)
- [Modelos de datos](#modelos-de-datos)
- [Formato de respuestas y códigos de estado](#formato-de-respuestas-y-códigos-de-estado)
- [Pruebas](#pruebas)

---

## Tecnologías y requisitos

- **Node.js**: `>= 20.11` (módulos ESM)
- **Express**: `^5.1.0`
- **TypeScript**: `^5.6.0` (ejecución directa con `tsx`)
- **Mongoose**: `^8.9.0` (MongoDB local o MongoDB Atlas)
- **CORS**: `^2.8.5`
- **dotenv**: `^16.4.5`
- **uuid**: `^11.0.0`

---

## Arquitectura del proyecto

El backend sigue una arquitectura por capas (rutas → controladores → servicios → adaptador de base de datos):

```text
padel-api/
├── src/
│   ├── index.ts                        # Punto de entrada, configuración de Express y arranque
│   ├── config/
│   │   └── env.ts                      # Carga de variables de entorno (PORT, MONGODB_URI)
│   ├── api/
│   │   └── api.ts                      # Middlewares (verifyDB, verifyApiKey)
│   ├── v1/
│   │   └── routes/
│   │       └── index.ts                # Definición de routers (/courts, /bookings, /keys)
│   ├── controllers/
│   │   ├── court._controller.ts        # Controlador HTTP de pistas
│   │   ├── booking._controller.ts      # Controlador HTTP de reservas
│   │   └── key._controller.ts          # Controlador HTTP de API Keys
│   ├── services/
│   │   ├── court_services.ts           # Lógica de negocio de pistas
│   │   ├── booking_services.ts         # Lógica de negocio de reservas
│   │   └── key_services.ts             # Generación y verificación de API Keys
│   ├── database/
│   │   ├── conexion.ts                 # Conexión a MongoDB con Mongoose
│   │   ├── modelos.ts                  # Esquemas y modelos Mongoose (Court, Booking, ApiKey)
│   │   ├── adaptador.ts                # Operaciones CRUD contra MongoDB
│   │   └── datos_ejemplo.ts            # Carga inicial de pistas y reservas de ejemplo
│   ├── types/
│   │   └── padel-interface.ts          # Interfaces TypeScript (Court, Booking, NewBooking, ApiKey, Filtros)
│   └── utils/
│       ├── http_error.ts               # Clase HttpError y helper sendError
│       └── validaciones.ts             # Validación de fechas y datos de reserva
├── requests.http                       # Colección de peticiones de prueba (REST Client)
├── package.json
├── tsconfig.json
└── .env                                # Variables de entorno locales (no subir al repositorio)
```

---

## Instalación y configuración

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Crea o edita el archivo `.env` en la raíz del proyecto:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/padel-club
   ```

   | Variable | Obligatoria | Valor por defecto | Descripción |
   | --- | --- | --- | --- |
   | `PORT` | No | `3000` | Puerto donde escucha el servidor HTTP. |
   | `MONGODB_URI` | Sí (para `/api/v1/*`) | `""` | Cadena de conexión a MongoDB (local o Atlas). Si la URI no incluye nombre de base de datos, se utiliza `padel-club`. |

   > **Nota:** Si `MONGODB_URI` está vacío, el servidor arranca igualmente: `GET /health` responderá `200 OK` indicando `baseDeDatos: "sin conectar"`, y todas las rutas bajo `/api/v1` responderán `503 Service Unavailable` hasta configurar la conexión y reiniciar.

3. **Iniciar el servidor:**
   ```bash
   npm run dev
   ```
   La API quedará disponible en `http://localhost:3000`.

---

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor en modo desarrollo con recarga automática (`node --watch --import tsx src/index.ts`). Si modificas `.env`, reinicia manualmente. |
| `npm start` | Inicia el servidor en modo estándar (`node --import tsx src/index.ts`). |
| `npm run typecheck` | Ejecuta el comprobador de tipos de TypeScript (`tsc --noEmit`). |

---

## Base de datos y datos de ejemplo

Al conectar correctamente con MongoDB, `cargarDatosEjemplo()` comprueba si las colecciones están vacías y, en caso afirmativo, inserta datos iniciales automáticamente:

- **Colección `courts`** (3 pistas):
  - `court-1` — Pista 1 (`indoor`, activa)
  - `court-2` — Pista 2 (`outdoor`, activa)
  - `court-3` — Pista 3 (panorámica) (`outdoor`, activa)
- **Colección `bookings`** (2 reservas para el `2026-12-01`):
  - `b1f7c2a4-0d3e-4f6a-9a51-6a2d1c9e7001` — `court-1`, Ana Torres, 10:00
  - `b1f7c2a4-0d3e-4f6a-9a51-6a2d1c9e7002` — `court-2`, Luis Pérez, 18:00
- **Colección `apikeys`**: almacena las claves generadas mediante `POST /api/v1/keys`.

Las consultas de lectura proyectan `{ _id: 0, __v: 0 }` para omitir los campos internos de MongoDB.

---

## Autenticación (API Key)

- Las rutas de **salud** (`/health`), **pistas** (`/api/v1/courts`) y **creación de claves** (`/api/v1/keys`) son **públicas**.
- Todas las rutas de **reservas** (`/api/v1/bookings`) requieren una API Key válida enviada como parámetro de consulta (*query param*):
  ```text
  ?api_key=<tu-api-key>
  ```
- Si falta `api_key` o no existe en la base de datos, el servidor devuelve `401 Unauthorized`.

---

## Endpoints de la API

- **Producción (Render):** `https://api-padel.onrender.com/api/v1/` (Health: `https://api-padel.onrender.com/health`)
- **Local:** `http://localhost:3000/api/v1/` (Health: `http://localhost:3000/health`)

Por ejemplo, para consultar las reservas en producción:
```http
GET https://api-padel.onrender.com/api/v1/bookings?api_key=<tu-api-key>
```

### Estado del servidor (Health)

#### `GET /health`
Comprueba el estado de la API y si MongoDB está conectado.

- **Respuesta `200 OK`:**
  ```json
  {
    "status": "OK",
    "data": {
      "baseDeDatos": "conectada"
    }
  }
  ```

---

### Claves de acceso (Keys)

#### `POST /api/v1/keys`
Genera y registra una nueva API Key (UUID) asociada a un nombre.

- **Cuerpo (JSON):**
  ```json
  {
    "name": "Mi aplicación"
  }
  ```
- **Respuestas:**
  - `200 OK`: devuelve el mensaje con la clave generada.
    ```json
    {
      "status": "OK",
      "data": "La apiKey de Mi aplicación es <uuid>"
    }
    ```
  - `400 Bad Request`: falta el campo `name`.
  - `500 Internal Server Error`: error al persistir la clave.

---

### Pistas (Courts)

#### `GET /api/v1/courts`
Devuelve el listado completo de pistas ordenadas por `id`.

- **Respuesta `200 OK`:**
  ```json
  {
    "status": "OK",
    "data": [
      {
        "id": "court-1",
        "name": "Pista 1",
        "surface": "indoor",
        "active": true
      }
    ]
  }
  ```

#### `GET /api/v1/courts/:id`
Devuelve el detalle de una pista concreta.

- **Parámetros de ruta:** `id` (ejemplo: `court-1`)
- **Respuestas:**
  - `200 OK`: objeto `Court`.
  - `404 Not Found`: `{ "status": "FAILED", "data": { "error": "No existe la pista '<id>'" } }`

---

### Reservas (Bookings)

> Todas las rutas de este recurso requieren `?api_key=<tu-api-key>`.

#### `GET /api/v1/bookings`
Lista todas las reservas, permitiendo filtrar opcionalmente por pista y/o fecha.

- **Query params:**
  - `api_key` *(obligatorio)*: clave de acceso válida.
  - `courtId` *(opcional)*: filtra por ID de pista (ej. `court-1`).
  - `date` *(opcional)*: filtra por fecha en formato `YYYY-MM-DD` (ej. `2026-12-01`).
- **Ejemplo:**
  ```http
  GET /api/v1/bookings?courtId=court-1&date=2026-12-01&api_key=<tu-api-key>
  ```
- **Respuestas:**
  - `200 OK`: array de objetos `Booking`.
  - `400 Bad Request`: el parámetro `date` no es una fecha válida.
  - `401 Unauthorized`: API Key ausente o inválida.

#### `GET /api/v1/bookings/:id`
Obtiene una reserva por su identificador único.

- **Parámetros de ruta:** `id` (UUID de la reserva)
- **Query params:** `api_key` *(obligatorio)*
- **Respuestas:**
  - `200 OK`: objeto `Booking`.
  - `401 Unauthorized`: API Key ausente o inválida.
  - `404 Not Found`: la reserva no existe.

#### `POST /api/v1/bookings`
Crea una nueva reserva tras validar los datos y comprobar disponibilidad.

- **Query params:** `api_key` *(obligatorio)*
- **Cuerpo (JSON):**
  ```json
  {
    "courtId": "court-3",
    "playerName": "Marta Gil",
    "date": "2026-12-05",
    "hour": 17
  }
  ```
- **Reglas de validación:**
  - `courtId`: texto no vacío y debe corresponder a una pista existente.
  - `playerName`: texto entre 3 y 40 caracteres (sin contar espacios en los extremos).
  - `date`: fecha real válida en formato `YYYY-MM-DD`.
  - `hour`: hora comprendida entre `8` y `22`.
- **Respuestas:**
  - `201 Created`: devuelve la reserva creada (con `id` UUID y `createdAt` en formato ISO 8601).
  - `400 Bad Request`: datos faltantes o inválidos.
  - `401 Unauthorized`: API Key ausente o inválida.
  - `404 Not Found`: la pista indicada en `courtId` no existe.
  - `409 Conflict`: ya existe una reserva para esa fecha y hora.

#### `DELETE /api/v1/bookings/:id`
Elimina una reserva existente.

- **Parámetros de ruta:** `id` (UUID de la reserva)
- **Query params:** `api_key` *(obligatorio)*
- **Respuestas:**
  - `204 No Content`: reserva eliminada correctamente.
  - `401 Unauthorized`: API Key ausente o inválida.
  - `404 Not Found`: la reserva no existe.
  - `500 Internal Server Error`: error al eliminar la reserva.

---

## Modelos de datos

Definidos en `src/types/padel-interface.ts` y `src/database/modelos.ts`:

### `Court`
```ts
{
  id: string;       // Único, ej. "court-1"
  name: string;     // Nombre de la pista
  surface: string;  // Tipo de superficie, ej. "indoor" | "outdoor"
  active: boolean;  // Estado de la pista (por defecto true)
}
```

### `Booking`
```ts
{
  id: string;         // UUID generado automáticamente
  courtId: string;    // ID de la pista reservada
  playerName: string; // Nombre del jugador (3-40 caracteres)
  date: string;       // Fecha en formato YYYY-MM-DD
  hour: number;       // Hora de la reserva (8-22)
  createdAt: string;  // Fecha de creación en formato ISO 8601
}
```

### `ApiKey`
```ts
{
  id: string;   // UUID usado como api_key
  name: string; // Nombre descriptivo del cliente/usuario
}
```

---

## Formato de respuestas y códigos de estado

Todas las respuestas siguen una estructura consistente:

- **Éxito:**
  ```json
  {
    "status": "OK",
    "data": {}
  }
  ```
- **Error:**
  ```json
  {
    "status": "FAILED",
    "data": {
      "error": "Descripción del error"
    }
  }
  ```

| Código | Significado |
| --- | --- |
| `200` | Petición completada correctamente. |
| `201` | Recurso creado correctamente. |
| `204` | Recurso eliminado correctamente (sin cuerpo). |
| `400` | Petición mal formada o error de validación en los parámetros/cuerpo. |
| `401` | No autorizado: falta `api_key` o no es válida. |
| `404` | Ruta o recurso no encontrado. |
| `409` | Conflicto: franja horaria ya reservada. |
| `500` | Error interno del servidor. |
| `503` | Servicio no disponible: base de datos MongoDB sin conectar. |

---

## Pruebas

El proyecto incluye el archivo `requests.http` listo para ejecutarse con la extensión **REST Client** de VS Code (o replicarse en Postman / `curl`):

1. Arranca el servidor con `npm run dev`.
2. Ejecuta `GET /health` para verificar que la base de datos figura como `conectada`.
3. Ejecuta `POST /api/v1/keys` para obtener una API Key y asigna el valor a la variable `@apiKey` en `requests.http`.
4. Ejecuta las peticiones de pistas (`courts`), reservas (`bookings`) y casos de error/validación.
