import { Router } from 'express';
import authRoutes from './auth-routes';
import companyRoutes from './company-routes';
import { getCompanyCategories } from './company-category-routes';

const router = Router();

router.get('/login.html', (_req, res) => {
  res.redirect('/auth.html');
});

router.get('/register.html', (_req, res) => {
  res.redirect('/auth.html');
});

router.get('/company-setup.html', (_req, res) => {
  res.redirect('/auth.html');
});

router.use('/auth', authRoutes);
router.use('/companies', companyRoutes);
router.get('/company-categories', getCompanyCategories);

router.get('/', (_req, res) => {
  res.json({
    name: 'Arfoonex API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth',
      companies: '/api/companies',
      'company-categories': '/api/company-categories'
    }
  });
});

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
