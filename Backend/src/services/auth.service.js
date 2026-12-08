import { AppError } from "../middlewares/error.middleware.js"
import User from "../models/User"
import jwt from "jsonwebtoken"

export const login = async (email, password) => {
    const Email = email.trim().toLowerCase()
    const user = await User.findOne({ email: Email }).select("+password")
    if (!user || !(await User.compare(password))) {
        throw new AppError("Identifiants invalides", 401)
    }
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN
    })
    return { token, user: { id: user._id, nom: user.nom, email: user.email, role: user.role, disponible: user.disponible } }
}
