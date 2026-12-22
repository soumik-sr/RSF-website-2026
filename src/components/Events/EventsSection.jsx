
import { useEffect, useRef, useState } from "react";
import events from "./eventsData";
import "./Events.css";

export default function EventsSection() {
  const [index, setIndex] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const timeoutRef = useRef(null);
  const touchStartX = useRef(0);

  const next = () => setIndex((prev) => (prev + 1) % events.length);

  const prev = () =>
    setIndex((prev) => (prev - 1 + events.length) % events.length);

  // Auto slide (pause when gallery is open)
  useEffect(() => {
    if (selectedEvent) return;

    timeoutRef.current = setTimeout(next, 4000);

    return () => clearTimeout(timeoutRef.current);
  }, [index, selectedEvent]);

  // Gallery keyboard controls
  useEffect(() => {
    if (!selectedEvent) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedEvent(null);

      if (e.key === "ArrowRight") {
        setSelectedImageIndex((prev) =>
          (prev + 1) % selectedEvent.images.length
        );
      }

      if (e.key === "ArrowLeft") {
        setSelectedImageIndex((prev) =>
          (prev - 1 + selectedEvent.images.length) %
          selectedEvent.images.length
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedEvent]);

  // Swipe support
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) next();
    if (diff < -50) prev();
  };

  const openEvent = (event) => {
    if (event.images?.length) {
      setSelectedEvent(event);
      setSelectedImageIndex(0);
    }
  };

  const changeImage = (direction) => {
    setSelectedImageIndex((prev) =>
      (prev + direction + selectedEvent.images.length) %
      selectedEvent.images.length
    );
  };

  return (
    <section className="events-section">
      <h2 className="events-title">Events</h2>

      <div
        className="carousel"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {events.map((event, i) => {
          const offset = (i - index + events.length) % events.length;
          let className = "card";

          if (offset === 0) className += " active";
          else if (offset === 1 || offset === events.length - 1)
            className += " side";
          else className += " hidden";

          return (
            <a
              key={i}
              href={event.images?.length ? undefined : event.link}
              target={event.images?.length ? undefined : "_blank"}
              rel="noopener noreferrer"
              className={className}
              onClick={(e) => {
                if (event.images?.length) {
                  e.preventDefault();
                  openEvent(event);
                }
              }}
            >
              <img src={event.image} alt={event.title || "Event"} />

              <div className="overlay">
                <h3>{event.title}</h3>
                <p>{event.subtitle}</p>
                <span>{event.date}</span>

                {event.images?.length > 0 && (
                  <span className="gallery-hint">
                    View Photo Gallery →
                  </span>
                )}
              </div>
            </a>
          );
        })}

        <button className="nav left" onClick={prev}>←</button>
        <button className="nav right" onClick={next}>→</button>
      </div>

      {/* Photo Gallery Modal */}
      {selectedEvent && (
        <div
          className="gallery-modal"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="gallery-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="gallery-close"
              onClick={() => setSelectedEvent(null)}
            >
              ×
            </button>

            <h2>
              {selectedEvent.title || "Event Photo Gallery"}
            </h2>

            <div className="gallery-main">
              <button
                className="gallery-arrow"
                onClick={() => changeImage(-1)}
              >
                ‹
              </button>

              <img
                src={selectedEvent.images[selectedImageIndex]}
                alt={`${selectedEvent.title || "Event"} photo ${selectedImageIndex + 1}`}
              />

              <button
                className="gallery-arrow"
                onClick={() => changeImage(1)}
              >
                ›
              </button>
            </div>

            <p className="gallery-counter">
              {selectedImageIndex + 1} / {selectedEvent.images.length}
            </p>

            <div className="gallery-thumbnails">
              {selectedEvent.images.map((image, i) => (
                <img
                  key={image}
                  src={image}
                  alt={`${selectedEvent.title || "Event"} thumbnail ${i + 1}`}
                  className={i === selectedImageIndex ? "selected" : ""}
                  onClick={() => setSelectedImageIndex(i)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
