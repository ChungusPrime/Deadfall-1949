import Buildings from "../data/Buildings";
import { GameScene } from "../scenes/Game";
import { Squad } from "./Squad";
import { ResourceSpriteMap } from "../utils";

export default class Building extends Phaser.Physics.Arcade.Sprite {

    public MaxCapacity: number;
    public Squads: Squad[];
    public Health: number;
    public ScavengeDelta: number = 0;
    
    public Name: string;
    public ID: any;
    public Type: string;
    public ProductionDelta: number = 0;

    public Resources: { [key: string]: number } = {};
    public Production: { [key: string]: number } = {};

    public scene: GameScene;

    constructor(scene: GameScene, object: Phaser.Types.Tilemaps.TiledObject) {
        super(scene, object.x, object.y, 'TheRoguelikeAlpha', Buildings[object.type].SpriteFrame);

        this.scene = scene;
        this.MaxCapacity = Buildings[object.type].SquadCapacity ?? 0;
        this.Resources = Buildings[object.type].Resources;
        this.Health = Buildings[object.type].Health ?? 500;
        this.Type = object.type;
        this.Name = object.name;
        this.ID = object.properties[0].value;
        this.Squads = [];
        this.Production = Buildings[object.type].ResourceProduction

        this.setOrigin(0, 1)
        .setDisplaySize(object.width, object.height)
        .setDepth(1)
        .setLighting(true)
        .setInteractive({ useHandCursor: true })

        .on('pointerdown', (pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) => {
            if ( pointer.leftButtonDown() )
                return scene.SelectBuilding(this.ID);
            else if ( pointer.rightButtonDown() && scene.selectedSquad ) {
                event.stopPropagation();
                console.log(scene.selectedSquad, `Squad is attempting to enter building ${this.ID}`);
                scene.IssueContextualOrder(this);
                return;
            }
                
        });

        scene.add.existing(this);

    }

    update(time: number, delta: number): void {

        this.scene.Squads.forEach((squad) => {

            if ( squad.inBuilding === this.ID && squad.Hostile == false ) {

                if ( this.Production && Object.keys(this.Production).length > 0 ) {
                    this.ProductionDelta += squad.ProductionSkill * delta;
                    if ( this.ProductionDelta >= 12000 ) {
                        this.ProductionDelta = 0;
                        for ( const resource in this.Production ) {
                            this.scene.SpawnFloatingSprite({ x: this.getTopCenter().x, y: this.getTopCenter().y }, ResourceSpriteMap[resource]);
                            (this.scene as GameScene).addResource(resource, this.Production[resource]);
                        }
                    }
                    return;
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