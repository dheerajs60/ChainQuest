const express = require('express');
const router = express.Router();
const { SimulationService } = require('../services/simulationService');
const prisma = require('../prismaClient');

router.post('/crisis', async (req, res) => {
  const { type } = req.body;
  // Apply a penalty to all countries' satisfaction
  try {
    const countries = await prisma.country.findMany();
    for (const c of countries) {
      await prisma.country.update({
        where: { id: c.id },
        data: { satisfaction: Math.max(0, c.satisfaction - 15) }
      });
    }
    res.json({ message: `Global Crisis triggered: ${type}` });
  } catch (err) {
    res.status(500).json({ error: "Failed to trigger crisis" });
  }
});

router.post('/fund', async (req, res) => {
  const { teamId, amount, hash, asset, sender, receiver, gasFee } = req.body;
  if (!teamId || !amount || !hash || !asset) {
    return res.status(400).json({ error: "Missing required funding fields." });
  }

  try {
    const numericAmount = parseFloat(amount);

    // Ensure transaction hasn't already been processed
    const existingTx = await prisma.transaction.findFirst({ where: { hash } });
    if (existingTx) {
      return res.status(400).json({ error: "Transaction hash already processed." });
    }

    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: { country: true }
    });

    if (!team || !team.country) {
      return res.status(404).json({ error: "Team or Country not found." });
    }

    // 1. Create Transaction Ledger Entry
    const tx = await prisma.transaction.create({
      data: {
        hash,
        type: "Grant",
        sender: sender || "Admin Treasury",
        receiver: receiver || team.name,
        asset,
        amount: numericAmount,
        gasFee: parseFloat(gasFee) || 0,
        status: "Confirmed"
      }
    });

    // 2. Credit the Country's Balance
    if (asset === 'CTK') {
      await prisma.country.update({
        where: { id: team.country.id },
        data: { ctkBalance: { increment: numericAmount } }
      });
    } else if (asset === 'HBAR') {
      await prisma.country.update({
        where: { id: team.country.id },
        data: { treasury: { increment: numericAmount } } // Assuming HBAR acts as Treasury Fiat
      });
    }

    res.status(200).json({ message: "Funding successful.", transaction: tx });
  } catch (err) {
    console.error("Funding Error:", err);
    res.status(500).json({ error: "Failed to process funding." });
  }
});

router.get('/transactions', async (req, res) => {
  try {
    const txs = await prisma.transaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.status(200).json(txs);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch transactions." });
  }
});

module.exports = router;
