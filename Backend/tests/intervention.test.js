import { jest } from "@jest/globals"
import mongoose from "mongoose"
import Intervention from "../src/models/Intervention.js"
import { prendreEnCharge, changerStatut } from "../src/services/intervention.service.js"

describe("Intervention Service - Règles métier", () => {
    const techId = new mongoose.Types.ObjectId()
    const interventionId = new mongoose.Types.ObjectId().toString()
    const validUser = {
        _id: techId,
        disponible: true,
        location: { type: "Point", coordinates: [-7.5898, 33.5731] }
    }

    afterEach(() => {
        jest.restoreAllMocks()
    })

    test("1. Une prise en charge valide prépare statut, technicien et historique", async () => {
        jest.spyOn(Intervention, "exists").mockResolvedValue(null)
        jest.spyOn(Intervention, "aggregate").mockResolvedValue([{ _id: interventionId }])
        const updateSpy = jest.spyOn(Intervention, "findOneAndUpdate").mockResolvedValue({
            _id: interventionId,
            statut: "affectee",
            technicien: techId
        })

        const result = await prendreEnCharge(validUser, interventionId, 10)

        expect(result.statut).toBe("affectee")
        expect(updateSpy).toHaveBeenCalledWith(
            { _id: interventionId, statut: "a_prendre_en_charge" },
            {
                $set: { statut: "affectee", technicien: techId },
                $push: {
                    historique: {
                        statut: "affectee",
                        auteur: techId,
                        date: expect.any(Date)
                    }
                }
            },
            { new: true }
        )
    })

    test.each([
        { label: "indisponible", disponible: false, hasActive: null },
        { label: "déjà occupé", disponible: true, hasActive: { _id: "autre_mission" } }
    ])("2. Un technicien $label ne peut pas prendre une intervention", async ({ disponible, hasActive }) => {
        jest.spyOn(Intervention, "exists").mockResolvedValue(hasActive)
        const user = { ...validUser, disponible }

        await expect(prendreEnCharge(user, interventionId, 10)).rejects.toMatchObject({
            statusCode: 409
        })
    })

    test("3. Le technicien affecté ne peut pas clôturer une intervention encore au statut affectee", async () => {
        jest.spyOn(Intervention, "findById").mockResolvedValue({
            _id: interventionId,
            statut: "affectee",
            technicien: techId
        })

        await expect(changerStatut(validUser, interventionId, "terminee")).rejects.toMatchObject({
            statusCode: 409,
            message: "Transition de statut invalide"
        })
    })
})
