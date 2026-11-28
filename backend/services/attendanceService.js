import * as attendanceModel from '../models/Attendance.js';
import * as userModel       from '../models/User.js';
import pool                 from '../db.js';

// ==========================================
// HELPER: GET work_start FROM SETTINGS
// ==========================================
const getWorkStart = async () => {
    const [rows] = await pool.query(
        `SELECT setting_value FROM settings WHERE setting_key = 'work_start' LIMIT 1`
    );
    return rows.length > 0 ? rows[0].setting_value : '08:00:00';
};

// ==========================================
// HELPER: COMPUTE late_minutes AND status
// ==========================================
const computeLate = (time_in, work_start) => {
    const timeInDate = new Date(time_in);
    const [hours, minutes, seconds] = work_start.split(':').map(Number);
    const workStartDate = new Date(timeInDate);
    workStartDate.setHours(hours, minutes, seconds, 0);
    const diffMs = timeInDate - workStartDate;
    if (diffMs <= 0) return { status: 'on_time', late_minutes: 0 };
    return { status: 'late', late_minutes: Math.ceil(diffMs / 60000) };
};

// ==========================================
// FETCH ALL ATTENDANCE
// ==========================================
export const fetchAllAttendance = async () => {
    return await attendanceModel.fetchAll();
};

// ==========================================
// FETCH ATTENDANCE BY EMPLOYEE
// ==========================================
export const fetchAttendanceByEmployee = async (user_id) => {
    const employee = await userModel.findById(user_id);
    if (employee.length === 0) throw new Error('Employee not found.');
    return await attendanceModel.fetchByUserId(user_id);
};

// ==========================================
// FETCH ONE ATTENDANCE RECORD
// ==========================================
export const fetchAttendanceById = async (id) => {
    const rows = await attendanceModel.findById(id);
    if (rows.length === 0) throw new Error('Attendance record not found.');
    return rows[0];
};

// ==========================================
// CREATE ATTENDANCE RECORD
// ==========================================
export const createAttendance = async (data) => {
    const { user_id, work_date, time_in, time_out } = data;

    if (!user_id || !work_date || !time_in)
        throw new Error('user_id, work_date, and time_in are required.');

    const employee = await userModel.findById(user_id);
    if (employee.length === 0) throw new Error('Employee not found.');

    const existing = await attendanceModel.findByUserAndDate(user_id, work_date);
    if (existing.length > 0)
        throw new Error('An attendance record already exists for this employee on this date.');

    const work_start = await getWorkStart();
    const { status, late_minutes } = computeLate(time_in, work_start);

    return await attendanceModel.insert({
        user_id:      Number(user_id),
        work_date,
        time_in,
        time_out:     time_out ?? null,
        status,
        late_minutes
    });
};

// ==========================================
// UPDATE ATTENDANCE RECORD
// ==========================================
export const updateAttendance = async (id, data) => {
    const { time_in, time_out } = data;
    if (!time_in) throw new Error('time_in is required.');

    const existing = await attendanceModel.findById(id);
    if (existing.length === 0) throw new Error('Attendance record not found.');

    const work_start = await getWorkStart();
    const { status, late_minutes } = computeLate(time_in, work_start);

    return await attendanceModel.update({
        id:           Number(id),
        time_in,
        time_out:     time_out ?? null,
        status,
        late_minutes
    });
};

// ==========================================
// DELETE ATTENDANCE RECORD
// ==========================================
export const deleteAttendance = async (id) => {
    const existing = await attendanceModel.findById(id);
    if (existing.length === 0) throw new Error('Attendance record not found.');
    return await attendanceModel.remove(id);
};
