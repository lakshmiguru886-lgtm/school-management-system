
import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { generateTimetables } from "../utils/timetablegenerator";
import "./Timetable.css";

const getSchoolId = () => {
  const params = new URLSearchParams(window.location.search);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    params.get("school_id") ||
    localStorage.getItem("activeSchoolId") ||
    localStorage.getItem("selectedSchoolId") ||
    user.school_id ||
    user.schoolId ||
    ""
  );
};

const clean = (value) => String(value ?? "").trim();

const norm = (value) =>
  clean(value).toLowerCase().replace(/[^a-z0-9]/g, "");

const getLatestSource = (schoolId) => {
  const saved = JSON.parse(
    localStorage.getItem(`school-${schoolId}-timetable-source`) || "null"
  );

  if (!saved) return null;

  const facultyData = JSON.parse(
    localStorage.getItem(`school-${schoolId}-faculty-data`) || "[]"
  );

  const originalFaculty = saved.Faculty || [];

  const updatedFaculty = [...originalFaculty];

  facultyData.forEach((staff) => {
    const name = clean(staff.fullName || staff.name);

    if (!name) return;

    const exists = updatedFaculty.some(
      (row) =>
        norm(row["Full Name *"] || row["Full Name"]) === norm(name)
    );

    if (!exists) {
      updatedFaculty.push({
        "Employee ID": staff.id || "",
        "Full Name *": name,
        "Main Subject": staff.mainSubject || "",
        "Other Subjects (separate with ;)": Array.isArray(staff.otherSubjects)
          ? staff.otherSubjects.join("; ")
          : staff.otherSubjects || "",
        "Max Periods per Week (optional)": staff.maxPeriods || "",
      });
    }
  });

  return {
    ...saved,
    Faculty: updatedFaculty,
  };
};

function Timetable() {
  const schoolId = getSchoolId();

  const [generated, setGenerated] = useState(null);
  const [selectedKey, setSelectedKey] = useState("");
  const [message, setMessage] = useState("");
  const [printAll, setPrintAll] = useState(false);

  useEffect(() => {
    const resetPrint = () => setPrintAll(false);
    window.addEventListener("afterprint", resetPrint);

    return () => window.removeEventListener("afterprint", resetPrint);
  }, []);

  const selectedTimetable = useMemo(() => {
    if (!generated?.timetables?.length) return null;

    return (
      generated.timetables.find((item) => item.key === selectedKey) ||
      generated.timetables[0]
    );
  }, [generated, selectedKey]);

  const handleGenerate = () => {
    try {
      const latestSource = getLatestSource(schoolId);

      if (!latestSource) {
        setMessage("Please import the school Excel file in Students first.");
        return;
      }

      const output = generateTimetables(latestSource);

      if (!output?.timetables?.length) {
        setMessage("No timetable data found. Please check Subject Periods sheet.");
        return;
      }

      const prepared = {
        ...output,
        timetables: output.timetables.map((item, index) => ({
          ...item,
          key: `${item.className}|${item.group || ""}|${item.section}|${index}`,
        })),
      };

      setGenerated(prepared);
      setSelectedKey(prepared.timetables[0].key);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage(error.message || "Unable to generate timetable.");
    }
  };

  const handleExcelDownload = () => {
    if (!generated) return;

    const workbook = XLSX.utils.book_new();

    generated.timetables.forEach((item, index) => {
      const rows = [
        [`${item.className} ${item.group || ""} Section ${item.section}`],
        [
          "Day",
          ...Array.from(
            { length: generated.periodsPerDay },
            (_, i) => `Period ${i + 1}`
          ),
        ],
      ];

      generated.days.forEach((day, dayIndex) => {
        rows.push([
          day,
          ...item.grid[dayIndex].map((cell) =>
            cell ? `${cell.subject}\n${cell.teacher}` : "Free"
          ),
        ]);
      });

      const sheet = XLSX.utils.aoa_to_sheet(rows);

      const sheetName = `${item.className}_${item.section}_${index}`
        .replace(/[^a-z0-9_]/gi, "_")
        .slice(0, 31);

      XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
    });

    XLSX.writeFile(workbook, `School_${schoolId}_Timetable.xlsx`);
  };

  const handlePDFDownload = (all = false) => {
    if (!generated) return;

    setPrintAll(all);
    setTimeout(() => window.print(), 300);
  };

  if (!schoolId) {
    return (
      <div className="timetable-page">
        <h2>Please select a school first.</h2>
      </div>
    );
  }

  return (
    <div className="timetable-page">
      <header className="timetable-header no-print">
        <div>
          <h1>Timetable Management</h1>
          <p>Manage class and section timetables</p>
        </div>

        <button
          type="button"
          className="tt-generate-btn"
          onClick={handleGenerate}
        >
          ✨ Generate Timetable
        </button>
      </header>

      {message && <div className="tt-message no-print">{message}</div>}

      {!generated && (
        <div className="tt-empty no-print">
          <div className="tt-empty-icon">📅</div>
          <h2>Generate School Timetable</h2>
          <p>
            Click Generate Timetable to create class-wise and
            section-wise timetables using your imported Excel data.
          </p>
        </div>
      )}

      {generated && (
        <>
          <section className="tt-controls no-print">
            <div>
              <label htmlFor="tt-class-select">Select Class / Section</label>
              <select
                id="tt-class-select"
                value={selectedKey}
                onChange={(e) => setSelectedKey(e.target.value)}
              >
                {generated.timetables.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.className}
                    {item.group ? ` - ${item.group}` : ""}
                    {" - Section "}
                    {item.section}
                  </option>
                ))}
              </select>
            </div>

            <div className="tt-download-actions">
              <button
                type="button"
                className="tt-excel-btn"
                onClick={handleExcelDownload}
              >
                📥 Download Excel
              </button>

              <button
                type="button"
                className="tt-pdf-btn"
                onClick={() => handlePDFDownload(false)}
              >
                🖨 Download PDF
              </button>

              <button
                type="button"
                className="tt-pdf-btn"
                onClick={() => handlePDFDownload(true)}
              >
                📄 All Classes PDF
              </button>
            </div>
          </section>

          <div className="tt-print-area">
            <section className={`tt-preview ${printAll ? "print-hidden-screen" : ""}`}>
              {selectedTimetable && (
                <>
                  <TimetableTable item={selectedTimetable} result={generated} />

                  <SubjectOverview item={selectedTimetable} />
                </>
              )}
            </section>

            {printAll && (
              <div className="tt-all-print">
                {generated.timetables.map((item) => (
                  <div key={item.key}>
                    <TimetableTable item={item} result={generated} />
                    <SubjectOverview item={item} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function SubjectOverview({ item }) {
  const subjects = item.subjects || [];

  return (
    <section className="tt-subject-section">
      <div className="tt-subject-heading">
        <div>
          <h2>Subjects</h2>
          <p>
            {item.className}
            {item.group ? ` - ${item.group}` : ""}
            {" | Section "}
            {item.section}
          </p>
        </div>

        <span>{subjects.length} Subjects</span>
      </div>

      {subjects.length > 0 ? (
        <div className="tt-table-wrap">
          <table className="tt-grid-table tt-subject-table">
            <thead>
              <tr>
                <th>Subject Name</th>
                <th>Periods / Week</th>
                <th>Preferred Time</th>
              </tr>
            </thead>

            <tbody>
              {subjects.map((subject, index) => (
                <tr key={`${subject.subject}-${index}`}>
                  <td>
                    <strong>{subject.subject}</strong>
                  </td>
                  <td>{subject.periods}</td>
                  <td>{subject.preferredTime || "Any"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No subjects found for this class and section.</p>
      )}
    </section>
  );
}

function TimetableTable({ item, result }) {
  return (
    <section className="tt-timetable-card">
      <div className="tt-school-heading">
        <h2>{result.schoolName || "School Timetable"}</h2>
        <p>{result.academicYear}</p>

        <h3>
          {item.className}
          {item.group ? ` - ${item.group}` : ""}
          {" | Section "}
          {item.section}
        </h3>
      </div>

      <div className="tt-table-wrap">
        <table className="tt-grid-table">
          <thead>
            <tr>
              <th>Day</th>
              {Array.from({ length: result.periodsPerDay }, (_, i) => (
                <th key={i}>
                  Period {i + 1}
                  <small>{result.duration} min</small>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {result.days.map((day, dayIndex) => (
              <tr key={day}>
                <th>{day}</th>
                {item.grid[dayIndex].map((cell, periodIndex) => (
                  <td
                    key={periodIndex}
                    className={cell ? "tt-filled-cell" : "tt-free-cell"}
                  >
                    {cell ? (
                      <>
                        <strong>{cell.subject}</strong>
                        <span>{cell.teacher}</span>
                      </>
                    ) : (
                      <span>Free</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="tt-lunch-note">
        Lunch break after Period {result.lunchAfter}
      </p>
    </section>
  );
}

export default Timetable;
