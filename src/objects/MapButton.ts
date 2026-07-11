import { Menu } from '../scenes/Menu';
import Maps from '../data/Maps';

export class MapButton extends Phaser.GameObjects.Sprite {
    public outline: Phaser.GameObjects.Rectangle | null = null;
    public selected: boolean = false;
    constructor(scene: Menu, x: number, y: number, texture: string, mapKey: string, origin: { x: number, y: number }) {
        super(scene, x, y, texture);
        this.setOrigin(origin.x, origin.y);
        this.setInteractive({ useHandCursor: true });
        this.outline = scene.add.rectangle(0, 0, 0, 0, 0x00cc99, 0.1).setOrigin(0, 0).setStrokeStyle(4, 0x00cc99).setVisible(false);
        this.on("pointerdown",  () => {
            if ( scene.selectedMap !== mapKey)
                scene.contentCamera.pan(this.getCenter().x, this.getCenter().y, 500, 'Power2');
            scene.selectedMap = mapKey;
            console.log(`Selected map: ${mapKey}`);
            scene.selectedMissionDescriptionText.setText(Maps[mapKey].Description + `\n\nMax Army Point Value: ${Maps[mapKey].MaxArmyPointValue}\nHighest Difficulty Achieved: ${scene.PlayerSavedData?.Progress[mapKey]?.completedHighestDifficulty ?? "None"}`);
            scene.selectedMissionText.setText(Maps[mapKey].Name.replace('Map_', 'Mission '));
            scene.buttons.forEach(b => {
                b.outline.setVisible(false);
            });
            this.outline.setAlpha(1).setVisible(true);
        });

        this.on("pointerover", () => {
            this.outline.setVisible(true).setAlpha(0.25);
        });

        this.on("pointerout", () => {
            if ( scene.selectedMap !== mapKey )
            this.outline.setVisible(false);
        });
            
        scene.add.existing(this.outline);
        scene.cameras.main.ignore(this.outline);
        scene.add.existing(this);
    }

    positionOutline () {
        const bounds = this.getBounds();
        this.outline.setPosition(bounds.x, bounds.y).setSize(bounds.width, bounds.height);
    }
};
