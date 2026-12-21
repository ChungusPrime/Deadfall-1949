import { Menu } from '../scenes/Menu';
import Maps from '../data/Maps';
import { PlayRandomClickSound, difficultyNumberName, dedent } from '../utils';
import Cursor2 from '../sprites/tile_0161.png';

export class MapButton extends Phaser.GameObjects.Sprite {
    public outline!: Phaser.GameObjects.Rectangle;
    public selected: boolean = false;
    public label!: Phaser.GameObjects.Text;
    constructor(scene: Menu, x: number, y: number, texture: string, mapKey: string, origin: { x: number, y: number }) {
        super(scene, x, y, texture);
        this.setOrigin(origin.x, origin.y);
        this.setInteractive({ cursor: `url("${Cursor2}"), pointer` });
        this.setScale(0.25);
        this.outline = scene.add.rectangle(0, 0, 0, 0, 0x00cc99, 0).setOrigin(0, 0).setStrokeStyle(1, 0xffffff).setDepth(0);
        this.label = scene.add.text(this.x, this.y, mapKey.replace('Map_', 'Mission '), {
            fontSize: '16px',
            color: '#ffe066',
            backgroundColor: '#001108',
            padding: { x: 4, y: 2 },
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0, 0);
        this.on("pointerdown",  () => {
            if ( scene.selectedMap !== mapKey)
                scene.contentCamera.pan(this.getCenter().x, this.getCenter().y, 500, 'Power2');
            PlayRandomClickSound(scene);
            scene.selectedMap = mapKey;
            scene.selectedMissionText.setText(Maps[mapKey].Name.replace('Map_', 'Mission '));
            scene.selectedMissionDescriptionText.setPosition(scene.selectedMissionText.getBottomLeft().x, scene.selectedMissionText.getBottomLeft().y + 2);
            scene.selectedMissionDescriptionText.setText(dedent`
                ${Maps[mapKey].Description}\n
                Max Army Point Value: ${Maps[mapKey].MaxArmyPointValue}\n
                Highest Difficulty Achieved: ${difficultyNumberName[scene.PlayerSavedData?.Progress[mapKey]?.completedHighestDifficulty ?? 0] ?? "None"}
            `);
            this.selected = true;
            this.outline.fillAlpha = 0.33;
            scene.buttons.forEach(btn => {
                if (btn !== this) {
                    btn.selected = false;
                    btn.outline.fillAlpha = 0;
                }
            });
        });
        scene.add.existing(this.outline);
        scene.contentCamera.ignore(this.outline);
        scene.UiCamera.ignore(this.outline);
        scene.cameras.main.ignore(this.outline);
        scene.add.existing(this.label);
        scene.UiCamera.ignore(this.label);
        scene.cameras.main.ignore(this.label);
        scene.add.existing(this);
    }

    positionOutline () {
        if (!this.active || !this.outline?.active) return;
        const bounds = this.getBounds();
        this.outline.setPosition(bounds.x, bounds.y).setSize(bounds.width, bounds.height);
    }
};
