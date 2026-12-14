const REQUIRED_FIELDS = [
  "name",
  "description",
  "duration",
  "price",
  "category",
  "available",
];

export function validateService(req, res, next) {
  const data = req.body;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return res.status(400).json({
      status: "NotOk",
      message: "El cuerpo debe ser un objeto JSON",
    });
  }

  const allowedFields = new Set(REQUIRED_FIELDS);
  const errors = [];
  const unknownFields = Object.keys(data).filter(
    (field) => !allowedFields.has(field),
  );
  if (unknownFields.length > 0) {
    errors.push(`Campos no permitidos: ${unknownFields.join(", ")}`);
  }

  if (req.method === "POST") {
    const missingFields = REQUIRED_FIELDS.filter(
      (field) => data[field] === undefined || data[field] === null,
    );
    if (missingFields.length > 0) {
      errors.push(`Faltan campos obligatorios: ${missingFields.join(", ")}`);
    }
  } else if (Object.keys(data).length === 0) {
    errors.push("Ingresa al menos un campo para modificar");
  }

  for (const field of ["name", "description", "category"]) {
    if (
      data[field] !== undefined &&
      (typeof data[field] !== "string" || data[field].trim().length === 0)
    ) {
      errors.push(`${field} debe ser un texto no vacío`);
    }
  }

  if (
    data.duration !== undefined &&
    (!Number.isInteger(data.duration) || data.duration <= 0)
  ) {
    errors.push("duration debe ser un entero mayor que cero");
  }

  if (
    data.price !== undefined &&
    (typeof data.price !== "number" ||
      !Number.isFinite(data.price) ||
      data.price < 0)
  ) {
    errors.push("price debe ser un número mayor o igual a cero");
  }

  if (data.available !== undefined && typeof data.available !== "boolean") {
    errors.push("available debe ser booleano");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      status: "NotOk",
      message: "Datos del servicio inválidos",
      errors,
    });
  }

  next();
}
