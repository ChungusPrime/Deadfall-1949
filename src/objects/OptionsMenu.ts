import {
    getMusicVolume,
    getOptions,
    getSFXVolume,
    getVoiceVolume,
    setMusicVolume,
    setSFXVolume,
    setVoiceVolume,
    setFriendlyUnitsAlwaysOutline,
    setEnemyUnitsAlwaysOutline
} from "../utils";

class OptionsMenu extends Phaser.GameObjects.Container {

    public scene: Phaser.Scene;

    public background!: Phaser.GameObjects.Rectangle;
    public musicVolumeLabel!: Phaser.GameObjects.Text;
    public sfxVolumeLabel!: Phaser.GameObjects.Text;
    public voiceVolumeLabel!: Phaser.GameObjects.Text;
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

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y);
        this.scene = scene;
        scene.add.existing(this);
    }
    
    public showOptions() {

        const options = getOptions(this.scene);

        this.background = this.scene.add.rectangle(0, 0, 200, 100, 0x000000, 0.5).setOrigin(0, 0);

        // Music volume
        this.musicIncreaseButton = this.scene.add.text(120, 0, "+").setInteractive().on('pointerdown', () => {
            setMusicVolume(this.scene, Math.min(getMusicVolume(this.scene) + 0.1, 1.0));
            this.musicVolumeLabel.setText(`Music Volume: ${getOptions(this.scene).MusicVolume}`);
        });
        this.musicDecreaseButton = this.scene.add.text(140, 0, "-").setInteractive().on('pointerdown', () => {
            setMusicVolume(this.scene, Math.max(getMusicVolume(this.scene) - 0.1, 0.0));
            this.musicVolumeLabel.setText(`Music Volume: ${getOptions(this.scene).MusicVolume}`);
        });
        this.musicVolumeLabel = this.scene.add.text(0, 0, `Music Volume: ${options.MusicVolume}`);

        // SFX volume
        this.sfxVolumeLabel = this.scene.add.text(0, 20, `SFX Volume: ${options.SFXVolume}`);
        this.sfxIncreaseButton = this.scene.add.text(120, 20, "+").setInteractive().on('pointerdown', () => {
            setSFXVolume(this.scene, Math.min(getSFXVolume(this.scene) + 0.1, 1.0));
            this.sfxVolumeLabel.setText(`SFX Volume: ${getOptions(this.scene).SFXVolume}`);
        });
        this.sfxDecreaseButton = this.scene.add.text(140, 20, "-").setInteractive().on('pointerdown', () => {
            setSFXVolume(this.scene, Math.max(getSFXVolume(this.scene) - 0.1, 0.0));
            this.sfxVolumeLabel.setText(`SFX Volume: ${getOptions(this.scene).SFXVolume}`);
        });

        // Voice volume
        this.voiceVolumeLabel = this.scene.add.text(0, 40, `Voice Volume: ${options.VoiceVolume}`);
        this.voiceIncreaseButton = this.scene.add.text(120, 40, "+").setInteractive().on('pointerdown', () => {
            setVoiceVolume(this.scene, Math.min(getVoiceVolume(this.scene) + 0.1, 1.0));
            this.voiceVolumeLabel.setText(`Voice Volume: ${getOptions(this.scene).VoiceVolume}`);
        });
        this.voiceDecreaseButton = this.scene.add.text(140, 40, "-").setInteractive().on('pointerdown', () => {
            setVoiceVolume(this.scene, Math.max(getVoiceVolume(this.scene) - 0.1, 0.0));
            this.voiceVolumeLabel.setText(`Voice Volume: ${getOptions(this.scene).VoiceVolume}`);
        });

        // Friendly units outline
        this.friendlyUnitsOutlineLabel = this.scene.add.text(0, 60, `Friendly Units Always Outline: ${options.FriendlyUnitsAlwaysOutline ? "Yes" : "No"}`);
        this.friendlyUnitsOutlineToggle = this.scene.add.text(120, 60, options.FriendlyUnitsAlwaysOutline ? "Yes" : "No").setInteractive().on('pointerdown', () => {
            setFriendlyUnitsAlwaysOutline(this.scene, !options.FriendlyUnitsAlwaysOutline);
            this.friendlyUnitsOutlineLabel.setText(`Friendly Units Always Outline: ${getOptions(this.scene).FriendlyUnitsAlwaysOutline ? "Yes" : "No"}`);
            this.friendlyUnitsOutlineToggle.setText(getOptions(this.scene).FriendlyUnitsAlwaysOutline ? "Yes" : "No");
        });

        // Enemy units outline
        this.enemyUnitsOutlineLabel = this.scene.add.text(0, 80, `Enemy Units Always Outline: ${options.EnemyUnitsAlwaysOutline ? "Yes" : "No"}`);
        this.enemyUnitsOutlineToggle = this.scene.add.text(120, 80, options.EnemyUnitsAlwaysOutline ? "Yes" : "No").setInteractive().on('pointerdown', () => {
            setEnemyUnitsAlwaysOutline(this.scene, !options.EnemyUnitsAlwaysOutline);
            this.enemyUnitsOutlineLabel.setText(`Enemy Units Always Outline: ${getOptions(this.scene).EnemyUnitsAlwaysOutline ? "Yes" : "No"}`);
            this.enemyUnitsOutlineToggle.setText(getOptions(this.scene).EnemyUnitsAlwaysOutline ? "Yes" : "No");
        });

    }

    public hideOptions(): void {
        this.background.setVisible(false);
        this.musicVolumeLabel.setVisible(false);
        this.musicIncreaseButton.setVisible(false);
        this.musicDecreaseButton.setVisible(false);
        this.sfxVolumeLabel.setVisible(false);
        this.sfxIncreaseButton.setVisible(false);
        this.sfxDecreaseButton.setVisible(false);
        this.voiceVolumeLabel.setVisible(false);
        this.voiceIncreaseButton.setVisible(false);
        this.voiceDecreaseButton.setVisible(false);
        this.friendlyUnitsOutlineLabel.setVisible(false);
        this.friendlyUnitsOutlineToggle.setVisible(false);
        this.enemyUnitsOutlineLabel.setVisible(false);
        this.enemyUnitsOutlineToggle.setVisible(false);
    }

}

export default OptionsMenu;