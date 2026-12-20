import {
    getMusicVolume,
    getOptions,
    getSFXVolume,
    getVoiceVolume,
    setMusicVolume,
    setSFXVolume,
    setVoiceVolume,
    setFriendlyUnitsAlwaysOutline,
    setEnemyUnitsAlwaysOutline,
    DefaultTextStyle
} from "../utils";

class OptionsMenu extends Phaser.GameObjects.Container {

    public scene: Phaser.Scene;

    public background!: Phaser.GameObjects.Rectangle;
    public musicVolumeLabel!: Phaser.GameObjects.Text;
    public sfxVolumeLabel!: Phaser.GameObjects.Text;
    public voiceVolumeLabel!: Phaser.GameObjects.Text;
    public musicVolumeValue!: Phaser.GameObjects.Text;
    public sfxVolumeValue!: Phaser.GameObjects.Text;
    public voiceVolumeValue!: Phaser.GameObjects.Text;
    public friendlyUnitsOutlineLabel!: Phaser.GameObjects.Text;
    public friendlyUnitsOutlineToggle!: Phaser.GameObjects.Text;
    public enemyUnitsOutlineLabel!: Phaser.GameObjects.Text;
    public enemyUnitsOutlineToggle!: Phaser.GameObjects.Text;
    public musicIncreaseButton!: Phaser.GameObjects.Text;
    public musicDecreaseButton!: Phaser.GameObjects.Text;
    public sfxIncreaseButton!: Phaser.GameObjects.Text;
    public sfxDecreaseButton!: Phaser.GameObjects.Text;
    public voiceIncreaseButton!: Phaser.GameObjects.Text;
    public voiceDecreaseButton!: Phaser.GameObjects.Text;
    public controlsText!: Phaser.GameObjects.Text;
    public confirmButton!: Phaser.GameObjects.Text;

    constructor(scene: Phaser.Scene) {
        super(scene, 0, 0);
        this.scene = scene;
        scene.add.existing(this);

        const options = getOptions(this.scene);

        this.background = this.scene.add.rectangle(scene.scale.width / 2, scene.scale.height / 2, 640, 480, 0x000000, 0.9)
            .setOrigin(0.5)
            .setStrokeStyle(1, 0x00cc99)
            .setVisible(false);

        const bgp = this.background.getTopLeft();
        const labelX = bgp.x + 24;
        const decreaseX = bgp.x + this.background.width - 140;
        const valueX = bgp.x + this.background.width - 90;
        const increaseX = bgp.x + this.background.width - 40;
        const firstRowY = bgp.y + 42;
        const rowHeight = 42;
        const textStyle = { ...DefaultTextStyle, fontSize: 16 };
        const buttonStyle = {
            ...DefaultTextStyle,
            fontSize: 18,
            backgroundColor: "#08641c",
            padding: { x: 6, y: 2 }
        };
        const formatVolume = (volume: number) => volume.toFixed(1);
        const adjustVolume = (
            getVolume: (scene: Phaser.Scene) => number,
            setVolume: (scene: Phaser.Scene, volume: number) => void,
            valueText: Phaser.GameObjects.Text,
            adjustment: number
        ) => {
            const volume = Phaser.Math.Clamp(Math.round((getVolume(this.scene) + adjustment) * 10) / 10, 0, 1);
            setVolume(this.scene, volume);
            valueText.setText(formatVolume(volume));
        };

        // Music volume
        this.musicVolumeLabel = this.scene.add.text(labelX, firstRowY, "Music Volume", textStyle)
            .setOrigin(0, 0.5)
            .setVisible(false);
        this.musicVolumeValue = this.scene.add.text(valueX, firstRowY, formatVolume(options.MusicVolume), textStyle)
            .setOrigin(0.5)
            .setVisible(false);
        this.musicDecreaseButton = this.scene.add.text(decreaseX, firstRowY, "-", buttonStyle).setOrigin(0.5).setInteractive().on('pointerdown', () => {
            adjustVolume(getMusicVolume, setMusicVolume, this.musicVolumeValue, -0.1);
        }).setVisible(false);
        this.musicIncreaseButton = this.scene.add.text(increaseX, firstRowY, "+", buttonStyle).setOrigin(0.5).setInteractive().on('pointerdown', () => {
            adjustVolume(getMusicVolume, setMusicVolume, this.musicVolumeValue, 0.1);
        }).setVisible(false);

        // SFX volume
        const sfxRowY = firstRowY + rowHeight;
        this.sfxVolumeLabel = this.scene.add.text(labelX, sfxRowY, "SFX Volume", textStyle)
            .setOrigin(0, 0.5)
            .setVisible(false);
        this.sfxVolumeValue = this.scene.add.text(valueX, sfxRowY, formatVolume(options.SFXVolume), textStyle)
            .setOrigin(0.5)
            .setVisible(false);
        this.sfxDecreaseButton = this.scene.add.text(decreaseX, sfxRowY, "-", buttonStyle).setOrigin(0.5).setInteractive().on('pointerdown', () => {
            adjustVolume(getSFXVolume, setSFXVolume, this.sfxVolumeValue, -0.1);
        }).setVisible(false);
        this.sfxIncreaseButton = this.scene.add.text(increaseX, sfxRowY, "+", buttonStyle).setOrigin(0.5).setInteractive().on('pointerdown', () => {
            adjustVolume(getSFXVolume, setSFXVolume, this.sfxVolumeValue, 0.1);
        }).setVisible(false);

        // Voice volume
        const voiceRowY = firstRowY + rowHeight * 2;
        this.voiceVolumeLabel = this.scene.add.text(labelX, voiceRowY, "Voice Volume", textStyle)
            .setOrigin(0, 0.5)
            .setVisible(false);
        this.voiceVolumeValue = this.scene.add.text(valueX, voiceRowY, formatVolume(options.VoiceVolume), textStyle)
            .setOrigin(0.5)
            .setVisible(false);
        this.voiceDecreaseButton = this.scene.add.text(decreaseX, voiceRowY, "-", buttonStyle).setOrigin(0.5).setInteractive().on('pointerdown', () => {
            adjustVolume(getVoiceVolume, setVoiceVolume, this.voiceVolumeValue, -0.1);
        }).setVisible(false);
        this.voiceIncreaseButton = this.scene.add.text(increaseX, voiceRowY, "+", buttonStyle).setOrigin(0.5).setInteractive().on('pointerdown', () => {
            adjustVolume(getVoiceVolume, setVoiceVolume, this.voiceVolumeValue, 0.1);
        }).setVisible(false);

        // Friendly units outline
        const friendlyOutlineRowY = firstRowY + rowHeight * 3;
        this.friendlyUnitsOutlineLabel = this.scene.add.text(labelX, friendlyOutlineRowY, "Friendly Units Always Outline", textStyle)
            .setOrigin(0, 0.5)
            .setVisible(false);
        this.friendlyUnitsOutlineToggle = this.scene.add.text(valueX, friendlyOutlineRowY, options.FriendlyUnitsAlwaysOutline ? "Yes" : "No", buttonStyle)
            .setOrigin(0.5)
            .setInteractive()
            .on('pointerdown', () => {
            setFriendlyUnitsAlwaysOutline(this.scene, !getOptions(this.scene).FriendlyUnitsAlwaysOutline);
            this.friendlyUnitsOutlineToggle.setText(getOptions(this.scene).FriendlyUnitsAlwaysOutline ? "Yes" : "No");
        }).setVisible(false);

        // Enemy units outline
        const enemyOutlineRowY = firstRowY + rowHeight * 4;
        this.enemyUnitsOutlineLabel = this.scene.add.text(labelX, enemyOutlineRowY, "Enemy Units Always Outline", textStyle)
            .setOrigin(0, 0.5)
            .setVisible(false);
        this.enemyUnitsOutlineToggle = this.scene.add.text(valueX, enemyOutlineRowY, options.EnemyUnitsAlwaysOutline ? "Yes" : "No", buttonStyle)
            .setOrigin(0.5)
            .setInteractive()
            .on('pointerdown', () => {
            setEnemyUnitsAlwaysOutline(this.scene, !getOptions(this.scene).EnemyUnitsAlwaysOutline);
            this.enemyUnitsOutlineToggle.setText(getOptions(this.scene).EnemyUnitsAlwaysOutline ? "Yes" : "No");
        }).setVisible(false);

        // Controls
        this.controlsText = this.scene.add.text(
            labelX,
            firstRowY + rowHeight * 5 + 16,
            [
                "Controls",
                "Left Click: Select Squad or Building",
                "Left Click + Drag: Multi-select Squads",
                "Right Click: Issue Orders to selected Squads",
                "Middle Mouse: Deselect selected Squads",
                "Middle Mouse + Drag: Pan the camera"
            ].join("\n"),
            { ...DefaultTextStyle, fontSize: 14, lineSpacing: 8 }
        ).setVisible(false);
        this.confirmButton = this.scene.add.text(
            this.background.x,
            bgp.y + this.background.height - 32,
            "Confirm",
            buttonStyle
        ).setOrigin(0.5).setInteractive().on('pointerdown', () => {
            this.hideOptions();
        }).setVisible(false);

        this.add([
            this.background,
            this.musicVolumeLabel,
            this.musicVolumeValue,
            this.musicDecreaseButton,
            this.musicIncreaseButton,
            this.sfxVolumeLabel,
            this.sfxVolumeValue,
            this.sfxDecreaseButton,
            this.sfxIncreaseButton,
            this.voiceVolumeLabel,
            this.voiceVolumeValue,
            this.voiceDecreaseButton,
            this.voiceIncreaseButton,
            this.friendlyUnitsOutlineLabel,
            this.friendlyUnitsOutlineToggle,
            this.enemyUnitsOutlineLabel,
            this.enemyUnitsOutlineToggle,
            this.controlsText,
            this.confirmButton
        ]);
        this.setDepth(1000);
    }
    
    public showOptions() {
        this.background.setVisible(true);
        this.musicVolumeLabel.setVisible(true);
        this.musicVolumeValue.setVisible(true);
        this.musicIncreaseButton.setVisible(true);
        this.musicDecreaseButton.setVisible(true);
        this.sfxVolumeLabel.setVisible(true);
        this.sfxVolumeValue.setVisible(true);
        this.sfxIncreaseButton.setVisible(true);
        this.sfxDecreaseButton.setVisible(true);
        this.voiceVolumeLabel.setVisible(true);
        this.voiceVolumeValue.setVisible(true);
        this.voiceIncreaseButton.setVisible(true);
        this.voiceDecreaseButton.setVisible(true);
        this.friendlyUnitsOutlineLabel.setVisible(true);
        this.friendlyUnitsOutlineToggle.setVisible(true);
        this.enemyUnitsOutlineLabel.setVisible(true);
        this.enemyUnitsOutlineToggle.setVisible(true);
        this.controlsText.setVisible(true);
        this.confirmButton.setVisible(true);
    }

    public hideOptions(): void {
        this.background.setVisible(false);
        this.musicVolumeLabel.setVisible(false);
        this.musicVolumeValue.setVisible(false);
        this.musicIncreaseButton.setVisible(false);
        this.musicDecreaseButton.setVisible(false);
        this.sfxVolumeLabel.setVisible(false);
        this.sfxVolumeValue.setVisible(false);
        this.sfxIncreaseButton.setVisible(false);
        this.sfxDecreaseButton.setVisible(false);
        this.voiceVolumeLabel.setVisible(false);
        this.voiceVolumeValue.setVisible(false);
        this.voiceIncreaseButton.setVisible(false);
        this.voiceDecreaseButton.setVisible(false);
        this.friendlyUnitsOutlineLabel.setVisible(false);
        this.friendlyUnitsOutlineToggle.setVisible(false);
        this.enemyUnitsOutlineLabel.setVisible(false);
        this.enemyUnitsOutlineToggle.setVisible(false);
        this.controlsText.setVisible(false);
        this.confirmButton.setVisible(false);
    }

}

export default OptionsMenu;