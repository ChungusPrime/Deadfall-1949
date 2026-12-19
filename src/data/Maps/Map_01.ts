import { MS_PER_IN_GAME_DAY, dedent } from "../../utils";

const Map_01: MapDefinition = {
        Name: "Sentinels Beach Landing",
        Description: dedent`This is it, we have waited for this moment for years. Today, we take back what we have lost, we take back our home.\n
            Firstly, the 53rd Expeditionary Task Force will land on Sentinel's Beach, several kilometers south of our main objective, Demeria, and secure the nearby village of Armire, giving our main force a foothold.\n
            We must act quickly, once the Undead have caught our scent, they will descend upon us in droves.\n
            Should we fail to secure the beach head, years of preparation will be for naught, and we will lose our chance to reclaim our home.\n
            -- Objectives --
            1. Survive for 5 days
            2. Hold Armire Chapel for at least 2 days (Sergeant)
            3. Destroy The Infested Workshop (Captain)
        `,
        MaxArmyPointValue: 1000,

        Objectives: {
            "map_1_objective_1": { 
                Main: true,
                ID: "map_1_objective_1",
                Description: "Hold out for 5 days",
                Progress: 0,
                Target: MS_PER_IN_GAME_DAY * 5,
                Completed: false,
                surviveGameTime: true,
                ResearchPointReward: 50
            },
            "map_1_objective_2": { 
                Main: false,
                ID: "map_1_objective_2",
                Description: "Hold Armire Chapel for at least 2 days",
                Progress: 0,
                Target: MS_PER_IN_GAME_DAY * 2,
                BuildingID: "map_1_chapel_1",
                BuildingObjType: "Hold",
                Completed: false
            },
            "map_1_objective_3": { 
                Main: false,
                ID: "map_1_objective_3",
                Description: "Destroy Infested Workshop",
                BuildingID: "map_1_workshop_2",
                Progress: 0,
                Target: 1,
                BuildingObjType: "Destroy",
                Completed: false
            }
        },

        Resources: {
            "Manpower": 20,
            "Materials": 200,
            "Fuel": 50,
            "Food": 100,
            "Medicine": 25
        },

        StartingTime: { Hour: 9, Minute: 0 },

        Timeline: [
            { Day: 1, Hour: 9, Minute: 5, SpawnEnemyUnits: [{ UnitType: "blight_fiend", Quantity: 2 }, { UnitType: "zombie", Quantity: 8 }] },
            { Day: 1, Hour: 9, Minute: 10, SpawnEnemyUnits: [{ UnitType: "blight_fiend", Quantity: 2 }, { UnitType: "zombie", Quantity: 8 }] },
            { Day: 1, Hour: 9, Minute: 15, SpawnEnemyUnits: [{ UnitType: "blight_fiend", Quantity: 2 }, { UnitType: "zombie", Quantity: 8 }] },
            { Day: 1, Hour: 9, Minute: 20, SpawnEnemyUnits: [{ UnitType: "blight_fiend", Quantity: 2 }, { UnitType: "zombie", Quantity: 8 }] },
        ]

};

export default Map_01;