import { Router } from 'express';
import {
    createUnit,
    deleteUnit,
    getUnit,
    getUnits,
    updateUnit
} from '../controllers/unitController.js';

const router = Router();

router.get('/', getUnits);
router.get('/:unitCode', getUnit);
router.post('/', createUnit);
router.put('/:unitCode', updateUnit);
router.delete('/:unitCode', deleteUnit);

export default router;
