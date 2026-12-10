import * as statistiqueService from "../services/statistique.service.js"

export const getStatsSecteurs = async (req, res, next) => {
    try {
        const { dateDebut, dateFin } = req.query
        const stats = await statistiqueService.getStatsBySecteur(req.user._id, {
            dateDebut,
            dateFin
        })
        res.status(200).json(stats)
    } catch (err) {
        next(err)
    }
}