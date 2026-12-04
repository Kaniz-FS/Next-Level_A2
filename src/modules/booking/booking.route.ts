import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

const router = Router();

router.post("/", authMiddleware.verifyToken, bookingController.bookingTickets);

router.get("/", authMiddleware.verifyToken, bookingController.getUserBookings);

router.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  bookingController.cancelBooking,
);

export const bookingRoute = router;
