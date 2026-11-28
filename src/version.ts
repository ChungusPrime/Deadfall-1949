declare const __APP_VERSION__: string;
declare const __COMMIT_HASH__: string;

export const appVersion = `v${__APP_VERSION__}`;
export const commitHash = __COMMIT_HASH__;
export const displayVersion = `${appVersion} (${commitHash})`;
