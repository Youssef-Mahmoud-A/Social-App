import express from 'express'
import { authenticationController, postController, userController } from './modules';
import { globalErrorHandling } from './middleware';
import { ORIGINS, PORT } from './config';
import { bootstrapDB } from './DB/connection.db';
import cors from 'cors'
import { promisify } from 'node:util'
import { pipeline } from 'node:stream'
import { cloudService, notificationService } from './common/service';
import { schema } from './modules/graphql';
import { createHandler } from 'graphql-http/lib/use/express';


const s3ResponsePipe = promisify(pipeline)

const app: express.Application = express()

var corsOptions = {
    origin: function (origin: string, callback: Function) {
        if (!ORIGINS.includes(origin)) {
            callback(new Error("Unauthorized CROSS ORIGIN!!", { cause: { status: 401 } }), ORIGINS)
        } else {
            callback(null, ORIGINS)
        }
    }
}


app.use(cors(), express.json())
app.use("/assets", express.static("./assets"))

app.all("/graphql", createHandler({ schema: schema }))

app.get("/sayHi", (req: express.Request, res: express.Response, next: express.NextFunction): express.Response => {
    return res.json({ message: "welcome" })
})

bootstrapDB(app, PORT)
app.get("/uploads/pre-signed/*path", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const Key = (req.params.path as string[]).join("/")
    const { download = 'fasle', filename = (req.params.path as string[]).pop() } = req.query as { download?: 'true' | 'false', filename?: string }
    const url = await cloudService.createPreSignedFetchAssetLink({ Key })
    return res.status(200).json({ message: "Done", url })
})
app.get("/uploads/*path", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const Key = (req.params.path as string[]).join("/")
    const { download = 'fasle', filename = (req.params.path as string[]).pop() } = req.query as { download?: 'true' | 'false', filename?: string }
    const { Body } = await cloudService.getAsset({ Key })
    res.set("Cross-Origin-Resource-Policy", "cross-origin");
    if (download == 'true') {
        res.setHeader("content-disposition", `attachment; filename="${filename}`)
    }
    return await s3ResponsePipe(Body as NodeJS.ReadableStream, res)
})
app.all("/", async (req: express.Request, res: express.Response, next: express.NextFunction): Promise<express.Response> => {
    return res.status(200).json({ message: "Done" })
})

app.post("/send-notification", async (req: express.Request, res: express.Response, next: express.NextFunction): Promise<express.Response> => {
    const token = req.body.token
    await notificationService.sendNotification({
        token,
        notification: {
            title: "testing",
            body: "testingBody"
        }
    })
    return res.status(200).json({ message: "Done" })
})

app.use("/auth", authenticationController)
app.use("/user", userController)
app.use("/post", postController)
app.use(globalErrorHandling)