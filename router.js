import { Router } from "express";
import {
    signupController,
    loginController
} from "./controller.js";
import authenticateToken from "./utils/middleware/authenticateToken.js";
import {
    userAuthValidation,
    newCommentsValidation,
    newPostsValidation,
    validate
} from "./utils/middleware/validation.js";

const router = Router();

// user access
router.post("/login", validate(userAuthValidation), loginController);

router.post("/sign-up", validate(userAuthValidation), signupController)

router.post("/logout", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

// routes for post(s)
router.get("/posts", authenticateToken, (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.get("/posts/:id", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.post("/posts", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.put("/posts/:id", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.delete("/posts/:id", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});


// routes for comments
router.get("/posts/:id/comments", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.post("/posts/:id/comment", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});
router.delete("/posts/:id/comment", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});


// routes for likes
router.post("/comments/:id/likes", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.delete("/comment/:id/likes", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.post("/posts/:id/likes", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.delete("/posts/:id/likes", (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

export default router;