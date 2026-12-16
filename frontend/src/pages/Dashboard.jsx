import './Dashboard.css';

const activity = [
  'Attendance was recorded for Grade 8A.',
  'A new teacher profile was added.',
  'The term timetable was updated.',
];

function Dashboard() {
  return (
    <main className="page-content dashboard-page">
      <div className="page-heading">
        <h1>Dashboard</h1>
        <p>Here’s an overview of your school today.</p>
      </div>
      <section className="summary-grid" aria-label="School statistics">
        <article className="summary-card">
          <p className="summary-label">Total students</p>
          <p className="summary-value">1,248</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Teachers</p>
          <p className="summary-value">86</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Attendance today</p>
          <p className="summary-value">94.8%</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Active classes</p>
          <p className="summary-value">32</p>
        </article>
      </section>
      <div className="dashboard-bottom">
        <section className="content-card">
          <div className="content-card-heading"><h2>Today’s schedule</h2></div>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Class</th><th>Subject</th><th>Teacher</th><th>Time</th></tr>
              </thead>
              <tbody>
                <tr><td>Grade 8A</td><td>Mathematics</td><td>R. Patel</td><td>09:00 AM</td></tr>
                <tr><td>Grade 7B</td><td>Science</td><td>A. Kumar</td><td>10:15 AM</td></tr>
                <tr><td>Grade 9A</td><td>English</td><td>S. Rao</td><td>11:30 AM</td></tr>
              </tbody>
            </table>
          </div>
        </section>
        <section className="content-card">
          <div className="content-card-heading"><h2>Recent activity</h2></div>
          <ul className="activity-list">
            {activity.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
