import EasyStar from 'easystarjs';
import { Squad } from '../objects/Squad';
import { Unit } from '../objects/Unit';
import { UIScene } from './UI';
import Maps from '../data/Maps';
import EnemyUnits from '../data/Enemy_Units';
import Building from '../objects/Building';
import Abilities from '../data/Abilities';
import { DayNightCycle, playRandomMusicTrack, formatDeltaTime, PlayRandomAcknowledgedSound, getMusicVolume } from '../utils';

export class GameScene extends Phaser.Scene {

    private static readonly TARGET_ROTATION_STEP = Math.PI / 36;

    public map!: Phaser.Tilemaps.Tilemap;
    public easystar!: EasyStar.js;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    public mapKey!: string;
    public selectedSquad: Squad[] | null = null;
    public selectedBuilding: Building | null = null;
    public UI!: UIScene;
    public Difficulty: "easy" | "medium" | "hard" = "easy";
    public Objectives: ObjectivesList = {};
    public Squads: Squad[] = [];
    public Units!: Phaser.GameObjects.Group;
    private CombatTree: Phaser.Structs.RTree = new Phaser.Structs.RTree();
    public Manpower: number = 0;
    public Fuel: number = 0;
    public Materials: number = 0;
    public Food: number = 0;
    public Medicine: number = 0;
    public ResearchPoints: number = 0;
    public InitialPlayerDeploymentArea: Phaser.GameObjects.Rectangle | null = null;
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

    public TargetAreaIndicator!: Phaser.GameObjects.Line | Phaser.GameObjects.Arc | null;
    public TargetAreaRotation: number = 0;
    public TargetingAbility: boolean = false;
    public CurrentTargetingAbilityKey: string = '';
    public SupportAbilitiesEnabled: boolean = false;
    public SupportAbilities: { [key: string]: {Name: string, Cooldown: number, MaxCooldown: number, Ready: boolean, Label: Phaser.GameObjects.Text | null} } = {};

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

        const MapData = Maps[this.mapKey];

        this.gameReady = false;
        this.Day = 1;
        this.ResearchPoints = 0;
        this.Buildings = {};
        this.EnemySpawnPoints = [];
        this.InitialPlayerDeploymentArea = null;
        this.selectedSquad = null;
        this.TargetingAbility = false;
        this.CurrentTargetingAbilityKey = "";
        this.TargetAreaRotation = 0;
        this.TargetAreaIndicator = null;
        this.SupportAbilitiesEnabled = false;
        this.CombatTree.clear();

        this.resetSupportAbilities();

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
        this.Objectives = Phaser.Utils.Objects.DeepCopy(MapData.Objectives) as ObjectivesList;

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

        const addTileset = (name: string, textureKey: string): Phaser.Tilemaps.Tileset | null =>
            this.map.tilesets.some(tileset => tileset.name === name)
                ? this.map.addTilesetImage(name, textureKey)
                : null;

        const tilesets = [
            addTileset('The Ground v2-4', 'TheGround'),
            addTileset('The Ground v2-4 Alpha', 'TheGroundAlpha'),
            addTileset('The Roguelike 1-15-16', 'TheRoguelike'),
            addTileset('The Roguelike 1-15-16 Alpha', 'TheRoguelikeAlpha'),
        ].filter((tileset): tileset is Phaser.Tilemaps.Tileset => tileset !== null);

        this.map.createLayer('Ground', tilesets, 0, 0).setLighting(true);
        this.map.createLayer('Ground_Overlay', tilesets, 0, 0).setLighting(true);
        this.map.createLayer('Collision', tilesets, 0, 0)!.setCollisionByExclusion([-1]).setAlpha(0).setLighting(true);

        for (const objectLayer of this.map.objects) {
            if ( objectLayer.name === 'Buildings' ) {
                for (const object of objectLayer.objects) {
                    this.Buildings[object.properties[0].value] = new Building(this, object);
                }
            }
            if ( objectLayer.name === 'Markers' ) {
                for (const object of objectLayer.objects) {
                    if (object.type === 'InitialPlayerDeploymentArea') {
                        this.InitialPlayerDeploymentArea = this.add.rectangle(object.x, object.y, object.width, object.height, 0x0000ff, 0.3).setOrigin(0, 0);
                    }
                    if (object.type === 'EnemySpawn') {
                        this.EnemySpawnPoints.push(new Phaser.Math.Vector2(object.x, object.y));
                    }
                }
            }
        }

        const deploymentArea = this.InitialPlayerDeploymentArea;
        if (!deploymentArea) {
            throw new Error(`Map "${this.mapKey}" is missing an InitialPlayerDeploymentArea marker.`);
        }

        this.fog = this.add.graphics().fillStyle(0x00001a, 0.7).fillRect(0, 0, this.map.widthInPixels, this.map.heightInPixels).setDepth(10000);

        // This Graphics object supplies the alpha mask, but isn't rendered normally.
        this.visionMask = this.make.graphics();

        this.fog.enableFilters();

        // true means inverted: circles become holes in the fog.
        this.fog.filters?.internal.addMask(this.visionMask, true, this.cameras.main);

        const grid: number[][] = [];
        for (let y = 0; y < this.map.height; y++) {
            const row: number[] = [];
            for (let x = 0; x < this.map.width; x++) {
                const tile = this.map.getTileAt(x, y, false, 'Collision');
                row.push(tile && tile.index !== -1 ? 1 : 0);
            }
            grid.push(row);
        }

        this.easystar = this.createPathfinder(grid);

        this.cursors = this.input.keyboard!.createCursorKeys();

        this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels).setZoom(4);

        this.Squads = [];
        this.Units = this.add.group({ runChildUpdate: true });

        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {

            // if middle mouse is moved, zoom in/out

            if ( pointer.middleButtonDown() ) {
                let speedModifier = 32; // You can adjust this value to control the scrolling speed
                this.cameras.main.scrollX -= pointer.velocity.x * speedModifier * this.game.loop.delta / 1000;
                this.cameras.main.scrollY -= pointer.velocity.y * speedModifier * this.game.loop.delta / 1000;
            }

            if ( pointer.button === 0 && pointer.leftButtonDown() ) {
                if (this.TargetingAbility) {
                    this.UseSupportAbility(this.CurrentTargetingAbilityKey, pointer.worldX, pointer.worldY);
                } else {
                    this.startSelectionDrag(pointer);
                }
            }

            if ( pointer.middleButtonDown() ) {
                if ( this.selectedSquad ) {
                    this.selectedSquad.forEach(squad => squad.deselect());
                    this.selectedBuilding = null;
                }
                this.UI?.hideCurrentlySelected();
            }

            else if ( pointer.rightButtonDown() ) {
                if (this.TargetingAbility && pointer.rightButtonDown()) {
                    console.log(`Cancelled targeting for ability: ${this.CurrentTargetingAbilityKey}`);
                    this.cancelAbilityTargeting();
                    return;
                }
                const worldPoint = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
                this.IssueContextualOrder(worldPoint);
                return;
            }

        });

        this.input.on('wheel', (pointer: Phaser.Input.Pointer, currentlyOver: any, dx: number, dy: number, dz: number) => {
            this.RotateTargetArea(dy);
            if ( !this.TargetingAbility ) {
                const zoomSpeed = 0.001; // Adjust this value to control zoom speed
                if ( this.cameras.main.zoom < 3 && dy > 0 ) return;
                if ( this.cameras.main.zoom > 5 && dy < 0 ) return;
                this.cameras.main.zoom -= dy * zoomSpeed;
            }
        });

        this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
            if (this.TargetingAbility) {
                this.TargetAreaIndicator?.setPosition(pointer.worldX, pointer.worldY);
            }
            this.updateSelectionDrag(pointer);
        });

        this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => this.finishSelectionDrag(pointer));

        const ui = this.scene.get('UI') as UIScene;
        this.UI = ui;
        let loadedTracks: Phaser.Sound.BaseSound[] = [];
        let currentMusicTrack: Phaser.Sound.BaseSound | null = null;

        const playNextMusicTrack = (): void => {
            const availableTracks = loadedTracks.filter(track => track !== currentMusicTrack);
            if (availableTracks.length === 0) return;
            currentMusicTrack = playRandomMusicTrack(availableTracks);
            currentMusicTrack.once(Phaser.Sound.Events.COMPLETE, playNextMusicTrack);
            currentMusicTrack.play({ loop: false, volume: getMusicVolume(this) });
        };

        const onUIReady = () => {
            const deploymentPoint = deploymentArea.getBounds().getRandomPoint();

            const commandSquad = this.CreateSquad(deploymentPoint.x, deploymentPoint.y, "command_squad" );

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

            const tracks = ['Track1', 'Track2', 'Track3', 'Track4', 'Track5', 'Track6', 'Track7', 'Track8', /*'Track9'*/];
            loadedTracks = tracks.map(track => this.sound.add(track, { loop: false, volume: getMusicVolume(this) }));
            playNextMusicTrack();

        };

        ui.events.once(Phaser.Scenes.Events.CREATE, onUIReady);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            ui.events.off(Phaser.Scenes.Events.CREATE, onUIReady);
            loadedTracks.forEach(track => {
                if (track.isPlaying) track.stop();
                track.destroy();
            });
            loadedTracks = [];
            currentMusicTrack = null;
        });

        this.scene.launch('UI');

    }

    private createPathfinder(grid: number[][]): EasyStar.js {
        const pathfinder = new EasyStar.js();
        pathfinder.setGrid(grid);
        pathfinder.setAcceptableTiles([0]);
        pathfinder.enableDiagonals();
        pathfinder.disableCornerCutting();
        return pathfinder;
    }

    getEnemiesInRadius(x: number, y: number, radius: number, tree: Phaser.Structs.RTree): Unit[] {
        const unitsInRadius: Unit[] = [];
        const candidates = tree.search({ minX: x - radius, minY: y - radius, maxX: x + radius, maxY: y + radius }) as { unit?: Unit }[];
        for (const { unit } of candidates) {
            if (!unit || !unit.active || !unit.Alive || !unit.Hostile || unit.inBuilding !== null) continue;
            const dx = unit.x - x;
            const dy = unit.y - y;
            if (dx * dx + dy * dy <= radius * radius) unitsInRadius.push(unit);
        }
        return unitsInRadius;
    }

    private getPointsAlongLine(line: Phaser.Geom.Line, quantity: number = 11): WorldPosition[] {
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new Error(`Line point quantity must be a positive integer; received ${quantity}.`);
        }
        if (quantity === 1) {
            const point = line.getPoint(0.5);
            return [{ x: point.x, y: point.y }];
        }
        return Array.from({ length: quantity }, (_, index) => {
            const point = line.getPoint(index / (quantity - 1));
            return { x: point.x, y: point.y };
        });
    }

    private getStaggeredAbilityConfig(key: string, definition: AbilityDefinition): { iterations: number; delay: number } {
        const iterations = definition.Iterations;
        const delay = definition.IterationDelay;
        if (iterations === undefined || !Number.isInteger(iterations) || iterations < 1) {
            throw new Error(`Staggered support ability "${key}" must define a positive integer Iterations value.`);
        }
        if (delay === undefined || !Number.isFinite(delay) || delay < 0) {
            throw new Error(`Staggered support ability "${key}" must define a non-negative IterationDelay value.`);
        }
        return { iterations, delay };
    }

    private scheduleSupportAbilityIterations(iterations: number, delay: number, callback: (index: number) => void ): void {
        for (let index = 0; index < iterations; index++) {
            this.time.delayedCall(index * delay, () => callback(index));
        }
    }

    getEnemiesIntersectingLine( line: Phaser.Geom.Line, tree: Phaser.Structs.RTree, width: number = 0 ): Unit[] {
        const padding = width / 2;

        const candidates = tree.search({
            minX: line.left - padding,
            minY: line.top - padding,
            maxX: line.right + padding,
            maxY: line.bottom + padding
        }) as { unit?: Unit }[];

        return candidates.map(candidate => candidate.unit).filter((unit): unit is Unit => {
                return Boolean(unit && unit.active && unit.Alive && unit.Hostile && unit.inBuilding === null);
        })
        .filter(unit => {
            if (width === 0)
                return Phaser.Geom.Intersects.LineToRectangle( line, unit.getBounds() );
            const unitRadius = Math.max(unit.displayWidth, unit.displayHeight) / 2;
            const hitArea = new Phaser.Geom.Circle( unit.x, unit.y, unitRadius + padding );
            return Phaser.Geom.Intersects.LineToCircle(line, hitArea);
        });
    }

    private rebuildCombatTree(activeUnits: Unit[]): void {
        this.CombatTree.clear();
        this.CombatTree.load(activeUnits.map(unit => {
            const bounds = unit.getBounds();
            return {
                left: bounds.left,
                top: bounds.top,
                right: bounds.right,
                bottom: bounds.bottom,
                unit
            };
        }));

        Object.values(this.Buildings).forEach(building => {
            const bounds = building.getBounds();
            this.CombatTree.insert({
                left: bounds.left,
                top: bounds.top,
                right: bounds.right,
                bottom: bounds.bottom,
                building
            });
        });
    }

    private refreshCombatTree(): void {
        const activeUnits = this.Units.getChildren().filter(unit => (unit as Unit).Alive) as Unit[];
        this.rebuildCombatTree(activeUnits);
    }

    update(time: number, delta: number): void {

        if (!this.gameReady) return;

        if ( this.input.activePointer.middleButtonDown() ) {
            let speedModifier = 16; // You can adjust this value to control the scrolling speed
            this.cameras.main.scrollX -= this.input.activePointer.velocity.x * speedModifier * this.game.loop.delta / 1000;
            this.cameras.main.scrollY -= this.input.activePointer.velocity.y * speedModifier * this.game.loop.delta / 1000;
        }

        this.visionMask.clear();
        this.visionMask.fillStyle(0xffffff, 1);

        this.updateSupportCooldowns(delta);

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
                        if (event.SpawnEnemyUnits) this.spawnEnemyUnits(event.SpawnEnemyUnits);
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

        this.rebuildCombatTree(activeUnits);

        const healingSquads = this.findHealingSquads(this.CombatTree, activeUnits);
        this.Squads.forEach(squad => {
            squad.updateHealing(delta, healingSquads.has(squad));
        });
        
        activeUnits.forEach(unit => unit.attackTargets(this.CombatTree));

        const friendlyUnits = activeUnits.filter(unit => unit.active && !unit.Hostile && unit.inBuilding === null);

        activeUnits.forEach(unit => {
            if (unit.Hostile && unit.Alive && unit.active)
                unit.updatePursuit(this.CombatTree, friendlyUnits);
        });

    }

    private spawnEnemyUnits(spawns: { UnitType: string; Quantity: number }[]): void {
        if (this.EnemySpawnPoints.length === 0) {
            throw new Error(`Map "${this.mapKey}" has an enemy wave but no EnemySpawn markers.`);
        }
        const point = this.EnemySpawnPoints[Phaser.Math.Between(0, this.EnemySpawnPoints.length - 1)];
        for (const spawn of spawns) {
            for (let index = 0; index < spawn.Quantity; index++) {
                this.CreateEnemyUnit(point.x, point.y, spawn.UnitType);
            }
        }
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
                    if (!(child instanceof Unit) || !child.active || !child.visible || !child.Alive || !child.squad || child.squad.Hostile) continue;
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
            PlayRandomAcknowledgedSound(this);
            return;
        }

        const tile = target instanceof Phaser.Tilemaps.Tile ? target : this.map.getTileAtWorldXY(target.x, target.y, true);
        if (!tile) return;

        const collisionTile = this.map.getTileAt(tile.x, tile.y, false, 'Collision');
        if (collisionTile && collisionTile.index !== -1) return;

        squad.forEach(s => s.IssueOrder({ type: 'Move', destination: { x: tile.getCenterX(), y: tile.getCenterY() }}));
        PlayRandomAcknowledgedSound(this);
    }

    private resetSupportAbilities(): void {
        this.SupportAbilities = {};
        for (const [key, ability] of Object.entries(Abilities)) {
            this.SupportAbilities[key] = {
                Name: ability.Name, Cooldown: 0, MaxCooldown: ability.Cooldown, Ready: true, Label: null
            };
        }
    }

    private updateSupportCooldowns(delta: number): void {
        for (const ability of Object.values(this.SupportAbilities)) {
            ability.Cooldown = Math.max(0, ability.Cooldown - delta);
            ability.Ready = ability.Cooldown === 0;
            ability.Label?.setText(`${ability.Name}: ${ability.Ready ? 'Ready' : formatDeltaTime(ability.Cooldown)}`);
        }
    }

    ActivateAbilityTargeting(key: string): void {

        this.TargetAreaIndicator?.destroy();
        this.TargetAreaIndicator = null;
        this.TargetAreaRotation = 0;
        
        const ability = this.SupportAbilities[key];

        if (!ability) {
            console.warn(`Unknown support ability "${key}".`);
            return;
        }

        if (!ability.Ready) return;

        console.log("Activating targeting for ability: " + key);

        this.TargetingAbility = true;
        this.CurrentTargetingAbilityKey = key;

        const definition = Abilities[key];

        if (definition.Targeting === "Line" && definition.Length) {
            const halfLength = definition.Length / 2;
            this.TargetAreaIndicator = this.add
                .line(0, 0, -halfLength, 0, halfLength, 0, 0x00ff00, 0.3)
                .setOrigin(0.5)
                .setRotation(this.TargetAreaRotation);
        } else if ( definition.Radius ) {
            this.TargetAreaIndicator = this.add.circle(0, 0, definition.Radius, 0x00ff00, 0.3);
        }

    }

    RotateTargetArea(wheelDeltaY: number): void {
        if (!this.TargetingAbility || wheelDeltaY === 0 || !(this.TargetAreaIndicator instanceof Phaser.GameObjects.Line)) return;

        const rotation = this.TargetAreaRotation + Math.sign(wheelDeltaY) * GameScene.TARGET_ROTATION_STEP;
        this.TargetAreaRotation = Math.atan2(Math.sin(rotation), Math.cos(rotation));
        this.TargetAreaIndicator.setRotation(this.TargetAreaRotation);
    }

    GetSupportAbilityTargetArea(key: string, x: number, y: number, rotation: number = this.TargetAreaRotation ): SupportAbilityTargetArea | null {
        const definition = Abilities[key];
        if (!definition) return null;

        const center = { x, y };
        if (definition.Targeting === "Line" && definition.Length) {
            const halfLength = definition.Length / 2;
            const offsetX = Math.cos(rotation) * halfLength;
            const offsetY = Math.sin(rotation) * halfLength;
            return {
                Targeting: "Line",
                Center: center,
                Start: { x: x - offsetX, y: y - offsetY },
                End: { x: x + offsetX, y: y + offsetY },
                Length: definition.Length,
                Rotation: rotation
            };
        }
        if (definition.Radius) {
            return { Targeting: "Radius", Center: center, Radius: definition.Radius };
        }
        return { Targeting: "Point", Center: center };
    }

    UseSupportAbility(key: string, x: number = 0, y: number = 0): SupportAbilityTargetArea | null {
        const ability = this.SupportAbilities[key];

        if (!ability) {
            this.cancelAbilityTargeting();
            console.warn(`Unknown support ability "${key}".`);
            return null;
        }

        if (!ability.Ready) return null;

        const targetArea = this.GetSupportAbilityTargetArea(key, x, y);
        const definition = Abilities[key];
        const iterationConfig = definition.Staggered ? this.getStaggeredAbilityConfig(key, definition) : null;
        
        let targetedEnemies: Unit[] = [];
        let scheduledIterations = 0;

        const queryRadius = (center: WorldPosition, radius: number): Unit[] => {
            this.refreshCombatTree();
            return this.getEnemiesInRadius(center.x, center.y, radius, this.CombatTree);
        };

        const applyToTargets = (enemies: Unit[]): void => {
            enemies.forEach(enemy => {
                // Apply ability-specific logic.
            });
        };

        if (targetArea?.Targeting === "Radius") {
            if (iterationConfig) {
                const impactRadius = definition.ImpactRadius;
                if (!impactRadius || impactRadius <= 0) {
                    throw new Error(`Staggered radius support ability "${key}" must define a positive ImpactRadius value.`);
                }
                const scatterArea = new Phaser.Geom.Circle(
                    targetArea.Center.x,
                    targetArea.Center.y,
                    targetArea.Radius
                );
                scheduledIterations = iterationConfig.iterations;
                this.scheduleSupportAbilityIterations(iterationConfig.iterations, iterationConfig.delay, () => {
                        const impactPoint = scatterArea.getRandomPoint();
                        targetedEnemies = queryRadius(impactPoint, impactRadius);
                        applyToTargets(targetedEnemies);
                    }
                );
            } else {
                targetedEnemies = queryRadius(targetArea.Center, targetArea.Radius); 
                applyToTargets(targetedEnemies);
            }
        } else if (targetArea?.Targeting === "Line") {
            const line = new Phaser.Geom.Line(
                targetArea.Start.x,
                targetArea.Start.y,
                targetArea.End.x,
                targetArea.End.y
            );
            const radius = definition.Radius;
            if (iterationConfig) {
                if (!radius || radius <= 0) {
                    throw new Error(`Staggered line support ability "${key}" must define a positive Radius value.`);
                }
                const points = this.getPointsAlongLine(line, iterationConfig.iterations);
                scheduledIterations = iterationConfig.iterations;
                this.scheduleSupportAbilityIterations(
                    iterationConfig.iterations,
                    iterationConfig.delay,
                    index => { 
                        targetedEnemies = queryRadius(points[index], radius);
                        applyToTargets(targetedEnemies);
                    }
                );
            } else {
                this.refreshCombatTree();
                targetedEnemies = this.getEnemiesIntersectingLine(line, this.CombatTree);
                applyToTargets(targetedEnemies);
            }
        }

        const targetSummary = scheduledIterations > 0 ? `${scheduledIterations} iterations scheduled.` : `${targetedEnemies.length} enemies found in target area.`;
        console.warn(`Support ability "${ability.Name}" has no gameplay effect yet. ${targetSummary}`);
        ability.Cooldown = ability.MaxCooldown;
        ability.Ready = ability.Cooldown === 0;
        ability.Label?.setText(`${ability.Name}: ${ability.Ready ? 'Ready' : formatDeltaTime(ability.Cooldown)}`);
        this.cancelAbilityTargeting();
        return targetArea;
    }

    private cancelAbilityTargeting(): void {
        this.TargetingAbility = false;
        this.CurrentTargetingAbilityKey = '';
        this.TargetAreaIndicator?.destroy();
        this.TargetAreaIndicator = null;
    }

    private findHealingSquads(tree: Phaser.Structs.RTree, units: Unit[]): Set<Squad> {
        const squads = new Set<Squad>();
        for (const source of [...Object.values(this.Buildings), ...units]) {
            if (!source.active || !(source.HealingRadius > 0)) continue;
            if (source instanceof Unit) {
                if (!source.Alive || source.Hostile || !source.squad || source.squad.Hostile) continue;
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
                if (!unit || !unit.Alive || unit.Hostile || !unit.squad || unit.squad.Hostile) continue;
                const dx = unit.x - center.x;
                const dy = unit.y - center.y;
                if (dx * dx + dy * dy <= radius * radius) squads.add(unit.squad);
            }
        }
        return squads;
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
        if (!this.SupportAbilitiesEnabled)
            this.UI?.supportAbilityLabel.setText('Support Status: Offline').setColor('#9c1b1b');
    }

    CreateSquad(x: number, y: number, type: string): Squad {
        try {
            let squad = new Squad(this, x, y, type);
            squad.members.forEach(member => {
                this.Units.add(member);
            });
            this.Squads.push(squad);
            this.UI!.addSquadBanner(squad);
            return squad;
        } catch (error) {
            console.error(`Error creating squad of type ${type}:`, error);
            throw error; // rethrow the error after logging it
        }
    }

    CreateEnemyUnit(x: number, y: number, type: string): Unit {
        if (!EnemyUnits[type]) throw new Error(`Unknown enemy unit type "${type}".`);
        const tile = this.map.getTileAtWorldXY(x, y, true);
        if (!tile) throw new Error(`No tile found at enemy spawn point (${x}, ${y}).`);
        const unit = new Unit(this, Phaser.Math.Between(tile.getLeft(), tile.getRight()), Phaser.Math.Between(tile.getTop(), tile.getBottom()), type);
        unit.Hostile = true;
        unit.setVisible(false);
        this.Units.add(unit);
        return unit;
    }

    addResource (resource: string, amount: number): void {
        switch (resource) {
            case "Manpower": this.Manpower += amount; break;
            case "Fuel": this.Fuel += amount; break;
            case "Materials": this.Materials += amount; break;
            case "Food": this.Food += amount; break;
            case "Medicine": this.Medicine += amount; break;
            case "ResearchPoints": this.ResearchPoints += amount; break;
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

}
