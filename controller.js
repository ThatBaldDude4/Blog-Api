import bcrypt from "bcrypt";
import { prisma } from "./lib/prisma.js";
import "dotenv/config";
import issueTokens from "./utils/auth/issueTokens.js";
import generateAccessToken from "./utils/auth/generateAccessToken.js";
import hashToken from "./utils/helperFunctions/hashToken.js";
import jwt from "jsonwebtoken";

const refreshCookieOptions = {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 24 * 7
}


const signupController = async (req, res) => {
    console.log("user attempted signin")
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            username,
            password_hash: hashedPassword
        }
    });

    const { accessToken, refreshToken } = await issueTokens(user);

    res.cookie("refreshToken", refreshToken, {
        ...refreshCookieOptions
    });
    return res.status(201).json({ accessToken });
}

const loginController = async (req, res) => {
    const { username, password } = req.body;

    const user = await prisma.user.findUnique({
        where: {
            username
        }
    });

    if (!user) {
        return res.status(401).json({
            message: "User doesn't exist"
        });
    };

    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) {
        return res.status(401).json({
            message: "Incorrect Password"
        })
    };

    const { accessToken, refreshToken } = await issueTokens(user);
    
    res.cookie("refreshToken", refreshToken, {
        ...refreshCookieOptions
    });
    return res.status(200).json({ accessToken })
}

const logoutController = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
        await prisma.token.deleteMany({
            where: {
                token_hash: hashToken(refreshToken)
            }
        });
    };

    res.clearCookie("refreshToken", {
        httpOnly: true,
        sameSite: "lax"
    });

    res.sendStatus(200);
}

const newPostController = async (req, res) => {
    const { title, text } = req.body;

    const post = await prisma.post.create({
        data: {
            title,
            text,
            user_id: req.user.id
        }
    })

    res.status(201).json(post)
}

const allPostController = async (req, res) => {
    const posts = await prisma.post.findMany({
        where: {
            published: true
        },
        include: {
            author: {
                select: {
                    id: true,
                    username: true
                }
            },
            comments: {
                select: {
                    id: true,
                    user_id: true
                }
            },
            _count: {
                select: {
                    likes: true
                }
            }
        }
    });
    return res.status(200).json(posts);
};

const unpublishedPostsController = async (req, res) => {
    const posts = await prisma.post.findMany({
        where: {
            user_id: req.user.id,
            published: false
        },
        include: {
            comments: true
        }
    });

    return res.status(200).json(posts);
}

const updatePublication = async (req, res) => {
    const postId = Number(req.params.id);
    const { published } = req.body

    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ message: "Invalid post id" });
    };

    if (typeof published !== "boolean") {
        return res.status(400).json({ message: "Invalid publication status" });
    }

    const post = await prisma.post.update({
        where: {
            id: postId,
            user_id: req.user.id
        },
        data: {
            published: published,
            published_at: published ? new Date() : null
        }
    });

    return res.status(200).json(post);
}

const singlePostController = async (req, res) => {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ message: "Invalid post id" });
    }

    const post = await prisma.post.findUnique({
        where: {
            id: postId,
            published: true
        },
        include: {
            author: {
                select: {
                    id: true,
                    username: true
                }
            },
            _count: {
                select: {
                    likes: true
                }
            }
        }
    });
    if (!post) {
        return res.status(404).json({ message: "No post found"})
    }

    return res.status(200).json(post);
}

const updatePost = async (req, res) => {
    const { title, text } = req.body;
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ message: "Invalid post id" });
    }

    const updatedPost = await prisma.post.update({
        where: {
            id: postId,
            user_id: req.user.id
        },
        data: {
            title,
            text
        }
    });

    return res.status(200).json(updatedPost);
};

const likePost = async (req, res) => {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ message: "Invalid post id" });
    }

    await prisma.post.update({
        where: {
            id: postId,
            published: true
        },
        data: {
            likes: {
                connect: {
                    id: req.user.id
                }
            }
        }
    });

    return res.sendStatus(204);
}

const unlikePost = async (req, res) => {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ message: "Invalid post id" });
    }

    await prisma.post.update({
        where: {
            id: postId,
            published: true
        },
        data: {
            likes: {
                disconnect: {
                    id: req.user.id
                }
            }
        }
    });

    return res.sendStatus(204);
}

const deletePost = async (req, res) => {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ message: "Invalid post id" });
    };

    await prisma.post.delete({
        where: {
            id: postId,
            user_id: req.user.id
        }
    })

    return res.status(200).json({message: "Post deleted successfully"});
}

const newCommentController = async (req, res) => {
    const postId = Number(req.params.id);
    const { text } = req.body;
    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ message: "Invalid post id" });
    }

    const comment = await prisma.comment.create({
        data: {
            text,
            post: {
                connect: {
                    id: postId,
                    OR: [
                        { published: true },
                        { user_id: req.user.id }
                    ]
                }
            },
            author: {
                connect: {
                    id: req.user.id
                }
            }
        },
        include: {
            author: {
                select: {
                    id: true,
                    username: true
                }
            }
        }
    });

    return res.status(201).json(comment);
}

const allPostComments = async (req, res) => {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ message: "Invalid post id" });
    }

    const comments = await prisma.comment.findMany({
        where: {
            post_id: postId,
            post: {
                published: true
            }
        },
        include: {
            author: {
                select: {
                    id: true,
                    username: true
                }
            },
            _count: {
                select: {
                    likes: true
                }
            }
        }
    });

    return res.status(200).json(comments);
};

const deleteComment = async (req, res) => {
    const commentId = Number(req.params.id);
    if (!Number.isInteger(commentId) || commentId <= 0) {
        return res.status(400).json({ message: "Invalid comment id" });
    }

    await prisma.comment.delete({
        where: {
            id: commentId,
            user_id: req.user.id
        }
    });

    return res.status(200).json({message: "comment deleted successfully"});
}

const likeComment = async (req, res) => {
    const commentId = Number(req.params.id);
    if (!Number.isInteger(commentId) || commentId <= 0) {
        return res.status(400).json({ message: "Invalid comment id" });
    };

    await prisma.comment.update({
        where: {
            id: commentId,
            post: {
                published: true
            }
        },
        data: {
            likes: {
                connect: {
                    id: req.user.id
                }
            }
        }
    });

    res.sendStatus(204);
};

const unlikeComment = async (req, res) => {
    const commentId = Number(req.params.id);
    if (!Number.isInteger(commentId) || commentId <= 0) {
        return res.status(400).json({ message: "Invalid comment id" });
    };

    await prisma.comment.update({
        where: {
            id: commentId,
            post: {
                published: true
            }
        },
        data: {
            likes: {
                disconnect: {
                    id: req.user.id
                }
            }
        }
    });

    res.sendStatus(204);
}

const getSelf = async (req, res) => {
    const user = await prisma.user.findUnique({
        where: {
            id: req.user.id
        },
        select: {
            username: true,
            is_author: true,
            id: true,
            liked_posts: {
                select: {
                    id: true
                }
            },
            liked_comments: {
                select: {
                    id: true
                }
            }
        }
    });
    if (!user) { return res.status(404).json({ message: "user not found"})};

    return res.status(200).json(user);
};

const userController = async (req, res) => {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({ message: "Invalid user id" });
    };

    const user = await prisma.user.findUnique({
        where: {
            id: userId
        },
        select: {
            username: true,
            is_author: true
        }
    });
    if (!user) { return res.status(404).json({ message: "User not found" })};

    return res.status(200).json(user);
}

const deleteUser = async (req, res) => {
    const { username, password } = req.body;
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({ message: "Invalid user id" });
    };
    if (userId !== req.user.id) {
        return res.status(403).json({message: "user does not match"})
    };

    const requestedUser = await prisma.user.findUnique({
        where: {
            username,
            id: userId
        },
        select: {
            password_hash: true
        }
    });
    if (!requestedUser) { return res.status(401).json({message: "invalid user"})};

    const match = await bcrypt.compare(password, requestedUser.password_hash);

    if (!match) {
        return res.status(403).json({message: "Invalid password"});
    };

    await prisma.user.delete({
        where: {
            id: req.user.id,
            username
        }
    });

    return res.status(200).json({message: "User deleted successfully"});
};


const refreshTokenController = async (req, res) => {
    const { refreshToken } = req.cookies;
    if (!refreshToken) return res.status(401).json({message: "invalid rt"});

    try {
        jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET)
    } catch {
        return res.status(401).json({message: "invalid rt not found"});
    };

    const stored = await prisma.token.findUnique({
        where: {
            token_hash: hashToken(refreshToken)
        },
        include: {
            user: {
                select: {
                    id: true,
                    username: true
                }
            }
        }
    });
    if (!stored) return res.status(401).json({message: "t not found"});

    const accessToken = generateAccessToken(stored.user);
    return res.json({ accessToken });
};

export {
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
    unlikeComment,
    likeComment,
    likePost,
    unlikePost,
    getSelf,
    userController,
    deleteUser,
    unpublishedPostsController,
    updatePublication,
    refreshTokenController,
    logoutController
}