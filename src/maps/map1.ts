import { GameScene } from "../scenes/Game";

export default function map1 (scene: GameScene) {

    let squad1 = scene.CreateFriendlySquad(390, 470, "engineer_squad");
    //let squad2 = scene.CreateFriendlySquad(430, 470, "command_squad");
    //squad2.enterBuilding("CommandBunker");

    let enemy_squad1 = scene.CreateEnemySquad(376, 342, "engineer_squad");

    const startTile = scene.map.worldToTileXY(376, 342)!;
    const endTile = scene.map.worldToTileXY(390, 350)!;

    scene.easystar.findPath(startTile.x, startTile.y, endTile.x, endTile.y, (path) => {
        if (path) {
            enemy_squad1.move(path);
        }
    });

    scene.easystar.calculate();

    scene.Manpower = 20;
    scene.Materials = 200;
    scene.Fuel = 50;
    scene.Food = 100;
    scene.Medicine = 25;

    scene.Day = 1;
    scene.DaytimeHour = 9;
    scene.DaytimeMinute = 30;

}