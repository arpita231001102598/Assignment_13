
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  FileBarChart,
  GraduationCap,
  Search,
  Plus,
  Pencil,
  Trash2,
  Download,
  CalendarDays,
  ChevronRight,
  Menu,
  X,
  CheckCircle2,
  Clock3,
  UserX,
  BookOpen,
  Filter,
  RefreshCw,
  ArrowUpRight,
  Mail,
  Hash,
  Layers,
  LogOut,
  Save,
  Activity
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import {
  addStudent,
  updateStudent,
  deleteStudent,
  setSearch,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
  resetStudentFilters,
  selectAllStudents,
  selectFilteredStudents
} from "./features/studentsSlice";

import {
  saveAttendance,
  selectAttendanceRecords,
  selectAttendanceLoading,
  selectAttendanceError,
  selectAttendanceSummary,
  selectMonthlyAttendance
} from "./features/attendanceSlice";

import "./App.css";

const subjects = [
  "Mathematics",
  "Computer Science",
  "Physics",
  "Chemistry",
  "English",
  "Data Science"
];

const departments = [
  "Computer Science",
  "Information Technology",
  "Electronics",
  "Mechanical",
  "Civil"
];

const semesters = [
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6"
];

const statusOptions = [
  { value: "P", label: "Present" },
  { value: "A", label: "Absent" },
  { value: "L", label: "Late" },
  { value: "E", label: "Official Engagement" }
];

const statusLabels = {
  P: "Present",
  A: "Absent",
  L: "Late",
  E: "Official"
};

const today = new Date().toISOString().slice(0, 10);

function formatDate(date) {
  if (!date) return "—";

  return new Date(date + "T00:00:00").toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );
}

function Sidebar({ page, setPage, mobileOpen, setMobileOpen }) {
  const navigation = [
    {
      id: "dashboard",
      label: "Overview",
      icon: LayoutDashboard
    },
    {
      id: "students",
      label: "Students",
      icon: Users
    },
    {
      id: "attendance",
      label: "Attendance",
      icon: ClipboardCheck
    },
    {
      id: "reports",
      label: "Reports",
      icon: FileBarChart
    }
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>

          <div>
            <h2>Attendly<span>.</span></h2>
            <p>STUDENT MANAGEMENT</p>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-heading">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${
                  page === item.id ? "nav-active" : ""
                }`}
                onClick={() => {
                  setPage(item.id);
                  setMobileOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {page === item.id && (
                  <ChevronRight size={16} className="nav-arrow" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">AD</div>

            <div>
              <strong>Administrator</strong>
              <span>Academic Office</span>
            </div>

            <Activity size={17} />
          </div>

          <div className="sidebar-footer">
            <span className="online-dot" />
            System operational
          </div>
        </div>
      </aside>
    </>
  );
}

function Header({ page, setMobileOpen }) {
  const titles = {
    dashboard: ["Dashboard", "Welcome back! Here's your attendance overview."],
    students: ["Student Management", "Manage your student records and information."],
    attendance: ["Attendance", "Record and manage daily student attendance."],
    reports: ["Attendance Reports", "Review attendance performance and export reports."]
  };

  const [title, subtitle] = titles[page];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="menu-button"
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={22} />
        </button>

        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="topbar-right">
        <div className="today-label">
          <CalendarDays size={16} />
          {formatDate(today)}
        </div>

        <div className="top-avatar">AD</div>
      </div>
    </header>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  percentage
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>

        <div className={`stat-icon ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <div className="stat-value">{value}</div>

      <div className="stat-bottom">
        <span>{subtitle}</span>

        {percentage !== undefined && (
          <span className="stat-percentage">
            {percentage}%
          </span>
        )}
      </div>
    </div>
  );
}

function Dashboard({ students, records, summary, monthly }) {
  const chartData = monthly.map((item) => ({
    ...item,
    month: new Date(item.month + "-01").toLocaleDateString(
      "en-US",
      { month: "short" }
    )
  }));

  const pieData = [
    { name: "Present", value: summary.present, color: "#159879" },
    { name: "Absent", value: summary.absent, color: "#ed7777" },
    { name: "Late", value: summary.late, color: "#e8a744" },
    { name: "Official", value: summary.official, color: "#8290dc" }
  ].filter((item) => item.value > 0);

  const recentRecords = [...records]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  return (
    <>
      <div className="welcome-banner">
        <div>
          <span className="welcome-eyebrow">ACADEMIC OVERVIEW</span>
          <h2>Every student. Every day.</h2>
          <p>
            Keep track of student attendance and academic participation
            all in one place.
          </p>
        </div>

        <div className="welcome-decoration">
          <GraduationCap size={90} strokeWidth={1} />
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Students"
          value={students.length}
          subtitle="Registered students"
          icon={Users}
          color="green"
        />

        <StatCard
          title="Present Records"
          value={summary.present}
          subtitle="Marked present"
          icon={CheckCircle2}
          color="blue"
        />

        <StatCard
          title="Absent Records"
          value={summary.absent}
          subtitle="Marked absent"
          icon={UserX}
          color="red"
        />

        <StatCard
          title="Attendance Rate"
          value={`${summary.attendancePercentage}%`}
          subtitle="Overall attendance"
          icon={Activity}
          color="purple"
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <div className="panel-header">
            <div>
              <h3>Monthly Attendance</h3>
              <p>Attendance records by month</p>
            </div>

            <span className="panel-tag">ANALYTICS</span>
          </div>

          {chartData.length > 0 ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} barGap={8}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#edf0ed"
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#8c9694", fontSize: 12 }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#8c9694", fontSize: 12 }}
                  />

                  <Tooltip />

                  <Legend />

                  <Bar
                    dataKey="present"
                    name="Present"
                    fill="#159879"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="absent"
                    name="Absent"
                    fill="#ed7777"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="late"
                    name="Late"
                    fill="#e8a744"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-chart">
              <BarChart size={42} />
              <strong>No attendance data yet</strong>
              <span>Mark attendance to see your monthly analytics.</span>
            </div>
          )}
        </section>

        <section className="panel chart-panel">
          <div className="panel-header">
            <div>
              <h3>Attendance Distribution</h3>
              <p>All recorded attendance</p>
            </div>
          </div>

          {pieData.length > 0 ? (
            <>
              <div className="pie-container">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={92}
                      paddingAngle={4}
                    >
                      {pieData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="pie-summary">
                <strong>{summary.total}</strong>
                <span>Total records</span>
              </div>
            </>
          ) : (
            <div className="empty-chart">
              <Activity size={42} />
              <strong>Nothing to display</strong>
              <span>Your chart will appear after attendance is recorded.</span>
            </div>
          )}
        </section>
      </div>

      <section className="panel recent-panel">
        <div className="panel-header">
          <div>
            <h3>Recent Attendance</h3>
            <p>Latest attendance records</p>
          </div>

          <span className="record-count">
            {records.length} records
          </span>
        </div>

        {recentRecords.length > 0 ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>STUDENT ID</th>
                  <th>STUDENT</th>
                  <th>SUBJECT</th>
                  <th>DATE</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {recentRecords.map((record, index) => (
                  <tr key={index}>
                    <td>#{record.roll}</td>
                    <td>{record.studentName}</td>
                    <td>{record.subject}</td>
                    <td>{formatDate(record.date)}</td>
                    <td>
                      <StatusBadge status={record.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            No attendance records available. Start by marking attendance.
          </div>
        )}
      </section>
    </>
  );
}

function StatusBadge({ status }) {
  const classes = {
    P: "present",
    A: "absent",
    L: "late",
    E: "official"
  };

  return (
    <span className={`status-badge ${classes[status] || ""}`}>
      <span className="status-dot" />
      {statusLabels[status] || status}
    </span>
  );
}

function StudentsPage({ students, dispatch }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const emptyForm = {
    name: "",
    roll: "",
    department: "Computer Science",
    semester: "Semester 1",
    section: "A",
    email: ""
  };

  const [form, setForm] = useState(emptyForm);

  const search = useSelector((state) => state.students.search);
  const department = useSelector(
    (state) => state.students.departmentFilter
  );
  const semester = useSelector(
    (state) => state.students.semesterFilter
  );
  const section = useSelector(
    (state) => state.students.sectionFilter
  );

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (student) => {
    setEditing(student.id);
    setForm({ ...student });
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.roll.trim() || !form.email.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    const duplicate = students.find(
      (student) =>
        student.roll.toLowerCase() === form.roll.trim().toLowerCase() &&
        student.id !== editing
    );

    if (duplicate) {
      alert("This student ID already exists.");
      return;
    }

    if (editing !== null) {
      dispatch(updateStudent({
        ...form,
        id: editing,
        name: form.name.trim(),
        roll: form.roll.trim(),
        email: form.email.trim()
      }));
    } else {
      dispatch(addStudent({
        ...form,
        name: form.name.trim(),
        roll: form.roll.trim(),
        email: form.email.trim()
      }));
    }

    setForm(emptyForm);
    setEditing(null);
    setFormOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      dispatch(deleteStudent(id));
    }
  };

  return (
    <>
      <div className="page-toolbar">
        <div>
          <h2>All Students</h2>
          <p>Manage your institution's student database.</p>
        </div>

        <button className="primary-button" onClick={openAdd}>
          <Plus size={18} />
          Add Student
        </button>
      </div>

      {formOpen && (
        <section className="panel form-panel">
          <div className="panel-header">
            <div>
              <h3>{editing !== null ? "Edit Student" : "Add New Student"}</h3>
              <p>Enter the student information below.</p>
            </div>

            <button
              className="icon-button"
              onClick={() => setFormOpen(false)}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="student-form">
            <label>
              Student Name *
              <input
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Enter full name"
                required
              />
            </label>

            <label>
              Student ID / Roll *
              <input
                value={form.roll}
                onChange={(e) =>
                  setForm({ ...form, roll: e.target.value })
                }
                placeholder="Enter student ID"
                required
              />
            </label>

            <label>
              Department
              <select
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
              >
                {departments.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label>
              Semester
              <select
                value={form.semester}
                onChange={(e) =>
                  setForm({ ...form, semester: e.target.value })
                }
              >
                {semesters.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label>
              Section
              <select
                value={form.section}
                onChange={(e) =>
                  setForm({ ...form, section: e.target.value })
                }
              >
                <option>A</option>
                <option>B</option>
                <option>C</option>
              </select>
            </label>

            <label>
              Email Address *
              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                placeholder="student@example.com"
                required
              />
            </label>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </button>

              <button type="submit" className="primary-button">
                <Save size={17} />
                {editing !== null ? "Update Student" : "Save Student"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="panel filter-panel">
        <div className="filter-title">
          <Filter size={17} />
          <strong>Filter Students</strong>
        </div>

        <div className="filter-grid">
          <div className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => dispatch(setSearch(e.target.value))}
              placeholder="Search name, ID or email..."
            />
          </div>

          <select
            value={department}
            onChange={(e) => dispatch(setDepartmentFilter(e.target.value))}
          >
            <option value="All">All Departments</option>
            {departments.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            value={semester}
            onChange={(e) => dispatch(setSemesterFilter(e.target.value))}
          >
            <option value="All">All Semesters</option>
            {semesters.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            value={section}
            onChange={(e) => dispatch(setSectionFilter(e.target.value))}
          >
            <option value="All">All Sections</option>
            <option>A</option>
            <option>B</option>
            <option>C</option>
          </select>

          <button
            className="reset-button"
            onClick={() => dispatch(resetStudentFilters())}
          >
            <RefreshCw size={15} />
            Reset
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Student Directory</h3>
            <p>Showing {students.length} registered students.</p>
          </div>

          <span className="record-count">{students.length} students</span>
        </div>

        {students.length > 0 ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>STUDENT ID</th>
                  <th>DEPARTMENT</th>
                  <th>SEMESTER</th>
                  <th>SECTION</th>
                  <th>EMAIL</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="student-cell">
                        <div className="student-avatar">
                          {student.name.charAt(0).toUpperCase()}
                        </div>

                        <strong>{student.name}</strong>
                      </div>
                    </td>

                    <td>#{student.roll}</td>
                    <td>{student.department}</td>
                    <td>{student.semester}</td>
                    <td>{student.section}</td>
                    <td>{student.email}</td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          title="Edit student"
                          onClick={() => openEdit(student)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-button"
                          title="Delete student"
                          onClick={() => handleDelete(student.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            No students found. Try changing your filters or add a student.
          </div>
        )}
      </section>
    </>
  );
}

function AttendancePage({
  students,
  records,
  dispatch,
  loading,
  error
}) {
  const [date, setDate] = useState(today);
  const [subject, setSubject] = useState(subjects[0]);
  const [drafts, setDrafts] = useState({});

  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [semesterFilter, setSemesterFilter] = useState("All");
  const [sectionFilter, setSectionFilter] = useState("All");

  useEffect(() => {
    const initialDrafts = {};

    students.forEach((student) => {
      const existing = records.find(
        (record) =>
          record.studentId === student.id &&
          record.date === date &&
          record.subject === subject
      );

      initialDrafts[student.id] = existing?.status || "P";
    });

    setDrafts(initialDrafts);
  }, [date, subject, students, records]);

  const visibleStudents = students.filter((student) => {
    return (
      (departmentFilter === "All" ||
        student.department === departmentFilter) &&
      (semesterFilter === "All" ||
        student.semester === semesterFilter) &&
      (sectionFilter === "All" ||
        student.section === sectionFilter)
    );
  });

  const handleSave = async () => {
    const entries = visibleStudents.map((student) => ({
      studentId: student.id,
      studentName: student.name,
      roll: student.roll,
      department: student.department,
      semester: student.semester,
      section: student.section,
      date,
      subject,
      status: drafts[student.id] || "P"
    }));

    if (entries.length === 0) {
      alert("No students available to mark.");
      return;
    }

    try {
      await dispatch(saveAttendance(entries)).unwrap();
      alert("Attendance saved successfully!");
    } catch (err) {
      alert("Unable to save attendance.");
    }
  };

  const countStatus = (value) =>
    visibleStudents.filter(
      (student) => (drafts[student.id] || "P") === value
    ).length;

  return (
    <>
      <div className="page-toolbar">
        <div>
          <h2>Mark Attendance</h2>
          <p>Record attendance for your selected class.</p>
        </div>

        <span className="live-tag">
          <span className="online-dot" />
          Attendance workspace
        </span>
      </div>

      <section className="panel attendance-selection">
        <div className="panel-header">
          <div>
            <h3>Class Selection</h3>
            <p>Select a date, subject and class details.</p>
          </div>

          <CalendarDays size={22} className="muted-icon" />
        </div>

        <div className="selection-grid">
          <label>
            Attendance Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              max={today}
            />
          </label>

          <label>
            Subject
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            >
              {subjects.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            Department
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              {departments.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            Semester
            <select
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
            >
              <option value="All">All Semesters</option>
              {semesters.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            Section
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
            >
              <option value="All">All Sections</option>
              <option>A</option>
              <option>B</option>
              <option>C</option>
            </select>
          </label>
        </div>
      </section>

      <div className="attendance-summary-grid">
        <div className="mini-stat">
          <Users size={19} />
          <div>
            <span>Total Students</span>
            <strong>{visibleStudents.length}</strong>
          </div>
        </div>

        <div className="mini-stat mini-present">
          <CheckCircle2 size={19} />
          <div>
            <span>Present</span>
            <strong>{countStatus("P")}</strong>
          </div>
        </div>

        <div className="mini-stat mini-absent">
          <UserX size={19} />
          <div>
            <span>Absent</span>
            <strong>{countStatus("A")}</strong>
          </div>
        </div>

        <div className="mini-stat mini-late">
          <Clock3 size={19} />
          <div>
            <span>Late</span>
            <strong>{countStatus("L")}</strong>
          </div>
        </div>

        <div className="mini-stat mini-official">
          <BookOpen size={19} />
          <div>
            <span>Official</span>
            <strong>{countStatus("E")}</strong>
          </div>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Student Attendance Register</h3>
            <p>
              {subject} · {formatDate(date)}
            </p>
          </div>

          <span className="record-count">
            {visibleStudents.length} students
          </span>
        </div>

        {error && <div className="error-message">{error}</div>}

        {visibleStudents.length > 0 ? (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>STUDENT</th>
                    <th>ROLL NO.</th>
                    <th>DEPARTMENT</th>
                    <th>SECTION</th>
                    <th>ATTENDANCE STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="student-cell">
                          <div className="student-avatar">
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                          <strong>{student.name}</strong>
                        </div>
                      </td>

                      <td>#{student.roll}</td>
                      <td>{student.department}</td>
                      <td>{student.section}</td>

                      <td>
                        <select
                          className={`status-select status-${drafts[student.id] || "P"}`}
                          value={drafts[student.id] || "P"}
                          onChange={(e) =>
                            setDrafts({
                              ...drafts,
                              [student.id]: e.target.value
                            })
                          }
                        >
                          {statusOptions.map((option) => (
                            <option
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="attendance-save-row">
              <span>
                Changes are saved centrally through Redux Toolkit.
              </span>

              <button
                className="primary-button"
                onClick={handleSave}
                disabled={loading}
              >
                <Save size={17} />
                {loading ? "Saving..." : "Save Attendance"}
              </button>
            </div>
          </>
        ) : (
          <div className="empty-state">
            No students found for the selected class.
          </div>
        )}
      </section>
    </>
  );
}

function ReportsPage({ students, records, summary, monthly }) {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [selectedStudent, setSelectedStudent] = useState("All");

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const dateMatch =
        (!fromDate || record.date >= fromDate) &&
        (!toDate || record.date <= toDate);

      const subjectMatch =
        selectedSubject === "All" ||
        record.subject === selectedSubject;

      const studentMatch =
        selectedStudent === "All" ||
        String(record.studentId) === selectedStudent;

      return dateMatch && subjectMatch && studentMatch;
    });
  }, [records, fromDate, toDate, selectedSubject, selectedStudent]);

  const reportSummary = useMemo(() => {
    const result = {
      total: filteredRecords.length,
      present: 0,
      absent: 0,
      late: 0,
      official: 0
    };

    filteredRecords.forEach((record) => {
      if (record.status === "P") result.present++;
      if (record.status === "A") result.absent++;
      if (record.status === "L") result.late++;
      if (record.status === "E") result.official++;
    });

    result.percentage =
      result.total === 0
        ? 0
        : Math.round(
            ((result.present + result.late + result.official) /
              result.total) *
              100
          );

    return result;
  }, [filteredRecords]);

  const reportMonthly = useMemo(() => {
    const months = {};

    filteredRecords.forEach((record) => {
      const month = record.date.slice(0, 7);

      if (!months[month]) {
        months[month] = {
          month,
          present: 0,
          absent: 0,
          late: 0,
          official: 0
        };
      }

      if (record.status === "P") months[month].present++;
      if (record.status === "A") months[month].absent++;
      if (record.status === "L") months[month].late++;
      if (record.status === "E") months[month].official++;
    });

    return Object.values(months).sort((a, b) =>
      a.month.localeCompare(b.month)
    );
  }, [filteredRecords]);

  const clearFilters = () => {
    setFromDate("");
    setToDate("");
    setSelectedSubject("All");
    setSelectedStudent("All");
  };

  const exportCSV = () => {
    const headers = [
      "Student Name",
      "Student ID",
      "Department",
      "Semester",
      "Section",
      "Subject",
      "Date",
      "Status"
    ];

    const rows = filteredRecords.map((record) => [
      record.studentName,
      record.roll,
      record.department,
      record.semester,
      record.section,
      record.subject,
      record.date,
      statusLabels[record.status]
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(","))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "attendance-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const chartData = reportMonthly.map((item) => ({
    ...item,
    month: new Date(item.month + "-01").toLocaleDateString(
      "en-US",
      { month: "short", year: "2-digit" }
    )
  }));

  return (
    <>
      <div className="page-toolbar">
        <div>
          <h2>Attendance Reports</h2>
          <p>Analyze, filter and export attendance records.</p>
        </div>

        <button
          className="primary-button"
          onClick={exportCSV}
          disabled={filteredRecords.length === 0}
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      <section className="panel filter-panel">
        <div className="filter-title">
          <Filter size={17} />
          <strong>Report Filters</strong>
        </div>

        <div className="report-filter-grid">
          <label>
            From Date
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </label>

          <label>
            To Date
            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => setToDate(e.target.value)}
            />
          </label>

          <label>
            Subject
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="All">All Subjects</option>
              {subjects.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            Student
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
            >
              <option value="All">All Students</option>
              {students.map((student) => (
                <option
                  key={student.id}
                  value={String(student.id)}
                >
                  {student.name}
                </option>
              ))}
            </select>
          </label>

          <button className="reset-button" onClick={clearFilters}>
            <RefreshCw size={15} />
            Clear Filters
          </button>
        </div>
      </section>

      <div className="stats-grid report-stats">
        <StatCard
          title="Total Records"
          value={reportSummary.total}
          subtitle="Filtered records"
          icon={ClipboardCheck}
          color="blue"
        />

        <StatCard
          title="Present"
          value={reportSummary.present}
          subtitle="Present records"
          icon={CheckCircle2}
          color="green"
        />

        <StatCard
          title="Absent"
          value={reportSummary.absent}
          subtitle="Absent records"
          icon={UserX}
          color="red"
        />

        <StatCard
          title="Attendance Rate"
          value={`${reportSummary.percentage}%`}
          subtitle="Filtered attendance"
          icon={Activity}
          color="purple"
        />
      </div>

      <section className="panel chart-panel">
        <div className="panel-header">
          <div>
            <h3>Attendance Performance</h3>
            <p>Monthly report based on selected filters.</p>
          </div>
        </div>

        {chartData.length > 0 ? (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={290}>
              <BarChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0ed"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip />
                <Legend />

                <Bar
                  dataKey="present"
                  name="Present"
                  fill="#159879"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="absent"
                  name="Absent"
                  fill="#ed7777"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="late"
                  name="Late"
                  fill="#e8a744"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-chart">
            <FileBarChart size={42} />
            <strong>No report data available</strong>
            <span>Try changing your filters or recording attendance.</span>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Detailed Attendance Report</h3>
            <p>{filteredRecords.length} matching records.</p>
          </div>
        </div>

        {filteredRecords.length > 0 ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>STUDENT ID</th>
                  <th>SUBJECT</th>
                  <th>DATE</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record, index) => (
                  <tr key={index}>
                    <td>{record.studentName}</td>
                    <td>#{record.roll}</td>
                    <td>{record.subject}</td>
                    <td>{formatDate(record.date)}</td>
                    <td>
                      <StatusBadge status={record.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            No records match your selected filters.
          </div>
        )}
      </section>

      <div className="threshold-note">
        <Activity size={20} />
        <div>
          <strong>Attendance Threshold: 45%</strong>
          <p>
            Students with attendance below 45% are identified as
            having low attendance. The percentage is calculated
            from recorded attendance entries.
          </p>
        </div>
      </div>
    </>
  );
}

export default function App() {
  const dispatch = useDispatch();

  const allStudents = useSelector(selectAllStudents);
  const filteredStudents = useSelector(selectFilteredStudents);

  const records = useSelector(selectAttendanceRecords);
  const loading = useSelector(selectAttendanceLoading);
  const error = useSelector(selectAttendanceError);
  const summary = useSelector(selectAttendanceSummary);
  const monthly = useSelector(selectMonthlyAttendance);

  const [page, setPage] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        page={page}
        setPage={setPage}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="main-content">
        <Header
          page={page}
          setMobileOpen={setMobileOpen}
        />

        <div className="page-content">
          {page === "dashboard" && (
            <Dashboard
              students={allStudents}
              records={records}
              summary={summary}
              monthly={monthly}
            />
          )}

          {page === "students" && (
            <StudentsPage
              students={filteredStudents}
              dispatch={dispatch}
            />
          )}

          {page === "attendance" && (
            <AttendancePage
              students={allStudents}
              records={records}
              dispatch={dispatch}
              loading={loading}
              error={error}
            />
          )}

          {page === "reports" && (
            <ReportsPage
              students={allStudents}
              records={records}
              summary={summary}
              monthly={monthly}
            />
          )}

          <footer className="app-footer">
            <span>Attendly © 2026</span>
            <span>Student Attendance Management System</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
