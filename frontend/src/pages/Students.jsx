
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Schools() {
  const [schools, setSchools] = useState([]);
  const [schoolName, setSchoolName] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  // Fetch all schools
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

  // Add School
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

  // Delete School
  const handleDeleteSchool = async (school) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${school.school_name}"?\n\n` +
      `The school will be removed from the database. Its existing login accounts will become unassigned, not deleted. Excel data stored in this browser will also be cleared.\n\n` +
      `This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(school.school_id);

    try {
      const response = await fetch(
        `http://localhost:5000/api/schools/${school.school_id}`,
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

      // Clear this school's browser data
      localStorage.removeItem(
        `school-${school.school_id}-class-summary`
      );

      localStorage.removeItem(
        `school-${school.school_id}-faculty-data`
      );

      // Clear selected school if deleted
      if (
        localStorage.getItem('activeSchoolId') ===
        String(school.school_id)
      ) {
        localStorage.removeItem('activeSchoolId');
      }

      if (
        localStorage.getItem('selectedSchoolId') ===
        String(school.school_id)
      ) {
        localStorage.removeItem('selectedSchoolId');
      }

      setSchools((previous) =>
        previous.filter(
          (item) => item.school_id !== school.school_id
        )
      );

      alert('School deleted successfully!');

    } catch (error) {
      console.error('Delete school error:', error);
      alert('Backend connection failed');
    } finally {
      setDeletingId(null);
    }
  };

  // Open School
  const handleOpenSchool = (schoolId) => {
    localStorage.setItem('activeSchoolId', String(schoolId));
    localStorage.setItem('selectedSchoolId', String(schoolId));

    navigate(`/students?school_id=${schoolId}`);
  };

  return (
    <div className="dashboard-container">

      {/* Page Header */}
      <header className="dashboard-header">
        <div>
          <h1>Schools Management</h1>
          <p>Home / All Schools</p>
        </div>
      </header>

      {/* Add School Section */}
      <section
        className="dashboard-panel"
        style={{
          padding: 28,
          borderRadius: 14,
          marginBottom: 28
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: 20 }}>
          Add New School
        </h3>

        <form onSubmit={handleAddSchool}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              maxWidth: 650,
              flexWrap: 'wrap'
            }}
          >
            <input
              type="text"
              placeholder="Enter School Name"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              required
              style={{
                flex: '1 1 280px',
                minWidth: 0,
                padding: '13px 16px',
                borderRadius: 9,
                border: '1px solid #d8deeb',
                outline: 'none',
                fontSize: 14,
                boxSizing: 'border-box'
              }}
            />

            <button
              type="submit"
              disabled={adding}
              style={{
                padding: '13px 22px',
                border: 'none',
                borderRadius: 9,
                background: '#285ca8',
                color: '#fff',
                fontWeight: 600,
                cursor: adding ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {adding ? 'Adding...' : '+ Add School'}
            </button>
          </div>
        </form>
      </section>

      {/* All Schools Section */}
      <section
        className="dashboard-panel"
        style={{
          padding: 28,
          borderRadius: 14
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 24
          }}
        >
          <div>
            <h3 style={{ margin: 0 }}>
              All Schools
            </h3>

            <p
              style={{
                color: '#7b8495',
                fontSize: 13,
                margin: '6px 0 0'
              }}
            >
              Manage all registered schools
            </p>
          </div>

          <span
            style={{
              background: '#edf3ff',
              color: '#285ca8',
              padding: '8px 14px',
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 600
            }}
          >
            {schools.length} Schools
          </span>
        </div>

        {loading ? (
          <p>Loading schools...</p>
        ) : schools.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: 45,
              color: '#7b8495',
              background: '#f8faff',
              borderRadius: 12
            }}
          >
            <div style={{ fontSize: 38, marginBottom: 10 }}>
              🏫
            </div>
            <h3 style={{ color: '#34445c' }}>
              No Schools Added
            </h3>
            <p>Add your first school using the form above.</p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
              columnGap: 24,
              rowGap: 24,
              alignItems: 'stretch',
              width: '100%'
            }}
          >
            {schools.map((school) => (
              <div
                key={school.school_id}
                style={{
                  minWidth: 0,
                  minHeight: 210,
                  padding: 24,
                  border: '1px solid #e5e0eb',
                  borderRadius: 14,
                  background: '#fff',
                  boxShadow: '0 3px 12px rgba(0,0,0,0.06)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxSizing: 'border-box'
                }}
              >
                <div>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#edf3ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 25,
                      marginBottom: 16
                    }}
                  >
                    🏫
                  </div>

                  <h3
                    style={{
                      margin: '0 0 8px',
                      color: '#243b5a',
                      fontSize: 17,
                      fontWeight: 650,
                      lineHeight: 1.4,
                      overflowWrap: 'anywhere'
                    }}
                  >
                    {school.school_name}
                  </h3>

                  <p
                    style={{
                      margin: 0,
                      color: '#8490a3',
                      fontSize: 13
                    }}
                  >
                    School ID: {school.school_id}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    marginTop: 24,
                    width: '100%'
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenSchool(school.school_id)
                    }
                    style={{
                      flex: 1,
                      minWidth: 0,
                      padding: '11px 10px',
                      border: 'none',
                      borderRadius: 8,
                      background: '#285ca8',
                      color: '#fff',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: 13
                    }}
                  >
                    Open School →
                  </button>

                  <button
                    type="button"
                    disabled={deletingId === school.school_id}
                    onClick={() => handleDeleteSchool(school)}
                    style={{
                      padding: '11px 12px',
                      border: '1px solid #ffd5d5',
                      borderRadius: 8,
                      background: '#fff1f1',
                      color: '#d93636',
                      cursor:
                        deletingId === school.school_id
                          ? 'not-allowed'
                          : 'pointer',
                      fontWeight: 600,
                      fontSize: 13,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {deletingId === school.school_id
                      ? 'Deleting...'
                      : '🗑 Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Schools;
