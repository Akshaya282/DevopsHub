
import { useEffect, useState } from "react";
import API from "../services/api";

const initialForm = {
  project: "",
  environment: "development",
  version: "",
  triggeredBy: "",
};

function Deployments() {
  const [deployments, setDeployments] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [filters, setFilters] = useState({
    environment: "",
    status: "",
    project: "",
  });

  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    fetchDeployments();
  }, [filters]);

  const fetchProjects = async () => {
    try {
      const response = await API.get("/projects");
      setProjects(response.data.data);
    } catch (error) {
      console.error("Projects loading error:", error);
      setError("Unable to load projects.");
    }
  };

  const fetchDeployments = async () => {
    setLoading(true);

    try {
      const params = {};

      Object.entries(filters).forEach(([key, value]) => {
        if (value) params[key] = value;
      });

      const response = await API.get("/deployments", { params });
      setDeployments(response.data.data);
    } catch (error) {
      console.error("Deployments loading error:", error);
      setError("Unable to load deployments.");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleCreateDeployment = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await API.post("/deployments", formData);

      setSuccess("Deployment created successfully!");
      setFormData(initialForm);

      setFilters({
        environment: "",
        status: "",
        project: "",
      });

      await fetchDeployments();
    } catch (error) {
      console.error("Create deployment error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to create deployment. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete a deployment after user confirmation.
  const handleDeleteDeployment = async (deployment) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete deployment ${deployment.version} for ${deployment.project?.name || "this project"}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(deployment._id);

    try {
      await API.delete(`/deployments/${deployment._id}`);

      setSuccess(
        `Deployment ${deployment.version} deleted successfully!`
      );

      await fetchDeployments();
    } catch (error) {
      console.error("Delete deployment error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to delete deployment. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const clearFilters = () => {
    setFilters({
      environment: "",
      status: "",
      project: "",
    });

    setError("");
    setSuccess("");
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <div>
      <div className="welcome">
        <h1>Deployments</h1>
        <p>Track and manage your application deployments.</p>
      </div>

      {/* Create Deployment Form */}

      <section className="panel create-deployment-panel">
        <h3>Create New Deployment</h3>

        <form
          onSubmit={handleCreateDeployment}
          className="deployment-form"
        >
          <div className="form-group">
            <label htmlFor="project">Select Project *</label>

            <select
              id="project"
              name="project"
              value={formData.project}
              onChange={handleFormChange}
              required
            >
              <option value="">Choose a project</option>

              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="environment">Environment *</label>

            <select
              id="environment"
              name="environment"
              value={formData.environment}
              onChange={handleFormChange}
              required
            >
              <option value="development">Development</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="version">Version *</label>

            <input
              id="version"
              type="text"
              name="version"
              placeholder="Example: v1.0.0"
              value={formData.version}
              onChange={handleFormChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="triggeredBy">Triggered By *</label>

            <input
              id="triggeredBy"
              type="text"
              name="triggeredBy"
              placeholder="Enter developer name"
              value={formData.triggeredBy}
              onChange={handleFormChange}
              required
            />
          </div>

          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}

          <button
            type="submit"
            className="primary-button"
            disabled={submitting || projects.length === 0}
          >
            {submitting ? "Creating..." : "Create Deployment"}
          </button>

          {projects.length === 0 && (
            <p className="empty-state">
              Create a project before creating a deployment.
            </p>
          )}
        </form>
      </section>

      {/* Deployment Filters */}

      <section className="panel filter-panel">
        <h3>Filter Deployments</h3>

        <div className="filter-grid">
          <div className="form-group">
            <label htmlFor="filterEnvironment">Environment</label>

            <select
              id="filterEnvironment"
              name="environment"
              value={filters.environment}
              onChange={handleFilterChange}
            >
              <option value="">All Environments</option>
              <option value="development">Development</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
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
              <option value="pending">Pending</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="rolled-back">Rolled Back</option>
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

      {/* Deployment List */}

      <section className="panel deployments-panel">
        <h3>All Deployments ({deployments.length})</h3>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        {loading && (
          <p className="empty-state">Loading deployments...</p>
        )}

        {!loading && deployments.length === 0 && (
          <p className="empty-state">No deployments found.</p>
        )}

        {!loading && deployments.length > 0 && (
          <div className="deployments-list">
            {deployments.map((deployment) => (
              <div className="deployment-item" key={deployment._id}>
                <div className="deployment-info">
                  <strong>
                    {deployment.project?.name || "Unknown Project"}
                  </strong>

                  <span>
                    {deployment.environment} · {deployment.version}
                  </span>

                  <small>
                    Triggered by: {deployment.triggeredBy}
                  </small>

                  <small>
                    {formatDate(deployment.createdAt)}
                  </small>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDeleteDeployment(deployment)}
                    disabled={deletingId === deployment._id}
                  >
                    {deletingId === deployment._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>

                <span
                  className={`deployment-status ${deployment.status}`}
                >
                  {deployment.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Deployments;
