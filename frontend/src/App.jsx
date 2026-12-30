import React, { useEffect, useState } from "react";
import axios from "axios";
import Auth from "./Auth";

const API = `${import.meta.env.VITE_API_URL}/api/students`;

function App() {
  // AUTHENTICATION STATES

  const [token, setToken] = useState(localStorage.getItem("edunova_token"));

  const [currentUser, setCurrentUser] = useState(
    JSON.parse(localStorage.getItem("edunova_user") || "null"),
  );

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  // STUDENT FORM

  const [form, setForm] = useState({
    name: "",
    email: "",
    course: "CSE",
    year: "1",
    status: "Active",
  });

  // LOGIN SUCCESS

  function handleLogin(data) {
    localStorage.setItem("edunova_token", data.token);

    localStorage.setItem("edunova_user", JSON.stringify(data.user));

    setToken(data.token);
    setCurrentUser(data.user);
  }

  // LOGOUT

  function handleLogout() {
    localStorage.removeItem("edunova_token");
    localStorage.removeItem("edunova_user");

    setToken(null);
    setCurrentUser(null);
    setStudents([]);
    setError("");
    setMessage("");

    delete axios.defaults.headers.common.Authorization;
  }

  // FETCH STUDENTS

  async function fetchStudents() {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const response = await axios.get(API, {
        headers: {
          Authorization: "Bearer " + token,
        },
      });

      setStudents(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        error.response?.data?.message ||
          "Unable to load students. Check your backend.",
      );
    } finally {
      setLoading(false);
    }
  }

  // LOAD STUDENTS AFTER LOGIN OR PAGE REFRESH

  useEffect(
    function () {
      if (token) {
        axios.defaults.headers.common.Authorization = "Bearer " + token;

        fetchStudents();
      }
    },
    [token],
  );

  // HANDLE FORM INPUT

  function handleChange(event) {
    const { name, value } = event.target;

    setForm({
      ...form,
      [name]: value,
    });

    setError("");
    setMessage("");
  }

  // RESET FORM

  function resetForm() {
    setForm({
      name: "",
      email: "",
      course: "CSE",
      year: "1",
      status: "Active",
    });

    setEditingId(null);
  }

  // STUDENT FORM VALIDATION

  function validateStudent() {
    const namePattern = /^[A-Za-z ]{3,50}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const allowedCourses = [
      "CSE",
      "AIML",
      "ECE",
      "EEE",
      "IT",
      "Mechanical",
      "Civil",
    ];

    if (!form.name.trim()) {
      return "Student name is required";
    }

    if (!namePattern.test(form.name.trim())) {
      return "Name must contain 3-50 letters and spaces only";
    }

    if (!form.email.trim()) {
      return "Email is required";
    }

    if (!emailPattern.test(form.email.trim()) || form.email.length > 100) {
      return "Enter a valid email address (maximum 100 characters)";
    }

    if (!allowedCourses.includes(form.course)) {
      return "Please select a valid department";
    }

    if (!["1", "2", "3", "4"].includes(form.year)) {
      return "Please select a valid academic year";
    }

    if (!["Active", "Inactive"].includes(form.status)) {
      return "Please select a valid status";
    }

    return "";
  }

  // CREATE AND UPDATE

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    const validationError = validateStudent();

    if (validationError) {
      setError(validationError);
      return;
    }

    const studentData = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      course: form.course,
      year: Number(form.year),
      status: form.status,
    };

    try {
      let response;

      if (editingId) {
        // UPDATE

        response = await axios.put(API + "/" + editingId, studentData);
      } else {
        // CREATE

        response = await axios.post(API, studentData);
      }

      setMessage(response.data.message);

      resetForm();

      await fetchStudents();
    } catch (error) {
      if (error.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        error.response?.data?.message || "Unable to save student information",
      );
    }
  }

  // EDIT STUDENT

  function handleEdit(student) {
    setEditingId(student._id);

    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
      year: String(student.year),
      status: student.status,
    });

    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // DELETE STUDENT

  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?",
    );

    if (!confirmDelete) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await axios.delete(API + "/" + id);

      setMessage(response.data.message);

      if (editingId === id) {
        resetForm();
      }

      await fetchStudents();
    } catch (error) {
      if (error.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(error.response?.data?.message || "Unable to delete student");
    }
  }

  // SEARCH

  const filteredStudents = students.filter(function (student) {
    const searchText = search.toLowerCase();

    return (
      student.name.toLowerCase().includes(searchText) ||
      student.email.toLowerCase().includes(searchText) ||
      student.course.toLowerCase().includes(searchText)
    );
  });

  // DASHBOARD STATISTICS

  const activeCount = students.filter(function (student) {
    return student.status === "Active";
  }).length;

  const inactiveCount = students.length - activeCount;

  // SHOW LOGIN PAGE IF NOT AUTHENTICATED

  if (!token) {
    return <Auth onLogin={handleLogin} />;
  }

  // MAIN DASHBOARD

  return (
    <div className="app-container">
      {/* SIDEBAR */}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">E</div>
          <h2>EduNova</h2>
        </div>

        <p className="menu-title">MAIN MENU</p>

        <div className="menu-item active">
          <span>▦</span>
          Dashboard
        </div>

        <div className="menu-item">
          <span>♙</span>
          Students
        </div>

        <div className="sidebar-bottom">
          <div className="admin-avatar">
            {currentUser?.name?.charAt(0).toUpperCase()}
          </div>

          <div>
            <h4>{currentUser?.name || "User"}</h4>
            <p>EduNova User</p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">
        {/* HEADER */}

        <header className="topbar">
          <div>
            <h1>Student Dashboard</h1>

            <p>
              Welcome back, {currentUser?.name || "User"}! Manage your students
              in one place.
            </p>
          </div>

          <div className="top-profile">
            <div className="logged-user">
              <strong>{currentUser?.name}</strong>
              <small>{currentUser?.email}</small>
            </div>

            <div className="profile-circle">
              {currentUser?.name?.charAt(0).toUpperCase()}
            </div>

            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        {/* ERROR AND SUCCESS MESSAGES */}

        {error && <div className="dashboard-error">⚠ {error}</div>}

        {message && <div className="dashboard-success">✓ {message}</div>}

        {/* STATISTICS */}

        <section className="stats-grid">
          <div className="stat-card purple">
            <div className="stat-icon">♙</div>

            <p>Total Students</p>

            <h2>{students.length}</h2>

            <span>All registered students</span>
          </div>

          <div className="stat-card green">
            <div className="stat-icon">✓</div>

            <p>Active Students</p>

            <h2>{activeCount}</h2>

            <span>Currently active</span>
          </div>

          <div className="stat-card orange">
            <div className="stat-icon">◷</div>

            <p>Inactive Students</p>

            <h2>{inactiveCount}</h2>

            <span>Currently inactive</span>
          </div>
        </section>

        {/* ADD / UPDATE STUDENT FORM */}

        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>{editingId ? "Update Student" : "Add New Student"}</h2>

              <p>Enter the student information below.</p>
            </div>

            {editingId && (
              <button className="cancel-btn" type="button" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="student-form" noValidate>
            <div className="form-group">
              <label>Full Name *</label>

              <input
                type="text"
                name="name"
                placeholder="Enter student name"
                value={form.name}
                onChange={handleChange}
                minLength="3"
                maxLength="50"
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address *</label>

              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={form.email}
                onChange={handleChange}
                maxLength="100"
                required
              />
            </div>

            <div className="form-group">
              <label>Department *</label>

              <select
                name="course"
                value={form.course}
                onChange={handleChange}
                required
              >
                <option value="CSE">CSE</option>
                <option value="AIML">AIML</option>
                <option value="ECE">ECE</option>
                <option value="EEE">EEE</option>
                <option value="IT">IT</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
              </select>
            </div>

            <div className="form-group">
              <label>Academic Year *</label>

              <select
                name="year"
                value={form.year}
                onChange={handleChange}
                required
              >
                <option value="1">First Year</option>
                <option value="2">Second Year</option>
                <option value="3">Third Year</option>
                <option value="4">Fourth Year</option>
              </select>
            </div>

            <div className="form-group">
              <label>Status *</label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                required
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingId ? "Update Student" : "+ Add Student"}
              </button>
            </div>
          </form>
        </section>

        {/* STUDENT DIRECTORY */}

        <section className="content-card">
          <div className="table-heading">
            <div>
              <h2>Student Directory</h2>

              <p>View and manage registered students.</p>
            </div>

            <input
              className="search-input"
              type="text"
              placeholder="Search by name, email or department..."
              value={search}
              onChange={function (event) {
                setSearch(event.target.value);
              }}
            />
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>EMAIL</th>
                  <th>DEPARTMENT</th>
                  <th>YEAR</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty-message">
                      Loading students...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-message">
                      No students found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map(function (student) {
                    return (
                      <tr key={student._id}>
                        <td>
                          <div className="student-name">
                            <div className="student-avatar">
                              {student.name.charAt(0).toUpperCase()}
                            </div>

                            <strong>{student.name}</strong>
                          </div>
                        </td>

                        <td>{student.email}</td>

                        <td>{student.course}</td>

                        <td>{student.year}</td>

                        <td>
                          <span
                            className={
                              student.status === "Active"
                                ? "status active-status"
                                : "status inactive-status"
                            }
                          >
                            {student.status}
                          </span>
                        </td>

                        <td>
                          <div className="action-buttons">
                            <button
                              className="edit-btn"
                              onClick={function () {
                                handleEdit(student);
                              }}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-btn"
                              onClick={function () {
                                handleDelete(student._id);
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="table-footer">
            Showing {filteredStudents.length} of {students.length} students
          </div>
        </section>

        {/* FOOTER */}

        <footer className="footer">
          © 2026 EduNova. Smart Student Management System.
        </footer>
      </main>
    </div>
  );
}

export default App;
