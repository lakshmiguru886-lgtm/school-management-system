
import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import "./Subjects.css";

const normalize = (value) =>
  String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

const getSchoolId = () => {
  const params = new URLSearchParams(window.location.search);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    params.get("school_id") ||
    localStorage.getItem("activeSchoolId") ||
    localStorage.getItem("selectedSchoolId") ||
    user.school_id ||
    user.schoolId ||
    "default"
  );
};

const readStorage = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const splitSubjects = (value) =>
  String(value ?? "")
    .split(/[;,]/)
    .map((item) => item.trim())
    .filter(Boolean);

const getField = (row, names) => {
  for (const name of names) {
    const key = Object.keys(row || {}).find(
      (item) => normalize(item) === normalize(name)
    );

    if (key && row[key] !== "") return row[key];
  }

  return "";
};

function Subjects() {
  const location = useLocation();
  const schoolId = getSchoolId();

  const storageKey = `school-${schoolId}-timetable-source`;
  const facultyKey = `school-${schoolId}-faculty-data`;

  const [search, setSearch] = useState("");

  // Read latest Excel and staff data whenever page mounts or route changes.
  const { source, staffData } = useMemo(() => {
    return {
      source: readStorage(storageKey, {}),
      staffData: readStorage(facultyKey, []),
    };
  }, [storageKey, facultyKey, location.key]);

  const facultyRows = Array.isArray(source.Faculty)
    ? source.Faculty
    : [];

  const subjectRows = Array.isArray(source["Subject Periods"])
    ? source["Subject Periods"]
    : [];

  const subjects = useMemo(() => {
    const directory = new Map();

    const addSubject = (subjectName) => {
      const name = String(subjectName ?? "").trim();
      if (!name) return null;

      const key = normalize(name);

      if (!directory.has(key)) {
        directory.set(key, {
          name,
          classes: new Set(),
          sections: new Set(),
          periods: 0,
          staff: new Set(),
        });
      }

      return directory.get(key);
    };

    // 1. Subjects from Excel Subject Periods sheet
    subjectRows.forEach((row) => {
      const subjectName = getField(row, [
        "Subject",
        "Subject Name",
        "Subjects",
      ]);

      const item = addSubject(subjectName);
      if (!item) return;

      const className = getField(row, ["Class"]);
      const group = getField(row, [
        "Group (Class 11–12 only)",
        "Group",
      ]);
      const section = getField(row, ["Section"]);
      const periods = Number(
        getField(row, [
          "Periods per Week",
          "Periods/Week",
          "Weekly Periods",
          "Periods",
        ])
      ) || 0;

      if (className) {
        item.classes.add(
          `${className}${group ? ` - ${group}` : ""}`
        );
      }

      if (section) item.sections.add(section);

      item.periods += periods;

      const teacherNames = splitSubjects(
        getField(row, [
          "Teacher Name(s)",
          "Teacher Name",
          "Staff Name",
        ])
      );

      teacherNames.forEach((name) => {
        if (
          normalize(name) !== "subject-wise" &&
          normalize(name) !== "any"
        ) {
          item.staff.add(name);
        }
      });
    });

    // 2. Combine Excel Faculty and Staffs page data
    const allStaff = [...facultyRows, ...(
      Array.isArray(staffData) ? staffData : []
    )];

    const uniqueStaff = new Map();

    allStaff.forEach((staff) => {
      const name = getField(staff, [
  "Full Name *",
  "Full Name",
  "Staff Name",
  "Teacher Name",
  "Name",
  "Faculty Name",
]);

      if (!name) return;

      const id = getField(staff, [
        "Employee ID",
        "Staff ID",
        "employeeId",
      ]);

      uniqueStaff.set(
        normalize(id || name),
        { ...staff, displayName: String(name).trim() }
      );
    });

    // 3. Subjects and assigned staff from staff records
    uniqueStaff.forEach((staff) => {
      const mainSubject = getField(staff, [
        "Main Subject",
        "Subject",
        "MainSubject",
      ]);

      const otherSubjects = getField(staff, [
        "Other Subjects",
        "OtherSubject",
        "Additional Subjects",
      ]);

      const staffSubjects = [
        ...splitSubjects(mainSubject),
        ...splitSubjects(otherSubjects),
      ];

      staffSubjects.forEach((subjectName) => {
        const item = addSubject(subjectName);
        if (item) item.staff.add(staff.displayName);
      });
    });

    return [...directory.values()]
      .map((item) => ({
        ...item,
        classes: [...item.classes],
        sections: [...item.sections],
        staff: [...item.staff],
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [subjectRows, facultyRows, staffData]);

  const filteredSubjects = subjects.filter((subject) => {
    const value = search.toLowerCase();

    return (
      subject.name.toLowerCase().includes(value) ||
      subject.classes.join(" ").toLowerCase().includes(value) ||
      subject.staff.join(" ").toLowerCase().includes(value)
    );
  });

  const totalStaff = new Set(
    subjects.flatMap((subject) => subject.staff)
  ).size;

  const totalAssignments = subjects.reduce(
    (sum, subject) => sum + subject.staff.length,
    0
  );

  return (
    <div className="subjects-page">
      <header className="subjects-header">
        <div>
          <h1>Subjects Management</h1>
          <p>Home / Subjects / School ID: {schoolId}</p>
        </div>

        <button
          type="button"
          onClick={() => window.location.reload()}
        >
          ↻ Refresh
        </button>
      </header>

      <div className="subjects-stats">
        <div className="subject-stat-card">
          <h3>{subjects.length}</h3>
          <p>Total Subjects</p>
        </div>

        <div className="subject-stat-card">
          <h3>{totalStaff}</h3>
          <p>Teaching Staff</p>
        </div>

        <div className="subject-stat-card">
          <h3>{totalAssignments}</h3>
          <p>Staff Assignments</p>
        </div>
      </div>

      <div className="subjects-content">
        <div className="subjects-toolbar">
          <div>
            <h2>Subject Directory</h2>
            <p>
              Subjects are automatically collected from Excel and
              staff records.
            </p>
          </div>

          <input
            type="search"
            placeholder="Search subjects or staff..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {filteredSubjects.length > 0 ? (
          <div className="subjects-table-wrapper">
            <table className="subjects-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Subject</th>
                  <th>Classes / Groups</th>
                  <th>Sections</th>
                  <th>Periods / Week</th>
                  <th>Assigned Staff</th>
                  <th>Staff Count</th>
                </tr>
              </thead>

              <tbody>
                {filteredSubjects.map((subject, index) => (
                  <tr key={normalize(subject.name)}>
                    <td>{index + 1}</td>

                    <td>
                      <strong>{subject.name}</strong>
                    </td>

                    <td>
                      {subject.classes.length
                        ? subject.classes.join(", ")
                        : "—"}
                    </td>

                    <td>
                      {subject.sections.length
                        ? subject.sections.join(", ")
                        : "—"}
                    </td>

                    <td>{subject.periods || "—"}</td>

                    <td>
                      {subject.staff.length ? (
                        <div className="subject-staff-list">
                          {subject.staff.map((name) => (
                            <span
                              className="subject-staff-item"
                              key={name}
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span>Not Assigned</span>
                      )}
                    </td>

                    <td>{subject.staff.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="subjects-empty">
            <h3>No Subjects Found</h3>
            <p>
              Import the school Excel workbook in Students page
              and add staff subject details in Staffs page.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Subjects;
