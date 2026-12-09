import { AppError } from "../middlewares/error.middleware";
import Secteur from "../models/Secteur";
import Site from "../models/Site";

export const getClientSites = async (clientId) => {
    const sites = await Site.find({ client: clientId }).populate("secteur", "code libelle actif").sort({ createdAt: -1 })
    return sites
}

export const createSite = async (clientId, data) => {
    const { nom, adresse, secteur, location } = data
    const secteurDoc = Secteur.findById(secteur)
    if (!secteurDoc) {
        throw new AppError("Secteur introuvable", 404)
    }
    if(!secteurDoc.actif){
        throw new AppError("Impossible d'utiliser un secteur inactif", 400)
    }
    Site.create({ nom, adresse, secteur, location, client: clientId })
}

export const updateSite = async(siteId, clientId, data) => {
    const site = await Site.findById(siteId)
    if(!site){
        throw new AppError('Site introuvable', 404)
    }
    if (site.client.toString() !== clientId.toString()){
        throw new AppError("Accès interdit à ce site", 403)
    }
    const isFrozen = await Intervention.exists({ site: site._id })
    if(isFrozen && (data.location !== undefined || (data.secteur !== undefined && data.secteur !== site.secteur.toString()))){
        throw new AppError("position et secteur non modifiables après le 1er signalement", 409)
    }
    const secteurIsActive = await Secteur.findOne(data.secteur).$where({actif: true})
    if(!secteurIsActive){
        throw new AppError("Secteur n'est pas actif", 400)
    }
    site = {
        nom: data.nom, 
        adresse: data.adresse,
        client: data.client,
        secteur: data.secteur,
        location: data.location,
    }
    await site.save()
    return site
}