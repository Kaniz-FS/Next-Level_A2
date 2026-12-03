import type { Request, RequestHandler, Response } from "express";
import { eventService } from "./event.service.js";

// create event
const createEvent = async (req: Request, res: Response) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      req.body;

    // validation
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
        message: "All fields are required!",
        data: null,
      });
      return;
    }

    if (
      typeof total_seats !== "number" ||
      !Number.isInteger(total_seats) ||
      total_seats <= 0
    ) {
      res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer.",
        data: null,
      });
      return;
    }

    if (typeof price !== "number" || price < 0 || !Number.isFinite(price)) {
      res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number.",
        data: null,
      });
      return;
    }

    if (Number.isNaN(Date.parse(date))) {
      res.status(400).json({
        success: false,
        message: "Invalid event date.",
        data: null,
      });
      return;
    }

    // organizer ID from JWT
    const organizer_id = req.user?.id;

    if (!organizer_id) {
      res.status(401).json({
        success: false,
        message: "Unauthorized user.",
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
      organizer_id as number,
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      data: null,
    });
  }
};

const getAllEvents: RequestHandler = async (req, res) => {
  try {
    const result = await eventService.getAllEvents(req.query.search as string);

    res.status(200).send({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error: unknown) {
    res.status(500).send({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
      data: null,
    });
  }
};

// getSingleEvent
const getSingleEvent: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);

    // validation
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).send({
        success: false,
        message: "Invalid Event ID.",
        data: null,
      });
      return;
    }

    const result = await eventService.getSingleEvent(id);

    if (!result) {
      res.status(404).send({
        success: false,
        message: "Event not found.",
        data: null,
      });
      return;
    }

    res.status(200).send({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: unknown) {
    res.status(500).send({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
      data: null,
    });
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
};
