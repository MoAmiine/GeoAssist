import mongoose from "mongoose"
import { AppError } from "../middlewares/error.middleware.js"
import Intervention from "../models/Intervention.js"

export const getStatsBySecteur = async (clientId, { dateDebut, dateFin }) => {
    const match = { client: new mongoose.Types.ObjectId(clientId) }

    if (dateDebut || dateFin) {
        const createdAt = {}
        if (dateDebut) {
            const start = new Date(dateDebut)
            if (isNaN(start.getTime())) throw new AppError("dateDebut invalide", 400)
            createdAt.$gte = start
        }
        if (dateFin) {
            const end = new Date(dateFin)
            if (isNaN(end.getTime())) throw new AppError("dateFin invalide", 400)
            if (typeof dateFin === "string" && dateFin.length === 10) {
                end.setUTCHours(23, 59, 59, 999)
            }
            createdAt.$lte = end
        }
        if (createdAt.$gte && createdAt.$lte && createdAt.$gte > createdAt.$lte) {
            throw new AppError("dateDebut doit être antérieure à dateFin", 400)
        }
        match.createdAt = createdAt
    }

    return await Intervention.aggregate([
        { $match: match },
        {
            $group: {
                _id: "$secteur",
                total: { $sum: 1 },
                terminees: {
                    $sum: { $cond: [{ $eq: ["$statut", "terminee"] }, 1, 0] }
                },
                delaiMoyenMinutes: {
                    $avg: {
                        $cond: [
                            { $and: [{ $eq: ["$statut", "terminee"] }, { $ne: ["$closedAt", null] }] },
                            { $divide: [{ $subtract: ["$closedAt", "$createdAt"] }, 60000] },
                            null
                        ]
                    }
                }
            }
        },
        { $lookup: { from: "secteurs", localField: "_id", foreignField: "_id", as: "secteurDoc" } },
        { $unwind: "$secteurDoc" },
        {
            $project: {
                _id: 0,
                secteurId: "$_id",
                code: "$secteurDoc.code",
                libelle: "$secteurDoc.libelle",
                actif: "$secteurDoc.actif",
                total: 1,
                terminees: 1,
                delaiMoyenMinutes: {
                    $cond: [
                        { $ne: ["$delaiMoyenMinutes", null] },
                        { $round: ["$delaiMoyenMinutes", 1] },
                        null
                    ]
                }
            }
        },
        { $sort: { libelle: 1 } }
    ])
}