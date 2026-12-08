import Secteur from "../models/Secteur"

export const getSecteurs = async(actifOnly) => {
    if(actifOnly === true){
        const filter = {actif: true}
    }else{
        const filter = {}
    }
    const secteur = await Secteur.find(filter).sort({libelle: 1})
}