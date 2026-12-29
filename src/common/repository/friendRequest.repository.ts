import { friendRequestModel } from "../../DB/Model";
import { IFriendRequest } from "../interface";
import { DatabaseRepository } from "./base.repository";

export class FriendRequestRepository extends DatabaseRepository<IFriendRequest> {
    constructor() {
        super(friendRequestModel)
    }
}