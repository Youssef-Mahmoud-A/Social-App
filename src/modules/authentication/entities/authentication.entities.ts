

export interface ILoginResponse {
    access_token: string;
    refresh_token: string
}

export interface ISignupGmailRespone {
    status: number;
    data: ILoginResponse;
}