import { Units } from '../data/Units';
import { GameScene } from '../scenes/Game';
import { Weapons } from '../data/Weapons';
import Names from '../data/Names';
import { Squad } from './Squad';
import Building from './Building';

export class Unit extends Phaser.GameObjects.Sprite {

    public Name: string = "";
    public scene: GameScene;
    public squad!: Squad;
    public weapon: { name: string, cooldown: number, range: number }[];

    public isMoving: boolean = false;
    public activeTween: Phaser.Tweens.Tween | null = null;
    public WeaponRange: number = 0;
    public Hostile: boolean = false;
    public Alive: boolean = true;
    public onDied: (() => void) | null = null;
    public VisionRange: number = 96;
    public HealingRadius: number;
    public inBuilding: string | null = null;
    public WeaponFlashLight: Phaser.GameObjects.PointLight;
    public xpValue: number = 5;
    public currentPath: { x: number; y: number }[] = [];
    public currentPathStep: number = 0;
    private movementId: number = 0;
    public Type: string = "";
    public glow!: Phaser.Filters.Glow;
    public moveAnim: string = "";
    public IdleFrame: number = 0;

    // stats
    public health: number;
    public maxHealth: number;
    public Bullet_Res: number = 0;
    public Explosive_Res: number = 0;
    public Hazard_Res: number = 0;
    public Weapon_Skill: number = 0;
    public BaseAccuracyModifier: number = 0.5;

    constructor(scene: GameScene, x: number, y: number, type: string) {
        super(scene, x, y, "Characters", 0);
        this.scene = scene;
        let unitData: UnitDefinition = Units[type];
        this.setFrame(unitData.SpriteFrame ?? 0);
        this.IdleFrame = unitData.SpriteFrame ?? 0;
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
        this.HealingRadius = unitData.HealingRadius ?? 0;

        this.moveAnim = unitData.MoveAnim ?? "human-move";

        this.xpValue = 5;
        this.WeaponRange = Array.isArray(this.weapon) ? Math.max(...this.weapon.map(w => w.range)) : 0;
        this.setDisplaySize(8, 8);
        this.setOrigin(0.5, 0.5).setDisplayOrigin(0.5, 0.5).setDepth(2).setLighting(true);

        this.WeaponFlashLight = this.scene.add.pointlight(this.x, this.y, 0xffd27a, 80, 0.35, 0.05).setVisible(false);
        
        this.enableFilters();

        this.glow = this.filters!.external.addGlow(
            0x00ff00, // color
            4,        // outer strength
            0,        // inner strength
            1,        // scale
            false,    // keep the sprite visible
            10,       // quality
            2         // distance
        );

        this.glow.setPaddingOverride(null);
        this.glow.setActive(false);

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

    public moveAlongPath(path: EasyStarPathArray, movespeed: number = 15, startStep?: number): void {
        this.stopMovement();
        const movementId = this.movementId;
        this.currentPath = path ?? [];
        const currentTile = startStep === undefined ? this.scene.map.worldToTileXY(this.x, this.y) : null;
        this.currentPathStep = startStep ?? (currentTile ? this.currentPath.findIndex(step => step.x !== currentTile.x || step.y !== currentTile.y) : 0);
        if (this.currentPathStep === -1) this.currentPathStep = this.currentPath.length;
        this.isMoving = this.currentPathStep < this.currentPath.length;
        if (this.isMoving && !this.anims.isPlaying) {
            this.play(this.moveAnim, true);
        }
        this.tweenToNextPathTile(movespeed, movementId);
    }

    private tweenToNextPathTile(movespeed: number, movementId: number): void {
        if (movementId !== this.movementId || !this.Alive || !this.scene?.map) return;

        if (this.currentPathStep >= this.currentPath.length) {
            this.activeTween = null;
            this.isMoving = false;
            this.stopMovementAnimation();
            return;
        }

        const pathStep = this.currentPath[this.currentPathStep];
        const tile = this.scene.map.getTileAt(pathStep.x, pathStep.y, true);
        if (!tile) {
            this.stopMovement();
            return;
        }

        //const isLastStep = this.currentPathStep === this.currentPath.length - 1;
        //const targetX = isLastStep ? Phaser.Math.Between(tile.getLeft(), tile.getRight()) : tile.getCenterX();
        //const targetY = isLastStep ? Phaser.Math.Between(tile.getTop(), tile.getBottom()) : tile.getCenterY();
        const targetX = Phaser.Math.Between(tile.getLeft(), tile.getRight());
        const targetY = Phaser.Math.Between(tile.getTop(), tile.getBottom());
        const distance = Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY);

        if (targetX < this.x) {
            this.setFlipX(true);
        } else if (targetX > this.x) {
            this.setFlipX(false);
        }

        this.activeTween = this.scene.tweens.add({
            targets: this,
            x: targetX,
            y: targetY,
            duration: (distance / movespeed) * 1000,
            ease: 'Linear',
            onComplete: () => {
                if (movementId !== this.movementId) return;
                this.currentPathStep++;
                this.tweenToNextPathTile(movespeed, movementId);
            }
        });
    }

    public stopMovement(): void {
        this.movementId++;
        this.activeTween?.stop();
        this.activeTween = null;
        this.isMoving = false;
        this.currentPath = [];
        this.currentPathStep = 0;
        this.stopMovementAnimation();
    }

    private stopMovementAnimation(): void {
        this.anims.stop();
        this.setFrame(this.IdleFrame);
    }

    public update( time: number, delta: number ): void {
        this.weapon.forEach((weapon) => {
            if (weapon.cooldown > 0)
                weapon.cooldown -= delta;
        });
    }

    public attack(target: Unit | Building, origin: Unit, weapon: { name: string; cooldown: number; range: number }): void {
        if (!this.Alive || !target.active || (target instanceof Unit && !target.Alive)) return;

        const weaponDefinition = Weapons[weapon.name];
        const damageTarget = target instanceof Unit && target.inBuilding !== null
            ? this.scene.Buildings[target.inBuilding]
            : target;

        if (!damageTarget?.active) return;

        const shotsPerAttack = weaponDefinition.ShotsPerAttack ?? 1;
        const shotDelay = weaponDefinition.ShotDelay ?? 100;
            
        for (let i = 0; i < shotsPerAttack; i++) {

            this.scene.time.delayedCall(i * shotDelay, () => {
                if (!this.active || !this.Alive || !damageTarget.active || (damageTarget instanceof Unit && !damageTarget.Alive)) return;

                const soundKeys = weaponDefinition.SoundKeys.filter(soundKey => this.scene.cache.audio.exists(soundKey));
                if (soundKeys.length > 0) {
                    const soundKey = soundKeys[Phaser.Math.Between(0, soundKeys.length - 1)];
                    this.scene.sound.play(soundKey, { volume: 0.1 });
                } else {
                    console.warn(`No loaded attack sound found for weapon "${weapon.name}".`);
                }

                const destination = damageTarget instanceof Building
                    ? damageTarget.getCenter()
                    : { x: damageTarget.x, y: damageTarget.y };

                this.scene.SpawnBullet(
                    { x: this.x, y: this.y },
                    destination,
                    weaponDefinition.ProjectileSpriteKey
                );

                if ( weaponDefinition.ProjectileSpriteKey == "bullet" ) {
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
                }

                if (damageTarget instanceof Building) {
                    damageTarget.takeDamage(weaponDefinition.Damage);
                    return;
                }

                const skill = Phaser.Math.Clamp(this.Weapon_Skill, 0, 100) / 100;
                const baseAccuracy = Phaser.Math.Clamp(this.BaseAccuracyModifier, 0, 1);
                const HitChance = baseAccuracy + skill * (1 - baseAccuracy);

                if (Math.random() <= HitChance) {
                    console.log(`${this.Name} hit ${damageTarget.Name} with ${weapon.name} for ${weaponDefinition.Damage} damage with a hit chance of ${Math.round(HitChance * 100)}%`);
                    let dead = damageTarget.takeDamage(weaponDefinition.Damage);
                    if (dead) {
                        this.squad.addExperience(this.xpValue);
                        this.scene.ResearchPoints += 5;
                    }
                }

                if (damageTarget.Hostile) {
                    damageTarget.squad.ReactToAttack(origin.squad);
                }
            });
        }

        weapon.cooldown = Phaser.Math.Between(weaponDefinition.Cooldown - (this.Weapon_Skill - Phaser.Math.Between(0, -100)), weaponDefinition.Cooldown);

    }

    public addHealth(amount: number): void {
        const wasAlive = this.Alive;
        this.health += amount;

        if (this.health > this.maxHealth) {
            this.health = this.maxHealth;
        }

        if (!wasAlive && this.health > 0) {
            this.Alive = true;
            this.setVisible(this.inBuilding === null);
            const leader = this.squad.leadUnit;
            this.setPosition(leader.x, leader.y);
            if (this.inBuilding === null && leader.isMoving) {
                this.moveAlongPath(leader.currentPath, this.squad.MoveSpeed, leader.currentPathStep);
            }
            if (this.input) 
                this.input.enabled = true;
        }

    }

    public takeDamage(amount: number): boolean {

        if (!this.Alive) return false;

        if (this.squad && amount > 0) {
            this.squad.damageCooldownDelta = 5000;
            this.squad.healing = false;
            this.squad.healCooldownDelta = 0;
        }

        this.health = Math.max(0, this.health - amount);

        if (this.health <= 0) {
            this.Alive = false;
            const unitData: UnitDefinition = Units[this.Type];
            const deathPosition = { x: this.x, y: this.y };
            this.scene.SpawnCorpse(deathPosition, unitData.SpriteFrame ?? 0);
            this.scene.EmitBloodSplatter(deathPosition);
            this.setVisible(false);
            this.disableInteractive();
            this.WeaponFlashLight.setVisible(false);
            this.stopMovement();
            if (this.Hostile) {
                this.setActive(false);
                this.scene.Units.remove(this);
            }
            this.onDied?.();
            if (!this.Hostile && this.active && this.squad.leadUnit.Alive) {
                this.setPosition(this.squad.leadUnit.x, this.squad.leadUnit.y);
            }
            return true; // Indicate that the unit is dead
        }

        return false; // Indicate that the unit is still alive

    }

}
