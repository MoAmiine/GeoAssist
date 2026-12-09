import * as interventionService from "../services/intervention.service.js"

export const create = async (req, res, next) => {
    try {
        const intervention = await interventionService.createIntervention(req.user._id, req.body)
        return res.status(201).json(intervention)
    } catch (err) {
        next(err)
    }
}

export const getAll = async (req, res, next) => {
    try{
    const { statut, secteur } = req.query
    const interventions = await interventionService.getInterventions(req.user, {
        statut,
        secteur,
    });
    res.status(200).json(interventions);
} catch (err) {
    next(err);
}
}

export const getById = async (req, res, next) => {
  try {
    const intervention = await interventionService.getInterventionById(
      req.user,
      req.params.id
    );
    res.status(200).json(intervention);
  } catch (err) {
    next(err);
  }
};

export const addNote = async (req, res, next) => {
  try {
    const intervention = await interventionService.ecrireNotes(
      req.user,
      req.params.id,
      req.body.texte
    );
    res.status(201).json(intervention);
  } catch (err) {
    next(err);
  }
};