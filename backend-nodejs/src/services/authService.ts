import  jwt  from 'jsonwebtoken';
import bcrypt from "bcrypt"
import type { AuthPayload } from "../middlewares/authMiddleware.js"

export async function verifyAdminLogin(email:string, password:string):Promise<string> {
    const adminEmail = process.env.ADMIN_EMAIL
    const adminHash = process.env.ADMIN_PASSWORD
    if(!adminEmail ||!adminHash || email !== adminEmail) {
        throw new Error("Email atau kata sandi salah.")
    }
    const isMatch =   bcrypt.compare(password, adminHash)
    if(!isMatch) throw new Error("Email atau kata sandi salah.")

    const payload:AuthPayload = { email,role: "admin"}
    const token = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "1h" })
    return token
}
