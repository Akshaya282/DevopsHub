
import { NavLink, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Deployments from "./pages/Deployments";
import Incidents from "./pages/Incidents";

import "./App.css";

function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">
          DevOps<span>Hub</span>
        </h2>

        <p className="menu-title">MAIN MENU</p>

        <nav>
          <NavLink to="/dashboard" className="nav-link">
            Dashboard
          </NavLink>

          <NavLink to="/projects" className="nav-link">
            Projects
          </NavLink>

          <NavLink to="/deployments" className="nav-link">
            Deployments
          </NavLink>

          <NavLink to="/incidents" className="nav-link">
            Incidents
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <p>DevOpsHub Platform</p>
          <small>Version 1.0.0</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>DevOpsHub</h2>
            <p>Welcome to your DevOps workspace.</p>
          </div>

          <div className="profile">
            <div className="avatar">A</div>
            <span>Admin</span>
          </div>
        </header>

        <section className="dashboard-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/deployments" element={<Deployments />} />
            <Route path="/incidents" element={<Incidents />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </section>
      </main>
    </div>
  );
}

export default App;
