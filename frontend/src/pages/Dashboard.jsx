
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
      const schoolId = user.school_id || user.schoolId;

      if (schoolId) {
        localStorage.setItem('activeSchoolId', String(schoolId));
        localStorage.setItem('selectedSchoolId', String(schoolId));

        navigate(`/students?school_id=${schoolId}`, { replace: true });
      } else {
        console.error('School ID missing in logged-in user:', user);
      }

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
  }, [isSecretary, user.school_id, user.schoolId, navigate]);

  const openSchool = (schoolId) => {
    localStorage.setItem('activeSchoolId', String(schoolId));
    localStorage.setItem('selectedSchoolId', String(schoolId));

    navigate(`/students?school_id=${schoolId}`);
  };

  // Individual school login
  if (!isSecretary) {
    return (
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">
              SCHOOL ADMINISTRATION
            </span>
            <h1>School Dashboard</h1>
            <p>Home / Dashboard</p>
          </div>
        </header>

        <section className="dashboard-welcome">
          <div>
            <h2>Welcome back, {user.name || 'User'}!</h2>
            <p>Your school dashboard is ready.</p>
          </div>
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

  // Secretary dashboard
  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">
            SCHOOL ADMINISTRATION
          </span>
          <h1>Schools Management</h1>
          <p>Home / All Schools</p>
        </div>

        <div className="dashboard-header-badge">
          <span className="header-badge-dot"></span>
          Secretary Account
        </div>
      </header>

      <section className="dashboard-welcome">
        <div className="welcome-content">
          <span className="welcome-small">
            YOUR ADMINISTRATION PANEL
          </span>

          <h2>Welcome back, {user.name || 'Secretary'}!</h2>

          <p>
            Manage and monitor all your registered schools in one place.
          </p>
        </div>

        <div className="welcome-action">
          <button onClick={() => navigate('/schools')}>
            <span>+</span> Add New School
          </button>
        </div>
      </section>

      <section className="school-overview">
        <div className="overview-icon">🏫</div>

        <div>
          <p>Total Registered Schools</p>
          <h2>{loading ? '...' : schools.length}</h2>
        </div>

        <div className="overview-side">
          <span className="overview-dot"></span>
          Schools Overview
        </div>
      </section>

      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-icon blue">🎓</div>
          <div>
            <p>Total Students</p>
            <h2>
              {loading
                ? '...'
                : totalStudents.toLocaleString('en-IN')}
            </h2>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon orange">👨‍🏫</div>
          <div>
            <p>Total Staff</p>
            <h2>
              {loading
                ? '...'
                : totalStaff.toLocaleString('en-IN')}
            </h2>
          </div>
        </div>
      </div>

      <section className="dashboard-panel schools-panel">
        <div className="panel-header">
          <div>
            <span className="section-eyebrow">INSTITUTIONS</span>
            <h3>All Schools</h3>
            <p>
              Access and manage your registered institutions.
            </p>
          </div>

          <NavLink to="/schools" className="view-schools-btn">
            Manage Schools →
          </NavLink>
        </div>

        {loading ? (
          <div className="empty-message">
            <div className="loading-spinner"></div>
            <p>Loading schools...</p>
          </div>
        ) : schools.length === 0 ? (
          <div className="empty-message">
            <div className="empty-icon">🏫</div>
            <h3>No Schools Added Yet</h3>
            <p>Add your first school to get started.</p>

            <button
              className="empty-add-btn"
              onClick={() => navigate('/schools')}
            >
              + Add School
            </button>
          </div>
        ) : (
          <div className="school-cards-grid">
            {schools.map((school, index) => (
              <article
                className="school-card"
                key={school.school_id}
              >
                <div
                  className={`school-card-top school-color-${index % 4}`}
                >
                  <div className="school-card-icon">🏫</div>

                  <span className="school-active-badge">
                    <span></span> Active
                  </span>
                </div>

                <div className="school-card-body">
                  <span className="school-number">
                    SCHOOL {String(index + 1).padStart(2, '0')}
                  </span>

                  <h3>{school.school_name}</h3>

                  <p className="school-id">
                    School ID: {school.school_id}
                  </p>

                  <div className="school-card-divider"></div>

                  <div className="school-management-label">
                    <span className="management-icon">🎓</span>

                    <div>
                      <strong>Student Management</strong>
                      <small>
                        Manage school students and records
                      </small>
                    </div>
                  </div>

                  <button
                    className="open-school-btn"
                    onClick={() => openSchool(school.school_id)}
                  >
                    Open School <span>→</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
