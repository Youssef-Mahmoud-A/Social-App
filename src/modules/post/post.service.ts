
import { FriendRequestRepository, PostRepository, UserRepository } from "../../common/repository"
import { cloudService, CloudService } from "../../common/service"
import { HUser } from "../../DB/Model"
import { createPostDto, deletePostDto, getPostDto, updatePostDto } from "./dto/post.dto"
import { NotFoundException } from "../../common/exception"
import { createOtp } from "../../common/utils"
import { IPost } from "../../common/interface"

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

    async create({ allowShare, privacy, content, mentions }: createPostDto['body'], user: HUser, files?: Express.Multer.File[]): Promise<IPost> {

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
        // need to handle notification for mentioned accounts //
        return post
    }

    async updatePost({ allowShare, privacy, content, mentions }: updatePostDto['body'], { postId }: updatePostDto['params'], user: HUser, files?: Express.Multer.File[]): Promise<IPost> {


        const post = await this.postRepository.findOne({
            filter: {
                _id: postId, createdBy: user._id
            }
        })
        if (!post) {
            throw new NotFoundException("Invalid post to update!")
        }

        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions.length) {
            throw new NotFoundException("Some of mentioned accounts do not exist!")
        }

        let attachments: string[] | undefined
        if (files?.length) {
            attachments = await this.cloudService.uploadAssets({ files, path: `Post/${post.folderId}` })
        }

        const updatedPost = await this.postRepository.findOneAndUpdate({
            filter: {
                _id: postId, createdBy: user._id
            },
            update: {
                allowShare,
                privacy,
                content,
                mentions,
                attachments,
            }
        })
        if (!updatedPost) {
            throw new NotFoundException("Invalid post to update!")
        }
        if (attachments && post.attachments?.length) {
            try {
                await this.cloudService.deleteAssets({ Keys: post.attachments })
            } catch (error) {
                console.log("Failed to delete old post images", post.attachments, error);
            }
        }
        // need to handle notification for mentioned accounts //
        return updatedPost
    }

    async getPosts(user: HUser): Promise<IPost[]> {
        return await this.postRepository.find({
            filter: { createdBy: user._id },
            options: { sort: { createdAt: -1 } }
        })
    }

    async getPost({ postId }: getPostDto, user: HUser): Promise<IPost> {
        const post = await this.postRepository.findOne({
            filter: { _id: postId, createdBy: user._id }
        })
        if (!post) {
            throw new NotFoundException("Invalid post!")
        }
        return post
    }

    async deletePost({ postId }: deletePostDto, user: HUser): Promise<void> {
        const post = await this.postRepository.findOneAndDelete({
            filter: { _id: postId, createdBy: user._id }
        })
        if (!post) {
            throw new NotFoundException("Invalid post to delete!")
        }
        if (post.attachments?.length) {
            await this.cloudService.deleteAssets({ Keys: post.attachments })
        }
    }

}


export const postService = new PostService()