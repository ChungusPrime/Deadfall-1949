import { Squads, SquadDefinition } from '../data/Squads';
import { GameScene } from '../scenes/Game';
import { Unit } from './Unit';

export class Squad extends Phaser.GameObjects.Container {

    public leadUnit: Unit | null = null;
    public members: Unit[] = [];
    public morale: number = 100;
    public scene: GameScene;
    public isMoving: boolean = false;

    constructor(scene: GameScene, x: number, y: number, type: string) {

        super(scene, x, y);

        this.scene = scene;

        // get type information
        let SquadData: SquadDefinition = Squads[type];

        // get tile at xy
        const tile = scene.map.getTileAtWorldXY(x, y, true);

        for (let i = 0; i < SquadData.BaseUnits.length; i++) {
            let memberType = SquadData.BaseUnits[i];
            let randomx = Phaser.Math.Between(tile.getLeft(), tile.getRight());
            let randomy = Phaser.Math.Between(tile.getTop(), tile.getBottom());
            let unit = new Unit(scene, randomx, randomy, memberType);
            this.add(unit);
            this.members.push(unit);
            scene.add.existing(unit);
            unit.setInteractive().on('pointerdown', (pointer: Phaser.Input.Pointer) => {
                if ( pointer.leftButtonDown() ) {
                    console.log(this.leadUnit, this.members, this.morale);
                    scene.selectedSquad = this;
                    this.select();
                }
            });
            if ( i == 0 )
                this.leadUnit = unit;
        }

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

    move(path: { x: number; y: number }[]): void {
        if (!path || path.length === 0) return;
        this.isMoving = true;
        let finishedCount = 0;
        this.members.forEach((member) => {
            member.move(path, () => {
                finishedCount++;
                if (finishedCount === this.members.length) {
                    this.isMoving = false;
                }
            });
        });
    }

}
