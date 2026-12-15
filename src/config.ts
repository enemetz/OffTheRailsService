function required(name: string): string {
    const value = process.env[name];
    if (!value) throw new Error('Missing env var');
    return value;
}

export const NJT_USERNAME = required("NJT_USERNAME");
export const NJT_PASSWORD = required("NJT_PASSWORD");