
import { Menu } from '../scenes/Menu';

export class MenuButton extends Phaser.GameObjects.Text {
    constructor(scene: Menu, x: number, y: number, text: string, callback: () => void) {
        super(scene, x, y, text, {
            fontSize: 18,
            fontFamily: "Silkscreen",
            backgroundColor: "#000000",
            color: "#ffffff",
            padding: { x: 5, y: 5 },
            align: "center"
        });
        this.setOrigin(0.5);
        this.setInteractive({ useHandCursor: true });
        this.on("pointerdown", callback);
        scene.add.existing(this);
    }
}