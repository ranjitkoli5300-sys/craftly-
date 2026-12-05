import express from "express";
import Entry from "../models/Entry.js";

const router = express.Router();

router.get("/", async (request, response, next) => {
  try {
    const entries = await Entry.find().sort({ createdAt: -1 });
    response.json(entries);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const trader = request.body.trader?.trim();
    const lot = request.body.lot?.trim();
    if (!trader || !lot) {
      return response.status(400).json({ message: "Trader name and lot number are required." });
    }
    const duplicate = await Entry.findOne({
      trader: { $regex: `^${trader.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
      lot: { $regex: `^${lot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
    });
    if (duplicate) {
      return response.status(409).json({ message: "Duplicate entry: this trader and lot already exist." });
    }
    const allEntries = await Entry.find({}, "id").lean();
    const number = allEntries.reduce((maximum, entry) => {
      const value = Number(entry.id?.split("-")[1]);
      return Number.isFinite(value) ? Math.max(maximum, value) : maximum;
    }, 1024) + 1;
    const dateKey = request.body.dateKey || "2026-12-07";
    const dateParts = dateKey.split("-");
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const date = `${Number(dateParts[2])} ${monthNames[Number(dateParts[1]) - 1]}, now`;
    const entry = await Entry.create({
      ...request.body,
      id: `JF-${number}`,
      date,
      dateKey
    });
    response.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (request, response, next) => {
  try {
    const entry = await Entry.findByIdAndUpdate(request.params.id, request.body, {
      new: true,
      runValidators: true
    });
    if (!entry) return response.status(404).json({ message: "Entry not found" });
    response.json(entry);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (request, response, next) => {
  try {
    const entry = await Entry.findByIdAndDelete(request.params.id);
    if (!entry) return response.status(404).json({ message: "Entry not found" });
    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
