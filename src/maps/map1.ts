import { GameScene } from "../scenes/Game";

export default function map1 (scene: GameScene) {

    scene.CreateFriendlySquad(390, 470, "engineer");
    scene.CreateFriendlySquad(430, 470, "command_squad");

}