
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Schools() {
  const [schools, setSchools] = useState([]);
  const [schoolName, setSchoolName] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  const fetchSchools = async () => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/schools/all',
        {
          headers: { Authorization: `Bearer ${token}` }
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

  // OPEN SELECTED SCHOOL
  const handleOpenSchool = (schoolId) => {
    localStorage.setItem('activeSchoolId', String(schoolId));
    localStorage.setItem('selectedSchoolId', String(schoolId));

    navigate(`/students?school_id=${schoolId}`);
  };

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

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <div>
          <h1>Schools Management</h1>
          <p>Home / All Schools</p>
        </div>
      </header>

      <section className="dashboard-panel" style={{ padding: 24 }}>
        <h3>Add New School</h3>

        <form onSubmit={handleAddSchool}>
          <div style={{
            display: 'flex',
            gap: 12,
            maxWidth: 600
          }}>
            <input
              type="text"
              placeholder="Enter School Name"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              required
              style={{
                flex: 1,
                padding: 12,
                borderRadius: 8,
                border: '1px solid #ddd'
              }}
            />

            <button type="submit" disabled={adding}>
              {adding ? 'Adding...' : '+ Add School'}
            </button>
          </div>
        </form>
      </section>

      <section
        className="dashboard-panel"
        style={{ padding: 24, marginTop: 20 }}
      >
        <h3>All Schools ({schools.length})</h3>

        {loading ? (
          <p>Loading schools...</p>
        ) : schools.length === 0 ? (
          <p>No schools added yet.</p>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 20,
            marginTop: 20
          }}>

            {schools.map((school) => (
              <div
                key={school.school_id}
                style={{
                  padding: 24,
                  border: '1px solid #e5e0eb',
                  borderRadius: 12,
                  background: '#fff',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}
              >
                <h3>{school.school_name}</h3>

                <p style={{ color: '#777' }}>
                  School ID: {school.school_id}
                </p>

                <button
                  type="button"
                  onClick={() => handleOpenSchool(school.school_id)}
                >
                  Open School →
                </button>
              </div>
            ))}

          </div>
        )}
      </section>

    </div>
  );
}

export default Schools;
