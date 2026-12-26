import generateAccessToken from "./generateAccessToken.js";
import generateRefreshToken from "./generateRefreshToken.js";
import { prisma } from "../../lib/prisma.js";
import hashToken from "../helperFunctions/hashToken.js";

async function issueTokens(user) {
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await prisma.token.create({
        data: {
            token_hash: hashToken(refreshToken),
            user_id: user.id
        }
    });

    return {
        accessToken,
        refreshToken
    }
};

export default issueTokens