import { Router } from 'express';
import { CompanyController } from '../controllers/company-controller';
import { authenticate, sanitizeInput } from '../middleware';

const router = Router();
const companyController = new CompanyController();

router.use(authenticate);
router.use(sanitizeInput);

router.post('/', companyController.create);
router.get('/:id', companyController.getById);

export default router;
