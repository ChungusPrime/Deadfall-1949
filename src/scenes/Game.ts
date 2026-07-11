import EasyStar from 'easystarjs';
import { Squad } from '../objects/Squad';
import { Unit } from '../objects/Unit';
import MapScripts from '../maps';
import { UIScene } from './UI';

export class GameScene extends Phaser.Scene {

    public map!: Phaser.Tilemaps.Tilemap;
    public easystar!: EasyStar.js;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private hoveredTile: Phaser.Tilemaps.Tile | null = null;
    public mapKey: string | null = null;
    public selectedSquad: Squad | null = null;
    public UI: UIScene | null = null;

    public Squads: Squad[] = [];
    public EnemyUnits: Phaser.GameObjects.Group;
    public PlayerUnits: Phaser.GameObjects.Group;

    public Manpower: number = 0;
    public Materials: number = 0;
    public Fuel: number = 0;
    public Food: number = 0;
    public Medicine: number = 0;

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
    public DaytimeMinute: number;
    public DaytimeDelta: number = 0;

    public BuildingFrameMap: { [key: string]: number } = {
        'Barracks': 1911,
        'CommandBunker': 1907,
        'Pillbox': 1906,
        'Dwelling': 1912,
        'Farm': 1913,
        'Chapel': 1915,
    };

    public Buildings: { [id: string]: { ID: string, Squads: Squad[], Health: number, Resources: any, Capacity: number, Sprite: Phaser.GameObjects.Sprite } } = {}

    constructor() {
        super({ key: 'Game' });
    }

    init( data: { mapKey: string }): void {
        this.mapKey = data.mapKey;
    }

    create(): void {

        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(0xaa0000, 1);
        g.fillRect(0, 0, 1, 1);
        g.generateTexture('blood_particle', 1, 1);
        g.destroy();

        this.lights.enable().setAmbientColor(0xf5e5bc);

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
                    let building = this.physics.add.sprite(
                        object.x, object.y, 'TheRoguelikeAlpha', this.BuildingFrameMap[object.type])
                        .setOrigin(0, 1)
                        .setDisplaySize(object.width, object.height)
                        .setData('type', object.type)
                        .setData('name', object.name)
                        .setData('id', object.properties[0].value)
                        .setDepth(1)
                        .setInteractive({ useHandCursor: true })
                        .setLighting(true)
                        .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
                            if ( pointer.leftButtonDown() ) {
                                this.SelectBuilding(object.properties[0].value);
                            } else if ( pointer.rightButtonDown() ) {
                                if ( this.selectedSquad ) {
                                    this.selectedSquad.enterBuilding(object.properties[0].value);
                                }
                            }
                        });
                    this.Buildings[object.properties[0].value] = { ID: object.properties[0].value, Squads: [], Health: 1000, Resources: {}, Capacity: 1, Sprite: building };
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

            if ( pointer.rightButtonDown() ) {

                if ( !this.selectedSquad ) return;

                const worldPoint = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
                const tile = this.map.getTileAtWorldXY(worldPoint.x, worldPoint.y, true);
                if (tile) {
                    const collTile = this.map.getTileAtWorldXY(worldPoint.x, worldPoint.y, false, this.cameras.main, 'Collision');
                    if (collTile && collTile.index !== -1) return;

                    const startTile = this.map.worldToTileXY(this.selectedSquad.leadUnit!.x, this.selectedSquad.leadUnit!.y)!;
                    this.easystar.findPath(startTile.x, startTile.y, tile.x, tile.y, (path) => {
                        if (path) {
                            this.selectedSquad!.move(path);
                        }
                    });
                    this.easystar.calculate();
                }

            } 
            else if ( pointer.leftButtonDown() ) {

            }
        });

        this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
            const worldPoint = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
            const tile = this.map.getTileAtWorldXY(worldPoint.x, worldPoint.y, false, this.cameras.main, 'Ground');

            if (tile === this.hoveredTile) return;

            if (this.hoveredTile) {
                this.hoveredTile.tint = 0xffffff;
            }
            if (tile) {
                const collTile = this.map.getTileAtWorldXY(worldPoint.x, worldPoint.y, false, this.cameras.main, 'Collision');
                tile.tint = (collTile && collTile.index !== -1) ? 0xff0000 : 0x00ff00;
            }

            this.hoveredTile = tile;
        });

        // Call the map script for the selected map
        MapScripts[this.mapKey!]?.(this);

        this.scene.launch('UI');
        this.UI = this.scene.get('UI') as UIScene;
    }

    update(time: number, delta: number): void {

        this.easystar.calculate();

        if ( this.input.keyboard.checkDown(this.cursors.space, 500) ) {
            console.log(this.PlayerUnits.getChildren());
            console.log(this.EnemyUnits.getChildren());
        }

        if (this.cursors.up.isDown) this.cameras.main.scrollY -= 5;
        if (this.cursors.down.isDown) this.cameras.main.scrollY += 5;
        if (this.cursors.left.isDown) this.cameras.main.scrollX -= 5;
        if (this.cursors.right.isDown) this.cameras.main.scrollX += 5;

        this.Squads.forEach(squad => squad.update(time, delta));

        this.DaytimeDelta += delta;

        if ( this.DaytimeDelta >= 2000 ) {
            this.DaytimeDelta = 0;
            this.DaytimeMinute++;
            let CurrentPhase = this.DaytimeCycles[this.DaytimeHour];
            let NextPhase = this.DaytimeCycles[this.DaytimeHour + 1];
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
            if ( this.DaytimeHour == 23 ) {
                this.DaytimeHour = 0;
                this.DaytimeMinute = 0;
            }
            this.UI.updateTime();
        }

        // Handle combat between units
        const activeFriendlies = this.PlayerUnits.getChildren().filter(u => u.active) as Unit[];
        const activeEnemies = this.EnemyUnits.getChildren().filter(u => u.active) as Unit[];

        if (activeFriendlies.length > 0 && activeEnemies.length > 0) {
            const friendlyTree = new Phaser.Structs.RTree();
            const enemyTree = new Phaser.Structs.RTree();

            activeFriendlies.forEach(u => friendlyTree.insert({ left: u.x, top: u.y, right: u.x, bottom: u.y, unit: u }));
            activeEnemies.forEach(u => enemyTree.insert({ left: u.x, top: u.y, right: u.x, bottom: u.y, unit: u }));

            activeFriendlies.forEach(unit => {
                if ( unit.active && unit.visible && unit.attackCooldown <= 0 ) {
                    const target = this.findTarget(unit, enemyTree);
                    if (target) {
                        unit.attack(target, unit);
                    }
                }
            });

            activeEnemies.forEach(unit => {
                if ( unit.active && unit.visible && unit.attackCooldown <= 0 ) {
                    const target = this.findTarget(unit, friendlyTree);
                    if (target) {
                        unit.attack(target, unit);
                    }
                }
            });

            // make enemies move towards the nearest friendly unit if they are not in range
            activeEnemies.forEach(unit => {
                if ( unit.active && unit.visible ) {
                    let sightRange = 96; // 128 pixels sight range
                    const candidates = friendlyTree.search({
                        minX: unit.x - sightRange, minY: unit.y - sightRange,
                        maxX: unit.x + sightRange, maxY: unit.y + sightRange
                    }) as { unit: Unit }[];
                    const target = candidates.length > 0 ? candidates[0].unit : null;
                    let distanceToTarget = target ? Phaser.Math.Distance.Between(unit.x, unit.y, target.x, target.y) : Infinity;
                    if (target && distanceToTarget > unit.WeaponRange && unit.repathCooldown <= 0) {
                        const endTile = this.map.getTileAtWorldXY(target.x, target.y, true);
                        const startTile = this.map.getTileAtWorldXY(unit.x, unit.y, true);
                        unit.repathCooldown = 1500;
                        this.easystar.findPath(startTile.x, startTile.y, endTile.x, endTile.y, (path) => {
                            if (path) {
                                unit.move(path);
                            }
                        });
                        this.easystar.calculate();
                    }

                }
            });


        }


    }

    private findTarget(unit: Unit, tree: Phaser.Structs.RTree): Unit | null {
        const range = unit.WeaponRange;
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
        let squad = new Squad(this, x, y, type);
        squad.members.forEach(member => {
            this.PlayerUnits.add(member);
            member.Hostile = false;
        });
        this.Squads.push(squad);
        squad.marker.strokeColor = 0x00ff00;
        return squad;
    }

    CreateEnemySquad(x: number, y: number, type: string): Squad {
        let squad = new Squad(this, x, y, type);
        squad.members.forEach(member => {
            this.EnemyUnits.add(member);
        });
        this.Squads.push(squad);
        squad.setHostile(true);
        return squad;
    }

    SelectBuilding (buildingID: string): void {
        const building = this.Buildings[buildingID];
        if ( !building ) return;
        console.log(`Selected building: ${buildingID}`);
        // Display building info in the UI
        if ( this.UI ) {
            //this.UI.showBuildingInfo(buildingID, building);
        }
    }

}