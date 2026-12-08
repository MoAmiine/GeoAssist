import { AppError } from "../middlewares/error.middleware"

export const validateCoordinates = (coords) => {
    if(!Array.isArray(coords) || coords.length !== 2) return false
    const [lng, lat] = coords
    if(!Number.isFinite(lng) || !Number.isFinite(lat)) return false
    if(lng < -180 || lng > 180 || lat < -90 || lat > 90) return false

    return true
}