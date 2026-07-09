import { Units } from '../data/Units';
import { Squads } from '../data/Squads';
import { GameScene } from '../scenes/Game';
import UnitSprites from '../data/UnitSprites';
import { Weapons } from '../data/Weapons';
import Names from '../data/Names';

export class Unit extends Phaser.GameObjects.Sprite {

    public Name: string = "";
    public scene: GameScene;
    public squad: SquadDefinition;
    public weapon: string;
    public health: number;
    public isMoving: boolean = false;
    public activeTween: Phaser.Tweens.Tween | null = null;
    public attackCooldown: number = 0;
    public WeaponRange: number = 0;
    public Hostile: boolean = false;
    public onDied: (() => void) | null = null;

    constructor(scene: GameScene, x: number, y: number, type: string) {
        super(scene, x, y, "TheRoguelikeAlpha", 0);
        this.scene = scene;
        const tile = scene.map.getTileAtWorldXY(x, y, true);
        let unitData: UnitDefinition = Units[type];
        this.setFrame(UnitSprites[type]);
        this.weapon = unitData.Weapon;
        this.health = unitData.Health;
        this.WeaponRange = Weapons[this.weapon].Range;
        this.setDisplaySize(6, 8);
        this.setOrigin(0.5, 0.5);
        scene.add.existing(this);
        this.Name = Names[Math.floor(Math.random() * Names.length)];
    }

    public move(path: { x: number; y: number }[], onDone?: () => void, movespeed: number = 15): void {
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

    public update( time: number, delta: number ): void {
        if (this.attackCooldown > 0)
            this.attackCooldown -= delta;
    }

    public attack(target: Unit): void {
        let ShotsPerAttack = Weapons[this.weapon].ShotsPerAttack || 1;
        let ShotDelay = Weapons[this.weapon].ShotDelay || 100;
        for (let i = 0; i < ShotsPerAttack; i++) {
            this.scene.time.delayedCall(i * ShotDelay, () => {
                if (target.active && target.visible && target.health > 0 && this.active && this.visible) {
                    console.log(`${this.Name} attacked ${target.Name} for ${Weapons[this.weapon].Damage} damage. Target health: ${target.health}`);
                    this.scene.sound.play(`shot${Phaser.Math.Between(1, 5)}`, { volume: 0.1 });
                    target.health -= Weapons[this.weapon].Damage;
                    if (target.health <= 0) 
                        target.die();
                }
            });
        }
        this.attackCooldown = Weapons[this.weapon].Cooldown;
    }

    public die(): void {
        this.activeTween?.stop();
        this.setActive(false).setVisible(false);
        if ( this.Hostile ) {
            this.scene.EnemyUnits.remove(this);
        } else {
            this.scene.PlayerUnits.remove(this);
        }
        this.onDied?.();
    }

}
