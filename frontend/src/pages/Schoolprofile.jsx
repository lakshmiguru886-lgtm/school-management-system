
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./Schoolprofile.css";

const RATIO = 36;

const normalizeHeader = (value) =>
  String(value ?? "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");

const getSchoolId = (search) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const params = new URLSearchParams(search);

  return (
    params.get("school_id") ||
    localStorage.getItem("activeSchoolId") ||
    localStorage.getItem("selectedSchoolId") ||
    user.school_id ||
    user.schoolId ||
    null
  );
};

const getStorageKeys = (schoolId) => {
  const schoolKey = schoolId || "default";

  return {
    studentSummary: `school-${schoolId}-class-summary`,
    staff: `school-${schoolKey}-faculty-data`,
    workbook: `school-${schoolKey}-timetable-source`,
  };
};

const readStoredValue = (key, label, errors) => {
  const storedValue = localStorage.getItem(key);
  if (storedValue === null) return null;

  try {
    return JSON.parse(storedValue);
  } catch (error) {
    console.error(`Could not load ${label}:`, error);
    errors.push(`${label} data could not be loaded.`);
    return null;
  }
};

const getRowValue = (row, ...aliases) => {
  if (!row || typeof row !== "object") return "";

  const normalizedAliases = aliases.map(normalizeHeader);
  const key = Object.keys(row).find((header) =>
    normalizedAliases.includes(normalizeHeader(header))
  );

  return key ? String(row[key] ?? "").trim() : "";
};

const getCount = (value) => {
  const count = Number(value);
  return Number.isFinite(count) ? Math.max(0, count) : 0;
};

const isTeachingDesignation = (designation) => {
  const normalized = normalizeHeader(designation);

  if (normalized.includes("nonteaching") || normalized.includes("nonteacher")) {
    return false;
  }

  return [
    "teacher",
    "teaching",
    "professor",
    "lecturer",
    "principal",
    "headmaster",
    "headmistress",
    "instructor",
    "tutor",
    "educator",
    "faculty",
    "coach",
    "master",
  ].some((title) => normalized.includes(title));
};

const loadSchoolData = (schoolId) => {
  const errors = [];
  const keys = getStorageKeys(schoolId);
  const summary = readStoredValue(
    keys.studentSummary,
    "Student summary",
    errors
  );
  const workbook = readStoredValue(
    keys.workbook,
    "Faculty workbook",
    errors
  );
  const savedStaff = readStoredValue(keys.staff, "Staff records", errors);

  const classes = Array.isArray(summary?.classes) ? summary.classes : [];
  if (summary && !Array.isArray(summary.classes)) {
    errors.push("Student summary has an invalid format.");
  }

  const validClasses = classes.filter(
    (item) => item && typeof item === "object"
  );
  if (validClasses.length !== classes.length) {
    errors.push("Some class records could not be read.");
  }

  let staffRows = [];
  if (workbook?.Faculty !== undefined) {
    if (Array.isArray(workbook.Faculty)) {
      staffRows = workbook.Faculty;
    } else {
      errors.push("Faculty workbook data has an invalid format.");
    }
  } else if (Array.isArray(savedStaff)) {
    staffRows = savedStaff;
  } else if (savedStaff !== null) {
    errors.push("Staff records have an invalid format.");
  }

  const staff = staffRows
    .map((row) => ({
      fullName: getRowValue(
        row,
        "Full Name",
        "Full Name *",
        "Faculty Name",
        "Name"
      ),
      designation: getRowValue(row, "Designation", "Designation *", "Role"),
    }))
    .filter((person) => person.fullName);

  const boys = validClasses.reduce(
    (total, item) => total + getCount(item.boys),
    0
  );
  const girls = validClasses.reduce(
    (total, item) => total + getCount(item.girls),
    0
  );
  const teachingFaculty = staff.filter((person) =>
    isTeachingDesignation(person.designation)
  ).length;

  return {
    teachingFaculty,
    nonTeachingFaculty: staff.length - teachingFaculty,
    availableTeachers: teachingFaculty,
    totalStudents: boys + girls,
    classes: validClasses.length,
    sections: validClasses.reduce(
      (total, item) =>
        total +
        getCount(
          item.sectionCount ??
            (Array.isArray(item.sections) ? item.sections.length : 0)
        ),
      0
    ),
    boys,
    girls,
    hasStudentData: validClasses.length > 0,
    hasStaffData: staff.length > 0,
    errorMessage: errors.join(" "),
  };
};

const certificates = [
  {
    name: "School License",
    period: "Renewal tracking",
    icon: "certificate",
  },
  {
    name: "Sanitary Certificate",
    period: "Renewal every year",
    icon: "droplet",
  },
  {
    name: "Fire & Safety Certificate",
    period: "Validity tracking",
    icon: "flame",
  },
  {
    name: "Building Stability Certificate",
    period: "Every 3 years",
    icon: "building",
  },
  {
    name: "Form D",
    period: "Every 3 years",
    icon: "file",
  },
];

function DashboardIcon({ name, size = 22 }) {
  const icons = {
    users: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 20v-1.2a5.5 5.5 0 0 1 11 0V20" />
        <path d="M16 5.5a3 3 0 0 1 0 5.8M17 14a5 5 0 0 1 3.5 4.8V20" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
      </>
    ),
    graduationCap: (
      <>
        <path d="m2 9 10-5 10 5-10 5L2 9Z" />
        <path d="M6 11v5c3.5 2.5 8.5 2.5 12 0v-5M22 9v6" />
      </>
    ),
    school: (
      <>
        <path d="M3 21V9l9-6 9 6v12H3Z" />
        <path d="M9 21v-7h6v7M7 10h.01M12 10h.01M17 10h.01" />
      </>
    ),
    layers: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-1a8 8 0 0 1 16 0v1" />
      </>
    ),
    book: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12Z" />
        <path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h7M8 10h7" />
      </>
    ),
    userCheck: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20v-1a6.5 6.5 0 0 1 10-5.5M15 18l2 2 4-4" />
      </>
    ),
    alert: (
      <>
        <path d="M10.3 4.3 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4M12 17h.01" />
      </>
    ),
    chart: (
      <>
        <path d="M4 20V10h4v10M10 20V4h4v16M16 20v-7h4v7M2 20h20" />
      </>
    ),
    certificate: (
      <>
        <path d="M6 3h12v13H6zM9 7h6M9 10h6" />
        <path d="m9 16-1 5 4-2 4 2-1-5" />
      </>
    ),
    droplet: (
      <path d="M12 3C9.5 7 6 10.4 6 14a6 6 0 0 0 12 0c0-3.6-3.5-7-6-11Z" />
    ),
    flame: (
      <path d="M13 3c1 4-2 5-1 8 1-1 2-2 2-4 3 2 5 5 5 8a7 7 0 0 1-14 0c0-3 2-6 5-8 0 3 1 4 2 5 0-3 2-5 1-9Z" />
    ),
    building: (
      <>
        <path d="M4 21V4h11v17M15 10h5v11M2 21h20" />
        <path d="M7 8h2M11 8h1M7 12h2M11 12h1M7 16h2M11 16h1M17 14h1M17 17h1" />
      </>
    ),
    file: (
      <>
        <path d="M6 3h8l5 5v13H6zM14 3v5h5" />
        <path d="M9 13h7M9 17h7" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
}

function SchoolDashboard() {
  const location = useLocation();
  const schoolId = getSchoolId(location.search);
  const storageKeys = getStorageKeys(schoolId);
  const [, setStorageVersion] = useState(0);

  useEffect(() => {
    const watchedKeys = new Set([
      storageKeys.studentSummary,
      storageKeys.staff,
      storageKeys.workbook,
      "activeSchoolId",
      "selectedSchoolId",
      "user",
    ]);
    const handleStorage = (event) => {
      if (!event.key || watchedKeys.has(event.key)) {
        setStorageVersion((version) => version + 1);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [storageKeys.studentSummary, storageKeys.staff, storageKeys.workbook]);

  const schoolData = loadSchoolData(schoolId);

  const requiredTeachers = Math.ceil(
    schoolData.totalStudents / RATIO
  );

  const shortage = Math.max(
    0,
    requiredTeachers - schoolData.availableTeachers
  );

  const extraTeachers = Math.max(
    0,
    schoolData.availableTeachers - requiredTeachers
  );

  const availability = requiredTeachers > 0
    ? Math.min(
        100,
        (schoolData.availableTeachers / requiredTeachers) * 100
      )
    : 0;

  const stats = [
    {
      title: "Teaching Faculty",
      value: schoolData.teachingFaculty,
      icon: "users",
    },
    {
      title: "Non-Teaching Faculty",
      value: schoolData.nonTeachingFaculty,
      icon: "briefcase",
    },
    {
      title: "Total Students",
      value: schoolData.totalStudents.toLocaleString("en-IN"),
      icon: "graduationCap",
    },
    {
      title: "Classes",
      value: schoolData.classes,
      icon: "school",
    },
    {
      title: "Sections",
      value: schoolData.sections,
      icon: "layers",
    },
    {
      title: "Boys",
      value: schoolData.boys,
      icon: "user",
    },
    {
      title: "Girls",
      value: schoolData.girls,
      icon: "user",
    },
  ];

  return (
    <main className="page-content school-dashboard-page">

      {/* Dashboard Heading */}
      <div className="school-dashboard-heading">
        <div>
          <span className="school-overview-label">
            SCHOOL OVERVIEW
          </span>

          <h1>School Dashboard</h1>

          <p>
            Automatically synced with Students and Staffs records
          </p>
        </div>
      </div>

      {schoolData.errorMessage && (
        <p className="school-dashboard-message" role="alert">
          {schoolData.errorMessage}
        </p>
      )}

      {!schoolData.hasStudentData && !schoolData.hasStaffData && (
        <p className="school-dashboard-note" role="status">
          Import student and faculty records in the Students and Staffs
          sections to populate these statistics.
        </p>
      )}

      {/* Statistics Cards */}
      <section className="school-dashboard-section">

        <div className="school-stats-grid">
          {stats.map((item, index) => (
            <div className="school-stat-card" key={index}>
              <div className="school-stat-icon">
                <DashboardIcon name={item.icon} />
              </div>

              <div className="school-stat-info">
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* Teacher Requirement Analysis */}
      <section className="school-dashboard-section">

        <div className="school-section-header">
          <div>
            <h2>Teacher Requirement Analysis</h2>
            <p>
              Student and teacher availability overview
            </p>
          </div>

          <span className="school-ratio-badge">
            Ratio 1 : 36
          </span>
        </div>

        <div className="school-teacher-grid">

          <div className="school-teacher-card">
            <div className="school-teacher-icon blue-icon">
              <DashboardIcon name="book" />
            </div>

            <div>
              <p>Required Teachers</p>
              <h2>{requiredTeachers}</h2>
            </div>
          </div>

          <div className="school-teacher-card">
            <div className="school-teacher-icon green-icon">
              <DashboardIcon name="userCheck" />
            </div>

            <div>
              <p>Available Teachers</p>
              <h2>{schoolData.availableTeachers}</h2>
            </div>
          </div>

          <div className="school-teacher-card">
            <div className="school-teacher-icon red-icon">
              <DashboardIcon name="alert" />
            </div>

            <div>
              <p>Teacher Shortage</p>
              <h2>{shortage}</h2>
            </div>
          </div>

          <div className="school-teacher-card">
            <div className="school-teacher-icon purple-icon">
              <DashboardIcon name="chart" />
            </div>

            <div>
              <p>Teacher Availability</p>
              <h2>{availability.toFixed(1)}%</h2>
            </div>
          </div>

        </div>

        {/* Availability Progress */}
        <div className="school-availability-card">

          <div className="school-availability-heading">
            <h3>Teacher Availability Ratio</h3>
            <strong>{availability.toFixed(1)}%</strong>
          </div>

          <div className="school-progress-track">
            <div
              className="school-progress-fill"
              style={{ width: `${availability}%` }}
            />
          </div>

          <div className="school-availability-details">
            <span className="school-available-text">
              ● Available: {schoolData.availableTeachers}
            </span>

            <span className="school-shortage-text">
              ● Shortage: {shortage}
            </span>

            {extraTeachers > 0 && (
              <span className="school-available-text">
                ● Extra: {extraTeachers}
              </span>
            )}
          </div>

        </div>

      </section>

      {/* License and Certificate Reminders */}
      <section className="school-dashboard-section">

        <div className="school-section-header">
          <div>
            <h2>License & Certificate Reminders</h2>
            <p>
              Monitor school licenses and certificate renewals
            </p>
          </div>
        </div>

        <div className="school-certificate-grid">

          {certificates.map((item, index) => (
            <div
              className="school-certificate-card"
              key={index}
            >
              <div className="school-certificate-top">
                <div className="school-certificate-icon">
                  <DashboardIcon name={item.icon} />
                </div>

                <span className="school-certificate-number">
                  0{index + 1}
                </span>
              </div>

              <h3>{item.name}</h3>

              <p>{item.period}</p>

              <div className="school-certificate-footer">
                <span className="school-renewal-label">
                  <DashboardIcon name="calendar" size={14} />
                  Renewal Date
                </span>
                <span className="school-certificate-date">
                  Not Updated
                </span>
              </div>
            </div>
          ))}

        </div>

      </section>

    </main>
  );
}

export default SchoolDashboard;
