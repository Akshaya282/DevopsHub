
import { useEffect, useState } from "react";
import API from "../services/api";

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const [filters, setFilters] = useState({
    severity: "",
    status: "",
    project: "",
  });

  const [updateForms, setUpdateForms] = useState({});

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    fetchIncidents();
  }, [filters]);

  const fetchProjects = async () => {
    try {
      const response = await API.get("/projects");
      setProjects(response.data.data);
    } catch (error) {
      console.error("Projects loading error:", error);
    }
  };

  const fetchIncidents = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {};

      Object.entries(filters).forEach(([key, value]) => {
        if (value) params[key] = value;
      });

      const response = await API.get("/incidents", { params });
      setIncidents(response.data.data);
    } catch (error) {
      console.error("Incidents loading error:", error);
      setError("Unable to load incidents.");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      severity: "",
      status: "",
      project: "",
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  // Update incident status.
  const handleStatusChange = async (incidentId, newStatus) => {
    setError("");
    setSuccess("");
    setUpdatingId(incidentId);

    try {
      await API.put(`/incidents/${incidentId}`, {
        status: newStatus,
      });

      setSuccess("Incident status updated successfully!");
      await fetchIncidents();
    } catch (error) {
      console.error("Status update error:", error);
      setError(
        error.response?.data?.message ||
          "Unable to update incident status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  // Update the activity form for one incident.
  const handleUpdateFormChange = (incidentId, field, value) => {
    setUpdateForms((previous) => ({
      ...previous,
      [incidentId]: {
        ...previous[incidentId],
        [field]: value,
      },
    }));
  };

  // Add an activity update to an incident.
  const handleAddUpdate = async (event, incidentId) => {
    event.preventDefault();

    const form = updateForms[incidentId] || {};
    const message = form.message?.trim();
    const updatedBy = form.updatedBy?.trim();

    if (!message || !updatedBy) {
      setError("Please enter both an update message and your name.");
      return;
    }

    setError("");
    setSuccess("");
    setUpdatingId(incidentId);

    try {
      await API.post(`/incidents/${incidentId}/updates`, {
        message,
        updatedBy,
      });

      setSuccess("Incident activity added successfully!");

      setUpdateForms((previous) => ({
        ...previous,
        [incidentId]: {
          message: "",
          updatedBy: "",
        },
      }));

      await fetchIncidents();
    } catch (error) {
      console.error("Activity update error:", error);
      setError(
        error.response?.data?.message ||
          "Unable to add incident activity."
      );
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div>
      <div className="welcome">
        <h1>Incidents</h1>
        <p>Monitor, investigate and manage project incidents.</p>
      </div>

      {/* Success and error messages */}
      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}

      {/* Incident Filters */}
      <section className="panel filter-panel">
        <h3>Filter Incidents</h3>

        <div className="filter-grid">
          <div className="form-group">
            <label htmlFor="filterSeverity">Severity</label>
            <select
              id="filterSeverity"
              name="severity"
              value={filters.severity}
              onChange={handleFilterChange}
            >
              <option value="">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filterStatus">Status</label>
            <select
              id="filterStatus"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filterProject">Project</label>
            <select
              id="filterProject"
              name="project"
              value={filters.project}
              onChange={handleFilterChange}
            >
              <option value="">All Projects</option>

              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          className="cancel-button"
          onClick={clearFilters}
        >
          Clear Filters
        </button>
      </section>

      {/* Incident List */}
      <section className="panel incidents-panel">
        <h3>All Incidents ({incidents.length})</h3>

        {loading && (
          <p className="empty-state">Loading incidents...</p>
        )}

        {!loading && !error && incidents.length === 0 && (
          <p className="empty-state">No incidents found.</p>
        )}

        {!loading && incidents.length > 0 && (
          <div className="incidents-list">
            {incidents.map((incident) => {
              const form = updateForms[incident._id] || {
                message: "",
                updatedBy: "",
              };

              return (
                <div className="incident-item" key={incident._id}>
                  <div className="incident-info">
                    <h3>{incident.title}</h3>

                    <p>{incident.description}</p>

                    <span>
                      Project: {incident.project?.name || "Unknown Project"}
                    </span>

                    {incident.deployment && (
                      <span>
                        Deployment: {incident.deployment.version}
                      </span>
                    )}

                    <small>
                      Created: {formatDate(incident.createdAt)}
                    </small>
                  </div>

                  <div className="incident-badges">
                    <span
                      className={`severity-badge ${incident.severity}`}
                    >
                      {incident.severity}
                    </span>

                    <span
                      className={`incident-status ${incident.status}`}
                    >
                      {incident.status}
                    </span>
                  </div>

                  {/* Status management */}
                  <div className="incident-management">
                    <h4>Update Status</h4>

                    <select
                      value={incident.status}
                      disabled={updatingId === incident._id}
                      onChange={(event) =>
                        handleStatusChange(
                          incident._id,
                          event.target.value
                        )
                      }
                    >
                      <option value="open">Open</option>
                      <option value="investigating">Investigating</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>

                  {/* Add activity */}
                  <div className="incident-management">
                    <h4>Add Activity Update</h4>

                    <form
                      className="incident-update-form"
                      onSubmit={(event) =>
                        handleAddUpdate(event, incident._id)
                      }
                    >
                      <div className="form-group">
                        <label>Update message</label>
                        <textarea
                          rows="2"
                          placeholder="Describe what happened..."
                          value={form.message || ""}
                          onChange={(event) =>
                            handleUpdateFormChange(
                              incident._id,
                              "message",
                              event.target.value
                            )
                          }
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Your name</label>
                        <input
                          type="text"
                          placeholder="Enter your name"
                          value={form.updatedBy || ""}
                          onChange={(event) =>
                            handleUpdateFormChange(
                              incident._id,
                              "updatedBy",
                              event.target.value
                            )
                          }
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        className="primary-button"
                        disabled={updatingId === incident._id}
                      >
                        {updatingId === incident._id
                          ? "Saving..."
                          : "Add Update"}
                      </button>
                    </form>
                  </div>

                  {/* Activity timeline */}
                  <div className="incident-management">
                    <h4>Activity History</h4>

                    {incident.updates?.length > 0 ? (
                      <div className="incident-timeline">
                        {incident.updates.map((update, index) => (
                          <div
                            className="timeline-item"
                            key={update._id || `${incident._id}-${index}`}
                          >
                            <p>{update.message}</p>
                            <small>
                              By {update.updatedBy} ·{" "}
                              {formatDate(update.createdAt)}
                            </small>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="empty-state">
                        No activity updates yet.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Incidents;
