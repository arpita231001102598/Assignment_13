
import { createSlice, createSelector } from "@reduxjs/toolkit";

const initialState = {
  students: [
    {
      id: 1,
      name: "Aarav Sharma",
      roll: "101",
      department: "Computer Science",
      semester: "Semester 1",
      section: "A",
      email: "aarav@example.com"
    },
    {
      id: 2,
      name: "Ananya Das",
      roll: "102",
      department: "Computer Science",
      semester: "Semester 1",
      section: "A",
      email: "ananya@example.com"
    },
    {
      id: 3,
      name: "Rohan Roy",
      roll: "103",
      department: "Information Technology",
      semester: "Semester 2",
      section: "B",
      email: "rohan@example.com"
    },
    {
      id: 4,
      name: "Priya Sen",
      roll: "104",
      department: "Computer Science",
      semester: "Semester 1",
      section: "A",
      email: "priya@example.com"
    },
    {
      id: 5,
      name: "Arjun Ghosh",
      roll: "105",
      department: "Information Technology",
      semester: "Semester 2",
      section: "B",
      email: "arjun@example.com"
    },
    {
      id: 6,
      name: "Ishita Roy",
      roll: "106",
      department: "Electronics",
      semester: "Semester 3",
      section: "A",
      email: "ishita@example.com"
    },
    {
      id: 7,
      name: "Sayan Mukherjee",
      roll: "107",
      department: "Computer Science",
      semester: "Semester 1",
      section: "B",
      email: "sayan@example.com"
    },
    {
      id: 8,
      name: "Meera Dutta",
      roll: "108",
      department: "Electronics",
      semester: "Semester 3",
      section: "A",
      email: "meera@example.com"
    }
  ],

  search: "",
  departmentFilter: "All",
  semesterFilter: "All",
  sectionFilter: "All"
};

const studentsSlice = createSlice({
  name: "students",
  initialState,

  reducers: {
    addStudent: (state, action) => {
      state.students.push({
        ...action.payload,
        id: Date.now()
      });
    },

    updateStudent: (state, action) => {
      const index = state.students.findIndex(
        (student) => student.id === action.payload.id
      );

      if (index !== -1) {
        state.students[index] = action.payload;
      }
    },

    deleteStudent: (state, action) => {
      state.students = state.students.filter(
        (student) => student.id !== action.payload
      );
    },

    setSearch: (state, action) => {
      state.search = action.payload;
    },

    setDepartmentFilter: (state, action) => {
      state.departmentFilter = action.payload;
    },

    setSemesterFilter: (state, action) => {
      state.semesterFilter = action.payload;
    },

    setSectionFilter: (state, action) => {
      state.sectionFilter = action.payload;
    },

    resetStudentFilters: (state) => {
      state.search = "";
      state.departmentFilter = "All";
      state.semesterFilter = "All";
      state.sectionFilter = "All";
    }
  }
});

export const {
  addStudent,
  updateStudent,
  deleteStudent,
  setSearch,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
  resetStudentFilters
} = studentsSlice.actions;

export const selectAllStudents = (state) =>
  state.students.students;

export const selectStudentFilters = (state) => ({
  search: state.students.search,
  department: state.students.departmentFilter,
  semester: state.students.semesterFilter,
  section: state.students.sectionFilter
});

export const selectFilteredStudents = createSelector(
  [selectAllStudents, selectStudentFilters],
  (students, filters) => {
    return students.filter((student) => {
      const searchMatch =
        student.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        student.roll.toLowerCase().includes(filters.search.toLowerCase()) ||
        student.email.toLowerCase().includes(filters.search.toLowerCase());

      const departmentMatch =
        filters.department === "All" ||
        student.department === filters.department;

      const semesterMatch =
        filters.semester === "All" ||
        student.semester === filters.semester;

      const sectionMatch =
        filters.section === "All" ||
        student.section === filters.section;

      return (
        searchMatch &&
        departmentMatch &&
        semesterMatch &&
        sectionMatch
      );
    });
  }
);

export default studentsSlice.reducer;
