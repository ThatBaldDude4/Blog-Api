import jwt from "jsonwebtoken";

export default function generateAccessToken(user) {
    const accessToken = jwt.sign(
        {
            id: user.id,
            username: user.username
        }, 
        process.env.TOKEN_SECRET_KEY,
        { expiresIn: "10s"}
    );

    return accessToken;
}