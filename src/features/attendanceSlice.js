
import {
  createSlice,
  createAsyncThunk,
  createSelector
} from "@reduxjs/toolkit";

const getRecordKey = (record) =>
  `${record.studentId}-${record.date}-${record.subject}`;

export const saveAttendance = createAsyncThunk(
  "attendance/saveAttendance",
  async (records) => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    return records;
  }
);

const initialState = {
  records: [],
  loading: false,
  error: null
};

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,

  reducers: {
    clearAttendanceError: (state) => {
      state.error = null;
    }
  },

  extraReducers: (builder) => {
    builder
      .addCase(saveAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(saveAttendance.fulfilled, (state, action) => {
        state.loading = false;

        action.payload.forEach((record) => {
          const key = getRecordKey(record);

          const existingIndex = state.records.findIndex(
            (item) => getRecordKey(item) === key
          );

          if (existingIndex !== -1) {
            state.records[existingIndex] = record;
          } else {
            state.records.push(record);
          }
        });
      })

      .addCase(saveAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.error.message || "Unable to save attendance.";
      });
  }
});

export const { clearAttendanceError } = attendanceSlice.actions;

export const selectAttendanceRecords = (state) =>
  state.attendance.records;

export const selectAttendanceLoading = (state) =>
  state.attendance.loading;

export const selectAttendanceError = (state) =>
  state.attendance.error;

export const selectAttendanceSummary = createSelector(
  [selectAttendanceRecords],
  (records) => {
    const summary = {
      total: records.length,
      present: 0,
      absent: 0,
      late: 0,
      official: 0
    };

    records.forEach((record) => {
      if (record.status === "P") summary.present++;
      if (record.status === "A") summary.absent++;
      if (record.status === "L") summary.late++;
      if (record.status === "E") summary.official++;
    });

    summary.attendancePercentage =
      summary.total === 0
        ? 0
        : Math.round(
            ((summary.present +
              summary.late +
              summary.official) /
              summary.total) *
              100
          );

    return summary;
  }
);

export const selectMonthlyAttendance = createSelector(
  [selectAttendanceRecords],
  (records) => {
    const months = {};

    records.forEach((record) => {
      const month = record.date.slice(0, 7);

      if (!months[month]) {
        months[month] = {
          month,
          present: 0,
          absent: 0,
          late: 0,
          official: 0,
          total: 0
        };
      }

      months[month].total++;

      if (record.status === "P") months[month].present++;
      if (record.status === "A") months[month].absent++;
      if (record.status === "L") months[month].late++;
      if (record.status === "E") months[month].official++;
    });

    return Object.values(months).sort((a, b) =>
      a.month.localeCompare(b.month)
    );
  }
);

export default attendanceSlice.reducer;
