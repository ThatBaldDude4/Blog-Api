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
    deletePost,
    updatePost,
    likeComment,
    unlikeComment,
    unlikePost,
    likePost,
    getSelf,
    userController,
    deleteUser,
    updatePublication,
    unpublishedPostsController,
    refreshTokenController,
    logoutController
} from "./controller.js";
import authenticateToken from "./utils/middleware/authenticateToken.js";
import {
    userAuthValidation,
    newCommentsValidation,
    newPostsValidation,
    validate
} from "./utils/middleware/validation.js";
import isAuthor from "./utils/middleware/isAuthor.js";

const router = Router();

// user access
router.post("/login", validate(userAuthValidation), loginController);

router.post("/sign-up", validate(userAuthValidation), signupController)

router.post("/logout", logoutController);

// routes for post(s)
router.get("/posts", allPostController);

router.get("/posts/unpublished", authenticateToken, unpublishedPostsController);

router.get("/posts/:id", singlePostController);

router.post("/posts", authenticateToken, isAuthor ,validate(newPostsValidation) , newPostController);

router.patch("/posts/:id", authenticateToken , isAuthor , validate(newPostsValidation), updatePost);

router.patch("/posts/:id/publication", authenticateToken, isAuthor, updatePublication)

router.delete("/posts/:id", authenticateToken , deletePost);


// routes for comments
router.get("/posts/:id/comments", allPostComments);

router.post("/posts/:id/comments", authenticateToken , validate(newCommentsValidation) , newCommentController);

router.delete("/comments/:id", authenticateToken ,deleteComment);


// routes for likes
router.post("/comments/:id/likes", authenticateToken , likeComment);

router.delete("/comments/:id/likes", authenticateToken , unlikeComment);

router.post("/posts/:id/likes", authenticateToken , likePost);

router.delete("/posts/:id/likes", authenticateToken , unlikePost);


// routes for users
router.get("/user/self", authenticateToken, getSelf)

router.get("/user/:id", userController )

router.delete("/user/:id", authenticateToken, validate(userAuthValidation), deleteUser );


// refresh token
router.post("/token", refreshTokenController)

export default router;