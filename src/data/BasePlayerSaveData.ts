const BasePlayerSaveData: BasePlayerSaveDataType = {
    Progress: {
        "Map_01": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_02": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_03": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_04": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_05": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_06": {
            completed: false,
            completedHighestDifficulty: null,
        }
    },
    ResearchPoints: 0,
    ResearchUnlocked: [
        "command_squad_unlock",
        "engineer_squad_unlock",
        "rifle_section_unlock",
        "scout_car_unlock",
        "light_armour",
        "perimeter_artillery_unlock",
        "pathfinder_squad_unlock",
        "reinforce_position",
    ],
    AssignedResearch: [
        "command_squad_unlock",
        'engineer_squad_unlock',
        'rifle_section_unlock',
        'scout_car_unlock',
        'light_armour',
        'perimeter_artillery_unlock',
        'pathfinder_squad_unlock',
        'reinforce_position',
    ]
}

export default BasePlayerSaveData;