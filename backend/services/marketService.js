const prisma = require('../prismaClient');

const INITIAL_RESOURCES = [
  { name: 'Food', price: 10.0, stock: 1000000 },
  { name: 'Water', price: 5.0, stock: 1000000 },
  { name: 'Energy', price: 15.0, stock: 500000 },
  { name: 'Steel', price: 120.0, stock: 50000 },
  { name: 'Concrete', price: 50.0, stock: 100000 },
  { name: 'Oil', price: 80.0, stock: 80000 },
  { name: 'Gas', price: 60.0, stock: 90000 },
  { name: 'Electronics', price: 500.0, stock: 10000 },
  { name: 'Machinery', price: 800.0, stock: 5000 },
  { name: 'Medicine', price: 200.0, stock: 20000 },
  { name: 'Rare Earths', price: 1500.0, stock: 2000 },
  { name: 'Luxury Goods', price: 2500.0, stock: 1000 }
];

async function initializeMarket() {
  const count = await prisma.marketResource.count();
  if (count === 0) {
    console.log("Initializing Global Market...");
    for (const res of INITIAL_RESOURCES) {
      await prisma.marketResource.create({
        data: {
          name: res.name.toLowerCase(),
          stock: res.stock,
          globalDemand: 100,
          globalSupply: 100,
          currentPrice: res.price,
          priceTrend: 0.0
        }
      });
    }
  }
}

async function updateMarketPrices(countryDemands, countrySupplies) {
  const resources = await prisma.marketResource.findMany();
  
  for (const res of resources) {
    let tickDemand = countryDemands[res.name] || 0;
    let tickSupply = countrySupplies[res.name] || 0;
    
    // Add baseline noise to prevent zero division and keep market active
    tickDemand += res.globalDemand * 0.05;
    tickSupply += res.globalSupply * 0.05;

    // Price adjustment algorithm
    // If Demand > Supply -> Price goes up.
    // If Supply > Demand -> Price goes down.
    const ratio = tickDemand / Math.max(tickSupply, 1);
    
    let priceMultiplier = 1.0;
    if (ratio > 1.2) priceMultiplier = 1.05; // Max 5% increase per tick
    else if (ratio > 1.05) priceMultiplier = 1.02;
    else if (ratio < 0.8) priceMultiplier = 0.95; // Max 5% decrease per tick
    else if (ratio < 0.95) priceMultiplier = 0.98;

    let newPrice = res.currentPrice * priceMultiplier;
    
    // Limits
    const baseline = INITIAL_RESOURCES.find(r => r.name.toLowerCase() === res.name)?.price || 100;
    newPrice = Math.max(newPrice, baseline * 0.1); // Floor: 10% of baseline
    newPrice = Math.min(newPrice, baseline * 10.0); // Ceiling: 10x of baseline
    
    const priceTrend = ((newPrice - res.currentPrice) / res.currentPrice) * 100;

    await prisma.marketResource.update({
      where: { id: res.id },
      data: {
        globalDemand: res.globalDemand * 0.9 + tickDemand * 0.1, // Moving average
        globalSupply: res.globalSupply * 0.9 + tickSupply * 0.1,
        currentPrice: newPrice,
        priceTrend: priceTrend,
        stock: { increment: tickSupply - tickDemand }
      }
    });
  }
}

module.exports = {
  initializeMarket,
  updateMarketPrices
};
