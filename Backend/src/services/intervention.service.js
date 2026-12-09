import { AppError } from "../middlewares/error.middleware";
import Intervention from "../models/Intervention";
import Secteur from "../models/Secteur";
import Site from "../models/Site";
import User from "../models/User";

export const createIntervention = async (clientId, data) => {
    const { titre, description, site } = data
    site = await Site.findOne({ id: data._id })
    if (!site) {
        throw new AppError('site introuvable', 404)
    }
    if (site.client.toSting() !== clientId.toSting()) {
        throw new AppError('Accès interdit à ce site', 403)
    }
    const secteurActif = await Secteur.findOne({ id: data._id, actif: true })
    if (!secteurActif) {
        throw new AppError('Secteur inactif', 400)
    }
    const location = site.location
    const secteur = site.secteur

    return await Intervention.create({
        titre,
        description,
        client: clientId,
        site,
        secteur,
        location,
        statut: "a_prendre_en_charge",
        historique: [{ statut: "a_prendre_en_charge", auteur: clientId, date: new Date() }]
    })
}

export const getInterventions = async (user, { statut, secteur }) => {
    const filter = {}

    if (user.role === "client") filter.client = user._id
    else if (user.role === "technicien") filter.technicien = user._id

    if (statut) filter.statut = statut
    if (secteur) filter.secteur = secteur

    return await Intervention.find(filter)
        .populate("site", "nom adresse location")
        .populate("secteur", "code libelle actif")
        .populate("technicien", "nom email")
        .sort({ createdAt: -1 });
}

export const getInterventionById = async (user, id) => {
    const intervention = await Intervention.findOne({ id: id })
        .populate("site", "nom adresse location")
        .populate("secteur", "code libelle actif")
        .populate("client", "nom email")
        .populate("technicien", "nom email")
        .populate("historique.auteur", "nom role")
        .populate("notes.auteur", "nom role");

    if(!intervention) throw new AppError('Intervention introuvable', 404)
    if(user._id !== intervention.client || user._id !== intervention.technicien){
        throw new AppError('Accès interdit', 403)
    }
}

