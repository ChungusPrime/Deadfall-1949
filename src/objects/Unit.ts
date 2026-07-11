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
    public SightRange: number = 100;
    public repathCooldown: number = 0;
    public inBuilding: string | null = null;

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
        this.setOrigin(0.5, 0.5).setLighting(true);
        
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
        if (this.repathCooldown > 0)
            this.repathCooldown -= delta;
    }

    public attack(target: Unit, origin: Unit): void {
        let ShotsPerAttack = Weapons[this.weapon].ShotsPerAttack || 1;
        let ShotDelay = Weapons[this.weapon].ShotDelay || 100;
        for (let i = 0; i < ShotsPerAttack; i++) {
            this.scene.time.delayedCall(i * ShotDelay, () => {
                if (target.active && target.visible && target.health > 0 && this.active && this.visible) {
                    console.log(`${this.Name} attacked ${target.Name} for ${Weapons[this.weapon].Damage} damage. Target health: ${target.health}`);
                    this.scene.sound.play(`shot${Phaser.Math.Between(1, 5)}`, { volume: 0.1 });
                    if ( target.inBuilding ) {
                        let building = this.scene.Buildings[target.inBuilding];
                        building.Health -= Weapons[this.weapon].Damage;
                        if ( building.Health <= 0 ) {
                            building.Sprite.destroy();
                            building.Squads.forEach((squad) => {
                                squad.leaveBuilding(building.ID);
                            });
                        }
                    } else {
                        target.health -= Weapons[this.weapon].Damage;
                        if (target.health <= 0) 
                            target.die();
                    }
                }
            });
        }
        this.attackCooldown = Weapons[this.weapon].Cooldown;

        if ( this.Hostile ) {
            let startTile = this.scene.map.getTileAtWorldXY(this.x, this.y, true);
            let endTile = this.scene.map.getTileAtWorldXY(target.x, target.y, true);
            this.scene.easystar.findPath(startTile.x, startTile.y, endTile.x, endTile.y, (path) => {
            if (path) {
                this.move(path);
            }
            });
            this.scene.easystar.calculate();
        }

    }

    public die(): void {
        this.activeTween?.stop();

        const emitter = this.scene.add.particles(this.x, this.y, 'blood_particle', {
            speed: { min: 10, max: 60 },
            angle: { min: 0, max: 360 },
            lifespan: { min: 200, max: 500 },
            quantity: 12,
            scale: { start: 1, end: 1 },
            alpha: { start: 1, end: 0 },
            gravityY: 80,
            emitting: false,
        });
        emitter.explode(12);
        this.scene.time.delayedCall(600, () => emitter.destroy());

        this.setActive(false).setVisible(false);
        if ( this.Hostile ) {
            this.scene.EnemyUnits.remove(this);
        } else {
            this.scene.PlayerUnits.remove(this);
        }
        this.onDied?.();
    }

}
