
import { useEffect, useState } from "react";
import "./App.css";

const API_URL =
  "https://9m6sg34w78.execute-api.eu-north-1.amazonaws.com";

function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [response, setResponse] = useState("Yes");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  const [stats, setStats] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [attendeesFilter, setAttendeesFilter] = useState("all");
  const [dashboardLoading, setDashboardLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/events`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setEvents(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setError("Impossible de charger les événements.");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    function handleEscape(e) {
      if (e.key === "Escape") closeModal();
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  function closeModal() {
    setSelectedEvent(null);
    setError("");
    setSuccess("");
  }

  async function loadDashboard(eventId, filter = attendeesFilter) {
    setDashboardLoading(true);

    try {
      const [statsRes, attendeesRes] = await Promise.all([
        fetch(`${API_URL}/stats/${eventId}`),
        fetch(
          `${API_URL}/attendees/${eventId}${
            filter === "all" ? "" : `?response=${filter}`
          }`
        ),
      ]);

      if (!statsRes.ok || !attendeesRes.ok) {
        throw new Error("Impossible de charger les statistiques.");
      }

      const statsData = await statsRes.json();
      const attendeesData = await attendeesRes.json();

      setStats(statsData);
      setAttendees(
        Array.isArray(attendeesData) ? attendeesData : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setDashboardLoading(false);
    }
  }

  async function handleViewEvent(eventId) {
    setDetailsLoading(true);
    setError("");
    setSuccess("");
    setStats(null);
    setAttendees([]);
    setAttendeesFilter("all");

    try {
      const res = await fetch(`${API_URL}/event/${eventId}`);

      if (!res.ok) {
        throw new Error("Impossible de charger les détails.");
      }

      const data = await res.json();
      setSelectedEvent(data);

      setFullName("");
      setEmail("");
      setResponse("Yes");

      await loadDashboard(eventId, "all");
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  }

  async function handleRSVP(e) {
    e.preventDefault();

    setSubmitting(true);
    setSuccess("");
    setError("");

    try {
      const res = await fetch(`${API_URL}/rsvp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event_id: selectedEvent.event_id,
          full_name: fullName,
          email,
          response,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Échec de l'inscription.");
      }

      setSuccess("Votre réponse a été enregistrée avec succès !");
      setFullName("");
      setEmail("");
      setResponse("Yes");

      await loadDashboard(selectedEvent.event_id);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function getCount(type) {
    if (!stats) return 0;

    const value =
      stats[type] ??
      stats[type.toLowerCase()] ??
      stats.counts?.[type] ??
      stats.data?.[type];

    return Number(value) || 0;
  }

  async function handleFilterChange(value) {
    setAttendeesFilter(value);
    await loadDashboard(selectedEvent.event_id, value);
  }

  return (
    <div className="app">
      <header className="navbar">
        <h2>
          Event<span>Hub</span>
        </h2>
        <nav>Découvrir les événements</nav>
      </header>

      <main className="container">
        <section className="hero-image-section">
  <a href="#events" aria-label="Découvrir les événements">
    <img
      src="/eventhub-home-banner.jpg"
      alt="Découvrez les événements EventHub"
      className="hero-banner-image"
    />
  </a>
</section>

        <section className="events-section" id="events">
          <h2>Événements à découvrir</h2>

          {loading && <p>Chargement des événements...</p>}

          {error && !selectedEvent && (
            <p className="error">{error}</p>
          )}

          {!loading && events.length === 0 && !error && (
            <p>Aucun événement disponible.</p>
          )}

          <div className="events-grid">
            {events.map((event) => (
              <article className="event-card" key={event.event_id}>
                <div className="event-banner">
                  {event.banner_url ? (
                    <img
                      src={event.banner_url}
                      alt={event.title}
                      className="event-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="event-cover-placeholder">
                      <span>EVENTHUB</span>
                      <p>Découvrez cet événement</p>
                    </div>
                  )}

                  <span className="event-category">
                    ÉVÉNEMENT
                  </span>
                </div>

                <div className="event-info">
                  <h3>{event.title}</h3>
                  <p>{event.description}</p>

                  <div className="event-meta">
                    <span>
                      📅{" "}
                      {new Date(event.start_at).toLocaleDateString(
                        "fr-FR"
                      )}
                    </span>
                    <span>📍 {event.venue}</span>
                  </div>

                  <button
                    onClick={() => handleViewEvent(event.event_id)}
                    disabled={detailsLoading}
                  >
                    {detailsLoading
                      ? "Chargement..."
                      : "Voir l'événement"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {selectedEvent && (
        <div
          className="modal-overlay"
          onClick={closeModal}
        >
          <div
            className="event-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-header">
              <div>
                <span className="modal-label">
                  DÉTAILS DE L'ÉVÉNEMENT
                </span>
                <h2 id="modal-title">{selectedEvent.title}</h2>
              </div>

              <button
                className="modal-close"
                onClick={closeModal}
                aria-label="Fermer"
              >
                ×
              </button>
            </div>

            <div className="modal-content">
              {selectedEvent.banner_url && (
                <img
                  src={selectedEvent.banner_url}
                  alt={selectedEvent.title}
                  className="event-cover"
                />
              )}

              <p className="modal-description">
                {selectedEvent.description}
              </p>

              <div className="modal-event-info">
                <span>
                  📅{" "}
                  {new Date(selectedEvent.start_at).toLocaleString(
                    "fr-FR"
                  )}
                </span>
                <span>📍 {selectedEvent.venue}</span>
              </div>

              {error && <p className="error">{error}</p>}

              <div className="rsvp-form">
                <h3>Inscription à l'événement</h3>

                <form onSubmit={handleRSVP}>
                  <label>Nom complet</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Votre nom complet"
                    required
                  />

                  <label>Adresse e-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="exemple@email.com"
                    required
                  />

                  <label>Votre réponse</label>
                  <select
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                  >
                    <option value="Yes">Oui, je participe</option>
                    <option value="No">
                      Non, je ne participe pas
                    </option>
                  </select>

                  <button type="submit" disabled={submitting}>
                    {submitting
                      ? "Envoi en cours..."
                      : "Confirmer ma réponse"}
                  </button>
                </form>

                {success && (
                  <p className="success">{success}</p>
                )}
              </div>

              <section className="dashboard">
                <h3>Statistiques des inscriptions</h3>

                {dashboardLoading ? (
                  <p>Chargement des statistiques...</p>
                ) : (
                  <>
                    <div className="stats-grid">
                      <div className="stat-card">
                        <span>Participants confirmés</span>
                        <strong>{getCount("Yes")}</strong>
                      </div>

                      <div className="stat-card">
                        <span>Réponses négatives</span>
                        <strong>{getCount("No")}</strong>
                      </div>

                      <div className="stat-card">
                        <span>Total des réponses</span>
                        <strong>
                          {getCount("Yes") + getCount("No")}
                        </strong>
                      </div>
                    </div>

                    <div className="attendees-section">
                      <h3>Liste des participants</h3>

                      <select
                        value={attendeesFilter}
                        onChange={(e) =>
                          handleFilterChange(e.target.value)
                        }
                      >
                        <option value="all">
                          Toutes les réponses
                        </option>
                        <option value="Yes">
                          Oui, je participe
                        </option>
                        <option value="No">
                          Non, je ne participe pas
                        </option>
                      </select>

                      {attendees.length === 0 ? (
                        <p>Aucun participant trouvé.</p>
                      ) : (
                        <div className="attendees-list">
                          {attendees.map((person, index) => (
                            <article
                              className="attendee-card"
                              key={`${person.email}-${index}`}
                            >
                              <div>
                                <strong>{person.full_name}</strong>
                                <p>{person.email}</p>
                              </div>

                              <span
                                className={
                                  person.response === "Yes"
                                    ? "status-yes"
                                    : "status-no"
                                }
                              >
                                {person.response === "Yes"
                                  ? "Participe"
                                  : "Ne participe pas"}
                              </span>
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
