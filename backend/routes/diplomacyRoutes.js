const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

// Get relations and active offers for a team
router.get('/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const country = await prisma.country.findUnique({
      where: { teamId },
      include: {
        sentOffers: { include: { receiver: true } },
        receivedOffers: { include: { sender: true } }
      }
    });
    
    if (!country) return res.status(404).json({ error: "Country not found" });

    // Fetch other nations for diplomacy relations
    const allCountries = await prisma.country.findMany({
      where: { NOT: { id: country.id } },
      select: { id: true, name: true, teamId: true, satisfaction: true, population: true }
    });

    res.json({ country, otherNations: allCountries });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch diplomacy data" });
  }
});

// Create a trade offer
router.post('/offer', async (req, res) => {
  try {
    const { senderTeamId, receiverId, offerResource, offerAmount, requestResource, requestAmount } = req.body;
    
    const sender = await prisma.country.findUnique({ where: { teamId: senderTeamId } });
    if (!sender) return res.status(404).json({ error: "Sender not found" });

    const newOffer = await prisma.tradeOffer.create({
      data: {
        senderId: sender.id,
        receiverId,
        offerResource,
        offerAmount: parseFloat(offerAmount),
        requestResource,
        requestAmount: parseFloat(requestAmount)
      }
    });

    res.json({ message: "Offer sent", offer: newOffer });
  } catch (error) {
    res.status(500).json({ error: "Failed to create offer" });
  }
});

// Accept/Reject trade offer
router.post('/respond', async (req, res) => {
  try {
    const { offerId, action } = req.body; // action: 'Accepted' | 'Rejected'
    const offer = await prisma.tradeOffer.findUnique({ where: { id: offerId }, include: { sender: true, receiver: true } });
    
    if (!offer) return res.status(404).json({ error: "Offer not found" });

    if (action === 'Accepted') {
      // Execute the trade (simplified logic, just transferring treasury for now)
      if (offer.offerResource === 'treasury' && offer.requestResource === 'treasury') {
         await prisma.country.update({ where: { id: offer.senderId }, data: { treasury: { decrement: offer.offerAmount, increment: offer.requestAmount } }});
         await prisma.country.update({ where: { id: offer.receiverId }, data: { treasury: { decrement: offer.requestAmount, increment: offer.offerAmount } }});
      }
    }

    await prisma.tradeOffer.update({ where: { id: offerId }, data: { status: action } });
    res.json({ message: `Offer ${action}` });
  } catch (error) {
    res.status(500).json({ error: "Failed to respond to offer" });
  }
});

module.exports = router;
