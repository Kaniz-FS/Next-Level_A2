import type { RequestHandler } from "express";
import { eventService } from "./event.service.js";

// createEvent
const createEvent: RequestHandler = async (req, res, next) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      req.body ?? {};

    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !location ||
      total_seats === undefined ||
      price === undefined
    ) {
      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "body",
            message: "All fields are required",
          },
        ],
      });
      return;
    }

    const stringField = { title, description, category, location };

    for (const [field, value] of Object.entries(stringField)) {
      if (typeof value !== "string" || value.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Validation Error",
          errors: [
            {
              field,
              message: "Must be a non-empty string",
            },
          ],
        });
        return;
      }
    }

    if (
      typeof total_seats !== "number" ||
      !Number.isInteger(total_seats) ||
      total_seats <= 0
    ) {
      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "total_seats",
            message: "Must be a positive integer",
          },
        ],
      });
      return;
    }

    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "price",
            message: "Must be a valid non-negative number",
          },
        ],
      });
      return;
    }

    if (typeof date !== "string" || Number.isNaN(Date.parse(date))) {
      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "date",
            message: "Must be a valid date",
          },
        ],
      });
      return;
    }

    const organizer_id = req.user?.id;

    if (!organizer_id) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
        data: null,
      });
      return;
    }

    const result = await eventService.createEvent(
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    console.log("Create Event Error:", error);

    next(error);
  }
};

// getAllEvents
const getAllEvents: RequestHandler = async (req, res, next) => {
  try {
    const result = await eventService.getAllEvents(req.query.search as string);

    res.status(200).send({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.log("Get All Events Error:", error);

    next(error);
  }
};

// getSingleEvent
const getSingleEvent: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).send({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "id",
            message: "Must be a valid positive integer",
          },
        ],
      });
      return;
    }

    const result = await eventService.getSingleEvent(id);

    if (!result) {
      res.status(404).send({
        success: false,
        message: "Event not found",
        data: null,
      });
      return;
    }

    res.status(200).send({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.log("Get Single Event Error:", error);

    next(error);
  }
};

// updateEvent
const updateEvent: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const payload = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).send({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "id",
            message: "Must be a valid positive integer",
          },
        ],
      });
      return;
    }

    if (
      !payload ||
      typeof payload !== "object" ||
      Array.isArray(payload) ||
      Object.keys(payload).length === 0
    ) {
      res.status(400).send({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "body",
            message: "Request body cannot be empty",
          },
        ],
      });
      return;
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];

    const fields = Object.keys(payload);

    const invalidFields = fields.filter(
      (field) => !allowedFields.includes(field),
    );

    if (invalidFields.length > 0) {
      res.status(400).send({
        success: false,
        message: "Validation Error",
        errors: invalidFields.map((field) => ({
          field,
          message: "Invalid field",
        })),
      });
      return;
    }

    const stringFields = ["title", "description", "category", "location"];

    for (const field of stringFields) {
      if (
        payload[field] !== undefined &&
        (typeof payload[field] !== "string" || payload[field].trim() === "")
      ) {
        res.status(400).send({
          success: false,
          message: "Validation Error",
          errors: [
            {
              field,
              message: "Must be a non-empty string",
            },
          ],
        });
        return;
      }
    }

    if (
      payload.date !== undefined &&
      (typeof payload.date !== "string" ||
        Number.isNaN(Date.parse(payload.date)))
    ) {
      res.status(400).send({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "date",
            message: "Must be a valid date",
          },
        ],
      });
      return;
    }

    if (
      payload.total_seats !== undefined &&
      (typeof payload.total_seats !== "number" ||
        !Number.isInteger(payload.total_seats) ||
        payload.total_seats <= 0)
    ) {
      res.status(400).send({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "total_seats",
            message: "Must be a positive integer",
          },
        ],
      });
      return;
    }

    if (
      payload.price !== undefined &&
      (typeof payload.price !== "number" ||
        !Number.isFinite(payload.price) ||
        payload.price < 0)
    ) {
      res.status(400).send({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "price",
            message: "Must be a valid non-negative number",
          },
        ],
      });
      return;
    }

    const existingEvent = await eventService.getSingleEvent(id);

    if (!existingEvent) {
      res.status(404).send({
        success: false,
        message: "Event not found",
        data: null,
      });
      return;
    }

    if (!req.user) {
      res.status(401).send({
        success: false,
        message: "Unauthorized",
        data: null,
      });
      return;
    }

    const organizerId = Number(req.user.id);

    if (Number(existingEvent.organizer_id) !== organizerId) {
      res.status(403).send({
        success: false,
        message: "Forbidden: Can only update your own events",
        data: null,
      });
      return;
    }

    const result = await eventService.updateEvent(id, payload);

    if (result === "SOLD_TICKET_EXCEED") {
      res.status(400).send({
        success: false,
        message: "Total seats cannot be less than confirmed tickets sold",
        data: null,
      });
      return;
    }

    if (!result) {
      res.status(404).send({
        success: false,
        message: "Event not found",
        data: null,
      });
      return;
    }

    res.status(200).send({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    console.log("Update Event Error:", error);

    next(error);
  }
};

// deleteEvent
const deleteEvent: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).send({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "id",
            message: "Must be a valid positive integer",
          },
        ],
      });
      return;
    }

    const existingEvent = await eventService.getSingleEvent(id);

    if (!existingEvent) {
      res.status(404).send({
        success: false,
        message: "Event not found",
        data: null,
      });
      return;
    }

    if (!req.user) {
      res.status(401).send({
        success: false,
        message: "Unauthorized",
        data: null,
      });
      return;
    }

    const organizerId = Number(req.user.id);

    if (Number(existingEvent.organizer_id) !== organizerId) {
      res.status(403).send({
        success: false,
        message: "Forbidden: Can only delete your own events",
        data: null,
      });
      return;
    }

    const result = await eventService.deleteEvent(id);
    if (!result) {
      res.status(404).json({
        success: false,
        message: "Event not found",
        data: null,
      });
      return;
    }
    if (result === "CONFIRMED_BOOKING_EXIST") {
      res.status(400).send({
        success: false,
        message: "Cannot delete event because it has confirmed bookings",
        data: null,
      });
      return;
    }

    res.status(200).send({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    console.log("Delete Event Error:", error);

    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
