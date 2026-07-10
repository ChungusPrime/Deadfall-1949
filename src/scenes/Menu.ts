class MenuButton extends Phaser.GameObjects.Text {
    constructor(scene: Phaser.Scene, x: number, y: number, text: string, callback: () => void) {
        super(scene, x, y, text, {
            fontSize: 18,
            backgroundColor: "#000000",
            color: "#ffffff",
            padding: { x: 5, y: 5 },
            align: "center"
        });
        this.setOrigin(0.5);
        this.setInteractive({ useHandCursor: true });
        this.on("pointerdown", callback);
        scene.add.existing(this);
    }
}

class MapButton extends Phaser.GameObjects.Image {
    constructor(scene: Menu, x: number, y: number, texture: string, mapKey: string, origin: { x: number, y: number }) {
        super(scene, x, y, texture);
        this.setOrigin(origin.x, origin.y);
        this.setInteractive({ useHandCursor: true });
        this.on("pointerdown",  () => {
            if ( scene.selectedMap !== mapKey)
                scene.contentCamera.pan(this.getCenter().x, this.getCenter().y, 500, 'Power2');
            scene.selectedMap = mapKey;
            console.log(`Selected map: ${mapKey}`);
            scene.selectedMissionDescriptionText.setText(Maps[mapKey].Description);
            scene.selectedMissionText.setText(Maps[mapKey].Name.replace('Map_', 'Mission '));
            scene.buttons.forEach(b => {
                b.clearTint();
            });
            this.setTint(0x00ffff);
        });
        scene.add.existing(this);
    }
};

import Maps from '../data/Maps';

export class Menu extends Phaser.Scene {

    public selectedMap: string | null = null;
    public contentCamera: Phaser.Cameras.Scene2D.Camera | null = null;
    public buttons: MapButton[] = [];
    selectedMissionDescriptionText: Phaser.GameObjects.Text;
    public selectedDifficulty: string = "normal";
    selectedMissionText: Phaser.GameObjects.Text;

    constructor () {
        super("Menu");
    }

    create () {

        const titleText = this.add.text(this.scale.width / 2, 5, "Deadfall 1914", { fontSize: 64, align: "left" }).setOrigin(0.5, 0);

        const campaignButton = new MenuButton(this, 5, 70, "Campaign", () => {
            this.changeContainer(MapContainer);
        }).setOrigin(0, 0);

        const researchButton = new MenuButton(this, 5, campaignButton.getBottomLeft().y, "Research", () => {
            this.changeContainer(researchContainer);
        }).setOrigin(0, 0);

        const codexButton = new MenuButton(this, 5, researchButton.getBottomLeft().y, "Codex", () => {
            this.changeContainer(codexContainer);
        }).setOrigin(0, 0);
        
        const background = this.add.rectangle(campaignButton.getTopRight().x, campaignButton.y, 820, 620, 0x000000).setOrigin(0);

        let Map1Image = new MapButton(this, background.getTopLeft().x, background.getTopLeft().y, 'Map1Image', 'Map_01', { x: 0, y: 0 });
        let Map2Image = new MapButton(this, background.getTopLeft().x, background.getTopLeft().y, 'Map2Image', 'Map_02', { x: 0, y: 1 });

        this.buttons.push(Map1Image, Map2Image);

        // dont highlight outskirts images, they are just for decoration
        let mapOutskirts1Image = this.add.image(Map1Image.getTopRight().x, Map1Image.getTopRight().y, 'MapOutskirts1Image').setOrigin(0, 0);

        let MapContainer = this.add.container(background.getTopLeft().x, background.getTopLeft().y).setVisible(false);
        MapContainer.add([Map1Image, Map2Image, mapOutskirts1Image]);


        this.contentCamera = this.cameras.add(background.getTopLeft().x, background.getTopLeft().y, background.width, background.height).setZoom(0.5).pan(Map1Image.getCenter().x, Map1Image.getCenter().y, 0).setBackgroundColor(0x000000);

        const researchContainer = this.add.container(background.getTopLeft().x, background.getTopLeft().y).setVisible(false);
        const codexContainer = this.add.container(background.getTopLeft().x, background.getTopLeft().y).setVisible(false);


        const selectedMissionBackground = this.add.rectangle(background.getTopRight().x, background.getTopRight().y, 350, 620, 0x000000).setOrigin(0).setAlpha(0.5).setVisible(true);
        this.selectedMissionText = this.add.text(selectedMissionBackground.getTopLeft().x + 5, selectedMissionBackground.getTopLeft().y + 5, "Choose a Mission", { fontSize: 20, align: "left" }).setOrigin(0, 0).setVisible(true);
        this.selectedMissionDescriptionText = this.add.text(selectedMissionBackground.getTopLeft().x + 5, this.selectedMissionText.getBottomLeft().y + 5, "No mission selected.", { fontSize: 14, align: "left", wordWrap: { width: selectedMissionBackground.width - 5 } }).setOrigin(0, 0).setVisible(true);
        
        let EasyDifficultyButton = new MenuButton(this, selectedMissionBackground.getBottomLeft().x + 18, selectedMissionBackground.getBottomCenter().y, "Easy", () => {
            MediumDifficultyButton.clearTint();
            HardDifficultyButton.clearTint();
            EasyDifficultyButton.setTint(0x00ff00);
            this.selectedDifficulty = "easy";
            console.log("Easy difficulty selected");
        }).setOrigin(0, 1).setVisible(true);
        let MediumDifficultyButton = new MenuButton(this, EasyDifficultyButton.getTopRight().x + 5, EasyDifficultyButton.getTopRight().y, "Medium", () => {
            EasyDifficultyButton.clearTint();
            HardDifficultyButton.clearTint();
            MediumDifficultyButton.setTint(0xffff66);
            this.selectedDifficulty = "medium";
            console.log("Medium difficulty selected");
        }).setOrigin(0, 0).setVisible(true);
        let HardDifficultyButton = new MenuButton(this, MediumDifficultyButton.getTopRight().x + 5, MediumDifficultyButton.getTopRight().y, "Hard", () => {
            EasyDifficultyButton.clearTint();
            MediumDifficultyButton.clearTint();
            HardDifficultyButton.setTint(0xcc0000);
            this.selectedDifficulty = "hard";
            console.log("Hard difficulty selected");
        }).setOrigin(0, 0).setVisible(true);
        
        let startButton = new MenuButton(this, HardDifficultyButton.getTopRight().x + 5, HardDifficultyButton.getTopRight().y, "Launch", () => {
            if ( this.selectedMap ) {
                this.scene.start("Game", { mapKey: this.selectedMap, difficulty: this.selectedDifficulty });
            } else {
                console.log("No map selected!");
            }
        });
        startButton.setOrigin(0, 0).setVisible(true);


        this.contentCamera.ignore([titleText, campaignButton, researchButton, codexButton, startButton, background, selectedMissionBackground, this.selectedMissionText, this.selectedMissionDescriptionText, EasyDifficultyButton, MediumDifficultyButton, HardDifficultyButton]);

        // Apply to your contentCamera (swap for however you reference it)
        const cam = this.contentCamera; // or this.cameras.getCamera('contentCamera')

        // 1. Green phosphor color transform
        //    Routes each pixel's luminance to the green channel only.
        //    Rows are [R_in, G_in, B_in, A_in, offset] for each output channel (R, G, B, A).
        /*const cmFilter = cam.filters.internal.addColorMatrix();
        cmFilter.colorMatrix.set([
            0,     0,     0,     0, 0,   // R out = 0
            0.299, 0.587, 0.5, 0, 0,   // G out = luminance
            0,     0,     0.05,  0, 0,   // B out = tiny phosphor tint
            0,     0,     0,     1, 0    // A unchanged
        ]);
        // Crisp, high-contrast terminal text
        cmFilter.colorMatrix.contrast(0.7, true); // true = multiply, don't reset*/

        // 2. Soft green glow (phosphor bloom)
        const glowFilter = cam.filters.internal.addGlow(0x00ff00, 4, 4, 1, false, 100, 15);

        // 3. CRT vignette
        cam.filters.internal.addVignette(0.5, 0.5, 1, 0.5, 0x000000, Phaser.BlendModes.NORMAL);

        this.cameras.main.ignore([MapContainer, researchContainer, codexContainer]);

        this.input.on("pointermove", (p: Phaser.Input.Pointer ) => {
            if (p.isDown) {
                this.contentCamera.scrollX -= (p.x - p.prevPosition.x) / this.contentCamera.zoom;
                this.contentCamera.scrollY -= (p.y - p.prevPosition.y) / this.contentCamera.zoom;
            }
        }).on("wheel", ( pointer: Phaser.Input.Pointer ) => {
            const current_zoom = this.contentCamera.zoom;
            if ( pointer.deltaY > 0 ) {
                if ( current_zoom < 0.009999999999999999 ) return;
                this.contentCamera.zoom -= 0.01;
            } else {
                this.contentCamera.zoom += 0.01;
            }
        });

    }

    changeContainer (container: Phaser.GameObjects.Container) {

        console.log(container);

        // Hide all containers
        this.children.list.forEach(child => {
            if (child instanceof Phaser.GameObjects.Container) {
                child.setVisible(false);
            }
        });

        // Show the selected container
        container.setVisible(true);
    }

}