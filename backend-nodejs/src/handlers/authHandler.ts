import { Request, Response } from "express"
import { verifyAdminLogin } from "../services/authService.js"

export async function loginHandler(req: Request, res: Response) {
const {email, password} = req.body as {email?:string, password?:string}
if(!email || !password) {
    return res.status(400).json({
        status: 400,
        message :"Email dan kata sandi harus diisi."
    })
}
try{
const token = await verifyAdminLogin(email,password)
res.cookie("access_token" ,token ,{
    httpOnly:true,
    secure:process.env.NODE_ENV === "production",
    sameSite:"lax",
    maxAge : 24 *60 *60 *1000
})
return res.json({
    status : 200,
    message : "Selamat anda berhasil login.",
    data : {email, role : "admin"}
})
}catch(err){
    const message =  err instanceof Error ? err.message : "Login gagal"
return res.status(401).json({
    status : 401,
    message
    })
}
}

export function logoutHandler(_req:Request, res: Response) {
    res.clearCookie("access_token")
    return res.status(200).json({
        status:200,
        message: "logout Berhasil."
    })
}

export function meHandler(req:Request, res:Response) {
    return res.status(200).json({
        status :200,
        data :req.user
    })
}
