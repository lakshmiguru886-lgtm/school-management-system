
import { NavLink, useLocation } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const isSuperAdmin = user.role === "super_admin";
  const isSecretary = user.role === "secretary";
  const isPrincipal = user.role === "principal";

  const schoolPaths = [
    "/students",
    "/staffs",
    "/subjects",
    "/timetable",
    "/school-profile",
    "/academics",
    "/reports",
    "/school-dashboard"
  ];

  const hasSelectedSchool = Boolean(
    localStorage.getItem("activeSchoolId") ||
    localStorage.getItem("selectedSchoolId")
  );

  const isInsideSchool =
    schoolPaths.some(path => location.pathname.startsWith(path)) ||
    (isSecretary &&
      hasSelectedSchool &&
      location.pathname === "/dashboard");

  const superAdminLinks = [
    { to: "/dashboard", label: "Dashboard", icon: "⌂" },
    { to: "/schools", label: "Manage Schools", icon: "▦" },
    { to: "/add-logins", label: "Manage Logins", icon: "♙" }
  ];

  const secretaryLinks = [
    { to: "/dashboard", label: "Dashboard", icon: "⌂" },
    { to: "/schools", label: "All Schools", icon: "▦" }
  ];

  const secretarySchoolLinks = [
    { to: "/schools", label: "All Schools", icon: "▦" },
    { to: "/dashboard", label: "Dashboard", icon: "⌂" },
    { to: "/school-dashboard", label: "School Dashboard", icon: "🏫" },
    { to: "/students", label: "Students", icon: "♙" },
    { to: "/staffs", label: "Staffing", icon: "♧" },
    { to: "/academics", label: "Academics", icon: "▤" },
    { to: "/subjects", label: "Subjects", icon: "▤" },
    { to: "/timetable", label: "Timetable", icon: "◷" },
    { to: "/reports", label: "Reports", icon: "▥" },
    { to: "/school-profile", label: "School Profile", icon: "⌂" }
  ];

  const principalLinks = [
    { to: "/dashboard", label: "Dashboard", icon: "⌂" },
    { to: "/school-dashboard", label: "School Dashboard", icon: "🏫" },
    { to: "/students", label: "Students", icon: "♙" },
    { to: "/staffs", label: "Staffing", icon: "♧" },
    { to: "/academics", label: "Academics", icon: "▤" },
    { to: "/subjects", label: "Subjects", icon: "▤" },
    { to: "/timetable", label: "Timetable", icon: "◷" },
    { to: "/reports", label: "Reports", icon: "▥" },
    { to: "/school-profile", label: "School Profile", icon: "⌂" },
    { to: "/add-logins", label: "Add Logins", icon: "♙" }
  ];

  let links;
  let caption;

  if (isSuperAdmin) {
    links = superAdminLinks;
    caption = "SUPER ADMIN WORKSPACE";
  } else if (isSecretary) {
    links = isInsideSchool ? secretarySchoolLinks : secretaryLinks;
    caption = isInsideSchool ? "SCHOOL VIEW" : "SECRETARY WORKSPACE";
  } else if (isPrincipal) {
    links = principalLinks;
    caption = "PRINCIPAL WORKSPACE";
  } else {
    links = [];
    caption = "SCHOOL WORKSPACE";
  }

  return (
    <aside className="sidebar">
      <NavLink className="sidebar-brand" to="/dashboard">
        <span className="brand-mark">S</span>
        <span>
          School<span className="brand-light">Flow</span>
        </span>
      </NavLink>

      <p className="sidebar-caption">{caption}</p>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `sidebar-link${isActive ? " active" : ""}`
            }
          >
            <span className="sidebar-icon" aria-hidden="true">
              {icon}
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        School management made simple
      </div>
    </aside>
  );
}

export default Sidebar;
