import EasyStar from 'easystarjs';
import { Squad } from '../objects/Squad';
import { Unit } from '../objects/Unit';
import { UIScene } from './UI';
import Maps from '../data/Maps';
import Building from '../objects/Building';

export class GameScene extends Phaser.Scene {

    public map!: Phaser.Tilemaps.Tilemap;
    public easystar!: EasyStar.js;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    public mapKey: string | null = null;
    public selectedSquad: Squad | null = null;
    public UI: UIScene | null = null;
    public Difficulty: "easy" | "medium" | "hard" = "medium";
    public Objectives: ObjectivesList = {};
    public Squads: Squad[] = [];
    public EnemyUnits: Phaser.GameObjects.Group;
    public PlayerUnits: Phaser.GameObjects.Group;
    public Manpower: number = 0;
    public Fuel: number = 0;
    public Materials: number = 0;
    public Food: number = 0;
    public Medicine: number = 0;
    public ResearchPoints: number = 0;

    public CorpsePool!: Phaser.GameObjects.Group;
    public BulletPool!: Phaser.GameObjects.Group;
    public FloatingSpritePool!: Phaser.GameObjects.Group;
    public BloodParticlePool!: Phaser.GameObjects.Particles.ParticleEmitter;
    private nextCorpseIndex: number = 0;

    public DaytimeCycles: { hex: number, hour: number }[] = [
        { hex: 0x182026, hour: 0 },
        { hex: 0x0f1418, hour: 1 },
        { hex: 0x090c0f, hour: 2 },
        { hex: 0x040608, hour: 3 },
        { hex: 0x090c0f, hour: 4 },
        { hex: 0x0f1418, hour: 5 },
        { hex: 0x3e4c58, hour: 6 },
        { hex: 0xe2b45b, hour: 7 },
        { hex: 0xf6d79d, hour: 8 },
        { hex: 0xf5e5bc, hour: 9 },
        { hex: 0xfcefcc, hour: 10 },
        { hex: 0xfcf2d7, hour: 11 },
        { hex: 0xfff8e6, hour: 12 },
        { hex: 0xfffaed, hour: 13 },
        { hex: 0xfcf2d7, hour: 14 },
        { hex: 0xfcefcc, hour: 15 },
        { hex: 0xf6d79d, hour: 16 },
        { hex: 0xedc579, hour: 17 },
        { hex: 0xe2b45b, hour: 18 },
        { hex: 0xcb9939, hour: 19 },
        { hex: 0xb8882c, hour: 20 },
        { hex: 0xa0731e, hour: 21 },
        { hex: 0x576976, hour: 22 },
        { hex: 0x3e4c58, hour: 23 },
    ];

    public Day = 1;
    public DaytimeHour: number;
    public DaytimeMinute: number = 0;
    public DaytimeDelta: number = 0;
    public Buildings: { [key: string]: Building } = {};

    constructor() {
        super({ key: 'Game' });
    }

    init( data: { mapKey: string, difficulty: string }): void {
        this.mapKey = data.mapKey;
        this.Difficulty = data.difficulty as "easy" | "medium" | "hard";
    }

    create(): void {

        let MapData = Maps[this.mapKey];

        this.DaytimeHour = MapData.Hour;
        this.Manpower = MapData.Resources.Manpower;
        this.Fuel = MapData.Resources.Fuel;
        this.Materials = MapData.Resources.Materials;
        this.Food = MapData.Resources.Food;
        this.Medicine = MapData.Resources.Medicine;
        this.Objectives = MapData.Objectives;

        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(0xaa0000, 1);
        g.fillRect(0, 0, 1, 1);
        g.generateTexture('blood_particle', 1, 1);
        g.clear();

        g.fillStyle(0xffcc00, 1);
        g.fillRect(0, 0, 2, 1);
        g.generateTexture('bullet', 2, 1);

        g.destroy();

        this.lights.enable().setAmbientColor(0xf5e5bc);

        this.BulletPool = this.add.group({
            defaultKey: 'bullet',
            maxSize: 100,
            runChildUpdate: false
        });

        this.BulletPool.createMultiple({
            key: 'bullet',
            quantity: 100,
            active: false,
            visible: false
        });

        this.FloatingSpritePool = this.add.group({
            defaultKey: 'TheRoguelikeAlpha',
            maxSize: 100,
            runChildUpdate: false
        });

        this.FloatingSpritePool.createMultiple({
            key: 'TheRoguelikeAlpha',
            frame: 0,
            quantity: 50,
            active: false,
            visible: false
        });

        this.CorpsePool = this.add.group({
            defaultKey: 'TheRoguelikeAlpha',
            maxSize: 100,
            runChildUpdate: false
        });

        this.CorpsePool.createMultiple({
            key: 'TheRoguelikeAlpha',
            frame: 0,
            quantity: 50,
            active: false,
            visible: false
        });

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
            this.map.addTilesetImage('The Ground v2-4', 'TheGround')!,
            this.map.addTilesetImage('The Ground v2-4 Alpha', 'TheGroundAlpha')!,
            this.map.addTilesetImage('The Roguelike 1-15-16', 'TheRoguelike')!,
            this.map.addTilesetImage('The Roguelike 1-15-16 Alpha', 'TheRoguelikeAlpha')!,
        ];

        this.map.createLayer('Ground', tilesets, 0, 0).setLighting(true);
        this.map.createLayer('Ground_Overlay', tilesets, 0, 0).setLighting(true);
        this.map.createLayer('Collision', tilesets, 0, 0)!.setCollisionByExclusion([-1]).setAlpha(0).setLighting(true);

        this.map.objects.forEach((objectLayer) => {
            if ( objectLayer.name === 'Buildings' ) {
                objectLayer.objects.forEach((object) => {
                    this.Buildings[object.properties[0].value] = new Building(this, object);
                });
            }
        });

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
        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels).setZoom(2);

        this.Squads = [];
        this.PlayerUnits = this.add.group({ runChildUpdate: true });
        this.EnemyUnits = this.add.group({ runChildUpdate: true });

        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if ( pointer.middleButtonDown() ) {
                if ( this.selectedSquad ) {
                    this.selectedSquad.deselect();
                }
            } 
            else if ( pointer.rightButtonDown() ) {
                const worldPoint = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
                this.IssueContextualOrder(worldPoint);
                return;
            }
        });

        // create starting command squad;
        let CommandSquad = this.CreateFriendlySquad(312, 503, "command_squad");
        let EnemySquad = this.CreateEnemySquad(518, 293, "small_zombie_horde");

        this.scene.launch('UI');
        this.UI = this.scene.get('UI') as UIScene;
    }

    public SpawnBullet(start: WorldPosition, destination: WorldPosition): void {
        const bullet = this.BulletPool.get(start.x, start.y) as Phaser.GameObjects.Sprite | null;
        if (!bullet) return;

        bullet.setActive(true)
            .setVisible(true)
            .setOrigin(0.5)
            .setDisplaySize(2, 1)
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
            y: position.y - 32,
            alpha: 0,
            duration: 500,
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
            .setTexture('TheRoguelikeAlpha', frame)
            .setPosition(position.x, position.y)
            .setActive(true)
            .setVisible(true)
            .setOrigin(0.5)
            .setDisplaySize(6, 8)
            .setDepth(1)
            .setRotation(Phaser.Math.FloatBetween(0, Math.PI * 2))
            .setTint(0xffe6e6)
            .setTintMode(Phaser.TintModes.MULTIPLY)
            .setLighting(true);
    }

    public EmitBloodSplatter(position: WorldPosition): void {
        this.BloodParticlePool.explode(12, position.x, position.y);
    }

    public IssueContextualOrder( target: Building | Phaser.Tilemaps.Tile | WorldPosition, squad: Squad | null = this.selectedSquad ): void {
        if (!squad) return;

        if (target instanceof Building) {
            const center = target.getCenter();
            squad.IssueOrder({
                type: 'OccupyBuilding',
                buildingID: target.ID,
                destination: { x: center.x, y: center.y }
            });
            return;
        }

        const tile = target instanceof Phaser.Tilemaps.Tile
            ? target
            : this.map.getTileAtWorldXY(target.x, target.y, true);
        if (!tile) return;

        const collisionTile = this.map.getTileAt(tile.x, tile.y, false, 'Collision');
        if (collisionTile && collisionTile.index !== -1) return;

        squad.IssueOrder({
            type: 'Move',
            destination: { x: tile.getCenterX(), y: tile.getCenterY() }
        });
    }

    update(time: number, delta: number): void {

        this.easystar.calculate();

        if ( this.input.keyboard.checkDown(this.cursors.space, 500) ) {
            // force game completion
            Object.keys(this.Objectives).forEach((key) => {
                let obj = this.Objectives[key];
                obj.Progress = obj.Target; // Mark objective as completed
            });
        }

        Object.values(this.Buildings).forEach((building) => {
            building.update(time, delta);
        });

        if (this.cursors.up.isDown) this.cameras.main.scrollY -= 4;
        if (this.cursors.down.isDown) this.cameras.main.scrollY += 4;
        if (this.cursors.left.isDown) this.cameras.main.scrollX -= 4;
        if (this.cursors.right.isDown) this.cameras.main.scrollX += 4;

        this.Squads.forEach(squad => squad.update(time, delta));
        this.UpdateTimeObjectives(delta);

        this.DaytimeDelta += delta;

        if ( this.DaytimeDelta >= 2000 ) {
            this.DaytimeDelta = 0;
            this.DaytimeMinute++;
            let CurrentPhase = this.DaytimeCycles[this.DaytimeHour];
            let NextPhase = this.DaytimeCycles[(this.DaytimeHour + 1) % 24];
            // Calulate the color of the ambient light
            let r = Phaser.Math.Linear(CurrentPhase.hex >> 16 & 0xFF, NextPhase.hex >> 16 & 0xFF, this.DaytimeMinute / 60);
            let g = Phaser.Math.Linear(CurrentPhase.hex >> 8 & 0xFF, NextPhase.hex >> 8 & 0xFF, this.DaytimeMinute / 60);
            let b = Phaser.Math.Linear(CurrentPhase.hex & 0xFF, NextPhase.hex & 0xFF, this.DaytimeMinute / 60);
            let color = (r << 16) + (g << 8) + b;
            this.lights.setAmbientColor(color);
            this.UI.updateTime();
        }

        if ( this.DaytimeMinute == 60 ) {
            this.DaytimeMinute = 0;
            this.DaytimeHour++;
            if ( this.DaytimeHour == 24 ) {
                this.DaytimeHour = 0;
                this.DaytimeMinute = 0;
                this.Day++;
                this.OnNewDay();
            }
            this.UI.updateTime();
        }

        // Handle combat between units
        const activeFriendlies = this.PlayerUnits.getChildren().filter(u => (u as Unit).Alive) as Unit[];
        const activeEnemies = this.EnemyUnits.getChildren().filter(u => (u as Unit).Alive) as Unit[];

        if (activeFriendlies.length > 0 && activeEnemies.length > 0) {
            const friendlyTree = new Phaser.Structs.RTree();
            const enemyTree = new Phaser.Structs.RTree();

            activeFriendlies.forEach(u => friendlyTree.insert({ left: u.x, top: u.y, right: u.x, bottom: u.y, unit: u }));
            activeEnemies.forEach(u => enemyTree.insert({ left: u.x, top: u.y, right: u.x, bottom: u.y, unit: u }));

            activeFriendlies.forEach(unit => {
                if ( unit.Alive && unit.attackCooldown <= 0 ) {
                    unit.weapon.forEach(weapon => {
                        const target = this.findTarget(unit, enemyTree, weapon);
                        if (target)
                            unit.attack(target, unit);
                    });
                }
            });

            activeEnemies.forEach(unit => {
                if ( unit.Alive && unit.attackCooldown <= 0 ) {
                    unit.weapon.forEach(weapon => {
                        const target = this.findTarget(unit, friendlyTree, weapon);
                        if (target) {
                            unit.attack(target, unit);
                        }
                    });
                }
            });

            // make enemies move towards the nearest player unit if they are in sight range
            activeEnemies.forEach(unit => {

                if ( !unit.Alive ) return;

                // 96 pixels sight range
                let sightRange = 96;

                const candidates = friendlyTree.search({
                    minX: unit.x - sightRange, minY: unit.y - sightRange,
                    maxX: unit.x + sightRange, maxY: unit.y + sightRange
                }) as { unit: Unit }[];

                const target = candidates.length > 0 ? candidates[0].unit : null;

                let distanceToTarget = target ? Phaser.Math.Distance.Between(unit.x, unit.y, target.x, target.y) : Infinity;

                if (target && distanceToTarget <= sightRange && unit.repathCooldown <= 0) {
                    const endTile = this.map.getTileAtWorldXY(target.x, target.y, true);
                    const startTile = this.map.getTileAtWorldXY(unit.x, unit.y, true);
                    unit.repathCooldown = 1500;

                    this.easystar.findPath(startTile.x, startTile.y, endTile.x, endTile.y, (path) => {
                        if (path) {
                            unit.moveAlongPath(path);
                        }
                            
                    });
                }

            });

        }

    }

    private findTarget(unit: Unit, tree: Phaser.Structs.RTree, weapon: { name: string; cooldown: number; range: number }): Unit | null {
        const range = weapon.range;
        const candidates = tree.search({
            minX: unit.x - range, minY: unit.y - range,
            maxX: unit.x + range, maxY: unit.y + range
        }) as { unit: Unit }[];

        for (const node of candidates) {
            if (Phaser.Math.Distance.Between(unit.x, unit.y, node.unit.x, node.unit.y) <= range) {
                return node.unit;
            }
        }
        return null;
    }

    CreateFriendlySquad(x: number, y: number, type: string): Squad {
        try {
            let squad = new Squad(this, x, y, type);
            squad.members.forEach(member => {
                this.PlayerUnits.add(member);
                member.Hostile = false;
            });
            this.Squads.push(squad);
            return squad;
        }
        catch (error) {
            console.error(`Error creating friendly squad of type ${type}:`, error);
            throw error; // rethrow the error after logging it
        }
    }

    CreateEnemySquad(x: number, y: number, type: string): Squad {
        let squad = new Squad(this, x, y, type);
        squad.members.forEach(member => {
            this.EnemyUnits.add(member);
        });
        this.Squads.push(squad);
        squad.setHostile();
        return squad;
    }

    OnNewDay(): void {
        // Reserved for per-day events (resource ticks, spawns, etc.)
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
            }
        });

        this.UI?.updateResources();
    }

    UpdateTimeObjectives(delta: number): void {
        Object.values(this.Objectives).forEach(obj => {
            if ( obj.Target === undefined || obj.Completed || obj.Resource ) return;
            if ( obj.BuildingID ) {
                const occupied = this.Squads.some(s => !s.Hostile && s.inBuilding === obj.BuildingID);
                if ( !occupied ) return;
            }
            obj.Progress += delta;
            if ( obj.Progress >= obj.Target ) {
                obj.Completed = true;

                if ( obj.Main ) {
                    this.UI.ShowGameOverScreen(true);
                    // Trigger end of game or next phase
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

}