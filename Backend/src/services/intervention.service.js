import mongoose from "mongoose"
import { AppError } from "../middlewares/error.middleware.js"
import Intervention from "../models/Intervention.js"
import Secteur from "../models/Secteur.js"
import Site from "../models/Site.js"

export const createIntervention = async (clientId, data) => {
    const { titre, description, site: siteId } = data
    const site = await Site.findById(siteId)
    if (!site) throw new AppError("Site introuvable", 404)
    if (site.client.toString() !== clientId.toString()) {
        throw new AppError("Accès interdit à ce site", 403)
    }
    const secteurActif = await Secteur.findOne({ _id: site.secteur, actif: true })
    if (!secteurActif) throw new AppError("Secteur inactif", 400)

    return await Intervention.create({
        titre,
        description,
        client: clientId,
        site: site._id,
        secteur: site.secteur,
        location: site.location,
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
        .populate("notes.auteur", "nom role")
        .sort({ createdAt: -1 })
}

export const getInterventionById = async (user, id) => {
    const intervention = await Intervention.findById(id)
        .populate("site", "nom adresse location")
        .populate("secteur", "code libelle actif")
        .populate("client", "nom email")
        .populate("technicien", "nom email")
        .populate("historique.auteur", "nom role")
        .populate("notes.auteur", "nom role")

    if (!intervention) throw new AppError("Intervention introuvable", 404)

    const isClient = intervention.client?._id.toString() === user._id.toString()
    const isTech = intervention.technicien?._id.toString() === user._id.toString()
    if (!isClient && !isTech) throw new AppError("Accès interdit", 403)

    return intervention
}

export const ecrireNotes = async (user, id, text) => {
    const intervention = await Intervention.findById(id)
    if (!intervention) throw new AppError("Intervention introuvable", 404)

    const isClient = intervention.client.toString() === user._id.toString()
    const isTech = intervention.technicien?.toString() === user._id.toString()
    if (!isClient && !isTech) throw new AppError("Accès interdit", 403)

    if (intervention.statut === "terminee") {
        throw new AppError("Notes interdites après clôture", 409)
    }

    const texte = typeof text === "string" ? text.trim() : ""
    if (texte.length < 1 || texte.length > 1000) {
        throw new AppError("La note doit contenir entre 1 et 1000 caractères", 400)
    }

    intervention.notes.push({ texte, auteur: user._id, date: new Date() })
    await intervention.save()
    return intervention
}

export const getProches = async (user, rayon) => {
    if (!user.disponible) throw new AppError("Technicien indisponible", 409)
    if (!user.location?.coordinates?.length) throw new AppError("Position non enregistrée", 400)

    const hasActive = await Intervention.exists({
        technicien: user._id,
        statut: { $in: ["affectee", "en_cours"] }
    })
    if (hasActive) throw new AppError("Vous avez déjà une mission active", 409)

    const rayonKm = Number(rayon)
    if (!Number.isFinite(rayonKm) || rayonKm < 0.1 || rayonKm > 50) {
        throw new AppError("Rayon doit être entre 0.1 et 50 km", 400)
    }

    return await Intervention.aggregate([
        {
            $geoNear: {
                near: user.location,
                distanceField: "distanceMeters",
                maxDistance: rayonKm * 1000,
                spherical: true,
                query: { statut: "a_prendre_en_charge" }
            }
        },
        { $limit: 5 },
        { $lookup: { from: "sites", localField: "site", foreignField: "_id", as: "siteDoc" } },
        { $unwind: "$siteDoc" },
        { $lookup: { from: "secteurs", localField: "secteur", foreignField: "_id", as: "secteurDoc" } },
        { $unwind: "$secteurDoc" },
        {
            $project: {
                _id: 1,
                titre: 1,
                site: "$siteDoc.nom",
                secteur: { _id: "$secteurDoc._id", code: "$secteurDoc.code", libelle: "$secteurDoc.libelle" },
                distanceKm: { $round: [{ $divide: ["$distanceMeters", 1000] }, 2] }
            }
        }
    ])
}

export const prendreEnCharge = async (user, id, rayon) => {
    if (!user.disponible) throw new AppError("Technicien indisponible", 409)
    if (!user.location?.coordinates?.length) throw new AppError("Position non enregistrée", 400)

    const hasActive = await Intervention.exists({
        technicien: user._id,
        statut: { $in: ["affectee", "en_cours"] }
    })
    if (hasActive) throw new AppError("Vous avez déjà une mission active", 409)

    const rayonKm = Number(rayon)
    if (!Number.isFinite(rayonKm) || rayonKm < 0.1 || rayonKm > 50) {
        throw new AppError("Rayon doit être entre 0.1 et 50 km", 400)
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError("Identifiant invalide", 400)
    }

    const inRange = await Intervention.aggregate([
        {
            $geoNear: {
                near: user.location,
                distanceField: "distanceMeters",
                maxDistance: rayonKm * 1000,
                spherical: true,
                query: { _id: new mongoose.Types.ObjectId(id) }
            }
        },
        { $limit: 1 }
    ])

    if (inRange.length === 0) {
        const exists = await Intervention.exists({ _id: id })
        if (!exists) throw new AppError("Intervention introuvable", 404)
        throw new AppError("Intervention hors du rayon autorisé", 400)
    }

    const updated = await Intervention.findOneAndUpdate(
        { _id: id, statut: "a_prendre_en_charge" },
        {
            $set: { statut: "affectee", technicien: user._id },
            $push: { historique: { statut: "affectee", auteur: user._id, date: new Date() } }
        },
        { new: true }
    )

    if (!updated) throw new AppError("Intervention déjà prise en charge", 409)
    return updated
}

export const changerStatut = async (user, id, targetStatut) => {
    const intervention = await Intervention.findById(id)
    if (!intervention) throw new AppError("Intervention introuvable", 404)

    if (!intervention.technicien || intervention.technicien.toString() !== user._id.toString()) {
        throw new AppError("Accès interdit à cette mission", 403)
    }

    const allowed = { affectee: "en_cours", en_cours: "terminee" }
    if (allowed[intervention.statut] !== targetStatut) {
        throw new AppError("Transition de statut invalide", 409)
    }

    intervention.statut = targetStatut
    if (targetStatut === "terminee") intervention.closedAt = new Date()
    intervention.historique.push({ statut: targetStatut, auteur: user._id, date: new Date() })

    await intervention.save()
    return intervention
}