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

export const dedent = (strings: TemplateStringsArray, ...values: any[]) => {
    const raw = String.raw({ raw: strings }, ...values);
    const match = raw.match(/^[ \t]+/m);
    return match ? raw.replace(new RegExp(`^${match[0]}`, 'gm'), '').trim() : raw.trim();
};

/*
1 in-game minute = 2000ms real time
1 in-game hour = 60 * 2000ms = 120,000ms real time
1 in-game day = 24 hours * 120,000ms = 2,880,000ms real time
*/

// 24 hours * 60 minutes * 2000ms per in-game minute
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