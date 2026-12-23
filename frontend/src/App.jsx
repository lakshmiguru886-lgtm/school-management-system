
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate
} from 'react-router-dom';

import DashboardLayout from './layouts/DashboardLayout';

import Academics from './pages/Academics';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Reports from './pages/Reports';
import Schools from './pages/Schools';
import SchoolDashboard from './pages/Schoolprofile';
import Students from './pages/Students';
import Staffs from './pages/Staffs';
import Subjects from './pages/Subjects';
import Timetable from './pages/Timetable';
import AddLogins from './pages/AddLogins';

import './App.css';

function AppRoutes() {
  const navigate = useNavigate();

  const handleLogin = async (email, password) => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Login failed');
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      navigate('/dashboard');
    } catch (error) {
      alert('Backend connection failed. Check your server.');
      console.error(error);
    }
  };

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="/login"
        element={<Login onLogin={handleLogin} />}
      />

      <Route element={<DashboardLayout />}>

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/academics"
          element={<Academics />}
        />

        <Route
          path="/schools"
          element={<Schools />}
        />

        {/* School Dashboard */}
        <Route
          path="/school-dashboard"
          element={<SchoolDashboard />}
        />

        <Route
          path="/students"
          element={<Students />}
        />

        <Route
          path="/staffs"
          element={<Staffs />}
        />

        <Route
          path="/subjects"
          element={<Subjects />}
        />

        <Route
          path="/timetable"
          element={<Timetable />}
        />

        <Route
          path="/reports"
          element={<Reports />}
        />

        <Route
          path="/add-logins"
          element={<AddLogins />}
        />

      </Route>

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />

    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
