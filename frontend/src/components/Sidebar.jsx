import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: '⌂' },
  { to: '/schools', label: 'Schools', icon: '▦' },
  { to: '/students', label: 'Students', icon: '♙' },
  { to: '/teachers', label: 'Teachers', icon: '♧' },
  { to: '/academics', label: 'Academics', icon: '▤' },
  { to: '/timetable', label: 'Timetable', icon: '◷' },
  { to: '/attendance', label: 'Attendance', icon: '✓' },
  { to: '/reports', label: 'Reports', icon: '▥' },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink className="sidebar-brand" to="/dashboard">
        <span className="brand-mark">S</span>
        <span>School<span className="brand-light">Flow</span></span>
      </NavLink>
      <p className="sidebar-caption">WORKSPACE</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="sidebar-icon" aria-hidden="true">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">School management made simple</div>
    </aside>
  );
}

export default Sidebar;
