import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import './mozambique.css';
import {
  realProvinces,
  allDistricts,
  allConnections,
} from './realMozambiqueSvgMap.js';

// Predefined regional viewports
const regionViewBoxes = {
  Todas: { viewBox: '0 0 720 960', title: 'Moçambique Completo (11 Províncias, 159 Distritos)' },
  Sul: { viewBox: '80 660 360 300', title: 'Região Sul (Maputo Cidade, Maputo, Gaza, Inhambane)' },
  Centro: { viewBox: '110 350 430 350', title: 'Região Centro (Sofala, Manica, Tete, Zambézia)' },
  Norte: { viewBox: '310 20 400 390', title: 'Região Norte (Nampula, Cabo Delgado, Niassa)' },
};

export const MozambiqueNetworkMap = () => {
  // Find a prominent starting node (Cidade de Maputo or Matola)
  const defaultDistrict =
    allDistricts.find((d) => d.name.toLowerCase().includes('cidade de maputo')) ||
    allDistricts[0];

  const [selectedDistrictId, setSelectedDistrictId] = useState(defaultDistrict.id);
  const [hoveredDistrictId, setHoveredDistrictId] = useState(null);
  const [selectedProvinceName, setSelectedProvinceName] = useState('Todas');
  const [regionFilter, setRegionFilter] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiveStreaming, setIsLiveStreaming] = useState(true);
  const [displayMode, setDisplayMode] = useState('all'); // 'all' (all 159 districts) | 'capitals' (provincial hubs)

  // Determine currently active district
  const activeDistrictId = hoveredDistrictId || selectedDistrictId;
  const activeDistrict =
    allDistricts.find((d) => d.id === activeDistrictId) || defaultDistrict;

  // Compute active viewBox based on province or region selection
  const currentView = useMemo(() => {
    if (selectedProvinceName !== 'Todas') {
      const provObj = realProvinces.find((p) => p.name === selectedProvinceName);
      if (provObj && provObj.bounds) {
        const [[minX, minY], [maxX, maxY]] = provObj.bounds;
        const padX = 25;
        const padY = 25;
        const width = Math.max(maxX - minX + padX * 2, 140);
        const height = Math.max(maxY - minY + padY * 2, 140);
        const startX = minX - padX;
        const startY = minY - padY;
        return {
          viewBox: `${startX} ${startY} ${width} ${height}`,
          title: `Província de ${provObj.name} (${allDistricts.filter((d) => d.province === provObj.name).length} Distritos)`,
        };
      }
    }
    return regionViewBoxes[regionFilter] || regionViewBoxes.Todas;
  }, [regionFilter, selectedProvinceName]);

  // Filter visible districts based on region and province
  const visibleDistricts = useMemo(() => {
    return allDistricts.filter((d) => {
      if (selectedProvinceName !== 'Todas' && d.province !== selectedProvinceName) {
        return false;
      }
      if (regionFilter !== 'Todas' && d.region !== regionFilter) {
        return false;
      }
      if (displayMode === 'capitals' && !d.isCapital && d.id !== activeDistrictId) {
        return false;
      }
      return true;
    });
  }, [regionFilter, selectedProvinceName, displayMode, activeDistrictId]);

  // Set of connected district IDs for the active district
  const activeConnectionDetails = useMemo(() => {
    const directLinks = allConnections.filter(
      (c) => c.from === activeDistrict.id || c.to === activeDistrict.id
    );
    const connectedNeighborIds = new Set();
    directLinks.forEach((c) => {
      connectedNeighborIds.add(c.from === activeDistrict.id ? c.to : c.from);
    });
    return {
      links: directLinks,
      neighborIds: connectedNeighborIds,
    };
  }, [activeDistrict.id]);

  // Search filtered districts list for dropdown / autocomplete
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return allDistricts
      .filter((d) => d.name.toLowerCase().includes(q) || d.province.toLowerCase().includes(q))
      .slice(0, 8);
  }, [searchQuery]);

  // Reset all filters to national overview
  const handleReset = () => {
    setRegionFilter('Todas');
    setSelectedProvinceName('Todas');
    setSearchQuery('');
    setDisplayMode('all');
    setSelectedDistrictId(defaultDistrict.id);
  };

  // Handle selecting a district from search or click
  const selectDistrict = (district) => {
    setSelectedDistrictId(district.id);
    setSearchQuery('');
  };

  // Handle region filter click
  const handleRegionClick = (reg) => {
    setRegionFilter(reg);
    setSelectedProvinceName('Todas');
    // Select first district in region
    const firstInReg = allDistricts.find((d) => (reg === 'Todas' ? true : d.region === reg));
    if (firstInReg) setSelectedDistrictId(firstInReg.id);
  };

  // Handle province selector change
  const handleProvinceChange = (e) => {
    const prov = e.target.value;
    setSelectedProvinceName(prov);
    if (prov !== 'Todas') {
      const matchDist = allDistricts.find((d) => d.province === prov);
      if (matchDist) {
        setSelectedDistrictId(matchDist.id);
        setRegionFilter(matchDist.region);
      }
    }
  };

  // Curved SVG path between two districts
  const getCurvedPath = (fromDist, toDist, type) => {
    const dx = toDist.x - fromDist.x;
    const dy = toDist.y - fromDist.y;
    const curvature =
      type === 'trunk_express' ? 0.2 : type === 'cross_provincial' ? 0.15 : 0.08;
    const mx = (fromDist.x + toDist.x) / 2 - dy * curvature;
    const my = (fromDist.y + toDist.y) / 2 + dx * curvature;
    return `M ${fromDist.x},${fromDist.y} Q ${mx},${my} ${toDist.x},${toDist.y}`;
  };

  // Fast lookup map for districts by ID
  const districtMap = useMemo(() => {
    const map = new Map();
    allDistricts.forEach((d) => map.set(d.id, d));
    return map;
  }, []);

  return (
    <div id="mozambique-full-mesh-section" className="mz-map-section">
      <div className="mz-container">


        {/* Map Stage + Data Card Grid */}
        <div className="mz-stage-grid">
          
          {/* MAP CANVAS */}
          <div className="mz-map-frame">

            {/* Interactive SVG Canvas */}
            <div className="mz-canvas-container">
              <svg
                viewBox={currentView.viewBox}
                className="mz-svg-element"
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  {/* Subtle Grid */}
                  <pattern id="cartoGridFull" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(56, 189, 248, 0.035)" strokeWidth="0.8" />
                  </pattern>

                  {/* Province Background Gradients */}
                  <linearGradient id="landGradientFull" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#082142" />
                    <stop offset="100%" stopColor="#03152d" />
                  </linearGradient>

                  <linearGradient id="activeProvinceGradFull" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0284c7" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#0369a1" stopOpacity="0.2" />
                  </linearGradient>

                  {/* Glow Filters */}
                  <filter id="cyanGlowFull" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="2.5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                  <filter id="strongGlowFull" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Coordinate Grid Background */}
                <rect x="0" y="0" width="720" height="960" fill="url(#cartoGridFull)" />

                {/* LAYER 1: 11 PROVINCE CARTOGRAPHIC POLYGONS */}
                <g id="real-provinces-layer">
                  {realProvinces.map((prov) => {
                    const isSelected =
                      selectedProvinceName === prov.name || activeDistrict.province === prov.name;
                    return (
                      <g key={prov.id}>
                        <path
                          d={prov.d}
                          fill={isSelected ? 'url(#activeProvinceGradFull)' : 'url(#landGradientFull)'}
                          stroke={isSelected ? '#38bdf8' : 'rgba(56, 189, 248, 0.25)'}
                          strokeWidth={isSelected ? 1.5 : 0.8}
                          strokeLinejoin="round"
                          className="mz-province-path"
                          onClick={() => {
                            setSelectedProvinceName(prov.name);
                            const firstInP = allDistricts.find((d) => d.province === prov.name);
                            if (firstInP) setSelectedDistrictId(firstInP.id);
                          }}
                        >
                          <title>Província de {prov.name} (Moçambique)</title>
                        </path>

                        {/* Province Name Label */}
                        <text
                          x={prov.center[0]}
                          y={prov.center[1]}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="700"
                          letterSpacing="0.06em"
                          fill={isSelected ? '#38bdf8' : 'rgba(148, 163, 184, 0.35)'}
                          className="mz-province-label"
                        >
                          {prov.name}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* LAYER 2: INTERCONNECTIVITY NETWORK MESH (406 Links) */}
                <g id="real-paths-layer">
                  {allConnections.map((conn) => {
                    const fromDist = districtMap.get(conn.from);
                    const toDist = districtMap.get(conn.to);
                    if (!fromDist || !toDist) return null;

                    const isDirectlyConnected =
                      conn.from === activeDistrict.id || conn.to === activeDistrict.id;
                    const isTrunk = conn.type === 'trunk_express';
                    const isCross = conn.type === 'cross_provincial';

                    const pathString = getCurvedPath(fromDist, toDist, conn.type);

                    // Dim lines if a specific province is selected and link is outside
                    const isOutsideSelectedProv =
                      selectedProvinceName !== 'Todas' &&
                      fromDist.province !== selectedProvinceName &&
                      toDist.province !== selectedProvinceName;

                    if (isOutsideSelectedProv && !isDirectlyConnected) {
                      return null;
                    }

                    return (
                      <g key={conn.id}>
                        {/* Static Track Line */}
                        <path
                          d={pathString}
                          fill="none"
                          stroke={
                            isDirectlyConnected
                              ? '#38bdf8'
                              : isTrunk
                              ? 'rgba(56, 189, 248, 0.65)'
                              : isCross
                              ? 'rgba(96, 165, 250, 0.35)'
                              : 'rgba(30, 58, 138, 0.28)'
                          }
                          strokeWidth={
                            isDirectlyConnected ? 2.8 : isTrunk ? 1.6 : 0.8
                          }
                          strokeDasharray={isTrunk ? '6 3' : 'none'}
                          filter={isDirectlyConnected ? 'url(#cyanGlowFull)' : undefined}
                          className="mz-mesh-track"
                        />

                        {/* Animated Flow Pulse */}
                        {isLiveStreaming && (isDirectlyConnected || isTrunk) && (
                          <path
                            d={pathString}
                            fill="none"
                            stroke={isDirectlyConnected ? '#ffffff' : '#38bdf8'}
                            strokeWidth={isDirectlyConnected ? 2.2 : 1.2}
                            strokeDasharray={isDirectlyConnected ? '6 12' : '4 12'}
                            filter={isDirectlyConnected ? 'url(#strongGlowFull)' : 'url(#cyanGlowFull)'}
                            className={
                              isDirectlyConnected
                                ? 'leaflet-flow-path-fast'
                                : 'leaflet-flow-path'
                            }
                          />
                        )}
                      </g>
                    );
                  })}
                </g>

                {/* LAYER 3: 159 DISTRICT NODES */}
                <g id="real-nodes-layer">
                  {visibleDistricts.map((dist) => {
                    const isActive = dist.id === activeDistrict.id;
                    const isNeighbor = activeConnectionDetails.neighborIds.has(dist.id);
                    const isCapital = dist.isCapital;

                    return (
                      <g
                        key={dist.id}
                        className="mz-district-node"
                        onMouseEnter={() => setHoveredDistrictId(dist.id)}
                        onMouseLeave={() => setHoveredDistrictId(null)}
                        onClick={() => setSelectedDistrictId(dist.id)}
                      >
                        {/* Enlarged transparent touch hit area */}
                        <circle cx={dist.x} cy={dist.y} r="10" fill="transparent" />

                        {/* Pulsing Radar Ring on Active or Capital Nodes */}
                        {isCapital && isLiveStreaming && (
                          <circle
                            cx={dist.x}
                            cy={dist.y}
                            r={isActive ? 16 : 9}
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="1.2"
                            opacity="0.6"
                            className="mz-radar-ping"
                            style={{ transformOrigin: `${dist.x}px ${dist.y}px` }}
                          />
                        )}

                        {/* Active Selection Ring */}
                        {isActive && (
                          <circle
                            cx={dist.x}
                            cy={dist.y}
                            r="12"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="1.6"
                            filter="url(#strongGlowFull)"
                          />
                        )}

                        {/* Neighbor Ring */}
                        {isNeighbor && (
                          <circle
                            cx={dist.x}
                            cy={dist.y}
                            r="6.5"
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="1"
                            strokeDasharray="2 2"
                          />
                        )}

                        {/* Outer Dot */}
                        <circle
                          cx={dist.x}
                          cy={dist.y}
                          r={isActive ? 5.5 : isCapital ? 4.5 : 2.5}
                          fill={
                            isActive
                              ? '#38bdf8'
                              : isCapital
                              ? '#0284c7'
                              : isNeighbor
                              ? '#38bdf8'
                              : '#0369a1'
                          }
                          stroke={isActive ? '#ffffff' : isCapital ? '#bae6fd' : '#38bdf8'}
                          strokeWidth={isActive ? 1.8 : 0.8}
                          filter={isActive ? 'url(#cyanGlowFull)' : undefined}
                          className="mz-district-dot"
                        />

                        {/* Inner Core Dot */}
                        <circle
                          cx={dist.x}
                          cy={dist.y}
                          r={isActive ? 2.2 : isCapital ? 1.6 : 0.9}
                          fill="#ffffff"
                        />

                        {/* Label (Always on capitals, active node, or zoomed-in view) */}
                        {(isCapital || isActive || isNeighbor || selectedProvinceName !== 'Todas') && (
                          <text
                            x={dist.x + (dist.x > 540 ? -7 : 7)}
                            y={dist.y + 3}
                            textAnchor={dist.x > 540 ? 'end' : 'start'}
                            fontSize={isActive ? '11' : isCapital ? '9.5' : '8'}
                            fontWeight={isActive ? '800' : isCapital ? '700' : '500'}
                            fill={isActive ? '#ffffff' : isNeighbor ? '#bae6fd' : '#e2e8f0'}
                            filter={isActive ? 'url(#cyanGlowFull)' : undefined}
                            className="mz-district-label"
                          >
                            {dist.name}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>

            {/* Bottom Instructional Note */}
          </div>

        </div>

      </div>
    </div>
  );
};
