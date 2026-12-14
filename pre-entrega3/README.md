# API de servicios y reservas

API REST desarrollada con Node.js y Express. Los servicios y las reservas se
persisten en archivos JSON dentro de `src/data/`.

## Requisitos

- Node.js 18.11 o posterior
- npm

## Instalación y ejecución

```bash
npm install
npm start
```

El servidor utiliza el puerto definido en `PORT`. Si no se configura, escucha
en `http://localhost:3000`. El entorno actual puede usar otro puerto, por
ejemplo `8080`. Para desarrollo, ejecutar `npm run dev`.

## Endpoints

### Servicios

- `GET /api/services`: lista los servicios. Admite filtros opcionales por
  `category` y `available`.
- `GET /api/services/:sid`: obtiene un servicio por id.
- `POST /api/services`: crea un servicio; el id se genera automáticamente.
- `PUT /api/services/:sid`: actualiza parcialmente un servicio; el id no se
  puede modificar.
- `DELETE /api/services/:sid`: elimina un servicio.

Ejemplos de filtros:

```text
GET /api/services
GET /api/services?category=Peluquería
GET /api/services?available=true
GET /api/services?category=Spa&available=false
```

Las respuestas exitosas usan `"status": "Ok"` y las respuestas con error usan
`"status": "NotOk"`. Si `available` recibe un valor distinto de `true` o
`false`, responde con estado HTTP `400`.

Ejemplo de cuerpo para crear un servicio:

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

`duration` debe ser un entero positivo, `price` un número mayor o igual a cero,
`available` un booleano y los campos de texto no pueden estar vacíos.

### Reservas

- `POST /api/bookings`: crea una reserva sin servicios asociados.
- `GET /api/bookings`: lista todas las reservas.
- `GET /api/bookings/:bid`: obtiene una reserva por id.
- `DELETE /api/bookings/:bid`: elimina una reserva.
- `POST /api/bookings/:bid/services/:sid`: asocia un servicio existente a una
  reserva existente.

Ejemplo de cuerpo para crear una reserva:

```json
{
  "clientName": "Ana Pérez",
  "clientEmail": "ana@example.com",
  "date": "2026-12-20",
  "time": "14:30"
}
```

Una reserva nueva tiene estado `pending` y `services: []`. Los servicios se
guardan como referencias `{ "service": 1, "quantity": 1 }`; al asociar de nuevo
el mismo servicio, aumenta su cantidad.

Al crear una reserva, `clientName`, `clientEmail`, `date` y `time` son
obligatorios. La fecha debe usar `YYYY-MM-DD` y la hora `HH:mm`. La propiedad
`services` se inicializa vacía; los servicios se agregan mediante el endpoint
de asociación.

## Persistencia

Los datos iniciales están en `src/data/services.json` y
`src/data/bookings.json`. Las operaciones de escritura actualizan esos archivos,
por lo que los datos permanecen después de reiniciar el servidor. No subir
`node_modules` ni archivos `.env` al repositorio.
