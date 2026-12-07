import { AppError } from "./error.middleware.js";

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError("Accès interdit pour ce rôle", 403));
    }
    next();
  };
};