import { Router } from 'express';
import { swaggerSpec } from '../config/swagger';
import { adminRouter } from './admin.routes';
import { authRouter } from './auth.routes';
import { dashboardRouter } from './dashboard.routes';
import exportRouter from './export.routes';
import { publicRouter } from './public.routes';
import { salesRouter } from './sales.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'SYNT SHIPPING API is healthy',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
  });
});

router.get('/docs.json', (_req, res) => {
  res.status(200).json(swaggerSpec);
});

router.get('/docs', (req, res) => {
  const specUrl = `${req.baseUrl}/docs.json`;
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; style-src 'self' 'unsafe-inline' https://unpkg.com; script-src 'self' 'unsafe-inline' https://unpkg.com; img-src 'self' data: https://unpkg.com;"
  );
  res.type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SYNT SHIPPING API Docs</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js"></script>
    <script>
      window.onload = function () {
        SwaggerUIBundle({
          url: ${JSON.stringify(specUrl)},
          dom_id: '#swagger-ui',
          persistAuthorization: true,
          presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
          layout: 'StandaloneLayout',
        });
      };
    </script>
  </body>
</html>`);
});

router.use('/public', publicRouter);
router.use('/auth', authRouter);
router.use('/sales', salesRouter);
router.use('/export', exportRouter);
router.use('/dashboard', dashboardRouter);
router.use('/admin', adminRouter);

export { router as apiRouter };
