import { Link } from "react-router-dom";
import "./Schooldashboard.css";

const getCount = (value) => {
  const count = Number(value);
  return Number.isFinite(count) ? Math.max(0, count) : 0;
};

function Schooldashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const params = new URLSearchParams(window.location.search);
  const schoolId =
    params.get("school_id") ||
    localStorage.getItem("activeSchoolId") ||
    localStorage.getItem("selectedSchoolId") ||
    user.school_id ||
    user.schoolId ||
    "";

  let summary = null;
  let errorMessage = "";

  if (schoolId) {
    try {
      const savedSummary = localStorage.getItem(
        `school-${schoolId}-class-summary`
      );

      if (savedSummary) {
        const parsedSummary = JSON.parse(savedSummary);
        if (!Array.isArray(parsedSummary.classes)) {
          throw new Error("Saved student summary has an invalid format.");
        }
        summary = parsedSummary;
      }
    } catch (error) {
      console.error("Could not load student summary:", error);
      errorMessage = "Student summary could not be loaded.";
    }
  }

  const classes = summary?.classes || [];
  const totalStudents = classes.reduce(
    (total, item) => total + getCount(item.boys) + getCount(item.girls),
    0
  );
  const totalBoys = classes.reduce(
    (total, item) => total + getCount(item.boys),
    0
  );
  const totalGirls = classes.reduce(
    (total, item) => total + getCount(item.girls),
    0
  );
  const totalSections = classes.reduce(
    (total, item) =>
      total + getCount(item.sectionCount || item.sections?.length),
    0
  );
  const schoolName =
    summary?.schoolName ||
    user.school_name ||
    (schoolId ? `School ${schoolId}` : "No school selected");

  const studentRecordsLink = schoolId
    ? `/students?school_id=${encodeURIComponent(schoolId)}`
    : "/schools";

  return (
    <main className="student-dashboard">
      <header className="student-dashboard-header">
        <div>
          <span className="student-dashboard-eyebrow">STUDENT OVERVIEW</span>
          <h1>Student Dashboard</h1>
          <p>{schoolName}</p>
        </div>
        <Link className="student-dashboard-action" to={studentRecordsLink}>
          {schoolId ? "View Student Records" : "Select a School"}
          <span aria-hidden="true">→</span>
        </Link>
      </header>

      {errorMessage && (
        <p className="student-dashboard-message" role="alert">
          {errorMessage}
        </p>
      )}

      <section className="student-dashboard-stats" aria-label="Student totals">
        <article className="student-dashboard-stat">
          <span className="student-dashboard-stat-icon" aria-hidden="true">
            🎓
          </span>
          <div>
            <p>Total Students</p>
            <strong>{totalStudents.toLocaleString("en-IN")}</strong>
          </div>
        </article>
        <article className="student-dashboard-stat">
          <span className="student-dashboard-stat-icon" aria-hidden="true">
            🏫
          </span>
          <div>
            <p>Classes</p>
            <strong>{classes.length}</strong>
          </div>
        </article>
        <article className="student-dashboard-stat">
          <span className="student-dashboard-stat-icon" aria-hidden="true">
            📚
          </span>
          <div>
            <p>Sections</p>
            <strong>{totalSections}</strong>
          </div>
        </article>
        <article className="student-dashboard-stat">
          <span className="student-dashboard-stat-icon" aria-hidden="true">
            👦
          </span>
          <div>
            <p>Boys</p>
            <strong>{totalBoys.toLocaleString("en-IN")}</strong>
          </div>
        </article>
        <article className="student-dashboard-stat">
          <span className="student-dashboard-stat-icon" aria-hidden="true">
            👧
          </span>
          <div>
            <p>Girls</p>
            <strong>{totalGirls.toLocaleString("en-IN")}</strong>
          </div>
        </article>
      </section>

      <section className="student-dashboard-panel">
        <div className="student-dashboard-panel-heading">
          <div>
            <h2>Class Enrollment</h2>
            <p>Student counts by class and section.</p>
          </div>
          {classes.length > 0 && (
            <span className="student-dashboard-count">
              {classes.length} {classes.length === 1 ? "class" : "classes"}
            </span>
          )}
        </div>

        {classes.length > 0 ? (
          <div className="student-dashboard-table-wrap">
            <table className="student-dashboard-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Boys</th>
                  <th>Girls</th>
                  <th>Total</th>
                  <th>Sections</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((item, index) => {
                  const boys = getCount(item.boys);
                  const girls = getCount(item.girls);
                  const sections = Array.isArray(item.sections)
                    ? item.sections
                    : [];

                  return (
                    <tr key={`${item.className || "class"}-${index}`}>
                      <td>{item.className || `Class ${index + 1}`}</td>
                      <td>{boys}</td>
                      <td>{girls}</td>
                      <td>{boys + girls}</td>
                      <td>
                        {sections.length
                          ? sections.join(", ")
                          : getCount(item.sectionCount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="student-dashboard-empty">
            <span aria-hidden="true">📋</span>
            <h3>No student records yet</h3>
            <p>
              Import a school workbook or add class enrollment details to see
              the student overview here.
            </p>
            <Link to={studentRecordsLink}>
              {schoolId ? "Open Students" : "Select a School"}
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default Schooldashboard;
