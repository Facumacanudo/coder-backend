# API modular de servicios y reservas

API REST desarrollada con Node.js y Express para administrar servicios y
reservas de un sistema de turnos. Los datos se almacenan mediante archivos
JSON en `src/data/`.

El proyecto organiza la aplicación en rutas, controladores y managers.

## Requisitos

- Node.js 18.11 o posterior
- npm

## Instalación

Desde la carpeta `pre-entrega4`:

```bash
npm install
```

Crear el archivo `.env`:

```powershell
Copy-Item .env.example .env
```

Ejemplo de `.env`:

```env
PORT=8080
NODE_ENV=development
```

Valores permitidos para `NODE_ENV`:

- `development`
- `production`
- `test`

Si `PORT` o `NODE_ENV` tienen valores inválidos, el servidor no se inicia.

## Ejecución

```bash
npm start
```

Para desarrollo:

```bash
npm run dev
```

Con el ejemplo anterior, el servidor queda disponible en:

```text
http://localhost:8080
```

## Organización del proyecto

```text
pre-entrega4/
├── config/
│   └── env.config.js
├── app.js
├── server.js
├── src/
│   ├── controllers/
│   │   ├── services.controller.js
│   │   └── bookings.controller.js
│   ├── managers/
│   │   ├── ServiceManager.js
│   │   └── BookingManager.js
│   ├── middlewares/
│   │   ├── routingDetector.middleware.js
│   │   ├── validateService.middleware.js
│   │   └── validateBooking.middleware.js
│   ├── routes/
│   │   ├── services.router.js
│   │   ├── bookings.router.js
│   │   └── v1/
│   │       ├── services.router.js
│   │       └── bookings.router.js
│   └── data/
│       ├── services.json
│       └── bookings.json
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Separación de responsabilidades

- `routes/`: define los endpoints y los conecta con los controllers.
- `controllers/`: procesa params, query params y body, llama a los managers y
  construye las respuestas HTTP.
- `managers/`: administra los datos y los archivos JSON sin usar `req` o `res`.
- `middlewares/`: realiza validaciones y detecta las rutas solicitadas.
- `app.js`: configura Express, middlewares y routers.
- `server.js`: inicia el servidor utilizando el puerto configurado.

## Versionado

Las rutas principales de la preentrega están disponibles con el prefijo:

```text
/api/v1
```

También se mantienen rutas de compatibilidad sin prefijo:

```text
/api/services
/api/bookings
```

Ambas familias utilizan la misma implementación.

## Recurso services

Cada servicio tiene:

```json
{
  "id": 1,
  "name": "Corte de cabello",
  "description": "Corte y peinado",
  "duration": 40,
  "price": 25000,
  "category": "Peluquería",
  "available": true
}
```

| Método | Ruta legacy | Ruta v1 | Operación |
| ------ | ----------- | ------- | --------- |
| `GET` | `/api/services` | `/api/v1/services` | Obtiene todos los servicios. |
| `GET` | `/api/services/:sid` | `/api/v1/services/:sid` | Obtiene un servicio por id. |
| `POST` | `/api/services` | `/api/v1/services` | Crea un servicio. |
| `PUT` | `/api/services/:sid` | `/api/v1/services/:sid` | Actualiza parcialmente un servicio. |
| `DELETE` | `/api/services/:sid` | `/api/v1/services/:sid` | Elimina un servicio. |

### Filtros

```text
GET /api/v1/services
GET /api/v1/services?category=Peluquería
GET /api/v1/services?available=true
GET /api/v1/services?category=Spa&available=false
```

El filtro `available` solo puede recibir `true` o `false`.

### Validaciones

- `name`, `description` y `category`: texto no vacío.
- `duration`: entero positivo.
- `price`: número mayor o igual a cero.
- `available`: booleano.
- `id`: generado internamente y no puede modificarse.
- Campos no permitidos: responden `400`.

Ejemplo para crear un servicio:

```http
POST /api/v1/services
Content-Type: application/json
```

```json
{
  "name": "Corte de cabello",
  "description": "Corte y peinado",
  "duration": 40,
  "price": 25000,
  "category": "Peluquería",
  "available": true
}
```

Ejemplo para actualizar:

```http
PUT /api/v1/services/1
Content-Type: application/json
```

```json
{
  "price": 6500,
  "available": false
}
```

Ejemplo para eliminar:

```http
DELETE /api/v1/services/1
```

## Recurso bookings

Una reserva contiene:

- `id`: generado automáticamente.
- `clientName`: nombre del cliente.
- `clientEmail`: correo del cliente.
- `date`: fecha de reserva.
- `time`: hora de reserva.
- `status`: estado inicial `pending`.
- `services`: array de servicios asociados.

Ejemplo de reserva nueva:

```json
{
  "id": 1,
  "clientName": "Ana Pérez",
  "clientEmail": "ana@example.com",
  "date": "2026-12-20",
  "time": "14:30",
  "status": "pending",
  "services": []
}
```

| Método | Ruta legacy | Ruta v1 | Operación |
| ------ | ----------- | ------- | --------- |
| `POST` | `/api/bookings` | `/api/v1/bookings` | Crea una reserva. |
| `GET` | `/api/bookings` | `/api/v1/bookings` | Lista todas las reservas. |
| `GET` | `/api/bookings/:bid` | `/api/v1/bookings/:bid` | Obtiene una reserva por id. |
| `DELETE` | `/api/bookings/:bid` | `/api/v1/bookings/:bid` | Elimina una reserva. |
| `POST` | `/api/bookings/:bid/services/:sid` | `/api/v1/bookings/:bid/services/:sid` | Asocia un servicio. |

### Crear una reserva

```http
POST /api/v1/bookings
Content-Type: application/json
```

```json
{
  "clientName": "Ana Pérez",
  "clientEmail": "ana@example.com",
  "date": "2026-12-20",
  "time": "14:30"
}
```

Validaciones:

- `clientName`: texto no vacío.
- `clientEmail`: correo válido.
- `date`: formato `YYYY-MM-DD` y fecha válida.
- `time`: formato `HH:mm`.
- `services`: debe omitirse o enviarse como array vacío.

No se deben enviar `id`, `status` ni `services`.

### Obtener una reserva

```http
GET /api/v1/bookings/1
```

### Asociar un servicio

No se requiere body:

```http
POST /api/v1/bookings/1/services/1
```

El recurso asociado contiene únicamente el id y la cantidad:

```json
{
  "service": 1,
  "quantity": 1
}
```

Si se vuelve a agregar el mismo servicio, se incrementa `quantity` sin
duplicar el elemento. La operación verifica que existan tanto la reserva como
el servicio.

### Eliminar una reserva

```http
DELETE /api/v1/bookings/1
```

## Respuestas

Las respuestas exitosas utilizan `"status": "Ok"` y los errores utilizan
`"status": "NotOk"`.

Ejemplo de éxito:

```json
{
  "status": "Ok",
  "payload": {
    "id": 1,
    "name": "Corte de cabello",
    "description": "Corte y peinado",
    "duration": 40,
    "price": 25000,
    "category": "Peluquería",
    "available": true
  }
}
```

Ejemplo de error:

```json
{
  "status": "NotOk",
  "message": "Servicio no encontrado"
}
```

| Código | Situación |
| ------ | --------- |
| `200` | Consulta, actualización, eliminación o asociación exitosa. |
| `201` | Recurso creado. |
| `400` | Datos inválidos o id inválido. |
| `404` | Reserva o servicio inexistente. |
| `500` | Error inesperado del servidor. |

## Persistencia

Los datos se encuentran en:

- `src/data/services.json`
- `src/data/bookings.json`

Las operaciones de escritura actualizan los archivos JSON. Los cambios siguen
presentes después de reiniciar el servidor.

No subir `node_modules`, `.env` ni credenciales reales al repositorio.
