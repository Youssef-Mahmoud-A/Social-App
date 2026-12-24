import { CompleteMultipartUploadCommandOutput, DeleteObjectCommand, DeleteObjectCommandOutput, DeleteObjectsCommand, GetObjectCommand, GetObjectCommandOutput, ListObjectsV2Command, ListObjectsV2CommandOutput, ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { APPLICATION_NAME, AWS_ACESS_KEY_ID, AWS_BUCKET_NAME, AWS_REGION, AWS_S3_EXPIRES_IN, AWS_SECRET_ACESS_KEY_ID } from "../../config";
import { randomUUID } from "node:crypto";
import { BadRequestException } from "../exception";
import { Progress, Upload } from "@aws-sdk/lib-storage";
import { Multer } from "multer";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export class CloudService {

    private readonly cloudClient: S3Client
    constructor() {
        this.cloudClient = new S3Client({
            region: AWS_REGION,
            credentials: {
                accessKeyId: AWS_ACESS_KEY_ID,
                secretAccessKey: AWS_SECRET_ACESS_KEY_ID
            }
        })
    }
    private generateKey({ path = "public", file }: { path?: string, file: Express.Multer.File }) {
        console.log(file.originalname);
        return `${APPLICATION_NAME}/${path}/${randomUUID()}_${file.originalname}`
    }

    async uploadAsset({ file, ACL = ObjectCannedACL.private, Bucket = AWS_BUCKET_NAME, path = "public"
    }: {
        Bucket?: string, ACL?: ObjectCannedACL, file: Express.Multer.File, path?: string
    }): Promise<string> {
        const command = new PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file }),
            ACL,
            Body: file.buffer,
            ContentType: file.mimetype
        })
        if (!command.input.Key) {
            throw new BadRequestException("Failed to upload file!")
        }
        await this.cloudClient.send(command)
        return command.input.Key
    }

    async createPreSignedUploadAssetLink({ Bucket = AWS_BUCKET_NAME, path = "public", ContentType, OriginalName, expiresIn = AWS_S3_EXPIRES_IN
    }: {
        Bucket?: string,
        path?: string,
        ContentType: string,
        OriginalName: string
        expiresIn?: number
    }): Promise<{ url: string, Key: string }> {
        const command = new PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file: { originalname: OriginalName } as Express.Multer.File }),
            ContentType
        })
        if (!command.input.Key) {
            throw new BadRequestException("Failed to upload file!")
        }
        const url = await getSignedUrl(this.cloudClient, command, { expiresIn })
        return { url, Key: command.input.Key }
    }

    async createPreSignedFetchAssetLink({
        Bucket = AWS_BUCKET_NAME,
        Key = 'public',
        expiresIn = AWS_S3_EXPIRES_IN
    }: {
        Bucket?: string,
        Key: string,
        expiresIn?: number
    }): Promise<string> {
        const command = new GetObjectCommand({
            Bucket,
            Key
        })
        return await getSignedUrl(this.cloudClient, command, { expiresIn })
    }

    async uploadLargeAsset({
        file, ACL = ObjectCannedACL.private, Bucket = AWS_BUCKET_NAME, path = "general", partSize = 5
    }: {
        Bucket?: string, ACL?: ObjectCannedACL, file: Express.Multer.File, path?: string, partSize?: number
    }): Promise<CompleteMultipartUploadCommandOutput> {
        const upload = new Upload({
            client: this.cloudClient,
            params: {
                Bucket,
                Key: this.generateKey({ path, file }),
                ACL,
                Body: file.buffer,
                ContentType: file.mimetype
            },
            partSize: partSize * 1024 * 1024
        })
        upload.on("httpUploadProgress", (process: Progress) => {
            console.log(`File upload is ${(process.loaded as number) / (process.total as number) * 100}%`);
        })
        return await upload.done()
    }

    async uploadAssets({ files, ACL = ObjectCannedACL.private, Bucket = AWS_BUCKET_NAME, path = "public"
    }: {
        Bucket?: string, ACL?: ObjectCannedACL, files: Express.Multer.File[], path?: string
    }): Promise<string[]> {
        return await Promise.all(files.map((file) => this.uploadAsset({ file, ACL, Bucket, path })))
    }

    async getAsset({
        Bucket = AWS_BUCKET_NAME,
        Key = 'public'
    }: {
        Bucket?: string,
        Key: string
    }): Promise<GetObjectCommandOutput> {
        const command = new GetObjectCommand({
            Bucket,
            Key
        })
        return await this.cloudClient.send(command)
    }


    async deleteAsset({
        Bucket = AWS_BUCKET_NAME,
        Key = 'public'
    }: {
        Bucket?: string,
        Key: string
    }): Promise<DeleteObjectCommandOutput> {
        const command = new DeleteObjectCommand({
            Bucket,
            Key
        })
        return await this.cloudClient.send(command)
    }

    async deleteAssets({
        Bucket = AWS_BUCKET_NAME,
        Keys
    }: {
        Bucket?: string,
        Keys: string[]
    }): Promise<DeleteObjectCommandOutput> {
        const command = new DeleteObjectsCommand({
            Bucket,
            Delete: {
                Objects: Keys.map(key => { return { Key: key } })
            }
        })
        return await this.cloudClient.send(command)
    }

    async listFolderDirs({
        Bucket = AWS_BUCKET_NAME,
        Prefix
    }: {
        Bucket?: string,
        Prefix: string
    }): Promise<ListObjectsV2CommandOutput> {
        const command = new ListObjectsV2Command({
            Bucket,
            Prefix: `${APPLICATION_NAME}/${Prefix}`
        })
        return await this.cloudClient.send(command)
    }

    async deleteFolderByPrefix({
        Bucket = AWS_BUCKET_NAME,
        Prefix
    }: {
        Bucket?: string,
        Prefix: string
    }): Promise<DeleteObjectCommandOutput> {
        const { Contents } = await this.listFolderDirs({ Bucket, Prefix })

        const Keys = Contents?.map((ele) => ele.Key as string) || []
        return await this.deleteAssets({ Keys, Bucket })
    }
}


export const cloudService = new CloudService()