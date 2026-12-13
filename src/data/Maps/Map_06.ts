import { MS_PER_IN_GAME_DAY } from "../../utils";

const Map_06: MapDefinition = {
    Name: "Mission #6",
    Description: `Mission #6 Description`,
    MaxArmyPointValue: 1500,
    Objectives: {
        "map_6_objective_1": { Main: true, ID: "map_6_objective_1", Description: "Hold out for 10 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 10, Completed: false },
        "map_6_objective_2": { Main: false, ID: "map_6_objective_2", Description: "Destroy at least one of the bridge sections leading into Blackvale", Progress: 0, Target: 1, BuildingID: "map_6_bridge_section_1", BuildingObjType: "Destroy", Completed: false },
        "map_6_objective_3": { Main: false, ID: "map_6_objective_3", Description: "Kill at least 1000 Undead", Progress: 0, Target: 1000, Completed: false }
    }
};

export default Map_06;
