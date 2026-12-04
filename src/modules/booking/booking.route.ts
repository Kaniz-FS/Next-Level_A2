import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

// Book tickets
router.post("/", authMiddleware.verifyToken, bookingController.bookingTickets);

// Get logged-in user's bookings
router.get("/", authMiddleware.verifyToken, bookingController.getUserBookings);

// Cancel booking
router.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  bookingController.cancelBooking,
);

export const bookingRoute = router;
