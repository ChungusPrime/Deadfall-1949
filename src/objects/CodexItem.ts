import { Menu } from '../scenes/Menu';
import { Codex } from '../data/Codex';
import { DefaultTextStyle, dedent } from '../utils';
import Cursor2 from '../sprites/tile_0161.png';

export default class CodexItem extends Phaser.GameObjects.Text {

    public scene: Menu;

    constructor(scene: Menu, x: number, y: number, codexID: string, codexType: string) {

        super(scene, x, y, codexType === "HelpText" ? `${Codex[codexType][codexID].title}` : `${Codex[codexType][codexID].Name}`, { ...DefaultTextStyle, fontSize: 16, align: "left" });
    
        this.scene = scene;

        this.setOrigin(0, 0);
        this.setInteractive({ cursor: `url("${Cursor2}"), pointer` });

        this.on("pointerover", () => {

            this.scene.selectedMissionText.setText(Codex[codexType][codexID].Name || Codex[codexType][codexID].title);

            if ( codexType === "Player_Squads" ) {
                this.scene.selectedMissionDescriptionText.setText(dedent`
                    ${Codex["Player_Squads"][codexID].Type}
                    Units: ${Codex["Player_Squads"][codexID].BaseUnits.map( (unit: string) => Codex["Player_Units"][unit].Name).join(", ")}
                    Move Speed: ${Codex["Player_Squads"][codexID].MoveSpeed}
                    Scavenging Skill: ${Codex["Player_Squads"][codexID].ScavengingSkill}
                    Building Skill: ${Codex["Player_Squads"][codexID].BuildingSkill}
                    Production Skill: ${Codex["Player_Squads"][codexID].ProductionSkill}
                `);
            } else if ( codexType === "Buildings" ) {
                this.scene.selectedMissionDescriptionText.setText(dedent`
                    ${Codex["Buildings"][codexID].Description}
                    Squad Capacity: ${Codex["Buildings"][codexID].SquadCapacity}
                `);
            } else if ( codexType === "Abilities" ) {
                this.scene.selectedMissionDescriptionText.setText(dedent`
                    ${Codex["Abilities"][codexID].Description}
                `);
            } else if ( codexType === "HelpText" ) {
                this.scene.selectedMissionDescriptionText.setText(dedent`
                    ${Codex["HelpText"][codexID].text}
                `);
            } else if ( codexType === "Player_Weapons" ) {
                this.scene.selectedMissionDescriptionText.setText(dedent`
                    ${Codex['Player_Weapons'][codexID].Description}
                    Damage: ${Codex['Player_Weapons'][codexID].Damage}
                    Range: ${Codex['Player_Weapons'][codexID].Range}
                    Cooldown: ${Codex['Player_Weapons'][codexID].Cooldown}
                    Shots Per Attack: ${Codex['Player_Weapons'][codexID].ShotsPerAttack}
                `);
            } else if ( codexType === "Enemy_Weapons" ) {
                this.scene.selectedMissionDescriptionText.setText(dedent`
                    ${Codex['Enemy_Weapons'][codexID].Description}
                    Damage: ${Codex['Enemy_Weapons'][codexID].Damage}
                    Range: ${Codex['Enemy_Weapons'][codexID].Range}
                    Cooldown: ${Codex['Enemy_Weapons'][codexID].Cooldown}
                    Shots Per Attack: ${Codex['Enemy_Weapons'][codexID].ShotsPerAttack}
                `);
            } else if ( codexType === "Player_Units" ) {
                this.scene.selectedMissionDescriptionText.setText(dedent`
                    ${Codex['Player_Units'][codexID].Description}
                    Health: ${Codex['Player_Units'][codexID].Health}
                    Weapon: ${Codex['Player_Units'][codexID].Weapon.map((w: any) => Codex['Player_Weapons'][w].Name).join(", ")}
                    Move Speed: ${Codex['Player_Units'][codexID].MoveSpeed}
                    Scavenging Skill: ${Codex['Player_Units'][codexID].ScavengingSkill}
                    Building Skill: ${Codex['Player_Units'][codexID].BuildingSkill}
                    Production Skill: ${Codex['Player_Units'][codexID].ProductionSkill}
                `);
            } else if ( codexType === "Enemy_Units" ) {
                this.scene.selectedMissionDescriptionText.setText(dedent`
                    ${Codex['Enemy_Units'][codexID].Description}
                    Health: ${Codex['Enemy_Units'][codexID].Health}
                    Weapon: ${Codex['Enemy_Units'][codexID].Weapon.map((w: any) => Codex['Enemy_Weapons'][w].Name).join(", ")}
                    Move Speed: ${Codex['Enemy_Units'][codexID].MoveSpeed}
                    Scavenging Skill: ${Codex['Enemy_Units'][codexID].ScavengingSkill}
                    Building Skill: ${Codex['Enemy_Units'][codexID].BuildingSkill}
                    Production Skill: ${Codex['Enemy_Units'][codexID].ProductionSkill}
                `);
            }

            this.scene.selectedMissionDescriptionText.setPosition(
                this.scene.selectedMissionText.getBottomLeft().x, 
                this.scene.selectedMissionText.getBottomLeft().y + 5
            );

        });

        return this;

    }

}