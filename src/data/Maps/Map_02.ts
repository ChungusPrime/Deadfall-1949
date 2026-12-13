import { MS_PER_IN_GAME_DAY, dedent } from "../../utils";

const Map_02: MapDefinition = {
    Name: "The Siege of Blackvale",
    Description: dedent`With the beach head secured, we can now begin our march to Demeria. However, the Undead have been alerted to our presence, and they are gathering their forces.\n
        Scouts are reporting large concentrations of the Undead amassing in a town to the east, we don't have exact numbers, but we can expect it to be considerably larger than what we
        have dealt with thus far. We cannot do anything for the people of Blackvale, and the undead incursion from the west is a severe threat to our operation. Hold the line, destroy the
        bridge leading to Blackvale and hope we are not overwhelmed.\n
        -- Objectives --
        1. Survive for 6 days
        2. Destroy the bridge leading to Blackvale (Sergeant)
        3. Kill at least 1000 Undead (Captain)
    `,
    MaxArmyPointValue: 1500,
    Objectives: {
        "map_2_objective_1": { Main: true, ID: "map_2_objective_1", Description: "Hold out for 6 days", Progress: 0, Target: MS_PER_IN_GAME_DAY * 6, Completed: false },
        "map_2_objective_2": { Main: false, ID: "map_2_objective_2", Description: "Destroy the bridge leading to Blackvale", Progress: 0, Target: 1, BuildingID: "map_2_bridge", BuildingObjType: "Destroy", Completed: false },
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
};

export default Map_02;
