import { Router } from "express";
import {
    signupController,
    loginController,
    newPostController,
    allPostController,
    singlePostController,
    newCommentController,
    allPostComments,
    deleteComment,
    deletePost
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
router.get("/posts", authenticateToken, allPostController);

router.get("/posts/:id", authenticateToken , singlePostController);

router.post("/posts", validate(newPostsValidation), authenticateToken , newPostController);

router.patch("/posts/:id", validate(newPostsValidation), authenticateToken ,(req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.delete("/posts/:id", authenticateToken , deletePost);


// routes for comments
router.get("/posts/:id/comments", authenticateToken , allPostComments);

router.post("/posts/:id/comments", validate(newCommentsValidation) , authenticateToken , newCommentController);

router.delete("/comments/:id", authenticateToken ,deleteComment);


// routes for likes
router.post("/comments/:id/likes", authenticateToken , (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.delete("/comments/:id/likes", authenticateToken , (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.post("/posts/:id/likes", authenticateToken , (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

router.delete("/posts/:id/likes", authenticateToken , (req, res) => {
    return res.status(501).json({
        message: "Not implemented"
    });
});

export default router;