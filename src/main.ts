import express from 'express'
import { authenticationController, userController } from './modules';
import { globalErrorHandling } from './middleware';
import { ORIGINS, PORT } from './config';
import { bootstrapDB } from './DB/connection.db';
import cors from 'cors'
import { HUser, UserModel } from './DB/Model';
import { ProviderEnum } from './common/enum';
import { UserRepository } from './common/repository';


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
bootstrapDB(app, PORT)

app.all("/", (req: express.Request, res: express.Response, next: express.NextFunction): void => {
    res.status(200).json({ message: "Done" })
})

app.use("/auth", authenticationController)
app.use("/user", userController)
app.use(globalErrorHandling)

// async function test() {
//     // const user = new UserModel({
//     //     extra:{name:"Ali"},
//     //     firstName: "Testing",
//     //     lastName: "Hooks",
//     //     email: `${Date.now()}@gmail.com`,
//     //     password: "ay7agamshmohem",
//     //     phone: "012321341023"
//     // })
//     // await user.save()
//     const userModel = new UserRepository();
//     const user = await userModel.findOne({
//         filter: {paranoid:false},
//     }) as HUser
//     console.log(user);
// }

// test()
