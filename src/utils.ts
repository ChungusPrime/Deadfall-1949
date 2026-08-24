import { GameScene } from "./scenes/Game";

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
    scene.sound.play(soundKey, { volume: 0.25 });
}

export const mapFileNameToKey: Record<string, { mapKey: string, isMission: boolean, mapName: string }> = {
    'map1.json': { mapKey: 'Map1Image', isMission: true, mapName: 'Map_01' },
    'map2.json': { mapKey: 'Map2Image', isMission: true, mapName: 'Map_02' },
    'map3.json': { mapKey: 'Map3Image', isMission: true, mapName: 'Map_03' },
    'map_4.json': { mapKey: 'Map4Image', isMission: true, mapName: 'Map_04' },
    'map_5.json': { mapKey: 'Map5Image', isMission: true, mapName: 'Map_05' },
    'map6.json': { mapKey: 'Map6Image', isMission: true, mapName: 'Map_06' },
    'map_outskirts_1.json': { mapKey: 'MapOutskirts1Image', isMission: false, mapName: "null" },
    'map_outskirts_2.json': { mapKey: 'MapOutskirts2Image', isMission: false, mapName: "null" },
    'map_outskirts_3.json': { mapKey: 'MapOutskirts3Image', isMission: false, mapName: "null" },
    'map_outskirts_4.json': { mapKey: 'MapOutskirts4Image', isMission: false, mapName: "null" },
    'map_outskirts_5.json': { mapKey: 'MapOutskirts5Image', isMission: false, mapName: "null" },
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