import { Unit } from '../objects/Unit';

export class GameScene extends Phaser.Scene {

    public map!: Phaser.Tilemaps.Tilemap;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private hoveredTile: Phaser.Tilemaps.Tile | null = null;

    public OccupiedTiles: { [key: string]: Unit } = {};
    public selectedUnit: Unit | null = null;


    constructor() {
        super({ key: 'Game' });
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
        this.cursors = this.input.keyboard!.createCursorKeys();
        this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels).setZoom(2);

        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if ( pointer.rightButtonDown() ) {
                if ( this.selectedUnit ) {
                    console.log("deselecting unit");
                    this.selectedUnit.deselect();
                    this.selectedUnit = null;
                }
            } else if ( pointer.leftButtonDown() ) {
                if ( this.selectedUnit && this.OccupiedTiles[`${this.selectedUnit.occupiedTile?.x},${this.selectedUnit.occupiedTile?.y}`] === this.selectedUnit ) {
                    const worldPoint = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
                    const tile = this.map.getTileAtWorldXY(worldPoint.x, worldPoint.y, true);
                    if (tile) {
                        console.log(`Moving unit to tile at (${tile.x}, ${tile.y})`);
                        this.selectedUnit.move(tile);
                    }
                }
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
                tile.tint = 0x00ff00;
            }

            this.hoveredTile = tile;
        });

        new Unit(this, 390, 470, "engineer");

        this.scene.launch('UI');
    }

    update(): void {
        if (this.cursors.up.isDown) this.cameras.main.scrollY -= 5;
        if (this.cursors.down.isDown) this.cameras.main.scrollY += 5;
        if (this.cursors.left.isDown) this.cameras.main.scrollX -= 5;
        if (this.cursors.right.isDown) this.cameras.main.scrollX += 5;
    }
}
