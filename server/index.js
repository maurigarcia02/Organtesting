const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = 5001;

// Middleware (must be registered before routes)
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// Connect to MongoDB
mongoose
  .connect("mongodb://localhost:27017/calendar")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("Error connecting to MongoDB:", err));

// Define Event Schema and Model
const eventSchema = new mongoose.Schema({
  name: String,
  description: String,
  startDateTime: String,
  endDateTime: String,
});

const Event = mongoose.model("Event", eventSchema);

// API Routes
app.get("/api/test", (req, res) => {
  res.send("Test route is working!");
});

app.get("/api/events", async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.post("/api/events", async (req, res) => {
  try {
    const { name, description, startDateTime, endDateTime } = req.body;
    const savedEvent = await new Event({
      name,
      description,
      startDateTime,
      endDateTime,
    }).save();
    res.status(201).json(savedEvent);
  } catch (error) {
    console.error("Error creating event:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.put("/api/events/:id", async (req, res) => {
  try {
    const { name, description, startDateTime, endDateTime } = req.body;
    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      { name, description, startDateTime, endDateTime },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (error) {
    console.error("Error updating event:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});