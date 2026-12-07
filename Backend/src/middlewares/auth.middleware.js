import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError } from "./error.middleware.js";

export const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return next(new AppError("Authentification requise", 401));
        }
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);
        if (!user) {
            return next(new AppError("Utilisateur introuvable", 401));
        }
        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
}       

