import jwt from "jsonwebtoken";
import crypto from "node:crypto";

export default function generateRefreshToken(user) {
    const token = jwt.sign(
        {
            id: user.id,
            username: user.username
        }, 
        process.env.REFRESH_TOKEN_SECRET,
        { 
            expiresIn: "7d",
            jwtid: crypto.randomUUID()
        }
    );

    return token;
}