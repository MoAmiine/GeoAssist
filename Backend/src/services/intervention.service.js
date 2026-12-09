import { AppError } from "../middlewares/error.middleware";
import Intervention from "../models/Intervention";
import Secteur from "../models/Secteur";
import Site from "../models/Site";

export const createIntervention = async(clientId, data) => {
    const { titre, description, site } = data
    site = Site.findOne({ id: data._id })
    if(!site){
        throw new AppError('site introuvable', 404)
    }     
    if(site.client.toSting() !== clientId.toSting()){
        throw new AppError('Accès interdit à ce site', 403)
    }
    const secteurActif = await Secteur.findOne({id: data._id, actif: true})
    if(!secteurActif){
        throw new AppError('Secteur inactif', 400)
    }
    const location = site.location
    const secteur = site.secteur

    return Intervention.create({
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

