import bcrypt from "bcrypt";
import { prisma } from "./lib/prisma.js";
import jwt from "jsonwebtoken";
import "dotenv/config";

const signupController = [
    // add validation here for username and password
    async (req, res) => {
        const { username, password } = req.body;

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            const user = await prisma.user.create({
                data: {
                    username,
                    password_hash: hashedPassword
                }
            })

            return res.status(201).json({
                message: "User created successfully"
            });

        }catch(err) {
            if (err.code = "P2002") {
                return res.status(409).json({
                    message: "Username already exists"
                });
            }
            throw err;
        }
    }
];

const loginController = [
    // form validation here
    
    async (req, res) => {
        const { username, password } = req.body;

        const user = await prisma.user.findUnique({
            where: {
                username
            }
        });

        if (!user) {
            return res.status(409).json({
                message: "User doesn't exist"
            });
        };

        const match = await bcrypt.compare(password, user.password_hash);

        if (!match) {
            return res.status(409).json({
                message: "Incorrect Password"
            })
        };

        const accessToken = jwt.sign(
            {
                id: user.id,
                username: user.username
            }, 
            process.env.TOKEN_SECRET_KEY,
            { expiresIn: "1h"}
        );

        return res.json({
            accessToken: accessToken
        })
    }
]

export {
    signupController,
    loginController
}