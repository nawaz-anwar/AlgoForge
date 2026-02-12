import express from 'express';
import * as backtestController from '../controllers/backtest.controller.js';

const router = express.Router();

router.post('/', backtestController.runBacktest);

export default router;
