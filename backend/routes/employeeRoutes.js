import express from 'express';
import {
    getMyToday,
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee
} from '../controllers/employeeController.js';

const router = express.Router();

// NOTE: /my-today must come before /:id so it is not treated as an id param
router.get('/my-today', getMyToday);

// GET  /api/employee
router.get('/',     getAllEmployees);
// GET  /api/employee/:id
router.get('/:id',  getEmployeeById);
// POST /api/employee
router.post('/',    createEmployee);
// PUT  /api/employee/:id
router.put('/:id',  updateEmployee);
// DELETE /api/employee/:id
router.delete('/:id', deleteEmployee);

export default router;
