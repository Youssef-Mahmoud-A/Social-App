
import { FriendRequestEnum, logoutEnum } from "../../common/enum"
import { ConflictException, NotFoundException } from "../../common/exception"
import { IFriendRequest, IUser } from "../../common/interface"
import { FriendRequestRepository, UserRepository } from "../../common/repository"
import { CacheService, cacheService, cloudService, CloudService, JwtPayloadType, tokenService, TokenService } from "../../common/service"
import { ACCESS_TOKEN_EXPIRES_IN } from "../../config"
import { HUser } from "../../DB/Model"
import { acceptFriendRequestDto, blockDto, removeFriendDto, sendFriendRequestDto } from "./dto/user.dto"

export class UserService {

    private readonly tokenService: TokenService
    private readonly cacheService: CacheService
    private readonly cloudService: CloudService
    private readonly friendRequestRepository: FriendRequestRepository
    private readonly userRepository: UserRepository
    constructor() {
        this.tokenService = tokenService
        this.cacheService = cacheService
        this.cloudService = cloudService
        this.friendRequestRepository = new FriendRequestRepository()
        this.userRepository = new UserRepository()
    }
    async profileImage({ ContentType, OriginalName }: { ContentType: string, OriginalName: string }, user: HUser): Promise<string> {
        const oldImage = user.image
        const { Key, url } = await this.cloudService.createPreSignedUploadAssetLink({
            OriginalName,
            ContentType,
            path: `User/${user._id.toString()}/profile`
        })
        // user.image = Key as string
        // await user.save();
        return url
    }
    // async profileImage(file: Express.Multer.File, user: HUser): Promise<IUser> {
    //     const oldImage = user.image
    //     const { Key } = await this.cloudService.uploadLargeAsset({
    //         file,
    //         path: `User/${user._id.toString()}/profile`
    //     })
    //     user.image = Key as string
    //     await user.save();
    //     if (oldImage?.length) {
    //         await this.cloudService.deleteAsset({ Key: oldImage })
    //     }
    //     await this.cloudService.deleteFolderByPrefix({ Prefix: `User/${user._id.toHexString}` })
    //     return user.toJSON()
    // }

    async profileCoverImages(files: Express.Multer.File[], user: HUser): Promise<IUser> {
        const oldCover = user.coverImage || []
        user.coverImage = await this.cloudService.uploadAssets({
            files,
            path: `User/${user._id.toString()}/profile/cover`
        })
        await user.save();
        if (oldCover?.length) {
            await this.cloudService.deleteAssets({ Keys: oldCover })
        }
        return user.toJSON()
    }

    async rotateToken(payload: JwtPayloadType, user: HUser, issuer: string) {
        const accessExpiresIn = (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000
        const currentTime = Date.now() + (5 * 60000)
        if (currentTime < accessExpiresIn) {
            throw new ConflictException("Can't create new login credentials before access token expires")
        }
        const data = await this.tokenService.createLoginCredentials({ user, issuer })
        await this.tokenService.createRevokeToken({ payload })
        return data
    }

    async logout(payload: JwtPayloadType, user: HUser, { action = logoutEnum.DEVICE }: { action: logoutEnum }) {
        switch (action) {
            case logoutEnum.ALL:
                user.changeCredentialsTime = new Date()
                await user.save()
                await this.cacheService.del({
                    key: await this.cacheService.keys({
                        prefix: this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub })
                    })
                })
                break;
            default:
                await this.tokenService.createRevokeToken({ payload });
                break;
        }
    }

    async sendFriendRequest({ receiverId, note }: sendFriendRequestDto, user: HUser): Promise<IFriendRequest> {
        if (user._id.equals(receiverId)) {
            throw new ConflictException("Cannot send a friend request to yourself!!")
        }

        if (user.blocked.some((id) => id.toString() == receiverId.toLowerCase())) {
            throw new ConflictException("Cannot send a friend request to a blocked user!!")
        }
        const receiver = await this.userRepository.findOne({
            filter: { _id: receiverId }
        })
        if (!receiver) {
            throw new NotFoundException("User is not found!")
        }
        if (receiver.blocked.some((id) => id.toString() == user._id.toString())) {
            throw new ConflictException("Cannot send a friend request to a user who blocked you!!")
        }
        const checkRequestDuplicate = await this.friendRequestRepository.findOne({
            filter: {
                senderId: { $in: [user._id, receiverId] },
                receiverId: { $in: [user._id, receiverId] }
            }
        })
        if (checkRequestDuplicate) {
            throw new ConflictException("Request already exist!")
        }

        const request = await this.friendRequestRepository.create({
            data: {
                senderId: user._id,
                receiverId: receiver._id,
                note
            }
        })

        return request.toJSON()
    }

    async acceptFriendRequest({ friendRequestId }: acceptFriendRequestDto, user: HUser): Promise<IFriendRequest> {
        const request = await this.friendRequestRepository.findOneAndUpdate({
            filter: {
                _id: friendRequestId,
                status: FriendRequestEnum.PENDING,
                receiverId: user._id
            },
            update: {
                status: FriendRequestEnum.ACCEPTED
            }
        })
        if (!request) {
            throw new NotFoundException("Invalid request")
        }
        await Promise.all([
            this.userRepository.updateOne({
                filter: { _id: request.senderId },
                update: {
                    $addToSet: { friends: request.receiverId }
                }
            }),
            this.userRepository.updateOne({
                filter: { _id: request.receiverId },
                update: {
                    $addToSet: { friends: request.senderId }
                }
            })
        ])
        return request.toJSON()
    }

    async cancelFriendRequest({ friendRequestId }: acceptFriendRequestDto, user: HUser): Promise<IFriendRequest> {
        const request = await this.friendRequestRepository.findOneAndDelete({
            filter: {
                _id: friendRequestId,
                status: FriendRequestEnum.PENDING,
                $or: [{ senderId: user._id }, { receiverId: user._id }]
            }
        })
        if (!request) {
            throw new NotFoundException("Invalid request")
        }
        return request.toJSON()
    }

    async removeFriend({ friendId }: removeFriendDto, user: HUser): Promise<void> {
        const unfriend = await this.userRepository.findOneAndUpdate({
            filter: {
                _id: user._id,
                friends: friendId
            }, update: {
                $pull: { friends: friendId }
            }
        })
        if (!unfriend) {
            throw new NotFoundException("User is not in your friend list!")
        }
        await Promise.all([
            this.userRepository.updateOne({
                filter: {
                    _id: friendId,
                    friends: user._id
                }, update: {
                    $pull: { friends: user._id }
                }
            }),
            this.friendRequestRepository.findOneAndDelete({
                filter: {
                    status: FriendRequestEnum.ACCEPTED,
                    senderId: { $in: [user._id, friendId] },
                    receiverId: { $in: [user._id, friendId] }
                }
            })
        ])
    }

    async block({ blockId }: blockDto, user: HUser): Promise<void> {
        if (user._id.equals(blockId)) {
            throw new ConflictException("Cannot block yourself!!")
        }
        const findUser = await this.userRepository.findOne({
            filter: {
                _id: blockId,
            }
        })
        if (!findUser) { throw new NotFoundException("Invalid User!") }
        const blockUser = await this.userRepository.findOneAndUpdate({
            filter: {
                _id: user.id,
                blocked: { $nin: [blockId] }
            },
            update: {
                $addToSet: { blocked: blockId },
                $pull: { friends: blockId }
            }
        })
        if (!blockUser) { throw new ConflictException("User is already blocked!!") }
        await Promise.all([
            this.userRepository.findOneAndUpdate({
                filter: {
                    _id: blockId
                },
                update: {
                    $pull: { friends: user._id.toString() }
                }
            }),
            this.friendRequestRepository.findOneAndDelete({
                filter: {
                    senderId: { $in: [user._id, blockId] },
                    receiverId: { $in: [user._id, blockId] }
                }
            })
        ])
    }
}

export const userService = new UserService()