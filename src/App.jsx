import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [students, setStudents] = useState(() => {
    const savedStudents = localStorage.getItem("students");
    return savedStudents ? JSON.parse(savedStudents) : [];
  });

  useEffect(() => {
    localStorage.setItem("students", JSON.stringify(students));
  }, [students]);

  const [activeTab, setActiveTab] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    course: "",
    phone: "",
    department: "",
  });

  // Filtered students by search text and department dropdown
  const filteredStudents = students.filter((student) => {
    const matchesSearch = `${student.id} ${student.name} ${student.email} ${student.course} ${student.department}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesDept =
      departmentFilter === "All" || student.department === departmentFilter;

    return matchesSearch && matchesDept;
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    if (error) setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedCourse = form.course.trim();
    const trimmedPhone = form.phone.trim();

    // Form Validation
    if (trimmedName.length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    if (!/^\d{10}$/.test(trimmedPhone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    const duplicateEmail = students.some(
      (s) =>
        s.email.toLowerCase() === trimmedEmail.toLowerCase() && s.id !== editId
    );
    if (duplicateEmail) {
      setError("A student with this email is already registered.");
      return;
    }

    const cleanData = {
      name: trimmedName,
      email: trimmedEmail,
      course: trimmedCourse,
      phone: trimmedPhone,
      department: form.department,
    };

    if (editId !== null) {
      setStudents(
        students.map((student) =>
          student.id === editId ? { ...student, ...cleanData } : student
        )
      );
    } else {
      setStudents([
        ...students,
        {
          ...cleanData,
          id: Date.now(),
          registrationDate: new Date().toLocaleDateString(),
        },
      ]);
    }

    resetForm();
  };

  const resetForm = () => {
    setForm({
      name: "",
      email: "",
      course: "",
      phone: "",
      department: "",
    });
    setEditId(null);
    setError("");
    setShowForm(false);
  };

  const handleEdit = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
      phone: student.phone,
      department: student.department,
    });
    setEditId(student.id);
    setError("");
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      setStudents(students.filter((student) => student.id !== id));
    }
  };

  // Analytics calculations for Courses & Reports
  const uniqueCourses = [
    ...new Set(students.map((s) => s.course).filter(Boolean)),
  ];

  const departmentsList = [
    "Computer Science",
    "Information Technology",
    "Electronics",
    "Mechanical",
    "Civil",
  ];

  const departmentCounts = departmentsList.map((dept) => ({
    name: dept,
    count: students.filter((s) => s.department === dept).length,
  }));

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">🎓 StudentHub</h2>

        <p className="menu-title">MAIN MENU</p>

        <div
          className={`menu-item ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("dashboard")}
        >
          ▦ Dashboard
        </div>

        <div
          className={`menu-item ${activeTab === "students" ? "active" : ""}`}
          onClick={() => setActiveTab("students")}
        >
          👨‍🎓 Students
        </div>

        <div
          className={`menu-item ${activeTab === "courses" ? "active" : ""}`}
          onClick={() => setActiveTab("courses")}
        >
          📚 Courses
        </div>

        <div
          className={`menu-item ${activeTab === "reports" ? "active" : ""}`}
          onClick={() => setActiveTab("reports")}
        >
          📊 Reports
        </div>

        <div className="sidebar-bottom">
          <p>Student Management System</p>
          <small>Version 1.0</small>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <header className="header">
          <div>
            <h1>
              {activeTab === "dashboard" && "Dashboard"}
              {activeTab === "students" && "Students Directory"}
              {activeTab === "courses" && "Courses Overview"}
              {activeTab === "reports" && "Analytics & Reports"}
            </h1>
            <p>Welcome to your Student Management System</p>
          </div>

          <div className="profile">
            <div className="avatar">A</div>
            <div>
              <strong>Admin</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        {/* Statistics Cards (Shown on Dashboard & Reports) */}
        {(activeTab === "dashboard" || activeTab === "reports") && (
          <section className="stats">
            <div className="stat-card">
              <div className="stat-icon purple">👨‍🎓</div>
              <div>
                <p>Total Students</p>
                <h2>{students.length}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue">📚</div>
              <div>
                <p>Total Courses</p>
                <h2>{uniqueCourses.length}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">✓</div>
              <div>
                <p>Registered Students</p>
                <h2>{students.length}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">📋</div>
              <div>
                <p>Active Departments</p>
                <h2>
                  {
                    new Set(students.map((s) => s.department).filter(Boolean))
                      .size
                  }
                </h2>
              </div>
            </div>
          </section>
        )}

        {/* Courses View */}
        {activeTab === "courses" && (
          <section className="students-section">
            <div className="section-header">
              <div>
                <h2>Active Courses</h2>
                <p>Student enrollment breakdown by course</p>
              </div>
              <button
                className="add-btn"
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
              >
                + Add Student
              </button>
            </div>

            {uniqueCourses.length > 0 ? (
              <div className="analytics-grid">
                {uniqueCourses.map((courseName) => {
                  const enrolled = students.filter(
                    (s) => s.course === courseName
                  ).length;
                  return (
                    <div key={courseName} className="analytics-card">
                      <h3>{courseName}</h3>
                      <p className="analytics-count">{enrolled} Students</p>
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${(enrolled / students.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty">
                <div className="empty-icon">📚</div>
                <h3>No Courses Available</h3>
                <p>Register students to populate active courses.</p>
              </div>
            )}
          </section>
        )}

        {/* Reports View */}
        {activeTab === "reports" && (
          <section className="students-section">
            <div className="section-header">
              <div>
                <h2>Department Distribution</h2>
                <p>Student count across engineering departments</p>
              </div>
            </div>

            <div className="report-bars">
              {departmentCounts.map((item) => {
                const percentage =
                  students.length > 0
                    ? Math.round((item.count / students.length) * 100)
                    : 0;
                return (
                  <div key={item.name} className="report-row">
                    <div className="report-label">
                      <strong>{item.name}</strong>
                      <span>
                        {item.count} student{item.count !== 1 ? "s" : ""} (
                        {percentage}%)
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Students Table Section (Shown on Dashboard & Students tabs) */}
        {(activeTab === "dashboard" || activeTab === "students") && (
          <section className="students-section">
            <div className="section-header">
              <div>
                <h2>Student Records</h2>
                <p>Manage your student information</p>
              </div>

              <button
                className="add-btn"
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
              >
                + Add Student
              </button>
            </div>

            {/* Search & Department Filter */}
            <div className="filter-bar">
              <div className="search-box">
                <span>🔍</span>
                <input
                  type="text"
                  placeholder="Search students by ID, name, email or course..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="dept-filter"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                <option value="All">All Departments</option>
                {departmentsList.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Table */}
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>STUDENT ID</th>
                    <th>STUDENT NAME</th>
                    <th>EMAIL</th>
                    <th>PHONE</th>
                    <th>COURSE</th>
                    <th>DEPARTMENT</th>
                    <th>REGISTRATION DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((student) => (
                      <tr key={student.id}>
                        <td>
                          <strong>STU-{student.id}</strong>
                        </td>

                        <td>
                          <strong>{student.name}</strong>
                        </td>

                        <td>{student.email}</td>
                        <td>{student.phone}</td>
                        <td>{student.course}</td>

                        <td>
                          <span className="department">
                            {student.department}
                          </span>
                        </td>

                        <td>{student.registrationDate || "N/A"}</td>

                        <td>
                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(student)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(student.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="empty">
                        <div className="empty-icon">👨‍🎓</div>
                        <h3>No Students Found</h3>
                        <p>Add your first student or adjust your search filter.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Add/Edit Student Form */}
        {showForm && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <div>
                  <h2>
                    {editId !== null ? "Edit Student" : "Add New Student"}
                  </h2>
                  <p>Enter student details below</p>
                </div>

                <button className="close-btn" onClick={resetForm}>
                  ×
                </button>
              </div>

              {error && <div className="form-error">{error}</div>}

              <form onSubmit={handleSubmit}>
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter email address"
                  value={form.email}
                  onChange={handleChange}
                  required
                />

                <label>Phone Number (10 digits)</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter 10-digit phone number"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />

                <label>Course</label>
                <input
                  type="text"
                  name="course"
                  placeholder="Example: B.Tech"
                  value={form.course}
                  onChange={handleChange}
                  required
                />

                <label>Department</label>
                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Department</option>
                  {departmentsList.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>

                <div className="form-buttons">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>

                  <button type="submit" className="save-btn">
                    {editId !== null ? "Update Student" : "Save Student"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <footer>© 2026 StudentHub. All Rights Reserved.</footer>
      </main>
    </div>
  );
}

export default App;