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
    public weapon: { name: string, cooldown: number, range: number }[];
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

        this.weapon = [];
        unitData.Weapon.forEach((weapon) => {
            this.weapon.push({ name: weapon, cooldown: Weapons[weapon].Cooldown, range: Weapons[weapon].Range });
        });

        this.health = unitData.Health;
        this.WeaponRange = Array.isArray(this.weapon) ? Math.max(...this.weapon.map(w => w.range)) : 0;
        this.setDisplaySize(6, 8);
        this.setOrigin(0.5, 0.5).setDisplayOrigin(0.5, 0.5).setLighting(true);
        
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

        this.weapon.forEach((weapon) => {
            if (weapon.cooldown > 0) {
                weapon.cooldown -= delta;
            }
        });

        if (this.repathCooldown > 0) this.repathCooldown -= delta;
    }

    public attack(target: Unit, origin: Unit): void {

        this.weapon.forEach((weapon) => {

            if (weapon.cooldown > 0) return;

            let ShotsPerAttack = Weapons[weapon.name].ShotsPerAttack || 1;
            let ShotDelay = Weapons[weapon.name].ShotDelay || 100;
            
            for (let i = 0; i < ShotsPerAttack; i++) {
                this.scene.time.delayedCall(i * ShotDelay, () => {
                    if (target.active && target.health > 0 && this.active ) {
                        if ( Weapons[weapon.name].SoundKeys && Weapons[weapon.name].SoundKeys.length > 0 ) {
                            let soundKey = Weapons[weapon.name].SoundKeys[Phaser.Math.Between(0, Weapons[weapon.name].SoundKeys.length - 1)];
                            this.scene.sound.play(soundKey, { volume: 0.1 });
                        }
                        if ( target.inBuilding ) {
                            let building = this.scene.Buildings[target.inBuilding];
                            building.Health -= Weapons[weapon.name].Damage;
                            if ( building.Health <= 0 ) {
                                building.Sprite.destroy();
                                building.Squads.forEach((squad) => {
                                    squad.leaveBuilding(building.ID);
                                });
                            }
                        } else {
                            target.health -= Weapons[weapon.name].Damage;
                            if (target.health <= 0) 
                                target.die();
                        }
                    }
                });
            }

            weapon.cooldown = Weapons[weapon.name].Cooldown;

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
        });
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
