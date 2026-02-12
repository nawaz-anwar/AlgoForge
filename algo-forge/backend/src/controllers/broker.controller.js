import * as brokerService from '../services/broker.service.js';

export const addBroker = async (req, res, next) => {
  try {
    const result = await brokerService.saveBroker(req.user.uid, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const listBrokers = async (req, res, next) => {
  try {
    const brokers = await brokerService.getBrokers(req.user.uid);
    res.json(brokers);
  } catch (error) {
    next(error);
  }
};

export const removeBroker = async (req, res, next) => {
  try {
    const result = await brokerService.deleteBroker(req.user.uid, req.params.brokerId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
