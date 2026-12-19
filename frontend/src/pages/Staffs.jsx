
import React, { useState } from "react";
import "./Staffs.css";

const staffData = [
  { id: "NS001", name: "Arun Raj", designation: "Pre-primary Teacher", subjects: "All subjects", qualification: "Higher Secondary - HSC", tet: "N/A", appointment: "Regular" },
  { id: "NS002", name: "Meena Rani", designation: "Pre-primary Teacher", subjects: "All subjects", qualification: "UG Degree - NTT / Montessori", tet: "N/A", appointment: "Regular" },
  { id: "NS003", name: "Karthik Babu", designation: "Pre-primary Teacher", subjects: "All subjects", qualification: "UG Degree - NTT / Montessori", tet: "N/A", appointment: "Regular" },
  { id: "NS004", name: "Diya Mohan", designation: "Pre-primary Teacher", subjects: "All subjects", qualification: "UG Degree - NTT / Montessori", tet: "N/A", appointment: "Regular" },
  { id: "NS005", name: "Suresh Shankar", designation: "Primary Teacher (PRT / SGT)", subjects: "All subjects", qualification: "UG Degree - B.Ed / D.T.Ed", tet: "Not passed", appointment: "Regular" },
  { id: "NS006", name: "Kavitha Raj", designation: "Primary Teacher (PRT / SGT)", subjects: "All subjects", qualification: "Higher Secondary / D.T.Ed", tet: "TNTET I", appointment: "Regular" },
  { id: "NS007", name: "Prakash Rani", designation: "Primary Teacher (PRT / SGT)", subjects: "All subjects", qualification: "UG Degree - B.Ed / D.T.Ed", tet: "TNTET I", appointment: "Regular" },
  { id: "NS008", name: "Nandhini Babu", designation: "Primary Teacher (PRT / SGT)", subjects: "All subjects", qualification: "UG Degree - B.Ed / D.T.Ed", tet: "TNTET I", appointment: "Contract" },
  { id: "NS009", name: "Vijay Mohan", designation: "Primary Teacher (PRT / SGT)", subjects: "All subjects", qualification: "UG Degree - B.Ed / D.T.Ed", tet: "Not passed", appointment: "Regular" },
  { id: "NS010", name: "Revathi Shankar", designation: "Primary Teacher (PRT / SGT)", subjects: "All subjects", qualification: "UG Degree - B.Ed / D.T.Ed", tet: "TNTET I", appointment: "Regular" },
  { id: "NS011", name: "Senthil Raj", designation: "Primary Teacher (PRT / SGT)", subjects: "All subjects", qualification: "Higher Secondary / D.T.Ed", tet: "TNTET I", appointment: "Regular" },
  { id: "NS012", name: "Priya Rani", designation: "Primary Teacher (PRT / SGT)", subjects: "All subjects", qualification: "UG Degree - B.Ed / D.T.Ed", tet: "TNTET I", appointment: "Regular" },
  { id: "NS013", name: "Ramesh Babu", designation: "Primary Teacher (PRT / SGT)", subjects: "All subjects", qualification: "UG Degree - B.Ed / D.T.Ed", tet: "Not passed", appointment: "Regular" },
  { id: "NS014", name: "Anitha Mohan", designation: "Primary Teacher (PRT / SGT)", subjects: "All subjects", qualification: "UG Degree - B.Ed / D.T.Ed", tet: "TNTET I", appointment: "Regular" },
  { id: "NS015", name: "Mohan Shankar", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "English", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Contract" },
  { id: "NS016", name: "Geetha Raj", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "English", qualification: "UG Degree - B.Ed", tet: "Not passed", appointment: "Regular" },
  { id: "NS017", name: "Bala Rani", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "English", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Regular" },
  { id: "NS018", name: "Jayan Babu", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Maths", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Regular" },
  { id: "NS019", name: "Saravanan Mohan", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Maths", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Regular" },
  { id: "NS020", name: "Deepa Shankar", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Maths", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Regular" },
  { id: "NS021", name: "Gokul Raj", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Maths", qualification: "UG Degree - B.Ed", tet: "Not passed", appointment: "Regular" },
  { id: "NS022", name: "Lakshmi Rani", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Science", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Contract" },
  { id: "NS023", name: "Dinesh Babu", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Science", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Regular" },
  { id: "NS024", name: "Sangeetha Mohan", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Social Science", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Regular" },
  { id: "NS025", name: "Murugan Shankar", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Social Science", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Regular" },
  { id: "NS026", name: "Keerthana Raj", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Social Science", qualification: "UG Degree - B.Ed", tet: "Not passed", appointment: "Regular" },
  { id: "NS027", name: "Ravi Rani", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Tamil", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Regular" },
  { id: "NS028", name: "Shalini Babu", designation: "Graduate Teacher (B.Sc / B.Ed / Asst.)", subjects: "Tamil", qualification: "UG Degree - B.Ed", tet: "TNTET II", appointment: "Regular" }
];

function Staffs() {
  const [search, setSearch] = useState("");

  const filteredStaff = staffData.filter((person) =>
    Object.values(person).some((value) =>
      String(value).toLowerCase().includes(search.toLowerCase())
    )
  );

  const regularStaffCount = staffData.filter(
    (person) => person.appointment === "Regular"
  ).length;
  const contractStaffCount = staffData.filter(
    (person) => person.appointment === "Contract"
  ).length;

  const exportCSV = () => {
    const headers = [
      "ID",
      "Name",
      "Designation",
      "Subjects",
      "Qualification",
      "TET",
      "Appointment"
    ];

    const rows = filteredStaff.map((person) =>
      headers.map((header) => {
        const key = header.toLowerCase();
        const value = person[key] ?? "";
        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(",")
    );

    const csvContent = [
      headers.join(","),
      ...rows
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "staff-list.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="staff-page">
      <header className="staff-page-header">
        <div>
          <h1>Teachers</h1>
          <p>Home / Teachers</p>
        </div>
        <button type="button" onClick={exportCSV} className="staff-export-btn">
          ↓ Export CSV
        </button>
      </header>

      <h2 className="staff-section-title">Teachers Overview</h2>

      <section className="staff-overview" aria-label="Teachers overview">
        <article className="staff-overview-card">
          <span className="staff-overview-icon" aria-hidden="true">👨‍🏫</span>
          <div>
            <h3>{staffData.length}</h3>
            <p>Total Teachers</p>
          </div>
        </article>
        <article className="staff-overview-card">
          <span className="staff-overview-icon" aria-hidden="true">📚</span>
          <div>
            <h3>{regularStaffCount}</h3>
            <p>Regular Teachers</p>
          </div>
        </article>
        <article className="staff-overview-card">
          <span className="staff-overview-icon" aria-hidden="true">🧑‍💼</span>
          <div>
            <h3>{contractStaffCount}</h3>
            <p>Contract Teachers</p>
          </div>
        </article>
      </section>

      <section className="staff-directory" aria-label="Teacher directory">
        <div className="staff-directory-header">
          <h2>Teacher Directory</h2>
          <input
            type="search"
            aria-label="Search teachers"
            placeholder="Search name, ID or subject"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="staff-table-wrapper">
          <table className="staff-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>NAME</th>
              <th>DESIGNATION</th>
              <th>SUBJECTS</th>
              <th>QUALIFICATION</th>
              <th>TET</th>
              <th>APPOINTMENT</th>
            </tr>
          </thead>

          <tbody>

            {filteredStaff.length > 0 ? (

              filteredStaff.map((person) => (

                <tr key={person.id}>

                  <td>{person.id}</td>

                  <td className="staff-name">
                    {person.name}
                  </td>

                  <td>{person.designation}</td>

                  <td>{person.subjects}</td>

                  <td>{person.qualification}</td>

                  <td>
                    {person.tet === "Not passed" ? (
                      <span className="tet-badge failed">
                        Not passed
                      </span>
                    ) : (
                      person.tet
                    )}
                  </td>

                  <td>
                    <span
                      className={
                        person.appointment === "Contract"
                          ? "appointment-badge contract"
                          : "appointment-badge regular"
                      }
                    >
                      {person.appointment}
                    </span>
                  </td>

                </tr>

              ))

            ) : (

              <tr>
                <td colSpan="7" className="no-staff">
                  No staff found
                </td>
              </tr>

            )}
          </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Staffs;
