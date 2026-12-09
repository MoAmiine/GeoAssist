import * as secteurService from "../services/secteur.service.js"

export const getAll = async(req, res, next) => {
    try{
    const actifOnly = req.query.actif === "true"
    const secteurs = await secteurService.getSecteurs(actifOnly)
    return res.status(200).json(secteurs)
    }catch(err){
        next(err)
    }
}