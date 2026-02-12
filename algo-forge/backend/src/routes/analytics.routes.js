import express from 'express';
import * as analyticsController from '../controllers/analytics.controller.js';

const router = express.Router();

router.get('/trades', analyticsController.getTrades);
router.get('/summary', analyticsController.getAnalytics);

export default router;
