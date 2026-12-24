
import { useState } from "react";
import * as XLSX from "xlsx";
import "./Students.css";

const normalize = (value) =>
  String(value ?? "").trim().toLowerCase();

const numberValue = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
};

const getSectionName = (index) => {
  let name = "";
  let number = index + 1;

  while (number > 0) {
    number--;
    name = String.fromCharCode(65 + (number % 26)) + name;
    number = Math.floor(number / 26);
  }

  return name;
};

const prepareSections = (item) => {
  const total = item.boys + item.girls;
  const requiredSections = Math.ceil(total / 36);
  const sections = [...new Set(item.sections || [])];

  while (sections.length < requiredSections) {
    sections.push(getSectionName(sections.length));
  }

  return {
    ...item,
    total,
    sections,
    sectionCount: sections.length,
  };
};

const createSummary = (classes, schoolName = "") => ({
  schoolName,
  classes,
  totalBoys: classes.reduce((sum, item) => sum + item.boys, 0),
  totalGirls: classes.reduce((sum, item) => sum + item.girls, 0),
  totalStudents: classes.reduce((sum, item) => sum + item.total, 0),
  totalSections: classes.reduce(
    (sum, item) => sum + item.sectionCount,
    0
  ),
});

const loadSavedData = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));

    if (!saved || !Array.isArray(saved.classes)) return null;

    const classes = saved.classes.map((item) =>
      prepareSections({
        ...item,
        boys: numberValue(item.boys),
        girls: numberValue(item.girls),
        sections: item.sections || [],
      })
    );

    return createSummary(classes, saved.schoolName || "");
  } catch {
    return null;
  }
};

export default function Students() {
  const params = new URLSearchParams(window.location.search);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const schoolId =
    params.get("school_id") ||
    localStorage.getItem("activeSchoolId") ||
    localStorage.getItem("selectedSchoolId") ||
    user.school_id ||
    user.schoolId;

  const storageKey = `school-${schoolId}-class-summary`;
  const timetableStorageKey = `school-${schoolId}-timetable-source`;

  const [data, setData] = useState(() => loadSavedData(storageKey));
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [selectedClass, setSelectedClass] = useState("");
  const [addBoys, setAddBoys] = useState("");
  const [addGirls, setAddGirls] = useState("");

  const saveData = (classes, schoolName) => {
    const summary = createSummary(classes, schoolName);
    localStorage.setItem(storageKey, JSON.stringify(summary));
    setData(summary);
  };

  // IMPORT COMPLETE EXCEL
  const handleExcelUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!schoolId) {
      setMessage("Please select a school first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const buffer = await file.arrayBuffer();

      const workbook = XLSX.read(buffer, {
        type: "array",
        cellDates: false,
      });

      const findSheet = (name) => {
        const actualName = workbook.SheetNames.find(
          (sheet) => normalize(sheet) === normalize(name)
        );

        return actualName ? workbook.Sheets[actualName] : null;
      };

      const studentsSheet = findSheet("Students");
      const periodsSheet = findSheet("Subject Periods");

      if (!studentsSheet) {
        throw new Error("Students sheet not found in Excel.");
      }

      // SAVE ALL EXCEL SHEETS FOR TIMETABLE
      const completeExcelData = {};

      workbook.SheetNames.forEach((sheetName) => {
        completeExcelData[sheetName] =
          XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
            defval: "",
            raw: false,
          });
      });

      localStorage.setItem(
        timetableStorageKey,
        JSON.stringify(completeExcelData)
      );

      const studentRows = XLSX.utils.sheet_to_json(studentsSheet, {
        defval: "",
        raw: false,
      });

      const periodRows = periodsSheet
        ? XLSX.utils.sheet_to_json(periodsSheet, {
            defval: "",
            raw: false,
          })
        : [];

      const sectionMap = new Map();

      periodRows.forEach((row) => {
        const className = String(row["Class"] ?? "").trim();
        const group = String(
          row["Group (Class 11–12 only)"] ?? ""
        ).trim();
        const section = String(row["Section"] ?? "").trim();

        if (!className || !section) return;

        const key = `${normalize(className)}|${normalize(group)}`;

        if (!sectionMap.has(key)) {
          sectionMap.set(key, new Set());
        }

        sectionMap.get(key).add(section);
      });

      const classes = studentRows
        .filter((row) => String(row["Class"] ?? "").trim())
        .map((row) => {
          const className = String(row["Class"]).trim();
          const group = String(
            row["Group (Class 11–12 only)"] ?? ""
          ).trim();

          const key = `${normalize(className)}|${normalize(group)}`;

          return prepareSections({
            className,
            group,
            boys: numberValue(row["Boys"]),
            girls: numberValue(row["Girls"]),
            sections: [...(sectionMap.get(key) || [])],
          });
        });

      if (!classes.length) {
        throw new Error("No class records found in Students sheet.");
      }

      saveData(classes, file.name);
      setSelectedClass(classes[0].className);

      setMessage(
        "Excel imported successfully! All sheets saved for Timetable Management."
      );
    } catch (error) {
      console.error("Excel Import Error:", error);
      setMessage(error.message || "Excel import failed.");
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  };

  // ADD STUDENTS
  const handleAddStudents = (event) => {
    event.preventDefault();

    if (!data || !selectedClass) {
      setMessage("Please select a class.");
      return;
    }

    const boys = numberValue(addBoys);
    const girls = numberValue(addGirls);

    if (boys === 0 && girls === 0) {
      setMessage("Enter at least one Boys or Girls count.");
      return;
    }

    const updatedClasses = data.classes.map((item) => {
      if (item.className !== selectedClass) return item;

      return prepareSections({
        ...item,
        boys: item.boys + boys,
        girls: item.girls + girls,
      });
    });

    saveData(updatedClasses, data.schoolName);

    setAddBoys("");
    setAddGirls("");
    setMessage("Student counts added successfully!");
  };

  // EXPORT EXCEL
  const handleExport = () => {
    if (!data || !data.classes.length) {
      setMessage("No student data available to export.");
      return;
    }

    const exportRows = data.classes.map((item, index) => ({
      "S.No": index + 1,
      "Class": item.className,
      "Group": item.group || "",
      "Boys": item.boys,
      "Girls": item.girls,
      "Total Students": item.total,
      "Sections": item.sections.join(", "),
      "Section Count": item.sectionCount,
    }));

    exportRows.push({
      "S.No": "",
      "Class": "TOTAL",
      "Group": "",
      "Boys": data.totalBoys,
      "Girls": data.totalGirls,
      "Total Students": data.totalStudents,
      "Sections": "",
      "Section Count": data.totalSections,
    });

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

    XLSX.writeFile(
      workbook,
      `School_${schoolId}_Students.xlsx`
    );

    setMessage("Excel exported successfully!");
  };

  // DELETE DATA
  const handleDelete = () => {
    if (!data) {
      setMessage("No imported data available to delete.");
      return;
    }

    const confirmed = window.confirm(
      "Delete all imported student and timetable source data for this school?"
    );

    if (!confirmed) return;

    localStorage.removeItem(storageKey);
    localStorage.removeItem(timetableStorageKey);

    setData(null);
    setSelectedClass("");
    setAddBoys("");
    setAddGirls("");

    setMessage("Imported data deleted successfully.");
  };

  if (!schoolId) {
    return (
      <div className="students-page">
        <h2>Please select a school first.</h2>
      </div>
    );
  }

  const classes = data?.classes || [];

  return (
    <div className="students-page">
      <header className="students-header">
        <div>
          <h1>Students Overview</h1>
          <p>Home / Students / School ID: {schoolId}</p>
        </div>

        <div className="student-header-actions">
          <label className="excel-upload-btn">
            📊 {loading ? "Importing..." : "Import Excel"}
            <input
              type="file"
              accept=".xlsx,.xls"
              hidden
              disabled={loading}
              onChange={handleExcelUpload}
            />
          </label>

          <button
            type="button"
            className="export-excel-btn"
            onClick={handleExport}
            disabled={!data}
          >
            📥 Export Excel
          </button>

          <button
            type="button"
            className="delete-data-btn"
            onClick={handleDelete}
            disabled={!data}
          >
            🗑 Delete Data
          </button>
        </div>
      </header>

      {message && (
        <div className="import-message">{message}</div>
      )}

      <h2 className="students-section-title">
        Students Summary
      </h2>

      <div className="student-stats">
        <Stat title="Total Students" value={data?.totalStudents ?? 0} />
        <Stat title="Total Classes" value={classes.length} />
        <Stat title="Total Sections" value={data?.totalSections ?? 0} />
        <Stat title="Total Boys" value={data?.totalBoys ?? 0} />
        <Stat title="Total Girls" value={data?.totalGirls ?? 0} />
      </div>

      <div className="student-directory">
        <div className="directory-header">
          <div>
            <h3>➕ Add Students</h3>
            <p>Add additional Boys and Girls counts to a class.</p>
          </div>
        </div>

        <form
          onSubmit={handleAddStudents}
          className="student-filters"
        >
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            disabled={!classes.length}
            required
          >
            <option value="">Select Class</option>

            {classes.map((item, index) => (
              <option
                key={`${item.className}-${item.group}-${index}`}
                value={`${item.className}|${item.group || ""}`}
              >
                {item.className} {item.group ? `- ${item.group}` : ""}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            placeholder="Add Boys"
            value={addBoys}
            onChange={(e) => setAddBoys(e.target.value)}
          />

          <input
            type="number"
            min="0"
            placeholder="Add Girls"
            value={addGirls}
            onChange={(e) => setAddGirls(e.target.value)}
          />

          <button type="submit" disabled={!classes.length}>
            Add Students
          </button>
        </form>
      </div>

      <div className="student-directory">
        <div className="directory-header">
          <div>
            <h3>Class-wise Students</h3>
            <p>
              {data
                ? `Imported from ${data.schoolName}`
                : "Import your school's Excel file to view class details."}
            </p>
          </div>
        </div>

        <div className="students-table-wrapper">
          <table className="students-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Class</th>
                <th>Group</th>
                <th>Boys</th>
                <th>Girls</th>
                <th>Total</th>
                <th>Sections</th>
                <th>Section Count</th>
              </tr>
            </thead>

            <tbody>
              {classes.length ? (
                classes.map((item, index) => (
                  <tr key={`${item.className}-${item.group}-${index}`}>
                    <td>{index + 1}</td>
                    <td>{item.className}</td>
                    <td>{item.group || "—"}</td>
                    <td>{item.boys}</td>
                    <td>{item.girls}</td>
                    <td><strong>{item.total}</strong></td>
                    <td>{item.sections.join(", ") || "—"}</td>
                    <td>{item.sectionCount}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="empty-students">
                    No Excel data yet. Import an Excel file to display
                    class-wise student details.
                  </td>
                </tr>
              )}
            </tbody>

            {classes.length > 0 && (
              <tfoot>
                <tr>
                  <th colSpan="3">Total</th>
                  <th>{data.totalBoys}</th>
                  <th>{data.totalGirls}</th>
                  <th>{data.totalStudents}</th>
                  <th>—</th>
                  <th>{data.totalSections}</th>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {!data && (
        <div className="student-directory">
          <h3>Welcome to Student Management</h3>
          <p>
            Upload the school Excel workbook to automatically calculate
            student counts, classes and sections.
          </p>
          <p>Each section is planned for a maximum of 36 students.</p>
        </div>
      )}
    </div>
  );
}

function Stat({ title, value }) {
  return (
    <div className="student-stat-card">
      <div>
        <h3>{value}</h3>
        <p>{title}</p>
      </div>
    </div>
  );
}
