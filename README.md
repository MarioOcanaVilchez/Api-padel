# Examen: API de reservas de pádel (código base)

Proyecto base en Node + Express + TypeScript con **MongoDB** (Mongoose), con la misma organización que la API de CrossFit de clase.
**Lee el enunciado (Word) antes de empezar.**

## Puesta en marcha
```bash
npm install
cp .env.example .env      # en Windows: copy .env.example .env
npm run dev               # http://localhost:3000
```
La API arranca aunque todavía no hayas enlazado tu base de datos: `GET http://localhost:3000/health` responde `OK` y las rutas `/api/v1/...` responden **503** hasta que la enlaces.

## Enlazar tu base de datos MongoDB
1. Abre **MongoDB Compass** y conéctate a tu MongoDB (local o Atlas).
2. Copia la cadena de conexión de Compass y pégala en `.env` como `MONGODB_URI`, añadiendo al final el nombre de la base de datos (por ejemplo `/padel-club`).
3. Reinicia el servidor (`Ctrl+C` y `npm run dev`). Al conectar, la aplicación crea sola las colecciones `courts` y `bookings` con datos de ejemplo (3 pistas y 2 reservas) si están vacías. Refresca Compass para verlas.
4. `GET http://localhost:3000/api/v1/courts` debe devolver las 3 pistas (es tu recurso modelo).

## Qué hay hecho
- Conexión a MongoDB (`database/conexion.ts`), modelos de pistas y claves (`database/modelos.ts`) y sus funciones en `database/adaptador.ts`.
- Recurso **courts** completo (servicio, controlador y rutas) como ejemplo.
- Rutas de reservas y claves ya declaradas en `v1/routes/index.ts` (responden 501 hasta que implementes los controladores).

## Qué tienes que hacer
Busca los comentarios `TODO` (`A1`..`A5`, `B1`, `B3`, `C1`..`C3`) en `src/`.

## Estructura
```
src/
  api/                api.ts                 verifyDB y verifyApiKey (parte C3)
  config/             env.ts                 variables de entorno
  controllers/        *._controller.ts       capa HTTP
  database/           conexion.ts, modelos.ts, adaptador.ts, datos_ejemplo.ts
  services/           *_services.ts          lógica de negocio
  types/              padel-interface.ts     interfaces
  utils/              http_error.ts, validaciones.ts
  v1/routes/          index.ts               rutas
  index.ts
```

## Comandos
| Comando | Qué hace |
|---|---|
| `npm run dev` | Desarrollo con recarga (reinicia a mano si cambias `.env`) |
| `npm run typecheck` | Comprueba tipos |

## Pruebas
`requests.http` (extensión REST Client de VS Code) o Postman. Cada petición indica el código esperado.
