import express from "express";
import router from "./router.js";
import cors from "cors";
import "dotenv/config";
import cookieParser from "cookie-parser";

// initialize app and setup request parsing
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// enable cors
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))

app.use(cookieParser());

app.get("/", (req, res) => {
    return res.json({
        name: "Blog API",
        version: "1.0.0",
        resources: {
            posts: "/posts",
            users: "/users"
        }
    }); 
});
 
app.use(router);

app.use((err, req, res, next) => {
    if (err.code === "P2002") {
        return res.status(409).json({
            message: "Record already exists"
        });
    }

    if (err.code === "P2003") {
        return res.status(409).json({
            message: "Foreign key constraint violation"
        });
    }

    if (err.code === "P2025") {
        return res.status(404).json({
            message: "Record not found"
        });
    }

    console.error(err);

    return res.status(500).json({
        message: "Internal server error"
    });
});


app.listen(process.env.PORT, "0.0.0.0", (err) => {
    if (err) {
        throw err;
    };
    console.log(`App listening on port ${process.env.PORT}`);
});