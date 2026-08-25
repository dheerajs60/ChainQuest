const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

// Fake market data that fluctuates
let marketPrices = {
  materials: { price: 450, trend: 'up', change: '+2.4%' },
  food: { price: 120, trend: 'down', change: '-1.1%' },
  energy: { price: 890, trend: 'up', change: '+5.7%' },
  water: { price: 45, trend: 'down', change: '-0.5%' },
};

setInterval(() => {
  Object.keys(marketPrices).forEach(key => {
    const changePercent = (Math.random() * 10 - 5);
    const currentPrice = marketPrices[key].price;
    const newPrice = Math.max(10, currentPrice * (1 + changePercent / 100));
    
    marketPrices[key] = {
      price: Math.round(newPrice),
      trend: changePercent >= 0 ? 'up' : 'down',
      change: `${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(1)}%`
    };
  });
}, 60000);

// For MVP, inject extra commodities dynamically so we don't have a tiny list
const ALL_COMMODITIES = ['food', 'water', 'wood', 'stone', 'iron', 'coal', 'steel', 'concrete', 'glass', 'oil', 'chemicals', 'machinery', 'electronics', 'lithium', 'natural_gas', 'rare_earths', 'advanced_components', 'semiconductors', 'batteries', 'ai_hardware', 'robotics', 'space_technology', 'mega_projects'];
ALL_COMMODITIES.forEach(c => {
  if (!marketPrices[c]) {
    marketPrices[c] = { price: Math.floor(Math.random() * 500) + 50, trend: 'up', change: '+1.0%' };
  }
});

router.get('/prices', (req, res) => {
  res.json(marketPrices);
});

router.post('/trade', async (req, res) => {
  const { teamId, commodity, amount, type, requesterRole } = req.body;
  
  try {
    const country = await prisma.country.findUnique({ where: { teamId } });
    if (!country) return res.status(404).json({ error: "Country not found" });

    if (!marketPrices[commodity]) return res.status(400).json({ error: "Invalid commodity" });

    const price = marketPrices[commodity].price;
    const totalCost = price * amount;
    
    // PM threshold: Any trade over 100,000 CTK requires PM approval if not requested by PM
    const requiresApproval = totalCost >= 100000 && requesterRole !== 'PM';

    if (requiresApproval) {
      const tx = await prisma.transaction.create({
        data: {
          type: type === 'buy' ? 'Market Purchase' : 'Market Sale',
          sender: teamId,
          receiver: 'Global Market',
          asset: 'CTK',
          amount: totalCost,
          status: 'PENDING',
          requesterRole: requesterRole || 'FINANCE',
          target: commodity,
          reason: `Request to ${type} ${amount} units of ${commodity}.`
        }
      });
      return res.json({ success: true, status: 'PENDING', transaction: tx });
    }

    // Execute Immediately
    let inventory = {};
    try { inventory = typeof country.inventory === 'string' ? JSON.parse(country.inventory) : (country.inventory || {}); } catch(e) {}
    
    if (type === 'buy') {
      if (country.treasury < totalCost) return res.status(400).json({ error: "Insufficient funds" });
      
      inventory[commodity] = (inventory[commodity] || 0) + amount;
      
      // Dynamic price impact
      const priceImpact = Math.min(amount / 50000, 0.15); // Max 15% increase per trade
      marketPrices[commodity].price = Math.round(price * (1 + priceImpact));
      marketPrices[commodity].trend = 'up';
      marketPrices[commodity].change = `+${(priceImpact * 100).toFixed(1)}%`;

      const updatedCountry = await prisma.country.update({
        where: { id: country.id },
        data: { treasury: { decrement: totalCost }, inventory }
      });
      return res.json({ success: true, status: 'CONFIRMED', updatedCountry });
      
    } else if (type === 'sell') {
      const currentBalance = (inventory[commodity] || 0) + (country[commodity] || 0); // fallback for legacy columns
      if (currentBalance < amount) return res.status(400).json({ error: "Insufficient commodity balance" });
      
      inventory[commodity] = Math.max(currentBalance - amount, 0);

      // Dynamic price impact
      const priceImpact = Math.min(amount / 50000, 0.15); // Max 15% drop per trade
      marketPrices[commodity].price = Math.max(10, Math.round(price * (1 - priceImpact)));
      marketPrices[commodity].trend = 'down';
      marketPrices[commodity].change = `-${(priceImpact * 100).toFixed(1)}%`;

      const updatedCountry = await prisma.country.update({
        where: { id: country.id },
        data: { treasury: { increment: totalCost }, inventory, [commodity]: 0 } // clear legacy
      });
      return res.json({ success: true, status: 'CONFIRMED', updatedCountry });
    } else {
      return res.status(400).json({ error: "Invalid trade type" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
