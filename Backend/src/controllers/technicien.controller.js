import * as technicienService from "../services/technicien.service.js";

export const updatePosition = async (req, res, next) => {
  try {
    const result = await technicienService.updatePosition(
      req.user._id,
      req.body.location
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const updateDisponibilite = async (req, res, next) => {
  try {
    const result = await technicienService.updateDisponibilite(
      req.user._id,
      req.body.disponible
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};