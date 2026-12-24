import { fileURLToPath } from "node:url";
import BookingManager from "../managers/BookingManager.js";

const bookingManager = new BookingManager(
  fileURLToPath(new URL("../data/bookings.json", import.meta.url)),
  fileURLToPath(new URL("../data/services.json", import.meta.url)),
);

function isValidId(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

export function createBookingsController(manager = bookingManager) {
  return {
    async createBooking(req, res) {
      try {
        const result = await manager.createBooking(req.body);
        return res.status(201).json(result);
      } catch (error) {
        console.error(error);
        return res.status(500).json({
          status: "NotOk",
          message: "Error al crear la reserva",
        });
      }
    },

    async getBookings(req, res) {
      try {
        const bookings = await manager.getBookings();
        return res.json({ status: "Ok", payload: bookings });
      } catch (error) {
        console.error(error);
        return res.status(500).json({
          status: "NotOk",
          message: "Error al obtener las reservas",
        });
      }
    },

    async getBookingById(req, res) {
      if (!isValidId(req.params.bid)) {
        return res.status(400).json({
          status: "NotOk",
          message: "El id de la reserva debe ser un entero positivo",
        });
      }

      try {
        const booking = await manager.getBookingById(req.params.bid);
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
    },

    async deleteBooking(req, res) {
      if (!isValidId(req.params.bid)) {
        return res.status(400).json({
          status: "NotOk",
          message: "El id de la reserva debe ser un entero positivo",
        });
      }

      try {
        const result = await manager.deleteBooking(req.params.bid);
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
    },

    async addServiceToBooking(req, res) {
      const { bid, sid } = req.params;
      if (!isValidId(bid) || !isValidId(sid)) {
        return res.status(400).json({
          status: "NotOk",
          message: "Los ids deben ser enteros positivos",
        });
      }

      try {
        const result = await manager.addServiceToBooking(bid, sid);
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
    },
  };
}

export const bookingsController = createBookingsController();
