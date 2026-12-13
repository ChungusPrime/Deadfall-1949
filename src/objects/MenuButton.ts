
import { Menu } from '../scenes/Menu';
import { UIScene } from '../scenes/UI';
import Cursor2 from '../sprites/tile_0161.png';

export class MenuButton extends Phaser.GameObjects.Text {
    constructor(scene: Menu | UIScene, x: number, y: number, text: string, callback: () => void) {
        super(scene, x, y, text, {
            fontSize: 16,
            fontFamily: "Silkscreen",
            backgroundColor: "#000000",
            color: "#ffffff",
            padding: { x: 5, y: 5 },
            stroke: "#00cc99",
            align: "center"
        });
        this.setOrigin(0.5);
        this.setInteractive({ cursor: `url("${Cursor2}"), pointer` });
        this.on("pointerdown", callback);
        scene.add.existing(this);
    }
    public setBorder(color: string) {
        this.setStroke(color, 1);
        return this;
    }
}