

import { GameScene, MS_PER_IN_GAME_DAY } from "../scenes/Game";

export default function map1 (scene: GameScene) {

    let squad1 = scene.CreateFriendlySquad(390, 470, "combat_engineer_squad");
    let squad2 = scene.CreateFriendlySquad(430, 470, "command_squad");
    squad2.placeUnitsInBuilding("map_1_command_bunker_1");

    let enemy_squad1 = scene.CreateEnemySquad(512, 304, "small_zombie_horde");

    scene.Manpower = 20;
    scene.Materials = 200;
    scene.Fuel = 50;
    scene.Food = 100;
    scene.Medicine = 25;

    scene.Day = 1;
    scene.DaytimeHour = 9;
    scene.DaytimeMinute = 30;

    if ( scene.Difficulty === "easy" ) {
        scene.Objectives["map_1_objective_1"] = { ID: "map_1_objective_1", Description: "Survive for 10 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 10, Completed: false };
    }

    if ( scene.Difficulty === "medium" ) {
        scene.Objectives["map_1_objective_1"] = { ID: "map_1_objective_1", Description: "Survive for 10 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 10, Completed: false };
        scene.Objectives["map_1_objective_2"] = { ID: "map_1_objective_2", Description: "Hold Armire Chapel for at least 5 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 5, BuildingID: "map_1_chapel_1", Completed: false };
    }

    if ( scene.Difficulty === "hard" ) {
        scene.Objectives["map_1_objective_1"] = { ID: "map_1_objective_1", Description: "Survive for 10 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 10, Completed: false };
        scene.Objectives["map_1_objective_2"] = { ID: "map_1_objective_2", Description: "Hold Armire Chapel for at least 5 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 5, BuildingID: "map_1_chapel_1", Completed: false };
        scene.Objectives["map_1_objective_3"] = { ID: "map_1_objective_3", Description: "Stockpile 10000 units of food", Progress: 0, Completed: false };
    }

}