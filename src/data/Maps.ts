type MapDefinition = {
    Name: string;
    Description: string;
}

const Maps: Record<string, MapDefinition> = {

    "Map_01": {
        Name: "Sentinels Beach Landing",
        Description: `This is it, we have waited for this moment for years. Today, we take back what we have lost, we take back our home.

        Our overall objective is take back the city of Demeria, however, we must first secure several surrounding villages, before we can advanced on Demeria proper. 
        
        First, we will land our expeditionary force on an unoccupied beach, several kilometers south of Demeria, and secure the nearby village of Armire.

        We must act quickly, once the Undead have caught our scent, they will descent upon us in droves.
        
        Should we fail to secure the beach head, years of preparation will be for naught, and we will lose our chance to reclaim our home.`,
    },

    "Map_02": {
        Name: "Demeris Beach Landing",
        Description: `With Armire secure, we can now bring our full force to bear on the city of Demeria. The Undead have been pushed back, and we have a chance to reclaim our home.

        Our overall objective is take back the city of Demeria, however, we must first secure several surrounding villages, before we can advanced on Demeria proper.`,
    }

}

export default Maps;