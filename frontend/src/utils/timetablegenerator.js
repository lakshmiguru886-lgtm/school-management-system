
const clean = (value) =>
  String(value ?? "").trim();

const norm = (value) =>
  clean(value).toLowerCase().replace(/[^a-z0-9]/g, "");

const getValue = (row, names) => {
  const keys = Object.keys(row || {});

  for (const name of names) {
    const key = keys.find((k) => norm(k) === norm(name));

    if (key !== undefined) return row[key];
  }

  return "";
};

const splitSubjects = (value) =>
  clean(value)
    .split(/[;,\n]/)
    .map((v) => norm(v))
    .filter(Boolean);

const classNumber = (value) => {
  const match = clean(value).match(/\d+/);
  return match ? Number(match[0]) : 0;
};

const isPrimaryClass = (name) =>
  ["prekg", "lkg", "ukg"].includes(norm(name)) ||
  (classNumber(name) >= 1 && classNumber(name) <= 5);

const nextSection = (index) => {
  let result = "";
  let n = index + 1;

  while (n > 0) {
    n--;
    result = String.fromCharCode(65 + (n % 26)) + result;
    n = Math.floor(n / 26);
  }

  return result;
};

const readProfile = (rows = []) => {
  const profile = {};

  rows.forEach((row) => {
    const field = getValue(row, ["Field"]);

    if (field) {
      profile[norm(field)] = getValue(row, ["Value"]);
    }
  });

  return profile;
};

const getProfileValue = (profile, name, fallback) => {
  const key = Object.keys(profile).find((k) =>
    k.startsWith(norm(name))
  );

  return key ? profile[key] : fallback;
};

// Subjects that can be considered equivalent for teacher matching.
const subjectGroups = [
  ["science", "biology", "chemistry", "physics", "evs"],
  ["maths", "mathematics", "numeracy", "appliedmaths"],
  ["tamil", "languageactivities", "rhymesstory"],
  ["english", "languageactivities", "rhymesstory"],
  ["computerscience", "computerapplications"],
  ["commerce", "accountancy", "economics", "businessstudies"],
  ["peart", "artcraft", "playrest"],
  ["libraryvalueed", "clublibrary"],
];

const subjectsEquivalent = (first, second) => {
  if (!first || !second) return false;

  if (first === second) return true;

  return subjectGroups.some(
    (group) => group.includes(first) && group.includes(second)
  );
};

const subjectMatches = (teacher, subject, className) => {
  const wanted = norm(subject);
  const main = norm(teacher.mainSubject);

  const teacherSubjects = [
    main,
    ...teacher.otherSubjects,
  ].filter(Boolean);

  if (!wanted) return false;

  if (teacherSubjects.includes("allsubjects")) {
    return isPrimaryClass(className);
  }

  return teacherSubjects.some((teacherSubject) =>
    subjectsEquivalent(teacherSubject, wanted)
  );
};

// Read all teachers from Excel Faculty sheet.
const getTeachers = (rows = []) => {
  const teacherIds = new Set();

  return rows
    .map((row, index) => {
      const name = clean(
        getValue(row, [
          "Full Name *",
          "Full Name",
          "Staff Name",
          "Teacher Name",
          "Name",
          "Faculty Name",
        ])
      );

      const employeeId = clean(
        getValue(row, [
          "Employee ID",
          "Staff ID",
          "Employee Code",
        ])
      );

      let id = employeeId || `STAFF-${index + 1}`;

      // Ensure every teacher has a unique scheduling ID.
      if (teacherIds.has(id)) {
        id = `${id}-${index + 1}`;
      }

      teacherIds.add(id);

      const mainSubject = clean(
        getValue(row, [
          "Main Subject",
          "MainSubject",
          "Subject",
        ])
      );

      const otherSubjects = splitSubjects(
        getValue(row, [
          "Other Subjects (separate with ;)",
          "Other Subjects",
          "Additional Subjects",
        ])
      );

      const maxValue = Number(
        getValue(row, [
          "Max Periods per Week (optional)",
          "Max Periods per Week",
          "Max Periods",
        ])
      );

      return {
        id,
        name,
        mainSubject,
        otherSubjects,
        maxPeriods:
          maxValue > 0 ? maxValue : Infinity,
      };
    })
    .filter((teacher) => teacher.name);
};

const getDays = (count) => {
  const all = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  return all.slice(0, Math.max(1, Math.min(6, count)));
};

export function generateTimetables(excelData = {}) {
  const warnings = [];
  const unscheduled = [];

  const students = Array.isArray(excelData.Students)
    ? excelData.Students
    : [];

  const facultyRows = Array.isArray(excelData.Faculty)
    ? excelData.Faculty
    : [];

  const subjectRows = Array.isArray(excelData["Subject Periods"])
    ? excelData["Subject Periods"]
    : [];

  const profileRows = Array.isArray(excelData["School Profile"])
    ? excelData["School Profile"]
    : [];

  const profile = readProfile(profileRows);

  const daysCount =
    Number(getProfileValue(profile, "Working Days per Week", 5)) || 5;

  const periodsPerDay =
    Number(getProfileValue(profile, "Teaching Periods per Day", 8)) || 8;

  const duration =
    Number(getProfileValue(profile, "Period Duration (minutes)", 40)) || 40;

  const lunchAfter =
    Number(getProfileValue(profile, "Lunch Break After Period", 4)) || 4;

  const days = getDays(daysCount);
  const teachers = getTeachers(facultyRows);

  const validSubjects = subjectRows.filter((row) =>
    clean(getValue(row, ["Class"])) &&
    clean(getValue(row, ["Subject"]))
  );

  if (!validSubjects.length) {
    return {
      days,
      periodsPerDay,
      duration,
      lunchAfter,
      timetables: [],
      warnings: ["No valid Subject Periods records found."],
      unscheduled: [],
      teacherLoads: [],
    };
  }

  if (!teachers.length) {
    warnings.push(
      "No staff names found in Faculty sheet. Check the Full Name column."
    );
  }

  // Student strength by class and group.
  const studentMap = new Map();

  students.forEach((row) => {
    const className = clean(getValue(row, ["Class"]));

    const group = clean(
      getValue(row, [
        "Group (Class 11–12 only)",
        "Group",
      ])
    );

    if (!className) return;

    const key = `${norm(className)}|${norm(group)}`;

    studentMap.set(key, {
      boys: Number(getValue(row, ["Boys"])) || 0,
      girls: Number(getValue(row, ["Girls"])) || 0,
    });
  });

  // Build subject plans.
  const plans = new Map();

  validSubjects.forEach((row) => {
    const className = clean(getValue(row, ["Class"]));

    const group = clean(
      getValue(row, [
        "Group (Class 11–12 only)",
        "Group",
      ])
    );

    const section =
      clean(getValue(row, ["Section"])) || "A";

    const subject = clean(
      getValue(row, ["Subject", "Subject Name"])
    );

    const periods = Math.max(
      0,
      Math.floor(
        Number(
          getValue(row, [
            "Periods per Week",
            "Periods/Week",
            "Weekly Periods",
          ])
        ) || 0
      )
    );

    if (!periods || !subject) return;

    const key =
      `${norm(className)}|${norm(group)}|${norm(section)}`;

    if (!plans.has(key)) {
      plans.set(key, {
        className,
        group,
        section,
        subjects: [],
      });
    }

    plans.get(key).subjects.push({
      subject,
      periods,
      teacherNames: clean(
        getValue(row, [
          "Teacher Name(s)",
          "Teacher Names",
          "Teacher Name",
        ])
      ),
      preferredTime: clean(
        getValue(row, ["Preferred Time"])
      ),
    });
  });

  // Create additional sections based on student strength.
  const expandedPlans = new Map();
  const baseGroups = new Map();

  [...plans.values()].forEach((plan) => {
    const key =
      `${norm(plan.className)}|${norm(plan.group)}`;

    if (!baseGroups.has(key)) {
      baseGroups.set(key, []);
    }

    baseGroups.get(key).push(plan);
  });

  baseGroups.forEach((sectionPlans, groupKey) => {
    const first = sectionPlans[0];

    const strength = studentMap.get(groupKey);

    const total = strength
      ? strength.boys + strength.girls
      : 0;

    const required =
      total > 0 ? Math.ceil(total / 36) : 1;

    const existingSections = [
      ...new Set(sectionPlans.map((p) => p.section)),
    ];

    const sectionPlansByName = new Map(
      sectionPlans.map((p) => [norm(p.section), p])
    );

    const finalSections = [...existingSections];

    while (finalSections.length < required) {
      finalSections.push(nextSection(finalSections.length));
    }

    if (finalSections.length > existingSections.length) {
      warnings.push(
        `${first.className} ${
          first.group ? `(${first.group})` : ""
        }: additional sections ${
          finalSections
            .slice(existingSections.length)
            .join(", ")
        } created from 36-student capacity.`
      );
    }

    finalSections.forEach((section) => {
      const original =
        sectionPlansByName.get(norm(section)) ||
        sectionPlans[0];

      const plan = {
        ...original,
        section,
        subjects: original.subjects.map((item) => ({
          ...item,
        })),
      };

      const key =
        `${norm(plan.className)}|${norm(plan.group)}|${norm(section)}`;

      expandedPlans.set(key, plan);
    });
  });

  // Check for missing subject plans.
  studentMap.forEach((_, key) => {
    if (!baseGroups.has(key)) {
      warnings.push(
        `No Subject Periods allocation found for ${key.replace("|", " / ")}.`
      );
    }
  });

  const timetables = [...expandedPlans.values()].map((plan) => ({
    ...plan,
    grid: days.map(() =>
      Array(periodsPerDay).fill(null)
    ),
  }));

  // Track teacher workload and bookings.
  const teacherLoads = new Map();
  const teacherSlots = new Map();

  teachers.forEach((teacher) => {
    teacherLoads.set(teacher.id, 0);
    teacherSlots.set(teacher.id, new Set());
  });

  const teacherByName = (name) =>
    teachers.find(
      (teacher) => norm(teacher.name) === norm(name)
    );

  // Find teachers using explicit names first, then subjects.
  const getCandidates = (item, plan) => {
    const explicit = item.teacherNames
      .split(/[;,\n]/)
      .map((name) => name.trim())
      .filter(Boolean);

    const validExplicit = explicit.filter(
      (name) =>
        !["subjectwise", "any", "tobeassigned"].includes(norm(name))
    );

    if (validExplicit.length) {
      const matched = validExplicit
        .map(teacherByName)
        .filter(Boolean);

      if (matched.length) return matched;
    }

    return teachers.filter((teacher) =>
      subjectMatches(teacher, item.subject, plan.className)
    );
  };

  const tasks = [];

  timetables.forEach((plan, planIndex) => {
    plan.subjects.forEach((item) => {
      const candidates = getCandidates(item, plan);

      if (!candidates.length) {
        warnings.push(
          `${plan.className} ${plan.section} - ${item.subject}: no matching teacher found.`
        );
      }

      for (let i = 0; i < item.periods; i++) {
        tasks.push({
          planIndex,
          item,
          candidates,
          session: i + 1,
        });
      }
    });
  });

  // Schedule subjects with fewer teacher choices first.
  tasks.sort((a, b) => {
    if (a.candidates.length !== b.candidates.length) {
      return a.candidates.length - b.candidates.length;
    }

    return b.item.periods - a.item.periods;
  });

  const preferredSlots = (preferredTime) => {
    const value = norm(preferredTime);
    const slots = [];

    for (let p = 0; p < periodsPerDay; p++) {
      if (value.includes("first3")) {
        if (p < 3) slots.push(p);
      } else if (value.includes("afterlunch")) {
        if (p >= lunchAfter) slots.push(p);
      } else if (value.includes("lastperiod")) {
        if (p === periodsPerDay - 1) slots.push(p);
      } else {
        slots.push(p);
      }
    }

    return slots;
  };

  // Allocate each subject period.
  tasks.forEach((task) => {
    const plan = timetables[task.planIndex];

    const slots = preferredSlots(
      task.item.preferredTime
    );

    const possible = [];

    days.forEach((day, dayIndex) => {
      slots.forEach((periodIndex) => {
        if (plan.grid[dayIndex][periodIndex]) return;

        const sameSubjectToday = plan.grid[dayIndex].some(
          (cell) =>
            cell &&
            norm(cell.subject) === norm(task.item.subject)
        );

        task.candidates.forEach((teacher) => {
          const teacherKey = `${dayIndex}-${periodIndex}`;

          const booked = teacherSlots.get(teacher.id);
          const load = teacherLoads.get(teacher.id) || 0;

          if (booked.has(teacherKey)) return;

          if (load >= teacher.maxPeriods) return;

          possible.push({
            teacher,
            dayIndex,
            periodIndex,
            score:
              load * 2 +
              (sameSubjectToday ? 100 : 0) +
              Math.random() * 0.01,
          });
        });
      });
    });

    possible.sort((a, b) => a.score - b.score);

    const chosen = possible[0];

    if (!chosen) {
      unscheduled.push({
        className: plan.className,
        group: plan.group,
        section: plan.section,
        subject: task.item.subject,
        reason: task.candidates.length
          ? "No available teacher or timetable slot."
          : "No eligible teacher.",
      });

      return;
    }

    const {
      teacher,
      dayIndex,
      periodIndex,
    } = chosen;

    plan.grid[dayIndex][periodIndex] = {
      subject: task.item.subject,
      teacher: teacher.name,
      teacherId: teacher.id,
    };

    teacherLoads.set(
      teacher.id,
      (teacherLoads.get(teacher.id) || 0) + 1
    );

    teacherSlots.get(teacher.id).add(
      `${dayIndex}-${periodIndex}`
    );
  });

  if (unscheduled.length) {
    warnings.push(
      `${unscheduled.length} subject periods could not be allocated.`
    );
  }

  if (
    !subjectRows.some((row) =>
      norm(getValue(row, ["Class"])) === "class12"
    )
  ) {
    warnings.push(
      "Class 12 has no subject allocation in the uploaded Subject Periods sheet."
    );
  }

  return {
    days,
    periodsPerDay,
    duration,
    lunchAfter,

    schoolName: clean(
      getProfileValue(profile, "School Name", "")
    ),

    academicYear: clean(
      getProfileValue(profile, "Academic Year", "")
    ),

    timetables,

    warnings: [...new Set(warnings)],

    unscheduled,

    teacherLoads: teachers.map((teacher) => ({
      name: teacher.name,
      periods: teacherLoads.get(teacher.id) || 0,
      maximum: teacher.maxPeriods,
    })),
  };
}
