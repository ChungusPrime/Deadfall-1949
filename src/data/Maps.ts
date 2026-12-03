import { MS_PER_IN_GAME_DAY, dedent } from "../utils";

const Maps: Record<string, MapDefinition> = {

    "Map_01": {
        Name: "Sentinels Beach Landing",
        Description: dedent`This is it, we have waited for this moment for years. Today, we take back what we have lost, we take back our home.\n
            Firstly, the 53rd Expeditionary Task Force will land on Sentinel's Beach, several kilometers south of our main objective, Demeria, and secure the nearby village of Armire, giving our main force a foothold.\n
            We must act quickly, once the Undead have caught our scent, they will descend upon us in droves.\n
            Should we fail to secure the beach head, years of preparation will be for naught, and we will lose our chance to reclaim our home.\n
            -- Objectives --
            1. Survive for 10 days
            2. Hold Armire Chapel for at least 5 days (Sergeant)
            3. Amass a food stockpile of 500 (Captain)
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
            "map_1_objective_2": { Main: false, ID: "map_1_objective_2", Description: "Hold Armire Chapel for at least 2 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 2, BuildingID: "map_1_chapel_1", BuildingObjType: "Hold", Completed: false },
            "map_1_objective_3": { Main: false, ID: "map_1_objective_3", Description: "Destroy Infested Workshop", BuildingID: "map_1_workshop_2", Progress: 0, Target: 1, BuildingObjType: "Destroy", Completed: false }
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
            { Day: 1, Hour: 9, Minute: 5, SpawnEnemySquads: [{ Quantity: 1, SquadType: "small_zombie_horde", SpawnLocation: { x: 360, y: 32 } } ] },
        ]

    },

    "Map_02": {
        Name: "The Siege of Blackvale",
        Description: dedent`With the beach head secured, we can now begin our march to Demeria. However, the Undead have been alerted to our presence, and they are gathering their forces.\n
            Scouts are reporting large concentrations of the Undead amassing in a town to the east, we don't have exact numbers, but we can expect it to be considerably larger than what we
            have dealt with thus far. We cannot do anything for the people of Blackvale, and the undead incursion from the west is a severe threat to our operation. Hold the line, destroy the
            bridge leading to Blackvale and hope we are not overwhelmed.\n
            -- Objectives --
            1. Survive for 10 days
            2. Destroy the bridge leading to Blackvale (Sergeant)
            3. Kill at least 1000 Undead (Captain)
        `,
        MaxArmyPointValue: 1500,
        Objectives: {
            "map_2_objective_1": { Main: true, ID: "map_2_objective_1", Description: "Hold out for 10 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 10, Completed: false },
            "map_2_objective_2": { Main: false, ID: "map_2_objective_2", Description: "Destroy the bridge leading to Blackvale", Progress: 0, Target: 1, BuildingID: "map_2_bridge_section_1", BuildingObjType: "Destroy", Completed: false },
            "map_2_objective_3": { Main: false, ID: "map_2_objective_3", Description: "Kill at least 1000 Undead", Progress: 0, Target: 1000, Completed: false }
        },
        Resources: {
            "Manpower": 30,
            "Materials": 300,
            "Fuel": 100,
            "Food": 200,
            "Medicine": 100
        },
        StartingTime: { Hour: 6, Minute: 0 },
        Timeline: [
            { Day: 1, Hour: 6, Minute: 5, SpawnEnemySquads: [{ Quantity: 1, SquadType: "medium_zombie_horde", SpawnLocation: { x: 200, y: 15 } } ] },
            { Day: 1, Hour: 6, Minute: 10, SpawnEnemySquads: [{ Quantity: 1, SquadType: "medium_zombie_horde", SpawnLocation: { x: 200, y: 15 } } ] },
            { Day: 1, Hour: 6, Minute: 15, SpawnEnemySquads: [{ Quantity: 1, SquadType: "medium_zombie_horde", SpawnLocation: { x: 200, y: 15 } } ] },
            { Day: 1, Hour: 6, Minute: 20, SpawnEnemySquads: [{ Quantity: 1, SquadType: "medium_zombie_horde", SpawnLocation: { x: 200, y: 15 } } ] },
            { Day: 1, Hour: 6, Minute: 25, SpawnEnemySquads: [{ Quantity: 1, SquadType: "medium_zombie_horde", SpawnLocation: { x: 200, y: 15 } } ] },
            { Day: 1, Hour: 6, Minute: 30, SpawnEnemySquads: [{ Quantity: 1, SquadType: "medium_zombie_horde", SpawnLocation: { x: 200, y: 15 } } ] },
            { Day: 1, Hour: 6, Minute: 35, SpawnEnemySquads: [{ Quantity: 1, SquadType: "medium_zombie_horde", SpawnLocation: { x: 200, y: 15 } } ] },
            { Day: 1, Hour: 6, Minute: 40, SpawnEnemySquads: [{ Quantity: 1, SquadType: "medium_zombie_horde", SpawnLocation: { x: 200, y: 15 } } ] },
            { Day: 1, Hour: 6, Minute: 45, SpawnEnemySquads: [{ Quantity: 1, SquadType: "medium_zombie_horde", SpawnLocation: { x: 200, y: 15 } } ] },
        ]
    },

    "Map_03": {
        Name: "Mission #3",
        Description: `Mission #3 Description`,
        MaxArmyPointValue: 1500,
        Objectives: {
            "map_3_objective_1": { Main: true, ID: "map_3_objective_1", Description: "Hold out for 10 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 10, Completed: false },
            "map_3_objective_2": { Main: false, ID: "map_3_objective_2", Description: "Destroy at least one of the bridge sections leading into Blackvale", Progress: 0, Target: 1, BuildingID: "map_3_bridge_section_1", BuildingObjType: "Destroy", Completed: false },
            "map_3_objective_3": { Main: false, ID: "map_3_objective_3", Description: "Kill at least 1000 Undead", Progress: 0, Target: 1000, Completed: false }
        }
    },

    "Map_04": {
        Name: "Mission #4",
        Description: `Description`,
        MaxArmyPointValue: 1500,
        Objectives: {
            "map_4_objective_1": { Main: true, ID: "map_4_objective_1", Description: "Hold out for 10 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 10, Completed: false },
            "map_4_objective_2": { Main: false, ID: "map_4_objective_2", Description: "Destroy at least one of the bridge sections leading into Blackvale", Progress: 0, Target: 1, BuildingID: "map_4_bridge_section_1", BuildingObjType: "Destroy", Completed: false },
            "map_4_objective_3": { Main: false, ID: "map_4_objective_3", Description: "Kill at least 1000 Undead", Progress: 0, Target: 1000, Completed: false }
        }
    },

    "Map_05": {
        Name: "Mission #5",
        Description: `Mission #5 Description`,
        MaxArmyPointValue: 1500,
        Objectives: {
            "map_5_objective_1": { Main: true, ID: "map_5_objective_1", Description: "Hold out for 10 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 10, Completed: false },
            "map_5_objective_2": { Main: false, ID: "map_5_objective_2", Description: "Destroy at least one of the bridge sections leading into Blackvale", Progress: 0, Target: 1, BuildingID: "map_5_bridge_section_1", BuildingObjType: "Destroy", Completed: false },
            "map_5_objective_3": { Main: false, ID: "map_5_objective_3", Description: "Kill at least 1000 Undead", Progress: 0, Target: 1000, Completed: false }
        }
    },

    "Map_06": {
        Name: "Mission #6",
        Description: `Mission #6 Description`,
        MaxArmyPointValue: 1500,
        Objectives: {
            "map_6_objective_1": { Main: true, ID: "map_6_objective_1", Description: "Hold out for 10 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 10, Completed: false },
            "map_6_objective_2": { Main: false, ID: "map_6_objective_2", Description: "Destroy at least one of the bridge sections leading into Blackvale", Progress: 0, Target: 1, BuildingID: "map_6_bridge_section_1", BuildingObjType: "Destroy", Completed: false },
            "map_6_objective_3": { Main: false, ID: "map_6_objective_3", Description: "Kill at least 1000 Undead", Progress: 0, Target: 1000, Completed: false }
        }
    }

}

export default Maps;