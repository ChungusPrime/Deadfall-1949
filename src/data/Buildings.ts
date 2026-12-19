export const Buildings: Record<string, BuildingDefinition> = {

    "Pillbox": {
        Name: "Pillbox",
        Description: "Defensive structure that provides cover and protection for infantry units.",
        SpriteFrame: 1906,
        SquadCapacity: 1,
    },

    "Bridge": {
        Name: "Bridge",
        Description: "A strategic crossing that can be destroyed to block enemy movement.",
        SpriteFrame: 2627,
    },

    "CommandBunker": {
        Name: "Command Bunker",
        Description: "Central command structure for coordinating military operations.",
        SpriteFrame: 1907,
        ResourceProduction: {
            "Materials": 2,
            "Food": 2,
            'Medicine': 1,
        },
        SquadCapacity: 2
    },

    "Farm": {
        Name: "Farm",
        Description: "Produces food for the population.",
        SpriteFrame: 1913,
        SquadCapacity: 1,
        ResourceProduction: {
            "Food": 5,
        },
    },

    "Dwelling": {
        Name: "Dwelling",
        Description: "Basic residential building for housing civilians.",
        SpriteFrame: 1912,
        SquadCapacity: 1,
        Health: 500,
        Resources: {
            "Manpower": 2,
            "Materials": 100,
            "Food": 100
        }
    },

    "Chapel": {
        Name: "Chapel",
        Description: "Religious building for spiritual guidance and community gatherings.",
        SpriteFrame: 1915,
        SquadCapacity: 2,
        Resources: {
            "Manpower": 2,
            "Materials": 100,
            "Food": 100
        }
    },

    "Barracks": {
        Name: "Barracks",
        Description: "Training facility for military personnel.",
        SpriteFrame: 1911,
        SquadCapacity: 2,
        CanProduce: [
            'combat_engineer_squad',
            'pathfinder_squad',
            'rifle_squad'
        ]
    },

    "Workshop": {
        Name: "Workshop",
        Description: "Produces materials for construction and manufacturing.",
        SpriteFrame: 1908,
        SquadCapacity: 1,
        Health: 500,
        ResourceProduction: {
            "Materials": 5,
        },
    },

    "MedTent": {
        Name: "Medical Tent",
        Description: "Produces Medical supplies. Heals and revives friendly squads within 32 pixels by 1 health every 2 seconds after 5 seconds without damage.",
        SpriteFrame: 1909,
        HealingRadius: 32,
        SquadCapacity: 1,
        ResourceProduction: {
            "Medicine": 5,
        },
    },

    "Factory": {
        Name: "Factory",
        Description: "Produces vehicles for military operations.",
        SpriteFrame: 1879,
        SquadCapacity: 1,
        ResourceProduction: {
            "Materials": 10,
        },
    },

    "CommsArray": {
        Name: "Comms Array",
        Description: "Provides communication capabilities for coordinating military operations. Allows access to Support abilities if a Radio Operator is stationed in the building.",
        SpriteFrame: 2678,
        SquadCapacity: 1,
        AllowSupportAbilities: true
    }
    
};

export default Buildings;
