import * as siteService from "../services/site.service.js";

export const getMySites = async (req, res, next) => {
  try {
    const sites = await siteService.getClientSites(req.user._id);
    res.status(200).json(sites);
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const site = await siteService.createSite(req.user._id, req.body);
    res.status(201).json(site);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const site = await siteService.updateSite(req.params.id, req.user._id, req.body);
    res.status(200).json(site);
  } catch (err) {
    next(err);
  }
};