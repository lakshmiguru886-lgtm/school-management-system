
import { useMemo, useState } from "react";
import "./Students.css";

const CAPACITY = 36;

const initialClasses = [
  { name: "Pre-KG", students: 72 },
  { name: "LKG", students: 72 },
  { name: "UKG", students: 72 },
  ...Array.from({ length: 10 }, (_, i) => ({
    name: `Class ${i + 1}`,
    students: 108,
  })),
];

const initialGroups = [
  { className: "Class 11", group: "Maths-Biology", students: 36 },
  { className: "Class 11", group: "Maths-Computer Science", students: 31 },
  { className: "Class 11", group: "Commerce", students: 25 },
  { className: "Class 12", group: "Maths-Biology", students: 36 },
  { className: "Class 12", group: "Maths-Computer Science", students: 31 },
  { className: "Class 12", group: "Commerce", students: 25 },
];

function getSections(count) {
  if (count <= 0) return [];
  return Array.from(
    { length: Math.ceil(count / CAPACITY) },
    (_, i) => String.fromCharCode(65 + i)
  );
}

function StudentCounter({ value, onIncrease, onDecrease }) {
  return (
    <div className="student-counter">
      <button onClick={onDecrease} disabled={value <= 0}>−</button>
      <strong>{value}</strong>
      <button onClick={onIncrease}>+</button>
    </div>
  );
}

export default function Students() {
  const [classes, setClasses] = useState(initialClasses);
  const [groups, setGroups] = useState(initialGroups);

  const totalStudents = useMemo(
    () =>
      classes.reduce((sum, item) => sum + item.students, 0) +
      groups.reduce((sum, item) => sum + item.students, 0),
    [classes, groups]
  );

  const totalSections = useMemo(
    () =>
      classes.reduce(
        (sum, item) => sum + getSections(item.students).length,
        0
      ) +
      groups.reduce(
        (sum, item) => sum + getSections(item.students).length,
        0
      ),
    [classes, groups]
  );

  const updateClass = (index, amount) => {
    setClasses((previous) =>
      previous.map((item, i) =>
        i === index
          ? { ...item, students: Math.max(0, item.students + amount) }
          : item
      )
    );
  };

  const updateGroup = (index, amount) => {
    setGroups((previous) =>
      previous.map((item, i) =>
        i === index
          ? { ...item, students: Math.max(0, item.students + amount) }
          : item
      )
    );
  };

  return (
    <div className="students-page">
      <div className="students-top">
        <div>
          <h1>Students</h1>
          <p>Home / Students</p>
        </div>
        <div className="student-actions">
          <button className="outline-btn">↓ Export Excel</button>
          <button className="primary-btn">↑ Import Excel</button>
        </div>
      </div>

      <h2>Students Overview</h2>

      <div className="student-cards">
        <div className="student-card">
          <span>👨‍🎓</span>
          <div>
            <h3>{totalStudents.toLocaleString("en-IN")}</h3>
            <p>Total Students</p>
          </div>
        </div>

        <div className="student-card">
          <span>📚</span>
          <div>
            <h3>15</h3>
            <p>Total Classes</p>
            <small>Pre-KG to Class 12</small>
          </div>
        </div>

        <div className="student-card">
          <span>🏫</span>
          <div>
            <h3>{totalSections}</h3>
            <p>Total Sections</p>
          </div>
        </div>
      </div>

      <div className="table-heading">
        <h2>Class-wise Student Count</h2>
        <span>Maximum {CAPACITY} students per section</span>
      </div>

      <div className="table-container">
        <table className="students-table">
          <thead>
            <tr>
              <th>Class</th>
              <th>Section(s)</th>
              <th>Total Students</th>
              <th>Section Count</th>
            </tr>
          </thead>
          <tbody>
            {classes.map((item, index) => {
              const sections = getSections(item.students);
              return (
                <tr key={item.name}>
                  <td><strong>{item.name}</strong></td>
                  <td>
                    {sections.length
                      ? sections.join(", ")
                      : "No sections"}
                  </td>
                  <td>
                    <StudentCounter
                      value={item.students}
                      onIncrease={() => updateClass(index, 1)}
                      onDecrease={() => updateClass(index, -1)}
                    />
                  </td>
                  <td>{sections.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2 className="higher-heading">Higher Secondary – Class 11 & 12</h2>
      <p className="higher-description">
        Group-wise student count and automatic section allocation
      </p>

      {["Class 11", "Class 12"].map((className) => (
        <div className="group-card" key={className}>
          <h3>{className}</h3>

          <div className="table-container">
            <table className="students-table">
              <thead>
                <tr>
                  <th>Group</th>
                  <th>Total Students</th>
                  <th>Section(s)</th>
                  <th>Section Count</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((item, index) =>
                  item.className === className ? (
                    <tr key={item.group}>
                      <td><strong>{item.group}</strong></td>
                      <td>
                        <StudentCounter
                          value={item.students}
                          onIncrease={() => updateGroup(index, 1)}
                          onDecrease={() => updateGroup(index, -1)}
                        />
                      </td>
                      <td>
                        {getSections(item.students).join(", ") || "No sections"}
                      </td>
                      <td>{getSections(item.students).length}</td>
                    </tr>
                  ) : null
                )}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
