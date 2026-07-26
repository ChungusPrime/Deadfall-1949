import { Research } from "../data/Research";
import { Menu } from "../scenes/Menu";

export default class ResearchItem extends Phaser.GameObjects.Rectangle {

    public scene: Menu;
    public StatusIcon: Phaser.GameObjects.Image;
    public researchKey: string;

    constructor(scene: Menu, x: number, y: number, researchKey: string) {

        super(scene, 0, 0, 32, 32, 0x000000, 1);


        if ( Research[researchKey].TreePosition && Research[researchKey].TreePosition.x !== undefined && Research[researchKey].TreePosition.y !== undefined ) {
            x = Research[researchKey].TreePosition.x;
            y = Research[researchKey].TreePosition.y;
            
        } else {
            console.warn(`Research item ${researchKey} does not have a valid TreePosition. Defaulting to (0, 0).`);
            this.destroy();
            return;
        }

        this.setPosition(x, y);

        this.scene = scene;
        this.researchKey = researchKey;

        this.setOrigin(0.5, 0.5);
        this.setStrokeStyle(2, 0x00cc99);
        this.setInteractive({ useHandCursor: true });
        this.setDepth(1);

        this.scene.researchLayer.add(this);

        this.StatusIcon = this.scene.add.image(x, y, 'padlock').setOrigin(0.5, 0.5).setScale(0.5).setDisplaySize(16, 16).setTint(0x00cc99).setTintMode(Phaser.TintModes.FILL).setDepth(2);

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

        if ( !this.scene.PlayerSavedData.ResearchUnlocked.includes(researchKey) ) {
            this.StatusIcon.setTexture('padlock');
        }

        if ( this.scene.PlayerSavedData.AssignedResearch.includes(researchKey) ) {
            this.StatusIcon.setTexture('checkbox');
        }

        this.scene.ResearchNodes[researchKey] = this;

        this.on("pointerdown", () => {
            const research = Research[this.researchKey];
            this.scene.selectedMissionText.setText(research.Name);
            this.scene.selectedMissionDescriptionText.setText(research.Description + `\n\nCost: ${research.Cost} RP\nAP: ${research.PointValue}`);
            this.scene.selectedMissionDescriptionText.setPosition(this.scene.selectedMissionText.getBottomLeft().x, this.scene.selectedMissionText.getBottomLeft().y + 5)
        });

        return this;

    }

    purchaseResearch() {
        const research = Research[this.researchKey];

        if ( this.scene.AssignedResearchPoints >= research.Cost ) {
            this.scene.AssignedResearchPoints -= research.Cost;
            this.scene.PlayerSavedData.AssignedResearch.push(this.researchKey);
            this.updateStatusIcon();
            this.scene.updateAssignedResearchPointsText();
        }

    }

    assignResearch() {
        const research = Research[this.researchKey];

        if ( this.scene.AssignedResearchPoints >= research.Cost ) {
            this.scene.AssignedResearchPoints -= research.Cost;
            this.scene.PlayerSavedData.AssignedResearch.push(this.researchKey);
            this.updateStatusIcon();
            this.scene.updateAssignedResearchPointsText();
        }
    }

    unassignResearch() {
        const index = this.scene.PlayerSavedData.AssignedResearch.indexOf(this.researchKey);

        if ( index !== -1 ) {
            this.scene.PlayerSavedData.AssignedResearch.splice(index, 1);
            this.scene.AssignedResearchPoints += Research[this.researchKey].Cost;
            this.updateStatusIcon();
            this.scene.updateAssignedResearchPointsText();
        }
    }

    updateStatusIcon() {
        if ( this.scene.PlayerSavedData.AssignedResearch.includes(this.researchKey) ) {
            this.StatusIcon.setTexture('checkbox').setVisible(true);
        } else if ( !this.scene.PlayerSavedData.ResearchUnlocked.includes(this.researchKey) ) {
            this.StatusIcon.setTexture('padlock').setVisible(true);
        } else {
            this.StatusIcon.setTexture('checkbox_empty').setVisible(false);
        }
    }

};