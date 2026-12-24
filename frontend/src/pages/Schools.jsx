
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Schools.css';

function Schools() {
  const [schools, setSchools] = useState([]);
  const [schoolName, setSchoolName] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState(null);

  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  const fetchSchools = async () => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/schools/all',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSchools(Array.isArray(data) ? data : []);
      } else {
        alert(data.message || 'Unable to load schools');
      }
    } catch {
      alert('Backend connection failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  // Open selected school
  const handleOpenSchool = (schoolId) => {
    localStorage.setItem('activeSchoolId', String(schoolId));
    localStorage.setItem('selectedSchoolId', String(schoolId));

    navigate(`/school-dashboard?school_id=${schoolId}`);
  };

  // Add school
  const handleAddSchool = async (e) => {
    e.preventDefault();

    if (!schoolName.trim()) {
      alert('Enter school name');
      return;
    }

    setAdding(true);

    try {
      const response = await fetch(
        'http://localhost:5000/api/schools/add',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            school_name: schoolName.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Unable to add school');
        return;
      }

      setSchoolName('');
      await fetchSchools();
      alert('School added successfully!');
    } catch {
      alert('Backend connection failed');
    } finally {
      setAdding(false);
    }
  };

  // Delete school
  const handleDeleteSchool = async () => {
    if (!selectedSchool) return;

    setDeleting(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/schools/delete/${selectedSchool.school_id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Unable to delete school');
        return;
      }

      setSelectedSchool(null);
      await fetchSchools();
      alert('School deleted successfully!');
    } catch {
      alert('Backend connection failed');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="schools-page">

      <header className="schools-page-header">
        <div>
          <span className="schools-eyebrow">
            SCHOOL ADMINISTRATION
          </span>
          <h1>Schools Management</h1>
          <p>Home / All Schools</p>
        </div>

        <div className="schools-count">
          <span>Total Schools</span>
          <strong>{schools.length}</strong>
        </div>
      </header>

      {/* Add School */}
      <section className="add-school-panel">
        <div className="schools-section-heading">
          <div>
            <h2>Add New School</h2>
            <p>Register a new school in your management system.</p>
          </div>
          <span className="school-heading-icon">+</span>
        </div>

        <form
          className="add-school-form"
          onSubmit={handleAddSchool}
        >
          <input
            type="text"
            placeholder="Enter School Name"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            required
          />

          <button type="submit" disabled={adding}>
            {adding ? 'Adding...' : '+ Add School'}
          </button>
        </form>
      </section>

      {/* All Schools */}
      <section className="all-schools-panel">
        <div className="schools-section-heading">
          <div>
            <h2>All Schools</h2>
            <p>Manage all registered schools.</p>
          </div>

          <span className="schools-total-label">
            {schools.length} Schools
          </span>
        </div>

        {loading ? (
          <div className="schools-empty">
            Loading schools...
          </div>
        ) : schools.length === 0 ? (
          <div className="schools-empty">
            No schools added yet.
          </div>
        ) : (
          <div className="schools-grid">
            {schools.map((school, index) => (
              <div
                className="school-management-card"
                key={school.school_id}
              >
                <div className={`school-card-banner banner-${index % 4}`}>
                  <div className="school-card-symbol">
                    <span>🏫</span>
                  </div>

                  <span className="school-active-badge">
                    Active
                  </span>
                </div>

                <div className="school-card-content">
                  <h3>{school.school_name}</h3>

                  <p>Student Management</p>

                  <div className="school-card-actions">
                    <button
                      className="school-open-button"
                      type="button"
                      onClick={() => handleOpenSchool(school.school_id)}
                    >
                      Open School →
                    </button>

                    <button
                      className="school-delete-button"
                      type="button"
                      onClick={() => setSelectedSchool(school)}
                    >
                      <span>🗑</span> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Delete Confirmation Popup */}
      {selectedSchool && (
        <div
          className="delete-modal-overlay"
          onClick={() => {
            if (!deleting) setSelectedSchool(null);
          }}
        >
          <div
            className="delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="delete-modal-icon">
              !
            </div>

            <h2>Delete School?</h2>

            <p>
              Are you sure you want to delete
              <strong> {selectedSchool.school_name} </strong>?
            </p>

            <p className="delete-warning">
              This will also delete login accounts linked to this
              school. This action cannot be undone.
            </p>

            <div className="delete-modal-actions">
              <button
                type="button"
                className="delete-cancel-button"
                onClick={() => setSelectedSchool(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-button"
                onClick={handleDeleteSchool}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Schools;
