require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const prisma = require('./prismaClient');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});



const authRoutes = require('./routes/authRoutes');
const cityRoutes = require('./routes/cityRoutes');
const economyRoutes = require('./routes/economyRoutes');
const diplomacyRoutes = require('./routes/diplomacyRoutes');
const marketRoutes = require('./routes/marketRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { SimulationService } = require('./services/simulationService');
const { BlockchainService } = require('./services/blockchainService');
const marketService = require('./services/marketService');

const simulation = new SimulationService(io);
simulation.start();

const blockchain = new BlockchainService(io);
blockchain.start();

// Initialize Market
marketService.initializeMarket().catch(console.error);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/city', cityRoutes);
app.use('/api/economy', economyRoutes);
app.use('/api/diplomacy', diplomacyRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.send('ChainQuest Backend is running');
});

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
