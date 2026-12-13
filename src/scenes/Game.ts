import EasyStar from 'easystarjs';
import { Squad } from '../objects/Squad';
import { Unit } from '../objects/Unit';
import { UIScene } from './UI';
import Maps from '../data/Maps';
import Building from '../objects/Building';
import { DayNightCycle } from '../utils';

export class GameScene extends Phaser.Scene {

    public map!: Phaser.Tilemaps.Tilemap;
    public easystar!: EasyStar.js;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    public mapKey!: string;
    public selectedSquad: Squad[] | null = null;
    public UI!: UIScene;
    public Difficulty: "easy" | "medium" | "hard" = "medium";
    public Objectives: ObjectivesList = {};
    public Squads: Squad[] = [];
    public Units!: Phaser.GameObjects.Group;
    public Manpower: number = 0;
    public Fuel: number = 0;
    public Materials: number = 0;
    public Food: number = 0;
    public Medicine: number = 0;
    public ResearchPoints: number = 0;
    public InitialPlayerDeploymentArea!: Phaser.GameObjects.Rectangle;
    public EnemySpawnPoints: Phaser.Math.Vector2[] = [];

    private fog!: Phaser.GameObjects.Graphics;
    private visionMask!: Phaser.GameObjects.Graphics;

    public CorpsePool!: Phaser.GameObjects.Group;
    public BulletPool!: Phaser.GameObjects.Group;
    public FloatingSpritePool!: Phaser.GameObjects.Group;
    public BloodParticlePool!: Phaser.GameObjects.Particles.ParticleEmitter;
    public CharacterPool!: Phaser.GameObjects.Group;
    private nextCorpseIndex: number = 0;

    public selectionBox!: Phaser.GameObjects.Rectangle;
    private selectionDrag: { pointer: Phaser.Input.Pointer, startX: number, startY: number, screenX: number, screenY: number, moved: boolean } | null = null;

    public TargetingAbility: boolean = false;
    public CurrentTargetingAbilityKey: string = '';
    public SupportAbilitiesEnabled: boolean = false;
    public SupportAbilities: { [key: string]: {Cooldown: number, MaxCooldown: number, Ready: boolean, Label: Phaser.GameObjects.Text | null} } = {
        "Perimeter Artillery": { Cooldown: 0, MaxCooldown: 30000, Ready: true, Label: null },
        "Mortar Barrage": { Cooldown: 0, MaxCooldown: 30000, Ready: true, Label: null }
    };

    public Day = 1;
    public DaytimeHour: number = 0;
    public DaytimeMinute: number = 0;
    public DaytimeDelta: number = 0;
    public Buildings: { [key: string]: Building } = {};

    public DayNightCycle: DayNightCycle;
    gameReady: boolean = false;
    RainEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
    RainSplashPool!: Phaser.GameObjects.Group;

    constructor() {
        super({ key: 'Game' });
        this.DayNightCycle = new DayNightCycle();
    }

    init( data: { mapKey: string, difficulty: string }): void {
        this.mapKey = data.mapKey;
        this.Difficulty = data.difficulty as "easy" | "medium" | "hard";
    }

    create(): void {

        let MapData = Maps[this.mapKey];

        console.log(this.mapKey);

        // Set starting hour/minute
        this.DaytimeHour = MapData.StartingTime?.Hour ?? 9;
        this.DaytimeMinute = MapData.StartingTime?.Minute ?? 0;
        this.DaytimeDelta = 0;

        // Set starting resources
        this.Manpower = MapData.Resources?.Manpower ?? 0;
        this.Fuel = MapData.Resources?.Fuel ?? 0;
        this.Materials = MapData.Resources?.Materials ?? 0;
        this.Food = MapData.Resources?.Food ?? 0;
        this.Medicine = MapData.Resources?.Medicine ?? 0;
        this.Objectives = MapData.Objectives;

        this.selectionBox = this.add.rectangle(0, 0, 0, 0, 0x00ff00, 0.3).setOrigin(0, 0).setDepth(99999).setVisible(false);
        this.selectionDrag = null;

        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(0xaa0000, 1);
        g.fillRect(0, 0, 1, 1);
        g.generateTexture('blood_particle', 1, 1);
        g.clear();

        g.fillStyle(0xffcc00, 1);
        g.fillRect(0, 0, 2, 1);
        g.generateTexture('bullet', 2, 1);
        g.clear();

        g.fillStyle(0x33cc33, 1);
        g.fillRect(0, 0, 4, 4);
        g.generateTexture('acid', 4, 4);
        g.clear();

        g.fillStyle(0xffcc00, 1);
        g.fillRect(0, 0, 2, 1);
        g.generateTexture('shell', 4, 2);
        g.clear();

        g.destroy();

        this.lights.enable().setAmbientColor(0xf5e5bc);

        this.BulletPool = this.add.group({ defaultKey: 'bullet', maxSize: 100, runChildUpdate: false });
        this.BulletPool.createMultiple({ key: 'bullet', quantity: 100, active: false, visible: false });
        this.FloatingSpritePool = this.add.group({ defaultKey: 'TheRoguelikeAlpha', maxSize: 100, runChildUpdate: false });
        this.FloatingSpritePool.createMultiple({ key: 'TheRoguelikeAlpha', frame: 0, quantity: 50, active: false, visible: false });
        this.CorpsePool = this.add.group({ defaultKey: 'TheRoguelikeAlpha', maxSize: 100, runChildUpdate: false });
        this.CorpsePool.createMultiple({ key: 'TheRoguelikeAlpha', frame: 0, quantity: 50, active: false, visible: false });
        this.RainSplashPool = this.add.group({ defaultKey: 'Rain', maxSize: 100, runChildUpdate: false });
        this.RainSplashPool.createMultiple({ key: 'Rain', quantity: 100, active: false, visible: false });

        this.BloodParticlePool = this.add.particles(0, 0, 'blood_particle', {
            speed: { min: 10, max: 60 },
            angle: { min: 0, max: 360 },
            lifespan: { min: 200, max: 500 },
            alpha: { start: 1, end: 0 },
            gravityY: 80,
            maxAliveParticles: 120,
            particleBringToTop: false,
            emitting: false
        }).setDepth(2);

        this.BloodParticlePool.reserve(120);

        this.map = this.make.tilemap({ key: this.mapKey });

        const tilesets = [
            this.map.addTilesetImage('The Ground v2-4', 'TheGround'),
            this.map.addTilesetImage('The Ground v2-4 Alpha', 'TheGroundAlpha'),
            this.map.addTilesetImage('The Roguelike 1-15-16', 'TheRoguelike'),
            this.map.addTilesetImage('The Roguelike 1-15-16 Alpha', 'TheRoguelikeAlpha'),
        ].filter((tileset): tileset is Phaser.Tilemaps.Tileset => tileset !== null);

        this.map.createLayer('Ground', tilesets, 0, 0).setLighting(true);
        this.map.createLayer('Ground_Overlay', tilesets, 0, 0).setLighting(true);
        this.map.createLayer('Collision', tilesets, 0, 0)!.setCollisionByExclusion([-1]).setAlpha(0).setLighting(true);

        this.map.objects.forEach((objectLayer) => {
            if ( objectLayer.name === 'Buildings' ) {
                objectLayer.objects.forEach((object) => {
                    this.Buildings[object.properties[0].value] = new Building(this, object);
                });
            }
            if ( objectLayer.name === 'Markers' ) {
                objectLayer.objects.forEach((object) => {
                    if (object.type === 'InitialPlayerDeploymentArea') {
                        this.InitialPlayerDeploymentArea = this.add.rectangle(object.x, object.y, object.width, object.height, 0x0000ff, 0.3).setOrigin(0, 0);
                    }
                    if (object.type === 'EnemySpawn') {
                        this.EnemySpawnPoints.push(new Phaser.Math.Vector2(object.x, object.y));
                    }
                });
            }
        });

        this.fog = this.add.graphics().fillStyle(0x00001a, 0.7).fillRect(0, 0, this.map.widthInPixels, this.map.heightInPixels).setDepth(10000);

        // This Graphics object supplies the alpha mask, but isn't rendered normally.
        this.visionMask = this.make.graphics();

        this.fog.enableFilters();

        // true means inverted: circles become holes in the fog.
        this.fog.filters?.internal.addMask(
            this.visionMask,
            true,
            this.cameras.main
        );

        const grid: number[][] = [];
        for (let y = 0; y < this.map.height; y++) {
            const row: number[] = [];
            for (let x = 0; x < this.map.width; x++) {
                const tile = this.map.getTileAt(x, y, false, 'Collision');
                row.push(tile && tile.index !== -1 ? 1 : 0);
            }
            grid.push(row);
        }

        this.easystar = new EasyStar.js();
        this.easystar.setGrid(grid);
        this.easystar.setAcceptableTiles([0]);

        this.cursors = this.input.keyboard!.createCursorKeys();

        this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels).setZoom(4);

        this.Squads = [];
        this.Units = this.add.group({ runChildUpdate: true });

        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {

            if ( pointer.button === 0 && pointer.leftButtonDown() ) {
                if (this.TargetingAbility) {
                    this.TargetingAbility = false;
                    this.UseSupportAbility(this.CurrentTargetingAbilityKey);
                } else {
                    this.startSelectionDrag(pointer);
                }
            }

            if ( pointer.middleButtonDown() ) {
                if ( this.selectedSquad ) {
                    this.selectedSquad.forEach(squad => squad.deselect());
                }
                this.UI?.hideCurrentlySelected();
            }

            else if ( pointer.rightButtonDown() ) {
                if (this.TargetingAbility && pointer.rightButtonDown()) {
                    console.log(`Cancelled targeting for ability: ${this.CurrentTargetingAbilityKey}`);
                    this.TargetingAbility = false;
                    this.CurrentTargetingAbilityKey = "";
                    return;
                }
                const worldPoint = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
                this.IssueContextualOrder(worldPoint);
                return;
            }

        });

        this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => this.updateSelectionDrag(pointer));
        this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => this.finishSelectionDrag(pointer));

        const ui = this.scene.get('UI') as UIScene;
        this.UI = ui;

        const onUIReady = () => {

            const commandSquad = this.CreateSquad(
                this.InitialPlayerDeploymentArea!.getBounds().getRandomPoint().x,
                this.InitialPlayerDeploymentArea!.getBounds().getRandomPoint().y, 
                "command_squad", 
                false
            );

            //this.CreateSquad(360, 32, "small_zombie_horde", true);
            this.cameras.main.centerOn(commandSquad.leadUnit.x, commandSquad.leadUnit.y);

            const rainAngle = 30;
            const rainSlope = Math.tan(Phaser.Math.DegToRad(rainAngle));
            const rainSpeedScale = 1 / Math.cos(Phaser.Math.DegToRad(rainAngle));
            const rainLifespan = 2000;
            const rainGravity = 250;
            const maxRainDrift = rainSlope * (500 * rainLifespan / 1000 + 0.5 * rainGravity * (rainLifespan / 1000) ** 2);

            this.RainEmitter = this.UI.add.particles(0, 0, "Rain", {
                x: { min: 0, max: this.UI.scale.width + maxRainDrift },
                y: this.cameras.main.worldView.y,
                lifespan: { min: 0, max: rainLifespan },
                angle: 90 + rainAngle,
                speed: { min: 300 * rainSpeedScale, max: 500 * rainSpeedScale },
                rotate: rainAngle,
                quantity: 5,
                scale: { start: 0.5, end: 0.5 },
                blendMode: 'ADD',
                gravityX: -rainGravity * rainSlope,
                gravityY: rainGravity,
                deathCallback: (particle: any) => {
                    const splash = this.RainSplashPool.get() as Phaser.GameObjects.Sprite;
                    if (!splash) return;
                    const position = this.cameras.main.getWorldPoint(particle.x, particle.y);
                    splash.setPosition(position.x, position.y)
                    .setLighting(true)
                    .setScale(0.1)
                    .setAngle(rainAngle)
                    .setDepth(3)
                    .setActive(true)
                    .setVisible(true)
                    .setBlendMode(Phaser.BlendModes.ADD)
                    .play('rain-end');
                    splash.once('animationcomplete', () => {
                        this.RainSplashPool.killAndHide(splash);
                    });
                }
            })
            .setLighting(true)
            .setActive(true)
            .setVisible(true)
            .setDepth(-1);

            this.UI.squadListCamera.ignore(this.RainEmitter);

            this.gameReady = true;
        };

        ui.events.once(Phaser.Scenes.Events.CREATE, onUIReady);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            ui.events.off(Phaser.Scenes.Events.CREATE, onUIReady);
        });

        this.scene.launch('UI');

    }

    update(time: number, delta: number): void {

        if (!this.gameReady) return;

        this.visionMask.clear();
        this.visionMask.fillStyle(0xffffff, 1);

        Object.keys(this.SupportAbilities).forEach((key) => {
            this.SupportAbilities[key].Cooldown -= delta;
            if ( this.SupportAbilities[key].Cooldown <= 0 ) {
                this.SupportAbilities[key].Cooldown = 0;
                this.SupportAbilities[key].Ready = true;
            } else {
                this.SupportAbilities[key].Ready = false;
            }
            if ( this.SupportAbilities[key].Label ) {
                this.SupportAbilities[key].Label.setText(`${key}: ${this.SupportAbilities[key].Ready ? 'Ready' : this.formatDeltaTime(this.SupportAbilities[key].Cooldown)}`);
            }
        });

        for (const squad of this.Squads) {
            if ( squad.Hostile ) continue;
            if ( !squad.isMoving && squad.CurrentOrder.type !== "Idle" ) continue;
            const visionRadius = squad.VisionRange + (squad.ScoutingSkill * 4);
            this.visionMask.fillCircle(squad.leadUnit.x, squad.leadUnit.y, visionRadius);
        }

        for (const enemy of this.Units.getChildren() as Unit[]) {
            const revealed = this.Squads.some((squad) => {
                if ( squad.Hostile ) return false;
                const visionRadius = squad.VisionRange + (squad.ScoutingSkill * 4);
                const deltaX = enemy.x - squad.leadUnit.x;
                const deltaY = enemy.y - squad.leadUnit.y;
                return deltaX * deltaX + deltaY * deltaY <= visionRadius * visionRadius;
            });
            enemy.setVisible(revealed && enemy.Alive && enemy.inBuilding === null);
            enemy.setData("revealed", revealed);
        }

        this.easystar.calculate();

        if ( this.input.keyboard!.checkDown(this.cursors.space, 500) ) {
            // force game completion
            Object.keys(this.Objectives).forEach((key) => {
                let obj = this.Objectives[key];
                obj.Progress = obj.Target; // Mark objective as completed
                if ( obj.ResearchPointReward ) {
                    this.addResource("ResearchPoints", obj.ResearchPointReward);
                }
            });
        }

        Object.values(this.Buildings).forEach((building) => {
            building.update(time, delta);
        });

        if (this.cursors.up.isDown) this.cameras.main.scrollY -= 3;
        if (this.cursors.down.isDown) this.cameras.main.scrollY += 3;
        if (this.cursors.left.isDown) this.cameras.main.scrollX -= 3;
        if (this.cursors.right.isDown) this.cameras.main.scrollX += 3;

        this.Squads.forEach(squad => squad.update(time, delta));
        this.UpdateTimeObjectives(delta);

        this.DaytimeDelta += delta;

        if ( this.DaytimeDelta >= 1000 ) {
            
            this.DaytimeDelta = 0;
            this.DaytimeMinute++;
            if ( this.DaytimeMinute == 60 ) {
                this.DaytimeMinute = 0;
                this.DaytimeHour++;
                if ( this.DaytimeHour == 24 ) {
                    this.DaytimeHour = 0;
                    this.DaytimeMinute = 0;
                    this.Day++;
                }
            }

            this.DayNightCycle.UpdateAmbientLight(this, this.DaytimeHour, this.DaytimeMinute);

            let MapData = Maps[this.mapKey];
            if ( MapData.Timeline ) {
                Object.values(MapData.Timeline).forEach((event) => {
                    if ( event.Day == this.Day && event.Hour == this.DaytimeHour && event.Minute == this.DaytimeMinute ) {
                        if ( event.SpawnEnemySquads ) {
                            event.SpawnEnemySquads.forEach((spawn) => {
                                for (let index = 0; index < spawn.Quantity; index++) {
                                    let RandomSpawnPoint = this.EnemySpawnPoints[Phaser.Math.Between(0, this.EnemySpawnPoints.length - 1)];
                                    const squad = this.CreateSquad(RandomSpawnPoint.x, RandomSpawnPoint.y, spawn.SquadType, true);
                                    const friendlySquads = this.Squads.filter(candidate => !candidate.Hostile && candidate.members.some(member => member.Alive) );
                                    if (friendlySquads.length > 0) {
                                        squad.Target = friendlySquads[Phaser.Math.Between(0, friendlySquads.length - 1)];
                                    }
                                }
                            });
                        }
                    }
                });
            }

            this.UI!.updateTime();

        }

        // Handle combat between units
        const activeUnits = this.Units.getChildren().filter(u => (u as Unit).Alive) as Unit[];
        if (!this.Squads.some(squad => !squad.Hostile)) {
            this.UI!.ShowGameOverScreen(false);
            return;
        }

        const RTree = new Phaser.Structs.RTree();
        activeUnits.forEach(u => RTree.insert({ left: u.x, top: u.y, right: u.x, bottom: u.y, unit: u }));
        
        Object.values(this.Buildings).forEach((building) => {
            const bounds = building.getBounds();
            RTree.insert({ left: bounds.left, top: bounds.top, right: bounds.right, bottom: bounds.bottom, building });
        });

        const healingSquads = this.findHealingSquads(RTree, activeUnits);
        this.Squads.forEach(squad => {
            squad.updateHealing(delta, healingSquads.has(squad));
        });
        
        activeUnits.forEach(unit => {

            if ( !unit.Alive ) return;

            // Target Prioritization: Units first, then Buildings.
            // Compare units factions, and if they are hostile, check for targets within range and attack if possible
            // If no hostile units are found, check for objective-marked buildings within range and attack if possible
            unit.weapon.forEach(weapon => {

                if ( weapon.cooldown > 0 ) return;

                const target = this.findTarget(unit, RTree, weapon.range);

                if (target) {

                    unit.attack(target, unit, weapon);
                    return;

                } else if (!unit.Hostile) {

                    // Check for objective buildings within range
                    const buildingCandidates = RTree.search({
                        minX: unit.x - weapon.range,
                        minY: unit.y - weapon.range,
                        maxX: unit.x + weapon.range,
                        maxY: unit.y + weapon.range 
                    }) as { building?: Building }[];

                    if (buildingCandidates.length === 0) return;

                    for (const node of buildingCandidates) {
                        const building = node.building;
                        if (!building) continue;

                        const bounds = building.getBounds();
                        const closestX = Phaser.Math.Clamp(unit.x, bounds.left, bounds.right);
                        const closestY = Phaser.Math.Clamp(unit.y, bounds.top, bounds.bottom);
                        const distanceX = unit.x - closestX;
                        const distanceY = unit.y - closestY;
                        if (distanceX * distanceX + distanceY * distanceY > weapon.range * weapon.range) {
                            continue;
                        }

                        for ( const objectiveID in this.Objectives ) {
                            const objective = this.Objectives[objectiveID];
                            // If the objective is to destroy a building and the building is within range, attack it
                            if ( objective.BuildingID === building.ID && objective.BuildingObjType === "Destroy" ) {
                                unit.attack(building, unit, weapon);
                                return;
                            }
                        }
                    }

                }

            });

        });

        this.Squads.forEach(squad => this.updateEnemyPursuit(squad, RTree));

    }

    private updateEnemyPursuit(squad: Squad, tree: Phaser.Structs.RTree): void {
        if (!squad.Hostile || !squad.leadUnit?.Alive) return;

        if (squad.Target && !squad.Target.members.some(member => member.Alive)) {
            const activeFriendlySquads = this.Squads.filter(candidate => !candidate.Hostile && candidate.members.some(member => member.Alive));
            squad.Target = activeFriendlySquads.length > 0 ? activeFriendlySquads[Phaser.Math.Between(0, activeFriendlySquads.length - 1)] : null;
            squad.repathCooldown = 0;
        }

        if (!squad.Target) {
            const nearbyUnit = this.findTarget(squad.leadUnit, tree, squad.VisionRange);
            if (nearbyUnit) squad.Target = nearbyUnit.squad;
        }

        if (!squad.Target) return;

        const friendlyInWeaponRange = squad.members.some(member =>
            member.Alive && member.active &&
            member.weapon.some(weapon => this.findTarget(member, tree, weapon.range) !== null)
        );
        if (friendlyInWeaponRange) {
            squad.HoldPosition();
            return;
        }

        if (squad.repathCooldown > 0) return;

        squad.repathCooldown = 1000;
        this.IssueContextualOrder(squad.Target.leadUnit, [squad]);
    }

    private startSelectionDrag(pointer: Phaser.Input.Pointer): void {
        const start = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.selectionDrag = { pointer, startX: start.x, startY: start.y, screenX: pointer.x, screenY: pointer.y, moved: false };
        this.selectionBox.setVisible(false);
    }

    private updateSelectionDrag(pointer: Phaser.Input.Pointer): void {
        const drag = this.selectionDrag;
        if (!drag || drag.pointer !== pointer) return;

        if (Math.hypot(pointer.x - drag.screenX, pointer.y - drag.screenY) >= 4) drag.moved = true;
        if (!drag.moved) return;

        const end = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.selectionBox
            .setPosition(Math.min(drag.startX, end.x), Math.min(drag.startY, end.y))
            .setSize(Math.abs(end.x - drag.startX), Math.abs(end.y - drag.startY))
            .setVisible(true);
    }

    private finishSelectionDrag(pointer: Phaser.Input.Pointer, outside: boolean = false): void {
        const drag = this.selectionDrag;
        if (!drag || drag.pointer !== pointer || (!pointer.leftButtonReleased() && !pointer.wasCanceled)) return;

        if (!outside && !pointer.wasCanceled) {
            this.updateSelectionDrag(pointer);
            if (drag.moved) {
                const area = this.selectionBox;
                const squads = new Set<Squad>();
                for (const child of this.Units.getChildren()) {
                    if (!(child instanceof Unit) || !child.active || !child.visible || !child.Alive || child.squad.Hostile) continue;
                    const center = child.getCenter();
                    if (center.x >= area.x && center.x <= area.x + area.width &&
                        center.y >= area.y && center.y <= area.y + area.height) {
                        squads.add(child.squad);
                        child.squad.select();
                    }
                }
                console.log('Selected friendly squads:', [...squads]);
                this.selectedSquad = [...squads];
            }
        }

        this.selectionDrag = null;
        this.selectionBox.setVisible(false);
    }

    public SpawnBullet(start: WorldPosition, destination: WorldPosition, spriteKey: string = 'bullet'): void {

        if (spriteKey === 'melee') return;

        const bullet = this.BulletPool.get(start.x, start.y) as Phaser.GameObjects.Sprite | null;
        if (!bullet) return;

        bullet.setTexture(spriteKey)
            .setActive(true)
            .setVisible(true)
            .setOrigin(0.5)
            .setScale(1)
            .setDepth(10)
            .setRotation(Phaser.Math.Angle.Between(start.x, start.y, destination.x, destination.y));

        this.tweens.add({
            targets: bullet,
            x: destination.x,
            y: destination.y,
            duration: 100,
            ease: 'Linear',
            onComplete: () => this.BulletPool.killAndHide(bullet)
        });
    }

    public SpawnFloatingSprite(position: WorldPosition, frame: number): void {
        const sprite = this.FloatingSpritePool.get(position.x, position.y) as Phaser.GameObjects.Sprite | null;
        if (!sprite) return;
        sprite?.setTexture('TheRoguelikeAlpha', frame)
            .setActive(true)
            .setVisible(true)
            .setOrigin(0.5)
            .setDisplaySize(8, 8)
            .setDepth(1000);
        this.tweens.add({
            targets: sprite,
            y: position.y - 16,
            alpha: 0,
            duration: 2000,
            ease: 'Quad.easeOut',
            onComplete: () => {
                this.FloatingSpritePool.killAndHide(sprite);
                sprite.setAlpha(1);
            }
        });
    }

    public SpawnCorpse(position: WorldPosition, frame: number): void {
        let corpse = this.CorpsePool.get(position.x, position.y) as Phaser.GameObjects.Sprite | null;

        if (!corpse) {
            const corpses = this.CorpsePool.getChildren() as Phaser.GameObjects.Sprite[];
            if (corpses.length === 0) return;

            corpse = corpses[this.nextCorpseIndex];
            this.nextCorpseIndex = (this.nextCorpseIndex + 1) % corpses.length;
        }

        corpse
            .setTexture('Characters', frame)
            .setPosition(position.x, position.y)
            .setActive(true)
            .setVisible(true)
            .setOrigin(0.5)
            .setDisplaySize(6, 8)
            .setDepth(2)
            .setRotation(Phaser.Math.FloatBetween(0, Math.PI * 2))
            .setTint(0xffe6e6)
            .setTintMode(Phaser.TintModes.MULTIPLY)
            .setLighting(true);
    }

    public EmitBloodSplatter(position: WorldPosition): void {
        this.BloodParticlePool.explode(12, position.x, position.y);
    }

    public IssueContextualOrder( target: Building | Phaser.Tilemaps.Tile | WorldPosition, squad: Squad[] | null = this.selectedSquad ): void {

        if (!squad || squad.length === 0) return;

        if (target instanceof Building) {
            const center = target.getCenter();
            squad.forEach(s => s.IssueOrder({ type: 'OccupyBuilding', buildingID: target.ID, destination: { x: center.x, y: center.y } }));
            return;
        }

        const tile = target instanceof Phaser.Tilemaps.Tile ? target : this.map.getTileAtWorldXY(target.x, target.y, true);
        if (!tile) return;

        const collisionTile = this.map.getTileAt(tile.x, tile.y, false, 'Collision');
        if (collisionTile && collisionTile.index !== -1) return;

        squad.forEach(s => s.IssueOrder({
            type: 'Move',
            destination: { x: tile.getCenterX(), y: tile.getCenterY() }
        }));
    }

    ActivateAbilityTargeting(key: string): void {
        if (!this.SupportAbilities[key] || !this.SupportAbilities[key].Ready) return;
        console.log("Activating targeting for ability: " + key);
        this.TargetingAbility = true;
        this.CurrentTargetingAbilityKey = key;
    }

    UseSupportAbility(key: string): void {
        if (!this.SupportAbilities[key] || !this.SupportAbilities[key].Ready) return;
        console.log(`Using support ability: ${key}`);
        this.SupportAbilities[key].Ready = false;
        this.SupportAbilities[key].Cooldown = this.SupportAbilities[key].MaxCooldown;
        if (this.SupportAbilities[key].Label) {
            this.SupportAbilities[key].Label.setText(`${key}: ${this.SupportAbilities[key].Ready ? 'Ready' : this.formatDeltaTime(this.SupportAbilities[key].Cooldown)}`);
        }
        this.TargetingAbility = false;
        this.CurrentTargetingAbilityKey = '';
    }

    private findHealingSquads(tree: Phaser.Structs.RTree, units: Unit[]): Set<Squad> {
        const squads = new Set<Squad>();
        for (const source of [...Object.values(this.Buildings), ...units]) {
            if (!source.active || !(source.HealingRadius > 0)) continue;
            if (source instanceof Unit) {
                if (!source.Alive || source.Hostile || source.squad.Hostile) continue;
            } else if (source.Health <= 0) {
                continue;
            }

            const center = source.getCenter();
            const radius = source.HealingRadius;
            const candidates = tree.search({
                minX: center.x - radius, minY: center.y - radius,
                maxX: center.x + radius, maxY: center.y + radius
            }) as { unit?: Unit }[];

            for (const { unit } of candidates) {
                if (!unit || !unit.Alive || unit.Hostile || unit.squad.Hostile) continue;
                const dx = unit.x - center.x;
                const dy = unit.y - center.y;
                if (dx * dx + dy * dy <= radius * radius) squads.add(unit.squad);
            }
        }
        return squads;
    }

    private findTarget(unit: Unit, tree: Phaser.Structs.RTree, range: number): Unit | null {
        const candidates = tree.search({ minX: unit.x - range, minY: unit.y - range, maxX: unit.x + range, maxY: unit.y + range }) as { unit?: Unit }[];
        for (const node of candidates) {
            const candidate = node.unit;
            if (!candidate || !candidate.Alive || candidate === unit) continue; // Skip dead units, non-unit nodes and self
            if (candidate.Hostile === unit.Hostile) continue; // Skip same faction
            if (candidate.inBuilding !== null) continue;
            if (!unit.Hostile && candidate.Hostile && !candidate.getData("revealed")) continue;
            if (Phaser.Math.Distance.Between(unit.x, unit.y, candidate.x, candidate.y) <= range)
                return candidate;
        }
        return null;
    }

    private findClosestTarget(unit: Unit, tree: Phaser.Structs.RTree, range: number): Unit | null {
        const candidates = tree.search({ minX: unit.x - range, minY: unit.y - range, maxX: unit.x + range, maxY: unit.y + range }) as { unit?: Unit }[];
        const rangeSquared = range * range;
        let closestTarget: Unit | null = null;
        let closestDistanceSquared = rangeSquared;

        for (const node of candidates) {
            const candidate = node.unit;
            if (!candidate || !candidate.Alive || candidate === unit) continue; // Skip dead units, non-unit nodes and self
            if (candidate.Hostile === unit.Hostile) continue; // Skip same faction
            if (candidate.inBuilding !== null) continue;
            if (!unit.Hostile && candidate.Hostile && !candidate.getData("revealed")) continue;

            const deltaX = candidate.x - unit.x;
            const deltaY = candidate.y - unit.y;
            const distanceSquared = deltaX * deltaX + deltaY * deltaY;
            if (distanceSquared <= closestDistanceSquared) {
                closestTarget = candidate;
                closestDistanceSquared = distanceSquared;
            }
        }

        return closestTarget;
    }

    UpdateSupportAbilities(): void {
        this.SupportAbilitiesEnabled = false;
        for (const buildingID in this.Buildings) {
            const building = this.Buildings[buildingID];
            if (building.AllowSupportAbilities) {
                const radioSquadInBuilding = this.Squads.some(s => s.SquadType === "Radio Squad" && s.inBuilding === buildingID);
                if (radioSquadInBuilding) {
                    this.SupportAbilitiesEnabled = true;
                    this.UI?.supportAbilityLabel.setText('Support Status: Online').setColor('#14d114');
                    break;
                }
            }
        }

        if (!this.SupportAbilitiesEnabled) {
            this.UI?.supportAbilityLabel.setText('Support Status: Offline').setColor('#9c1b1b');
        }

    }

    CreateSquad(x: number, y: number, type: string, hostile: boolean = false): Squad {

        try {

            let squad = new Squad(this, x, y, type, hostile);

            squad.members.forEach(member => {
                this.Units.add(member);
                member.Hostile = hostile;
            });

            this.Squads.push(squad);

            if ( !hostile ) {
                this.UI!.addSquadBanner(squad);
            }

            return squad;
        }

        catch (error) {
            console.error(`Error creating squad of type ${type}:`, error);
            throw error; // rethrow the error after logging it
        }
    }

    addResource (resource: string, amount: number): void {
        switch (resource) {
            case "Manpower": this.Manpower += amount; break;
            case "Fuel": this.Fuel += amount; break;
            case "Materials": this.Materials += amount; break;
            case "Food": this.Food += amount; break;
            case "Medicine": this.Medicine += amount; break;
            default: return console.warn(`Unknown resource type: ${resource}`);
        }

        Object.values(this.Objectives).forEach(obj => {
            if ( obj.Resource && obj.Resource == resource ) {
                obj.Progress += amount;
                if ( obj.Progress >= obj.Target )
                    obj.Completed = true;
                if ( obj.Completed && obj.ResearchPointReward ) {
                    this.addResource("ResearchPoints", obj.ResearchPointReward);
                }
            }
        });

        this.UI?.updateResources();
    }

    removeResource(resource: string, amount: number): void {
        switch (resource) {
            case "Manpower": this.Manpower -= amount; break;
            case "Fuel": this.Fuel -= amount; break;
            case "Materials": this.Materials -= amount; break;
            case "Food": this.Food -= amount; break;
            case "Medicine": this.Medicine -= amount; break;
            case "ResearchPoints": this.ResearchPoints -= amount; break;
            default: return console.warn(`Unknown resource type: ${resource}`);
        }

        this.UI?.updateResources();
    }

    getResource(resource: string): number {
        switch (resource) {
            case "Manpower": return this.Manpower;
            case "Fuel": return this.Fuel;
            case "Materials": return this.Materials;
            case "Food": return this.Food;
            case "Medicine": return this.Medicine;
            case "ResearchPoints": return this.ResearchPoints;
            default: console.warn(`Unknown resource type: ${resource}`); return 0;
        }
    }

    UpdateTimeObjectives(delta: number): void {

        Object.values(this.Objectives).forEach(obj => {

            if ( obj.BuildingID && obj.BuildingObjType === "Hold" ) {
                const occupied = this.Squads.some(s => !s.Hostile && s.inBuilding === obj.BuildingID);
                if ( occupied ) {
                    obj.Progress += delta;
                }
            }

            if ( obj.surviveGameTime ) {
                obj.Progress += delta;
            }

            if ( obj.Progress >= obj.Target ) {
                obj.Completed = true;
                if ( obj.ResearchPointReward ) {
                    this.addResource("ResearchPoints", obj.ResearchPointReward);
                }
                if ( obj.Main ) {
                    this.UI!.ShowGameOverScreen(true);
                }
            }

        });

    }

    SelectBuilding (buildingID: string): void {
        const building = this.Buildings[buildingID];
        if ( !building ) return;
        console.log(building);
        // Display building info in the UI
        if ( this.UI ) {
            this.UI.selectBuildingUI(building);
        }
    }

    private formatDeltaTime(milliseconds: number): string {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, "0")}`;
    }

}

