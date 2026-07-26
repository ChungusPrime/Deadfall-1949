export const Buildings: Record<string, BuildingDefinition> = {

    "Pillbox": {
        Name: "Pillbox",
        Description: "Defensive structure that provides cover and protection for infantry units.",
        SpriteFrame: 1906,
        SquadCapacity: 1,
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
        SquadCapacity: 1
    },

    "Chapel": {
        Name: "Chapel",
        Description: "Religious building for spiritual guidance and community gatherings.",
        SpriteFrame: 1915,
        SquadCapacity: 2
    },

    "Barracks": {
        Name: "Barracks",
        Description: "Training facility for military personnel.",
        SpriteFrame: 1911,
        SquadCapacity: 2
    },

    "Workshop": {
        Name: "Workshop",
        Description: "Produces materials for construction and manufacturing.",
        SpriteFrame: 90,
        SquadCapacity: 1,
        ResourceProduction: {
            "Materials": 5,
        },
    },

    "MedTent": {
        Name: "Medical Tent",
        Description: "Produces Medical supplies and heals/reinforces nearby units.",
        SpriteFrame: 70,
        SquadCapacity: 1,
        ResourceProduction: {
            "Medicine": 5,
        },
    },

    "Factory": {
        Name: "Factory",
        Description: "Produces vehicles for military operations.",
        SpriteFrame: 90,
        SquadCapacity: 1,
    },

    "CommsArray": {
        Name: "Comms Array",
        Description: "Provides communication capabilities for coordinating military operations. Allows access to Support abilities if a Radio Operator is stationed in the building.",
        SpriteFrame: 110,
        SquadCapacity: 1,
    }
    
};

export default Buildings;
