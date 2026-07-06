import { Units, SquadDefinition } from '../data/Units';
import { GameScene } from '../scenes/Game';

export class Unit extends Phaser.GameObjects.Container {

    public leadUnit: Phaser.GameObjects.Sprite | null = null;
    public members: Phaser.GameObjects.Sprite[] = [];
    public morale: number = 100;
    public occupiedTile: Phaser.Tilemaps.Tile | null = null;
    public scene: GameScene;

    public isMoving: boolean = false;

    public MemberTypeToSprite: { [key: string]: number } = {
        'engineer': 3759,
        'soldier': 3760,
        'medic': 3761,
        'sniper': 3762,
        'heavy': 3763
    };

    constructor(scene: GameScene, x: number, y: number, type: string) {

        super(scene, x, y);

        this.scene = scene;

        // get type information
        let SquadData: SquadDefinition = Units[type];

        // get tile at xy
        const tile = scene.map.getTileAtWorldXY(x, y, true);

        for (let i = 0; i < SquadData.BaseUnits.length; i++) {
            let memberType = SquadData.BaseUnits[i];
            let randomx = Phaser.Math.Between(tile.getLeft(), tile.getRight());
            let randomy = Phaser.Math.Between(tile.getTop(), tile.getBottom());
            let memberSprite = scene.add.sprite(randomx, randomy, "TheRoguelikeAlpha", this.MemberTypeToSprite[memberType]).setDisplaySize(6, 8).setOrigin(0.5);
            this.add(memberSprite);
            this.members.push(memberSprite);
            scene.add.existing(memberSprite);
            memberSprite.setInteractive().on('pointerdown', (pointer: Phaser.Input.Pointer) => {
                if ( pointer.leftButtonDown() ) {
                    console.log(this.leadUnit, this.members, this.morale);
                    scene.selectedUnit = this;
                    this.select();
                }
            });
            if ( i == 0 )
                this.leadUnit = memberSprite;
        }

        this.occupiedTile = tile;
        scene.OccupiedTiles[`${tile.x},${tile.y}`] = this;

        scene.add.existing(this);
    }

    select () {
        this.members.forEach((member) => {
            member.setTint(0x00ff00);
        });
    }

    deselect () {
        this.members.forEach((member) => {
            member.clearTint();
        });
    }

    update(): void {

    }

    move(tile: Phaser.Tilemaps.Tile, movespeed: number = 32): void {
        this.isMoving = true;
        let completedCount = 0;

        this.members.forEach((member) => {
            const randomx = Phaser.Math.Between(tile.getLeft(), tile.getRight());
            const randomy = Phaser.Math.Between(tile.getTop(), tile.getBottom());
            const distance = Phaser.Math.Distance.Between(member.x, member.y, randomx, randomy);
            const duration = (distance / movespeed) * 1000;

            this.scene.tweens.add({
                targets: member,
                x: randomx,
                y: randomy,
                duration,
                ease: 'Linear',
                onComplete: () => {
                    completedCount++;
                    if (completedCount === this.members.length) {
                        this.isMoving = false;
                        this.occupiedTile = tile;
                        this.scene.OccupiedTiles[`${tile.x},${tile.y}`] = this;
                    }
                }
            });
        });
    }

}
