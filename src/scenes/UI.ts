import { Squad } from "../objects/Squad";
import { GameScene } from "./Game";
import Building from '../objects/Building';
import { ResourceSpriteMap, DefaultUIStyle, VeterancySpriteMap, SquadIconMap } from "../utils";
import { Unit } from "../objects/Unit";
import SquadListBanner from "../objects/SquadListBanner";
import { MenuButton } from '../objects/MenuButton';

export class UIScene extends Phaser.Scene {

    private gameScene!: GameScene;
    private objectiveTexts: Phaser.GameObjects.Text[] = [];
    private resourceLayer!: Phaser.GameObjects.Layer;
    public SquadListLayer!: Phaser.GameObjects.Layer;
    public squadListCamera!: Phaser.Cameras.Scene2D.Camera;
    public squadListScrollbarTrack!: Phaser.GameObjects.Rectangle;
    public squadListScrollbarThumb!: Phaser.GameObjects.Rectangle;
    private minimapUnitsGraphics!: Phaser.GameObjects.Graphics;
    public tooltipBackground!: Phaser.GameObjects.Rectangle;
    public tooltip!: Phaser.GameObjects.Text;
    public sidebarSquadListBG!: Phaser.GameObjects.Rectangle;

    public selectedSquadIcons: Phaser.GameObjects.Sprite[] = [];

    public DeselectButton!: Phaser.GameObjects.Text;
    public supportAbilityLabel!: Phaser.GameObjects.Text;
    private supportAbilityBackground!: Phaser.GameObjects.Rectangle;

    // Selected Squad Placeholders
    public selectedUnitBG: Phaser.GameObjects.Rectangle = null!;
    public squadNamePlaceholder!: Phaser.GameObjects.Text;
    public squadVeterancyPlaceholder!: Phaser.GameObjects.Sprite;
    // if 1 squad is selected, display individual units in squad
    // if multiple squads are selected, display each squad sprite
    public UnitPlaceholders!: Phaser.GameObjects.Sprite[];
    public unitNameHealthPlaceholders!: Phaser.GameObjects.Text[];
    public squadExperiencePlaceholder!: Phaser.GameObjects.Text;
    public minimap!: Phaser.GameObjects.Image;

    // selected building placeholders
    selectedBuildingBackground!: Phaser.GameObjects.Rectangle;
    public selectedBuildingSquads: { icon: Phaser.GameObjects.Sprite, label: Phaser.GameObjects.Text }[] = [];
    public selectedBuildingProducts: { icon: Phaser.GameObjects.Sprite, label: Phaser.GameObjects.Text }[] = [];

    selectedBuildingManpowerSprite!: Phaser.GameObjects.Sprite;
    selectedBuildingManpowerAmount!: Phaser.GameObjects.Text;
    selectedBuildingMaterialsSprite!: Phaser.GameObjects.Sprite;
    selectedBuildingMaterialsAmount!: Phaser.GameObjects.Text;
    selectedBuildingFuelSprite!: Phaser.GameObjects.Sprite;
    selectedBuildingFuelAmount!: Phaser.GameObjects.Text;
    selectedBuildingFoodSprite!: Phaser.GameObjects.Sprite;
    selectedBuildingFoodAmount!: Phaser.GameObjects.Text;
    selectedBuildingMedicineSprite!: Phaser.GameObjects.Sprite;
    selectedBuildingMedicineAmount!: Phaser.GameObjects.Text;
    
    public BuildingProgressText!: Phaser.GameObjects.Text;

    constructor() {
        super({ key: 'UI' });
    }

    create(): void {
        this.objectiveTexts = [];
        this.selectedSquadIcons = [];
        this.selectedBuildingSquads = [];
        this.selectedBuildingProducts = [];

        this.gameScene = this.scene.get('Game') as GameScene;

        let Sidebar = this.add.rectangle(0, 0, 200, this.scale.height, 0x00331a, 1).setOrigin(0, 0);

        // Minimap
        this.minimap = this.add.image(1, 1, 'Map1Image').setOrigin(0, 0).setDisplaySize(198, 160)
        .setInteractive({ useHandCursor: true }).on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (pointer.leftButtonDown()) {
                const worldX = (pointer.x / this.minimap.displayWidth) * this.gameScene.map.widthInPixels;
                const worldY = (pointer.y / this.minimap.displayHeight) * this.gameScene.map.heightInPixels;
                this.gameScene.cameras.main.centerOn(worldX, worldY);
            }
        });

        this.minimapUnitsGraphics = this.add.graphics();
        this.minimapUnitsGraphics.setDepth(10);

        // Resource display
        let X = this.minimap.getBottomLeft().x;
        let Y = this.minimap.getBottomLeft().y + 1;

        let rbg = this.add.rectangle(X, Y, 199, 60, 0x000000, 0).setOrigin(0, 0).setName('ResourceBackground')
        
        this.resourceLayer = this.add.layer([
            rbg,
            this.add.text(X + 4, Y, 'Day:', { ...DefaultUIStyle }).setName('DayTimeText'),
            this.add.sprite(X, Y + 20, 'TheRoguelikeAlpha', ResourceSpriteMap["Manpower"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 20, Y + 18, '0', DefaultUIStyle).setOrigin(0, 0).setName('ManpowerText'),
            this.add.sprite(X + 70, Y + 20, 'TheRoguelikeAlpha', ResourceSpriteMap["Materials"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 90, Y + 18, '0', DefaultUIStyle).setOrigin(0, 0).setName('MaterialsText'),
            this.add.sprite(X + 140, Y + 20, 'TheRoguelikeAlpha', ResourceSpriteMap["Fuel"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 160, Y + 18, '0', DefaultUIStyle).setOrigin(0, 0).setName('FuelText'),
            this.add.sprite(X, Y + 40, 'TheRoguelikeAlpha', ResourceSpriteMap["Food"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 20, Y + 38, '0', DefaultUIStyle).setOrigin(0, 0).setName('FoodText'),
            this.add.sprite(X + 70, Y + 40, 'TheRoguelikeAlpha', ResourceSpriteMap["Medicine"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 90, Y + 38, '0', DefaultUIStyle).setOrigin(0, 0).setName('MedicineText'),
            this.add.sprite(X + 140, Y + 40, 'TheRoguelikeAlpha', ResourceSpriteMap["Research"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 160, Y + 38, '0', DefaultUIStyle).setOrigin(0, 0).setName('ResearchPointsText')
        ]);

        this.updateResources();

        let rbgBL = rbg.getBottomLeft();

        let objectivesButton = new MenuButton(this, rbgBL.x, rbgBL.y + 1, 'Objectives', () => {
            this.showObjectivesSidebar();
        }).setOrigin(0).setFontSize(12);

        let squadListButton = new MenuButton(this, objectivesButton.getTopRight().x + 1, objectivesButton.getTopRight().y, 'Squads', () => {
            this.showSquadListSidebar();
        }).setOrigin(0).setFontSize(12);

        let supportButton = new MenuButton(this, objectivesButton.getBottomLeft().x, objectivesButton.getBottomLeft().y + 1, 'Support', () => {
            this.showSupportAbilitiesSidebar();
        }).setOrigin(0).setFontSize(12);

        let menuButton = new MenuButton(this, supportButton.getTopRight().x + 1, supportButton.getTopRight().y, 'Menu', () => {
            console.log('Menu button clicked');
        }).setOrigin(0).setFontSize(12);

        X = supportButton.getBottomLeft().x;
        Y = supportButton.getBottomLeft().y;

        // Squad List
        this.sidebarSquadListBG = this.add.rectangle(X, Y + 1, Sidebar.width, 400, 0x000000, 0).setOrigin(0, 0).setInteractive().setVisible(false);

        this.squadListCamera = this.cameras.add(this.sidebarSquadListBG.x + 1, this.sidebarSquadListBG.y + 1, this.sidebarSquadListBG.width - 23, this.sidebarSquadListBG.height - 2)
        .setZoom(1)
        .setName('SquadListCamera')
        .setBackgroundColor(0x000000)
        .setVisible(false);
        this.squadListCamera.setBounds(this.sidebarSquadListBG.x + 1, this.sidebarSquadListBG.y + 1, this.squadListCamera.width, this.squadListCamera.height );
        this.squadListCamera.setScroll(this.sidebarSquadListBG.x + 1, this.sidebarSquadListBG.y + 1);

        this.squadListScrollbarTrack = this.add.rectangle(
            this.squadListCamera.x + this.squadListCamera.width + 1,
            this.squadListCamera.y,
            20,
            this.squadListCamera.height,
            0x000000
        ).setOrigin(0, 0).setVisible(false);

        this.squadListScrollbarThumb = this.add.rectangle(
            this.squadListScrollbarTrack.x + 1,
            this.squadListScrollbarTrack.y + 1,
            18,
            20,
            0xffffff
        ).setOrigin(0, 0).setVisible(false);

        this.SquadListLayer = this.add.layer().setVisible(false);
        this.cameras.main.ignore(this.SquadListLayer);

        this.input.on('wheel', (pointer: Phaser.Input.Pointer, _objects: Phaser.GameObjects.GameObject[], _deltaX: number, deltaY: number) => {
            const camera = this.squadListCamera;
            if (!camera.visible || pointer.x < camera.x || pointer.x >= camera.x + camera.width ||
                pointer.y < camera.y || pointer.y >= camera.y + camera.height) return;
            camera.scrollY = camera.clampY(camera.scrollY + deltaY);
            this.updateSquadListScrollbar();
        });

        this.createSupportAbilitiesSidebar(X, Y + 1);

        // Objectives UI
        X = supportButton.getBottomLeft().x;
        Y = supportButton.getBottomLeft().y + 1;
        Object.keys(this.gameScene.Objectives).forEach((key, index) => {
            const objective = this.gameScene.Objectives[key];
            const objectiveText = this.add.text(X, Y, `${objective.Description} - 0%`, { ...DefaultUIStyle, wordWrap: { width: 199 } }).setOrigin(0, 0).setName(`ObjectiveText_${objective.ID}`);
            Y += objectiveText.height + 5;
            this.objectiveTexts.push(objectiveText);
        });

        /* Selected Squad(s) Setup */
        this.selectedUnitBG = this.add.rectangle(100, this.scale.height - 100, 200, 100, 0x000000, 1).setOrigin(0, 0).setStrokeStyle(1, 0xffffff, 1).setVisible(true);
        this.squadNamePlaceholder = this.add.text(100, this.scale.height - 120, 'Squad Name', { ...DefaultUIStyle }).setOrigin(0, 0).setVisible(true);
        this.squadVeterancyPlaceholder = this.add.sprite(100, this.scale.height - 100, 'veterancyPlaceholder').setOrigin(0, 0).setVisible(true);
        this.squadExperiencePlaceholder = this.add.text(100, this.scale.height - 80, 'XP: 0/100', { ...DefaultUIStyle }).setOrigin(0, 0).setVisible(true);

        this.UnitPlaceholders = [];

        for (let i = 0; i < 9; i++) {
            this.UnitPlaceholders.push(
                this.add.sprite(210 + i * 50, this.scale.height - 100, 'unitPlaceholder').setOrigin(0.5, 0.5).setVisible(false)
            );
        }

        this.unitNameHealthPlaceholders = [];
        for (let i = 0; i < 9; i++) {
            this.unitNameHealthPlaceholders.push(
                this.add.text(210 + i * 50, this.scale.height - 75, 'Rifleman - 10/10', { ...DefaultUIStyle }).setOrigin(0.5, 0.5).setVisible(false)
            );
        }

        // create selected building UI
        this.selectedBuildingBackground = this.add.rectangle(210, this.scale.height - 101, 100, 350, 0x000000, 1).setOrigin(0, 0).setStrokeStyle(1, 0xffffff, 1).setVisible(true);

        let dimensions = this.selectedBuildingBackground.getTopLeft();

        for (let i = 0; i < 3; i++) {
            this.selectedBuildingSquads[i] = {
                icon: this.add.sprite(dimensions.x + i * 100, this.scale.height - 100, 'Icons', 0).setOrigin(0, 0).setVisible(false).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
                    this.selectSquadInBuilding(i);
                }),
                label: this.add.text(dimensions.x + i * 50, this.scale.height - 75, 'Command Squad', { ...DefaultUIStyle }).setOrigin(0.5, 0.5).setVisible(false)
            };
        }

        let x = this.selectedBuildingSquads[2].icon.x + 50;

        for (let i = 0; i < 5; i++) {
            this.selectedBuildingProducts[i] = {
                icon: this.add.sprite(x + i * 50, this.scale.height - 160, 'Icons', 0).setOrigin(0.5, 0.5).setVisible(false).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
                    this.startProductionInBuilding(i);
                }),
                label: this.add.text(x + i * 50, this.scale.height - 135, 'Product', { ...DefaultUIStyle }).setOrigin(0.5, 0.5).setVisible(false)
            };
        }




        this.BuildingProgressText = this.add.text(210, this.scale.height - 120, '0/0', { ...DefaultUIStyle }).setOrigin(0, 0).setVisible(true);

        

        this.selectedBuildingManpowerSprite = this.add.sprite(410, this.scale.height - 100, 'TheRoguelikeAlpha', ResourceSpriteMap['Manpower']).setOrigin(0, 0).setVisible(true);
        this.selectedBuildingManpowerAmount = this.add.text(450, this.scale.height - 100, '0', { ...DefaultUIStyle }).setOrigin(0, 0).setVisible(true);

        this.selectedBuildingMaterialsSprite = this.add.sprite(410, this.scale.height - 70, 'TheRoguelikeAlpha', ResourceSpriteMap['Materials']).setOrigin(0, 0).setVisible(true);
        this.selectedBuildingMaterialsAmount = this.add.text(450, this.scale.height - 70, '0', { ...DefaultUIStyle }).setOrigin(0, 0).setVisible(true);

        // Fuel
        this.selectedBuildingFuelSprite = this.add.sprite(410, this.scale.height - 100, 'TheRoguelikeAlpha', ResourceSpriteMap['Fuel']).setOrigin(0, 0).setVisible(true);
        this.selectedBuildingFuelAmount = this.add.text(450, this.scale.height - 100, '0', { ...DefaultUIStyle }).setOrigin(0, 0).setVisible(true);

        // Food
        this.selectedBuildingFoodSprite = this.add.sprite(410, this.scale.height - 70, 'TheRoguelikeAlpha', ResourceSpriteMap['Food']).setOrigin(0, 0).setVisible(true);
        this.selectedBuildingFoodAmount = this.add.text(450, this.scale.height - 70, '0', { ...DefaultUIStyle }).setOrigin(0, 0).setVisible(true);
        
        // Medicine
        this.selectedBuildingMedicineSprite = this.add.sprite(410, this.scale.height - 40, 'TheRoguelikeAlpha', ResourceSpriteMap['Medicine']).setOrigin(0, 0).setVisible(true);
        this.selectedBuildingMedicineAmount = this.add.text(450, this.scale.height - 40, '0', { ...DefaultUIStyle }).setOrigin(0, 0).setVisible(true);
        
        
        this.DeselectButton = this.add.text(310, this.scale.height - 120, 'X', { ...DefaultUIStyle }).setOrigin(0, 0).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
            this.hideCurrentlySelected();
            this.DeselectButton.setVisible(false);
            this.gameScene.selectedSquad?.forEach(squad => squad.deselect());
        });

        // create tooltip
        this.tooltipBackground = this.add.rectangle(0, 0, 200, 50, 0x000000, 0.75).setOrigin(0, 0).setVisible(false);
        this.tooltip = this.add.text(this.tooltipBackground.getTopLeft().x, this.tooltipBackground.getTopLeft().y, '', { ...DefaultUIStyle, wordWrap: { width: 200 } })
        .setOrigin(0, 0)
        .setVisible(false);

        this.updateTime();

        this.squadListCamera.ignore(this.children.getAll().filter(child => child !== this.SquadListLayer));
    }

    private createSupportAbilitiesSidebar(x: number, y: number): void {
        const abilities = Object.entries(this.gameScene.SupportAbilities);
        this.supportAbilityBackground = this.add.rectangle(x, y, 200, 24 + abilities.length * 20, 0x000000, 1).setOrigin(0, 0).setVisible(false);
        this.supportAbilityLabel = this.add.text(x + 100, y + 4, 'Support Status: Offline', DefaultUIStyle).setOrigin(0.5, 0).setColor('#9c1b1b').setVisible(false);
        abilities.forEach(([key, ability], index) => {
            ability.Label = this.add.text(x + 4, y + 24 + index * 20, `${ability.Name}: ${ability.Ready ? 'Ready' : 'Cooldown'}`, {...DefaultUIStyle, fontSize: 12})
            .setOrigin(0, 0)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.gameScene.ActivateAbilityTargeting(key))
            .setVisible(false);
        });
    }

    private selectSquadInBuilding(index: number): void {
        const building = this.gameScene.selectedBuilding;
        if (!building) return;
        const squad = building.Squads[index];
        if (squad)
            squad.select();
    }

    private startProductionInBuilding(index: number): void {
        const building = this.gameScene.selectedBuilding;
        if (!building) return;
        const product = building.CanProduce[index];
        if (product)
            building.StartBuilding(product);
    }

    hideSidebarMenus(): void {
        this.sidebarSquadListBG.setVisible(false);
        this.squadListCamera.setVisible(false);
        this.squadListScrollbarThumb.setVisible(false);
        this.squadListScrollbarTrack.setVisible(false);
        this.objectiveTexts.forEach(text => text.setVisible(false));
        this.supportAbilityBackground.setVisible(false);
        this.supportAbilityLabel.setVisible(false);
        Object.values(this.gameScene.SupportAbilities).forEach(ability => ability.Label?.setVisible(false));
        this.SquadListLayer.setVisible(false);
    }

    showObjectivesSidebar(): void {
        this.hideSidebarMenus();
        this.objectiveTexts.forEach(text => text.setVisible(true));
    }

    showSupportAbilitiesSidebar(): void {
        this.hideSidebarMenus();
        this.supportAbilityBackground.setVisible(true);
        this.supportAbilityLabel.setVisible(true);
        Object.values(this.gameScene.SupportAbilities).forEach(ability => ability.Label?.setVisible(true));
    }

    showSquadListSidebar(): void {
        this.hideSidebarMenus();
        this.sidebarSquadListBG.setVisible(true);
        this.squadListCamera.setVisible(true);
        this.SquadListLayer.setVisible(true);
        this.updateSquadList();
    }

    addSquadBanner(squad: Squad): void {
        squad.banner = new SquadListBanner(this, 0, 0, squad, this.squadListCamera.width - 2);
        this.SquadListLayer.add(squad.banner);
        this.updateSquadList();
    }

    removeSquadBanner(squad: Squad): void {
        squad.banner?.destroy();
        squad.banner = undefined;
        this.updateSquadList();
    }

    private updateSquadList(): void {
        const squads = this.gameScene.Squads.filter(squad => !squad.Hostile && squad.banner);
        const x = this.sidebarSquadListBG.x;
        const y = this.sidebarSquadListBG.y;
        squads.forEach((squad, index) => {
            squad.banner!.setPosition(x + 2, y + 2 + index * 32);
        });
        const contentHeight = squads.length ? 4 + squads.length * 32 : 0;
        this.squadListCamera.setBounds(x + 1, y + 1, this.squadListCamera.width, Math.max(this.squadListCamera.height, contentHeight));
        this.squadListCamera.scrollY = this.squadListCamera.clampY(this.squadListCamera.scrollY);
        this.updateSquadListScrollbar(contentHeight);
    }

    private updateSquadListScrollbar(contentHeight = this.squadListCamera.getBounds().height): void {

        if (!this.squadListCamera.visible || contentHeight <= this.squadListCamera.height) {
            this.squadListScrollbarThumb.setVisible(false);
            this.squadListScrollbarTrack.setVisible(false);
            return;
        }

        this.squadListScrollbarThumb.setVisible(true);
        this.squadListScrollbarTrack.setVisible(true);
        const visibleRatio = this.squadListCamera.height / contentHeight;
        this.squadListScrollbarThumb.setDisplaySize(this.squadListScrollbarThumb.width, this.squadListScrollbarTrack.height * visibleRatio);
        const minScrollY = this.sidebarSquadListBG.y + 1;
        const maxScrollY = minScrollY + contentHeight - this.squadListCamera.height;
        const scrollPercent = Phaser.Math.Clamp((this.squadListCamera.scrollY - minScrollY) / (maxScrollY - minScrollY), 0, 1 );
        this.squadListScrollbarThumb.setY( this.squadListScrollbarTrack.y + scrollPercent * (this.squadListScrollbarTrack.height - this.squadListScrollbarThumb.displayHeight));
    }

    update(time: number, delta: number): void {

        Object.keys(this.gameScene.Objectives).forEach((key, index) => {
            let objective = this.gameScene.Objectives[key];
            const objectiveText = this.objectiveTexts[index];
            let percent = objective.Target ? Math.min((objective.Progress / objective.Target) * 100, 100) : 0;
            objectiveText.setText(`${objective.Description} - ${percent.toFixed(2)}%`);
        });

        this.minimapUnitsGraphics.clear();

        (this.gameScene.Units.getChildren() as Unit[]).forEach(unit => {
            let color = unit.Hostile ? 0xff0000 : 0x00ff00;
            const padding = 1;
            const minimapX = this.minimap.x + padding + (unit.x / this.gameScene.map.widthInPixels) * (this.minimap.displayWidth - padding * 2);
            const minimapY = this.minimap.y + padding + (unit.y / this.gameScene.map.heightInPixels) * (this.minimap.displayHeight - padding * 2);
            this.minimapUnitsGraphics.fillStyle(color, 1);
            this.minimapUnitsGraphics.fillCircle(minimapX, minimapY, 2);
        });

    }

    ShowGameOverScreen(victory: boolean) {

        this.gameScene.scene.pause('Game');
        this.squadListCamera.setVisible(false);
        this.squadListScrollbarTrack.setVisible(false);
        this.squadListScrollbarThumb.setVisible(false);
        const color = victory ? "#00ff00" : "#ff0000";
        this.add.rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width, this.scale.height, 0x000000, 0.75).setOrigin(0.5);
        this.add.text(this.scale.width / 2, this.scale.height / 2, victory ? "Victory!" : "Defeat!", { fontSize: '48px', color: color, fontFamily: 'Silkscreen' }).setOrigin(0.5);
        const researchEarnedText = this.add.text(this.scale.width / 2, this.scale.height / 2 + 80, 'Research Points Gained: 0', { fontSize: '36px', color: '#ffffff', fontFamily: 'Silkscreen' }).setOrigin(0.5);

        this.tweens.addCounter({
            from: 0,
            to: this.gameScene.ResearchPoints,
            duration: 2000,
            onUpdate: (tween) => {
                const value = tween.getValue() ?? 0;
                researchEarnedText.setText(`Research Points Gained: ${Math.floor(value)}`);
            },
            onComplete: () => {
                researchEarnedText.setText(`Research Points Gained: ${this.gameScene.ResearchPoints}`);
                this.add.text(this.scale.width / 2, this.scale.height / 2 + 120, "Back To Menu", { fontSize: '24px', color: '#ffffff', fontFamily: 'Silkscreen' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
                    this.scene.stop('Game');
                    this.scene.start("Menu", { showSplash: false, postGameData: {
                        difficulty: this.gameScene.Difficulty,
                        victory: victory,
                        earnedRP: this.gameScene.ResearchPoints,
                        mapKey: this.gameScene.mapKey
                    }});
                });
            }
        });

    }

    hideCurrentlySelected() {
        this.selectedBuildingSquads.forEach(icon => {
            icon.icon.setVisible(false);
            icon.label.setVisible(false);
        });
        this.selectedBuildingBackground.setVisible(false);
        this.selectedUnitBG.setVisible(false);
        this.selectedBuildingProducts.forEach(icon => {
            icon.icon.destroy();
            icon.label.destroy();
        });
        this.selectedSquadIcons.forEach(icon => icon.destroy());
        this.selectedSquadIcons = [];
        this.DeselectButton.setVisible(false);
    }

    selectUnitUI () {
        this.hideCurrentlySelected();
        this.selectedUnitBG.setVisible(true);
        this.DeselectButton.setVisible(true);
        if ( !this.gameScene.selectedSquad || this.gameScene.selectedSquad.length === 0 ) return;
        if ( this.gameScene.selectedSquad.length === 1 )  {
            let squad = this.gameScene.selectedSquad[0];
            squad.members.forEach((member, index) => {
                const squadIcon = this.add.sprite(50 + index * 50, this.scale.height - 100, 'squadIconTexture').setOrigin(0.5);
                this.selectedSquadIcons.push(squadIcon);
            });
        } else if ( this.gameScene.selectedSquad.length > 1 ) {
            this.gameScene.selectedSquad?.forEach((squad, squadIndex) => {
                const squadIcon = this.add.sprite(50 + squadIndex * 50, this.scale.height - 100, 'squadIconTexture').setOrigin(0.5);
                this.selectedSquadIcons.push(squadIcon);
            });
        }
    }

    selectBuildingUI (building: Building) {

        this.hideCurrentlySelected();

        this.selectedBuildingBackground.setVisible(true);
        this.DeselectButton.setVisible(true);

        if ( building.Squads && building.Squads.length > 0) {
            console.log(building.Squads);
            this.selectedBuildingSquads.forEach(icon => {
                icon.icon.setVisible(true);
                icon.label.setVisible(true);
            });
        }

        if ( building.CanProduce && building.CanProduce.length > 0 ) {
            console.log(building.CanProduce);
            this.selectedBuildingProducts.forEach(icon => {
                icon.icon.setVisible(true);
                icon.label.setVisible(true);
            });
        }

        this.BuildingProgressText.setVisible(true);

    }

    updateResources(): void {
        const manpowerText = this.resourceLayer.getChildren().find(child => child.name === 'ManpowerText') as Phaser.GameObjects.Text;
        const materialsText = this.resourceLayer.getChildren().find(child => child.name === 'MaterialsText') as Phaser.GameObjects.Text;
        const fuelText = this.resourceLayer.getChildren().find(child => child.name === 'FuelText') as Phaser.GameObjects.Text;
        const foodText = this.resourceLayer.getChildren().find(child => child.name === 'FoodText') as Phaser.GameObjects.Text;
        const medicineText = this.resourceLayer.getChildren().find(child => child.name === 'MedicineText') as Phaser.GameObjects.Text;
        const researchPointsText = this.resourceLayer.getChildren().find(child => child.name === 'ResearchPointsText') as Phaser.GameObjects.Text;
        manpowerText.setText(`${this.gameScene.Manpower}`);
        materialsText.setText(`${this.gameScene.Materials}`);
        fuelText.setText(`${this.gameScene.Fuel}`);
        foodText.setText(`${this.gameScene.Food}`);
        medicineText.setText(`${this.gameScene.Medicine}`);
        researchPointsText.setText(`${this.gameScene.ResearchPoints}`);
    }

    FormatTime () {
        return `${this.gameScene.DaytimeHour.toString().padStart(2, '0')}:${this.gameScene.DaytimeMinute.toString().padStart(2, '0')}`;
    }

    updateTime () {
        const dayTimeText = this.resourceLayer.getChildren().find(child => child.name === 'DayTimeText') as Phaser.GameObjects.Text;
        dayTimeText.setText(`Day ${this.gameScene.Day} - ${this.FormatTime()}`);
    }

}
