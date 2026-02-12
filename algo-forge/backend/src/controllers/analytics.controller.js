import * as analyticsService from '../services/analytics.service.js';

export const getTrades = async (req, res, next) => {
  try {
    const trades = await analyticsService.getTrades(req.user.uid, req.query);
    res.json(trades);
  } catch (error) {
    next(error);
  }
};

export const getAnalytics = async (req, res, next) => {
  try {
    const analytics = await analyticsService.getAnalytics(req.user.uid);
    res.json(analytics);
  } catch (error) {
    next(error);
  }
};
