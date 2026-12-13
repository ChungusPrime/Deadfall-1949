import { Squads } from '../data/Squads';
import { GameScene } from '../scenes/Game';
import { Unit } from './Unit';
import { VeterancySpriteMap } from '../utils';
import SquadListBanner from './SquadListBanner';

export class Squad extends Phaser.GameObjects.Group {

    public leadUnit!: Unit;
    public members: Unit[] = [];
    public scene: GameScene;
    public isMoving: boolean = false;
    public marker: Phaser.GameObjects.Sprite;
    public Hostile: boolean = false;
    public inBuilding: string | null = null;
    public Veterancy: number = 1;
    public Experience: number = 0;
    public MoveSpeed: number = 8;
    public ProductionSkill: number = 5;
    public ScavengingSkill: number = 5;
    public BuildingSkill: number = 5;
    public ScoutingSkill: number = 5;
    public VisionRange: number = 96;
    public Target: Squad | null = null;
    public repathCooldown: number = 0;
    private pathRequestID: number = 0;
    private pathRequestPending: boolean = false;
    public SquadType: string = "";
    public banner?: SquadListBanner;
    public damageCooldownDelta: number = 0;

    public healing: boolean = false;
    public healCooldownDelta: number = 0;

    public CurrentOrder: SquadOrder = {
        type: "Idle",
        path: null
    };

    constructor(scene: GameScene, x: number, y: number, type: string, hostile: boolean = false) {

        super(scene);
        this.scene = scene;
        this.marker = scene.add.sprite(x, y, 'Items', 1)
        .setOrigin(0.5, 0.5)
        .setDisplaySize(16, 16)
        .setDepth(1000)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (pointer.leftButtonDown()) this.select();
        }).setVisible(false);

        if ( hostile ) {
            this.setHostile();
        }

        this.MoveSpeed = Squads[type].MoveSpeed ? Squads[type].MoveSpeed : 8;
        this.SquadType = type.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
        this.ProductionSkill = Squads[type].ProductionSkill ? Squads[type].ProductionSkill : 5;
        this.ScavengingSkill = Squads[type].ScavengingSkill ? Squads[type].ScavengingSkill : 5;
        this.VisionRange = Squads[type].VisionRange ? Squads[type].VisionRange : 96;
        this.Hostile = hostile;

        // get tile at xy
        const tile = scene.map.getTileAtWorldXY(x, y, true);

        if (!tile) {
            console.warn(`No tile found at position (${x}, ${y}) for squad creation.`);
            return;
        }

        for (let i = 0; i < Squads[type].BaseUnits.length; i++) {
            let memberType = Squads[type].BaseUnits[i];
            let randomx = Phaser.Math.Between(tile.getLeft(), tile.getRight());
            let randomy = Phaser.Math.Between(tile.getTop(), tile.getBottom());
            let unit = new Unit(scene, randomx, randomy, memberType);
            unit.squad = this;
            this.add(unit);
            this.members.push(unit);
            scene.add.existing(unit);
            unit.setInteractive()
            .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
                if (pointer.leftButtonDown()) this.select();
            });
            unit.onDied = () => this.onMemberDied();
            if ( i == 0 )
                this.leadUnit = unit;
        }

        scene.add.existing(this);
    }

    public addExperience(amount: number): void {
        console.log(this, `Squad gained ${amount} experience. Current Experience: ${this.Experience + amount}`);
        if ( this.Veterancy >= 5 ) return;
        this.Experience += amount;
        if (this.Experience < 20) return;
        console.log(this, `Squad has leveled up! Current Veterancy: ${this.Veterancy + 1}`);
        this.Experience -= 20;
        this.Veterancy++;
        this.MoveSpeed += 2;
        this.ProductionSkill += 1;
        this.ScavengingSkill += 1;
        this.scene.SpawnFloatingSprite({ x: this.leadUnit.getTopCenter().x, y: this.leadUnit.getTopCenter().y }, VeterancySpriteMap[this.Veterancy]);
        this.members.forEach(member => { member.LevelUp() });
    }

    public setHostile() {
        this.Hostile = true;
        this.members.forEach(member => { member.Hostile = true });
        if (this.marker) this.marker.setTint(0xff0000);
    }

    public select () {
        console.log(this);
        if ( this.Hostile ) return;
        this.scene.selectedSquad = [this];
        this.scene.Squads.forEach((squad) => {
            if ( squad !== this ) 
                squad.deselect();
        });
        this.members.forEach((member) => member.glow.setActive(true));
        this.scene.UI!.selectUnitUI();
    }

    public deselect () {
        if ( this.Hostile ) return;
        console.log(this, "Squad deselected");
        if (this.scene.selectedSquad?.includes(this)) 
            this.scene.selectedSquad = this.scene.selectedSquad.filter(s => s !== this);
        if (this.scene.selectedSquad?.length === 0)
            this.scene.selectedSquad = null;
        this.members.forEach((member) => member.glow.setActive(false));
    }

    public update(time: number, delta: number): void {

        this.members.forEach(member => {
            if (!member.Alive && member.active) {
                member.setPosition(this.leadUnit.x, this.leadUnit.y);
            }
        });

        this.marker.setPosition(this.leadUnit.getCenter().x, this.leadUnit.getCenter().y);

        if (this.repathCooldown > 0) 
            this.repathCooldown -= delta;

        if (this.CurrentOrder.type === 'Idle') return;
        if (this.members.some(member => member.Alive && member.active && member.isMoving)) return;
        this.completeCurrentOrder();

    }

    public updateHealing(delta: number, inHealingRadius: boolean): void {
        const healingDelta = Math.max(0, delta - this.damageCooldownDelta);
        this.damageCooldownDelta = Math.max(0, this.damageCooldownDelta - delta);

        this.healing = this.damageCooldownDelta === 0 && !this.Hostile &&
            inHealingRadius && this.members.some(member => member.Alive);
        
        if (this.healing) {
            this.healCooldownDelta += healingDelta;
            while (this.healCooldownDelta >= 2000) {
                this.healCooldownDelta -= 2000;
                this.members.forEach(member => member.addHealth(1));
            }
        } else {
            this.healCooldownDelta = 0;
        }

    }

    public onMemberDied(): void {

        if ( this.leadUnit && !this.leadUnit.Alive ) {
            // if the lead unit is dead, assign a new lead unit
            const aliveMembers = this.members.filter(m => m.Alive);
            if (aliveMembers.length > 0) {
                this.leadUnit = aliveMembers[0];
            }
        }

        if (this.members.every(m => !m.Alive)) {
            this.healing = false;
            this.healCooldownDelta = 0;
            this.pathRequestID++;
            this.pathRequestPending = false;
            if (this.scene.selectedSquad?.includes(this)) {
                this.scene.selectedSquad = this.scene.selectedSquad.filter(s => s !== this);
                if (this.scene.selectedSquad.length === 0) this.scene.selectedSquad = null;
                this.scene.UI?.hideCurrentlySelected();
            }
            if (this.inBuilding) this.leaveBuilding(this.inBuilding);
            this.scene.SpawnFloatingSprite({ x: this.marker.getTopCenter().x, y: this.marker.getTopCenter().y }, 4540);
            this.members.forEach(member => {
                member.stopMovement();
                this.scene.Units.remove(member);
                member.WeaponFlashLight.destroy();
                member.destroy();
            });
            this.marker?.destroy();
            const idx = this.scene.Squads.indexOf(this);
            if (idx !== -1) this.scene.Squads.splice(idx, 1);
            if (this.banner) this.scene.UI!.removeSquadBanner(this);
            this.destroy();
        }
    }

    public IssueOrder(command: SquadCommand): void {
        if (!this.leadUnit) return;
        if (command.type === 'OccupyBuilding' && this.inBuilding === command.buildingID) return;

        if (this.inBuilding) this.leaveBuilding(this.inBuilding);
        this.pathRequestID++;

        const startTile = this.scene.map.worldToTileXY(this.leadUnit.x, this.leadUnit.y)!;
        const endTile = this.scene.map.worldToTileXY(command.destination.x, command.destination.y, true)!;
        const requestID = this.pathRequestID;
        this.pathRequestPending = true;

        this.scene.easystar.findPath(startTile.x, startTile.y, endTile.x, endTile.y, (path) => {
            if (requestID !== this.pathRequestID) return;
            this.pathRequestPending = false;
            if (!path) {
                console.warn('No path found for squad order', { command, startTile, endTile });
                return;
            }
            this.startMovement(command, path);
        });
        this.scene.easystar.calculate();
    }

    public ReactToAttack(attacker: Squad): void {
        if (!this.Hostile || this.Target) return;
        this.Target = attacker;
        this.repathCooldown = 0;
    }

    public HoldPosition(): void {
        if (!this.pathRequestPending && !this.isMoving && this.CurrentOrder.type === 'Idle') return;

        this.pathRequestID++;
        this.pathRequestPending = false;
        this.members.forEach(member => member.stopMovement());
        this.isMoving = false;
        this.CurrentOrder = { type: 'Idle', path: null };
    }

    private startMovement(command: SquadCommand, path: EasyStarPathArray): void {
        const movingMembers = this.members.filter(member => member.Alive);
        if (movingMembers.length === 0) return;

        this.CurrentOrder = { ...command, path };
        this.isMoving = path.length > 0;
        if (!this.isMoving) {
            this.completeCurrentOrder();
            return;
        }

        movingMembers.forEach(member => member.moveAlongPath(path, this.MoveSpeed));
    }

    private completeCurrentOrder(): void {
        
        if (this.CurrentOrder.type === 'OccupyBuilding') {
            const building = this.scene.Buildings[this.CurrentOrder.buildingID];
            if ( building.Squads.length < building.MaxCapacity) {
                this.enterBuilding(this.CurrentOrder.buildingID);
            }
        }

        this.members.forEach(member => member.stopMovement());
        this.isMoving = false;
        this.CurrentOrder = { type: 'Idle', path: null };
    }

    private enterBuilding(buildingID: string): void {
        const building = this.scene.Buildings[buildingID];
        this.members.forEach((member) => {
            member.setVisible(false);
            member.setPosition(building.getCenter().x, building.getCenter().y);
            member.inBuilding = buildingID;
        });
        this.marker.setVisible(false);
        this.setVisible(false);
        building.Squads.push(this);
        this.inBuilding = buildingID;
        if ( building.AllowSupportAbilities && this.SquadType == "Radio Squad") {
            this.scene.UpdateSupportAbilities();
        }
    }

    public leaveBuilding(buildingID: string): void {
        const building = this.scene.Buildings[buildingID];
        this.members.forEach((member) => {
            member.setVisible(member.Alive);
            member.setPosition(building.getCenter().x, building.getCenter().y);
            member.inBuilding = null;
        });
        this.marker.setVisible(false);
        this.inBuilding = null;
        const index = this.scene.Buildings[buildingID].Squads.indexOf(this);
        if (index !== -1) {
            this.scene.Buildings[buildingID].Squads.splice(index, 1);
        }
        console.log(this, `Squad has left building ${buildingID}`);
        if ( building.AllowSupportAbilities && this.SquadType == "Radio Squad") {
            this.scene.UpdateSupportAbilities();
        }
    }

}
