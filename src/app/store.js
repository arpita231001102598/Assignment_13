
import { configureStore } from "@reduxjs/toolkit";
import studentsReducer from "../features/studentsSlice";
import attendanceReducer from "../features/attendanceSlice";

const loadState = () => {
  try {
    const saved = localStorage.getItem("attendance-app-state");
    return saved ? JSON.parse(saved) : undefined;
  } catch {
    return undefined;
  }
};

const loggerMiddleware = (store) => (next) => (action) => {
  console.log("Dispatched:", action.type);
  const result = next(action);
  console.log("Updated state:", store.getState());
  return result;
};

const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  try {
    const state = store.getState();

    localStorage.setItem(
      "attendance-app-state",
      JSON.stringify({
        students: state.students,
        attendance: {
          records: state.attendance.records
        }
      })
    );
  } catch (error) {
    console.error("Unable to save application data:", error);
  }

  return result;
};

const store = configureStore({
  reducer: {
    students: studentsReducer,
    attendance: attendanceReducer
  },

  preloadedState: loadState(),

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      loggerMiddleware,
      persistenceMiddleware
    )
});

export default store;
