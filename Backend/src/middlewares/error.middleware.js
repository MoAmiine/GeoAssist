export class AppError extends Error {

    constructor(message, statusCode = 500) {
        super(message)
        this.statusCode = statusCode
    }
}


export const errorHandler = (err, req, res, next) => {
    if (err.name === "ValidationError" || err.name === "CastError") {
        return res.status(400).json({ message: err.message });
    }

    if (err.code === 11000) {
        return res.status(409).json({ message: "Donnée déjà existante" });
    }

    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
        return res.status(401).json({ message: "Session invalide ou expirée" });
    }

    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        message: err.message || "Erreur interne du serveur",
    });
}