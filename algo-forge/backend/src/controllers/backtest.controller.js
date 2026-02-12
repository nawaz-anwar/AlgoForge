import * as backtestService from '../services/backtestEngine.service.js';

export const runBacktest = async (req, res, next) => {
  try {
    const result = await backtestService.runBacktest(req.user.uid, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
