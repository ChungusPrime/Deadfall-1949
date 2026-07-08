export class Menu extends Phaser.Scene {

    public selectedMap: string | null = null;

    constructor () {
        super("Menu");
    }

    create () {

        const titleText = this.add.text(5, 5, "Deadfall 1914", { 
            fontSize: 64,
            fontFamily: "Augusta",
            align: "left"
        }).setOrigin(0, 0);

        const researchButton = this.add.text(5, titleText.y + titleText.height + 20, "Research", {
            fontSize: 32,
            fontFamily: "Augusta",
            backgroundColor: "#000000",
            color: "#ffffff",
            padding: { x: 20, y: 10 },
            align: "center"
        })
        .setOrigin(0)
        .setInteractive()
        .on("pointerdown", () => {
            console.log("Research button clicked");
        });

        const codexButton = this.add.text(5, researchButton.y + researchButton.height + 20, "Codex", {
            fontSize: 32,
            fontFamily: "Augusta",
            backgroundColor: "#000000",
            color: "#ffffff",
            padding: { x: 20, y: 10 },
            align: "center"
        })
        .setOrigin(0)
        .setInteractive()
        .on("pointerdown", () => {
            console.log("Codex button clicked");
        });


        for (let i = 1; i <= 3; i++) {
            const mapButton = this.add.text(5, codexButton.y + codexButton.height + 20 + (i - 1) * 60, `Map ${i}`, {
                fontSize: 32,
                fontFamily: "Augusta",
                backgroundColor: "#000000",
                color: "#ffffff",
                padding: { x: 20, y: 10 },
                align: "center"
            })
            .setOrigin(0)
            .setInteractive()
            .on("pointerdown", () => {
                this.selectedMap = `map0${i}`;
                console.log(`Selected map: ${this.selectedMap}`);
            });
        }

        const startButton = this.add.text(5, codexButton.y + codexButton.height + 20 + 3 * 60, "Start Game", {
            fontSize: 32,
            fontFamily: "Augusta",
            backgroundColor: "#000000",
            color: "#ffffff",
            padding: { x: 20, y: 10 },
            align: "center"
        })
        .setOrigin(0)
        .setInteractive()
        .on("pointerdown", () => {
            if (this.selectedMap) {
                console.log(`Starting game with map: ${this.selectedMap}`);
                this.scene.start("Game", { mapKey: this.selectedMap });
            } else {
                console.log("No map selected!");
            }
        });

    }

}