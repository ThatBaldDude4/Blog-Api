import { body, validationResult } from "express-validator";

const newPostsValidation = [
    body("title")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Title is required."),
    body("text")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Post text is required."),
];

const newCommentsValidation = [
    body("text")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Comment text is required."),
];

const userAuthValidation = [
    body("username")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Username is required."),
    body("password")
        .isString()
        .bail()
        .notEmpty()
        .withMessage("Password is required.")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters long."),
];

const validate = (validationChain) => {
    return [
        ...validationChain,
        (req, res, next) => {
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array()
                });
            }

            next();
        }
    ];
};

export { newPostsValidation, newCommentsValidation, userAuthValidation, validate };