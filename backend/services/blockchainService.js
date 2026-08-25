const { Client, TopicCreateTransaction, TopicMessageSubmitTransaction, PrivateKey } = require("@hashgraph/sdk");
const prisma = require('../prismaClient');

class BlockchainService {
  constructor(io) {
    this.io = io;
    this.isProcessing = false;
    this.client = null;
    this.topicId = null;
    this.intervalId = null;

    if (process.env.HEDERA_ACCOUNT_ID && process.env.HEDERA_PRIVATE_KEY) {
      try {
        this.client = Client.forTestnet();
        this.client.setOperator(
          process.env.HEDERA_ACCOUNT_ID,
          PrivateKey.fromString(process.env.HEDERA_PRIVATE_KEY)
        );
        console.log('[BlockchainService] Connected to Hedera Testnet successfully.');
      } catch (err) {
        console.error('[BlockchainService] Failed to initialize Hedera Client:', err);
      }
    } else {
      console.warn('[BlockchainService] Warning: HEDERA_ACCOUNT_ID or HEDERA_PRIVATE_KEY not set. Running in Local Simulation Mode.');
    }
  }

  start() {
    console.log('[BlockchainService] Starting asynchronous transaction queue...');
    // Initialize Hedera Topic if connected
    this._initializeTopic().then(() => {
      // Poll every 5 seconds for pending transactions
      this.intervalId = setInterval(() => this.processQueue(), 5000);
    });
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  async _initializeTopic() {
    if (!this.client) return;
    try {
      // Creating a new topic for the game's economic ledger
      let txResponse = await new TopicCreateTransaction().execute(this.client);
      let receipt = await txResponse.getReceipt(this.client);
      this.topicId = receipt.topicId;
      console.log(`[BlockchainService] Created HCS Topic: ${this.topicId}`);
    } catch (err) {
      console.error('[BlockchainService] Failed to create HCS Topic:', err);
    }
  }

  async processQueue() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    try {
      // Find one pending transaction
      // Use findFirst with orderBy to get the oldest
      const pendingTx = await prisma.transaction.findFirst({
        where: { status: 'PENDING' },
        orderBy: { createdAt: 'asc' }
      });

      if (!pendingTx) {
        this.isProcessing = false;
        return; // Queue empty
      }

      // Idempotency Protection: Attempt to claim the transaction by transitioning it to PROCESSING
      const claimResult = await prisma.transaction.updateMany({
        where: { 
          id: pendingTx.id,
          status: 'PENDING' // Must still be pending
        },
        data: {
          status: 'PROCESSING'
        }
      });

      if (claimResult.count === 0) {
        // Another worker claimed it, or it was cancelled
        this.isProcessing = false;
        return;
      }

      console.log(`[BlockchainService] Processing Transaction ${pendingTx.id} on Blockchain...`);
      this.io.emit('transaction_status', { id: pendingTx.id, status: 'PROCESSING' });

      // Execute on Hedera
      let txHash = `mock_hash_${Date.now()}`;
      let gasFee = 0.05; // 0.05 HBAR
      let finalStatus = 'CONFIRMED';

      if (this.client && this.topicId) {
        try {
          const message = JSON.stringify({
            txId: pendingTx.id,
            sender: pendingTx.sender,
            receiver: pendingTx.receiver,
            asset: pendingTx.asset,
            amount: pendingTx.amount,
            type: pendingTx.type,
            timestamp: new Date().toISOString()
          });
          const submitTx = await new TopicMessageSubmitTransaction({
            topicId: this.topicId,
            message: message
          }).execute(this.client);

          const receipt = await submitTx.getReceipt(this.client);
          txHash = submitTx.transactionId.toString();
          // TopicMessageSubmit typically costs ~0.0001 HBAR, simulating an arbitrary application fee
          gasFee = 0.005; 
          console.log(`[BlockchainService] Submitted to HCS. TxId: ${txHash}, Status: ${receipt.status}`);
        } catch (err) {
          console.error('[BlockchainService] Hedera Submit Error:', err);
          finalStatus = 'FAILED';
        }
      } else {
        // Simulate network latency if running in mock mode
        await new Promise(resolve => setTimeout(resolve, 3000));
      }

      // Resolve Transaction and apply economic effects
      if (finalStatus === 'CONFIRMED') {
        const country = await prisma.country.findUnique({ where: { id: pendingTx.sender } });
        if (country) {
          if (pendingTx.target === 'buy') {
            let inventory = {};
            try { inventory = typeof country.inventory === 'string' ? JSON.parse(country.inventory) : (country.inventory || {}); } catch(e) {}
            inventory[pendingTx.asset] = (inventory[pendingTx.asset] || 0) + pendingTx.amount;
            await prisma.country.update({
              where: { id: country.id },
              data: { inventory }
            });
          } else if (pendingTx.target === 'sell') {
            const marketRes = await prisma.marketResource.findUnique({ where: { name: pendingTx.asset.toLowerCase() } });
            if (marketRes) {
              const totalRevenue = marketRes.currentPrice * pendingTx.amount;
              await prisma.$transaction([
                prisma.country.update({
                  where: { id: country.id },
                  data: {
                    treasury: { increment: totalRevenue },
                    ctkBalance: { increment: totalRevenue }
                  }
                }),
                prisma.marketResource.update({
                  where: { id: marketRes.id },
                  data: { stock: { increment: pendingTx.amount } }
                })
              ]);
            }
          }
        }
      } else {
        // If FAILED, refund escrow
        const country = await prisma.country.findUnique({ where: { id: pendingTx.sender } });
        if (country) {
          if (pendingTx.target === 'buy') {
            const marketRes = await prisma.marketResource.findUnique({ where: { name: pendingTx.asset.toLowerCase() } });
            if (marketRes) {
              const totalCost = marketRes.currentPrice * pendingTx.amount;
              await prisma.$transaction([
                prisma.country.update({
                  where: { id: country.id },
                  data: {
                    treasury: { increment: totalCost },
                    ctkBalance: { increment: totalCost }
                  }
                }),
                prisma.marketResource.update({
                  where: { id: marketRes.id },
                  data: { stock: { increment: pendingTx.amount } }
                })
              ]);
            }
          } else if (pendingTx.target === 'sell') {
            let inventory = {};
            try { inventory = typeof country.inventory === 'string' ? JSON.parse(country.inventory) : (country.inventory || {}); } catch(e) {}
            inventory[pendingTx.asset] = (inventory[pendingTx.asset] || 0) + pendingTx.amount;
            await prisma.country.update({
              where: { id: country.id },
              data: { inventory }
            });
          }
        }
      }

      await prisma.transaction.update({
        where: { id: pendingTx.id },
        data: {
          status: finalStatus,
          hash: txHash,
          gasFee: gasFee
        }
      });

      console.log(`[BlockchainService] Transaction ${pendingTx.id} ${finalStatus}`);
      this.io.emit('transaction_status', { id: pendingTx.id, status: finalStatus, hash: txHash });

    } catch (error) {
      console.error('[BlockchainService] Queue processing error:', error);
    } finally {
      this.isProcessing = false;
    }
  }
}

module.exports = { BlockchainService };
