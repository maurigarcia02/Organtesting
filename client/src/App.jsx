import React, { useState, useEffect } from "react";
import DayColumn from "./Components/DayColumn";
import EventForm from "./Components/EventForm";
import "./App.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001";

function App() {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]); // Initialize with an empty array

  // Fetch events from the API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch(`${API_URL}/api/events`); // Replace with your API URL
        const data = await response.json();
        setEvents(data); // Update state with fetched events
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    fetchEvents();
  }, []); // Empty dependency array ensures this runs only once

  const startOfWeek = new Date(date);
  startOfWeek.setDate(date.getDate() - date.getDay()); // Start of the week (Sunday)

  const daysOfWeek = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(startOfWeek);
    day.setDate(startOfWeek.getDate() + i);
    return day;
  });

  // Callback to add a new event to the state
  const handleAddEvent = (newEvent) => {
    setEvents((prevEvents) => [...prevEvents, newEvent]);
  };

  // Format a Date as local "YYYY-MM-DDTHH:mm:ss" (matches datetime-local format)
  const toLocalISO = (d) => {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}:00`;
  };
  
  // Create an event from a click-and-drag selection
  const handleCreateEvent = async (start, end) => {
    const name = window.prompt("Event name:");
    if (!name) return;

    const newEvent = {
      name,
      description: "",
      startDateTime: toLocalISO(start),
      endDateTime: toLocalISO(end),
    };

    try {
      const response = await fetch(`${API_URL}/api/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEvent),
      });
      if (!response.ok) throw new Error("Failed to create event");
      const saved = await response.json();
      setEvents((prev) => [...prev, saved]);
    } catch (error) {
      console.error("Error creating event:", error);
    }
  };

  // Move an event to a different day (drag and drop), keeping its time
  const handleMoveEvent = async (eventId, newDay) => {
    const original = events.find((e) => e._id === eventId); // Find the original event by ID
    if (!original) return;

    const oldStart = new Date(original.startDateTime);
    const oldEnd = new Date(original.endDateTime);
    const duration = oldEnd - oldStart;

    const newStart = new Date(newDay);
    newStart.setHours(oldStart.getHours(), oldStart.getMinutes(), 0, 0);
    if (newStart.toDateString() === oldStart.toDateString()) return;
    const newEnd = new Date(newStart.getTime() + duration);

    const updated = {
      ...original,
      startDateTime: toLocalISO(newStart),
      endDateTime: toLocalISO(newEnd),
    };

    // Optimistic update
    setEvents((prev) => prev.map((e) => (e._id === eventId ? updated : e)));

    try {
      const response = await fetch(`${API_URL}/api/events/${eventId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!response.ok) throw new Error("Failed to update event");
    } catch (error) {
      console.error("Error moving event:", error);
      setEvents((prev) => prev.map((e) => (e._id === eventId ? original : e)));
    }
  };

  return (
    <div>
      <h1>7-Day Calendar View</h1>

      {/* Event Form */}
      <EventForm onAddEvent={handleAddEvent} />

      <div className="week-view">
        {daysOfWeek.map((day, index) => (
          <DayColumn
            key={index}
            day={day}
            events={events}
            onMoveEvent={handleMoveEvent}
            onCreateEvent={handleCreateEvent}
          />
        ))}
      </div>
    </div>
  );
}

export default App;