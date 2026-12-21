
import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
  const [schools, setSchools] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalStaff, setTotalStaff] = useState(0);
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

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load schools');
        }

        const schoolList = Array.isArray(data) ? data : [];
        setSchools(schoolList);

        let studentCount = 0;
        let staffCount = 0;

        schoolList.forEach((school) => {
          const schoolId = school.school_id;

          // Student Excel data
          try {
            const studentData = JSON.parse(
              localStorage.getItem(
                `school-${schoolId}-class-summary`
              ) || 'null'
            );

            if (studentData) {
              if (typeof studentData.totalStudents === 'number') {
                studentCount += studentData.totalStudents;
              } else if (Array.isArray(studentData.classes)) {
                studentCount += studentData.classes.reduce(
                  (sum, item) =>
                    sum +
                    (Number(item.boys) || 0) +
                    (Number(item.girls) || 0),
                  0
                );
              }
            }
          } catch (error) {
            console.error('Student count error:', error);
          }

          // Faculty Excel data
          try {
            const facultyData = JSON.parse(
              localStorage.getItem(
                `school-${schoolId}-faculty-data`
              ) || '[]'
            );

            if (Array.isArray(facultyData)) {
              staffCount += facultyData.length;
            }
          } catch (error) {
            console.error('Staff count error:', error);
          }
        });

        setTotalStudents(studentCount);
        setTotalStaff(staffCount);

      } catch (error) {
        console.error('Dashboard loading error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSchools();
  }, [isSecretary]);

  const manageSchool = (schoolId) => {
    localStorage.setItem('activeSchoolId', String(schoolId));
    localStorage.setItem('selectedSchoolId', String(schoolId));

    navigate(`/students?school_id=${schoolId}`);
  };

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
          <div className="summary-card">
            <div className="summary-icon blue">🎓</div>
            <div>
              <p>Total Students</p>
              <h2>--</h2>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-icon orange">👨‍🏫</div>
            <div>
              <p>Total Staff</p>
              <h2>--</h2>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <div>
          <h1>Secretary Dashboard</h1>
        
        </div>

        <span className="dashboard-header-badge">
          All Schools Management
        </span>
      </header>

      <section className="dashboard-welcome">
        <div>
          <h2>Welcome, {user.name || 'Secretary'}!</h2>
          <p>Here's an overview of all schools.</p>
        </div>

        <button onClick={() => navigate('/schools')}>
          + Add New School
        </button>
      </section>

      {/* Overall Student and Staff Counts */}
      <div className="summary-grid">

        <div className="summary-card">
          <div className="summary-icon blue">
            🎓
          </div>

          <div>
            <p>Total Students</p>
            <h2>
              {loading ? '...' : totalStudents.toLocaleString('en-IN')}
            </h2>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon orange">
            👨‍🏫
          </div>

          <div>
            <p>Total Staff</p>
            <h2>
              {loading ? '...' : totalStaff.toLocaleString('en-IN')}
            </h2>
          </div>
        </div>

      </div>

      {/* All Schools */}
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
          <div className="empty-message">
            Loading schools...
          </div>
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
                  onClick={() => manageSchool(school.school_id)}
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
