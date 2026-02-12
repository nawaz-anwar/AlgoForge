import express from 'express';
import * as brokerController from '../controllers/broker.controller.js';

const router = express.Router();

router.post('/', brokerController.addBroker);
router.get('/', brokerController.listBrokers);
router.delete('/:brokerId', brokerController.removeBroker);

export default router;
