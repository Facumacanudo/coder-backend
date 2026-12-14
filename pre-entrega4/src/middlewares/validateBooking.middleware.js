const REQUIRED_FIELDS = [
  "clientName",
  "clientEmail",
  "date",
  "time",
];

export function validateBooking(req, res, next){
  const data = req.body;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return res.status(400).json({
      status: "NotOk",
      message: "El cuerpo debe ser un objeto JSON",
    });
  }

  const allowedFields = new Set([...REQUIRED_FIELDS, "services"]);
  const errors = [];
  const unknownFields = Object.keys(data).filter(
    (field) => !allowedFields.has(field),
  );
  if (unknownFields.length > 0) {
    errors.push(`Campos no permitidos: ${unknownFields.join(", ")}`);
  }

  const missingFields = REQUIRED_FIELDS.filter(
    (field) =>
      typeof data[field] !== "string" || data[field].trim().length === 0,
  );
  if (missingFields.length > 0) {
    errors.push(`Campos obligatorios inválidos: ${missingFields.join(", ")}`);
  }

  if (
    typeof data.clientEmail === "string" &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.clientEmail.trim())
  ) {
    errors.push("clientEmail debe ser un correo válido");
  }

  if (typeof data.date === "string") {
    const date = new Date(`${data.date}T00:00:00.000Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(data.date) ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== data.date
    ) {
      errors.push("date debe tener formato YYYY-MM-DD y ser una fecha válida");
    }
  }

  if (
    typeof data.time === "string" &&
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time)
  ) {
    errors.push("time debe tener formato HH:mm");
  }

  if (
    data.services !== undefined &&
    (!Array.isArray(data.services) || data.services.length > 0)
  ) {
    errors.push("services debe omitirse o ser un array vacío al crear");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      status: "NotOk",
      message: "Datos de la reserva inválidos",
      errors,
    });
  }

  next();
}