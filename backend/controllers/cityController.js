const prisma = require('../prismaClient');
const { BUILDING_STATS } = require('../services/simulationService');

exports.buildStructure = async (req, res) => {
  const { teamId, buildingType, xCoord, yCoord, rotation = 0 } = req.body;

  if (!teamId || !buildingType || xCoord === undefined || yCoord === undefined) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  const stats = BUILDING_STATS[buildingType];
  if (!stats) {
    return res.status(400).json({ error: 'Invalid building type' });
  }

  try {
    const country = await prisma.country.findUnique({
      where: { teamId },
      include: { buildings: true }
    });

    if (!country) return res.status(404).json({ error: 'Country not found' });

    if (country.level < (stats.unlockLevel || 1)) {
      return res.status(403).json({ error: `Requires Level ${stats.unlockLevel}` });
    }

    // Check if slot is taken (bounding box collision)
    const slotTaken = country.buildings.find(b => {
      const bStats = BUILDING_STATS[b.type];
      let bSize = bStats && bStats.size ? { ...bStats.size } : { x: 1, z: 1 };
      if (b.rotation === 90 || b.rotation === 270) {
        const temp = bSize.x;
        bSize.x = bSize.z;
        bSize.z = temp;
      }
      
      let newSize = { ...stats.size };
      if (rotation === 90 || rotation === 270) {
        const temp = newSize.x;
        newSize.x = newSize.z;
        newSize.z = temp;
      }
      
      const overlapX = xCoord < b.xCoord + bSize.x && xCoord + newSize.x > b.xCoord;
      const overlapY = yCoord < b.yCoord + bSize.z && yCoord + newSize.z > b.yCoord;
      
      return overlapX && overlapY;
    });

    if (slotTaken) {
      return res.status(400).json({ error: 'Slot is already occupied' });
    }

    if (country.ctkBalance < stats.cost) {
      return res.status(400).json({ error: 'Insufficient CTK' });
    }

    // Deduct cost and create building
    // In a real 5-hour sim, status might be 'Construction' and take time,
    // but for now we set it to 'Active' instantly to test the core loop.
    const [updatedCountry, newBuilding] = await prisma.$transaction([
      prisma.country.update({
        where: { id: country.id },
        data: { ctkBalance: { decrement: stats.cost } }
      }),
      prisma.building.create({
        data: {
          type: buildingType,
          status: 'Active',
          xCoord,
          yCoord,
          rotation,
          countryId: country.id
        }
      })
    ]);

    res.status(200).json({ message: 'Building constructed successfully', building: newBuilding, ctkBalance: updatedCountry.ctkBalance });
  } catch (error) {
    console.error('Error constructing building:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.demolishStructure = async (req, res) => {
  const { teamId, xCoord, yCoord } = req.body;
  if (!teamId || xCoord === undefined || yCoord === undefined) {
    return res.status(400).json({ error: 'Missing parameters' });
  }

  try {
    const country = await prisma.country.findUnique({
      where: { teamId },
      include: { buildings: true }
    });
    if (!country) return res.status(404).json({ error: 'Country not found' });

    const building = country.buildings.find(b => b.xCoord === xCoord && b.yCoord === yCoord);
    if (!building) return res.status(404).json({ error: 'No building at this location' });

    await prisma.building.delete({ where: { id: building.id } });
    res.status(200).json({ message: 'Building demolished' });
  } catch (error) {
    console.error('Error demolishing:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getCityState = async (req, res) => {
  const { teamId } = req.params;
  try {
    const country = await prisma.country.findUnique({
      where: { teamId },
      include: { 
        buildings: true,
        roadNodes: true,
        roadEdges: true
      }
    });
    
    if (!country) return res.status(404).json({ error: 'Country not found' });
    res.status(200).json(country);
  } catch (error) {
    console.error('Error fetching city state:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getBuildings = (req, res) => {
  res.status(200).json(BUILDING_STATS);
};

exports.buyLand = async (req, res) => {
  const { teamId, chunkId, cost } = req.body;
  try {
    const country = await prisma.country.findUnique({ where: { teamId } });
    if (!country) return res.status(404).json({ error: "Country not found" });

    if (country.ctkBalance < cost) {
      return res.status(400).json({ error: "Insufficient CTK" });
    }

    const currentLand = country.unlockedLand ? (Array.isArray(country.unlockedLand) ? country.unlockedLand : JSON.parse(country.unlockedLand)) : [];
    if (currentLand.includes(chunkId)) {
      return res.status(400).json({ error: "Land already owned" });
    }

    const updatedLand = [...currentLand, chunkId];

    const updatedCountry = await prisma.country.update({
      where: { id: country.id },
      data: {
        ctkBalance: country.ctkBalance - cost,
        unlockedLand: updatedLand
      }
    });

    res.json({ success: true, ctkBalance: updatedCountry.ctkBalance, unlockedLand: updatedLand });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.buildRoad = async (req, res) => {
  const { teamId, path, cost } = req.body;
  // path is an array of coordinates [{x, z}, {x, z}, ...]
  try {
    const country = await prisma.country.findUnique({ where: { teamId } });
    if (!country) return res.status(404).json({ error: "Country not found" });

    if (country.ctkBalance < cost) {
      return res.status(400).json({ error: "Insufficient CTK" });
    }

    const updatedCountry = await prisma.country.update({
      where: { id: country.id },
      data: { ctkBalance: { decrement: cost } }
    });

    // Create nodes and edges
    let prevNodeId = null;
    for (let i = 0; i < path.length; i++) {
      const pt = path[i];
      // Check if node already exists (naive approach for this prototype)
      let node = await prisma.roadNode.findFirst({
        where: { xCoord: pt.x, yCoord: pt.z, countryId: country.id }
      });
      if (!node) {
        node = await prisma.roadNode.create({
          data: { xCoord: pt.x, yCoord: pt.z, countryId: country.id }
        });
      }
      
      if (prevNodeId && prevNodeId !== node.id) {
        // Create edge if doesn't exist
        const edgeExists = await prisma.roadEdge.findFirst({
          where: {
            OR: [
              { startNodeId: prevNodeId, endNodeId: node.id },
              { startNodeId: node.id, endNodeId: prevNodeId }
            ],
            countryId: country.id
          }
        });
        
        if (!edgeExists) {
          await prisma.roadEdge.create({
            data: { startNodeId: prevNodeId, endNodeId: node.id, countryId: country.id }
          });
        }
      }
      prevNodeId = node.id;
    }
    
    res.json({ success: true, ctkBalance: updatedCountry.ctkBalance });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.moveStructure = async (req, res) => {
  const { teamId, id, xCoord, yCoord, rotation = 0 } = req.body;
  try {
    const country = await prisma.country.findUnique({
      where: { teamId },
      include: { buildings: true }
    });
    if (!country) return res.status(404).json({ error: "Country not found" });

    const building = country.buildings.find(b => b.id === id);
    if (!building) return res.status(404).json({ error: "Building not found" });

    const stats = BUILDING_STATS[building.type];
    if (!stats) return res.status(400).json({ error: "Invalid building type" });

    // Check collision for the new spot
    const slotTaken = country.buildings.find(b => {
      if (b.id === id) return false; // Ignore itself
      
      const bStats = BUILDING_STATS[b.type];
      let bSize = bStats && bStats.size ? { ...bStats.size } : { x: 1, z: 1 };
      if (b.rotation === 90 || b.rotation === 270) {
        const temp = bSize.x;
        bSize.x = bSize.z;
        bSize.z = temp;
      }
      
      let newSize = { ...stats.size };
      if (rotation === 90 || rotation === 270) {
        const temp = newSize.x;
        newSize.x = newSize.z;
        newSize.z = temp;
      }
      
      const overlapX = xCoord < b.xCoord + bSize.x && xCoord + newSize.x > b.xCoord;
      const overlapY = yCoord < b.yCoord + bSize.z && yCoord + newSize.z > b.yCoord;
      
      return overlapX && overlapY;
    });

    if (slotTaken) return res.status(400).json({ error: 'Slot is already occupied' });

    const updatedBuilding = await prisma.building.update({
      where: { id: building.id },
      data: { xCoord, yCoord, rotation }
    });

    res.json({ success: true, building: updatedBuilding });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.upgradeBuilding = async (req, res) => {
  const { teamId, id } = req.body;
  if (!teamId || !id) return res.status(400).json({ error: 'Missing parameters' });

  try {
    const country = await prisma.country.findUnique({
      where: { teamId },
      include: { buildings: true }
    });
    if (!country) return res.status(404).json({ error: 'Country not found' });

    const building = country.buildings.find(b => b.id === id);
    if (!building) return res.status(404).json({ error: 'Building not found' });
    if (building.level >= 5) return res.status(400).json({ error: 'Building is already at max level' });

    const stats = BUILDING_STATS[building.type];
    const upgradeCost = Math.floor(stats.cost * Math.pow(1.5, building.level));

    if (country.treasury < upgradeCost) {
      return res.status(400).json({ error: 'Insufficient Funds for upgrade' });
    }

    const [updatedCountry, updatedBuilding] = await prisma.$transaction([
      prisma.country.update({
        where: { id: country.id },
        data: { 
          treasury: { decrement: upgradeCost },
          ctkBalance: { decrement: upgradeCost } 
        }
      }),
      prisma.building.update({
        where: { id: building.id },
        data: { level: { increment: 1 } }
      })
    ]);

    res.status(200).json({ message: 'Building upgraded', building: updatedBuilding, ctkBalance: updatedCountry.ctkBalance });
  } catch (error) {
    console.error('Error upgrading building:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
