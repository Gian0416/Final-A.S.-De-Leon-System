import express from 'express';
import {
    getMyToday,
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee
} from '../controllers/employeeController.js';
import {
    setPin,
    verifyPin,
    pinStatus
} from '../controllers/pinController.js';

const router = express.Router();

// NOTE: named routes must come before /:id
router.get('/my-today',    getMyToday);
router.get('/pin-status',  pinStatus);
router.post('/set-pin',    setPin);
router.post('/verify-pin', verifyPin);

router.get('/',      getAllEmployees);
router.get('/:id',   getEmployeeById);
router.post('/',     createEmployee);
router.put('/:id',   updateEmployee);
router.delete('/:id', deleteEmployee);

export default router;
