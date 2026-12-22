
import { useEffect, useState } from "react";
import "./AddLogins.css";

const API = "http://localhost:5000/api";

function AddLogins() {
  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const isCurrentSecretary = currentUser.role === "secretary";

  const [schools, setSchools] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "principal",
    school_id: "",
    passwordMode: "auto",
    password: ""
  });

  const [createdLogin, setCreatedLogin] = useState(null);

  const roles = [
    { value: "principal", label: "Principal" },
    { value: "vice principal", label: "Vice Principal" },
    { value: "coordinator", label: "Coordinator" },
    { value: "hod", label: "HOD" },
    { value: "office staff", label: "Office Staff" },
    ...(isCurrentSecretary
      ? [{ value: "secretary", label: "Secretary" }]
      : [])
  ];

  const isCreatingSecretary = form.role === "secretary";

  const fetchSchools = async () => {
    if (!isCurrentSecretary) return;

    const response = await fetch(`${API}/schools/all`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load schools");
    }

    setSchools(Array.isArray(data) ? data : []);
  };

  const fetchUsers = async () => {
    const response = await fetch(`${API}/auth/users`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load login accounts");
    }

    setUsers(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchUsers(),
          fetchSchools()
        ]);
      } catch (error) {
        alert(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "role" && value === "secretary"
        ? { school_id: "" }
        : {})
    }));

    setCreatedLogin(null);
  };

  const resetForm = () => {
    setForm({
      name: "",
      email: "",
      role: "principal",
      school_id: "",
      passwordMode: "auto",
      password: ""
    });

    setCreatedLogin(null);
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim()) {
      alert("Please fill all required fields");
      return;
    }

    if (
      isCurrentSecretary &&
      !isCreatingSecretary &&
      !form.school_id
    ) {
      alert("Please select a school");
      return;
    }

    if (
      form.passwordMode === "manual" &&
      form.password.length < 8
    ) {
      alert("Password must contain at least 8 characters");
      return;
    }

    setCreating(true);
    setCreatedLogin(null);

    try {
      const response = await fetch(`${API}/auth/add-user`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          role: form.role,

          // Secretary chooses a school.
          // School user school_id is verified and assigned by backend.
          school_id: isCurrentSecretary
            ? (isCreatingSecretary ? null : Number(form.school_id))
            : undefined,

          passwordMode: form.passwordMode,
          password: form.passwordMode === "manual"
            ? form.password
            : ""
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create login");
      }

      setCreatedLogin(data);
      resetForm();
      await fetchUsers();

      alert("Login created successfully!");
    } catch (error) {
      alert(error.message || "Backend connection failed");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (userId, userName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${userName}'s login?`
    );

    if (!confirmed) return;

    setDeletingId(userId);

    try {
      const response = await fetch(
        `${API}/auth/users/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete login");
      }

      setUsers((previous) =>
        previous.filter(
          (user) => Number(user.user_id) !== Number(userId)
        )
      );

      alert("Login deleted successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="add-logins-page">

      <header className="add-logins-header">
        <div>
          <span className="add-logins-eyebrow">
            USER ADMINISTRATION
          </span>

          <h1>Add Logins</h1>

          <p>
            {isCurrentSecretary
              ? "Manage login accounts across all schools."
              : "Manage login accounts for your school."}
          </p>
        </div>

        <div className="login-header-icon">♙</div>
      </header>

      {/* CREATE LOGIN */}
      <section className="login-create-panel">

        <div className="login-section-heading">
          <div>
            <h2>Create New Login</h2>
            <p>
              {isCurrentSecretary
                ? "Create login credentials for any school."
                : "Create additional login credentials for your school."}
            </p>
          </div>

          <span className="login-plus-icon">+</span>
        </div>

        <form onSubmit={handleCreate}>
          <div className="login-form-grid">

            <div className="login-field">
              <label>Full Name *</label>

              <input
                type="text"
                name="name"
                placeholder="Enter full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="login-field">
              <label>Email Address *</label>

              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="login-field">
              <label>Select Role *</label>

              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                required
              >
                {roles.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Only Secretary selects a school */}
            {isCurrentSecretary && !isCreatingSecretary && (
              <div className="login-field">
                <label>Select School *</label>

                <select
                  name="school_id"
                  value={form.school_id}
                  onChange={handleChange}
                  required
                  disabled={loading}
                >
                  <option value="">Choose School</option>

                  {schools.map((school) => (
                    <option
                      key={school.school_id}
                      value={school.school_id}
                    >
                      {school.school_name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {!isCurrentSecretary && (
              <div className="login-field">
                <label>School</label>

                <input
                  type="text"
                  value="Your Assigned School"
                  disabled
                />
              </div>
            )}

          </div>

          {/* PASSWORD OPTIONS */}
          <div className="login-password-note">
            <span>🔐</span>

            <div>
              <strong>Password Setup</strong>
              <p>Choose how you want to create the login password.</p>
            </div>
          </div>

          <div className="login-password-options">

            <label className="password-option">
              <input
                type="radio"
                name="passwordMode"
                value="auto"
                checked={form.passwordMode === "auto"}
                onChange={handleChange}
              />

              <span>
                <strong>Auto Generate Password</strong>
                <small>System will generate a secure password.</small>
              </span>
            </label>

            <label className="password-option">
              <input
                type="radio"
                name="passwordMode"
                value="manual"
                checked={form.passwordMode === "manual"}
                onChange={handleChange}
              />

              <span>
                <strong>Set My Own Password</strong>
                <small>Enter a password of your choice.</small>
              </span>
            </label>

          </div>

          {form.passwordMode === "manual" && (
            <div className="login-field manual-password-field">
              <label>Create Password *</label>

              <input
                type="password"
                name="password"
                placeholder="Enter password (minimum 8 characters)"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
                autoComplete="new-password"
              />

              <small>Minimum 8 characters required.</small>
            </div>
          )}

          <div className="login-form-actions">

            <button
              type="button"
              className="login-clear-button"
              onClick={resetForm}
            >
              Clear
            </button>

            <button
              type="submit"
              className="login-create-button"
              disabled={creating || loading}
            >
              {creating ? "Creating..." : "+ Create Login"}
            </button>

          </div>
        </form>
      </section>

      {/* CREATED LOGIN CREDENTIALS */}
      {createdLogin && (
        <section className="created-login-panel">
          <h2>Login Created Successfully!</h2>
          <p>Save these credentials securely.</p>

          <div className="created-login-details">
            <div>
              <label>Email</label>
              <strong>{createdLogin.email}</strong>
            </div>

            <div>
              <label>Password</label>
              <strong>{createdLogin.temporaryPassword}</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(
                `Email: ${createdLogin.email}\nPassword: ${createdLogin.temporaryPassword}`
              );

              alert("Credentials copied!");
            }}
          >
            Copy Credentials
          </button>
        </section>
      )}

      {/* LOGIN ACCOUNTS */}
      <section className="login-create-panel all-logins-panel">

        <div className="login-section-heading">
          <div>
            <h2>
              {isCurrentSecretary
                ? "All School Login Accounts"
                : "My School Login Accounts"}
            </h2>

            <p>
              {isCurrentSecretary
                ? "View and manage login accounts across all schools."
                : "Only login accounts belonging to your school are shown here."}
            </p>
          </div>

          <span className="login-count">
            {users.length} Accounts
          </span>
        </div>

        {loading ? (
          <p>Loading login accounts...</p>
        ) : users.length === 0 ? (
          <p>No login accounts found.</p>
        ) : (
          <div className="login-table-wrapper">
            <table className="login-table">

              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  {isCurrentSecretary && <th>School</th>}
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.user_id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>

                    <td>
                      <span className="login-role-badge">
                        {user.role}
                      </span>
                    </td>

                    {isCurrentSecretary && (
                      <td>
                        {user.role === "secretary"
                          ? "Global Secretary"
                          : user.school_name || "Not assigned"}
                      </td>
                    )}

                    <td>
                      {Number(user.user_id) ===
                      Number(currentUser.user_id) ? (
                        <span className="login-current-user">
                          Current Account
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="login-delete-button"
                          disabled={deletingId === user.user_id}
                          onClick={() =>
                            handleDelete(user.user_id, user.name)
                          }
                        >
                          {deletingId === user.user_id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>
    </div>
  );
}

export default AddLogins;
