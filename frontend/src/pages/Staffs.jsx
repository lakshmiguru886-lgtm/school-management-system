
import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import "./Staffs.css";

function Staffs() {
  const fileInputRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const schoolKey =
    localStorage.getItem("activeSchoolId") ||
    localStorage.getItem("selectedSchoolId") ||
    user.school_id ||
    "default";

  const storageKey = `school-${schoolKey}-faculty-data`;

  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState("");
  const [designationFilter, setDesignationFilter] = useState("All");
  const [appointmentFilter, setAppointmentFilter] = useState("All");
  const [message, setMessage] = useState("");

  // Load school-wise faculty data
  useEffect(() => {
    try {
      const savedData = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
      );
      setStaff(Array.isArray(savedData) ? savedData : []);
    } catch {
      setStaff([]);
    }
  }, [storageKey]);

  // Save faculty data
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(staff));
  }, [staff, storageKey]);

  const normalize = (value) =>
    String(value ?? "").trim().toLowerCase();

  const getCell = (row, ...names) => {
    for (const name of names) {
      const key = Object.keys(row).find(
        (item) => normalize(item) === normalize(name)
      );

      if (key && row[key] !== undefined && row[key] !== null) {
        return String(row[key]).trim();
      }
    }
    return "";
  };

  const formatDate = (value) => {
    if (!value) return "";

    if (value instanceof Date && !isNaN(value)) {
      return value.toLocaleDateString("en-GB");
    }

    return String(value).trim();
  };

  // Find and read Faculty sheet
  const parseFacultySheet = (workbook) => {
    const sheetName = workbook.SheetNames.find(
      (name) => normalize(name) === "faculty"
    );

    if (!sheetName) {
      throw new Error("Faculty sheet not found in Excel file.");
    }

    const worksheet = workbook.Sheets[sheetName];

    const rows = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: "",
      raw: false,
    });

    let headerIndex = -1;

    for (let i = 0; i < rows.length; i++) {
      const headers = rows[i].map(normalize);

      const hasName = headers.some(
        (h) => h.includes("full name") || h === "name"
      );

      const hasDesignation = headers.some(
        (h) => h.includes("designation")
      );

      if (hasName && hasDesignation) {
        headerIndex = i;
        break;
      }
    }

    if (headerIndex === -1) {
      throw new Error("Faculty column headings could not be found.");
    }

    const headers = rows[headerIndex].map((h) => String(h).trim());

    const records = rows.slice(headerIndex + 1).map((row) => {
      const item = {};

      headers.forEach((header, index) => {
        item[header] = row[index] ?? "";
      });

      return item;
    });

    const parsedStaff = records
      .map((row, index) => {
        const fullName = getCell(row, "Full Name", "Full Name *", "Name");

        if (!fullName) return null;

        return {
          id:
            getCell(row, "Employee ID", "Employee ID *") ||
            `STAFF-${Date.now()}-${index}`,

          fullName,

          designation: getCell(
            row,
            "Designation",
            "Designation *"
          ),

          mainSubject: getCell(row, "Main Subject"),

          otherSubjects: getCell(row, "Other Subjects"),

          highestQualification: getCell(
            row,
            "Highest Qualification"
          ),

          professionalQualification: getCell(
            row,
            "Professional Qualification"
          ),

          tetStatus: getCell(row, "TET Status"),

          appointmentType: getCell(row, "Appointment Type"),

          dateOfJoining: formatDate(
            getCell(row, "Date of Joining")
          ),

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

    if (parsedStaff.length === 0) {
      throw new Error("No faculty records found in the Faculty sheet.");
    }

    return parsedStaff;
  };

  // Import Excel
  const handleImport = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setMessage("");

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const workbook = XLSX.read(e.target.result, {
          type: "array",
          cellDates: true,
        });

        const importedStaff = parseFacultySheet(workbook);

        setStaff(importedStaff);
        setSearch("");
        setDesignationFilter("All");
        setAppointmentFilter("All");
            } catch (error) {
        setMessage(error.message || "Unable to import Excel file.");
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };

    reader.onerror = () => {
      setMessage("Unable to read the selected file.");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };

    reader.readAsArrayBuffer(file);
  };

  // Designation options
  const designations = useMemo(
    () => [
      ...new Set(
        staff.map((item) => item.designation).filter(Boolean)
      ),
    ],
    [staff]
  );

  const appointments = useMemo(
    () => [
      ...new Set(
        staff.map((item) => item.appointmentType).filter(Boolean)
      ),
    ],
    [staff]
  );

  // Search and filter
  const filteredStaff = useMemo(() => {
    return staff.filter((item) => {
      const searchText = normalize(search);

      const matchesSearch =
        normalize(item.fullName).includes(searchText) ||
        normalize(item.id).includes(searchText) ||
        normalize(item.designation).includes(searchText) ||
        normalize(item.mainSubject).includes(searchText);

      const matchesDesignation =
        designationFilter === "All" ||
        item.designation === designationFilter;

      const matchesAppointment =
        appointmentFilter === "All" ||
        item.appointmentType === appointmentFilter;

      return (
        matchesSearch &&
        matchesDesignation &&
        matchesAppointment
      );
    });
  }, [staff, search, designationFilter, appointmentFilter]);

  // Export Excel
  const handleExport = () => {
    if (!staff.length) {
      setMessage("No faculty data available to export.");
      return;
    }

    const exportData = staff.map((item) => ({
      "Employee ID": item.id,
      "Full Name": item.fullName,
      Designation: item.designation,
      "Main Subject": item.mainSubject,
      "Other Subjects": item.otherSubjects,
      "Highest Qualification": item.highestQualification,
      "Professional Qualification": item.professionalQualification,
      "TET Status": item.tetStatus,
      "Appointment Type": item.appointmentType,
      "Date of Joining": item.dateOfJoining,
      "Total Experience (years)": item.experience,
      "CPD Training Hours": item.trainingHours,
      "Max Periods per Week": item.maxPeriods,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Faculty");

    XLSX.writeFile(workbook, "Faculty_Staff_Details.xlsx");
  };

  // Delete imported data
  const handleDelete = () => {
    if (!staff.length) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete all faculty records?"
    );

    if (confirmed) {
      setStaff([]);
      setMessage("Faculty data cleared.");
    }
  };

  // Current workbook has no separate availability field.
  // Therefore all imported faculty records are counted as available.
  const totalStaff = staff.length;
  const availableStaff = staff.length;

  // Staff requirement will be connected to School Profile later.
  const totalStaffNeeded = 0;

  return (
    <div className="staff-page">

      {/* Page Header */}
      <header className="staff-page-header">
        <h1>Staff Management</h1>

        <div className="staff-header-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleImport}
            hidden
          />

          <button
            className="staff-import-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <span>↑</span> Import Excel
          </button>

          <button
            className="staff-export-btn"
            onClick={handleExport}
            disabled={!staff.length}
          >
            <span>↓</span> Export Excel
          </button>

          <button
            className="staff-delete-btn"
            onClick={handleDelete}
            disabled={!staff.length}
          >
            Delete Data
          </button>
        </div>
      </header>

      {/* Small notification */}
      {message && (
        <div className="staff-message">
          <span>✓</span>
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {/* Overview Cards */}
      <section className="staff-overview">

        <article className="staff-overview-card total">
          <div className="staff-card-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>

          <div>
            <p>Total Staff</p>
            <h3>{totalStaff}</h3>
            <span>Faculty strength</span>
          </div>
        </article>

        <article className="staff-overview-card available">
          <div className="staff-card-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" />
              <path d="m8 12 2.5 2.5L16 9" />
            </svg>
          </div>

          <div>
            <p>Staff Available</p>
            <h3>{availableStaff}</h3>
            <span>Recorded faculty members</span>
          </div>
        </article>

        <article className="staff-overview-card needed">
          <div className="staff-card-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="9" cy="8" r="4" />
              <path d="M3 21v-2a6 6 0 0 1 12 0v2M19 8v6M16 11h6" />
            </svg>
          </div>

          <div>
            <p>Staff Needed</p>
            <h3>{totalStaffNeeded}</h3>
            <span>Additional staff required</span>
          </div>
        </article>

      </section>

      {/* Faculty Directory */}
      <section className="staff-directory">

        <div className="staff-directory-header">
          <div>
            <h2>Faculty Directory</h2>
            <p>View and manage faculty information</p>
          </div>

          <span className="staff-count">
            {filteredStaff.length} Staff
          </span>
        </div>

        {/* Filters */}
        <div className="staff-filters">

          <div className="staff-search-box">
            <span>⌕</span>
            <input
              type="text"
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
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={appointmentFilter}
            onChange={(e) => setAppointmentFilter(e.target.value)}
          >
            <option value="All">All Appointments</option>
            {appointments.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

        </div>

        {/* Table */}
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
              {filteredStaff.length > 0 ? (
                filteredStaff.map((item, index) => (
                  <tr key={`${item.id}-${index}`}>
                    <td>
                      <span className="staff-id">{item.id}</span>
                    </td>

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

                    <td>
                      {item.experience
                        ? `${item.experience} years`
                        : "—"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="staff-empty">
                    {staff.length
                      ? "No matching faculty records found."
                      : "No faculty data available. Import your Faculty Excel sheet to get started."}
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
