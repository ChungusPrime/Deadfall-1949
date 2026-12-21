import BasePlayerSaveData from '../data/BasePlayerSaveData';
import { DefaultTextStyle, PlayRandomClickSound, difficultyMap, getMusicVolume } from '../utils';
import { Research } from '../data/Research';
import { Codex } from '../data/Codex';
import { mapFileNameToKey, normalMissionNames } from '../data/Maps';
import { MapButton } from '../objects/MapButton';
import { MenuButton } from '../objects/MenuButton';
import WorldData from '../maps/worldmap.world';
import CodexItem from '../objects/CodexItem';
import ResearchItem from '../objects/ResearchItem';
import Cursor1 from '../sprites/tile_0028.png';
import OptionsMenu from '../objects/OptionsMenu';

export class Menu extends Phaser.Scene {

    public selectedMap: string | null = null;
    public contentCamera!: Phaser.Cameras.Scene2D.Camera;
    public campaignLayer!: Phaser.GameObjects.Layer;
    public researchLayer!: Phaser.GameObjects.Layer;
    public codexLayer!: Phaser.GameObjects.Layer;
    public contentOrigin: { x: number, y: number } = { x: 0, y: 0 };
    public buttons: MapButton[] = [];
    public selectedMissionDescriptionText!: Phaser.GameObjects.Text;
    public selectedDifficulty: "easy" | "medium" | "hard" | "endless" = "easy";
    public selectedMissionText!: Phaser.GameObjects.Text;
    public researchPointsAvailableText!: Phaser.GameObjects.Text;
    public armyPointsTotal!: Phaser.GameObjects.Text;
    public PlayerSavedData!: BasePlayerSaveDataType;
    public UiCamera!: Phaser.Cameras.Scene2D.Camera;
    public outlineCamera!: Phaser.Cameras.Scene2D.Camera;
    public buildingsPanel!: Phaser.GameObjects.Rectangle;
    public AbilitiesPanel!: Phaser.GameObjects.Rectangle;
    public SquadsPanel!: Phaser.GameObjects.Rectangle;
    public ResearchNodes: { [key: string]: Phaser.GameObjects.Rectangle } = {};
    public DifficultyButtons: MenuButton[] = [];
    public ResearchActionButton!: MenuButton;
    public SelectedResearchItem: ResearchItem | null = null;
    public startButton!: MenuButton;
    public AssignedResearchPoints: number = 0;
    public enemyWeaponsPanel!: Phaser.GameObjects.Rectangle;
    public enemyUnitsPanel!: Phaser.GameObjects.Rectangle;
    public playerWeaponsPanel!: Phaser.GameObjects.Rectangle;
    public playerUnitsPanel!: Phaser.GameObjects.Rectangle;
    public HelpPanel!: Phaser.GameObjects.Rectangle;
    public HelpPanelChildren: Phaser.GameObjects.Text[] = [];
    public enemyUnitsPanelChildren: Phaser.GameObjects.Text[] = [];
    public playerUnitsPanelChildren: Phaser.GameObjects.Text[] = [];
    public playerWeaponsPanelChildren: Phaser.GameObjects.Text[] = [];
    public enemyWeaponsPanelChildren: Phaser.GameObjects.Text[] = [];
    public buildingsPanelChildren: Phaser.GameObjects.Text[] = [];
    public AbilitiesPanelChildren: Phaser.GameObjects.Text[] = [];
    public SquadsPanelChildren: Phaser.GameObjects.Text[] = [];
    public DifficultyBackground!: Phaser.GameObjects.Rectangle;
    public showSplash: boolean = true;
    private menuMusic: Phaser.Sound.BaseSound | null = null;
    private OptionsMenu!: OptionsMenu;

    constructor () {
        super("Menu");
        this.PlayerSavedData = JSON.parse(localStorage.getItem("Deadfall1949_SaveData") || JSON.stringify(BasePlayerSaveData));
        localStorage.setItem("Deadfall1949_SaveData", JSON.stringify(this.PlayerSavedData));
    }

    init(data: any) {
        this.showSplash = data.showSplash;
        
        if ( data && data.postGameData) {
            const postGameData = data.postGameData;
            this.PlayerSavedData.ResearchPoints += postGameData.earnedRP;
            const progress = this.PlayerSavedData.Progress[postGameData.mapKey];

            if (progress && postGameData.victory) {
                progress.completed = true;
                let DifficultyCompleted = difficultyMap[postGameData.difficulty];
                const highestDifficulty = progress.completedHighestDifficulty;
                if (highestDifficulty === null ) {
                    progress.completedHighestDifficulty = DifficultyCompleted;
                } else if (DifficultyCompleted > highestDifficulty) {
                    progress.completedHighestDifficulty = DifficultyCompleted;
                }

            }

            localStorage.setItem("Deadfall1949_SaveData", JSON.stringify(this.PlayerSavedData));
        }
    }

    updateAssignedResearchPointsText() {
        this.researchPointsAvailableText.setText(`Research Points: ${this.PlayerSavedData.ResearchPoints}`);
        this.armyPointsTotal.setText(`Army Value: ${this.AssignedResearchPoints}`);
    }

    private isMissionUnlocked(mapName: string): boolean {
        if (mapName === "Map_Endless") {
            return normalMissionNames.every(name => this.PlayerSavedData.Progress[name]?.completed);
        }

        const missionIndex = normalMissionNames.indexOf(mapName);
        if (missionIndex === 0) return true;
        if (missionIndex < 0) return false;

        const previousMission = normalMissionNames[missionIndex - 1];
        return this.PlayerSavedData.Progress[previousMission]?.completed ?? false;
    }

    create () {

        this.selectedMap = null;
        this.SelectedResearchItem = null;
        this.AssignedResearchPoints = 0;
        this.ResearchNodes = {};
        this.DifficultyButtons = [];
        this.HelpPanelChildren = [];
        this.enemyUnitsPanelChildren = [];
        this.playerUnitsPanelChildren = [];
        this.playerWeaponsPanelChildren = [];
        this.enemyWeaponsPanelChildren = [];
        this.buildingsPanelChildren = [];
        this.AbilitiesPanelChildren = [];
        this.SquadsPanelChildren = [];

        this.input.setDefaultCursor(`url(${Cursor1}), pointer`);

        this.buttons = [];
        const musicVolume = getMusicVolume(this);
        this.menuMusic = this.sound.add('MenuTheme', { loop: true, volume: musicVolume, detune: 0 });
        this.menuMusic.play({ volume: musicVolume });

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            if (this.menuMusic?.isPlaying) this.menuMusic.stop();
            this.menuMusic?.destroy();
            this.menuMusic = null;
        });

        this.OptionsMenu = new OptionsMenu(this);

        let navBackground = this.add.rectangle(1, 0, this.scale.width - 1, 32, 0x021807).setOrigin(0, 0).setAlpha(1).setStrokeStyle(1, 0x00cc99);
        const campaignButton = new MenuButton(this, 1, 1, "Campaign", () => { this.switchLayer(this.campaignLayer) }).setOrigin(0, 0).setBackgroundColor("#08641c");
        const researchButton = new MenuButton(this, campaignButton.getTopRight().x + 2, 1, "Research", () => { this.switchLayer(this.researchLayer) }).setOrigin(0, 0).setBackgroundColor("#08641c");
        const codexButton = new MenuButton(this, researchButton.getTopRight().x + 2, 1, "Codex", () => { this.switchLayer(this.codexLayer) }).setOrigin(0, 0).setBackgroundColor("#08641c");
        const OptionsButton = new MenuButton(this, codexButton.getTopRight().x + 2, 1, "Options", () => { 
            this.OptionsMenu.showOptions();
            PlayRandomClickSound(this);
        }).setOrigin(0, 0).setBackgroundColor("#08641c");

        Object.keys(this.PlayerSavedData.Research).forEach((researchKey) => {
            if (this.PlayerSavedData.Research[researchKey].assigned) {
                let researchData = Research[researchKey];
                this.AssignedResearchPoints += researchData.PointValue;
            }
        });

        this.researchPointsAvailableText = this.add.text(OptionsButton.getRightCenter().x + 32, 14, `Research Points: ${this.PlayerSavedData.ResearchPoints}`, { ...DefaultTextStyle, fontSize: 20, align: "left" }).setOrigin(0, 0.5);
        this.armyPointsTotal = this.add.text(this.researchPointsAvailableText.getRightCenter().x + 32, 14, `Army Value: ${this.AssignedResearchPoints}`, { ...DefaultTextStyle, fontSize: 20, align: "left" }).setOrigin(0, 0.5);

        const background = this.add.rectangle(campaignButton.getBottomLeft().x, campaignButton.getBottomLeft().y, this.scale.width, 800, 0x000000).setOrigin(0).setAlpha(0);

        const cx = background.getTopLeft().x;
        const cy = background.getTopLeft().y;
        this.contentOrigin = { x: cx, y: cy };

        // Single content camera for the whole content area
        this.contentCamera = this.cameras.add(0, 0, background.width, background.height).setZoom(1).setBackgroundColor(0x021807).setVisible(false);
        this.outlineCamera = this.cameras.add(0, 0, background.width, background.height).setZoom(1).setVisible(!this.showSplash);
        this.UiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height).setZoom(1).setVisible(true);

        // Layers for grouping — toggle visibility to switch sections
        this.campaignLayer = this.add.layer().setVisible(false);
        this.researchLayer = this.add.layer().setVisible(false);
        this.codexLayer = this.add.layer().setVisible(false);

        /* Build map from world file */
        WorldData.maps.forEach((entry: { fileName: string, x: number, y: number, width: number, height: number }) => {

            const map = mapFileNameToKey[entry.fileName];
            if (!map) return;

            const relatedImageKey = map.mapKey;
            if (!this.textures.exists(relatedImageKey)) return;

            if (map.isMission && this.isMissionUnlocked(map.mapName)) {
                const btn = new MapButton(this, cx + entry.x * 0.25, cy + entry.y * 0.25, relatedImageKey, map.mapName, { x: 0, y: 0 });
                this.buttons.push(btn);
                this.campaignLayer.add([btn, btn.label]);
            } else {
                const img = this.add.image(cx + entry.x * 0.25, cy + entry.y * 0.25, relatedImageKey).setOrigin(0, 0).setScale(0.25).setTint(0x009966);
                this.campaignLayer.add(img);
            }
        });

        this.contentCamera.pan(this.buttons[0].getCenter().x, this.buttons[0].getCenter().y, 500, 'Power2');

        this.buttons.forEach(btn => {
            btn.positionOutline();
        });

        /* Research — all at world coords (cx, cy = content area top-left) */
        const TAB_H = 28;
        const PANEL_W = background.width;
        const PANEL_H = background.height - TAB_H;
        
        Object.keys(Research).forEach((researchKey) => {
            let node = new ResearchItem(this, 0, 0, researchKey);
        });

        /* Codex */
        this.enemyWeaponsPanel = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0).setStrokeStyle(3, 0x00cc99);
        this.enemyUnitsPanel = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0).setStrokeStyle(3, 0x00cc99).setVisible(false);
        this.playerWeaponsPanel = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0).setStrokeStyle(3, 0x00cc99).setVisible(false);
        this.playerUnitsPanel = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0).setStrokeStyle(3, 0x00cc99).setVisible(false);
        this.buildingsPanel = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0).setStrokeStyle(3, 0x00cc99).setVisible(false);
        this.AbilitiesPanel = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0).setStrokeStyle(3, 0x00cc99).setVisible(false);
        this.SquadsPanel = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0).setStrokeStyle(3, 0x00cc99).setVisible(false);
        this.HelpPanel = this.add.rectangle(cx, cy + TAB_H, PANEL_W, PANEL_H, 0x000000).setOrigin(0, 0).setAlpha(0).setStrokeStyle(3, 0x00cc99).setVisible(false);

        const HelpCodexTab = new MenuButton(this, cx, cy + 2, "Help",    () => selectCodexTab(this.HelpPanel, HelpCodexTab)).setOrigin(0, 0).setBackgroundColor("#08641c").setFontSize(12);
        const squadsCodexTab = new MenuButton(this, HelpCodexTab.getTopRight().x + 2, cy + 2, "Squads", () => selectCodexTab(this.SquadsPanel, squadsCodexTab)).setOrigin(0, 0).setBackgroundColor("#08641c").setFontSize(12);
        const playerUnitsCodexTab = new MenuButton(this, squadsCodexTab.getTopRight().x + 2, cy + 2, "Units", () => selectCodexTab(this.playerUnitsPanel, playerUnitsCodexTab)).setOrigin(0, 0).setBackgroundColor("#08641c").setFontSize(12);
        const playerWeaponsCodexTab = new MenuButton(this, playerUnitsCodexTab.getTopRight().x + 2, cy + 2, "Weapons", () => selectCodexTab(this.playerWeaponsPanel, playerWeaponsCodexTab)).setOrigin(0, 0).setBackgroundColor("#08641c").setFontSize(12);
        const buildingsCodexTab = new MenuButton(this, playerWeaponsCodexTab.getTopRight().x + 2, cy + 2, "Buildings", () => selectCodexTab(this.buildingsPanel, buildingsCodexTab)).setOrigin(0, 0).setBackgroundColor("#08641c").setFontSize(12);
        const abilitiesCodexTab = new MenuButton(this, buildingsCodexTab.getTopRight().x + 2, cy + 2, "Abilities", () => selectCodexTab(this.AbilitiesPanel, abilitiesCodexTab)).setOrigin(0, 0).setBackgroundColor("#08641c").setFontSize(12);
        const enemyWeaponsCodexTab = new MenuButton(this, abilitiesCodexTab.getTopRight().x + 2, cy + 2, "Enemy Weapons", () => selectCodexTab(this.enemyWeaponsPanel, enemyWeaponsCodexTab)).setOrigin(0, 0).setBackgroundColor("#08641c").setFontSize(12);
        const enemyUnitsCodexTab = new MenuButton(this, enemyWeaponsCodexTab.getTopRight().x + 2, cy + 2, "Enemies", () => selectCodexTab(this.enemyUnitsPanel, enemyUnitsCodexTab)).setOrigin(0, 0).setBackgroundColor("#08641c").setFontSize(12);

        const selectCodexTab = (panel: Phaser.GameObjects.Rectangle, tab: MenuButton) => {
            [this.enemyWeaponsPanel, this.enemyUnitsPanel, this.playerWeaponsPanel, this.playerUnitsPanel, this.buildingsPanel, this.AbilitiesPanel, this.SquadsPanel, this.HelpPanel].forEach(p => p.setVisible(false));
            [enemyWeaponsCodexTab, playerWeaponsCodexTab, enemyUnitsCodexTab, playerUnitsCodexTab, buildingsCodexTab, abilitiesCodexTab, squadsCodexTab, HelpCodexTab].forEach(t => t.clearTint());
            panel.setVisible(true);
            this.enemyWeaponsPanelChildren.forEach(c => c.setVisible(false));
            this.enemyUnitsPanelChildren.forEach(c => c.setVisible(false));
            this.playerWeaponsPanelChildren.forEach(c => c.setVisible(false));
            this.playerUnitsPanelChildren.forEach(c => c.setVisible(false));
            this.buildingsPanelChildren.forEach(c => c.setVisible(false));
            this.AbilitiesPanelChildren.forEach(c => c.setVisible(false));
            this.SquadsPanelChildren.forEach(c => c.setVisible(false));
            this.HelpPanelChildren.forEach(c => c.setVisible(false));
            if (panel === this.HelpPanel) this.HelpPanelChildren.forEach(c => c.setVisible(true));
            if (panel === this.enemyWeaponsPanel) this.enemyWeaponsPanelChildren.forEach(c => c.setVisible(true));
            if (panel === this.enemyUnitsPanel) this.enemyUnitsPanelChildren.forEach(c => c.setVisible(true));
            if (panel === this.playerWeaponsPanel) this.playerWeaponsPanelChildren.forEach(c => c.setVisible(true));
            if (panel === this.playerUnitsPanel) this.playerUnitsPanelChildren.forEach(c => c.setVisible(true));
            if (panel === this.buildingsPanel) this.buildingsPanelChildren.forEach(c => c.setVisible(true));
            if (panel === this.AbilitiesPanel) this.AbilitiesPanelChildren.forEach(c => c.setVisible(true));
            if (panel === this.SquadsPanel) this.SquadsPanelChildren.forEach(c => c.setVisible(true));
            if (panel === this.HelpPanel) this.HelpPanelChildren.forEach(c => c.setVisible(true));
            tab.setTint(0x00cc99);
            PlayRandomClickSound(this);
        };

        this.codexLayer.add([
            this.enemyWeaponsPanel, this.enemyUnitsPanel,
            this.playerWeaponsPanel, this.playerUnitsPanel,
            this.buildingsPanel, this.AbilitiesPanel, this.SquadsPanel, this.HelpPanel, enemyWeaponsCodexTab, playerWeaponsCodexTab, enemyUnitsCodexTab, playerUnitsCodexTab, buildingsCodexTab, abilitiesCodexTab, squadsCodexTab, HelpCodexTab]);

        Object.keys(Codex.Enemy_Units).forEach((unit) => {
            let text = new CodexItem(this, this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.enemyUnitsPanelChildren.length * 30, unit, "Enemy_Units").setVisible(false);
            this.enemyUnitsPanelChildren.push(text);
        });

        Object.keys(Codex.Player_Units).forEach((unit) => {
            let text = new CodexItem(this, this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.playerUnitsPanelChildren.length * 30, unit, "Player_Units").setVisible(false);
            this.playerUnitsPanelChildren.push(text);
        });

        Object.keys(Codex.Enemy_Weapons).forEach((weapon) => {
            let text = new CodexItem(this, this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.enemyWeaponsPanelChildren.length * 30, weapon, "Enemy_Weapons").setVisible(false);
            this.enemyWeaponsPanelChildren.push(text);
        });

        Object.keys(Codex.Player_Weapons).forEach((weapon) => {
            let text = new CodexItem(this, this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.playerWeaponsPanelChildren.length * 30, weapon, "Player_Weapons").setVisible(false);
            this.playerWeaponsPanelChildren.push(text);
        });

        Object.keys(Codex.Buildings).forEach((building) => {
            let text = new CodexItem(this, this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.buildingsPanelChildren.length * 30, building, "Buildings").setVisible(false);
            this.buildingsPanelChildren.push(text);
        });

        Object.keys(Codex.Abilities).forEach((ability) => {
            let text = new CodexItem(this, this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.AbilitiesPanelChildren.length * 30, ability, "Abilities").setVisible(false);
            this.AbilitiesPanelChildren.push(text);
        });

        Object.keys(Codex.Player_Squads).forEach((squad, key) => {
            let text = new CodexItem(this, this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.SquadsPanelChildren.length * 30, squad, "Player_Squads").setVisible(false);
            this.SquadsPanelChildren.push(text);
        });

        Object.keys(Codex.HelpText).forEach((help, key) => {
            let text = new CodexItem(this, this.contentOrigin.x + 10, this.contentOrigin.y + 40 + this.HelpPanelChildren.length * 30, help, "HelpText").setVisible(false);
            this.HelpPanelChildren.push(text);
        });

        this.codexLayer.add([...this.AbilitiesPanelChildren]);
        this.codexLayer.add([...this.buildingsPanelChildren]);
        this.codexLayer.add([...this.enemyUnitsPanelChildren]);
        this.codexLayer.add([...this.playerUnitsPanelChildren]);
        this.codexLayer.add([...this.enemyWeaponsPanelChildren]);
        this.codexLayer.add([...this.playerWeaponsPanelChildren]);
        this.codexLayer.add([...this.SquadsPanelChildren]);
        this.codexLayer.add([...this.HelpPanelChildren]);

        /* Info Panel */
        const selectedMissionBackground = this.add.rectangle(this.scale.width - 280, 32, 280, 766, 0x000000).setVisible(true).setStrokeStyle(1, 0x00cc99, 1).setOrigin(0, 0);
        this.selectedMissionText = this.add.text(selectedMissionBackground.getTopLeft().x + 5, selectedMissionBackground.getTopLeft().y + 5, "Choose a Mission", { ...DefaultTextStyle,fontSize: 18, align: "left", wordWrap: { width: selectedMissionBackground.width - 5 } }).setOrigin(0, 0).setVisible(true);
        this.selectedMissionDescriptionText = this.add.text(selectedMissionBackground.getTopLeft().x + 5, this.selectedMissionText.getBottomLeft().y + 5, "No mission selected.", { ...DefaultTextStyle, fontSize: 12, align: "left", wordWrap: { width: selectedMissionBackground.width - 5 } }).setOrigin(0, 0).setVisible(true);
        
        this.DifficultyBackground = this.add.rectangle(selectedMissionBackground.getBottomCenter().x, selectedMissionBackground.getBottomCenter().y - 135, 180, 130, 0x000000).setVisible(true).setStrokeStyle(1, 0x00cc99, 1).setOrigin(0.5, 0);

        let EasyButton = new MenuButton(this, selectedMissionBackground.getBottomCenter().x, selectedMissionBackground.getBottomCenter().y - 130, "Lieutenant", () => {
            this.DifficultyButtons.forEach(btn => btn.clearTint());
            this.DifficultyButtons[0].setTint(0x0066ff);
            this.setDifficulty("easy");
            PlayRandomClickSound(this);
        }).setOrigin(0.5, 0).setVisible(true);
        EasyButton.setBorder("0x00cc99");
        this.DifficultyButtons.push(EasyButton);

        let MediumButton = new MenuButton(this, EasyButton.getBottomCenter().x + 2, EasyButton.getBottomCenter().y, "Commander", () => {
            this.DifficultyButtons.forEach(btn => btn.clearTint());
            this.DifficultyButtons[1].setTint(0x0066ff);
            this.setDifficulty("medium");
            PlayRandomClickSound(this);
        }).setOrigin(0.5, 0).setVisible(true);
        MediumButton.setBorder("0x00cc99");
        this.DifficultyButtons.push(MediumButton);

        let HardButton = new MenuButton(this, MediumButton.getBottomCenter().x, MediumButton.getBottomCenter().y + 2, "Captain", () => {
            this.DifficultyButtons.forEach(btn => btn.clearTint());
            this.DifficultyButtons[2].setTint(0x0066ff);
            this.setDifficulty("hard");
            PlayRandomClickSound(this);
        }).setOrigin(0.5, 0).setVisible(true);
        HardButton.setBorder("0x00cc99");
        this.DifficultyButtons.push(HardButton);

        /*let EndlessButton = new MenuButton(this, HardButton.getTopRight().x + 2, HardButton.getTopRight().y, "Endless", () => {
            this.DifficultyButtons.forEach(btn => btn.clearTint());
            this.DifficultyButtons[3].setTint(0x00cc99);
            this.setDifficulty("endless");
            PlayRandomClickSound(this);
        }).setOrigin(0, 0).setVisible(true);
        this.DifficultyButtons.push(EndlessButton);*/

        this.startButton = new MenuButton(this, HardButton.getBottomCenter().x, HardButton.getBottomCenter().y + 2, "Launch", () => {

            if ( this.selectedMap ) {
                this.sound.stopAll();
                PlayRandomClickSound(this);
                const selectedBtn = this.buttons.find(btn => btn.selected);
                const duration = 1200;

                if (selectedBtn) {
                    this.contentCamera.pan(selectedBtn.getCenter().x, selectedBtn.getCenter().y, duration, 'Power2');
                    this.contentCamera.zoomTo(this.contentCamera.zoom + 2, duration, 'Power2');
                }

                this.cameras.main.fadeOut(duration, 0, 0, 0);
                this.contentCamera.fadeOut(duration, 0, 0, 0);
                this.UiCamera.fadeOut(duration, 0, 0, 0);

                this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
                    this.scene.start("Game", { mapKey: this.selectedMap, difficulty: this.selectedDifficulty });
                });
                
            } else {
                console.log("No map selected!");
            }
        });
        this.startButton.setBorder("0x00cc99");
        this.startButton.setOrigin(0.5, 0).setVisible(true);

        this.ResearchActionButton = new MenuButton(this, this.startButton.getTopLeft().x, this.startButton.getTopLeft().y, "", () => {
            PlayRandomClickSound(this);
            if (!this.SelectedResearchItem) return;
            const researchKey = this.SelectedResearchItem.researchKey;
            if ( this.PlayerSavedData.Research[researchKey].unlocked && !this.PlayerSavedData.Research[researchKey].assigned ) {
                this.SelectedResearchItem.assignResearch();
            } else if ( this.PlayerSavedData.Research[researchKey].assigned ) {
                this.SelectedResearchItem.unassignResearch();
            } else if ( !this.PlayerSavedData.Research[researchKey].unlocked ) {
                this.SelectedResearchItem.purchaseResearch();
            }
        }).setOrigin(0, 0).setVisible(false);

        // Content camera ignores UI; cameras.main ignores all content layers
        const uiObjects = [campaignButton, researchButton, codexButton, OptionsButton, this.OptionsMenu, this.researchPointsAvailableText, this.armyPointsTotal, this.startButton, background, selectedMissionBackground, this.selectedMissionText, this.selectedMissionDescriptionText, EasyButton, MediumButton, HardButton, /*EndlessButton,*/ this.ResearchActionButton, navBackground, this.DifficultyBackground];
        this.contentCamera.ignore(uiObjects);
        this.UiCamera.ignore([this.campaignLayer, this.researchLayer, this.codexLayer]);
        this.outlineCamera.ignore([this.campaignLayer, this.researchLayer, this.codexLayer]);
        this.cameras.main.ignore([this.campaignLayer, this.researchLayer, this.codexLayer]);
        this.cameras.main.ignore(uiObjects);

        const cmFilter2 = this.UiCamera.filters.internal.addColorMatrix();
        cmFilter2.colorMatrix.set([
            0, 0, 0, 0, 0,
            0.18, 0.72, 0.10, 0, 8,
            0, 0, 0, 0, 0,
            0, 0, 0, 1, 0
        ]);
        cmFilter2.colorMatrix.contrast(0.7, true);
        //this.UiCamera.filters.internal.addBarrel(0.99);

        // CRT filters on the content camera
        const cmFilter = this.contentCamera.filters.internal.addColorMatrix();
        cmFilter.colorMatrix.set([
            0, 0, 0, 0, 0,
            0.18, 0.72, 0.10, 0, 8,
            0, 0, 0, 0, 0,
            0, 0, 0, 1, 0
        ]);
        cmFilter.colorMatrix.contrast(0.7, true);
        //this.contentCamera.filters.internal.addBarrel(0.99);
        this.cameras.main.filters.internal.addGlow(0x00ff00, 4, 4, 1, true, 100, 15);

        this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
            if (p.isDown) {
                if ( this.researchLayer.visible || this.campaignLayer.visible ) {
                    this.contentCamera.scrollX -= (p.x - p.prevPosition.x) / this.contentCamera.zoom;
                    this.contentCamera.scrollY -= (p.y - p.prevPosition.y) / this.contentCamera.zoom;
                }
            }
        }).on("wheel", (pointer: Phaser.Input.Pointer) => {

            if ( this.researchLayer.visible || this.campaignLayer.visible ) {
                const zoom = this.contentCamera.zoom;
                if (pointer.deltaY > 0) {
                    if (zoom < 0.02) return;
                    this.contentCamera.zoom -= 0.02;
                } else {
                    this.contentCamera.zoom += 0.02;
                }
            }

            if (this.codexLayer.visible) {
                this.contentCamera.scrollY += (pointer.deltaY / 3) / this.contentCamera.zoom;
                this.contentCamera.scrollY = Math.max(0, this.contentCamera.scrollY); // can't scroll above the top
            }

        });

        if ( this.showSplash == true ) {
            const titleBackground = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000).setOrigin(0, 0).setInteractive().on("pointerdown", () => {
                PlayRandomClickSound(this);
                titleBackground.destroy();
                TitleText.destroy();
                SubtitleText.destroy();
                this.contentCamera.setVisible(true);
                this.outlineCamera.setVisible(true);
                this.campaignLayer.setVisible(true);
            });
            const TitleText = this.add.text(this.scale.width / 2, this.scale.height / 2, "Deadfall 1949", { ...DefaultTextStyle, fontSize: 72, align: "center" }).setOrigin(0.5, 0.5);
            const SubtitleText = this.add.text(this.scale.width / 2, TitleText.getBottomCenter().y + 24, "Click to start", { ...DefaultTextStyle, fontSize: 32, align: "center" }).setOrigin(0.5, 0.5);
            this.contentCamera.ignore([titleBackground, TitleText, SubtitleText]);
        } else {
            this.contentCamera.setVisible(true);
            this.campaignLayer.setVisible(true);
        }

        const mapOverlays = new Set<Phaser.GameObjects.GameObject>(
            this.buttons.flatMap(btn => [btn.outline, btn.label])
        );
        this.outlineCamera.ignore(this.children.list.filter(child => !mapOverlays.has(child)));

    }

    update () {
        this.outlineCamera.setScroll(this.contentCamera.scrollX, this.contentCamera.scrollY).setZoom(this.contentCamera.zoom);
    }

    setDifficulty (difficulty: "easy" | "medium" | "hard" | "endless") {
        this.selectedDifficulty = difficulty;
    }
    
    switchLayer (layer: Phaser.GameObjects.Layer) {
        [this.campaignLayer, this.researchLayer, this.codexLayer].forEach(l => l.setVisible(false));
        layer.setVisible(true);
        PlayRandomClickSound(this);

        this.ResearchActionButton.setVisible(false);
        this.DifficultyButtons.forEach(btn => btn.setVisible(false));
        this.DifficultyBackground.setVisible(false);
        this.startButton.setVisible(false);

        if ( layer == this.researchLayer ) {
            this.contentCamera.setZoom(1);
            this.contentCamera.pan(this.ResearchNodes['expeditionary_force_unlock'].x, this.ResearchNodes['expeditionary_force_unlock'].y, 500, 'Power2');
            this.buttons.forEach(btn => {
                btn.outline.setVisible(false);
                btn.label.setVisible(false);
            });
            this.ResearchActionButton.setVisible(true);
        }

        if (layer === this.campaignLayer) {
            this.contentCamera.setZoom(1);
            this.contentCamera.pan(this.buttons[0].x, this.buttons[0].y, 500, 'Power2');
            this.buttons.forEach(btn => {
                btn.outline.setVisible(true);
                btn.label.setVisible(true);
            });
            this.DifficultyButtons.forEach(btn => btn.setVisible(true));
            this.startButton.setVisible(true);
        } else {
            this.contentCamera.setZoom(1).setScroll(0, 0);
            this.buttons.forEach(btn => {
                btn.outline.setVisible(false);
                btn.label.setVisible(false);
            });
        }
    }

}