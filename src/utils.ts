export const DefaultTextStyle: Phaser.Types.GameObjects.Text.TextStyle = {
    fontFamily: 'Silkscreen',
    fontSize: 16,
    color: '#ffffff',
};

export const dedent = (strings: TemplateStringsArray, ...values: any[]) => {
    const raw = String.raw({ raw: strings }, ...values);
    const match = raw.match(/^[ \t]+/m);
    return match ? raw.replace(new RegExp(`^${match[0]}`, 'gm'), '').trim() : raw.trim();
};