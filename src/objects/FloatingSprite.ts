import { GameScene } from "../scenes/Game";

export class FloatingSprite extends Phaser.GameObjects.Sprite {
    public scene: GameScene;
    constructor(scene: GameScene, x: number, y: number, texture: string, frame?: string | number) {
        super(scene, x, y, texture, frame);
        this.scene = scene;
        this.setOrigin(0.5, 0.5).setDisplayOrigin(0.5, 0.5).setLighting(true);
        scene.add.existing(this);
        scene.tweens.add({
            targets: this,
            y: this.y - 10,
            duration: 1000,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1,
            onComplete: () => {
                this.destroy();
            }
        });
    }
}