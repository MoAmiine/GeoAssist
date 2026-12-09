import { AppError } from "../middlewares/error.middleware.js";
import Intervention from "../models/Intervention.js";
import Secteur from "../models/Secteur.js";
import Site from "../models/Site.js";
import User from "../models/User.js";

export const createIntervention = async (clientId, data) => {
    const { titre, description, site: siteId } = data
    const site = await Site.findOne({ _id: data._id })
    if (!site) {
        throw new AppError('site introuvable', 404)
    }
    if (site.client.toString() !== clientId.toString()) {
        throw new AppError('Accès interdit à ce site', 403)
    }
    const secteurActif = await Secteur.findOne({ _id: site.secteur, actif: true })
    if (!secteurActif) {
        throw new AppError('Secteur inactif', 400)
    }
    const location = site.location
    const secteur = site.secteur

    return await Intervention.create({
        titre,
        description,
        client: clientId,
        site: siteId,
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
    const intervention = await Intervention.findById(id)
        .populate("site", "nom adresse location")
        .populate("secteur", "code libelle actif")
        .populate("client", "nom email")
        .populate("technicien", "nom email")
        .populate("historique.auteur", "nom role")
        .populate("notes.auteur", "nom role");

    if (!intervention) throw new AppError('Intervention introuvable', 404)
    const isClient = user._id.toString() === intervention.client.toString();
    const isTech = user._id.toString() === intervention.technicien.toString();
    if (!isClient && !isTech) {
        throw new AppError('Accès interdit', 403)
    }

    return intervention;
}

export const ecrireNotes = async (user, id, text) => {
    const intervention = await Intervention.findOne({ id: id })
        .populate("client", "nom email")
        .populate("technicien", "nom email")
    if (!intervention) throw new AppError('Intervention introuvable', 404)
    if (user._id !== intervention.client || user._id !== intervention.technicien) {
        throw new AppError('Accès interdit', 403)
    }
    const texte = text.trim()
    if(intervention.statut === "terminee") throw new AppError('notes interdites après clôture', 409)
    if(text.length > 1000 || text.length < 1) throw new AppError('texte invalide', 400)

    intervention.notes.push({texte, auteur: user._id, date: new Date()}) 
    await intervention.save()   
    return intervention;
}