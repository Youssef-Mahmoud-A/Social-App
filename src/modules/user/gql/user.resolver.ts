import { userService, UserService } from "../user.service"
//GQL controller

export class UserResolver {
    private userService: UserService
    constructor() {
        this.userService = userService
    }

    welcome = (parent: unknown, args: { name: string }, ctx: any) => {
        // authentication and authorization
        // validation
        return args.name
    }
}

export const userResolver = new UserResolver()