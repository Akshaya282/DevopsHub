
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import API from "../services/api";

const COLORS = {
  success: "#10b981",
  failed: "#ef4444",
  pending: "#f59e0b",
  rolledBack: "#8b5cf6",
  development: "#3b82f6",
  staging: "#a78bfa",
  production: "#06b6d4",
  critical: "#dc2626",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e",
  open: "#ef4444",
  investigating: "#f59e0b",
  resolved: "#10b981",
};

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [deployments, setDeployments] = useState([]);
  const [incidents, setIncidents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [deploymentLoading, setDeploymentLoading] = useState(true);
  const [incidentLoading, setIncidentLoading] = useState(true);

  const [error, setError] = useState("");
  const [deploymentError, setDeploymentError] = useState("");
  const [incidentError, setIncidentError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await API.get("/stats");
        setStats(response.data.data);
      } catch (error) {
        console.error("Statistics error:", error);
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    const fetchDeployments = async () => {
      try {
        const response = await API.get("/deployments");
        setDeployments(response.data.data || []);
      } catch (error) {
        console.error("Deployments error:", error);
        setDeploymentError("Unable to load deployments.");
      } finally {
        setDeploymentLoading(false);
      }
    };

    const fetchIncidents = async () => {
      try {
        const response = await API.get("/incidents");
        setIncidents(response.data.data || []);
      } catch (error) {
        console.error("Incidents error:", error);
        setIncidentError("Unable to load incident analytics.");
      } finally {
        setIncidentLoading(false);
      }
    };

    fetchStats();
    fetchDeployments();
    fetchIncidents();
  }, []);

  // Format deployment dates.
  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  // Format dates displayed on the trend chart.
  const formatTrendDate = (date) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  // Deployment status chart data.
  const deploymentStatusData = [
    {
      name: "Successful",
      value: deployments.filter(
        (item) => item.status === "success"
      ).length,
      color: COLORS.success,
    },
    {
      name: "Failed",
      value: deployments.filter(
        (item) => item.status === "failed"
      ).length,
      color: COLORS.failed,
    },
    {
      name: "Pending",
      value: deployments.filter(
        (item) => item.status === "pending"
      ).length,
      color: COLORS.pending,
    },
    {
      name: "Rolled Back",
      value: deployments.filter(
        (item) => item.status === "rolled-back"
      ).length,
      color: COLORS.rolledBack,
    },
  ];

  // Environment chart data.
  const environmentData = [
    {
      name: "Development",
      deployments: deployments.filter(
        (item) => item.environment === "development"
      ).length,
      fill: COLORS.development,
    },
    {
      name: "Staging",
      deployments: deployments.filter(
        (item) => item.environment === "staging"
      ).length,
      fill: COLORS.staging,
    },
    {
      name: "Production",
      deployments: deployments.filter(
        (item) => item.environment === "production"
      ).length,
      fill: COLORS.production,
    },
  ];

  // Incident severity chart data.
  const severityData = [
    {
      name: "Critical",
      incidents: incidents.filter(
        (item) => item.severity === "critical"
      ).length,
      fill: COLORS.critical,
    },
    {
      name: "High",
      incidents: incidents.filter(
        (item) => item.severity === "high"
      ).length,
      fill: COLORS.high,
    },
    {
      name: "Medium",
      incidents: incidents.filter(
        (item) => item.severity === "medium"
      ).length,
      fill: COLORS.medium,
    },
    {
      name: "Low",
      incidents: incidents.filter(
        (item) => item.severity === "low"
      ).length,
      fill: COLORS.low,
    },
  ];

  // Incident status chart data.
  const incidentStatusData = [
    {
      name: "Open",
      value: incidents.filter(
        (item) => item.status === "open"
      ).length,
      color: COLORS.open,
    },
    {
      name: "Investigating",
      value: incidents.filter(
        (item) => item.status === "investigating"
      ).length,
      color: COLORS.investigating,
    },
    {
      name: "Resolved",
      value: incidents.filter(
        (item) => item.status === "resolved"
      ).length,
      color: COLORS.resolved,
    },
  ];

  const totalDeployments = deployments.length;
  const totalIncidents = incidents.length;

  return (
    <div className="dashboard-page">

      {/* Dashboard Header */}
      <div className="welcome dashboard-welcome">
        <div>
          <h1>DevOps Analytics</h1>
          <p>
            Monitor deployment performance and project incidents.
          </p>
        </div>

        <span className="live-label">● Live data</span>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {/* KPI Cards */}
      <div className="stats-grid">

        <div className="stat-card">
          <p>Total Projects</p>
          <h2>
            {loading ? "..." : stats?.projects?.total ?? 0}
          </h2>
          <span>
            {stats?.projects?.active ?? 0} active projects
          </span>
        </div>

        <div className="stat-card">
          <p>Total Deployments</p>
          <h2>
            {deploymentLoading ? "..." : totalDeployments}
          </h2>
          <span>Across all environments</span>
        </div>

        <div className="stat-card">
          <p>Successful Deployments</p>
          <h2>
            {loading ? "..." : stats?.deployments?.successful ?? 0}
          </h2>
          <span>Successfully deployed</span>
        </div>

        <div className="stat-card">
          <p>Failed Deployments</p>
          <h2>
            {loading ? "..." : stats?.deployments?.failed ?? 0}
          </h2>
          <span>Require attention</span>
        </div>

      </div>

      {/* Analytics Charts */}
      <div className="analytics-grid">

        {/* Chart 1: Deployment Status */}
        <section className="panel chart-panel">
          <h3>Deployment Status</h3>

          <p className="chart-description">
            Distribution of deployment outcomes
          </p>

          {deploymentLoading ? (
            <p className="empty-state">Loading chart...</p>
          ) : totalDeployments === 0 ? (
            <p className="empty-state">
              No deployment data available.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={deploymentStatusData.filter(
                    (item) => item.value > 0
                  )}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {deploymentStatusData
                    .filter((item) => item.value > 0)
                    .map((item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #475569",
                    borderRadius: "8px",
                    color: "#ffffff",
                  }}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </section>

        {/* Chart 2: Deployments by Environment */}
        <section className="panel chart-panel">
          <h3>Deployments by Environment</h3>

          <p className="chart-description">
            Compare activity across environments
          </p>

          {deploymentLoading ? (
            <p className="empty-state">Loading chart...</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={environmentData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                />

                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                />

                <YAxis
                  allowDecimals={false}
                  stroke="#94a3b8"
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #475569",
                    borderRadius: "8px",
                    color: "#ffffff",
                  }}
                />

                <Bar
                  dataKey="deployments"
                  name="Deployments"
                  radius={[6, 6, 0, 0]}
                >
                  {environmentData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.fill}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </section>

        {/* Chart 3: Incident Severity */}
        <section className="panel chart-panel">
          <h3>Incident Severity</h3>

          <p className="chart-description">
            Incidents grouped by severity level
          </p>

          {incidentLoading ? (
            <p className="empty-state">Loading chart...</p>
          ) : incidentError ? (
            <p className="error-message">{incidentError}</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={severityData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                />

                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                />

                <YAxis
                  allowDecimals={false}
                  stroke="#94a3b8"
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #475569",
                    borderRadius: "8px",
                    color: "#ffffff",
                  }}
                />

                <Bar
                  dataKey="incidents"
                  name="Incidents"
                  radius={[6, 6, 0, 0]}
                >
                  {severityData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.fill}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </section>

        {/* Chart 4: Incident Status */}
        <section className="panel chart-panel">
          <h3>Incident Status</h3>

          <p className="chart-description">
            Current incident workload
          </p>

          {incidentLoading ? (
            <p className="empty-state">Loading chart...</p>
          ) : totalIncidents === 0 ? (
            <p className="empty-state">
              No incident data available.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={incidentStatusData.filter(
                    (item) => item.value > 0
                  )}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {incidentStatusData
                    .filter((item) => item.value > 0)
                    .map((item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #475569",
                    borderRadius: "8px",
                    color: "#ffffff",
                  }}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </section>

        {/* Chart 5: Deployment Activity Trend */}
        <section className="panel chart-panel deployment-trend-panel">
          <h3>Deployment Activity – Last 7 Days</h3>

          <p className="chart-description">
            Daily deployments grouped by their current status
          </p>

          {loading ? (
            <p className="empty-state">
              Loading deployment activity...
            </p>
          ) : !stats?.deploymentTrend ? (
            <p className="empty-state">
              Deployment trend data is unavailable.
              Check your statistics API.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={stats.deploymentTrend}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                />

                <XAxis
                  dataKey="date"
                  tickFormatter={formatTrendDate}
                  stroke="#94a3b8"
                />

                <YAxis
                  allowDecimals={false}
                  stroke="#94a3b8"
                />

                <Tooltip
                  labelFormatter={formatTrendDate}
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #475569",
                    borderRadius: "8px",
                    color: "#ffffff",
                  }}
                />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="success"
                  name="Successful"
                  stroke={COLORS.success}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />

                <Line
                  type="monotone"
                  dataKey="failed"
                  name="Failed"
                  stroke={COLORS.failed}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />

                <Line
                  type="monotone"
                  dataKey="pending"
                  name="Pending"
                  stroke={COLORS.pending}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />

                <Line
                  type="monotone"
                  dataKey="rolledBack"
                  name="Rolled Back"
                  stroke={COLORS.rolledBack}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </section>

      </div>

      {/* Recent Deployments and Incident Summary */}
      <div className="content-grid">

        {/* Recent Deployments */}
        <section className="panel">
          <h3>Recent Deployments</h3>

          {deploymentLoading && (
            <p className="empty-state">
              Loading deployments...
            </p>
          )}

          {deploymentError && (
            <p className="error-message">
              {deploymentError}
            </p>
          )}

          {!deploymentLoading &&
            !deploymentError &&
            deployments.length === 0 && (
              <p className="empty-state">
                No deployments found.
              </p>
            )}

          {!deploymentLoading &&
            deployments.slice(0, 5).map((deployment) => (
              <div
                className="deployment-item"
                key={deployment._id}
              >
                <div className="deployment-info">
                  <strong>
                    {deployment.project?.name || "Unknown Project"}
                  </strong>

                  <span>
                    {deployment.environment} · {deployment.version}
                  </span>

                  <small>
                    {formatDate(deployment.createdAt)}
                  </small>
                </div>

                <span
                  className={`deployment-status ${deployment.status}`}
                >
                  {deployment.status}
                </span>
              </div>
            ))}
        </section>

        {/* Incident Overview */}
        <section className="panel incident-summary">
          <h3>Incident Overview</h3>

          {incidentLoading ? (
            <p className="empty-state">
              Loading incident information...
            </p>
          ) : (
            <>
              <h2>{totalIncidents}</h2>
              <p>Total recorded incidents</p>

              <div className="incident-summary-row">
                <span>Open</span>
                <strong>{incidentStatusData[0].value}</strong>
              </div>

              <div className="incident-summary-row">
                <span>Investigating</span>
                <strong>{incidentStatusData[1].value}</strong>
              </div>

              <div className="incident-summary-row">
                <span>Resolved</span>
                <strong>{incidentStatusData[2].value}</strong>
              </div>
            </>
          )}
        </section>

      </div>
    </div>
  );
}

export default Dashboard;
