import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export interface AuthPayload {
 email :string;
 role : "admin" | "user";
}

declare global{
    namespace Express {
        interface Request {
            user?: AuthPayload;
        }
    }
}
export function requireAuth(req:Request, res:Response, next:NextFunction) {
    const token = req.cookies?.access_token
    if(!token) {
        return res.status(401).json({
            status: 401,
            message :"Anda belum login. Silahkan login terlebih dahulu."
        })
    }

    try{
        const secret = process.env.JWT_SECRET
        if(!secret) throw new Error("JWT_SECRET is not defined in environment variables.")
        const decoded = jwt.verify(token, secret) as AuthPayload
        req.user = decoded
        next()
    } catch(err) {
        return res.status(401).json({
            status: 401,
            message :"Token tidak valid. Silahkan login kembali."
        })
    }
}
    export function requireAdmin(req:Request, res:Response, next:NextFunction) {
        if(req.user?.role !== "admin"){
            return(res.status(403).json({
                status: 403,
                message :"Akses ditolak.Anda tidak memiliki akses ke halaman ini."
            }))
        }
        next()
    }

