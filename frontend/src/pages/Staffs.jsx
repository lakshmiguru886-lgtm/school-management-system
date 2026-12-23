
import { useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import "./Staffs.css";

const normalizeTeacherHeader = (value) =>
  String(value ?? "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");

const teacherUpdateFields = {
  fullName: ["name", "teachername", "staffname", "fullname"],
  designation: ["designation", "role"],
  mainSubject: ["subjects", "subject", "mainsubject"],
  otherSubjects: ["othersubjects"],
  highestQualification: ["qualification", "qualifications", "highestqualification"],
  professionalQualification: ["professionalqualification"],
  tetStatus: ["tet", "tetstatus"],
  appointmentType: ["appointment", "appointmenttype", "employmenttype"],
  dateOfJoining: ["dateofjoining"],
  experience: ["experience", "totalexperience"],
  trainingHours: ["traininghours", "cpdtraininghours"],
  maxPeriods: ["maxperiods", "maxperiodsperweek"],
};

function Staffs() {
  const updateFileInputRef = useRef(null);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const params = new URLSearchParams(window.location.search);

  const schoolKey =
    params.get("school_id") ||
    localStorage.getItem("activeSchoolId") ||
    localStorage.getItem("selectedSchoolId") ||
    user.school_id ||
    user.schoolId ||
    "default";

  const sharedKey = `school-${schoolKey}-timetable-source`;
  const storageKey = `school-${schoolKey}-faculty-data`;

  const normalize = (value) =>
    String(value ?? "").trim().toLowerCase();

  const getCell = (row, ...names) => {
    for (const name of names) {
      const key = Object.keys(row || {}).find(
        (item) => normalize(item) === normalize(name)
      );

      if (key && row[key] !== undefined && row[key] !== null) {
        return String(row[key]).trim();
      }
    }
    return "";
  };

  const convertStaff = (rows) => {
    if (!Array.isArray(rows)) return [];

    return rows
      .map((row, index) => {
        const fullName = getCell(
          row,
          "Full Name",
          "Full Name *",
          "Name"
        );

        if (!fullName) return null;

        return {
          id:
            getCell(row, "Employee ID", "Employee ID *") ||
            `STAFF-${index + 1}`,
          fullName,
          designation: getCell(row, "Designation", "Designation *"),
          mainSubject: getCell(row, "Main Subject"),
          otherSubjects: getCell(row, "Other Subjects"),
          highestQualification: getCell(row, "Highest Qualification"),
          professionalQualification: getCell(
            row,
            "Professional Qualification"
          ),
          tetStatus: getCell(row, "TET Status"),
          appointmentType: getCell(row, "Appointment Type"),
          dateOfJoining: getCell(row, "Date of Joining"),
          experience: getCell(
            row,
            "Total Experience (years)",
            "Total Experience"
          ),
          trainingHours: getCell(
            row,
            "CPD Training Hours (this year)",
            "CPD Training Hours"
          ),
          maxPeriods: getCell(
            row,
            "Max Periods per Week (optional)",
            "Max Periods per Week"
          ),
        };
      })
      .filter(Boolean);
  };

  const loadInitialStaff = () => {
    try {
      const shared = JSON.parse(
        localStorage.getItem(sharedKey) || "null"
      );

      if (shared?.Faculty) {
        return convertStaff(shared.Faculty);
      }

      const oldData = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
      );

      return Array.isArray(oldData) ? oldData : [];
    } catch {
      return [];
    }
  };

  const [staff, setStaff] = useState(loadInitialStaff);
  const [search, setSearch] = useState("");
  const [designationFilter, setDesignationFilter] = useState("All");
  const [appointmentFilter, setAppointmentFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [updating, setUpdating] = useState(false);

  const emptyForm = {
    id: "",
    fullName: "",
    designation: "",
    mainSubject: "",
    otherSubjects: "",
    appointmentType: "",
    experience: "",
    maxPeriods: "",
  };

  const [form, setForm] = useState(emptyForm);

  // Save staff in both the Staff page and shared timetable workbook.
  const saveStaff = (updatedStaff) => {
    setStaff(updatedStaff);

    localStorage.setItem(
      storageKey,
      JSON.stringify(updatedStaff)
    );

    try {
      const shared = JSON.parse(
        localStorage.getItem(sharedKey) || "null"
      );

      if (shared && Array.isArray(shared.Faculty)) {
        const originalRows = shared.Faculty;

        const updatedRows = updatedStaff.map((item) => {
          const existing = originalRows.find(
            (row) =>
              getCell(row, "Employee ID", "Employee ID *") === item.id
          );

          const row = { ...(existing || {}) };

          const setColumn = (names, value, defaultName) => {
            const existingKey = Object.keys(row).find((key) =>
              names.some((name) => normalize(name) === normalize(key))
            );

            row[existingKey || defaultName] = value;
          };

          setColumn(["Employee ID", "Employee ID *"], item.id, "Employee ID");
          setColumn(["Full Name", "Full Name *", "Name"], item.fullName, "Full Name");
          setColumn(["Designation", "Designation *"], item.designation, "Designation");
          setColumn(["Main Subject"], item.mainSubject, "Main Subject");
          setColumn(["Other Subjects"], item.otherSubjects, "Other Subjects");
          setColumn(["Appointment Type"], item.appointmentType, "Appointment Type");
          setColumn(
            ["Total Experience (years)", "Total Experience"],
            item.experience,
            "Total Experience (years)"
          );
          setColumn(
            ["Max Periods per Week (optional)", "Max Periods per Week"],
            item.maxPeriods,
            "Max Periods per Week (optional)"
          );

          return row;
        });

        localStorage.setItem(
          sharedKey,
          JSON.stringify({
            ...shared,
            Faculty: updatedRows,
          })
        );
      }
    } catch (error) {
      console.error("Shared faculty update failed:", error);
    }
  };

  const handleAddStaff = (event) => {
    event.preventDefault();

    if (!form.fullName.trim()) {
      setMessage("Please enter the staff name.");
      return;
    }

    const staffId =
      form.id.trim() ||
      `STAFF-${Date.now()}`;

    if (staff.some((item) => item.id === staffId)) {
      setMessage("This Employee ID already exists.");
      return;
    }

    const newStaff = {
      ...form,
      id: staffId,
      fullName: form.fullName.trim(),
    };

    saveStaff([...staff, newStaff]);

    setForm(emptyForm);
    setShowAddForm(false);
    setMessage("Staff added successfully.");
  };

  const handleUpdateImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUpdating(true);
    setMessage("");

    try {
      const workbook = XLSX.read(await file.arrayBuffer(), {
        type: "array",
        cellDates: false,
      });
      const sheetName = workbook.SheetNames[0];

      if (!sheetName) {
        throw new Error("No worksheet found in the selected file.");
      }

      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
        defval: "",
        raw: false,
      });

      if (!rows.length) {
        throw new Error("The selected file contains no teacher records.");
      }

      const headers = Object.keys(rows[0]).map(normalizeTeacherHeader);
      const idAliases = ["id", "teacherid", "staffid", "employeeid"];
      if (!idAliases.some((alias) => headers.includes(alias))) {
        throw new Error("A teacher ID column is required to match records.");
      }
      if (
        !Object.values(teacherUpdateFields).some((aliases) =>
          aliases.some((alias) => headers.includes(alias))
        )
      ) {
        throw new Error("No teacher detail columns were found in the file.");
      }

      const readField = (row, aliases) => {
        const key = Object.keys(row).find((header) =>
          aliases.includes(normalizeTeacherHeader(header))
        );
        return key ? String(row[key] ?? "").trim() : "";
      };

      const seenIds = new Set();
      const updatesById = new Map();
      let skippedNoId = 0;
      let skippedUnknownId = 0;
      let matchedTeachers = 0;

      rows.forEach((row) => {
        const id = readField(row, idAliases);
        const normalizedId = normalizeTeacherHeader(id);

        if (!normalizedId) {
          skippedNoId += 1;
          return;
        }
        if (seenIds.has(normalizedId)) {
          throw new Error(`Teacher ID "${id}" appears more than once in the file.`);
        }
        seenIds.add(normalizedId);

        const existingTeacher = staff.find(
          (person) => normalizeTeacherHeader(person.id) === normalizedId
        );
        if (!existingTeacher) {
          skippedUnknownId += 1;
          return;
        }
        matchedTeachers += 1;

        const updatedTeacher = { ...existingTeacher };
        Object.entries(teacherUpdateFields).forEach(([field, aliases]) => {
          const value = readField(row, aliases);
          if (value) updatedTeacher[field] = value;
        });

        if (
          Object.keys(updatedTeacher).some(
            (key) => updatedTeacher[key] !== existingTeacher[key]
          )
        ) {
          updatesById.set(normalizedId, updatedTeacher);
        }
      });

      if (!updatesById.size) {
        if (matchedTeachers) {
          throw new Error("Matching teachers were found, but no non-empty details changed.");
        }
        throw new Error("No matching teacher IDs were found; no records were changed.");
      }

      const updatedStaff = staff.map(
        (person) =>
          updatesById.get(normalizeTeacherHeader(person.id)) || person
      );
      saveStaff(updatedStaff);

      const skipped = skippedNoId + skippedUnknownId;
      setMessage(
        `Updated ${updatesById.size} teacher${updatesById.size === 1 ? "" : "s"}.${skipped ? ` Skipped ${skipped} row${skipped === 1 ? "" : "s"} (${skippedNoId} without an ID, ${skippedUnknownId} ID${skippedUnknownId === 1 ? "" : "s"} not found).` : ""}`
      );
    } catch (error) {
      console.error("Teacher import error:", error);
      setMessage(error instanceof Error ? error.message : "Teacher import failed.");
    } finally {
      setUpdating(false);
      event.target.value = "";
    }
  };

  const designations = useMemo(
    () => [
      ...new Set(staff.map((item) => item.designation).filter(Boolean)),
    ],
    [staff]
  );

  const appointments = useMemo(
    () => [
      ...new Set(staff.map((item) => item.appointmentType).filter(Boolean)),
    ],
    [staff]
  );

  const filteredStaff = useMemo(() => {
    return staff.filter((item) => {
      const searchText = normalize(search);

      const matchesSearch =
        normalize(item.fullName).includes(searchText) ||
        normalize(item.id).includes(searchText) ||
        normalize(item.designation).includes(searchText) ||
        normalize(item.mainSubject).includes(searchText);

      return (
        matchesSearch &&
        (designationFilter === "All" ||
          item.designation === designationFilter) &&
        (appointmentFilter === "All" ||
          item.appointmentType === appointmentFilter)
      );
    });
  }, [staff, search, designationFilter, appointmentFilter]);

  const handleExport = () => {
    if (!staff.length) {
      setMessage("No staff data available.");
      return;
    }

    const rows = staff.map((item) => ({
      "Employee ID": item.id,
      "Full Name": item.fullName,
      Designation: item.designation,
      "Main Subject": item.mainSubject,
      "Other Subjects": item.otherSubjects,
      "Appointment Type": item.appointmentType,
      "Total Experience (years)": item.experience,
      "Max Periods per Week": item.maxPeriods,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Faculty");
    XLSX.writeFile(workbook, "Faculty_Staff_Details.xlsx");
  };

  const handleExportCsv = () => {
    if (!staff.length) {
      setMessage("No faculty data available to export.");
      return;
    }

    const exportData = staff.map((item) => ({
      ID: item.id,
      Name: item.fullName,
      Designation: item.designation,
      Subjects: item.mainSubject,
      Qualification: item.highestQualification,
      TET: item.tetStatus,
      Appointment: item.appointmentType,
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "staff-list.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const handleDelete = () => {
    if (!staff.length) return;

    if (window.confirm("Delete all faculty records?")) {
      saveStaff([]);
      setMessage("Staff records cleared.");
    }
  };

  return (
    <div className="staff-page">
      <header className="staff-page-header">
        <h1>Staff Management</h1>

        <div className="staff-header-actions">
          <input
            ref={updateFileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleUpdateImport}
            hidden
          />

          <button
            type="button"
            className="staff-import-btn"
            onClick={() => {
              setShowAddForm(!showAddForm);
              setMessage("");
            }}
          >
            + Add Staff
          </button>

          <button
            type="button"
            className="staff-import-btn"
            onClick={() => updateFileInputRef.current?.click()}
            disabled={updating || !staff.length}
          >
            {updating ? "Updating..." : "Update by ID"}
          </button>

          <button
            type="button"
            className="staff-export-btn"
            onClick={handleExport}
            disabled={!staff.length}
          >
            ↓ Export Excel
          </button>

          <button
            type="button"
            className="staff-export-btn"
            onClick={handleExportCsv}
            disabled={!staff.length}
          >
            Export CSV
          </button>

          <button
            type="button"
            className="staff-delete-btn"
            onClick={handleDelete}
            disabled={!staff.length}
          >
            Delete Data
          </button>
        </div>
      </header>

      {message && (
        <div className="staff-message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {showAddForm && (
        <section className="staff-add-form">
          <div className="staff-add-heading">
            <div>
              <h2>Add New Staff</h2>
              <p>Enter the staff member's details.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
            >
              ×
            </button>
          </div>

          <form onSubmit={handleAddStaff}>
            <div className="staff-form-grid">
              <label>
                Employee ID
                <input
                  value={form.id}
                  onChange={(e) =>
                    setForm({ ...form, id: e.target.value })
                  }
                  placeholder="Enter employee ID"
                />
              </label>

              <label>
                Staff Name *
                <input
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  placeholder="Enter full name"
                />
              </label>

              <label>
                Designation
                <input
                  value={form.designation}
                  onChange={(e) =>
                    setForm({ ...form, designation: e.target.value })
                  }
                  placeholder="e.g. Assistant Professor"
                />
              </label>

              <label>
                Main Subject
                <input
                  value={form.mainSubject}
                  onChange={(e) =>
                    setForm({ ...form, mainSubject: e.target.value })
                  }
                  placeholder="e.g. Mathematics"
                />
              </label>

              <label>
                Other Subjects
                <input
                  value={form.otherSubjects}
                  onChange={(e) =>
                    setForm({ ...form, otherSubjects: e.target.value })
                  }
                  placeholder="Other subjects"
                />
              </label>

              <label>
                Appointment Type
                <input
                  value={form.appointmentType}
                  onChange={(e) =>
                    setForm({ ...form, appointmentType: e.target.value })
                  }
                  placeholder="e.g. Permanent"
                />
              </label>

              <label>
                Experience (Years)
                <input
                  type="number"
                  min="0"
                  value={form.experience}
                  onChange={(e) =>
                    setForm({ ...form, experience: e.target.value })
                  }
                  placeholder="Years of experience"
                />
              </label>

              <label>
                Maximum Periods / Week
                <input
                  type="number"
                  min="0"
                  value={form.maxPeriods}
                  onChange={(e) =>
                    setForm({ ...form, maxPeriods: e.target.value })
                  }
                  placeholder="Weekly maximum"
                />
              </label>
            </div>

            <div className="staff-form-actions">
              <button type="button" onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
              <button type="submit">Save Staff</button>
            </div>
          </form>
        </section>
      )}

      <section className="staff-overview">
        <article className="staff-overview-card total">
          <div>
            <p>Total Staff</p>
            <h3>{staff.length}</h3>
            <span>Faculty strength</span>
          </div>
        </article>

        <article className="staff-overview-card available">
          <div>
            <p>Staff Available</p>
            <h3>{staff.length}</h3>
            <span>Recorded faculty members</span>
          </div>
        </article>

        <article className="staff-overview-card needed">
          <div>
            <p>Staff Needed</p>
            <h3>0</h3>
            <span>Additional staff required</span>
          </div>
        </article>
      </section>

      <section className="staff-directory">
        <div className="staff-directory-header">
          <div>
            <h2>Faculty Directory</h2>
            <p>View and manage faculty information</p>
          </div>
          <span className="staff-count">{filteredStaff.length} Staff</span>
        </div>

        <div className="staff-filters">
          <div className="staff-search-box">
            <span>⌕</span>
            <input
              placeholder="Search name, ID, subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={designationFilter}
            onChange={(e) => setDesignationFilter(e.target.value)}
          >
            <option value="All">All Designations</option>
            {designations.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={appointmentFilter}
            onChange={(e) => setAppointmentFilter(e.target.value)}
          >
            <option value="All">All Appointments</option>
            {appointments.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="staff-table-wrapper">
          <table className="staff-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Faculty Name</th>
                <th>Designation</th>
                <th>Main Subject</th>
                <th>Other Subjects</th>
                <th>Appointment</th>
                <th>Experience</th>
              </tr>
            </thead>

            <tbody>
              {filteredStaff.length ? (
                filteredStaff.map((item, index) => (
                  <tr key={`${item.id}-${index}`}>
                    <td><span className="staff-id">{item.id}</span></td>
                    <td>
                      <div className="staff-name-cell">
                        <div className="staff-avatar">
                          {item.fullName?.charAt(0)?.toUpperCase()}
                        </div>
                        <span>{item.fullName}</span>
                      </div>
                    </td>
                    <td>{item.designation || "—"}</td>
                    <td>{item.mainSubject || "—"}</td>
                    <td>{item.otherSubjects || "—"}</td>
                    <td>
                      <span className="appointment-badge">
                        {item.appointmentType || "—"}
                      </span>
                    </td>
                    <td>{item.experience ? `${item.experience} years` : "—"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="staff-empty">
                    {staff.length
                      ? "No matching faculty records found."
                      : "No staff data found. Import your Excel once from Students."}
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
