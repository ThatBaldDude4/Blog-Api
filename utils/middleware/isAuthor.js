import { prisma } from "../../lib/prisma.js"

export default async function isAuthor(req, res, next) {
    const user = await prisma.user.findUnique({
        where: {
            id: req.user.id
        },
        select: {
            is_author: true
        }
    });

    if (user?.is_author) {
        return next();
    };

    return res.sendStatus(403);
}