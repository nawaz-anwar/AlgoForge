import * as deploymentService from '../services/deployment.service.js';

export const deploy = async (req, res, next) => {
  try {
    const result = await deploymentService.createDeployment(req.user.uid, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const stop = async (req, res, next) => {
  try {
    const result = await deploymentService.stopDeployment(req.user.uid, req.params.deploymentId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const list = async (req, res, next) => {
  try {
    const deployments = await deploymentService.getDeployments(req.user.uid);
    res.json(deployments);
  } catch (error) {
    next(error);
  }
};
