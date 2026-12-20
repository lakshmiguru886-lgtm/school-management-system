
import { useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import "./Students.css";

const STUDENTS_STORAGE_KEY = "tmhnu-student-records";

// Normalize values
const normalize = (value) =>
  String(value ?? "").trim().toLowerCase();

// Safely convert Excel values into strings
const getValue = (row, column) =>
  String(row[column] ?? "").trim();

// Generate unique student key
const getStudentKey = (s) => {
  if (s.studentId) return `ID:${normalize(s.studentId)}`;

  if (s.emisNo && s.emisNo !== "***") {
    return `EMIS:${normalize(s.emisNo)}`;
  }

  return `FALLBACK:${normalize(s.studentName)}|${normalize(
    s.className
  )}|${normalize(s.fatherMobile)}`;
};

// Convert Excel row into student object
const mapStudent = (row, index) => ({
  studentId: getValue(row, "Student ID"),
  emisNo: getValue(row, "EMIS No"),
  studentName: getValue(row, "Name of the Student"),
  className: getValue(row, "STD"),
  sectionName: getValue(row, "Section"),
  aadhaar: getValue(row, "Aadhar No"),
  dob: getValue(row, "DOB"),
  fatherName: getValue(row, "Father's Name"),
  fatherMobile: getValue(row, "Mobile1"),
  motherName: getValue(row, "Mother's Name"),
  motherMobile: getValue(row, "Mobile 2"),
  community: getValue(row, "Community"),
  address: getValue(row, "Address"),
  residence: getValue(row, "Dayscholar/Hostel"),
  bloodGroup: getValue(row, "Blood Group"),
  busStop: getValue(row, "Bus Stop"),
  sibling: getValue(row, "Sibling Details"),
  institution: getValue(row, "Institution Name"),
  serialNo: index + 1,
});

const loadSavedStudents = () => {
  try {
    const savedStudents = window.localStorage.getItem(STUDENTS_STORAGE_KEY);

    if (!savedStudents) {
      return { students: [], error: "" };
    }

    const parsedStudents = JSON.parse(savedStudents);

    if (!Array.isArray(parsedStudents)) {
      throw new Error("Saved student data has an invalid format.");
    }

    return { students: parsedStudents, error: "" };
  } catch (error) {
    console.error("Could not load saved student records:", error);
    return {
      students: [],
      error: "Could not load saved student records. Import the file again to restore them.",
    };
  }
};

export default function Students() {
  const [initialStorage] = useState(loadSavedStudents);
  const [students, setStudents] = useState(initialStorage.students);
  const studentsRef = useRef(initialStorage.students);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formValues, setFormValues] = useState(null);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [message, setMessage] = useState(initialStorage.error);
  const [loading, setLoading] = useState(false);

  const persistStudents = (updatedStudents) => {
    studentsRef.current = updatedStudents;
    setStudents(updatedStudents);
    try {
      window.localStorage.setItem(
        STUDENTS_STORAGE_KEY,
        JSON.stringify(updatedStudents)
      );
      return true;
    } catch (error) {
      console.error("Could not save student records:", error);
      return false;
    }
  };

  // Get unique classes
  const classes = useMemo(
    () =>
      [...new Set(students.map((s) => s.className).filter(Boolean))].sort(),
    [students]
  );

  const sectionCount = useMemo(
    () =>
      new Set(
        students
          .map((student) => {
            const className = normalize(student.className);
            const sectionName = normalize(student.sectionName);

            return sectionName
              ? `${className}|${sectionName}`
              : className;
          })
          .filter(Boolean)
      ).size,
    [students]
  );

  // Search and filter students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const q = search.trim().toLowerCase();

      const matchesSearch =
        s.studentName.toLowerCase().includes(q) ||
        s.emisNo.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q);

      const matchesClass =
        classFilter === "All" || s.className === classFilter;

      return matchesSearch && matchesClass;
    });
  }, [students, search, classFilter]);

  // Excel import
  const handleExcelUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setLoading(true);
    setMessage("");

    try {
      const buffer = await file.arrayBuffer();

      const workbook = XLSX.read(buffer, {
        type: "array",
        cellDates: false,
      });

      // Find the correct sheet
      const sheetName = workbook.SheetNames.find(
        (name) => normalize(name) === "students details"
      );

      if (!sheetName) {
        throw new Error(
          `Students Details sheet not found. Available sheets: ${workbook.SheetNames.join(", ")}`
        );
      }

      const sheet = workbook.Sheets[sheetName];

      // First row contains column headings.
      // Do not skip the first row.
      const rows = XLSX.utils.sheet_to_json(sheet, {
        defval: "",
        raw: false,
      });

      if (!rows.length) {
        throw new Error("No student records found in Excel.");
      }

      // Convert Excel rows
      const imported = rows
        .map((row, index) => mapStudent(row, index))
        .filter((s) => s.studentName);

      if (!imported.length) {
        throw new Error(
          "Student names not found. Please check your Excel column headings."
        );
      }

      // Remove duplicate students in uploaded file
      const unique = new Map();

      imported.forEach((student) => {
        unique.set(getStudentKey(student), student);
      });

      const cleanStudents = [...unique.values()];

      // Merge with previously imported students
      const merged = new Map();

      studentsRef.current.forEach((student) => {
        merged.set(getStudentKey(student), student);
      });

      cleanStudents.forEach((student) => {
        merged.set(getStudentKey(student), student);
      });

      const saved = persistStudents([...merged.values()]);
      setMessage(saved
        ? `Successfully imported ${cleanStudents.length} student records!`
        : "Records were imported, but could not be saved in this browser.");
    } catch (error) {
      console.error("Excel Import Error:", error);
      setMessage(error.message || "Excel import failed.");
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  };

  const openStudentProfile = (student) => {
    setSelectedStudent(student);
    setEditMode(false);
    setFormValues(null);
  };

  const closeStudentProfile = () => {
    setSelectedStudent(null);
    setEditMode(false);
    setFormValues(null);
  };

  const startEditingStudent = () => {
    setFormValues({ ...selectedStudent });
    setEditMode(true);
  };

  const handleStudentFieldChange = (event) => {
    const { name, value } = event.target;
    setFormValues((previous) => ({ ...previous, [name]: value }));
  };

  const handleSaveStudent = (event) => {
    event.preventDefault();

    const studentName = formValues.studentName.trim();
    if (!studentName) {
      setMessage("Student name is required.");
      return;
    }

    const originalKey = getStudentKey(selectedStudent);
    const updatedStudent = { ...formValues, studentName };
    const updatedStudents = studentsRef.current.map((student) =>
      getStudentKey(student) === originalKey ? updatedStudent : student
    );

    const saved = persistStudents(updatedStudents);
    setSelectedStudent(updatedStudent);
    setEditMode(false);
    setMessage(saved
      ? "Student details updated and saved."
      : "Student details updated, but could not be saved in this browser.");
  };

  return (
    <div className="students-page">
      {/* Header */}
      <header className="students-header">
        <div>
          <h1>Students</h1>
          <p>Home / Students</p>
        </div>

        <label className="excel-upload-btn">
          <span aria-hidden="true">📊</span>
          {loading ? "Importing..." : "Import Excel"}

          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleExcelUpload}
            disabled={loading}
            hidden
          />
        </label>
      </header>

      {/* Import message */}
      {message && (
        <div className="import-message">
          {message}
        </div>
      )}

      {/* Statistics */}
      <h2 className="students-section-title">Students Overview</h2>
      <div className="student-stats">
        <div className="student-stat-card">
          <span className="student-stat-icon" aria-hidden="true">👨‍🎓</span>
          <div>
            <h3>{students.length}</h3>
            <p>Total Students</p>
          </div>
        </div>

        <div className="student-stat-card">
          <span className="student-stat-icon" aria-hidden="true">🏫</span>
          <div>
            <h3>{classes.length}</h3>
            <p>Total Classes</p>
          </div>
        </div>

        <div className="student-stat-card">
          <span className="student-stat-icon" aria-hidden="true">🏢</span>
          <div>
            <h3>{sectionCount}</h3>
            <p>Total Sections</p>
          </div>
        </div>
      </div>

      {/* Student directory */}
      <div className="student-directory">
        <div className="directory-header">
          <div>
            <h3>Student Directory</h3>
            <p>Click any student to view full information</p>
          </div>
        </div>

        {/* Search and class filter */}
        <div className="student-filters">
          <input
            type="text"
            placeholder="Search name, EMIS or Student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
          >
            <option value="All">All Classes</option>

            {classes.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        </div>

        {/* Student table */}
        <div className="students-table-wrapper">
          <table className="students-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Student Name</th>
                <th>Student ID</th>
                <th>EMIS Number</th>
                <th>Class</th>
                <th>Father Name</th>
                <th>Mobile</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student, index) => (
                <tr
                  key={getStudentKey(student)}
                  onClick={() => openStudentProfile(student)}
                  className="student-row"
                >
                  <td>{index + 1}</td>

                  <td className="student-name">
                    {student.studentName}
                  </td>

                  <td>{student.studentId || "—"}</td>
                  <td>{student.emisNo || "—"}</td>

                  <td>
                    <span className="class-badge">
                      {student.className || "—"}
                    </span>
                  </td>

                  <td>{student.fatherName || "—"}</td>
                  <td>{student.fatherMobile || "—"}</td>
                </tr>
              ))}

              {!filteredStudents.length && (
                <tr>
                  <td colSpan="7" className="empty-students">
                    No students found. Please import Excel.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="student-count">
          Showing {filteredStudents.length} of {students.length} students
        </p>
      </div>

      {/* Student profile modal */}
      {selectedStudent && (
        <div
          className="student-modal-overlay"
          onClick={closeStudentProfile}
        >
          <div
            className="student-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>{editMode ? "Edit Student Details" : "Student Profile"}</h2>
                <p>{editMode ? "Update the student information below" : "Complete student information"}</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeStudentProfile}
                aria-label="Close student profile"
              >
                ×
              </button>
            </div>

            {editMode ? (
              <form className="student-edit-form" onSubmit={handleSaveStudent}>
                <div className="profile-section">
                  <h3>Student Information</h3>
                  <div className="profile-grid">
                    <StudentEditField label="Student Name" name="studentName" value={formValues.studentName} onChange={handleStudentFieldChange} required />
                    <StudentEditField label="Student ID" name="studentId" value={formValues.studentId} onChange={handleStudentFieldChange} />
                    <StudentEditField label="EMIS Number" name="emisNo" value={formValues.emisNo} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Class" name="className" value={formValues.className} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Section" name="sectionName" value={formValues.sectionName} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Date of Birth" name="dob" value={formValues.dob} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Aadhaar Number" name="aadhaar" value={formValues.aadhaar} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Community" name="community" value={formValues.community} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Blood Group" name="bloodGroup" value={formValues.bloodGroup} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Residence" name="residence" value={formValues.residence} onChange={handleStudentFieldChange} />
                  </div>
                </div>

                <div className="profile-section">
                  <h3>Parent Information</h3>
                  <div className="profile-grid">
                    <StudentEditField label="Father Name" name="fatherName" value={formValues.fatherName} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Father Mobile" name="fatherMobile" value={formValues.fatherMobile} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Mother Name" name="motherName" value={formValues.motherName} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Mother Mobile" name="motherMobile" value={formValues.motherMobile} onChange={handleStudentFieldChange} />
                  </div>
                </div>

                <div className="profile-section">
                  <h3>Other Information</h3>
                  <div className="profile-grid">
                    <StudentEditField label="Bus Stop" name="busStop" value={formValues.busStop} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Sibling Details" name="sibling" value={formValues.sibling} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Previous Institution" name="institution" value={formValues.institution} onChange={handleStudentFieldChange} />
                    <StudentEditField label="Address" name="address" value={formValues.address} onChange={handleStudentFieldChange} multiline />
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="modal-cancel" onClick={() => setEditMode(false)}>
                    Cancel
                  </button>
                  <button type="submit">Save Changes</button>
                </div>
              </form>
            ) : (
              <>
                <div className="profile-heading">
                  <div className="profile-avatar">👨‍🎓</div>

                  <div>
                    <h2>{selectedStudent.studentName}</h2>
                    <p>
                      {selectedStudent.studentId || "No Student ID"}
                      {" · "}
                      {selectedStudent.emisNo || "No EMIS"}
                    </p>
                    <span className="class-badge">
                      {selectedStudent.className}
                    </span>
                  </div>
                </div>

                <div className="profile-section">
                  <h3>Personal Information</h3>
                  <div className="profile-grid">
                    <ProfileField label="Date of Birth" value={selectedStudent.dob} />
                    <ProfileField label="Aadhaar Number" value={selectedStudent.aadhaar} />
                    <ProfileField label="Community" value={selectedStudent.community} />
                    <ProfileField label="Blood Group" value={selectedStudent.bloodGroup} />
                    <ProfileField label="Residence" value={selectedStudent.residence} />
                    <ProfileField label="Class" value={selectedStudent.className} />
                    <ProfileField label="Section" value={selectedStudent.sectionName} />
                  </div>
                </div>

                <div className="profile-section">
                  <h3>Parent Information</h3>
                  <div className="profile-grid">
                    <ProfileField label="Father Name" value={selectedStudent.fatherName} />
                    <ProfileField label="Father Mobile" value={selectedStudent.fatherMobile} />
                    <ProfileField label="Mother Name" value={selectedStudent.motherName} />
                    <ProfileField label="Mother Mobile" value={selectedStudent.motherMobile} />
                  </div>
                </div>

                <div className="profile-section">
                  <h3>Other Information</h3>
                  <div className="profile-grid">
                    <ProfileField label="Bus Stop" value={selectedStudent.busStop} />
                    <ProfileField label="Sibling Details" value={selectedStudent.sibling} />
                    <ProfileField label="Previous Institution" value={selectedStudent.institution} />
                    <ProfileField label="EMIS Number" value={selectedStudent.emisNo} />
                  </div>
                  <ProfileField label="Address" value={selectedStudent.address} />
                </div>

                <div className="modal-footer">
                  <button type="button" className="modal-edit" onClick={startEditingStudent}>
                    Edit Details
                  </button>
                  <button type="button" onClick={closeStudentProfile}>
                    Close Profile
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable profile field
function ProfileField({ label, value }) {
  return (
    <div className="profile-field">
      <span>{label}</span>
      <strong>{value || "Not Available"}</strong>
    </div>
  );
}

function StudentEditField({ label, name, value, onChange, required, multiline }) {
  const inputProps = {
    id: `student-${name}`,
    name,
    value: value ?? "",
    onChange,
    required,
  };

  return (
    <label className={`student-edit-field${multiline ? " wide" : ""}`} htmlFor={inputProps.id}>
      <span>{label}</span>
      {multiline ? <textarea {...inputProps} rows="3" /> : <input {...inputProps} />}
    </label>
  );
}
