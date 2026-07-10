const Maps: Record<string, MapDefinition> = {

    "Map_01": {
        Name: "Sentinels Beach Landing",
        Description: `This is it, we have waited for this moment for years. Today, we take back what we have lost, we take back our home.\n
Our first objective is take back the city of Demeria, however, we must first secure several surrounding towns and villages, before we can advance on Demeria proper.\n
Firstly, the 53rd Expeditionary Force will land on Sentinel's Beach, several kilometers south of Demeria, and secure the nearby village of Armire, giving our main force a foothold.\n
We must act quickly, once the Undead have caught our scent, they will descend upon us in droves.\n
Should we fail to secure the beach head, years of preparation will be for naught, and we will lose our chance to reclaim our home.\n
-- Objectives --\n
1. Survive for 10 days\n
2. Hold Armire Chapel for at least 5 days (Medium Difficulty)\n
3. Stockpile 10000 units of food (Hard Difficulty)\n
`,
        MaxArmyPointValue: 1000,
    },

    "Map_02": {
        Name: "Demeris Beach Landing",
        Description: `With Armire secure, and the beachhead established, we can now bring our full force to bear on the city of Demeria. 
        The Undead have been pushed back, and we have a chance to reclaim our home.`,
        MaxArmyPointValue: 1500,
    }

}

export default Maps;