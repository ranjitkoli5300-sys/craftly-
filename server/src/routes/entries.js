import express from "express";

const router = express.Router();

const entries = [
  { _id: "demo-1", id: "JF-1024", trader: "Ramesh Patel", lot: "LOT-241", workIn: 240, workOut: 180, status: "In progress", date: "7 Dec, 10:30", dateKey: "2026-12-07" },
  { _id: "demo-2", id: "JF-1023", trader: "Jignesh Shah", lot: "LOT-240", workIn: 320, workOut: 320, status: "Completed", date: "7 Dec, 09:45", dateKey: "2026-12-07" },
  { _id: "demo-3", id: "JF-1022", trader: "Kiran Traders", lot: "LOT-239", workIn: 180, workOut: 120, status: "In progress", date: "6 Dec, 16:20", dateKey: "2026-12-06" },
  { _id: "demo-4", id: "JF-1021", trader: "Amit Textiles", lot: "LOT-238", workIn: 450, workOut: 450, status: "Completed", date: "6 Dec, 14:10", dateKey: "2026-12-06" },
  { _id: "demo-5", id: "JF-1020", trader: "Paresh & Sons", lot: "LOT-237", workIn: 200, workOut: 86, status: "Pending", date: "6 Dec, 11:55", dateKey: "2026-12-06" },
  { _id: "demo-6", id: "JF-1019", trader: "Vijay Enterprises", lot: "LOT-236", workIn: 175, workOut: 100, status: "In progress", date: "5 Dec, 17:30", dateKey: "2026-12-05" },
  { _id: "demo-7", id: "JF-1018", trader: "Neelam Industries", lot: "LOT-235", workIn: 275, workOut: 275, status: "Completed", date: "5 Dec, 15:05", dateKey: "2026-12-05" },
  { _id: "demo-8", id: "JF-1017", trader: "Hardik Fabrics", lot: "LOT-234", workIn: 150, workOut: 125, status: "Completed", date: "5 Dec, 12:40", dateKey: "2026-12-05" },
  { _id: "demo-9", id: "JF-1016", trader: "Sagar Works", lot: "LOT-233", workIn: 210, workOut: 210, status: "Completed", date: "4 Dec, 16:15", dateKey: "2026-12-04" },
  { _id: "demo-10", id: "JF-1015", trader: "Dipak Trading", lot: "LOT-232", workIn: 300, workOut: 180, status: "In progress", date: "4 Dec, 13:25", dateKey: "2026-12-04" },
  { _id: "demo-11", id: "JF-1014", trader: "Mehul Corp", lot: "LOT-231", workIn: 160, workOut: 160, status: "Pending", date: "4 Dec, 10:10", dateKey: "2026-12-04" },
  { _id: "demo-12", id: "JF-1013", trader: "Rajesh Garments", lot: "LOT-230", workIn: 90, workOut: 60, status: "In progress", date: "3 Dec, 15:50", dateKey: "2026-12-03" }
];

const statuses = new Set(["In progress", "Completed", "Pending"]);
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let nextRecordId = entries.length + 1;

function isValidDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function formatEntryDate(dateKey) {
  const [, month, day] = dateKey.split("-").map(Number);
  return `${day} ${monthNames[month - 1]}, now`;
}

function validateEntry(entry) {
  const validQuantity = (value) => value !== "" && value !== null &&
    Number.isFinite(Number(value)) && Number(value) >= 0;
  return typeof entry.trader === "string" && entry.trader.trim().length > 0 &&
    typeof entry.lot === "string" && entry.lot.trim().length > 0 &&
    validQuantity(entry.workIn) && validQuantity(entry.workOut) &&
    statuses.has(entry.status) && isValidDateKey(entry.dateKey);
}

router.get("/", (request, response) => {
  response.json(entries);
});

router.post("/", (request, response) => {
  const payload = request.body || {};
  const trader = typeof payload.trader === "string" ? payload.trader.trim() : "";
  const lot = typeof payload.lot === "string" ? payload.lot.trim() : "";
  const entryData = { ...payload, trader, lot };

  if (!validateEntry(entryData)) {
    return response.status(400).json({ message: "Enter a trader, lot, valid quantities, status, and date." });
  }

  const duplicate = entries.some((entry) =>
    entry.trader.toLowerCase() === trader.toLowerCase() &&
    entry.lot.toLowerCase() === lot.toLowerCase()
  );
  if (duplicate) {
    return response.status(409).json({ message: "Duplicate entry: this trader and lot already exist." });
  }

  const number = entries.reduce((maximum, entry) => {
    const value = Number(entry.id.split("-")[1]);
    return Number.isFinite(value) ? Math.max(maximum, value) : maximum;
  }, 1024) + 1;
  const created = {
    ...entryData,
    _id: `demo-${nextRecordId++}`,
    id: `JF-${number}`,
    workIn: Number(entryData.workIn),
    workOut: Number(entryData.workOut),
    date: formatEntryDate(entryData.dateKey)
  };
  entries.unshift(created);
  return response.status(201).json(created);
});

router.patch("/:id", (request, response) => {
  const index = entries.findIndex((entry) => entry._id === request.params.id);
  if (index === -1) return response.status(404).json({ message: "Entry not found." });

  const updates = request.body || {};
  const updated = { ...entries[index] };
  for (const field of ["trader", "lot", "workIn", "workOut", "status", "dateKey"]) {
    if (updates[field] !== undefined) updated[field] = updates[field];
  }
  if (!validateEntry(updated)) {
    return response.status(400).json({ message: "Enter valid entry details." });
  }

  const duplicate = entries.some((entry, entryIndex) =>
    entryIndex !== index &&
    entry.trader.toLowerCase() === updated.trader.trim().toLowerCase() &&
    entry.lot.toLowerCase() === updated.lot.trim().toLowerCase()
  );
  if (duplicate) {
    return response.status(409).json({ message: "Duplicate entry: this trader and lot already exist." });
  }

  entries[index] = {
    ...updated,
    trader: updated.trader.trim(),
    lot: updated.lot.trim(),
    workIn: Number(updated.workIn),
    workOut: Number(updated.workOut),
    date: formatEntryDate(updated.dateKey)
  };
  return response.json(entries[index]);
});

router.delete("/:id", (request, response) => {
  const index = entries.findIndex((entry) => entry._id === request.params.id);
  if (index === -1) return response.status(404).json({ message: "Entry not found." });
  entries.splice(index, 1);
  return response.status(204).send();
});

export default router;
