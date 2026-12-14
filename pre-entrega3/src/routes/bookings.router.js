import { Router } from "express";
import { fileURLToPath } from "node:url";
import { validateBooking } from "../middlewares/validateBooking.middleware.js";
import BookingManager from "../managers/BookingManager.js";

const router = Router();
const bookingManager = new BookingManager(
  fileURLToPath(new URL("../data/bookings.json", import.meta.url)),
  fileURLToPath(new URL("../data/services.json", import.meta.url)),
);

function isValidId(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

router.get("/", async (req, res) => {
  try {
    const bookings = await bookingManager.getBookings();
    return res.json({ status: "Ok", payload: bookings });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: "NotOk",
      message: "Error al obtener las reservas",
    });
  }
});

router.post("/", validateBooking, async (req, res) => {
  try {
    const result = await bookingManager.createBooking(req.body);
    return res.status(201).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: "NotOk",
      message: "Error al crear la reserva",
    });
  }
});

router.get("/:bid", async (req, res) => {
  const { bid } = req.params;
  if (!isValidId(bid)) {
    return res.status(400).json({
      status: "NotOk",
      message: "El id de la reserva debe ser un entero positivo",
    });
  }

  try {
    const booking = await bookingManager.getBookingById(bid);
    if (!booking) {
      return res.status(404).json({
        status: "NotOk",
        message: "Reserva no encontrada",
      });
    }
    return res.json({ status: "Ok", payload: booking });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: "NotOk",
      message: "Error al obtener la reserva",
    });
  }
});

router.delete("/:bid", async (req, res) => {
  const { bid } = req.params;
  if (!isValidId(bid)) {
    return res.status(400).json({
      status: "NotOk",
      message: "El id de la reserva debe ser un entero positivo",
    });
  }

  try {
    const result = await bookingManager.deleteBooking(bid);
    if (result.status === "NotOk") {
      return res.status(404).json({
        status: "NotOk",
        message: "Reserva no encontrada",
      });
    }
    return res.json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: "NotOk",
      message: "Error al eliminar la reserva",
    });
  }
});

router.post("/:bid/services/:sid", async (req, res) => {
  const { bid, sid } = req.params;
  if (!isValidId(bid) || !isValidId(sid)) {
    return res.status(400).json({
      status: "NotOk",
      message: "Los ids deben ser enteros positivos",
    });
  }

  try {
    const result = await bookingManager.addServiceToBooking(bid, sid);
    if (result.status === "NotOk") {
      return res.status(404).json({
        status: "NotOk",
        message: "Reserva o servicio no encontrado",
      });
    }
    return res.json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: "NotOk",
      message: "Error al agregar el servicio a la reserva",
    });
  }
});

export default router;