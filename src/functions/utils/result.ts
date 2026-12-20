interface Failure {
    success: false;
    error: string;
}

export type Result<Data extends object = object> = ({ success: true } & Data) | Failure;

export const succeed = { success: true } as const;

export function fail(error: string): Failure {
    return { success: false, error };
}
