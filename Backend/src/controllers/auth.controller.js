import { AppError } from "../middlewares/error.middleware"
import * as authService from "../services/auth.service"

export const login = async (req, res, next) => {
    try{
    const email = req.body.email
    const password = req.body.password
    if(!email || !password){
        throw new AppError("Identifiants invalides", 400)
    }
    const result = await authService.login(email, password)
    return res.status(200).json({result})
}catch(err){
    next(err)
}
}

export const me = (req, res, next) => {
    if(req.user){
        res.status(200).json({user: req.user})
    }else{
        throw new AppError("Vous etes pas identifie", 401)
    }
}