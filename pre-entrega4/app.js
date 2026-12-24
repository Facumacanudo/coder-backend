import express from "express";
import servicesRouter from "./src/routes/services.router.js";
import RoutingDetector from "./src/middlewares/routingDetector.middleware.js";
import bookingsRouter from "./src/routes/bookings.router.js";

const app = express();

app.use(express.json());
app.use(RoutingDetector);
app.use("/api/services", servicesRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/v1/services", servicesRouter);
app.use("/api/v1/bookings", bookingsRouter);

app.use((req, res) => {
  res.status(404).json({
    status: "NotOk",
    message: "Ruta no encontrada",
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error(error);
  const status = error.status === 400 ? 400 : 500;
  res.status(status).json({
    status: "NotOk",
    message: status === 400 ? "JSON inválido" : "Error interno del servidor",
  });
});

export default app;
