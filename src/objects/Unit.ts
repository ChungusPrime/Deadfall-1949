import { Units } from '../data/Units';
import { GameScene } from '../scenes/Game';
import UnitSprites from '../data/UnitSprites';
import { Weapons } from '../data/Weapons';
import Names from '../data/Names';
import { Squad } from './Squad';

export class Unit extends Phaser.GameObjects.Sprite {

    public Name: string = "";
    public scene: GameScene;
    public squad: Squad;
    public weapon: { name: string, cooldown: number, range: number }[];

    public isMoving: boolean = false;
    public activeTween: Phaser.Tweens.Tween | null = null;
    public attackCooldown: number = 0;
    public WeaponRange: number = 0;
    public Hostile: boolean = false;
    public Alive: boolean = true;
    public onDied: (() => void) | null = null;
    public SightRange: number = 100;
    public repathCooldown: number = 0;
    public inBuilding: string | null = null;
    public WeaponFlashLight: Phaser.GameObjects.PointLight;
    public xpValue: number = 5;
    public currentPath: { x: number; y: number }[] = [];
    public currentPathStep: number = 0;
    private movementId: number = 0;
    public Type: string = "";

    // stats
    public health: number;
    public maxHealth: number;
    public Bullet_Res: number = 0;
    public Explosive_Res: number = 0;
    public Hazard_Res: number = 0;
    public Weapon_Skill: number = 0;
    public BaseAccuracyModifier: number = 0.5;

    constructor(scene: GameScene, x: number, y: number, type: string) {
        super(scene, x, y, "TheRoguelikeAlpha", 0);
        this.scene = scene;
        let unitData: UnitDefinition = Units[type];
        this.setFrame(unitData.SpriteFrame ?? 0);
        this.Type = type;

        this.weapon = [];
        unitData.Weapon.forEach((weapon) => {
            this.weapon.push({ name: weapon, cooldown: Weapons[weapon].Cooldown, range: Weapons[weapon].Range });
        });

        this.health = unitData.Health;
        this.maxHealth = unitData.Health;
        this.Bullet_Res = unitData.Bullet_Res;
        this.Explosive_Res = unitData.Explosive_Res;
        this.Hazard_Res = unitData.Hazard_Res;
        this.Weapon_Skill = unitData.Weapon_Skill;
        this.BaseAccuracyModifier = unitData.BaseAccuracyModifier ?? 0.5;

        this.xpValue = 5;
        this.WeaponRange = Array.isArray(this.weapon) ? Math.max(...this.weapon.map(w => w.range)) : 0;
        this.setDisplaySize(6, 8);
        this.setOrigin(0.5, 0.5).setDisplayOrigin(0.5, 0.5).setLighting(true);

        this.WeaponFlashLight = this.scene.add.pointlight(this.x, this.y, 0xffd27a, 80, 0.35, 0.05).setVisible(false);
        
        scene.add.existing(this);
        this.Name = Names[Math.floor(Math.random() * Names.length)];
    }

    public LevelUp() {
        this.maxHealth += 10;
        this.Explosive_Res += 5;
        this.Bullet_Res += 5;
        this.Hazard_Res += 5;
        this.Weapon_Skill += 5;
        //this.health = this.maxHealth; // dont restore health on level up
    }

    public moveAlongPath(path: EasyStarPathArray, movespeed: number = 15): void {
        this.stopMovement();
        const movementId = this.movementId;
        this.currentPath = path ?? [];
        this.currentPathStep = 0;
        this.isMoving = this.currentPath.length > 0;

        this.tweenToNextPathTile(movespeed, movementId);
    }

    public stopMovement(): void {
        this.movementId++;
        this.activeTween?.stop();
        this.activeTween = null;
        this.isMoving = false;
        this.currentPath = [];
        this.currentPathStep = 0;
    }

    private tweenToNextPathTile(movespeed: number, movementId: number): void {
        if (movementId !== this.movementId || !this.Alive || !this.scene?.map) return;

        if (this.currentPathStep >= this.currentPath.length) {
            this.activeTween = null;
            this.isMoving = false;
            return;
        }

        const pathStep = this.currentPath[this.currentPathStep];
        const tile = this.scene.map.getTileAt(pathStep.x, pathStep.y, true);
        if (!tile) {
            this.stopMovement();
            return;
        }

        const targetX = Phaser.Math.Between(tile.getLeft(), tile.getRight());
        const targetY = Phaser.Math.Between(tile.getTop(), tile.getBottom());
        const distance = Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY);

        this.activeTween = this.scene.tweens.add({
            targets: this,
            x: targetX,
            y: targetY,
            duration: (distance / movespeed) * 1000,
            ease: 'Linear',
            onComplete: () => {
                this.currentPathStep++;
                this.tweenToNextPathTile(movespeed, movementId);
            }
        });
    }

    public update( time: number, delta: number ): void {

        this.weapon.forEach((weapon) => {
            if (weapon.cooldown > 0) {
                weapon.cooldown -= delta;
            }
        });

        if (this.repathCooldown > 0) 
            this.repathCooldown -= delta;
    }

    public attack(target: Unit, origin: Unit): void {

        this.weapon.forEach((weapon) => {

            if (weapon.cooldown > 0) return;

            let ShotsPerAttack = Weapons[weapon.name].ShotsPerAttack || 1;
            let ShotDelay = Weapons[weapon.name].ShotDelay || 100;
            
            for (let i = 0; i < ShotsPerAttack; i++) {

                this.scene.time.delayedCall(i * ShotDelay, () => {

                    if (target.Alive && target.health > 0 && this.Alive ) {

                        if ( Weapons[weapon.name].SoundKeys && Weapons[weapon.name].SoundKeys.length > 0 ) {
                            let soundKey = Weapons[weapon.name].SoundKeys[Phaser.Math.Between(0, Weapons[weapon.name].SoundKeys.length - 1)];
                            this.scene.sound.play(soundKey, { volume: 0.1 });
                        }

                        this.scene.SpawnBullet(
                            { x: this.x, y: this.y },
                            { x: target.x, y: target.y }
                        );

                        this.WeaponFlashLight.setPosition(this.x, this.y).setVisible(true);
                        this.WeaponFlashLight.intensity = 0.4;
                        this.WeaponFlashLight.radius = 48;

                        this.scene.tweens.add({
                            targets: this.WeaponFlashLight,
                            intensity: 0,
                            duration: 32,
                            ease: 'Quad.easeOut',
                            onComplete: () => {
                                this.WeaponFlashLight.setVisible(false);
                                this.WeaponFlashLight.intensity = 0;
                            }
                        });

                        if ( target.inBuilding ) {
                            let building = this.scene.Buildings[target.inBuilding];
                            building.Health -= Weapons[weapon.name].Damage;
                            if ( building.Health <= 0 ) {
                                building.destroy();
                                building.Squads.forEach((squad) => {
                                    squad.leaveBuilding(building.ID);
                                });
                            }
                        } 
                        
                        else {

                            const skill = Phaser.Math.Clamp(this.Weapon_Skill, 0, 100) / 100;
                            const baseAccuracy = Phaser.Math.Clamp(this.BaseAccuracyModifier, 0, 1);
                            const HitChance = baseAccuracy + skill * (1 - baseAccuracy);

                            if (Math.random() <= HitChance) {
                                console.log(`${this.Name} hit ${target.Name} with ${weapon.name} for ${Weapons[weapon.name].Damage} damage with a hit chance of ${Math.round(HitChance * 100)}%`);
                                target.health -= Weapons[weapon.name].Damage;
                            }

                            if (target.health <= 0) {
                                target.die();
                                this.squad.addExperience(this.xpValue);
                                this.scene.ResearchPoints += 5;
                            } else if (target.Hostile) {
                                target.squad.ReactToAttack({ x: origin.x, y: origin.y });
                            }
                                
                        }
                    }
                });
            }

            weapon.cooldown = Phaser.Math.Between(Weapons[weapon.name].Cooldown - this.Weapon_Skill, Weapons[weapon.name].Cooldown);

        });

    }

    public die(): void {
        if (!this.Alive) return;
        this.Alive = false;
        this.stopMovement();

        const unitData: UnitDefinition = Units[this.Type];
        const deathPosition = { x: this.x, y: this.y };
        this.scene.SpawnCorpse(deathPosition, unitData.SpriteFrame ?? 0);
        this.scene.EmitBloodSplatter(deathPosition);

        this.setActive(false).setVisible(false);

        if ( this.Hostile ) {
            this.scene.EnemyUnits.remove(this);
        } else {
            this.scene.PlayerUnits.remove(this);
        }

        this.onDied?.();
    }

}
