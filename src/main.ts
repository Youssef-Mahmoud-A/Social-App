import express from 'express'
import { authenticationController, userController } from './modules';
import { globalErrorHandling } from './middleware';
import { ORIGINS, PORT } from './config';
import { bootstrapDB } from './DB/connection.db';
import cors from 'cors'


const app: express.Application = express()

var corsOptions = {
    origin: function (origin:string, callback:Function) {
        if (!ORIGINS.includes(origin)) {
            callback(new Error("Unauthorized CROSS ORIGIN!!", { cause: { status: 401 } }), ORIGINS)
        } else {
            callback(null, ORIGINS)
        }
    }
}


app.use(cors(), express.json())
bootstrapDB(app, PORT)

app.all("/", (req: express.Request, res: express.Response, next: express.NextFunction): void => {
    res.status(200).json({ message: "Done" })
})

app.use("/auth", authenticationController)
app.use("/user", userController)
app.use(globalErrorHandling)
// sendEmail({subject:EmailSubjectEnum.CONFIRM_EMAIL, to:["youniesmahmoud8@gmail.com"], html:"Testing"})

