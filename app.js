import express, { application } from "express";
import router from "./router.js";
import "dotenv/config";

// initialize app and setup request parsing
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.json("Home route");
});

app.use(router);

app.listen(process.env.PORT, "0.0.0.0", (err) => {
    if (err) {
        throw err;
    };
    console.log(`App listening on port ${process.env.PORT}`);
});