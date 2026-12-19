import Buildings from "../data/Buildings";
import { GameScene } from "../scenes/Game";
import { Squad } from "./Squad";
import { ResourceSpriteMap, getSFXVolume } from "../utils";
import Squads from "../data/Player_Squads";

export default class Building extends Phaser.Physics.Arcade.Sprite {

    public light: Phaser.GameObjects.Light | null = null;
    public MaxCapacity: number;
    public Squads: Squad[];
    public Health: number;
    public ScavengeDelta: number = 0;
    public ProductionDelta: number = 0;
    public Name: string;
    public ID: any;
    public Type: string;
    public Resources: { [key: string]: number } = {};
    public Production: { [key: string]: number } = {};
    public CanProduce: string[] = [];
    public CurrentBuildingOrder: { Type: string; Target: number; Progress: number; Completed: boolean; } = {
        Type: "",
        Target: 0,
        Progress: 0,
        Completed: false
    };

    public AllowSupportAbilities: boolean = false;
    public HealingRadius: number;

    public TotalSquadSkills: { [key: string]: number } = {
        ScavengingSkill: 0,
        BuildingSkill: 0,
        ProductionSkill: 0,
    };

    public scene: GameScene;
    public healingArea!: Phaser.GameObjects.Arc;

    constructor(scene: GameScene, object: Phaser.Types.Tilemaps.TiledObject) {
        const definition = Buildings[object.type];
        if (!definition) {
            throw new Error(`Unknown building type "${object.type || "(empty)"}" for Tiled object ${object.id ?? "(unknown)"}.`);
        }

        super(scene, object.x ?? 0, object.y ?? 0, 'TheRoguelikeAlpha', definition.SpriteFrame);

        this.scene = scene;
        this.MaxCapacity = definition.SquadCapacity ?? 0;
        this.AllowSupportAbilities = definition.AllowSupportAbilities ?? false;
        this.HealingRadius = definition.HealingRadius ?? 0;

        if ( definition.Resources )
            this.Resources = definition.Resources;

        if ( definition.ResourceProduction )
            this.Production = definition.ResourceProduction;

        if ( definition.CanProduce )
            this.CanProduce = definition.CanProduce;

        this.Health = definition.Health ?? 500;
        this.Type = object.type;
        this.Name = object.name;
        this.ID = object.properties[0].value ?? null;
        this.Squads = [];

        this.setOrigin(0, 1)
        .setDisplaySize(object.width ?? 0, object.height ?? 0)
        .setDepth(1)
        .setLighting(true)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => {
            this.setTint(0xaaaaaa);
        }).on('pointerout', () => {
            this.clearTint();
        })
        .on('pointerdown', (pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) => {
            console.log(this);
            if ( pointer.leftButtonDown() ) {
                this.scene.selectedBuilding = this;
                return this.scene.UI!.selectBuildingUI(this);
            }
            else if ( pointer.rightButtonDown() && scene.selectedSquad ) {
                event.stopPropagation();

                for ( const objectiveID in this.scene.Objectives ) {
                    const objective = this.scene.Objectives[objectiveID];
                    if ( objective.BuildingID === this.ID && objective.BuildingObjType === "Destroy" ) {
                        return;
                    }
                }

                console.log(scene.selectedSquad, `Squad is attempting to enter building ${this.ID}`);
                scene.IssueContextualOrder(this);
                return;

            }
                
        });

        scene.add.existing(this);

        if (this.HealingRadius > 0) {
            const center = this.getCenter();
            this.healingArea = scene.add.circle(center.x, center.y, this.HealingRadius, 0x55cc88, 0.08).setStrokeStyle(1, 0x55cc88, 0.5).setDepth(0);
        }

    }

    StartBuilding(product: string) {

        let SquadToBuild = Squads[product];

        if (!SquadToBuild) {
            console.error(`Squad ${product} not found`);
            return;
        }

        SquadToBuild.ProductionCost?.forEach((cost) => {
            const resource = Object.keys(cost)[0];
            if ( this.scene.getResource(resource) < cost[resource] ) {
                console.error(`Not enough ${resource} to build ${product}`);
                return;
            }
        });

        // Deduct resources after checking availability
        SquadToBuild.ProductionCost?.forEach((cost) => {
            const resource = Object.keys(cost)[0];
            this.scene.removeResource(resource, cost[resource]);
        });

        this.CurrentBuildingOrder = { Type: product, Progress: 0, Target: SquadToBuild.DeploymentTime!, Completed: false };

        this.scene.UI!.BuildingProgressText.setText(`0/${SquadToBuild.DeploymentTime!}`);

    }

    takeDamage(amount: number): boolean {
        if (!this.active || amount <= 0) return false;

        this.Health = Math.max(0, this.Health - amount);
        if (this.Health > 0) return false;

        this.remove();
        return true;
    }

    remove() {
        if (!this.active) return;

        // check if building was an objective and mark it as completed if so
        for ( const objectiveID in this.scene.Objectives ) {
            const objective = this.scene.Objectives[objectiveID];
            if ( objective.BuildingID === this.ID && objective.BuildingObjType === "Destroy" ) {
                objective.Completed = true;
                objective.Progress = objective.Target ?? 0;
                if ( objective.ResearchPointReward ) {
                    this.scene.addResource("ResearchPoints", objective.ResearchPointReward);
                }
            }
        }

        [...this.Squads].forEach((squad) => {
            squad.leaveBuilding(this.ID);
        });
        
        delete this.scene.Buildings[this.ID];

        if ( this.Type == "CommandBunker") {
            this.scene.UI!.ShowGameOverScreen(false);
        }

        let explosionSprite = this.scene.add.sprite(this.getTopCenter().x, this.getTopCenter().y, 'Explosion').play('explosion-1').on('animationcomplete', function(sprite: Phaser.GameObjects.Sprite) {
            explosionSprite.destroy();
        });

        const lights = this.scene.lights;
        const light = lights.addLight(explosionSprite.x, explosionSprite.y, 196, 0xFE9900, 1);

        this.scene.sound.play('Bazooka_Close_1', { volume: getSFXVolume(this.scene), loop: false });

        this.scene.add.tween({
            targets: light,
            intensity: { from: 1, to: 0 },
            radius: { from: 196, to: 0 },
            duration: 1000,
            yoyo: false,
            repeat: 0,
            ease: 'Sine.easeInOut'
        }).on('complete', () => {
            lights.removeLight(light);
        });

        if ( this.healingArea ) {
            this.healingArea.destroy();
        }

        this.destroy();

    }

    update(time: number, delta: number): void {

        this.scene.Squads.forEach((squad) => {

            if ( squad.inBuilding === this.ID && squad.Hostile == false ) {

                if ( this.Production && Object.keys(this.Production).length > 0 ) {
                    this.ProductionDelta += delta + squad.ProductionSkill;
                    if ( this.ProductionDelta >= 12000 ) {
                        this.ProductionDelta = 0;
                        for ( const resource in this.Production ) {
                            this.scene.SpawnFloatingSprite({ x: this.getTopCenter().x, y: this.getTopCenter().y }, ResourceSpriteMap[resource]);
                            (this.scene as GameScene).addResource(resource, this.Production[resource]);
                        }
                    }
                    return;
                }

                if ( this.CurrentBuildingOrder.Type != "" && !this.CurrentBuildingOrder.Completed ) {
                    this.CurrentBuildingOrder.Progress += squad.BuildingSkill * delta;
                    this.scene.UI!.BuildingProgressText.setText(`${this.CurrentBuildingOrder.Progress}/${this.CurrentBuildingOrder.Target}`);
                    if ( this.CurrentBuildingOrder.Progress >= (this.CurrentBuildingOrder.Target ?? 0) ) {
                        this.CurrentBuildingOrder.Progress = this.CurrentBuildingOrder.Target ?? 0;
                        this.CurrentBuildingOrder.Completed = true;
                        console.log(`Building order completed: ${this.CurrentBuildingOrder.Type}`)
                        if ( this.CurrentBuildingOrder.Type === "combat_engineer_squad" ) {
                            this.scene.CreateSquad(this.getCenter().x, this.getCenter().y, "combat_engineer_squad");
                        }
                        this.CurrentBuildingOrder = { Type: "", Target: 0, Progress: 0, Completed: false };
                        this.scene.UI!.BuildingProgressText.setText(`0/0`);
                    }
                }

                if ( this.Resources && Object.keys(this.Resources).length > 0 ) {
                    this.ScavengeDelta += squad.ScavengingSkill * delta;
                    if ( this.ScavengeDelta >= 12000 ) {
                        this.ScavengeDelta = 0;
                        // pick a random resource from the building's resources and add it to the player's resources
                        const resourceKeys = Object.keys(this.Resources);
                        const randomResourceKey = resourceKeys[Math.floor(Math.random() * resourceKeys.length)];
                        (this.scene as GameScene).addResource(randomResourceKey, 1);
                        this.scene.SpawnFloatingSprite({ x: this.getTopCenter().x, y: this.getTopCenter().y }, ResourceSpriteMap[randomResourceKey]);
                        this.Resources[randomResourceKey]--;
                        if ( this.Resources[randomResourceKey] <= 0 ) {
                            delete this.Resources[randomResourceKey];
                        }
                    }

                }

            }
        });

    }

}