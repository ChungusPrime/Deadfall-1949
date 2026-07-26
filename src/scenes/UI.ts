import { GameScene } from "./Game";

export class UIScene extends Phaser.Scene {
    private gameScene: GameScene;

    constructor() {
        super({ key: 'UI' });
    }

    create(): void {
        this.gameScene = this.scene.get('Game') as GameScene;
        this.add.rectangle(0, 0, 200, 130, 0x000000, 0.5).setOrigin(0);
        this.add.text(10, 3, 'Day:', { fontSize: '20px', color: '#ffffff' }).setName('DayTimeText');
        this.add.sprite(10, 30, 'TheRoguelikeAlpha', 3760).setOrigin(0).setDisplaySize(16, 16);
        this.add.text(30, 30, 'Manpower: 0', { fontSize: '16px', color: '#ffffff' }).setOrigin(0, 0).setName('ManpowerText');
        this.add.sprite(10, 50, 'TheRoguelikeAlpha', 4417).setOrigin(0).setDisplaySize(16, 16);
        this.add.text(30, 50, 'Materials: 0', { fontSize: '16px', color: '#ffffff' }).setOrigin(0, 0).setName('MaterialsText');
        this.add.sprite(10, 70, 'TheRoguelikeAlpha', 4414).setOrigin(0).setDisplaySize(16, 16);
        this.add.text(30, 70, 'Fuel: 0', { fontSize: '16px', color: '#ffffff' }).setOrigin(0, 0).setName('FuelText');
        this.add.sprite(10, 90, 'TheRoguelikeAlpha', 4418).setOrigin(0).setDisplaySize(16, 16);
        this.add.text(30, 90, 'Food: 0', { fontSize: '16px', color: '#ffffff' }).setOrigin(0, 0).setName('FoodText');
        this.add.sprite(10, 110, 'TheRoguelikeAlpha', 4086).setOrigin(0).setDisplaySize(16, 16);
        this.add.text(30, 110, 'Medicine: 0', { fontSize: '16px', color: '#ffffff' }).setOrigin(0, 0).setName('MedicineText');

        // Create Objectives UI
        this.add.rectangle(this.scale.width, 0, 200, 250, 0x000000, 0.5).setOrigin(1, 0);
        Object.keys(this.gameScene.Objectives).forEach((key, index) => {
            const objective = this.gameScene.Objectives[key];
            const objectiveText = this.add.text(this.scale.width, 0 + index * 20, `${objective.Description} - 0/100`, { fontSize: '16px', color: '#ffffff' }).setOrigin(1, 0).setName(`ObjectiveText_${objective.ID}`);
        });

        this.updateTime();
        this.updateResources();
    }

    updateResources(): void {
        const manpowerText = this.children.getByName('ManpowerText') as Phaser.GameObjects.Text;
        const materialsText = this.children.getByName('MaterialsText') as Phaser.GameObjects.Text;
        const fuelText = this.children.getByName('FuelText') as Phaser.GameObjects.Text;
        const foodText = this.children.getByName('FoodText') as Phaser.GameObjects.Text;
        const medicineText = this.children.getByName('MedicineText') as Phaser.GameObjects.Text;
        manpowerText.setText(`Manpower: ${this.gameScene.Manpower}`);
        materialsText.setText(`Materials: ${this.gameScene.Materials}`);
        fuelText.setText(`Fuel: ${this.gameScene.Fuel}`);
        foodText.setText(`Food: ${this.gameScene.Food}`);
        medicineText.setText(`Medicine: ${this.gameScene.Medicine}`);
    }

    FormatTime () {
        return `${this.gameScene.DaytimeHour.toString().padStart(2, '0')}:${this.gameScene.DaytimeMinute.toString().padStart(2, '0')}`;
    }

    updateTime () {
        const dayTimeText = this.children.getByName('DayTimeText') as Phaser.GameObjects.Text;
        dayTimeText.setText(`Day ${this.gameScene.Day} - ${this.FormatTime()}`);
    }

}
