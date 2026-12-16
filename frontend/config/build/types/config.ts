export type BuildMode = 'production' | 'development';

export interface BuildPaths {
    entry: string;
    output: string;
    html: string;
    public: string;
    src: string;
}

export interface BuildEnv {
    port?: number;
    mode?: BuildMode;
    apiUrl?: string;
    proxyTarget?: string;
}

export interface BuildOptions {
    mode: BuildMode;
    paths: BuildPaths;
    isDev: boolean;
    port: number;
    apiUrl: string;
    proxyTarget: string;
}
