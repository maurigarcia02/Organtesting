import React, { useState, useRef, useEffect } from "react";

const HOUR_HEIGHT = 40; // px per hour, must match the CSS gradient
const SNAP_MINUTES = 15;
const DAY_HEIGHT = HOUR_HEIGHT * 24;

let grabOffset = 0; // shared between columns during a drag

const yToMinutes = (y) => {
  const clamped = Math.max(0, Math.min(y, DAY_HEIGHT));
  const minutes = (clamped / HOUR_HEIGHT) * 60;
  return Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;
};

const minutesToY = (minutes) => (minutes / 60) * HOUR_HEIGHT;

// 0 -> "12 a.m.", 13 -> "1 p.m."
const formatHour = (hour) => {
  const suffix = hour < 12 ? "a.m." : "p.m.";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h} ${suffix}`;
};

const HOURS = Array.from({ length: 24 }, (_, i) => i);

function DayColumn({ day, events, onMoveEvent, onCreateEvent }) {
  const [isOver, setIsOver] = useState(false);
  const [selection, setSelection] = useState(null); // { startMin, endMin }
  
  const bodyRef = useRef(null);
  const anchorRef = useRef(null);
  const selectionRef = useRef(null);
  const isSelecting = selection !== null;
  
  const grabOffsetRef = useRef(0); // px between event top and cursor on drag start
  

  const dayEvents = events.filter(
    (e) => new Date(e.startDateTime).toDateString() === day.toDateString()
  );

  // ----- Drag to move -----
  const handleDragStart = (e, eventId) => {
    const rect = e.currentTarget.getBoundingClientRect();
    grabOffsetRef.current = e.clientY - rect.top;
    e.dataTransfer.setData("text/plain", eventId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setIsOver(true);
  };
  // ---- Drop to move -----
  const handleDrop = (e) => {
    e.preventDefault();
    setIsOver(false);
    const eventId = e.dataTransfer.getData("text/plain");
    if (!eventId) return;

    const rect = bodyRef.current.getBoundingClientRect();
    const newStartMin = yToMinutes(e.clientY - rect.top - grabOffsetRef.current); // Adjust for the grab offset
    onMoveEvent(eventId, day, newStartMin);
  };

  // ----- Drag to create -----
  const getMinutes = (clientY) => {
    const rect = bodyRef.current.getBoundingClientRect();
    return yToMinutes(clientY - rect.top);
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0 || e.target.closest(".event")) return; // Only left click and not on an event
    const startMin = getMinutes(e.clientY); 
    anchorRef.current = startMin;
    const sel = { startMin, endMin: startMin };
    selectionRef.current = sel;
    setSelection(sel);
  };

  useEffect(() => {
    if (!isSelecting) return;

    const handleMouseMove = (e) => {
      const current = getMinutes(e.clientY);
      const anchor = anchorRef.current;
      const next = {
        startMin: Math.min(anchor, current),
        endMin: Math.max(anchor, current),
      };
      selectionRef.current = next;
      setSelection(next);
    };

    const handleMouseUp = () => {
      const { startMin, endMin } = selectionRef.current; // Get the final selection
      selectionRef.current = null;
      anchorRef.current = null;
      setSelection(null);

      // Require a different end point
      if (endMin === startMin) return;

      const start = new Date(day);
      start.setHours(0, startMin, 0, 0);
      const end = new Date(day);
      end.setHours(0, endMin, 0, 0);

      onCreateEvent(start, end);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSelecting, day, onCreateEvent]);

  return (
    <div
      className={`day-column ${isOver ? "drag-over" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
    >
      <h3>{day.toDateString()}</h3>

      <div
        ref={bodyRef}
        className="day-body"
        style={{ height: DAY_HEIGHT }}
        onMouseDown={handleMouseDown}
      >
        

        {selection && (
          <div
            className="selection-preview"
            style={{
              top: minutesToY(selection.startMin),
              height: Math.max(
                minutesToY(selection.endMin - selection.startMin),
                minutesToY(SNAP_MINUTES)
              ),
            }}
          />
        )}

        {dayEvents.map((event) => {
          const start = new Date(event.startDateTime);
          const end = new Date(event.endDateTime);
          const startMin = start.getHours() * 60 + start.getMinutes();
          const duration = (end - start) / 60000;

          return (
            <div
              key={event._id}
              className="event"
              draggable
              onDragStart={(e) => handleDragStart(e, event._id)}
              style={{
                top: minutesToY(startMin),
                height: Math.max(minutesToY(duration), 20),
              }}
            >
              {event.name}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DayColumn;