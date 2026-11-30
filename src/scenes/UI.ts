import { Squad } from "../objects/Squad";
import { GameScene } from "./Game";
import Building from '../objects/Building';
import { ResourceSpriteMap, DefaultUIStyle, VeterancySpriteMap } from "../utils";
import { Unit } from "../objects/Unit";
import SquadListBanner from "../objects/SquadListBanner";

export class UIScene extends Phaser.Scene {
    private gameScene!: GameScene;
    private objectiveTexts: Phaser.GameObjects.Text[] = [];
    private resourceLayer!: Phaser.GameObjects.Layer;
    public SquadListLayer!: Phaser.GameObjects.Layer;
    private squadListCamera!: Phaser.Cameras.Scene2D.Camera;
    private minimapUnitsGraphics!: Phaser.GameObjects.Graphics;
    tooltipBackground!: Phaser.GameObjects.Rectangle;
    tooltip!: Phaser.GameObjects.Text;
    sidebarSquadListBG!: Phaser.GameObjects.Rectangle;

    constructor() {
        super({ key: 'UI' });
    }

    create(): void {
        this.gameScene = this.scene.get('Game') as GameScene;

        // Minimap
        let minimapLayer = this.add.layer();
        let minimapBG = this.add.rectangle(1, 1, 200, 200, 0x000000, 0.75).setOrigin(0, 0).setStrokeStyle(1, 0xffffff, 1);
        let minimap = this.add.image(2, 2, 'Map1Color').setOrigin(0, 0).setAbove(minimapBG).setDisplaySize(196, 196)
        .setInteractive({ useHandCursor: true }).on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (pointer.leftButtonDown()) {
                const worldX = (pointer.x / minimap.displayWidth) * this.gameScene.map.widthInPixels;
                const worldY = (pointer.y / minimap.displayHeight) * this.gameScene.map.heightInPixels;
                this.gameScene.cameras.main.centerOn(worldX, worldY);
            }
        });

        this.minimapUnitsGraphics = this.add.graphics();
        this.minimapUnitsGraphics.setDepth(10);
        
        minimapLayer.add([minimapBG, minimap]);

        // Resource display
        let X = minimapBG.getBottomLeft().x;
        let Y2 = minimapBG.getBottomLeft().y + 1;
        
        this.resourceLayer = this.add.layer([
            this.add.rectangle(X, Y2, 200, 60, 0x000000, 0.75).setOrigin(0, 0).setStrokeStyle(1, 0xffffff, 1),
            this.add.text(X, Y2, 'Day:', { ...DefaultUIStyle }).setName('DayTimeText'),
            this.add.sprite(X, Y2 + 20, 'TheRoguelikeAlpha', ResourceSpriteMap["Manpower"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 20, Y2 + 18, '0', DefaultUIStyle).setOrigin(0, 0).setName('ManpowerText'),
            this.add.sprite(X + 70, Y2 + 20, 'TheRoguelikeAlpha', ResourceSpriteMap["Materials"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 90, Y2 + 18, '0', DefaultUIStyle).setOrigin(0, 0).setName('MaterialsText'),
            this.add.sprite(X + 140, Y2 + 20, 'TheRoguelikeAlpha', ResourceSpriteMap["Fuel"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 160, Y2 + 18, '0', DefaultUIStyle).setOrigin(0, 0).setName('FuelText'),
            this.add.sprite(X, Y2 + 40, 'TheRoguelikeAlpha', ResourceSpriteMap["Food"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 20, Y2 + 38, '0', DefaultUIStyle).setOrigin(0, 0).setName('FoodText'),
            this.add.sprite(X + 70, Y2 + 40, 'TheRoguelikeAlpha', ResourceSpriteMap["Medicine"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 90, Y2 + 38, '0', DefaultUIStyle).setOrigin(0, 0).setName('MedicineText'),
            this.add.sprite(X + 140, Y2 + 40, 'TheRoguelikeAlpha', ResourceSpriteMap["Research"]).setOrigin(0).setDisplaySize(16, 16),
            this.add.text(X + 160, Y2 + 38, '0', DefaultUIStyle).setOrigin(0, 0).setName('ResearchPointsText')
        ]);

        // Sidebar squad list
        this.sidebarSquadListBG = this.add.rectangle(X, Y2 + 61, minimapBG.width, 400, 0x000000, 0.75).setOrigin(0, 0).setInteractive().setStrokeStyle(1, 0xffffff, 1);

        this.squadListCamera = this.cameras.add(X + 1, Y2 + 62, this.sidebarSquadListBG.width - 2, this.sidebarSquadListBG.height - 2).setZoom(1).setName('SquadListCamera').setBackgroundColor(0x000000);
        this.squadListCamera.setBounds(X + 1, Y2 + 62, this.squadListCamera.width, this.squadListCamera.height);

        this.SquadListLayer = this.add.layer();
        this.cameras.main.ignore(this.SquadListLayer);

        this.input.on('wheel', (pointer: Phaser.Input.Pointer, _objects: Phaser.GameObjects.GameObject[], _deltaX: number, deltaY: number) => {
            const camera = this.squadListCamera;
            if (!camera.visible || pointer.x < camera.x || pointer.x >= camera.x + camera.width ||
                pointer.y < camera.y || pointer.y >= camera.y + camera.height) return;
            camera.scrollY = camera.clampY(camera.scrollY + deltaY);
        });

        let supportAbilityBackground = this.add.rectangle(X, this.sidebarSquadListBG.getBottomLeft().y + 1, 200, 100, 0x000000, 1).setOrigin(0, 0).setVisible(true).setStrokeStyle(1, 0xffffff, 1);

        // Create Objectives UI
        let objBg = this.add.rectangle(this.scale.width, this.scale.height - 150, 250, 150, 0x000000, 1).setOrigin(1, 0).setStrokeStyle(1, 0xffffff, 1);
        let Y = this.scale.height - 152;
        Object.keys(this.gameScene.Objectives).forEach((key, index) => {
            const objective = this.gameScene.Objectives[key];
            const objectiveText = this.add.text(objBg.getTopLeft().x + 2, Y, `${objective.Description} - 0%`, { ...DefaultUIStyle, wordWrap: { width: 245 } }).setOrigin(0, 0).setName(`ObjectiveText_${objective.ID}`);
            Y += objectiveText.height + 5;
            this.objectiveTexts.push(objectiveText);
        });

        this.updateTime();
        this.updateResources();

        // create build menu

        // create support ability menu

        // create tooltip
        this.tooltipBackground = this.add.rectangle(0, 0, 200, 50, 0x000000, 0.75).setOrigin(0, 0).setVisible(false);
        this.tooltip = this.add.text(this.tooltipBackground.getTopLeft().x, this.tooltipBackground.getTopLeft().y, '', { ...DefaultUIStyle, wordWrap: { width: 200 } })
        .setOrigin(0, 0)
        .setVisible(false);

        this.squadListCamera.ignore(this.children.getAll().filter(child => child !== this.SquadListLayer));
    }

    addSquadBanner(squad: Squad): void {
        squad.banner = new SquadListBanner(this, 0, 0, squad);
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
    }

    update(time: number, delta: number): void {

        Object.keys(this.gameScene.Objectives).forEach((key, index) => {
            let objective = this.gameScene.Objectives[key];
            const objectiveText = this.objectiveTexts[index];
            let percent = objective.Target ? Math.min((objective.Progress / objective.Target) * 100, 100) : 0;
            objectiveText.setText(`${objective.Description} - ${percent.toFixed(2)}%`);
        });

        this.gameScene.Squads.forEach((squad, index) => {
            /*if ( squad.Hostile ) return;
            const squadIdentifier = this.SquadListLayer.getChildren()[index] as SquadListIdentifier;
            const totalhealth = squad.members.reduce((sum, member) => sum + member.maxHealth, 0);
            const currenthealth = squad.members.reduce((sum, member) => sum + member.health, 0);
            (squadIdentifier as any).squad_health_text.setText(`${currenthealth} / ${totalhealth}`);*/
        });

        this.minimapUnitsGraphics.clear();

        // draw a dot on the minimap for each unit with graphics
        (this.gameScene.Units.getChildren() as Unit[]).filter(unit => unit.Hostile).forEach(unit => {
            let minimapX = (unit.x / this.gameScene.map.widthInPixels) * 196 + 2;
            let minimapY = (unit.y / this.gameScene.map.heightInPixels) * 196 + 2;
            this.minimapUnitsGraphics.fillStyle(0xff0000, 1);
            this.minimapUnitsGraphics.fillCircle(minimapX, minimapY, 2);
        });

        (this.gameScene.Units.getChildren() as Unit[]).filter(unit => !unit.Hostile).forEach(unit => {
            let minimapX = (unit.x / this.gameScene.map.widthInPixels) * 196 + 2;
            let minimapY = (unit.y / this.gameScene.map.heightInPixels) * 196 + 2;
            this.minimapUnitsGraphics.fillStyle(0x00ff00, 1);
            this.minimapUnitsGraphics.fillCircle(minimapX, minimapY, 2);
        });

    }

    ShowGameOverScreen(victory: boolean) {

        this.gameScene.scene.pause('Game');
        this.squadListCamera.setVisible(false);
        const message = victory ? "Victory!" : "Defeat!";
        const color = victory ? "#00ff00" : "#ff0000";
        const background = this.add.rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width, this.scale.height, 0x000000, 0.75).setOrigin(0.5);
        const gameOverText = this.add.text(this.scale.width / 2, this.scale.height / 2, message, { fontSize: '48px', color: color, fontFamily: 'Silkscreen' }).setOrigin(0.5);
        const researchEarnedText = this.add.text(this.scale.width / 2, this.scale.height / 2 + 80, 'Research Points Gained: 0', { fontSize: '36px', color: '#ffffff', fontFamily: 'Silkscreen' }).setOrigin(0.5);

        this.tweens.addCounter({
            from: 0,
            to: this.gameScene.ResearchPoints,
            duration: 1000,
            onUpdate: (tween) => {
                const value = tween.getValue() ?? 0;
                researchEarnedText.setText(`Research Points Gained: ${Math.floor(value)}`);
            },
            onComplete: () => {
                researchEarnedText.setText(`Research Points Gained: ${this.gameScene.ResearchPoints}`);
            }
        });

        if (victory) {
            // Implement any additional logic for victory, e.g., rewards
        }

        const menuButton = this.add.text(this.scale.width / 2, this.scale.height / 2 + 120, "Back To Menu", { fontSize: '24px', color: '#ffffff', fontFamily: 'Silkscreen' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
            this.scene.stop('Game');
            this.scene.start("Menu", { showSplash: false, postGameData: {
                victory: victory,
                earnedRP: this.gameScene.ResearchPoints,
                mapKey: this.gameScene.mapKey
            }});
        });
    }

    selectBuildingUI (building: Building) {

        if ( building.Squads && building.Squads.length > 0) {
            // Show each squad associated with the building
            console.log(building.Squads);
            building.Squads.forEach(squad => {

            });
        }

        if ( building.BuildMenu ) {
            console.log(building.BuildMenu);
        }

    }

    EnableSupportAbilitiesUI(): void {
        if (this.gameScene.SupportAbilitiesEnabled) {
            // Show support abilities UI
        } else {
            // Hide support abilities UI
        }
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
