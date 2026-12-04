import React, { useState } from "react";

const EventForm = ({ onAddEvent }) => {
  const [newEvent, setNewEvent] = useState({
    name: "",
    description: "",
    startDateTime: "",
    endDateTime: "",
  });

  // Handle input changes in the form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewEvent((prev) => ({ ...prev, [name]: value }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || "http://localhost:5001"}/api/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newEvent),
      });

      const savedEvent = await response.json();
      onAddEvent(savedEvent); // Call the callback to update the parent state
      setNewEvent({ name: "", description: "", startDateTime: "", endDateTime: "" }); // Reset the form
    } catch (error) {
      console.error("Error adding event:", error);
    }
  };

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

      if (!response.ok) throw new Error("Failed to add event");

      const savedEvent = await response.json();
      handleAddEvent(savedEvent);
    } catch (error) {
      console.error("Error creating event:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        name="name"
        placeholder="Event Name"
        value={newEvent.name}
        onChange={handleInputChange}
        required
      />
      <input
        type="text"
        name="description"
        placeholder="Description"
        value={newEvent.description}
        onChange={handleInputChange}
        required
      />
      <input
        type="datetime-local"
        name="startDateTime"
        value={newEvent.startDateTime}
        onChange={handleInputChange}
        required
      />
      <input
        type="datetime-local"
        name="endDateTime"
        value={newEvent.endDateTime}
        onChange={handleInputChange}
        required
      />
      <button type="submit">Add Event</button>
    </form>
  );
};

export default EventForm;