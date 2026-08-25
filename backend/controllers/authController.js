const prisma = require('../prismaClient');
const crypto = require('crypto');

const hashPassword = (password) => crypto.createHash('sha256').update(password).digest('hex');

exports.login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Missing username or password' });
  }

  // Hardcoded Admin Auth
  if (username === 'admin' && password === 'admin') {
    return res.status(200).json({ role: 'admin', message: 'Admin logged in' });
  }

  try {
    // 1. Check if PM (logging in with Team credentials)
    const team = await prisma.team.findUnique({ where: { name: username } });
    if (team) {
      if (team.password === hashPassword(password)) {
        return res.status(200).json({ role: 'PM', team: { id: team.id, name: team.name } });
      }
    }

    // 2. Check if Cabinet Minister (logging in with User credentials)
    const user = await prisma.user.findUnique({ where: { email: username }, include: { team: true } });
    if (user) {
      if (user.password === hashPassword(password)) {
        return res.status(200).json({ role: user.role, team: { id: user.teamId, name: user.team.name } });
      }
    }

    return res.status(401).json({ error: 'Invalid credentials' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.createTeam = async (req, res) => {
  const { teamName, password, startingTreasury } = req.body;
  if (!teamName || !password || startingTreasury === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const treasuryValue = parseFloat(startingTreasury) || 5000000;
    
    const team = await prisma.team.create({
      data: {
        name: teamName,
        password: hashPassword(password),
        country: {
          create: {
            name: `${teamName} Republic`,
            gdp: 10000000,
            treasury: treasuryValue,
            population: 50000,
            satisfaction: 50
          }
        }
      },
      include: {
        country: true
      }
    });

    res.status(201).json({ message: 'Team created successfully', team });
  } catch (error) {
    console.error('Error creating team:', error);
    res.status(500).json({ error: 'Failed to create team. Name might be taken.' });
  }
};

exports.createCabinetMember = async (req, res) => {
  const { teamId, name, email, password, role } = req.body;
  if (!teamId || !name || !email || !password || !role) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashPassword(password),
        role,
        teamId
      }
    });

    res.status(201).json({ message: 'Cabinet member created', user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    console.error('Error creating cabinet member:', error);
    res.status(500).json({ error: 'Failed to create member' });
  }
};

exports.getCabinetMembers = async (req, res) => {
  const { teamId } = req.params;
  try {
    const users = await prisma.user.findMany({
      where: { teamId },
      select: { id: true, name: true, email: true, role: true }
    });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cabinet' });
  }
};

exports.getTeams = async (req, res) => {
  try {
    const teams = await prisma.team.findMany({
      select: {
        id: true,
        name: true,
        createdAt: true,
        walletAddress: true,
        walletStatus: true,
        country: {
          select: {
            name: true,
            population: true,
            gdp: true,
            treasury: true,
            ctkBalance: true,
            satisfaction: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(teams);
  } catch (error) {
    console.error('Error fetching teams:', error);
    res.status(500).json({ error: 'Failed to fetch teams' });
  }
};

exports.getTeamById = async (req, res) => {
  try {
    const team = await prisma.team.findUnique({
      where: { id: req.params.id },
      include: { country: true }
    });
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.status(200).json(team);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.mapWallet = async (req, res) => {
  const { teamId, walletAddress, signature } = req.body;
  if (!teamId || !walletAddress || !signature) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // NOTE: In production, use ethers.js verifyMessage to validate the cryptographic signature here.
  // For the MVP simulation scope, we trust the frontend wallet injection signature mapping.

  try {
    const team = await prisma.team.update({
      where: { id: teamId },
      data: {
        walletAddress: walletAddress,
        walletStatus: 'Verified'
      }
    });
    res.status(200).json({ message: 'Wallet mapped successfully', team });
  } catch (error) {
    console.error('Error mapping wallet:', error);
    res.status(500).json({ error: 'Failed to map wallet' });
  }
};
