import BasePlayerSaveData from '../data/BasePlayerSaveData';
import { Research } from '../data/Research';
import { MapButton } from '../objects/MapButton';
import { MenuButton } from '../objects/MenuButton';

export class Menu extends Phaser.Scene {

    public selectedMap: string | null = null;
    public contentCamera: Phaser.Cameras.Scene2D.Camera;
    public campaignLayer: Phaser.GameObjects.Layer;
    public researchLayer: Phaser.GameObjects.Layer;
    public codexLayer: Phaser.GameObjects.Layer;
    public contentOrigin: { x: number, y: number } = { x: 0, y: 0 };
    public buttons: MapButton[] = [];
    public selectedMissionDescriptionText: Phaser.GameObjects.Text;
    public selectedDifficulty: string = "normal";
    public selectedMissionText: Phaser.GameObjects.Text;
    public availablePanel: Phaser.GameObjects.Rectangle;
    public completedPanel: Phaser.GameObjects.Rectangle;
    public activePanel: Phaser.GameObjects.Rectangle;
    public researchPointsAvailableText: Phaser.GameObjects.Text;
    public armyPointsTotal: Phaser.GameObjects.Text;
    public PlayerSavedData: BasePlayerSaveDataType | null = null;
    public assignedPanelChildren: Phaser.GameObjects.Text[] = [];
    public availablePanelChildren: Phaser.GameObjects.Text[] = [];
    public completedPanelChildren: Phaser.GameObjects.Text[] = [];

    constructor () {
        super("Menu");
        this.PlayerSavedData = JSON.parse(localStorage.getItem("Deadfall1914_SaveData") || JSON.stringify(BasePlayerSaveData));
        localStorage.setItem("Deadfall1914_SaveData", JSON.stringify(this.PlayerSavedData));
    }

    create () {

        const campaignButton = new MenuButton(this, 0, 0, "Campaign", () => { this.switchLayer(this.campaignLayer) }).setOrigin(0, 0);
        const researchButton = new MenuButton(this, campaignButton.getTopRight().x, 0, "Research", () => { this.switchLayer(this.researchLayer) }).setOrigin(0, 0);
        const codexButton = new MenuButton(this, researchButton.getTopRight().x, 0, "Codex", () => { this.switchLayer(this.codexLayer) }).setOrigin(0, 0);
        const background = this.add.rectangle(campaignButton.getBottomLeft().x, campaignButton.getBottomLeft().y, 980, 695, 0x000000).setOrigin(0);

        const cx = background.getTopLeft().x;
        const cy = background.getTopLeft().y;
        this.contentOrigin = { x: cx, y: cy };

        // Single content camera for the whole content area
        this.contentCamera = this.cameras.add(cx, cy, background.width, background.height)
            .setZoom(0.25).setBackgroundColor(0x042f0e);

        // Layers for grouping — toggle visibility to switch sections
        this.campaignLayer = this.add.layer();
        this.researchLayer = this.add.layer().setVisible(false);
        this.codexLayer    = this.add.layer().setVisible(false);

        /* Map */
        let Map1Image = new MapButton(this, cx, cy, 'Map1Image', 'Map_01', { x: 0, y: 0 });
        let Map2Image = new MapButton(this, cx, cy, 'Map2Image', 'Map_02', { x: 0, y: 1 });
        this.buttons.push(Map1Image, Map2Image);
        let mapOutskirts1Image = this.add.image(Map1Image.getTopRight().x, Map1Image.getTopRight().y, 'MapOutskirts1Image').setOrigin(0, 0);
        this.campaignLayer.add([Map1Image, Map2Image, mapOutskirts1Image]);
        this.buttons.forEach(b => b.positionOutline());

        /* Research — all at world coords (cx, cy = content area top-left) */
        const TAB_H = 28;
        const PANEL_W = background.width;
        const PANEL_H = background.height - TAB_H;

        this.availablePanel = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0.7).setStrokeStyle(3, 0x00cc99);
        this.completedPanel = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0.7).setStrokeStyle(3, 0x00cc99).setVisible(false);
        this.activePanel    = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0.7).setStrokeStyle(3, 0x00cc99).setVisible(false);

        const selectResearchTab = (panel: Phaser.GameObjects.Rectangle, tab: MenuButton) => {
            [this.availablePanel, this.completedPanel, this.activePanel].forEach(p => p.setVisible(false));
            [availableTab, completedTab, activeTab].forEach(t => t.clearTint());
            panel.setVisible(true);
            this.availablePanelChildren.forEach(c => c.setVisible(false));
            this.completedPanelChildren.forEach(c => c.setVisible(false));
            this.assignedPanelChildren.forEach(c => c.setVisible(false));
            if (panel === this.availablePanel) this.availablePanelChildren.forEach(c => c.setVisible(true));
            if (panel === this.completedPanel) this.completedPanelChildren.forEach(c => c.setVisible(true));
            if (panel === this.activePanel)    this.assignedPanelChildren.forEach(c => c.setVisible(true));
        };

        const availableTab = new MenuButton(this, cx,       cy, "Available", () => selectResearchTab(this.availablePanel, availableTab)).setOrigin(0, 0).setBackgroundColor("#08641c");
        const completedTab = new MenuButton(this, cx + 120, cy, "Completed", () => selectResearchTab(this.completedPanel, completedTab)).setOrigin(0, 0).setBackgroundColor("#08641c");
        const activeTab    = new MenuButton(this, cx + 240, cy, "Active",    () => selectResearchTab(this.activePanel, activeTab)).setOrigin(0, 0).setBackgroundColor("#08641c");
        availableTab.setTint(0x00cc99);

        this.researchPointsAvailableText = this.add.text(cx + 360, cy, "RP Available: 0", { fontSize: 20, align: "left" }).setOrigin(0, 0);
        this.armyPointsTotal = this.add.text(cx + 600, cy, "AP Assigned: 0", { fontSize: 20, align: "left" }).setOrigin(0, 0);

        this.researchLayer.add([this.availablePanel, this.completedPanel, this.activePanel, availableTab, completedTab, activeTab, this.researchPointsAvailableText, this.armyPointsTotal]);

        this.refreshResearchPanels();

        /* Codex */
        this.codexLayer.add([]);

        /* Info Panel */
        const selectedMissionBackground = this.add.rectangle(background.getTopRight().x, background.getTopRight().y, 299, 695, 0x000000).setOrigin(0).setAlpha(0.5).setVisible(true);
        this.selectedMissionText = this.add.text(selectedMissionBackground.getTopLeft().x + 5, selectedMissionBackground.getTopLeft().y + 5, "Choose a Mission", { fontSize: 20, align: "left", wordWrap: { width: selectedMissionBackground.width - 5 } }).setOrigin(0, 0).setVisible(true);
        this.selectedMissionDescriptionText = this.add.text(selectedMissionBackground.getTopLeft().x + 5, this.selectedMissionText.getBottomLeft().y + 5, "No mission selected.", { fontSize: 14, align: "left", wordWrap: { width: selectedMissionBackground.width - 5 } }).setOrigin(0, 0).setVisible(true);
        
        let EasyDifficultyButton = new MenuButton(this, selectedMissionBackground.getBottomLeft().x + 18, selectedMissionBackground.getBottomCenter().y, "Easy", () => {
            MediumDifficultyButton.clearTint();
            HardDifficultyButton.clearTint();
            EasyDifficultyButton.setTint(0x00ff00);
            this.selectedDifficulty = "easy";
        }).setOrigin(0, 1).setVisible(true);
        let MediumDifficultyButton = new MenuButton(this, EasyDifficultyButton.getTopRight().x + 5, EasyDifficultyButton.getTopRight().y, "Medium", () => {
            EasyDifficultyButton.clearTint();
            HardDifficultyButton.clearTint();
            MediumDifficultyButton.setTint(0xffff66);
            this.selectedDifficulty = "medium";
        }).setOrigin(0, 0).setVisible(true);
        let HardDifficultyButton = new MenuButton(this, MediumDifficultyButton.getTopRight().x + 5, MediumDifficultyButton.getTopRight().y, "Hard", () => {
            EasyDifficultyButton.clearTint();
            MediumDifficultyButton.clearTint();
            HardDifficultyButton.setTint(0xcc0000);
            this.selectedDifficulty = "hard";
        }).setOrigin(0, 0).setVisible(true);
        
        let startButton = new MenuButton(this, HardDifficultyButton.getTopRight().x + 5, HardDifficultyButton.getTopRight().y, "Launch", () => {
            if ( this.selectedMap ) {
                this.scene.start("Game", { mapKey: this.selectedMap, difficulty: this.selectedDifficulty });
            } else {
                console.log("No map selected!");
            }
        });
        startButton.setOrigin(0, 0).setVisible(true);


        // Content camera ignores UI; cameras.main ignores all content layers
        const uiObjects = [campaignButton, researchButton, codexButton, startButton, background, selectedMissionBackground, this.selectedMissionText, this.selectedMissionDescriptionText, EasyDifficultyButton, MediumDifficultyButton, HardDifficultyButton];
        this.contentCamera.ignore(uiObjects);
        this.cameras.main.ignore([this.campaignLayer, this.researchLayer, this.codexLayer]);

        // CRT filters on the content camera
        const cmFilter = this.contentCamera.filters.internal.addColorMatrix();
        cmFilter.colorMatrix.set([
            0, 0, 0, 0, 0,
            0.299, 0.587, 0.5, 0, 0,
            0.2, 0, 0.15, 0, 0,
            0, 0,  0, 1, 0
        ]);
        cmFilter.colorMatrix.contrast(0.7, true);
        this.contentCamera.filters.internal.addBarrel(0.99);
        this.contentCamera.filters.internal.addGlow(0x00ff00, 4, 4, 1, false, 100, 15);

        this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
            if (!this.campaignLayer.visible) return;
            if (p.isDown) {
                this.contentCamera.scrollX -= (p.x - p.prevPosition.x) / this.contentCamera.zoom;
                this.contentCamera.scrollY -= (p.y - p.prevPosition.y) / this.contentCamera.zoom;
            }
        }).on("wheel", (pointer: Phaser.Input.Pointer) => {
            if (this.campaignLayer.visible) {
                const zoom = this.contentCamera.zoom;
                if (pointer.deltaY > 0) {
                    if (zoom < 0.01) return;
                    this.contentCamera.zoom -= 0.01;
                } else {
                    this.contentCamera.zoom += 0.01;
                }
            }
            if (this.researchLayer.visible || this.codexLayer.visible) {
                this.contentCamera.scrollY -= pointer.deltaY / this.contentCamera.zoom;
            }
        });

    }

    refreshResearchPanels() {

        this.assignedPanelChildren.forEach((child, index) => {
            child.destroy();
        });

        this.availablePanelChildren.forEach((child, index) => {
            child.destroy();
        });

        this.completedPanelChildren.forEach((child, index) => {
            child.destroy();
        });


        this.assignedPanelChildren = [];
        
        let totalAssignedPointValue = 0;
        Object.keys(Research).forEach((researchItem) => {
            if ( !this.PlayerSavedData.AssignedResearch.includes(researchItem) ) return; // skip unassigned research
            let researchText = this.add.text(this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.assignedPanelChildren.length * 30, `${Research[researchItem].Name} - ${Research[researchItem].PointValue}pts`, { fontSize: 18, align: "left" }).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setVisible(this.activePanel.visible);
            totalAssignedPointValue += Research[researchItem].PointValue;
            researchText.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
                if ( pointer.leftButtonDown() ) {
                    // Remove from assigned research
                    const index = this.PlayerSavedData.AssignedResearch.indexOf(researchItem);
                    if (index > -1) {
                        this.PlayerSavedData.AssignedResearch.splice(index, 1);
                        localStorage.setItem("Deadfall1914_SaveData", JSON.stringify(this.PlayerSavedData));
                        this.refreshResearchPanels();
                    }
                }
                if ( pointer.rightButtonDown() ) {
                    // refund and remove
                    const index = this.PlayerSavedData.AssignedResearch.indexOf(researchItem);
                    if (index > -1) {
                        this.PlayerSavedData.AssignedResearch.splice(index, 1);
                        this.PlayerSavedData.ResearchPoints += Research[researchItem].Cost;
                        localStorage.setItem("Deadfall1914_SaveData", JSON.stringify(this.PlayerSavedData));
                        this.refreshResearchPanels();
                    }
                }
            }).on("pointerover", () => {
                // Show description in right panel
                this.selectedMissionText.setText(Research[researchItem].Name);
                this.selectedMissionDescriptionText.setText(Research[researchItem].Description).setPosition(this.selectedMissionText.getBottomLeft().x, this.selectedMissionText.getBottomLeft().y + 5);
            });
            this.assignedPanelChildren.push(researchText);
        });

        this.availablePanelChildren = [];
        Object.keys(Research).forEach((researchItem) => {
            if ( this.PlayerSavedData.ResearchUnlocked.includes(researchItem) ) return; // already purchased
            if ( this.PlayerSavedData.AssignedResearch.includes(researchItem) ) return;  // already assigned
            let researchText = this.add.text(this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.availablePanelChildren.length * 30, `${Research[researchItem].Name} - RP Cost: ${Research[researchItem].Cost}`, { fontSize: 18, align: "left" }).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setVisible(this.availablePanel.visible);
            this.availablePanelChildren.push(researchText);
            researchText.on("pointerdown", ( pointer: Phaser.Input.Pointer ) => {
                if ( pointer.leftButtonDown() ) {
                    if ( this.PlayerSavedData.ResearchPoints >= Research[researchItem].Cost ) {
                        this.PlayerSavedData.ResearchPoints -= Research[researchItem].Cost;
                        this.PlayerSavedData.ResearchUnlocked.push(researchItem); // purchased → goes to Completed tab
                        localStorage.setItem("Deadfall1914_SaveData", JSON.stringify(this.PlayerSavedData));
                        this.refreshResearchPanels();
                    }
                }
            }).on("pointerover", () => {
                // Show description in right panel
                this.selectedMissionText.setText(Research[researchItem].Name);
                this.selectedMissionDescriptionText.setText(Research[researchItem].Description).setPosition(this.selectedMissionText.getBottomLeft().x, this.selectedMissionText.getBottomLeft().y + 5);
            });
        });

        this.completedPanelChildren = [];
        Object.keys(Research).forEach((researchItem) => {
            if ( !this.PlayerSavedData.ResearchUnlocked.includes(researchItem) ) return;  // not purchased yet
            if ( this.PlayerSavedData.AssignedResearch.includes(researchItem) ) return;   // already assigned
            let researchText = this.add.text(this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.completedPanelChildren.length * 30, `${Research[researchItem].Name} - ${Research[researchItem].PointValue}pts`, { fontSize: 18, align: "left" }).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setVisible(this.completedPanel.visible);
            this.completedPanelChildren.push(researchText);
            researchText.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
                if ( pointer.leftButtonDown() ) {
                    this.PlayerSavedData.AssignedResearch.push(researchItem); // assign → moves to Active tab
                    localStorage.setItem("Deadfall1914_SaveData", JSON.stringify(this.PlayerSavedData));
                    this.refreshResearchPanels();
                }
            }).on("pointerover", () => {
                // Show description in right panel
                this.selectedMissionText.setText(Research[researchItem].Name);
                this.selectedMissionDescriptionText.setText(Research[researchItem].Description).setPosition(this.selectedMissionText.getBottomLeft().x, this.selectedMissionText.getBottomLeft().y + 5);
            });
        });

        this.researchLayer.add([...this.assignedPanelChildren]);
        this.researchLayer.add([...this.availablePanelChildren]);
        this.researchLayer.add([...this.completedPanelChildren]);

        this.researchPointsAvailableText.setText(`RP Available: ${this.PlayerSavedData.ResearchPoints}`);
        this.armyPointsTotal.setText(`AP Assigned: ${totalAssignedPointValue}`);
    }

    switchLayer (layer: Phaser.GameObjects.Layer) {
        this.buttons.forEach(b => b.outline.setVisible(false));
        [this.campaignLayer, this.researchLayer, this.codexLayer].forEach(l => l.setVisible(false));
        layer.setVisible(true);
        if (layer === this.campaignLayer) {
            this.contentCamera.setZoom(0.25);
        } else {
            this.contentCamera.setZoom(1).setScroll(0, 0);
        }
    }

}