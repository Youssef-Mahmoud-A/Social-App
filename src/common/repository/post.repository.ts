import { IPost } from "../interface";
import { PostModel } from "../../DB/Model";
import { DatabaseRepository } from "./base.repository";

export class PostRepository extends DatabaseRepository<IPost> {
    constructor() {
        super(PostModel)
    }
}