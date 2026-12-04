import type { RequestHandler } from "express";
import { bookingService } from "./booking.service.js";

// Book tickets
const bookingTickets: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const { event_id, tickets_booked } = req.body ?? {};

    const errors = [];

    if (!Number.isInteger(event_id) || event_id <= 0) {
      errors.push({
        field: "event_id",
        message: "Must be a positive integer",
      });
    }

    if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
      errors.push({
        field: "tickets_booked",
        message: "Must be at least 1",
      });
    }

    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors,
      });
      return;
    }

    const result = await bookingService.bookingTickets(
      event_id,
      req.user.id,
      tickets_booked,
    );

    if (result === "EVENT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    if (result === "OWN_EVENT") {
      res.status(403).json({
        success: false,
        message: "You cannot book your own event",
      });
      return;
    }

    if (result === "EVENT_PASSED") {
      res.status(400).json({
        success: false,
        message: "Cannot book a past event",
      });
      return;
    }

    if (result === "INSUFFICIENT_SEATS") {
      res.status(400).json({
        success: false,
        message: "Insufficient available seats for this event",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get user bookings
const getUserBookings: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const result = await bookingService.getUserBookings(req.user.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel booking
const cancelBooking: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "id",
            message: "Must be a positive integer",
          },
        ],
      });
      return;
    }

    const result = await bookingService.cancelBooking(id, req.user.id);

    if (result === "BOOKING_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Booking not found",
      });
      return;
    }

    if (result === "NOT_OWNER") {
      res.status(403).json({
        success: false,
        message: "You are not allowed to cancel this booking",
      });
      return;
    }

    if (result === "ALREADY_CANCELLED") {
      res.status(409).json({
        success: false,
        message: "Booking is already cancelled",
      });
      return;
    }

    if (result === "EVENT_PASSED") {
      res.status(400).json({
        success: false,
        message: "Cannot cancel booking after the event has started",
      });
      return;
    }

    if (result === "EVENT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Event not Found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  bookingTickets,
  getUserBookings,
  cancelBooking,
};
