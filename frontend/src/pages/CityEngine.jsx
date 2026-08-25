import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import '../styles/city.css';

// 2D City Engine
const getTerrainType = (gridX, gridZ) => {
  const hash = Math.abs(Math.sin(gridX * 12.9898 + gridZ * 78.233) * 43758.5453);
  const val = hash - Math.floor(hash);
  if (val < 0.005) return 'water';
  if (val < 0.010) return 'trees';
  if (val < 0.015) return 'mountain';
  return null;
};

export default function CityEngine({ 
  buildings, 
  onBuild, 
  selectedBuildingType, 
  buildingsDict, 
  buildGuideMode,
  unlockedLand = [],
  onParcelSelect,
  activeCategory,
  onBuildRoad,
  roads = [],
  electricityMap = [],
  waterMap = []
}) {
  const containerRef = useRef(null);
  
  // Camera / Pan / Zoom State
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Rotation State
  const [buildRotation, setBuildRotation] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'r' || e.key === 'R') {
        setBuildRotation(prev => (prev + 90) % 360);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Grid config
  const CELL_SIZE = 40;
  const GRID_SIZE = 100; // 100x100 grid
  const MAP_SIZE = CELL_SIZE * GRID_SIZE; // 4000px x 4000px
  const HALF_GRID = GRID_SIZE / 2;

  // Road Drawing State
  const [roadStart, setRoadStart] = useState(null);
  const [roadPreview, setRoadPreview] = useState([]);
  
  // Ghost building
  const [hoverCoord, setHoverCoord] = useState(null);

  const [isDragPanned, setIsDragPanned] = useState(false);
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });

  // Pan and Zoom Handlers
  useEffect(() => {
    const handleWheel = (e) => {
      e.preventDefault();
      const zoomSensitivity = 0.001;
      setZoom(z => Math.min(Math.max(0.2, z - e.deltaY * zoomSensitivity), 3));
    };
    
    const node = containerRef.current;
    if (node) {
      node.addEventListener('wheel', handleWheel, { passive: false });
    }
    return () => {
      if (node) {
        node.removeEventListener('wheel', handleWheel);
      }
    };
  }, []);

  const handlePointerDown = (e) => {
    const isPanEnabled = activeCategory !== 'roads';

    if (isPanEnabled) {
      setIsDragging(true);
      setIsDragPanned(false);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      setDragStartPos({ x: e.clientX, y: e.clientY });
    }

    if (e.button === 0 && activeCategory === 'roads') {
      setIsDragging(true); // Needed for drawing road previews
      const coord = getGridCoord(e);
      if (coord) setRoadStart(coord);
    }
  };

  const handlePointerMove = (e) => {
    const isPanEnabled = activeCategory !== 'roads';
    
    if (isDragging && isPanEnabled) {
      if (Math.abs(e.clientX - dragStartPos.x) > 3 || Math.abs(e.clientY - dragStartPos.y) > 3) {
        setIsDragPanned(true);
      }
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
      return;
    }

    const coord = getGridCoord(e);
    setHoverCoord(coord);

    if (activeCategory === 'roads' && roadStart && coord) {
      setRoadPreview([
        { x: roadStart.x, z: roadStart.z },
        { x: coord.x, z: roadStart.z },
        { x: coord.x, z: coord.z }
      ]);
    }
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    
    if (isDragPanned) {
      setIsDragPanned(false);
      return; // It was a drag pan, don't build
    }

    const coord = getGridCoord(e);
    if (!coord) return;

    if (activeCategory === 'roads' && roadStart) {
      if (roadStart.x !== coord.x || roadStart.z !== coord.z) {
        onBuildRoad([
          { x: roadStart.x, z: roadStart.z },
          { x: coord.x, z: roadStart.z },
          { x: coord.x, z: coord.z }
        ]);
      }
      setRoadStart(null);
      setRoadPreview([]);
      return;
    }

    if (activeCategory === 'land') {
      const cx = Math.floor((coord.x + 10) / 20);
      const cz = Math.floor((coord.z + 10) / 20);
      const chunkId = `chunk_${cx}_${cz}`;
      
      const isOwned = unlockedLand.includes(chunkId) || (cx === 0 && cz === 0 && unlockedLand.length === 0);
      const isAvailable = !isOwned && (
        unlockedLand.includes(`chunk_${cx-1}_${cz}`) || unlockedLand.includes(`chunk_${cx+1}_${cz}`) ||
        unlockedLand.includes(`chunk_${cx}_${cz-1}`) || unlockedLand.includes(`chunk_${cx}_${cz+1}`) ||
        (unlockedLand.length === 0 && (Math.abs(cx) <= 1 && Math.abs(cz) <= 1 && (cx === 0 || cz === 0)))
      );

      onParcelSelect(chunkId, isOwned, isAvailable, { cx, cz });
      return;
    }

    if (selectedBuildingType || activeCategory === null) {
      // Check terrain collision and land ownership for the entire footprint if building
      if (selectedBuildingType) {
        const bDef = buildingsDict[selectedBuildingType];
        let bSize = { x: 1, z: 1 };
        if (bDef && bDef.size) {
          bSize = { ...bDef.size };
          if (buildRotation === 90 || buildRotation === 270) {
            const temp = bSize.x;
            bSize.x = bSize.z;
            bSize.z = temp;
          }
        }
        
        let hasRoadConnection = false;
        
        // Quick road rasterizer check for adjacency
        // Check if any border of the building is touching a road
        const rasterRoads = new Set();
        roads.forEach(path => {
          if (!path) return;
          for (let i = 0; i < path.length - 1; i++) {
            const p1 = path[i];
            const p2 = path[i+1];
            const minX = Math.min(p1.x, p2.x);
            const maxX = Math.max(p1.x, p2.x);
            const minZ = Math.min(p1.z, p2.z);
            const maxZ = Math.max(p1.z, p2.z);
            for (let rx = minX; rx <= maxX; rx++) {
              for (let rz = minZ; rz <= maxZ; rz++) {
                rasterRoads.add(`${rx},${rz}`);
              }
            }
          }
        });

        let outOfBounds = false;
        let blockedReason = null;
        
        for (let i = 0; i < bSize.x; i++) {
          for (let j = 0; j < bSize.z; j++) {
            const gx = coord.x + i;
            const gz = coord.z + j;
            
            // Terrain check
            const t = getTerrainType(gx, gz);
            if (t === 'mountain') blockedReason = "Cannot build on mountains.";
            if (t === 'water' && selectedBuildingType !== 'Water Treatment') blockedReason = "Cannot build on water.";
            if (rasterRoads.has(`${gx},${gz}`)) blockedReason = "Cannot build on existing roads.";
            
            // Land ownership check
            const cx = Math.floor((gx + 10) / 20);
            const cz = Math.floor((gz + 10) / 20);
            const chunkId = `chunk_${cx}_${cz}`;
            if (chunkId !== 'chunk_0_0' && (!unlockedLand || !unlockedLand.includes(chunkId))) {
              outOfBounds = true;
            }

            // Road adjacency check (only need 1 adjacent tile)
            if (
              rasterRoads.has(`${gx-1},${gz}`) || 
              rasterRoads.has(`${gx+1},${gz}`) || 
              rasterRoads.has(`${gx},${gz-1}`) || 
              rasterRoads.has(`${gx},${gz+1}`)
            ) {
              hasRoadConnection = true;
            }
          }
        }

        if (outOfBounds) blockedReason = "Cannot build outside owned land.";
        // Ignore road connection for first building or if no roads exist yet, to prevent softlocks
        if (!hasRoadConnection && roads.length > 0 && selectedBuildingType !== 'Small Farm') blockedReason = "Cannot build here — no road connection.";
        
        if (blockedReason) {
          // You could show a toast here
          console.warn(blockedReason);
          return;
        }
      }

      onBuild(coord.x, coord.z, buildRotation);
    }
  };

  const getGridCoord = (e) => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    
    // With transformOrigin: '50% 50%', the scale is centered around MAP_SIZE / 2.
    // Screen center of the map is pan.x + MAP_SIZE / 2
    const mapCenterX = pan.x + MAP_SIZE / 2;
    const mapCenterY = pan.y + MAP_SIZE / 2;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const x = (mouseX - mapCenterX) / zoom + (MAP_SIZE / 2);
    const y = (mouseY - mapCenterY) / zoom + (MAP_SIZE / 2);

    const gridX = Math.floor(x / CELL_SIZE) - HALF_GRID;
    const gridZ = Math.floor(y / CELL_SIZE) - HALF_GRID;

    if (Math.abs(gridX) > HALF_GRID || Math.abs(gridZ) > HALF_GRID) return null;
    return { x: gridX, z: gridZ };
  };

  useLayoutEffect(() => {
    const centerMap = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setPan({
            x: (rect.width - MAP_SIZE) / 2,
            y: (rect.height - MAP_SIZE) / 2
          });
        }
      }
    };
    centerMap();
    // Sometimes layout needs a tick to settle, especially with absolute positioning
    const t = setTimeout(centerMap, 50);
    return () => clearTimeout(t);
  }, [MAP_SIZE]);

  const bDef = selectedBuildingType ? buildingsDict[selectedBuildingType] : null;

  // Find hovered building for tooltip
  let hoveredBuilding = null;
  if (hoverCoord && !selectedBuildingType) {
    hoveredBuilding = buildings.find(b => {
      const bStats = buildingsDict[b.type];
      let bSize = bStats && bStats.size ? { ...bStats.size } : { x: 1, z: 1 };
      if (b.rotation === 90 || b.rotation === 270) {
        const temp = bSize.x;
        bSize.x = bSize.z;
        bSize.z = temp;
      }
      return hoverCoord.x >= b.xCoord && hoverCoord.x < b.xCoord + bSize.x && 
             hoverCoord.z >= b.yCoord && hoverCoord.z < b.yCoord + bSize.z;
    });
  }

  return (
    <div 
      className="engine-2d-container"
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => { setIsDragging(false); setHoverCoord(null); setRoadPreview([]); setRoadStart(null); }}
      style={{
        width: '100%',
        height: '100%',
        position: 'absolute',
        top: 0,
        left: 0,
        overflow: 'hidden',
        pointerEvents: 'auto',
        cursor: isDragging ? 'grabbing' : (selectedBuildingType ? 'crosshair' : 'grab')
      }}
    >
      <div 
        className="engine-2d-map"
        style={{
          width: MAP_SIZE,
          height: MAP_SIZE,
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '50% 50%',
          position: 'absolute',
          top: 0,
          left: 0,
          backgroundColor: '#A3B18A', // Earth tone for unowned land
        }}
      >
        {/* Land Parcels / Fog of War */}
        {Array.from({ length: 5 }).flatMap((_, x) => 
          Array.from({ length: 5 }).map((_, z) => {
            const cx = x - 2;
            const cz = z - 2;
            const chunkId = `chunk_${cx}_${cz}`;
            
            const isOwned = unlockedLand.includes(chunkId) || (cx === 0 && cz === 0 && unlockedLand.length === 0);
            const isAvailable = !isOwned && (
              unlockedLand.includes(`chunk_${cx-1}_${cz}`) || unlockedLand.includes(`chunk_${cx+1}_${cz}`) ||
              unlockedLand.includes(`chunk_${cx}_${cz-1}`) || unlockedLand.includes(`chunk_${cx}_${cz+1}`) ||
              (unlockedLand.length === 0 && (Math.abs(cx) <= 1 && Math.abs(cz) <= 1 && (cx === 0 || cz === 0)))
            );

            const showChunk = isOwned || (activeCategory === 'land' && isAvailable);
            if (!showChunk) return null;

            // Render grid only on owned land
            const chunkStyle = {
              position: 'absolute',
              left: (cx * 20 + HALF_GRID - 10) * CELL_SIZE,
              top: (cz * 20 + HALF_GRID - 10) * CELL_SIZE,
              width: 20 * CELL_SIZE + 1,
              height: 20 * CELL_SIZE + 1,
              backgroundColor: isOwned ? '#3a7a2a' : 'rgba(0, 0, 0, 0.2)',
              backgroundImage: 'none',
              backgroundSize: 'none',
              backgroundRepeat: 'repeat',
              pointerEvents: 'none',
              border: activeCategory === 'land' && isAvailable ? '3px solid #3B82F6' : 'none',
              boxShadow: activeCategory === 'land' && isAvailable ? 'inset 0 0 50px rgba(59, 130, 246, 0.4)' : (isOwned ? 'inset 0 0 100px rgba(0,0,0,0.5)' : 'none')
            };

            let terrainNodes = [];
            if (isOwned) {
              const startX = cx * 20 - 10;
              const startZ = cz * 20 - 10;
              for (let i = 0; i < 20; i++) {
                for (let j = 0; j < 20; j++) {
                  const gx = startX + i;
                  const gz = startZ + j;
                  const t = getTerrainType(gx, gz);
                  if (t) {
                    terrainNodes.push(
                      <div key={`${gx}_${gz}`} style={{
                        position: 'absolute',
                        left: i * CELL_SIZE,
                        top: j * CELL_SIZE,
                        width: CELL_SIZE + 1,
                        height: CELL_SIZE + 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        backgroundColor: t === 'water' ? '#0ea5e9' : 'transparent',
                        opacity: t === 'water' ? 0.8 : 1,
                        pointerEvents: 'none'
                      }}>
                        {t === 'water' ? '' : t === 'trees' ? '🌲' : '⛰️'}
                      </div>
                    );
                  }
                }
              }
            }

            return (
              <div key={chunkId} style={chunkStyle}>
                {terrainNodes}
              </div>
            );
          })
        )}
        {/* Land Parcels removed as they are integrated in the loop above */}

        {/* SVG layer for Roads */}
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          {roads.map((path, i) => {
            if (!path || path.length < 2) return null;
            const points = path.map(p => `${(p.x + HALF_GRID) * CELL_SIZE + CELL_SIZE/2},${(p.z + HALF_GRID) * CELL_SIZE + CELL_SIZE/2}`).join(' ');
            return <polyline key={i} points={points} fill="none" stroke="#64748B" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />;
          })}
          {roadPreview.length > 0 && (
            <polyline 
              points={roadPreview.map(p => `${(p.x + HALF_GRID) * CELL_SIZE + CELL_SIZE/2},${(p.z + HALF_GRID) * CELL_SIZE + CELL_SIZE/2}`).join(' ')} 
              fill="none" stroke="#94a3b8" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10,10"
            />
          )}
        </svg>

        {buildings.map(b => {
          const def = buildingsDict[b.type];
          if (!def) return null;
          let bSize = def.size ? { ...def.size } : { x: 1, z: 1 };
          if (b.rotation === 90 || b.rotation === 270) {
            const temp = bSize.x;
            bSize.x = bSize.z;
            bSize.z = temp;
          }
          
          const semanticColors = {
            residential: '#3B82F6', // warm blue
            commercial: '#0284C7', // darker blue
            industrial: '#F97316', // orange
            civic: '#0F172A', // navy
            transport: '#475569', // slate
            utilities: '#F59E0B' // amber
          };
          const bColor = semanticColors[def.type] || '#3B82F6';
          
          let bgImage = 'none';
          if (def.type === 'residential') bgImage = 'url(/assets/buildings/residential.jpg)';
          if (def.type === 'commercial') bgImage = 'url(/assets/buildings/commercial.jpg)';
          if (def.type === 'industrial') bgImage = 'url(/assets/buildings/industrial.jpg)';
          if (def.type === 'agricultural') bgImage = 'url(/assets/buildings/agricultural.jpg)';
          if (def.type === 'civic') bgImage = 'url(/assets/buildings/civic.jpg)';
          if (def.type === 'infrastructure') bgImage = 'url(/assets/buildings/infrastructure.jpg)';

          return (
            <div 
              key={b.id}
              style={{
                position: 'absolute',
                left: (b.xCoord + HALF_GRID) * CELL_SIZE,
                top: (b.yCoord + HALF_GRID) * CELL_SIZE,
                width: CELL_SIZE * bSize.x,
                height: CELL_SIZE * bSize.z,
                backgroundColor: bgImage === 'none' ? bColor : 'transparent',
                backgroundImage: bgImage !== 'none' ? bgImage : 'none',
                backgroundSize: 'contain',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                borderRadius: bgImage === 'none' ? '8px' : '0',
                boxShadow: bgImage === 'none' ? '0 10px 15px -3px rgba(0,0,0,0.5), inset 0 2px 4px rgba(255,255,255,0.2)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                pointerEvents: 'none',
                border: bgImage === 'none' ? '2px solid rgba(0,0,0,0.2)' : 'none'
              }}
            >
              {bgImage === 'none' && (
                <div style={{ transform: `rotate(${b.rotation || 0}deg)` }}>
                  {def.icon}
                </div>
              )}
            </div>
          );
        })}

        {/* Hover Ghost */}
        {(() => {
          if (!hoverCoord || !selectedBuildingType || !bDef || activeCategory === 'roads') return null;
          
          let bSize = bDef.size ? { ...bDef.size } : { x: 1, z: 1 };
          if (buildRotation === 90 || buildRotation === 270) {
            const temp = bSize.x;
            bSize.x = bSize.z;
            bSize.z = temp;
          }
          
          let blockedReason = null;
          let outOfBounds = false;
          let hasRoadConnection = false;

          const rasterRoads = new Set();
          roads.forEach(path => {
            if (!path) return;
            for (let i = 0; i < path.length - 1; i++) {
              const p1 = path[i];
              const p2 = path[i+1];
              for (let rx = Math.min(p1.x, p2.x); rx <= Math.max(p1.x, p2.x); rx++) {
                for (let rz = Math.min(p1.z, p2.z); rz <= Math.max(p1.z, p2.z); rz++) {
                  rasterRoads.add(`${rx},${rz}`);
                }
              }
            }
          });
          
          for (let i = 0; i < bSize.x; i++) {
            for (let j = 0; j < bSize.z; j++) {
              const gx = hoverCoord.x + i;
              const gz = hoverCoord.z + j;
              
              const t = getTerrainType(gx, gz);
              if (t === 'mountain') blockedReason = "Cannot build on mountains.";
              if (t === 'water' && selectedBuildingType !== 'Water Treatment') blockedReason = "Cannot build on water.";
              if (rasterRoads.has(`${gx},${gz}`)) blockedReason = "Cannot build on roads.";
              
              const cx = Math.floor((gx + 10) / 20);
              const cz = Math.floor((gz + 10) / 20);
              const chunkId = `chunk_${cx}_${cz}`;
              if (chunkId !== 'chunk_0_0' && (!unlockedLand || !unlockedLand.includes(chunkId))) {
                outOfBounds = true;
              }

              if (
                rasterRoads.has(`${gx-1},${gz}`) || 
                rasterRoads.has(`${gx+1},${gz}`) || 
                rasterRoads.has(`${gx},${gz-1}`) || 
                rasterRoads.has(`${gx},${gz+1}`)
              ) {
                hasRoadConnection = true;
              }
            }
          }

          if (outOfBounds) blockedReason = "Out of bounds";
          if (!hasRoadConnection && roads.length > 0 && selectedBuildingType !== 'Small Farm') blockedReason = "No road connection";

          const isValid = !blockedReason && !outOfBounds;
          const validColor = isValid ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)';
          return (
            <div 
              style={{
                position: 'absolute',
                left: (hoverCoord.x + HALF_GRID) * CELL_SIZE,
                top: (hoverCoord.z + HALF_GRID) * CELL_SIZE,
                width: CELL_SIZE * bSize.x,
                height: CELL_SIZE * bSize.z,
                backgroundColor: validColor,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                pointerEvents: 'none',
                boxShadow: `0 0 20px ${validColor}`,
                border: `2px solid ${(blockedReason || outOfBounds) ? '#EF4444' : '#10B981'}`,
                transition: 'all 0.1s ease'
              }}
            >
              <div style={{ transform: `rotate(${buildRotation}deg)` }}>
                {bDef.icon}
              </div>
              {!isValid && (
                <div style={{
                  position: 'absolute',
                  top: '-30px',
                  whiteSpace: 'nowrap',
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  pointerEvents: 'none'
                }}>
                  {blockedReason}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* Building Hover Tooltip */}
      {hoveredBuilding && buildingsDict[hoveredBuilding.type] && (
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          color: 'white',
          padding: '10px 15px',
          borderRadius: '8px',
          pointerEvents: 'none',
          zIndex: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          boxShadow: '0 10px 15px rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)'
        }}>
          <h4 style={{ margin: 0, color: buildingsDict[hoveredBuilding.type].color }}>
            {buildingsDict[hoveredBuilding.type].icon} {hoveredBuilding.type}
          </h4>
          <div style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', gap: '10px' }}>
            <span>Pop: {buildingsDict[hoveredBuilding.type].popCapacity}</span>
            <span>Jobs: {buildingsDict[hoveredBuilding.type].jobs}</span>
            <span>Maint: ${buildingsDict[hoveredBuilding.type].maintenance}/m</span>
          </div>
        </div>
      )}

      {/* Zoom Controls */}
      <div style={{ position: 'absolute', bottom: '2rem', right: '320px', display: 'flex', flexDirection: 'column', gap: '0.5rem', zIndex: 10 }}>
        <button 
          onPointerDown={(e) => { e.stopPropagation(); setZoom(z => Math.min(z + 0.5, 3)); }}
          style={{ width: '40px', height: '40px', borderRadius: '50%', border: 'none', backgroundColor: '#1e293b', color: 'white', fontSize: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
        >+</button>
        <button 
          onPointerDown={(e) => { e.stopPropagation(); setZoom(z => Math.max(z - 0.5, 0.5)); }}
          style={{ width: '40px', height: '40px', borderRadius: '50%', border: 'none', backgroundColor: '#1e293b', color: 'white', fontSize: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
        >-</button>
      </div>
    </div>
  );
}
