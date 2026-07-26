declare module "*.png" {
    const path: string;
    export default path;
}

declare module "*.json" {
    const path: string;
    export default path;
}

declare module "*.wav" {
    const path: any;
    export default path;
}

declare module "*.mp3" {
    const path: any;
    export default path;
}

declare module "*.ttf" {
    const path: string;
    export default path;
}

declare module '*.world' {
    const value: {
        maps: { fileName: string; x: number; y: number; width: number; height: number }[];
        onlyShowAdjacentMaps: boolean;
    };
    export default value;
}