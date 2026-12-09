import { AppError } from "../middlewares/error.middleware.js";
import Secteur from "../models/Secteur.js";
import Site from "../models/Site.js";
import Intervention from "../models/Intervention.js"

export const getClientSites = async (clientId) => {
    const sites = await Site.find({ client: clientId }).populate("secteur", "code libelle actif").sort({ createdAt: -1 })
    return sites
}

export const createSite = async (clientId, data) => {
    const { nom, adresse, secteur, location } = data
    const secteurDoc = await Secteur.findById(secteur)
    if (!secteurDoc) {
        throw new AppError("Secteur introuvable", 404)
    }
    if (!secteurDoc.actif) {
        throw new AppError("Impossible d'utiliser un secteur inactif", 400)
    }
    return await Site.create({ nom, adresse, secteur, location, client: clientId })
}

export const updateSite = async (siteId, clientId, data) => {
    const site = await Site.findById(siteId)
    if (!site) {
        throw new AppError('Site introuvable', 404)
    }
    if (site.client.toString() !== clientId.toString()) {
        throw new AppError("Accès interdit à ce site", 403)
    }
    const isFrozen = await Intervention.exists({ site: site._id })
    if (isFrozen && (data.location !== undefined || (data.secteur !== undefined && data.secteur !== site.secteur.toString()))) {
        throw new AppError("position et secteur non modifiables après le 1er signalement", 409)
    }
    if (data.secteur !== undefined) {
        const secteurActif = await Secteur.findOne({ _id: data.secteur, actif: true });
        if (!secteurActif) {
            throw new AppError("Secteur introuvable ou inactif", 400);
        }
        site.secteur = data.secteur;
    }

    if (data.nom !== undefined) site.nom = data.nom;
    if (data.adresse !== undefined) site.adresse = data.adresse;
    if (data.location !== undefined) site.location = data.location;

    await site.save();
    return site;
}