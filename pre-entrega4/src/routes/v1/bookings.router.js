import { Router } from "express";
import { validateBooking } from "../../middlewares/validateBooking.middleware.js";
import { bookingsController } from "../../controllers/bookings.controller.js";

const router = Router();

router.get("/", bookingsController.getBookings);
router.post("/", validateBooking, bookingsController.createBooking);
router.get("/:bid", bookingsController.getBookingById);
router.delete("/:bid", bookingsController.deleteBooking);
router.post("/:bid/services/:sid", bookingsController.addServiceToBooking);

export default router;
