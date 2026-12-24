"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadMiddleware = void 0;
const exception_1 = require("../common/exception");
const multer_1 = require("../common/utils/multer");
const uploadMiddleware = ({ isRequired = true, multerMiddleware, customPath = "general", validation }) => {
    return (req, res, next) => {
        multerMiddleware(req, res, async (error) => {
            if (error) {
                next(new Error(error.message, { cause: { status: 400 } }));
                return;
            }
            try {
                const hasFiles = req.file || (req.files && Object.keys(req.files).length);
                if (isRequired && !hasFiles) {
                    next(new exception_1.BadRequestException("File cannot be empty!!!"));
                    return;
                }
                await (0, multer_1.processMulterUpload)({ customPath, validation, req });
                next();
            }
            catch (error) {
                next(new Error(error.message, { cause: { status: 400 } }));
            }
        });
    };
};
exports.uploadMiddleware = uploadMiddleware;
