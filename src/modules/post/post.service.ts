
import { FriendRequestRepository, PostRepository, UserRepository } from "../../common/repository"
import { cloudService, CloudService } from "../../common/service"
import { HUser } from "../../DB/Model"
import { createPostDto } from "./dto/post.dto"
import { NotFoundException } from "../../common/exception"
import { createOtp } from "../../common/utils"

export class PostService {

    private readonly cloudService: CloudService
    private readonly friendRequestRepository: FriendRequestRepository
    private readonly userRepository: UserRepository
    private readonly postRepository: PostRepository
    constructor() {
        this.cloudService = cloudService
        this.friendRequestRepository = new FriendRequestRepository()
        this.userRepository = new UserRepository()
        this.postRepository = new PostRepository()
    }

    async create({ allowShare, privacy, content, mentions }: createPostDto['body'], user: HUser, files?: Express.Multer.File[]): Promise<any> {

        const folderId = createOtp()

        let attachments: string[] = []
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions.length) {
            throw new NotFoundException("Some of mentioned accounts do not exist!")
        }
        if (files?.length) {
            attachments = await this.cloudService.uploadAssets({ files, path: `Post/${folderId}` })
        }

        const post = await this.postRepository.createOne({
            data: {
                folderId,
                content,
                attachments,
                createdBy: user._id,
                allowShare,
                privacy,
                mentions
            }
        })
        // handle notification for mentioned accounts
        return post
    }

}


export const postService = new PostService()