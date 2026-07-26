import { Squads } from '../data/Squads';
import { GameScene } from '../scenes/Game';
import { Unit } from './Unit';

export class Squad extends Phaser.GameObjects.Group {

    public leadUnit: Unit | null = null;
    public members: Unit[] = [];
    public morale: number = 100;
    public scene: GameScene;
    public isMoving: boolean = false;
    public marker: Phaser.GameObjects.Sprite | null = null;
    public Hostile: boolean = false;
    public targetBuilding: string | null = null;
    public inBuilding: string | null = null;

    constructor(scene: GameScene, x: number, y: number, type: string) {

        super(scene);

        this.scene = scene;

        // get type information
        let SquadData = Squads[type];

        this.marker = scene.add.sprite(x, y, 'Items', 1).setOrigin(0.5, 0.5).setDisplaySize(16, 16).setDepth(1000);

        this.marker.setInteractive({ useHandCursor: true })
        .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if ( pointer.leftButtonDown() ) {
                console.log(this.leadUnit, this.members, this.morale);
                scene.selectedSquad = this;
                this.select();
            }
        });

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
            unit.onDied = () => this.onMemberDied();
            if ( i == 0 )
                this.leadUnit = unit;
        }

        scene.add.existing(this);
    }

    public setHostile(isHostile: boolean) {
        this.Hostile = isHostile;
        this.members.forEach(member => {
            member.Hostile = isHostile;
        });
        if (this.marker) {
            this.marker.setTint(isHostile ? 0xff0000 : 0x00ff00);
        }
    }

    public select () {
        if ( this.Hostile ) return;
        this.scene.Squads.forEach((squad) => {
            if ( squad !== this ) 
                squad.deselect();
        });
        this.members.forEach((member) => { member.setTint(0x00ff00) });
    }

    public deselect () {
        this.members.forEach((member) => { member.clearTint() });
    }

    public update(time: number, delta: number): void {
        this.marker.setPosition(this.leadUnit.getCenter().x, this.leadUnit.getCenter().y);
    }

    public enterBuilding(buildingID: string): void {
        this.targetBuilding = buildingID;
        // calculate a path to the selected building sprite
        const startTile = this.scene.map.worldToTileXY(this.leadUnit.x, this.leadUnit.y)!;
        const endTile = this.scene.map.worldToTileXY(this.scene.Buildings[buildingID].Sprite.getCenter().x, this.scene.Buildings[buildingID].Sprite.getCenter().y)!;
        this.scene.easystar.findPath(startTile.x, startTile.y, endTile.x, endTile.y, (path) => {
            if (path) {
                this.move(path);
            }
        });
        this.scene.easystar.calculate();
    }

    public leaveBuilding(buildingID: string): void {
        this.members.forEach((member) => {
            member.setVisible(true);
            member.setPosition(this.scene.Buildings[buildingID].Sprite.getCenter().x, this.scene.Buildings[buildingID].Sprite.getCenter().y);
            member.inBuilding = null;
        });
        this.setVisible(true);
        this.inBuilding = null;
        const index = this.scene.Buildings[buildingID].Squads.indexOf(this);
        if (index !== -1) {
            this.scene.Buildings[buildingID].Squads.splice(index, 1);
        }
    }

    public onMemberDied(): void {

        if ( this.leadUnit && !this.leadUnit.active ) {
            // if the lead unit is dead, assign a new lead unit
            const aliveMembers = this.members.filter(m => m.active);
            this.leadUnit = aliveMembers.length > 0 ? aliveMembers[0] : null;
        }

        if (this.members.every(m => !m.active)) {
            if (this.scene.selectedSquad === this) this.scene.selectedSquad = null;
            this.members.forEach(m => m.destroy());
            this.marker?.destroy();
            const idx = this.scene.Squads.indexOf(this);
            if (idx !== -1) this.scene.Squads.splice(idx, 1);
            this.destroy();
        }
    }

    public move(path: { x: number; y: number }[]): void {
        if (!path || path.length === 0) return;
        if (this.inBuilding) return; // Don't move if in a building
        this.isMoving = true;
        let finishedCount = 0;
        this.members.forEach((member) => {
            member.move(path, () => {
                finishedCount++;
                if (finishedCount === this.members.length) {
                    this.isMoving = false;
                    if ( this.targetBuilding ) {
                        this.placeUnitsInBuilding(this.targetBuilding);
                    }
                }
            }, 64);
        });
    }

    placeUnitsInBuilding(buildingID: string): void {
        this.members.forEach((member) => {
            member.setVisible(false);
            member.activeTween?.stop();
            member.setPosition(this.scene.Buildings[buildingID].Sprite.getCenter().x, this.scene.Buildings[buildingID].Sprite.getCenter().y);
            member.inBuilding = buildingID;
        });
        this.setVisible(false);
        this.scene.Buildings[buildingID].Squads.push(this);
        this.inBuilding = buildingID;
        this.targetBuilding = null;
    }

}
