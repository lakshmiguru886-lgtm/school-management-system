
import { useMemo, useState } from "react";
import "./Subjects.css";

function Subjects() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const schoolId =
    user.school_id ||
    localStorage.getItem("activeSchoolId") ||
    localStorage.getItem("selectedSchoolId") ||
    "default";

  const storageKey = `school-${schoolId}-faculty-data`;

  const [staffData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");

  const subjects = useMemo(() => {
    const subjectMap = {};

    staffData.forEach((staff) => {
      const name =
        staff.fullName ||
        staff.name ||
        staff.full_name ||
        staff.employeeName ||
        "Unnamed Staff";

      const designation = staff.designation || "";

      const mainSubject =
        staff.mainSubject ||
        staff.main_subject ||
        staff.subject ||
        "";

      const otherSubjects =
        staff.otherSubjects ||
        staff.other_subjects ||
        "";

      const allSubjects = [
        mainSubject,
        ...String(otherSubjects).split(/[,;|]/)
      ];

      allSubjects.forEach((subject) => {
        const cleanSubject = String(subject).trim();

        if (!cleanSubject) return;

        const key = cleanSubject.toLowerCase();

        if (!subjectMap[key]) {
          subjectMap[key] = {
            subject: cleanSubject,
            staff: []
          };
        }

        const alreadyAdded = subjectMap[key].staff.some(
          (item) => item.name.toLowerCase() === name.toLowerCase()
        );

        if (!alreadyAdded) {
          subjectMap[key].staff.push({
            name,
            designation
          });
        }
      });
    });

    return Object.values(subjectMap).sort((a, b) =>
      a.subject.localeCompare(b.subject)
    );
  }, [staffData]);

  const filteredSubjects = subjects.filter((item) =>
    item.subject.toLowerCase().includes(search.toLowerCase()) ||
    item.staff.some((staff) =>
      staff.name.toLowerCase().includes(search.toLowerCase())
    )
  );

  const totalTeachers = new Set(
    subjects.flatMap((item) => item.staff.map((staff) => staff.name))
  ).size;

  return (
    <div className="subjects-page">
      <div className="subjects-header">
        <div>
          <h1>Subjects</h1>
          <p>View subjects and their assigned teaching staff.</p>
        </div>
      </div>

      <div className="subjects-stats">
        <div className="subject-stat-card">
          <span>Total Subjects</span>
          <h2>{subjects.length}</h2>
        </div>

        <div className="subject-stat-card">
          <span>Teaching Staff</span>
          <h2>{totalTeachers}</h2>
        </div>

        <div className="subject-stat-card">
          <span>Staff Assignments</span>
          <h2>
            {subjects.reduce(
              (total, item) => total + item.staff.length,
              0
            )}
          </h2>
        </div>
      </div>

      <div className="subjects-content">
        <div className="subjects-toolbar">
          <div>
            <h2>Subject Directory</h2>
            <p>Staff allocation based on Faculty Excel data</p>
          </div>

          <input
            type="text"
            placeholder="Search subject or staff..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {subjects.length === 0 ? (
          <div className="subjects-empty">
            <div className="empty-icon">📚</div>
            <h3>No Subject Data Found</h3>
            <p>
              First import the Faculty Excel file in the Staffing module.
              Main Subject and Other Subjects will appear here.
            </p>
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div className="subjects-empty">
            <h3>No matching subjects</h3>
            <p>Try another subject or staff name.</p>
          </div>
        ) : (
          <div className="subjects-table-wrapper">
            <table className="subjects-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Subject</th>
                  <th>Assigned Staff</th>
                  <th>Staff Count</th>
                </tr>
              </thead>

              <tbody>
                {filteredSubjects.map((item, index) => (
                  <tr key={item.subject}>
                    <td>{index + 1}</td>
                    <td>
                      <strong>{item.subject}</strong>
                    </td>
                    <td>
                      <div className="subject-staff-list">
                        {item.staff.map((staff, staffIndex) => (
                          <div
                            className="subject-staff-item"
                            key={`${staff.name}-${staffIndex}`}
                          >
                            <div className="staff-avatar">
                              {staff.name.charAt(0).toUpperCase()}
                            </div>

                            <div>
                              <strong>{staff.name}</strong>
                              <small>
                                {staff.designation || "Teaching Staff"}
                              </small>
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className="staff-count">
                        {item.staff.length}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Subjects;
