const prisma = require('../prismaClient');
const mlService = require('./mlService');
const { PROGRESSION_LEVELS } = require('../config/progression');
const marketService = require('./marketService');

const BUILDING_STATS = {
  // Residential
  'Small House': { cost: 50000, popCapacity: 10, jobs: 0, maintenance: 100, type: 'residential', color: '#10b981', icon: '🏠' , size: { x: 1, z: 1 } },
  'Suburban House': { cost: 100000, popCapacity: 25, jobs: 0, maintenance: 250, type: 'residential', color: '#10b981', icon: '🏡' , size: { x: 2, z: 2 } },
  'Townhouse': { cost: 250000, popCapacity: 80, jobs: 0, maintenance: 600, type: 'residential', color: '#10b981', icon: '🏘️' , size: { x: 2, z: 1 } },
  'Low-Rise Apartment': { cost: 500000, popCapacity: 200, jobs: 5, maintenance: 1200, type: 'residential', color: '#10b981', icon: '🏢' , size: { x: 2, z: 2 } },
  'High-Rise Apartment': { cost: 1500000, popCapacity: 800, jobs: 15, maintenance: 3500, type: 'residential', color: '#10b981', icon: '🏙️' , size: { x: 2, z: 2 } },
  'Luxury Condos': { cost: 3000000, popCapacity: 500, jobs: 50, maintenance: 8000, type: 'residential', color: '#10b981', icon: '🏨' , size: { x: 3, z: 3 } },
  'Eco-Village': { cost: 1200000, popCapacity: 150, jobs: 10, maintenance: 500, type: 'residential', color: '#10b981', icon: '🌳' , size: { x: 2, z: 2 } },
  'Mansion': { cost: 800000, popCapacity: 8, jobs: 2, maintenance: 2000, type: 'residential', color: '#10b981', icon: '🏰' , size: { x: 2, z: 2 } },
  
  // Commercial
  'Corner Store': { cost: 80000, popCapacity: 0, jobs: 10, maintenance: 300, type: 'commercial', color: '#3b82f6', icon: '🏪' , size: { x: 1, z: 1 } },
  'Fast Food': { cost: 150000, popCapacity: 0, jobs: 25, maintenance: 600, type: 'commercial', color: '#3b82f6', icon: '🍔' , size: { x: 2, z: 2 } },
  'Supermarket': { cost: 400000, popCapacity: 0, jobs: 80, maintenance: 1500, type: 'commercial', color: '#3b82f6', icon: '🛒' , size: { x: 3, z: 2 } },
  'Shopping Mall': { cost: 2000000, popCapacity: 0, jobs: 400, maintenance: 8000, type: 'commercial', color: '#3b82f6', icon: '🛍️' , size: { x: 4, z: 3 } },
  'Small Office': { cost: 300000, popCapacity: 0, jobs: 50, maintenance: 800, type: 'commercial', color: '#3b82f6', icon: '💼' , size: { x: 2, z: 2 } },
  'Office Tower': { cost: 2500000, popCapacity: 0, jobs: 600, maintenance: 6000, type: 'commercial', color: '#3b82f6', icon: '🏢' , size: { x: 2, z: 2 } },
  'Tech Startup': { cost: 800000, popCapacity: 0, jobs: 100, maintenance: 2000, type: 'commercial', color: '#3b82f6', icon: '💻' , size: { x: 2, z: 2 } },
  'Luxury Hotel': { cost: 4000000, popCapacity: 0, jobs: 300, maintenance: 15000, type: 'commercial', color: '#3b82f6', icon: '🏩' , size: { x: 3, z: 3 } },
  'Movie Theater': { cost: 1200000, popCapacity: 0, jobs: 100, maintenance: 4000, type: 'commercial', color: '#3b82f6', icon: '🎬' , size: { x: 2, z: 2 } },
  'Restaurant': { cost: 250000, popCapacity: 0, jobs: 30, maintenance: 1000, type: 'commercial', color: '#3b82f6', icon: '🍽️' , size: { x: 2, z: 2 } },

  // Industrial & Agricultural
  'Small Farm': { cost: 100000, popCapacity: 0, jobs: 10, maintenance: 200, type: 'agricultural', color: '#f59e0b', icon: '🌾' , size: { x: 2, z: 2 }, produces: { food: 500 } },
  'Large Farm': { cost: 500000, popCapacity: 0, jobs: 50, maintenance: 1000, type: 'agricultural', color: '#f59e0b', icon: '🚜' , size: { x: 3, z: 3 }, produces: { food: 3000 } },
  'Livestock Farm': { cost: 400000, popCapacity: 0, jobs: 40, maintenance: 1200, type: 'agricultural', color: '#f59e0b', icon: '🐄' , size: { x: 2, z: 2 }, produces: { food: 2000 } },
  'Small Factory': { cost: 300000, popCapacity: 0, jobs: 80, maintenance: 1000, type: 'industrial', color: '#f59e0b', icon: '🏭' , size: { x: 2, z: 2 }, consumes: { energy: 100 }, produces: { concrete: 500 } },
  'Heavy Industry': { cost: 1500000, popCapacity: 0, jobs: 400, maintenance: 5000, type: 'industrial', color: '#f59e0b', icon: '⚒️' , size: { x: 4, z: 4 }, consumes: { energy: 1000 }, produces: { steel: 2000 } },
  'Tech Manufacturer': { cost: 3000000, popCapacity: 0, jobs: 500, maintenance: 8000, type: 'industrial', color: '#f59e0b', icon: '🔋' , size: { x: 2, z: 2 }, consumes: { energy: 2000, steel: 500, 'rare earths': 50 }, produces: { electronics: 1000 } },
  'Warehouse': { cost: 400000, popCapacity: 0, jobs: 40, maintenance: 1500, type: 'industrial', color: '#f59e0b', icon: '📦' , size: { x: 2, z: 2 }, consumes: { energy: 50 }, produces: { machinery: 200 } },
  'Oil Refinery': { cost: 5000000, popCapacity: 0, jobs: 300, maintenance: 20000, type: 'industrial', color: '#f59e0b', icon: '🛢️' , size: { x: 4, z: 4 }, consumes: { energy: 5000 }, produces: { oil: 5000, gas: 2000 } },
  'Pharmaceutical Lab': { cost: 2000000, popCapacity: 0, jobs: 200, maintenance: 10000, type: 'industrial', color: '#f59e0b', icon: '💊', size: { x: 3, z: 3 }, consumes: { energy: 1000, water: 500 }, produces: { medicine: 1000 } },
  'Jewelry Workshop': { cost: 800000, popCapacity: 0, jobs: 100, maintenance: 5000, type: 'industrial', color: '#f59e0b', icon: '💎', size: { x: 2, z: 2 }, consumes: { energy: 500, 'rare earths': 10 }, produces: { 'luxury goods': 50 } },

  // Civic & Educational
  'Small Clinic': { cost: 200000, popCapacity: 0, jobs: 20, maintenance: 1000, type: 'civic', color: '#ec4899', icon: '🩺' , size: { x: 1, z: 1 } },
  'General Hospital': { cost: 1500000, popCapacity: 0, jobs: 200, maintenance: 8000, type: 'civic', color: '#ec4899', icon: '🏥' , size: { x: 3, z: 3 } },
  'Primary School': { cost: 300000, popCapacity: 0, jobs: 40, maintenance: 1500, type: 'civic', color: '#ec4899', icon: '🏫' , size: { x: 2, z: 2 } },
  'High School': { cost: 800000, popCapacity: 0, jobs: 100, maintenance: 4000, type: 'civic', color: '#ec4899', icon: '🎒' , size: { x: 2, z: 2 } },
  'University': { cost: 3000000, popCapacity: 0, jobs: 300, maintenance: 15000, type: 'civic', color: '#ec4899', icon: '🎓' , size: { x: 4, z: 3 } },
  'Police Station': { cost: 600000, popCapacity: 0, jobs: 60, maintenance: 3000, type: 'civic', color: '#ec4899', icon: '🚓' , size: { x: 2, z: 2 } },
  'Fire Station': { cost: 500000, popCapacity: 0, jobs: 50, maintenance: 2500, type: 'civic', color: '#ec4899', icon: '🚒' , size: { x: 2, z: 2 } },
  'City Hall': { cost: 2000000, popCapacity: 0, jobs: 150, maintenance: 5000, type: 'civic', color: '#ec4899', icon: '🏛️' , size: { x: 3, z: 2 } },
  'Library': { cost: 400000, popCapacity: 0, jobs: 30, maintenance: 1200, type: 'civic', color: '#ec4899', icon: '📚' , size: { x: 2, z: 2 } },
  'Museum': { cost: 1200000, popCapacity: 0, jobs: 80, maintenance: 5000, type: 'civic', color: '#ec4899', icon: '🏺' , size: { x: 2, z: 2 } },

  // Infrastructure & Transport
  'Gas Power Plant': { cost: 1000000, popCapacity: 0, jobs: 100, maintenance: 4000, type: 'infrastructure', color: '#8b5cf6', icon: '🏭' , size: { x: 3, z: 3 }, consumes: { gas: 500 }, produces: { energy: 5000 } },
  'Solar Plant': { cost: 2000000, popCapacity: 0, jobs: 40, maintenance: 1000, type: 'infrastructure', color: '#8b5cf6', icon: '☀️' , size: { x: 4, z: 4 }, produces: { energy: 3000 } },
  'Nuclear Plant': { cost: 8000000, popCapacity: 0, jobs: 300, maintenance: 15000, type: 'infrastructure', color: '#8b5cf6', icon: '☢️' , size: { x: 4, z: 4 }, consumes: { water: 500, 'rare earths': 5 }, produces: { energy: 20000 } },
  'Water Treatment': { cost: 800000, popCapacity: 0, jobs: 40, maintenance: 2500, type: 'infrastructure', color: '#8b5cf6', icon: '💧' , size: { x: 2, z: 2 }, produces: { water: 5000 } },
  'Waste Management': { cost: 600000, popCapacity: 0, jobs: 50, maintenance: 3000, type: 'infrastructure', color: '#8b5cf6', icon: '🗑️' , size: { x: 2, z: 2 } },
  'Bus Station': { cost: 400000, popCapacity: 0, jobs: 60, maintenance: 2000, type: 'transport', color: '#8b5cf6', icon: '🚌' , size: { x: 2, z: 2 } },
  'Metro Station': { cost: 1500000, popCapacity: 0, jobs: 80, maintenance: 5000, type: 'transport', color: '#8b5cf6', icon: '🚇' , size: { x: 2, z: 2 } },
  'Train Station': { cost: 2500000, popCapacity: 0, jobs: 120, maintenance: 8000, type: 'transport', color: '#8b5cf6', icon: '🚆' , size: { x: 2, z: 2 } },
  'Small Airport': { cost: 5000000, popCapacity: 0, jobs: 400, maintenance: 20000, type: 'transport', color: '#8b5cf6', icon: '🛩️' , size: { x: 6, z: 4 } },
  'International Airport': { cost: 15000000, popCapacity: 0, jobs: 1500, maintenance: 80000, type: 'transport', color: '#8b5cf6', icon: '✈️' , size: { x: 8, z: 6 } },
};

// Map unlock levels to buildings dynamically
PROGRESSION_LEVELS.forEach(lvl => {
  lvl.unlocks.buildings.forEach(bName => {
    if (BUILDING_STATS[bName]) {
      BUILDING_STATS[bName].unlockLevel = lvl.level;
    }
  });
});

const calculateLevel = (xp) => {
  let level = 1;
  let currentTierXP = 1000;
  let cumulativeRequired = currentTierXP;
  while (xp >= cumulativeRequired) {
    level++;
    currentTierXP = Math.floor(currentTierXP * 2.5);
    cumulativeRequired += currentTierXP;
  }
  return level;
};

const TICK_RATE_MS = 10000; // 10 seconds for MVP real-time testing (normally 60000)

class SimulationService {
  constructor(io) {
    this.io = io;
    this.intervalId = null;
  }

  start() {
    if (this.intervalId) return;
    console.log(`Starting simulation engine... Tick rate: ${TICK_RATE_MS}ms`);
    this.intervalId = setInterval(() => this.tick(), TICK_RATE_MS);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  async tick() {
    console.log(`[SIMULATION TICK] Processing month...`);
    try {
      const countries = await prisma.country.findMany({
        include: { buildings: true, roadNodes: true }
      });

      let globalDemands = {};
      let globalSupplies = {};

      for (const country of countries) {
        let totalJobs = 0;
        let totalHousing = 0;
        let totalMaintenance = 0;
        
        let dailyProduction = {};
        let dailyConsumption = { food: 0, water: 0, energy: 0 };
        
        let currentPopulation = country.population || 50000;
        
        // Base population consumption: 1 food & 1 water per 10 citizens
        dailyConsumption.food += Math.floor(currentPopulation / 10);
        dailyConsumption.water += Math.floor(currentPopulation / 10);
        
        let totalPollution = 0;
        let transportEfficiency = 100;

        const activeBuildings = country.buildings.filter(b => b.status === 'Active');
        
        if (activeBuildings.length > 0) {
            const roadCount = country.roadNodes?.length || 0;
            const ratio = roadCount / activeBuildings.length;
            transportEfficiency = Math.max(10, Math.min(100, Math.floor(ratio * 50))); // Needs 2 roads per building for 100% efficiency
        }
        
        activeBuildings.forEach(b => {
          const stats = BUILDING_STATS[b.type];
          if (stats) {
            const lvlMult = 1 + ((b.level || 1) - 1) * 0.5; // Level 2 = 1.5x, etc.
            
            totalJobs += Math.floor(stats.jobs * lvlMult);
            totalHousing += Math.floor(stats.popCapacity * lvlMult);
            totalMaintenance += Math.floor(stats.maintenance * lvlMult);
            
            if (stats.produces) {
              Object.keys(stats.produces).forEach(res => {
                dailyProduction[res] = (dailyProduction[res] || 0) + Math.floor(stats.produces[res] * lvlMult);
              });
            }
            if (stats.consumes) {
              Object.keys(stats.consumes).forEach(res => {
                dailyConsumption[res] = (dailyConsumption[res] || 0) + Math.floor(stats.consumes[res] * lvlMult);
              });
            }
            
            if (stats.type === 'residential') {
                dailyConsumption.food = (dailyConsumption.food || 0) + Math.floor(2 * lvlMult);
                dailyConsumption.water = (dailyConsumption.water || 0) + Math.floor(2 * lvlMult);
                dailyConsumption.energy = (dailyConsumption.energy || 0) + Math.floor(5 * lvlMult);
            }
            if (stats.type === 'commercial') {
                dailyConsumption.energy = (dailyConsumption.energy || 0) + Math.floor(15 * lvlMult);
            }
            if (stats.type === 'industrial') {
                totalPollution += Math.floor(10 * lvlMult);
            }
          }
        });

        // 1. Calculate Tax Revenue using ML Model and Transport Efficiency
        const basePotentialTax = totalJobs * 1000 * (transportEfficiency / 100);
        
        // Parse policies safely
        let activePolicies = [];
        let budgets = { infrastructure: 45, healthcare: 25, education: 20, defense: 10 };
        let crises = [];
        try { activePolicies = typeof country.activePolicies === 'string' ? JSON.parse(country.activePolicies) : (country.activePolicies || []); } catch(e) {}
        try { if (country.budgets) { budgets = typeof country.budgets === 'string' ? JSON.parse(country.budgets) : country.budgets; } } catch(e) {}
        try { crises = typeof country.crises === 'string' ? JSON.parse(country.crises) : (country.crises || []); } catch(e) {}

        const mlPrediction = mlService.predictEconomy(country.taxRate, activePolicies, country.satisfaction);
        let taxRevenue = basePotentialTax * mlPrediction.revenueMultiplier;
        if (isNaN(taxRevenue)) taxRevenue = basePotentialTax * 0.5;

        // Apply crisis penalties
        if (crises.includes('Economic Recession')) taxRevenue *= 0.5;

        // 2. Update Treasury
        // Each budget point costs money based on population
        const budgetCost = (budgets.infrastructure + budgets.healthcare + budgets.education + budgets.defense) * (country.population / 100);
        let netIncome = taxRevenue - totalMaintenance - budgetCost;
        let newTreasury = country.treasury + netIncome;
        if (isNaN(newTreasury)) newTreasury = country.treasury || 1000000;
        
        // Enforce Minimum Treasury
        if (newTreasury < 1000000) newTreasury = 1000000;
        
        // Map CTK with Treasury
        const newCtkBalance = newTreasury;

        let inventory = {};
        try { inventory = typeof country.inventory === 'string' ? JSON.parse(country.inventory) : (country.inventory || {}); } catch(e) {}
        
        // Ensure backwards compatibility with old food/water/energy columns
        inventory.food = (inventory.food || 0) + (country.food || 0);
        inventory.water = (inventory.water || 0) + (country.water || 0);
        inventory.energy = (inventory.energy || 0) + (country.energy || 0);
        
        let hasFoodShortage = false;
        let hasEnergyShortage = false;

        // Apply Production
        Object.keys(dailyProduction).forEach(res => {
          inventory[res] = (inventory[res] || 0) + dailyProduction[res];
        });

        // Apply Consumption
        Object.keys(dailyConsumption).forEach(res => {
          inventory[res] = (inventory[res] || 0) - dailyConsumption[res];
          if (inventory[res] < 0) {
            inventory[res] = 0;
            if (res === 'food' || res === 'water') hasFoodShortage = true;
            if (res === 'energy') hasEnergyShortage = true;
          }
        });
        
        // 3. Population & Satisfaction Growth
        let satDelta = isNaN(mlPrediction.satisfactionDelta) ? 0 : mlPrediction.satisfactionDelta;
        
        // Budgets affect satisfaction
        if (budgets.healthcare > 30) satDelta += 2;
        if (budgets.education > 25) satDelta += 2;
        if (budgets.infrastructure < 20) satDelta -= 3;
        
        // Shortage Penalties
        if (hasFoodShortage) satDelta -= 15;
        if (hasEnergyShortage) satDelta -= 5;
        
        // Pollution Penalty
        if (totalPollution > 100) {
           satDelta -= (totalPollution / 50); // Every 50 pollution reduces happiness by 1
        }
        
        let newSatisfaction = Math.min(Math.max((country.satisfaction || 50) + satDelta, 0), 100);
        let newPopulation = country.population || 50000;
        
        if (hasFoodShortage) {
          // Emigration and death due to starvation
          newPopulation = Math.max(Math.ceil(newPopulation * 0.95), 0);
        } else if (newPopulation < totalHousing && newSatisfaction > 40) {
          // Healthcare budget speeds up population growth
          const growthFactor = (newSatisfaction / 1000) * (1 + budgets.healthcare / 100);
          const growth = Math.ceil((totalHousing - newPopulation) * growthFactor);
          newPopulation += growth;
        } else if (newSatisfaction < 20) {
          // Emigration due to poor conditions
          newPopulation = Math.max(Math.ceil(newPopulation * 0.98), 0);
        }

        // Calculate Unemployment and Inflation
        let workforce = Math.floor(newPopulation * 0.6); // 60% are working age
        let unemployment = 0;
        if (workforce > totalJobs) {
          unemployment = ((workforce - totalJobs) / workforce) * 100;
        }
        
        let inflation = 2.5 + (netIncome > 0 ? (netIncome / 1000000) : 0);
        if (hasFoodShortage) inflation += 5.0; // Shortages cause inflation

        // 4. Crisis Evaluation
        if (hasFoodShortage && !crises.includes('Food Shortage')) crises.push('Food Shortage');
        if (!hasFoodShortage && crises.includes('Food Shortage')) crises = crises.filter(c => c !== 'Food Shortage');
        
        if (unemployment > 15 && !crises.includes('High Unemployment')) crises.push('High Unemployment');
        if (unemployment < 10 && crises.includes('High Unemployment')) crises = crises.filter(c => c !== 'High Unemployment');
        
        if (inflation > 10 && !crises.includes('Hyperinflation')) crises.push('Hyperinflation');
        if (inflation < 5 && crises.includes('Hyperinflation')) crises = crises.filter(c => c !== 'Hyperinflation');

        // 5. Calculate XP and Level Up for Domains
        
        // City XP: Gain from population milestones and active buildings
        let cityXpGain = Math.floor(newPopulation / 500) + (activeBuildings.length * 2);
        let newCityXp = (country.cityXp || 0) + cityXpGain;
        let newCityLevel = calculateLevel(newCityXp);

        // Economic XP: Gain from positive net income and low unemployment
        let economicXpGain = 0;
        if (netIncome > 0) economicXpGain += Math.floor(netIncome / 50000);
        if (unemployment < 5) economicXpGain += 10;
        let newEconomicXp = (country.economicXp || 0) + economicXpGain;
        let newEconomicLevel = calculateLevel(newEconomicXp);

        // Total XP is a sum for legacy
        let newXP = newCityXp + newEconomicXp + (country.techXp || 0) + (country.diplomacyXp || 0);
        let newLevel = Math.floor((newCityLevel + newEconomicLevel + (country.techLevel || 1) + (country.diplomacyLevel || 1)) / 4);

        if (newLevel > (country.level || 1)) {
          console.log(`🎉 COUNTRY OVERALL LEVEL UP: ${country.name} reached Level ${newLevel}!`);
          this.io.emit('notification', { teamId: country.teamId, message: `Your nation reached Level ${newLevel}!`, type: 'SUCCESS' });
        }
        
        // Notify about Crises
        crises.forEach(c => {
          if (!country.crises?.includes(c)) {
            this.io.emit('notification', { teamId: country.teamId, message: `CRISIS DETECTED: ${c}`, type: 'ERROR' });
          }
        });

        // 6. Update Database
        const updatedCountry = await prisma.country.update({
          where: { id: country.id },
          data: {
            treasury: newTreasury,
            ctkBalance: newCtkBalance,
            population: newPopulation,
            satisfaction: newSatisfaction,
            xp: newXP,
            level: newLevel,
            cityXp: newCityXp,
            cityLevel: newCityLevel,
            economicXp: newEconomicXp,
            economicLevel: newEconomicLevel,
            unemployment: unemployment,
            inflation: inflation,
            taxRevenue: taxRevenue,
            crises: JSON.stringify(crises),
            inventory: inventory,
            dailyProduction: dailyProduction,
            dailyConsumption: dailyConsumption,
            // Pack expenses into a JSON field for the frontend Economy Ledger
            activeTreaties: JSON.stringify({
              maintenance: totalMaintenance,
              budget: budgetCost,
              net: netIncome
            }),
            pollution: totalPollution,
            transportEfficiency: transportEfficiency,
            // Clear out legacy columns to avoid double-counting
            food: 0,
            water: 0,
            energy: 0
          },
          include: {
            buildings: true
          }
        });

        // 7. Emit state update to the specific team's channel
        this.io.emit(`state_update_${country.teamId}`, updatedCountry);
        
        // Broadcast to admin dashboard
        this.io.emit('admin_tick', { countryId: country.id, newTreasury, newPopulation, newSatisfaction, newLevel, crises });
        
        console.log(`Updated Country [${country.name}]: +$${netIncome.toFixed(2)} net income, Pop: ${newPopulation}, City Lvl: ${newCityLevel}, Econ Lvl: ${newEconomicLevel}`);
        
        // Accumulate market demands/supplies
        Object.keys(dailyConsumption).forEach(res => {
          globalDemands[res] = (globalDemands[res] || 0) + dailyConsumption[res];
        });
        Object.keys(dailyProduction).forEach(res => {
          globalSupplies[res] = (globalSupplies[res] || 0) + dailyProduction[res];
        });
      }

      // 8. Update Global Market Prices
      await marketService.updateMarketPrices(globalDemands, globalSupplies);
      
    } catch (error) {
      console.error('Error during simulation tick:', error);
    }
  }
}

module.exports = {
  SimulationService,
  BUILDING_STATS
};
