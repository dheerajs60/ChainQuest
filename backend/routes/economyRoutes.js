const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const mlService = require('../services/mlService');
const { requireRole } = require('../middleware/authMiddleware');

// Get current economy status and predictions
router.get('/transactions/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const country = await prisma.country.findUnique({ where: { teamId } });
    if (!country) return res.status(404).json({ error: "Country not found" });

    const txs = await prisma.transaction.findMany({
      where: { sender: country.id },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
    res.json(txs);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

router.get('/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const country = await prisma.country.findUnique({ where: { teamId } });
    if (!country) return res.status(404).json({ error: "Country not found" });

    let activePolicies = [];
    let budgets = { infrastructure: 45, healthcare: 25, education: 20, defense: 10 };
    try { activePolicies = JSON.parse(country.activePolicies || "[]"); } catch(e) {}
    try { if (country.budgets) budgets = JSON.parse(country.budgets); } catch(e) {}

    const prediction = mlService.predictEconomy(country.taxRate, activePolicies, country.satisfaction);
    
    res.json({
      taxRate: country.taxRate,
      activePolicies,
      budgets,
      gdp: country.gdp,
      treasury: country.treasury,
      prediction
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch economy" });
  }
});

// Update Tax and Policies
router.post('/update', requireRole('economy'), async (req, res) => {
  try {
    const { teamId, taxRate, activePolicies, budgets } = req.body;
    
    const updated = await prisma.country.update({
      where: { teamId },
      data: {
        taxRate: parseFloat(taxRate),
        activePolicies: JSON.stringify(activePolicies),
        budgets: budgets ? JSON.stringify(budgets) : undefined
      }
    });

    res.json({ message: "Economy updated successfully", updated });
  } catch (error) {
    res.status(500).json({ error: "Failed to update economy" });
  }
});

module.exports = router;
