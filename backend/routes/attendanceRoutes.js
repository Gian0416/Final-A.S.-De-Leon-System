import express from 'express';
import {
    getAllAttendance,
    getAttendanceByEmployee,
    getAttendanceById,
    createAttendance,
    updateAttendance,
    deleteAttendance
} from '../controllers/attendanceController.js';

const router = express.Router();

// NOTE: /employee/:user_id must come before /:id
router.get('/employee/:user_id', getAttendanceByEmployee);
router.get('/',                  getAllAttendance);
router.get('/:id',               getAttendanceById);
router.post('/',                 createAttendance);
router.put('/:id',               updateAttendance);
router.delete('/:id',            deleteAttendance);

export default router;
