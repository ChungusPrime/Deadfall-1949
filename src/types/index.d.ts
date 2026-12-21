type AbilityDefinition = {
    Name: string;
    Description: string;
    Cooldown: number;
    Targeting?: "Point" | "Line" | "Radius";
    Radius?: number;
    Length?: number;
    Staggered?: boolean;
    Iterations?: number;
    IterationDelay?: number;
    ImpactRadius?: number;
}

type SupportAbilityTargetArea =
    | { Targeting: "Point"; Center: WorldPosition }
    | { Targeting: "Radius"; Center: WorldPosition; Radius: number }
    | { Targeting: "Line"; Center: WorldPosition; Start: WorldPosition; End: WorldPosition; Length: number; Rotation: number };

//* Defines the structure of a squad definition, including its name, base units, movement speed, type, and various skills. */
type SquadDefinition = {
    //* The name of the squad */
    Name: string;
    //* The base units that make up the squad */
    BaseUnits: string[];
    //* The movement speed of the squad */
    MoveSpeed?: number;
    //* The type of the squad, which can be Infantry, Vehicle, or Artillery */
    Type?: "Infantry" | "Vehicle" | "Artillery";
    //* The scavenging skill of the squad, which affects its ability to find resources */
    ScavengingSkill?: number;
    //* The building skill of the squad, which affects its ability to construct buildings */
    BuildingSkill?: number;
    //* The production skill of the squad, which affects its ability to produce units or resources */
    ProductionSkill?: number;
    //* The deployment time of the squad, which affects how long it takes to deploy the squad */
    DeploymentTime?: number;
    //* The vision range of the squad, which affects how far it can see on the map */
    VisionRange?: number;
    //* A description of the squad, which provides additional information about its role and capabilities */
    Description?: string;
    //* The production cost of the squad, which defines the resources required to produce it */
    ProductionCost?: { [key: string]: number }[];
}

type ObjectivesList = {
    [id: string]: {
        Main: boolean;
        ID: string;
        Description: string;
        Progress: number;
        Target: number;
        BuildingID?: string;
        Completed: boolean;
        surviveGameTime?: boolean;
        BuildingObjType?: "Hold" | "Destroy";
        ObjectID?: string;
        Resource?: string;
        ResearchPointReward?: number;
    }
};

type BuildingDefinition = {
    Name: string;
    Description: string;
    SpriteFrame: number;
    ResourceProduction?: {
        [key: string]: number;
    }
    Resources?: {
        [key: string]: number;
    }
    Health?: number;
    SquadCapacity?: number;
    CanProduce?: string[];
    AllowSupportAbilities?: boolean;
    HealingRadius?: number;
}

type MapDefinition = {
    Name: string;
    Description: string;
    MaxArmyPointValue?: number;
    Objectives: ObjectivesList;
    Resources?: {
        "Manpower": number;
        "Materials": number;
        "Fuel": number;
        "Food": number;
        "Medicine": number;
    }
    StartingTime?: { Hour: number, Minute: number };
    Timeline?: {
        Day: number;
        Hour: number;
        Minute: number;
        SpawnEnemyUnits?: { Quantity: number; UnitType: string; }[];
    }[];
}

/** Represents a research item. */
type ResearchItem = {
    /** The name of the research item */
    Name: string;
    /** A description of the research item */
    Description: string;
    /** The research point cost of the research item */
    Cost: number;
    /** The army point value of the research item, used for calculating the total army point value of a player's army */
    PointValue: number;
    /** The related squad that this research item unlocks or upgrades, if applicable */
    RelatedSquad?: string;
    /** The related ability that this research item unlocks or upgrades, if applicable */
    RelatedAbility?: string;
    TreePosition?: { x: number, y: number }; // Optional property to define the position of the research item in a research tree
    Prerequisites: string[]; // Optional property to define the prerequisites for unlocking this research item
    DefaultUnlocked?: boolean; // Optional property to define if the research item is unlocked by default
}

/** Represents a unit definition. */
type UnitDefinition = {
    /** The name of the unit */
    Name: string;
    /** The maximum base health of the unit */
    Health: number;
    /** An array of weapons the unit is equipped with */
    Weapon: string[];
    /** The unit's resistance to bullet attacks */
    Bullet_Res: number;
    /** The unit's resistance to explosive (Area of effect) attacks */
    Explosive_Res: number;
    /** The unit's resistance to hazardous conditions such as fire and toxins */
    Hazard_Res: number;
    /** The unit's skill with its weapons (Increases hit chance and reduces cooldown within random floor/ceil) */
    Weapon_Skill: number;
    /** The minimum chance for this unit to hit before Weapon_Skill is applied */
    BaseAccuracyModifier?: number;
    /** The sprite frame index for the unit's visual representation */
    SpriteFrame?: number;
    /** The healing radius for units that can heal */
    HealingRadius?: number;
    /** The animation key for the unit's movement animation */
    MoveAnim?: string;
    /** The movement speed of an independent unit */
    MoveSpeed?: number;
}

type WeaponDefinition = {
    Name: string;
    Damage: number;
    Range: number;
    Cooldown: number;
    ShotsPerAttack?: number;
    ShotDelay?: number;
    DamageRadius?: number;
    Description?: string;
    ProjectileSpriteKey: string;
    SoundKeys: string[];
}

type BasePlayerSaveDataType = {
    Progress: {
        [mapName: string]: {
            completed: boolean;
            completedHighestDifficulty: number | null;
        }
    };
    ResearchPoints: number;
    Research: {
        [researchKey: string]: {
            unlocked: boolean;
            assigned: boolean;
        }
    };
    Options: {
        'MusicVolume': number;
        'SFXVolume': number;
        'VoiceVolume': number;
        'FriendlyUnitsAlwaysOutline': boolean;
        'EnemyUnitsAlwaysOutline': boolean;
    };
}

type EasyStarPathArray = {
    x: number;
    y: number;
}[];

type WorldPosition = {
    x: number;
    y: number;
};

type SquadCommand =
    | { type: 'Move'; destination: WorldPosition }
    | { type: 'OccupyBuilding'; destination: WorldPosition; buildingID: string };
    

type SquadOrder =
    | { type: 'Idle'; path: null }
    | { type: 'Move'; destination: WorldPosition; path: EasyStarPathArray }
    | { type: 'OccupyBuilding'; destination: WorldPosition; buildingID: string; path: EasyStarPathArray };
