import { AppError } from "../middlewares/error.middleware.js"
import { validateCoordinates } from "../utils/geoValidator.js"
import User from "../models/User.js"

export const updatePosition = async (techId, location) => {
    if(!location || location.type !== "Point" || !validateCoordinates(location.coordinates)){
        throw new AppError('Position invalide', 400)
    }
    const user = await User.findByIdAndUpdate(techId, { location, positionUpdatedAt: new Date() }, { new: true })
    return { location: user.location, positionUpdatedAt: user.positionUpdatedAt }
}

export const updateDisponibilitie = async (techId, disponible) => {
    const user = await User.findByIdAndUpdate(techId, { disponible }, { new: true })
    return { disponible: user.disponible }
}