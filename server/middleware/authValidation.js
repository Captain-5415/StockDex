
const { body, validationResult } = require("express-validator");

const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed.",
            errors: errors.array().map((error) => ({
                field: error.path,
                message: error.msg,
            })),
        });
    }

    next();
};

const registerValidation = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required.")
        .isLength({ min: 2, max: 50 })
        .withMessage("Name must contain between 2 and 50 characters."),

    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required.")
        .isEmail()
        .withMessage("Please provide a valid email address.")
        .normalizeEmail(),

    body("phone")
        .trim()
        .notEmpty()
        .withMessage("Phone number is required.")
        .matches(/^\+?[1-9]\d{7,14}$/)
        .withMessage("Please provide a valid phone number."),

    body("password")
        .isString()
        .withMessage("Password must be a string.")
        .isLength({ min: 8, max: 128 })
        .withMessage("Password must contain between 8 and 128 characters."),

    body("role")
        .trim()
        .notEmpty()
        .withMessage("Role is required.")
        .isIn(["manager", "staff"])
        .withMessage("Role must be either manager or staff."),

    handleValidationErrors,
];

const loginValidation = [
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required.")
        .isEmail()
        .withMessage("Please provide a valid email address.")
        .normalizeEmail(),

    body("password")
        .isString()
        .withMessage("Password is required.")
        .notEmpty()
        .withMessage("Password cannot be empty."),

    handleValidationErrors,
];

module.exports = {
    registerValidation,
    loginValidation,
};
