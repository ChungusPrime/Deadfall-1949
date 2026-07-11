const BasePlayerSaveData: BasePlayerSaveDataType = {
    Progress: {
        "Map_01": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_02": {
            completed: false,
            completedHighestDifficulty: null,
        }
    },
    ResearchPoints: 0,
    ResearchUnlocked: [
        "engineer_squad_unlock",
        "rifle_section_unlock",
        "scout_car_unlock",
        "light_armour",
        "perimeter_artillery_unlock",
        "pathfinder_squad_unlock",
        "reinforce_position",
    ],
    AssignedResearch: [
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