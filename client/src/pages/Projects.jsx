
import { useEffect, useState } from "react";
import API from "../services/api";

const initialFormData = {
  name: "",
  description: "",
  owner: "",
  repositoryUrl: "",
  status: "active",
};

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState(initialFormData);

  const fetchProjects = async () => {
    try {
      const response = await API.get("/projects");
      setProjects(response.data.data);
    } catch (error) {
      console.error("Projects error:", error);
      setError("Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      if (editingId) {
        await API.put(`/projects/${editingId}`, formData);
        setSuccess("Project updated successfully!");
      } else {
        await API.post("/projects", formData);
        setSuccess("Project created successfully!");
      }

      setFormData(initialFormData);
      setEditingId(null);

      await fetchProjects();
    } catch (error) {
      console.error("Save project error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to save project. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (project) => {
    setEditingId(project._id);

    setFormData({
      name: project.name || "",
      description: project.description || "",
      owner: project.owner || "",
      repositoryUrl: project.repositoryUrl || "",
      status: project.status || "active",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(initialFormData);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (projectId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project? Its associated deployments and incidents will also be deleted."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await API.delete(`/projects/${projectId}`);

      setSuccess("Project deleted successfully!");

      if (editingId === projectId) {
        handleCancelEdit();
      }

      await fetchProjects();
    } catch (error) {
      console.error("Delete project error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to delete project. Please try again."
      );
    }
  };

  return (
    <div>
      <div className="welcome">
        <h1>Projects</h1>
        <p>Manage and monitor all your projects.</p>
      </div>

      <section className="panel create-project-panel">
        <h3>{editingId ? "Edit Project" : "Create New Project"}</h3>

        <form onSubmit={handleSubmit} className="project-form">
          <div className="form-group">
            <label htmlFor="name">Project Name *</label>
            <input
              id="name"
              type="text"
              name="name"
              placeholder="Enter project name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              placeholder="Describe your project"
              value={formData.description}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="owner">Project Owner *</label>
            <input
              id="owner"
              type="text"
              name="owner"
              placeholder="Enter project owner"
              value={formData.owner}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="repositoryUrl">Repository URL</label>
            <input
              id="repositoryUrl"
              type="url"
              name="repositoryUrl"
              placeholder="https://github.com/username/project"
              value={formData.repositoryUrl}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="status">Project Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}

          <div className="form-actions">
            <button
              type="submit"
              className="primary-button"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : editingId
                  ? "Update Project"
                  : "Create Project"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-button"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel projects-panel">
        <h3>All Projects ({projects.length})</h3>

        {loading && (
          <p className="empty-state">Loading projects...</p>
        )}

        {!loading && projects.length === 0 && (
          <p className="empty-state">No projects found.</p>
        )}

        {!loading && projects.length > 0 && (
          <div className="projects-list">
            {projects.map((project) => (
              <div className="project-item" key={project._id}>
                <div className="project-info">
                  <h3>{project.name}</h3>

                  <p>
                    {project.description || "No description provided."}
                  </p>

                  <span>Owner: {project.owner}</span>

                  {project.repositoryUrl && (
                    <a
                      href={project.repositoryUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Repository
                    </a>
                  )}

                  <div className="project-actions">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => handleEdit(project)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDelete(project._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <span className={`project-status ${project.status}`}>
                  {project.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Projects;
