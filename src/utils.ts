import { GameScene } from "./scenes/Game";

type StoredOptions = BasePlayerSaveDataType["Options"];
type StoredSaveData = Omit<Partial<BasePlayerSaveDataType>, "Options"> & {
    Options?: Partial<StoredOptions>;
    options?: Partial<StoredOptions>;
};

const getStoredSaveData = (): StoredSaveData =>
    JSON.parse(localStorage.getItem('Deadfall1949_SaveData') || '{}') as StoredSaveData;

const getStoredOptions = (data: StoredSaveData): Partial<StoredOptions> => ({
    ...data.Options,
    ...data.options
});

const setStoredOption = <K extends keyof StoredOptions>(key: K, value: StoredOptions[K]): void => {
    const data = getStoredSaveData();
    data.Options = {
        ...getStoredOptions(data),
        [key]: value
    };
    delete data.options;
    localStorage.setItem('Deadfall1949_SaveData', JSON.stringify(data));
};

export const getOptions = (scene: Phaser.Scene) => {
    const options = getStoredOptions(getStoredSaveData());
    return {
        MusicVolume: Number(options.MusicVolume ?? 0.5),
        SFXVolume: Number(options.SFXVolume ?? 0.5),
        VoiceVolume: Number(options.VoiceVolume ?? 0.5),
        FriendlyUnitsAlwaysOutline: Boolean(options.FriendlyUnitsAlwaysOutline ?? false),
        EnemyUnitsAlwaysOutline: Boolean(options.EnemyUnitsAlwaysOutline ?? false),
    };
};

export const setMusicVolume = (scene: Phaser.Scene, volume: number) => {
    setStoredOption("MusicVolume", volume);
};

export const getMusicVolume = (scene: Phaser.Scene) => {
    return getOptions(scene).MusicVolume;
};

export const setSFXVolume = (scene: Phaser.Scene, volume: number) => {
    setStoredOption("SFXVolume", volume);
};

export const getSFXVolume = (scene: Phaser.Scene) => {
    return getOptions(scene).SFXVolume;
};

export const getVoiceVolume = (scene: Phaser.Scene) => {
    return getOptions(scene).VoiceVolume;
};

export const getFriendlyUnitsAlwaysOutline = (scene: Phaser.Scene) => {
    return getOptions(scene).FriendlyUnitsAlwaysOutline;
};

export const setFriendlyUnitsAlwaysOutline = (scene: Phaser.Scene, value: boolean) => {
    setStoredOption("FriendlyUnitsAlwaysOutline", value);
};

export const getEnemyUnitsAlwaysOutline = (scene: Phaser.Scene) => {
    return getOptions(scene).EnemyUnitsAlwaysOutline;
};

export const setEnemyUnitsAlwaysOutline = (scene: Phaser.Scene, value: boolean) => {
    setStoredOption("EnemyUnitsAlwaysOutline", value);
};

export const setVoiceVolume = (scene: Phaser.Scene, volume: number) => {
    setStoredOption("VoiceVolume", volume);
};

export const DefaultTextStyle: Phaser.Types.GameObjects.Text.TextStyle = {
    fontFamily: 'Silkscreen',
    fontSize: 16,
    color: '#ffffff',
};

export const DefaultUIStyle: Phaser.Types.GameObjects.Text.TextStyle = {
    fontFamily: 'Silkscreen',
    fontSize: 14,
    color: '#ffffff',
};

/** remove leading whitespace from a multi-line string */
export const dedent = (strings: TemplateStringsArray, ...values: any[]) => {
    const raw = String.raw({ raw: strings }, ...values);
    const match = raw.match(/^[ \t]+/m);
    return match ? raw.replace(new RegExp(`^${match[0]}`, 'gm'), '').trim() : raw.trim();
};

export const difficultyMap: { [key: string]: number } = {
    "easy": 1,
    "medium": 2,
    "hard": 3,
    "endless": 4
};

export const difficultyNumberName: { [key: number]: string } = {
    1: "Lieutenant",
    2: "Commander",
    3: "Captain",
    4: "Endless"
};

export const SquadIconMap: { [key: string]: number } = {
    "command_squad": 3,
    "combat_engineer_squad": 4,
    "pathfinder_squad": 9,
    "rifle_squad": 0,
    "radio_squad": 7,
};

/**
 * 1 in-game minute = 2000ms real time
 * 1 in-game hour = 60 * 2000ms = 120,000ms real time
 * 1 in-game day = 24 hours * 120,000ms = 2,880,000ms real time
 * 24 hours * 60 minutes * 2000ms per in-game minute
 */
export const MS_PER_IN_GAME_DAY = 24 * 60 * 2000;

export const ResourceSpriteMap: { [key: string]: number } = {
    "Manpower": 3760,
    "Materials": 4417,
    "Fuel": 4414,
    "Food": 4418,
    "Medicine": 4086,
    "Research": 4700
};

export const formatDeltaTime = (milliseconds: number): string => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

export const VeterancySpriteMap: { [key: string]: number } = {
    1: 4631,
    2: 4632,
    3: 4524,
    4: 4525,
    5: 4526,
};

/** Play a random computer clicky clacky sound effect when the player clicks on something */
export const PlayRandomClickSound = (scene: Phaser.Scene) => {
    const clickSounds = ['Click_1', 'Click_2', 'Click_3', 'Click_4', 'Click_5'];
    const randomIndex = Phaser.Math.Between(0, clickSounds.length - 1);
    const soundKey = clickSounds[randomIndex];
    scene.sound.play(soundKey, { volume: getSFXVolume(scene) });
}

export const playRandomMusicTrack = (loadedTracks: Phaser.Sound.BaseSound[]) => {
    const randomIndex = Phaser.Math.Between(0, loadedTracks.length - 1);
    const track = loadedTracks[randomIndex];
    return track;
};

export const PlayRandomDeathSound = (scene: Phaser.Scene) => {
    const deathSounds = ['Death_1', 'Death_2', 'Death_3', 'Death_4', 'Death_5', 'Death_6'];
    const randomIndex = Phaser.Math.Between(0, deathSounds.length - 1);
    const soundKey = deathSounds[randomIndex];
    scene.sound.play(soundKey, { volume: getVoiceVolume(scene) });
};

export const PlayRandomAcknowledgedSound = (scene: Phaser.Scene) => {
    const acknowledgedSounds = ['Acknowledged_1', 'Acknowledged_2', 'Acknowledged_3', 'Acknowledged_4', 'Acknowledged_5'];
    const randomIndex = Phaser.Math.Between(0, acknowledgedSounds.length - 1);
    const soundKey = acknowledgedSounds[randomIndex];
    scene.sound.play(soundKey, { volume: getVoiceVolume(scene) });
};

export class DayNightCycle {

    public DaytimeCycles: { hex: number, hour: number }[] = [
        { hex: 0x182026, hour: 0 },
        { hex: 0x0f1418, hour: 1 },
        { hex: 0x090c0f, hour: 2 },
        { hex: 0x040608, hour: 3 },
        { hex: 0x090c0f, hour: 4 },
        { hex: 0x0f1418, hour: 5 },
        { hex: 0x3e4c58, hour: 6 },
        { hex: 0xe2b45b, hour: 7 },
        { hex: 0xf6d79d, hour: 8 },
        { hex: 0xf5e5bc, hour: 9 },
        { hex: 0xfcefcc, hour: 10 },
        { hex: 0xfcf2d7, hour: 11 },
        { hex: 0xfff8e6, hour: 12 },
        { hex: 0xfffaed, hour: 13 },
        { hex: 0xfcf2d7, hour: 14 },
        { hex: 0xfcefcc, hour: 15 },
        { hex: 0xf6d79d, hour: 16 },
        { hex: 0xedc579, hour: 17 },
        { hex: 0xe2b45b, hour: 18 },
        { hex: 0xcb9939, hour: 19 },
        { hex: 0xb8882c, hour: 20 },
        { hex: 0xa0731e, hour: 21 },
        { hex: 0x576976, hour: 22 },
        { hex: 0x3e4c58, hour: 23 },
    ];

    public UpdateAmbientLight(scene: GameScene, DaytimeHour: number, DaytimeMinute: number) {
        let CurrentPhase = this.DaytimeCycles[DaytimeHour];
        let NextPhase = this.DaytimeCycles[(DaytimeHour + 1) % 24];
        // Calulate the color of the ambient light
        let r = Phaser.Math.Linear(CurrentPhase.hex >> 16 & 0xFF, NextPhase.hex >> 16 & 0xFF, DaytimeMinute / 60);
        let g = Phaser.Math.Linear(CurrentPhase.hex >> 8 & 0xFF, NextPhase.hex >> 8 & 0xFF, DaytimeMinute / 60);
        let b = Phaser.Math.Linear(CurrentPhase.hex & 0xFF, NextPhase.hex & 0xFF, DaytimeMinute / 60);
        let color = (r << 16) + (g << 8) + b;
        scene.lights.setAmbientColor(color);
    }

}