const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = 5001;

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

// Middleware
app.use(cors({
    origin: "*", // Allow all origins
    methods: ["GET", "POST", "PUT", "DELETE"], // Allow specific HTTP methods
    allowedHeaders: ["Content-Type", "Authorization"], // Allow specific headers
  }));
app.use(express.json());

app.post("/api/events", async (req, res) => {
  try {
    const { name, description, startDateTime, endDateTime } = req.body;

    // Create a new event document
    const newEvent = new Event({
      name,
      description,
      startDateTime,
      endDateTime,
    });

    // Save the event to the database
    const savedEvent = await newEvent.save();
    res.status(201).json(savedEvent); // Respond with the saved event
  } catch (error) {
    console.error("Error creating event:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/api/test", (req, res) => {
    console.log("Received request for /api/test"); // Log when the route is hit
    res.send("Test route is working!");
  });
// Connect to MongoDB
mongoose
  .connect("mongodb://localhost:27017/calendar") // Simplified connection string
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
app.get("/api/events", async (req, res) => {
    try {
      console.log("Received request for /api/events"); // Log when the route is hit
      const events = await Event.find(); // Fetch all events from MongoDB
      console.log("Fetched events:", events); // Log the fetched events
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });