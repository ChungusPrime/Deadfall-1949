import { Units, UnitDefinition } from '../data/Units';
import { SquadDefinition, Squads } from '../data/Squads';
import { GameScene } from '../scenes/Game';

export class Unit extends Phaser.GameObjects.Sprite {

    public scene: GameScene;
    public squad: SquadDefinition;
    public weapon: string;
    public health: number;
    public isMoving: boolean = false;
    private activeTween: Phaser.Tweens.Tween | null = null;

    public MemberTypeToSprite: { [key: string]: number } = {
        'engineer': 3759,
        'soldier': 3760,
        'medic': 3761,
        'sniper': 3762,
        'heavy': 3763
    };

    constructor(scene: GameScene, x: number, y: number, type: string) {
        super(scene, x, y, "TheRoguelikeAlpha", 0);
        this.scene = scene;
        const tile = scene.map.getTileAtWorldXY(x, y, true);
        let unitData: UnitDefinition = Units[type];
        this.setFrame(this.MemberTypeToSprite[type]);
        this.weapon = unitData.Weapon;
        this.health = unitData.Health;
        this.setDisplaySize(6, 8);
        this.setOrigin(0.5, 0.5);
        scene.add.existing(this);
    }


    update(): void {

    }

    move(path: { x: number; y: number }[], onDone?: () => void, movespeed: number = 32): void {
        this.activeTween?.stop();
        this.isMoving = true;
        this.stepAlongPath(path, 0, onDone, movespeed);
    }

    private stepAlongPath(path: { x: number; y: number }[], step: number, onDone: (() => void) | undefined, movespeed: number): void {
        if (step >= path.length) {
            this.isMoving = false;
            onDone?.();
            return;
        }

        const tile = this.scene.map.getTileAt(path[step].x, path[step].y, true)!;
        const targetX = Phaser.Math.Between(tile.getLeft(), tile.getRight());
        const targetY = Phaser.Math.Between(tile.getTop(), tile.getBottom());
        const distance = Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY);
        const duration = (distance / movespeed) * 1000;

        this.activeTween = this.scene.tweens.add({
            targets: this,
            x: targetX,
            y: targetY,
            duration,
            ease: 'Linear',
            onComplete: () => {
                this.stepAlongPath(path, step + 1, onDone, movespeed);
            }
        });
    }

}
