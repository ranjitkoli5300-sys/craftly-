import express from "express";
import cors from "cors";
import entriesRouter from "./routes/entries.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/entries", entriesRouter);

app.get("/api/health", (request, response) => {
  response.json({ status: "ok", storage: "in-memory demo data" });
});

app.use((error, request, response, next) => {
  console.error(error);
  response.status(error.name === "ValidationError" ? 400 : 500).json({
    message: error.message
  });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`JobFlow server listening on port ${port}`);
});
