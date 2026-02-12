import express from 'express';
import * as deploymentController from '../controllers/deployment.controller.js';

const router = express.Router();

router.post('/', deploymentController.deploy);
router.post('/:deploymentId/stop', deploymentController.stop);
router.get('/', deploymentController.list);

export default router;
