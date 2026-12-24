# API de servicios y reservas

API REST desarrollada con Node.js y Express para un sistema de turnos y
reservas. Gestiona los recursos **servicios** y **reservas**, que se persisten
en archivos JSON dentro de `src/data/`.

## Requisitos

- Node.js 18.11 o posterior
- npm

## Instalación y ejecución

```bash
npm install
npm start
```

Para desarrollo, con reinicio automático al detectar cambios:

```bash
npm run dev
```

Por defecto, el servidor utiliza el puerto `3000` y queda disponible en
`http://localhost:3000`. Se puede cambiar con la variable de entorno `PORT`.

## Variables de entorno

Se puede crear un archivo `.env` en la raíz del proyecto:

```env
PORT= //puerto
```

El archivo `.env` es local y no debe subirse al repositorio.

## Servicios

| Método | Ruta | Descripción |
| ------ | ---- | ----------- |
| `GET` | `/api/services` | Lista los servicios. Admite filtros opcionales por `category` y `available`. |
| `GET` | `/api/services/:sid` | Obtiene un servicio por id. |
| `POST` | `/api/services` | Crea un servicio. |
| `PUT` | `/api/services/:sid` | Actualiza parcialmente un servicio. |
| `DELETE` | `/api/services/:sid` | Elimina un servicio. |

### Filtros

```text
GET /api/services
GET /api/services?category=Peluquería
GET /api/services?available=true
GET /api/services?category=Spa&available=false
```

El filtro `available` solo acepta `true` o `false`. Si recibe otro valor,
responde `400`.

### Cuerpo para crear un servicio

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

| Campo | Regla |
| ----- | ----- |
| `name` | Texto no vacío. |
| `description` | Texto no vacío. |
| `duration` | Entero positivo (minutos). |
| `price` | Número mayor o igual a cero. |
| `category` | Texto no vacío. |
| `available` | Booleano (`true` o `false`). |

El `id` se genera automáticamente. Los campos que no están permitidos en el
recurso responden `400`.

## Reservas

| Método | Ruta | Descripción |
| ------ | ---- | ----------- |
| `POST` | `/api/bookings` | Crea una reserva sin servicios asociados. |
| `GET` | `/api/bookings` | Lista todas las reservas. |
| `GET` | `/api/bookings/:bid` | Obtiene una reserva por id. |
| `DELETE` | `/api/bookings/:bid` | Elimina una reserva. |
| `POST` | `/api/bookings/:bid/services/:sid` | Asocia un servicio existente a una reserva existente. |

### Cuerpo para crear una reserva

```json
{
  "clientName": "Facu Lopez",
  "clientEmail": "faculm@example.com",
  "date": "2026-12-20",
  "time": "14:30"
}
```

| Campo | Regla |
| ----- | ----- |
| `clientName` | Texto no vacío. |
| `clientEmail` | Correo electrónico válido. |
| `date` | Fecha válida con formato `YYYY-MM-DD`. |
| `time` | Hora válida con formato `HH:mm`. |

No se envían `id`, `status` ni `services` al crear una reserva. Una reserva
nueva se inicia con estado `pending` y `services: []`.

### Estructura de una reserva

```json
{
  "id": 1,
  "clientName": "Ana Pérez",
  "clientEmail": "ana@example.com",
  "date": "2026-12-20",
  "time": "14:30",
  "status": "pending",
  "services": [
    {
      "service": 1,
      "quantity": 1
    }
  ]
}
```

Los servicios se agregan con:

```text
POST /api/bookings/1/services/1
```

Se guardan como referencias `{ "service": id, "quantity": n }`. Si se asocia
otra vez el mismo servicio, aumenta su `quantity` en lugar de duplicarlo.

## Respuestas

Las respuestas exitosas usan `"status": "Ok"` y las respuestas con error usan
`"status": "NotOk"`.

Ejemplo de respuesta exitosa:

```json
{
  "status": "Ok",
  "payload": {
    "id": 1,
    "name": "Corte clásico",
    "description": "Corte de cabello tradicional",
    "duration": 30,
    "price": 10000,
    "category": "Peluquería",
    "available": true
  }
}
```

Ejemplo de respuesta con error:

```json
{
  "status": "NotOk",
  "message": "Servicio no encontrado"
}
```

| Código | Cuándo |
| ------ | ------ |
| `200` | Consulta, actualización, eliminación o asociación exitosa. |
| `201` | Recurso creado. |
| `400` | Datos faltantes o inválidos, id inválido o filtro `available` inválido. |
| `404` | El servicio o la reserva no existe. |
| `500` | Error inesperado del servidor. |

## Persistencia

Los datos iniciales están en `src/data/services.json` y
`src/data/bookings.json`. Las operaciones de escritura actualizan esos archivos,
por lo que los datos permanecen al reiniciar el servidor.

No subir `node_modules` ni archivos `.env` al repositorio.
