import { Router } from 'express';
import {
    createSupplier,
    deleteSupplier,
    getSupplier,
    getSuppliers,
    updateSupplier
} from '../controllers/supplierController.js';

const router = Router();

router.get('/', getSuppliers);
router.get('/:suppCode', getSupplier);
router.post('/', createSupplier);
router.put('/:suppCode', updateSupplier);
router.delete('/:suppCode', deleteSupplier);

export default router;
