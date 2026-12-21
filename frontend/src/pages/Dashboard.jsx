
import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isSecretary = user.role === 'secretary';

  useEffect(() => {
    if (!isSecretary) {
      setLoading(false);
      return;
    }

    const fetchSchools = async () => {
      try {
        const response = await fetch(
          'http://localhost:5000/api/schools/all',
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          }
        );

        const data = await response.json();

        if (response.ok) {
          setSchools(Array.isArray(data) ? data : []);
        } else {
          alert(data.message || 'Unable to load schools');
        }
      } catch (error) {
        console.error('School loading error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSchools();
  }, [isSecretary]);

  const summary = [
    { title: 'Total Schools', value: schools.length, icon: '🏫', color: 'purple' },
    { title: 'Total Students', value: '--', icon: '🎓', color: 'blue' },
    { title: 'Total Staff', value: '--', icon: '👨‍🏫', color: 'orange' },
    { title: 'Total Sections', value: '--', icon: '🏢', color: 'green' }
  ];

  if (!isSecretary) {
    return (
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div>
            <h1>School Dashboard</h1>
            <p>Home / Dashboard</p>
          </div>
        </header>

        <section className="dashboard-welcome">
          <h2>Welcome, {user.name || 'User'}!</h2>
          <p>Your school dashboard is ready.</p>
        </section>

        <div className="summary-grid">
          {summary.slice(1).map((item) => (
            <div className="summary-card" key={item.title}>
              <div className={`summary-icon ${item.color}`}>
                {item.icon}
              </div>
              <div>
                <p>{item.title}</p>
                <h2>--</h2>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <div>
          <h1>Secretary Dashboard</h1>
          <p>Home / Dashboard</p>
        </div>
        <span className="dashboard-header-badge">
          All Schools Management
        </span>
      </header>

      <section className="dashboard-welcome">
        <div>
          <h2>Welcome, {user.name || 'Secretary'}!</h2>
          <p>Here's an overview of all registered schools.</p>
        </div>
        <button onClick={() => navigate('/schools')}>
          + Add New School
        </button>
      </section>

      <div className="summary-grid">
        {summary.map((item) => (
          <div className="summary-card" key={item.title}>
            <div className={`summary-icon ${item.color}`}>
              {item.icon}
            </div>
            <div>
              <p>{item.title}</p>
              <h2>{item.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <section className="dashboard-panel schools-panel">
        <div className="panel-header">
          <div>
            <h3>🏫 All Schools</h3>
            <p>Manage and view registered schools</p>
          </div>

          <NavLink to="/schools" className="view-schools-btn">
            View All Schools →
          </NavLink>
        </div>

        {loading ? (
          <div className="empty-message">Loading schools...</div>
        ) : schools.length === 0 ? (
          <div className="empty-message">
            <div className="empty-icon">🏫</div>
            <h3>No Schools Added Yet</h3>
            <p>Add your first school to get started.</p>
            <NavLink to="/schools" className="view-schools-btn">
              + Add School
            </NavLink>
          </div>
        ) : (
          <div className="school-list">
            {schools.map((school) => (
              <div className="school-row" key={school.school_id}>
                <div className="school-icon">🏫</div>

                <div className="school-details">
                  <h4>{school.school_name}</h4>
                  <p>School ID: {school.school_id}</p>
                </div>

                <div className="school-status">
                  <span className="status-dot"></span>
                  Active
                </div>

                <button
                  className="manage-btn"
                  onClick={() =>
                    navigate(`/students?school_id=${school.school_id}`)
                  }
                >
                  Manage →
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

export default Dashboard;
