import { MS_PER_IN_GAME_DAY } from "../utils";

const Maps: Record<string, MapDefinition> = {

    "Map_01": {
        Name: "Sentinels Beach Landing",
        Description: `This is it, we have waited for this moment for years. Today, we take back what we have lost, we take back our home.\n
            Firstly, the 53rd Expeditionary Task Force will land on Sentinel's Beach, several kilometers south of our main objective, Demeria, and secure the nearby village of Armire, giving our main force a foothold.\n
            We must act quickly, once the Undead have caught our scent, they will descend upon us in droves.\n
            Should we fail to secure the beach head, years of preparation will be for naught, and we will lose our chance to reclaim our home.\n
            -- Objectives --
            1. Survive for 10 days
            2. Hold Armire Chapel for at least 5 days (Sergeant)
            3. Stockpile 10000 units of food (Captain)
        `,
        MaxArmyPointValue: 1000,

        Objectives: {
            "map_1_objective_1": { Main: true, ID: "map_1_objective_1", Description: "Hold out for 10 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 10, Completed: false },
            "map_1_objective_2": { Main: false, ID: "map_1_objective_2", Description: "Hold Armire Chapel for at least 5 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 5, BuildingID: "map_1_chapel_1", Completed: false },
            "map_1_objective_3": { Main: false, ID: "map_1_objective_3", Description: "Stockpile 10000 units of food", Progress: 0, Target: 10000, Completed: false, Resource: "Food"}
        },

        Resources: {
            "Manpower": 20,
            "Materials": 200,
            "Fuel": 50,
            "Food": 100,
            "Medicine": 25
        },

        Hour: 9,

    },

    "Map_02": {
        Name: "Mission #2",
        Description: `Description`,
        MaxArmyPointValue: 1500,
    },

    "Map_03": {
        Name: "Mission #3",
        Description: `Description`,
        MaxArmyPointValue: 1500,
    },

    "Map_04": {
        Name: "Mission #4",
        Description: `Description`,
        MaxArmyPointValue: 1500,
    },

    "Map_05": {
        Name: "Mission #5",
        Description: `Description`,
        MaxArmyPointValue: 1500,
    },

    "Map_06": {
        Name: "Mission #6",
        Description: `Description`,
        MaxArmyPointValue: 1500,
    }

}

export default Maps;