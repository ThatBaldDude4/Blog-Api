import bcrypt from "bcrypt";
import { prisma } from "./lib/prisma.js";
import jwt from "jsonwebtoken";
import "dotenv/config";


const signupController = async (req, res) => {
    const { username, password } = req.body;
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
}

const loginController = async (req, res) => {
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
            comments: true
        }
    });

    return res.status(200).json(posts);
};

const unpublishedPostsController = async (req, res) => {
    const posts = await prisma.post.findMany({
        where: {
            user_id: req.user.id,
            published: false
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
            OR: [
                {user_id: req.user.id},
                {published: true}
            ]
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
            id: postId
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
            id: postId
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

    return res.status(204).json({message: "comment deleted successfully"});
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
                OR: [
                    { published: true},
                    { user_id: req.user.id}
                ]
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

    return res.status(204).json({message: "comment deleted successfully"});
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
                OR: [
                    { published: true},
                    { user_id: req.user.id}
                ]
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
                OR: [
                    { published: true},
                    { user_id: req.user.id}
                ]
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
    if (!requestedUser) { return res.sendStatus(400)};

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
}