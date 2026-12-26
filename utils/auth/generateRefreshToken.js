import jwt from "jsonwebtoken";

export default function generateRefreshToken(user) {
    const token = jwt.sign(
        {
            id: user.id,
            username: user.username
        }, 
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: "7d"}
    );

    return token;
}