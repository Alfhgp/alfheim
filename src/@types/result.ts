export interface Failure {
    success: false;
    error: string;
}

export type Result<Data extends object = object> = ({ success: true } & Data) | Failure;
