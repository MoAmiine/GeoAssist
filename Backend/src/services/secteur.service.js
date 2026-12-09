import Secteur from "../models/Secteur.js"

export const getSecteurs = async (actifOnly) => {
    const filter = actifOnly ? { actif: true } : {}
    return await Secteur.find(filter).sort({ libelle: 1 })
}