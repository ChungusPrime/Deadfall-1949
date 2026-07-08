import EasyStar from 'easystarjs';
import { Squad } from '../objects/Squad';
import MapScripts from '../maps';

export class GameScene extends Phaser.Scene {

    public map!: Phaser.Tilemaps.Tilemap;
    public easystar!: EasyStar.js;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private hoveredTile: Phaser.Tilemaps.Tile | null = null;
    public mapKey: string | null = null;
    public selectedSquad: Squad | null = null;

    public BuildingFrameMap: { [key: string]: number } = {
        'Barracks': 1911,
        'CommandBunker': 1907,
        'Pillbox': 1906,
        'Dwelling': 1912,
        'Farm': 1913,
        'Chapel': 1915,
    };

    constructor() {
        super({ key: 'Game' });
    }

    init( data: { mapKey: string }): void {
        this.mapKey = data.mapKey;
    }

    create(): void {

        this.map = this.make.tilemap({ key: 'map01' });

        const tilesets = [
            this.map.addTilesetImage('The Ground v2-4', 'TheGround')!,
            this.map.addTilesetImage('The Ground v2-4 Alpha', 'TheGroundAlpha')!,
            this.map.addTilesetImage('The Roguelike 1-15-16', 'TheRoguelike')!,
            this.map.addTilesetImage('The Roguelike 1-15-16 Alpha', 'TheRoguelikeAlpha')!,
        ];

        this.map.createLayer('Ground', tilesets, 0, 0);
        this.map.createLayer('Ground_Overlay', tilesets, 0, 0);
        this.map.createLayer('Collision', tilesets, 0, 0)!.setCollisionByExclusion([-1]).setAlpha(0.5);

        this.map.objects.forEach((objectLayer) => {
            if ( objectLayer.name === 'Buildings' ) {
                objectLayer.objects.forEach((object) => {
                    this.physics.add.sprite(
                        object.x, object.y, 'TheRoguelikeAlpha', this.BuildingFrameMap[object.type])
                        .setOrigin(0, 1)
                        .setDisplaySize(object.width, object.height)
                        .setData('type', object.type)
                        .setData('name', object.name)
                        .setData('id', object.properties[0].value)
                        .setDepth(1)
                        .setInteractive({ useHandCursor: true })
                        .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
                            console.log(`Left-clicked on building: ${object.name} (ID: ${object.properties[0].value})`);
                        });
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

        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {

            if ( pointer.rightButtonDown() ) {

                if ( !this.selectedSquad ) return;

                const worldPoint = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
                const tile = this.map.getTileAtWorldXY(worldPoint.x, worldPoint.y, true);
                if (tile) {
                    const collTile = this.map.getTileAtWorldXY(worldPoint.x, worldPoint.y, false, this.cameras.main, 'Collision');
                    if (collTile && collTile.index !== -1) return;
                    console.log(`Moving unit to tile at (${tile.x}, ${tile.y})`);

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
    }

    update(): void {
        this.easystar.calculate();
        if (this.cursors.up.isDown) this.cameras.main.scrollY -= 5;
        if (this.cursors.down.isDown) this.cameras.main.scrollY += 5;
        if (this.cursors.left.isDown) this.cameras.main.scrollX -= 5;
        if (this.cursors.right.isDown) this.cameras.main.scrollX += 5;
    }

    CreateFriendlySquad(x: number, y: number, type: string): void {
        let squad = new Squad(this, x, y, type);
    }

    CreateEnemySquad(x: number, y: number, type: string): void {

    }

}
