function SectionPage({ title, description, columns, rows, summary }) {
  return (
    <main className="page-content">
      <div className="page-heading">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {summary && (
        <section className="summary-grid" aria-label={`${title} summary`}>
          {summary.map(({ label, value }) => (
            <article className="summary-card" key={label}>
              <p className="summary-label">{label}</p>
              <p className="summary-value">{value}</p>
            </article>
          ))}
        </section>
      )}
      <section className="content-card">
        <div className="content-card-heading"><h2>{title} overview</h2></div>
        {rows.length ? (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row[0]}>{row.map((cell, index) => <td key={`${row[0]}-${index}`}>{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No records to display yet.</p>
        )}
      </section>
    </main>
  );
}

export default SectionPage;
