"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const modules_1 = require("./modules");
const middleware_1 = require("./middleware");
const config_1 = require("./config");
const connection_db_1 = require("./DB/connection.db");
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
var corsOptions = {
    origin: function (origin, callback) {
        if (!config_1.ORIGINS.includes(origin)) {
            callback(new Error("Unauthorized CROSS ORIGIN!!", { cause: { status: 401 } }), config_1.ORIGINS);
        }
        else {
            callback(null, config_1.ORIGINS);
        }
    }
};
app.use((0, cors_1.default)(), express_1.default.json());
(0, connection_db_1.bootstrapDB)(app, config_1.PORT);
app.all("/", (req, res, next) => {
    res.status(200).json({ message: "Done" });
});
app.use("/auth", modules_1.authenticationController);
app.use("/user", modules_1.userController);
app.use(middleware_1.globalErrorHandling);
