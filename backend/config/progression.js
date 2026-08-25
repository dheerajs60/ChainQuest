const PROGRESSION_LEVELS = [
  {
    level: 1,
    title: 'Settlement',
    requiredXP: 0,
    unlocks: {
      buildings: ['Small House', 'Corner Store', 'Small Clinic', 'Small Farm'],
      policies: ['basic_tax'],
      market: ['food', 'water', 'materials']
    }
  },
  {
    level: 2,
    title: 'Village',
    requiredXP: 1000,
    unlocks: {
      buildings: ['Suburban House', 'Fast Food', 'Primary School', 'Bus Station'],
      policies: ['education_funding'],
      market: ['energy', 'wood', 'stone']
    }
  },
  {
    level: 3,
    title: 'Town',
    requiredXP: 5000,
    unlocks: {
      buildings: ['Townhouse', 'Supermarket', 'Small Factory', 'Water Treatment', 'Police Station'],
      policies: ['healthcare_funding', 'subsidies'],
      market: ['iron', 'coal', 'meat']
    }
  },
  {
    level: 4,
    title: 'City',
    requiredXP: 15000,
    unlocks: {
      buildings: ['Low-Rise Apartment', 'Small Office', 'Large Farm', 'Library', 'Waste Management'],
      policies: ['corporate_tax'],
      market: ['steel', 'concrete', 'glass']
    }
  },
  {
    level: 5,
    title: 'Developed City',
    requiredXP: 35000,
    unlocks: {
      buildings: ['High-Rise Apartment', 'Shopping Mall', 'General Hospital', 'Coal Power Plant', 'Train Station'],
      policies: ['trade_policy', 'environmental_regulation'],
      market: ['oil', 'chemicals', 'machinery']
    }
  },
  {
    level: 6,
    title: 'Major City',
    requiredXP: 80000,
    unlocks: {
      buildings: ['Office Tower', 'High School', 'Tech Startup', 'Solar Plant', 'Metro Station'],
      policies: ['research_grants', 'export_incentives'],
      market: ['electronics', 'lithium', 'natural_gas']
    }
  },
  {
    level: 7,
    title: 'Metropolitan',
    requiredXP: 15000,
    unlocks: {
      buildings: ['Luxury Condos', 'Luxury Hotel', 'University', 'Museum', 'Tech Manufacturer'],
      policies: ['economic_stimulus', 'interest_rate_policy'],
      market: ['rare_earths', 'advanced_components']
    }
  },
  {
    level: 8,
    title: 'Advanced Nation',
    requiredXP: 300000,
    unlocks: {
      buildings: ['Eco-Village', 'City Hall', 'Small Airport', 'Nuclear Plant'],
      policies: ['foreign_investment', 'technology_policy'],
      market: ['semiconductors', 'batteries']
    }
  },
  {
    level: 9,
    title: 'Global Power',
    requiredXP: 600000,
    unlocks: {
      buildings: ['Mansion', 'Oil Refinery', 'Heavy Industry'],
      policies: ['trade_agreements', 'economic_alliances'],
      market: ['ai_hardware', 'robotics']
    }
  },
  {
    level: 10,
    title: 'Technological Power',
    requiredXP: 1000000,
    unlocks: {
      buildings: ['International Airport'],
      policies: ['international_investment', 'global_infrastructure'],
      market: ['space_technology', 'mega_projects']
    }
  }
];

function getLevelData(levelIndex) {
  return PROGRESSION_LEVELS.find(l => l.level === levelIndex) || PROGRESSION_LEVELS[PROGRESSION_LEVELS.length - 1];
}

function calculateUnlocks(currentLevel) {
  const unlocks = { buildings: [], policies: [], market: [] };
  PROGRESSION_LEVELS.forEach(l => {
    if (l.level <= currentLevel) {
      unlocks.buildings.push(...l.unlocks.buildings);
      unlocks.policies.push(...l.unlocks.policies);
      unlocks.market.push(...l.unlocks.market);
    }
  });
  return unlocks;
}

module.exports = {
  PROGRESSION_LEVELS,
  getLevelData,
  calculateUnlocks
};
