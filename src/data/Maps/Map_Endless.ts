import { MS_PER_IN_GAME_DAY, dedent } from "../../utils";

const Map_Endless: MapDefinition = {

        Name: "Terror From The Deep",
        Description: dedent`
            -- Objectives --
            1. Survive for as long as you can
        `,

        MaxArmyPointValue: 5000,

        Objectives: {},

        Resources: {
            "Manpower": 50,
            "Materials": 500,
            "Fuel": 500,
            "Food": 1000,
            "Medicine": 250
        },

        StartingTime: { Hour: 9, Minute: 0 },

        Timeline: []

};

export default Map_Endless;