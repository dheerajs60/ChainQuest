const prisma = require('../prismaClient');

exports.getMarketPrices = async (req, res) => {
  try {
    const resources = await prisma.marketResource.findMany();
    res.status(200).json(resources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.buyResource = async (req, res) => {
  const { teamId, resourceName, quantity } = req.body;
  if (!teamId || !resourceName || !quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Invalid parameters' });
  }

  try {
    const country = await prisma.country.findUnique({ where: { teamId } });
    if (!country) return res.status(404).json({ error: 'Country not found' });

    const marketRes = await prisma.marketResource.findUnique({ where: { name: resourceName.toLowerCase() } });
    if (!marketRes) return res.status(404).json({ error: 'Resource not found on market' });

    if (marketRes.stock < quantity) {
      return res.status(400).json({ error: 'Not enough stock on the global market' });
    }

    const totalCost = marketRes.currentPrice * quantity;
    if (country.treasury < totalCost) {
      return res.status(400).json({ error: 'Insufficient Treasury funds for this purchase' });
    }

    let inventory = {};
    try { inventory = typeof country.inventory === 'string' ? JSON.parse(country.inventory) : (country.inventory || {}); } catch(e) {}
    inventory[marketRes.name] = (inventory[marketRes.name] || 0) + quantity;

    const [updatedCountry, updatedMarket] = await prisma.$transaction([
      prisma.country.update({
        where: { id: country.id },
        data: {
          treasury: { decrement: totalCost },
          ctkBalance: { decrement: totalCost },
          inventory: inventory
        }
      }),
      prisma.marketResource.update({
        where: { id: marketRes.id },
        data: {
          stock: { decrement: quantity }
        }
      })
    ]);

    res.status(200).json({ message: 'Purchase successful', treasury: updatedCountry.treasury, inventory: updatedCountry.inventory });
  } catch (error) {
    console.error('Error buying resource:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.sellResource = async (req, res) => {
  const { teamId, resourceName, quantity } = req.body;
  if (!teamId || !resourceName || !quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Invalid parameters' });
  }

  try {
    const country = await prisma.country.findUnique({ where: { teamId } });
    if (!country) return res.status(404).json({ error: 'Country not found' });

    let inventory = {};
    try { inventory = typeof country.inventory === 'string' ? JSON.parse(country.inventory) : (country.inventory || {}); } catch(e) {}
    const currentStock = inventory[resourceName.toLowerCase()] || 0;

    if (currentStock < quantity) {
      return res.status(400).json({ error: 'Insufficient inventory to sell' });
    }

    const marketRes = await prisma.marketResource.findUnique({ where: { name: resourceName.toLowerCase() } });
    if (!marketRes) return res.status(404).json({ error: 'Resource not found on market' });

    const totalRevenue = marketRes.currentPrice * quantity;
    inventory[marketRes.name] = currentStock - quantity;

    const [updatedCountry, updatedMarket] = await prisma.$transaction([
      prisma.country.update({
        where: { id: country.id },
        data: {
          treasury: { increment: totalRevenue },
          ctkBalance: { increment: totalRevenue },
          inventory: inventory
        }
      }),
      prisma.marketResource.update({
        where: { id: marketRes.id },
        data: {
          stock: { increment: quantity }
        }
      })
    ]);

    res.status(200).json({ message: 'Sale successful', treasury: updatedCountry.treasury, inventory: updatedCountry.inventory });
  } catch (error) {
    console.error('Error selling resource:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
