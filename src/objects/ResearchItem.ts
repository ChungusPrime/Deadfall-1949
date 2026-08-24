import { Research } from "../data/Research";
import { Menu } from "../scenes/Menu";
import { dedent } from "../utils";
import Cursor2 from '../sprites/tile_0161.png';

export default class ResearchItem extends Phaser.GameObjects.Rectangle {

    public scene: Menu;
    public StatusIcon!: Phaser.GameObjects.Image;
    public researchKey: string;

    constructor(scene: Menu, x: number, y: number, researchKey: string) {

        super(scene, 0, 0, 32, 32, 0x000000, 1);

        this.scene = scene;
        this.researchKey = researchKey;
        
        if ( Research[researchKey].TreePosition && Research[researchKey].TreePosition.x !== undefined && Research[researchKey].TreePosition.y !== undefined ) {
            x = Research[researchKey].TreePosition.x;
            y = Research[researchKey].TreePosition.y;
        } else {
            console.warn(`Research item ${researchKey} does not have a valid TreePosition. Defaulting to (0, 0).`);
            this.destroy();
            return;
        }

        this.setPosition(x, y);

        this.StatusIcon = this.scene.add.image(this.getCenter().x, this.getCenter().y, 'padlock').setOrigin(0.5, 0.5).setScale(0.5).setDisplaySize(16, 16).setTint(0x00cc99).setTintMode(Phaser.TintModes.FILL).setDepth(2);

        this.scene = scene;
        this.researchKey = researchKey;

        this.setOrigin(0.5, 0.5);
        this.setStrokeStyle(2, 0x00cc99);
        this.setInteractive({ cursor: `url("${Cursor2}"), pointer` });
        this.setDepth(1);

        this.scene.researchLayer.add(this);

        this.scene.researchLayer.add(this.StatusIcon);

        if ( Research[this.researchKey].Prerequisites && Research[this.researchKey].Prerequisites.length > 0 ) {
            Research[this.researchKey].Prerequisites.forEach((prereqKey) => {
                const prereqNode = this.scene.ResearchNodes[prereqKey];
                if ( prereqNode ) {
                    const line = this.scene.add.line(0, 0, prereqNode.x, prereqNode.y, this.x, this.y, 0x00cc99).setOrigin(0, 0).setLineWidth(2);
                    this.scene.researchLayer.add(line);
                    line.setDepth(0);
                }
            });
        }

        this.scene.ResearchNodes[researchKey] = this;

        this.on("pointerdown", () => {
            const research = Research[this.researchKey];
            this.scene.selectedMissionText.setText(research.Name);
            this.scene.selectedMissionDescriptionText.setText(dedent
                `${research.Description}
                
                Research Point Cost: ${research.Cost}

                Army Point Value: ${research.PointValue}

                Prerequisites: 
                ${research.Prerequisites.length > 0 ? research.Prerequisites.join("\n- ") : "None"}
                `
            );
            this.scene.selectedMissionDescriptionText.setPosition(this.scene.selectedMissionText.getBottomLeft().x, this.scene.selectedMissionText.getBottomLeft().y + 5)
            this.scene.SelectedResearchItem = this;

            if ( this.researchKey === "command_squad_unlock" ) {
                this.scene.ResearchActionButton.setVisible(false);
                return;
            }

            this.updateResearchButtonText();
            this.scene.ResearchActionButton.setVisible(true);
        });

        this.updateStatusIcon();

        return this;

    }

    updateResearchButtonText () {
        if ( this.scene.PlayerSavedData.Research[this.researchKey].unlocked && !this.scene.PlayerSavedData.Research[this.researchKey].assigned ) {
            this.scene.ResearchActionButton.setText("Assign");
        } else if ( this.scene.PlayerSavedData.Research[this.researchKey].assigned ) {
            this.scene.ResearchActionButton.setText("Unassign");
        } else if ( !this.scene.PlayerSavedData.Research[this.researchKey].unlocked ) {
            this.scene.ResearchActionButton.setText("Purchase");
        }
    }

    purchaseResearch() {
        const research = Research[this.researchKey];

        for (const prereqKey of research.Prerequisites) {
            if ( this.scene.PlayerSavedData.Research[prereqKey].unlocked == false ) {
                console.warn(`Cannot purchase ${research.Name} because prerequisite ${prereqKey} is not unlocked.`);
                return;
            }
        }

        if ( this.scene.PlayerSavedData.ResearchPoints >= research.Cost ) {
            this.scene.PlayerSavedData.ResearchPoints -= research.Cost;
            this.scene.PlayerSavedData.Research[this.researchKey].unlocked = true;
            this.updateStatusIcon();
            this.scene.updateAssignedResearchPointsText();
            this.updateResearchButtonText();
            localStorage.setItem("Deadfall1949_SaveData", JSON.stringify(this.scene.PlayerSavedData));
        } else {
            console.warn(`Not enough research points to purchase ${research.Name}. Required: ${research.Cost}, Available: ${this.scene.PlayerSavedData.ResearchPoints}`);
        }
    }

    assignResearch() {
        const research = Research[this.researchKey];
        this.scene.AssignedResearchPoints += research.PointValue;
        this.scene.PlayerSavedData.Research[this.researchKey].assigned = true;
        this.updateStatusIcon();
        this.scene.updateAssignedResearchPointsText();
        this.updateResearchButtonText();
        localStorage.setItem("Deadfall1949_SaveData", JSON.stringify(this.scene.PlayerSavedData));
    }

    unassignResearch() {
        this.scene.PlayerSavedData.Research[this.researchKey].assigned = false;
        this.scene.AssignedResearchPoints -= Research[this.researchKey].PointValue;
        this.updateStatusIcon();
        this.scene.updateAssignedResearchPointsText();
        this.updateResearchButtonText();
        localStorage.setItem("Deadfall1949_SaveData", JSON.stringify(this.scene.PlayerSavedData));
    }

    updateStatusIcon() {
        if ( this.scene.PlayerSavedData.Research[this.researchKey].assigned == true ) {
            this.StatusIcon.setTexture('checkbox').setVisible(true);
        } else if ( this.scene.PlayerSavedData.Research[this.researchKey].unlocked == false ) {
            this.StatusIcon.setTexture('padlock').setVisible(true);
        } else {
            this.StatusIcon.setVisible(false);
        }
    }

};