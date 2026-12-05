import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import entriesRouter from "./routes/entries.js";
import Entry from "./models/Entry.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/entries", entriesRouter);

app.get("/api/health", (request, response) => {
  response.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

app.use((error, request, response, next) => {
  console.error(error);
  response.status(error.name === "ValidationError" ? 400 : 500).json({
    message: error.message
  });
});

mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/jobflow")
  .then(async () => {
    console.log("MongoDB connected");
    const count = await Entry.countDocuments();
    const entriesWithoutDateKey = await Entry.find({ dateKey: { $exists: false } });
    for (const entry of entriesWithoutDateKey) {
      const match = entry.date?.match(/\b(\d{1,2})\s+Dec\b/);
      if (match) {
        entry.dateKey = `2026-12-${match[1].padStart(2, "0")}`;
        await entry.save();
      }
    }
    if (count === 0) {
      await Entry.insertMany([
        { id: "JF-1024", trader: "Ramesh Patel", lot: "LOT-241", workIn: 240, workOut: 180, status: "In progress", date: "7 Dec, 10:30", dateKey: "2026-12-07" },
        { id: "JF-1023", trader: "Jignesh Shah", lot: "LOT-240", workIn: 320, workOut: 320, status: "Completed", date: "7 Dec, 09:45", dateKey: "2026-12-07" },
        { id: "JF-1022", trader: "Kiran Traders", lot: "LOT-239", workIn: 180, workOut: 120, status: "In progress", date: "6 Dec, 16:20", dateKey: "2026-12-06" },
        { id: "JF-1021", trader: "Amit Textiles", lot: "LOT-238", workIn: 450, workOut: 450, status: "Completed", date: "6 Dec, 14:10", dateKey: "2026-12-06" },
        { id: "JF-1020", trader: "Paresh & Sons", lot: "LOT-237", workIn: 200, workOut: 86, status: "Pending", date: "6 Dec, 11:55", dateKey: "2026-12-06" },
        { id: "JF-1019", trader: "Vijay Enterprises", lot: "LOT-236", workIn: 175, workOut: 100, status: "In progress", date: "5 Dec, 17:30", dateKey: "2026-12-05" },
        { id: "JF-1018", trader: "Neelam Industries", lot: "LOT-235", workIn: 275, workOut: 275, status: "Completed", date: "5 Dec, 15:05", dateKey: "2026-12-05" },
        { id: "JF-1017", trader: "Hardik Fabrics", lot: "LOT-234", workIn: 150, workOut: 125, status: "Completed", date: "5 Dec, 12:40", dateKey: "2026-12-05" },
        { id: "JF-1016", trader: "Sagar Works", lot: "LOT-233", workIn: 210, workOut: 210, status: "Completed", date: "4 Dec, 16:15", dateKey: "2026-12-04" },
        { id: "JF-1015", trader: "Dipak Trading", lot: "LOT-232", workIn: 300, workOut: 180, status: "In progress", date: "4 Dec, 13:25", dateKey: "2026-12-04" },
        { id: "JF-1014", trader: "Mehul Corp", lot: "LOT-231", workIn: 160, workOut: 160, status: "Pending", date: "4 Dec, 10:10", dateKey: "2026-12-04" },
        { id: "JF-1013", trader: "Rajesh Garments", lot: "LOT-230", workIn: 90, workOut: 60, status: "In progress", date: "3 Dec, 15:50", dateKey: "2026-12-03" }
      ]);
      console.log("Demo entries seeded");
    }
  })
  .catch((error) => console.error("MongoDB connection failed:", error.message));

app.listen(port, "127.0.0.1", () => {
  console.log(`JobFlow server listening on http://localhost:${port}`);
});
