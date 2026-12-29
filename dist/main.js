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
const node_util_1 = require("node:util");
const node_stream_1 = require("node:stream");
const service_1 = require("./common/service");
const graphql_1 = require("./modules/graphql");
const express_2 = require("graphql-http/lib/use/express");
const s3ResponsePipe = (0, node_util_1.promisify)(node_stream_1.pipeline);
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
app.use("/assets", express_1.default.static("./assets"));
app.all("/graphql", (0, express_2.createHandler)({ schema: graphql_1.schema }));
app.get("/sayHi", (req, res, next) => {
    return res.json({ message: "welcome" });
});
(0, connection_db_1.bootstrapDB)(app, config_1.PORT);
app.get("/uploads/pre-signed/*path", async (req, res, next) => {
    const Key = req.params.path.join("/");
    const { download = 'fasle', filename = req.params.path.pop() } = req.query;
    const url = await service_1.cloudService.createPreSignedFetchAssetLink({ Key });
    return res.status(200).json({ message: "Done", url });
});
app.get("/uploads/*path", async (req, res, next) => {
    const Key = req.params.path.join("/");
    const { download = 'fasle', filename = req.params.path.pop() } = req.query;
    const { Body } = await service_1.cloudService.getAsset({ Key });
    res.set("Cross-Origin-Resource-Policy", "cross-origin");
    if (download == 'true') {
        res.setHeader("content-disposition", `attachment; filename="${filename}`);
    }
    return await s3ResponsePipe(Body, res);
});
app.all("/", async (req, res, next) => {
    return res.status(200).json({ message: "Done" });
});
app.post("/send-notification", async (req, res, next) => {
    const token = req.body.token;
    await service_1.notificationService.sendNotification({
        token,
        notification: {
            title: "testing",
            body: "testingBody"
        }
    });
    return res.status(200).json({ message: "Done" });
});
app.use("/auth", modules_1.authenticationController);
app.use("/user", modules_1.userController);
app.use("/post", modules_1.postController);
app.use(middleware_1.globalErrorHandling);
