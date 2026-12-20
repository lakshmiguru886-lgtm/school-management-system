
import React from "react";
import { NavLink } from "react-router-dom";
import "./Dashboard.css";

const schools = [
  {
    name: "TMNHU School – Vadapudupatti",
    students: 482,
    staff: 72,
    sections: 16,
  },
  {
    name: "TMNHU Higher Secondary School",
    students: 396,
    staff: 68,
    sections: 14,
  },
  {
    name: "TMNHU Matriculation School",
    students: 362,
    staff: 46,
    sections: 18,
  },
];

const quickActions = [
  {
    icon: "M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.7 0-7 1.4-7 4v2h14v-2c0-2.6-4.3-4-7-4Zm8 0c-.4 0-.8 0-1.2.1 1.4.9 2.2 2.2 2.2 3.9v2h6v-2c0-2.6-4.3-4-7-4Z",
    title: "Add",
    subtitle: "Students",
    color: "purple",
    to: "/students",
  },
  {
    icon: "M15 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM7 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-2.7 0-7 1.3-7 4v2h14v-2c0-2.7-4.3-4-7-4Zm8 .1c-.4 0-.8 0-1.1.1 1.3.8 2.1 2.1 2.1 3.8v2h6v-2c0-2.7-4.3-3.9-7-3.9Zm5-8V3h-2v3h-3v2h3v3h2V8h3V6z",
    title: "Add",
    subtitle: "Staff",
    color: "blue",
    to: "/teachers",
  },
  {
    icon: "M19 4h-1V2h-2v2H8V2H6v2H5C3.9 4 3 4.9 3 6v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 16H5V9h14v11ZM7 11h3v3H7v-3Zm5 0h3v3h-3v-3Zm5 0h1v3h-1v-3ZM7 16h3v3H7v-3Zm5 0h3v3h-3v-3Zm5 0h1v3h-1v-3Z",
    title: "Upload",
    subtitle: "Timetable",
    color: "green",
    to: "/timetable",
  },
  {
    icon: "m12 2 10 5.5-10 5.5L2 7.5 12 2Zm-8 9.2 8 4.4 8-4.4 2 1.1-10 5.5-10-5.5 2-1.1Zm0 5 8 4.4 8-4.4 2 1.1-10 5.5-10-5.5 2-1.1Z",
    title: "Assign",
    subtitle: "Classes",
    color: "orange",
    to: "/academics",
  },
  {
    icon: "M6 2h8l6 6v4h-2V9h-5V4H6v16h6v2H6c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2Zm9 18.6 5.6-5.6-1.6-1.6-5.6 5.6V21h2v-.4ZM14 4v3h3l-3-3Zm6.3 8.7 1 1a1 1 0 0 1 0 1.4l-.8.8-2.4-2.4.8-.8a1 1 0 0 1 1.4 0Z",
    title: "Update",
    subtitle: "School Profile",
    color: "purple",
    to: "/schools",
  },
  {
    icon: "M3 3h3v18H3V3Zm5 8h4v10H8V11Zm6-5h4v15h-4V6Zm6-3h3v18h-3V3Z",
    title: "View",
    subtitle: "Reports",
    color: "blue",
    to: "/reports",
  },
];

function Dashboard() {
  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Home / Dashboard</p>
        </div>
        <span className="dashboard-header-badge">
          <span aria-hidden="true"></span>
          School administration
        </span>
      </header>

      {/* TOP SUMMARY CARDS */}
      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-icon purple">🏫</div>
          <div>
            <p>Total Schools</p>
            <h2>3</h2>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon blue">🎓</div>
          <div>
            <p>Total Students</p>
            <h2>1,240</h2>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon violet">👨‍🏫</div>
          <div>
            <p>Total Staff</p>
            <h2>186</h2>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon green">🏢</div>
          <div>
            <p>Total Sections</p>
            <h2>48</h2>
          </div>
        </div>
      </div>

      {/* SCHOOLS OVERVIEW + QUICK ACTIONS */}
      <div className="dashboard-middle">

        {/* SCHOOLS OVERVIEW */}
        <section className="dashboard-panel schools-panel">
          <div className="panel-header">
            <h3><span>🏫</span> Schools Overview</h3>
            <button className="view-schools-btn">
              View All Schools →
            </button>
          </div>

          <div className="school-list">
            {schools.map((school, index) => (
              <div className="school-row" key={index}>

                <div className="school-icon">🏫</div>

                <div className="school-details">
                  <h4>{school.name}</h4>
                  <p>
                    Students: {school.students}
                    <span>|</span>
                    Staff: {school.staff}
                    <span>|</span>
                    Sections: {school.sections}
                  </p>
                </div>

                <div className="school-status">
                  <span className="status-dot"></span>
                  Active
                </div>

                <button className="manage-btn">
                  Manage →
                </button>

              </div>
            ))}
          </div>
        </section>

        {/* QUICK ACTIONS */}
        <section className="dashboard-panel quick-panel">
          <div className="panel-header">
            <h3><span>⚡</span> Quick Actions</h3>
          </div>

          <div className="quick-actions-grid">
            {quickActions.map((action) => (
              <NavLink
                className={`action-card ${action.color}`}
                key={action.to}
                to={action.to}
                end
                aria-label={`${action.title} ${action.subtitle}`}
              >
                <span className="action-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false">
                    <path d={action.icon} />
                  </svg>
                </span>
                <span className="action-title">{action.title}</span>
                <span className="action-subtitle">
                  {action.subtitle}
                </span>
              </NavLink>
            ))}
          </div>
        </section>

      </div>

      {/* SCHOOL STATISTICS */}
      <section className="dashboard-panel statistics-panel" aria-label="School statistics">
        <div className="panel-header statistics-header">
          <div className="statistics-heading">
            <span className="statistics-heading-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d="M3 13h5v8H3zm7-5h5v13h-5zm7-5h5v18h-5z" />
              </svg>
            </span>
            <div>
              <h3>School Statistics</h3>
              <p>Enrollment and staffing at a glance</p>
            </div>
          </div>

          <label className="statistics-filter">
            <span>Campus</span>
            <select className="school-filter" defaultValue="All Schools">
              <option>All Schools</option>
              <option>TMNHU School – Vadapudupatti</option>
              <option>TMNHU Higher Secondary School</option>
              <option>TMNHU Matriculation School</option>
            </select>
          </label>
        </div>

        <div className="statistics-grid">

          <div className="stat-card">
            <div className="stat-icon purple">🎓</div>
            <div className="stat-content">
              <p>Students</p>
              <h2>1,240</h2>
              <span className="growth">↑ 5%</span>
            </div>
            <div className="stat-chart purple-chart">
              <svg viewBox="0 0 150 45">
                <path d="M0 37 Q20 22 38 30 T75 18 T110 25 T150 5" />
              </svg>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">👨‍🏫</div>
            <div className="stat-content">
              <p>Staff</p>
              <h2>186</h2>
              <span className="growth">↑ 2%</span>
            </div>
            <div className="stat-chart blue-chart">
              <svg viewBox="0 0 150 45">
                <path d="M0 35 Q25 25 45 29 T85 20 T120 15 T150 4" />
              </svg>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">🏢</div>
            <div className="stat-content">
              <p>Sections</p>
              <h2>48</h2>
              <span className="growth">↑ 1%</span>
            </div>
            <div className="stat-chart green-chart">
              <svg viewBox="0 0 150 45">
                <path d="M0 35 Q20 30 40 25 T80 28 T115 12 T150 5" />
              </svg>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">🏫</div>
            <div className="stat-content">
              <p>Schools</p>
              <h2>3</h2>
              <span className="growth orange-growth">↑ 0%</span>
            </div>
            <div className="stat-chart orange-chart">
              <svg viewBox="0 0 150 45">
                <path d="M0 36 Q25 24 45 30 T80 20 T120 15 T150 5" />
              </svg>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}

export default Dashboard;
