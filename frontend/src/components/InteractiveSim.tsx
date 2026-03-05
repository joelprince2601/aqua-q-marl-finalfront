import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import Stats from 'three/examples/jsm/libs/stats.module.js';
import { OceanParameterVisualizer } from './OceanParameterVisualizer';
import { OceanAgent } from './OceanAgent';
import type { AgentState } from './OceanAgent';
import axios from 'axios';
import { LAYERS } from '../lib/constants';
import { Globe } from 'lucide-react';

export function InteractiveSim() {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const statsRef = useRef<Stats | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const directionRef = useRef(new THREE.Vector3());
  const isFlyingRef = useRef(false);
  const lastSpacePressRef = useRef(0);
  const [isFlying, setIsFlying] = useState(false);
  const visualizerRef = useRef<OceanParameterVisualizer | null>(null);
  const [activeParameter, setActiveParameter] = useState(0);
  const [showParameters, setShowParameters] = useState(true);
  const [showAgents, setShowAgents] = useState(true);
  const heightDataRef = useRef<number[] | null>(null);
  const getYFunctionRef = useRef<((x: number, z: number) => number) | null>(null);
  const agentsRef = useRef<OceanAgent[]>([]);
  const [agentStates, setAgentStates] = useState<AgentState[]>([]);

  useEffect(() => {
    if (!mountRef.current) return;

    const container = mountRef.current;
    const worldWidth = 128;
    const worldDepth = 128;
    const worldHalfWidth = worldWidth / 2;
    const worldHalfDepth = worldDepth / 2;

    // Generate height data
    const data = generateHeight(worldWidth, worldDepth);
    heightDataRef.current = data;

    function generateHeight(width: number, height: number): number[] {
      const data: number[] = [];
      const perlin = new ImprovedNoise();
      const size = width * height;
      const z = Math.random() * 100;
      let quality = 2;

      for (let j = 0; j < 4; j++) {
        if (j === 0) {
          for (let i = 0; i < size; i++) {
            data[i] = 0;
          }
        }

        for (let i = 0; i < size; i++) {
          const x = i % width;
          const y = (i / width) | 0;
          data[i] += perlin.noise(x / quality, y / quality, z) * quality;
        }

        quality *= 4;
      }

      return data;
    }

    function getY(x: number, z: number): number {
      return (data[x + z * worldWidth] * 0.15) | 0;
    }

    getYFunctionRef.current = getY;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      1,
      20000
    );
    const startY = getY(worldHalfWidth, worldHalfDepth) * 100 + 100;
    camera.position.set(0, startY, 0);
    camera.lookAt(0, startY, -1);
    cameraRef.current = camera;

    // Scene setup with ocean-themed sky
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x4a90e2); // Ocean blue sky
    scene.fog = new THREE.Fog(0x4a90e2, 500, 20000); // Ocean blue fog
    sceneRef.current = scene;

    // Initialize ocean parameter visualizer
    const visualizer = new OceanParameterVisualizer(scene);
    visualizerRef.current = visualizer;

    // Initialize 3 agents - spawn them on the ocean floor
    const agents: OceanAgent[] = [];

    for (let i = 0; i < 3; i++) {
      // Spawn at grid-aligned positions
      const gridX = Math.floor(Math.random() * worldWidth);
      const gridZ = Math.floor(Math.random() * worldDepth);
      const startX = (gridX - worldHalfWidth) * 100;
      const startZ = (gridZ - worldHalfDepth) * 100;
      // Spawn directly on ocean floor (terrain height + base height)
      const terrainHeight = getY(gridX, gridZ) * 100;
      const startY = terrainHeight + 100; // On top of the block

      const agentState: AgentState = {
        id: i + 1,
        position: new THREE.Vector3(startX, startY, startZ),
        battery: 0.8 + Math.random() * 0.2, // 80-100%
        steps: 0,
        reward: 0,
        mode: 'Idle',
        speed: 50 + Math.random() * 50 // 50-100 units per second
      };

      const agent = new OceanAgent(scene, agentState);
      agents.push(agent);
    }

    agentsRef.current = agents;

    // Create block geometries
    const matrix = new THREE.Matrix4();

    const pxGeometry = new THREE.PlaneGeometry(100, 100);
    (pxGeometry.attributes.uv as THREE.BufferAttribute).array[1] = 0.5;
    (pxGeometry.attributes.uv as THREE.BufferAttribute).array[3] = 0.5;
    pxGeometry.rotateY(Math.PI / 2);
    pxGeometry.translate(50, 0, 0);

    const nxGeometry = new THREE.PlaneGeometry(100, 100);
    (nxGeometry.attributes.uv as THREE.BufferAttribute).array[1] = 0.5;
    (nxGeometry.attributes.uv as THREE.BufferAttribute).array[3] = 0.5;
    nxGeometry.rotateY(-Math.PI / 2);
    nxGeometry.translate(-50, 0, 0);

    const pyGeometry = new THREE.PlaneGeometry(100, 100);
    (pyGeometry.attributes.uv as THREE.BufferAttribute).array[5] = 0.5;
    (pyGeometry.attributes.uv as THREE.BufferAttribute).array[7] = 0.5;
    pyGeometry.rotateX(-Math.PI / 2);
    pyGeometry.translate(0, 50, 0);

    const pzGeometry = new THREE.PlaneGeometry(100, 100);
    (pzGeometry.attributes.uv as THREE.BufferAttribute).array[1] = 0.5;
    (pzGeometry.attributes.uv as THREE.BufferAttribute).array[3] = 0.5;
    pzGeometry.translate(0, 0, 50);

    const nzGeometry = new THREE.PlaneGeometry(100, 100);
    (nzGeometry.attributes.uv as THREE.BufferAttribute).array[1] = 0.5;
    (nzGeometry.attributes.uv as THREE.BufferAttribute).array[3] = 0.5;
    nzGeometry.rotateY(Math.PI);
    nzGeometry.translate(0, 0, -50);

    // Build terrain
    const geometries: THREE.BufferGeometry[] = [];

    for (let z = 0; z < worldDepth; z++) {
      for (let x = 0; x < worldWidth; x++) {
        const h = getY(x, z);

        matrix.makeTranslation(
          x * 100 - worldHalfWidth * 100,
          h * 100,
          z * 100 - worldHalfDepth * 100
        );

        const px = getY(x + 1, z);
        const nx = getY(x - 1, z);
        const pz = getY(x, z + 1);
        const nz = getY(x, z - 1);

        geometries.push(pyGeometry.clone().applyMatrix4(matrix));

        if ((px !== h && px !== h + 1) || x === 0) {
          geometries.push(pxGeometry.clone().applyMatrix4(matrix));
        }

        if ((nx !== h && nx !== h + 1) || x === worldWidth - 1) {
          geometries.push(nxGeometry.clone().applyMatrix4(matrix));
        }

        if ((pz !== h && pz !== h + 1) || z === worldDepth - 1) {
          geometries.push(pzGeometry.clone().applyMatrix4(matrix));
        }

        if ((nz !== h && nz !== h + 1) || z === 0) {
          geometries.push(nzGeometry.clone().applyMatrix4(matrix));
        }
      }
    }

    const geometry = BufferGeometryUtils.mergeGeometries(geometries);
    geometry.computeBoundingSphere();

    // Create ocean-themed texture (water, sand, coral colors)
    const createOceanTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d')!;

      // Create ocean-themed block texture with water, sand, and coral colors
      // Top face - sand/beach color
      ctx.fillStyle = '#e8d5b7'; // Sand color
      ctx.fillRect(0, 0, 128, 128);

      // Side faces - water blue gradient
      ctx.fillStyle = '#1e90ff'; // Ocean blue
      ctx.fillRect(128, 0, 128, 128);

      // Add some coral/pink accents
      ctx.fillStyle = '#ff6b9d'; // Coral pink
      ctx.fillRect(0, 128, 64, 64);

      // Deep ocean blue
      ctx.fillStyle = '#006994'; // Deep ocean
      ctx.fillRect(64, 128, 64, 64);

      // More water variations
      ctx.fillStyle = '#4a90e2'; // Light ocean
      ctx.fillRect(128, 128, 128, 128);

      // Add some texture with noise
      for (let i = 0; i < 100; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.3})`;
        ctx.fillRect(x, y, 2, 2);
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.NearestFilter;
      return texture;
    };

    const texture = createOceanTexture();

    const material = new THREE.MeshLambertMaterial({
      map: texture,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Lighting - ocean-themed (softer, bluer)
    const ambientLight = new THREE.AmbientLight(0x87ceeb, 0.6); // Sky blue ambient
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 0.5).normalize();
    scene.add(directionalLight);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Keyboard controls
    const keys = keysRef.current;
    const moveSpeed = 100; // 1 block per second (100 units per second)
    const rotateSpeed = 0.05;

    const handleKeyDown = (event: KeyboardEvent) => {
      keys[event.code] = true;

      // Double spacebar detection for flying mode
      if (event.code === 'Space') {
        const now = Date.now();
        if (now - lastSpacePressRef.current < 300) { // 300ms window for double press
          isFlyingRef.current = !isFlyingRef.current;
          setIsFlying(isFlyingRef.current);
        }
        lastSpacePressRef.current = now;
        event.preventDefault(); // Prevent page scroll
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      keys[event.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Stats
    const stats = new Stats();
    stats.dom.style.position = 'absolute';
    stats.dom.style.top = '0px';
    stats.dom.style.left = '0px';
    container.appendChild(stats.dom);
    statsRef.current = stats;

    // Clock for delta time
    const clock = new THREE.Clock();

    // Animation loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);

      const delta = clock.getDelta();

      const isFlying = isFlyingRef.current;

      // Handle rotation (left/right arrows)
      if (keys['ArrowLeft']) {
        camera.rotateY(rotateSpeed);
      }
      if (keys['ArrowRight']) {
        camera.rotateY(-rotateSpeed);
      }

      // Movement vector
      const moveVector = new THREE.Vector3();

      if (isFlying) {
        // Flying mode: use same arrow keys but for 3D movement
        // Up/Down: vertical movement
        // Left/Right: horizontal rotation (already handled above)
        // W/S: forward/backward movement

        // Vertical movement (up/down arrows)
        if (keys['ArrowUp']) {
          moveVector.y += moveSpeed * delta;
        }
        if (keys['ArrowDown']) {
          moveVector.y -= moveSpeed * delta;
        }

        // Forward/backward movement (W/S keys)
        directionRef.current.set(0, 0, -1);
        directionRef.current.applyQuaternion(camera.quaternion);
        directionRef.current.normalize();

        if (keys['KeyW']) {
          moveVector.add(directionRef.current.clone().multiplyScalar(moveSpeed * delta));
        }
        if (keys['KeyS']) {
          moveVector.add(directionRef.current.clone().multiplyScalar(-moveSpeed * delta));
        }

        // Strafe left/right (A/D keys)
        if (keys['KeyA']) {
          const leftDir = new THREE.Vector3();
          leftDir.setFromMatrixColumn(camera.matrixWorld, 0);
          leftDir.multiplyScalar(-1);
          leftDir.y = 0; // Keep horizontal
          leftDir.normalize();
          moveVector.add(leftDir.multiplyScalar(moveSpeed * delta));
        }
        if (keys['KeyD']) {
          const rightDir = new THREE.Vector3();
          rightDir.setFromMatrixColumn(camera.matrixWorld, 0);
          rightDir.y = 0; // Keep horizontal
          rightDir.normalize();
          moveVector.add(rightDir.multiplyScalar(moveSpeed * delta));
        }
      } else {
        // Ground mode: up/down arrows move forward/backward, left/right rotate
        if (keys['ArrowUp'] || keys['ArrowDown']) {
          directionRef.current.set(0, 0, -1);
          directionRef.current.applyQuaternion(camera.quaternion);
          directionRef.current.y = 0; // Keep movement horizontal
          directionRef.current.normalize();

          if (keys['ArrowUp']) {
            moveVector.add(directionRef.current.clone().multiplyScalar(moveSpeed * delta));
          }
          if (keys['ArrowDown']) {
            moveVector.add(directionRef.current.clone().multiplyScalar(-moveSpeed * delta));
          }
        }
      }

      // Apply movement directly (no velocity/damping for more responsive control)
      camera.position.add(moveVector);

      // Get height function for terrain and agents
      const getY = getYFunctionRef.current;

      // Keep camera above terrain (only in ground mode)
      if (!isFlying && getY) {
        const terrainHeight = getY(
          Math.round((camera.position.x + worldHalfWidth * 100) / 100),
          Math.round((camera.position.z + worldHalfDepth * 100) / 100)
        ) * 100 + 100;
        if (camera.position.y < terrainHeight) {
          camera.position.y = terrainHeight;
        }
      }

      // Update ocean parameter visualizations
      if (visualizerRef.current) {
        visualizerRef.current.updateAnimations();
      }

      // Update agents with pathfinding to visit markers
      if (getY && visualizerRef.current) {
        const visualizer = visualizerRef.current;
        agentsRef.current.forEach((agent) => {
          agent.update(delta, getY);

          // If agent has no target and no path, calculate new path to nearest unvisited marker
          const state = agent.getState();
          if (!state.target && agent.pathQueue.length === 0) {
            const markerPositions = visualizer.getMarkerPositions();
            const visitedMarkers = agent.getVisitedMarkers();

            if (markerPositions.length > 0) {
              // Find nearest unvisited marker using nearest neighbor algorithm
              interface NearestMarker {
                position: THREE.Vector3;
                index: number;
              }
              let nearest: NearestMarker | null = null;
              let minDistance = Infinity;

              markerPositions.forEach((markerPos, index) => {
                if (visitedMarkers.has(index)) return;

                const distance = state.position.distanceTo(markerPos);
                if (distance < minDistance) {
                  minDistance = distance;
                  nearest = { position: markerPos.clone(), index };
                }
              });

              if (nearest !== null) {
                // Create a path to this marker (could add intermediate waypoints for smoother path)
                const nearestMarker: NearestMarker = nearest;
                const path = [nearestMarker.position];
                agent.setPath(path);
                agent.markMarkerVisited(nearestMarker.index);
              } else {
                // All markers visited, reset and start over
                agent.visitedMarkers.clear();
                // Find nearest marker again
                const allMarkers = visualizer.getMarkerPositions();
                if (allMarkers.length > 0) {
                  let nearestReset: NearestMarker | null = null;
                  let minDistReset = Infinity;

                  allMarkers.forEach((markerPos, index) => {
                    const distance = state.position.distanceTo(markerPos);
                    if (distance < minDistReset) {
                      minDistReset = distance;
                      nearestReset = { position: markerPos.clone(), index };
                    }
                  });

                  if (nearestReset !== null) {
                    const resetMarker: NearestMarker = nearestReset;
                    agent.setPath([resetMarker.position]);
                    agent.markMarkerVisited(resetMarker.index);
                  }
                }
              }
            }
          }
        });

        // Update agent states for UI (throttled to avoid too many re-renders)
        if (Math.random() < 0.1) { // 10% chance per frame to update UI
          setAgentStates(agentsRef.current.map(agent => agent.getState()));
        }
      }

      renderer.render(scene, camera);
      stats.update();
    };
    animate();

    // Handle window resize
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (renderer) {
        renderer.dispose();
      }
      if (container) {
        // Remove all children
        while (container.firstChild) {
          container.removeChild(container.firstChild);
        }
      }
      // Dispose geometries and materials
      geometry.dispose();
      material.dispose();
      if (texture) {
        texture.dispose();
      }
      if (visualizerRef.current) {
        visualizerRef.current.dispose();
      }
      // Dispose agents
      agentsRef.current.forEach(agent => agent.dispose());
      agentsRef.current = [];
    };
  }, []);

  // Fetch ocean data and create markers
  useEffect(() => {
    const fetchAndVisualizeData = async () => {
      if (!visualizerRef.current || !sceneRef.current) return;

      try {
        const API = "http://localhost:8000";
        await axios.post(`${API}/state`, { layer: activeParameter });

        // Sample the grid data to create markers - one marker every 10 blocks
        const sampleRate = 10; // Sample every 10 blocks (100 units = 1 block)
        const worldWidth = 128;
        const worldDepth = 128;
        const worldHalfWidth = worldWidth / 2;
        const worldHalfDepth = worldDepth / 2;
        const blockSize = 100; // Each block is 100 units

        // Get height calculation function
        const getY = getYFunctionRef.current;
        if (!getY) {
          console.error('Height data not available');
          return;
        }

        // Create markers across the entire terrain, aligned to grid
        // Since we don't have direct grid access, we'll create sample markers
        // In a real implementation, you'd want to pass the grid data from backend
        for (let gridX = 0; gridX < worldWidth; gridX += sampleRate) {
          for (let gridZ = 0; gridZ < worldDepth; gridZ += sampleRate) {
            // Convert grid coordinates to world coordinates (aligned to grid)
            const x = (gridX - worldHalfWidth) * blockSize;
            const z = (gridZ - worldHalfDepth) * blockSize;

            // Calculate terrain height at this grid position
            const terrainHeight = getY(gridX, gridZ) * blockSize;
            const markerHeight = terrainHeight + 100 + 50; // Place 50 units above terrain surface

            // Generate sample parameter values (in real app, get from API)
            // Use Perlin-like noise for more realistic distribution
            const noiseX = gridX / worldWidth;
            const noiseZ = gridZ / worldDepth;
            const baseValue = (Math.sin(noiseX * Math.PI * 4) * Math.cos(noiseZ * Math.PI * 4) + 1) / 2;

            const sampleData = {
              chlorophyll: Math.max(0, Math.min(1, baseValue + (Math.random() - 0.5) * 0.3)),
              oxygen: Math.max(0, Math.min(1, baseValue + (Math.random() - 0.5) * 0.3)),
              temperature: Math.max(0, Math.min(1, baseValue + (Math.random() - 0.5) * 0.3)),
              nitrate: Math.max(0, Math.min(1, baseValue + (Math.random() - 0.5) * 0.3)),
              pH: Math.max(0, Math.min(1, baseValue + (Math.random() - 0.5) * 0.3)),
              x: x,
              z: z,
              y: markerHeight
            };

            visualizerRef.current.addParameterMarker(sampleData);
          }
        }
      } catch (error) {
        console.error('Failed to fetch ocean data:', error);
      }
    };

    if (showParameters && visualizerRef.current) {
      visualizerRef.current.clearMarkers();
      visualizerRef.current.setActiveParameter(activeParameter);
      fetchAndVisualizeData();
    }
  }, [activeParameter, showParameters]);

  // Update visualizer when parameter changes
  useEffect(() => {
    if (visualizerRef.current) {
      visualizerRef.current.setActiveParameter(activeParameter);
    }
  }, [activeParameter]);

  return (
    <div className="w-full bg-black rounded-[2rem] border border-white/10 overflow-hidden relative shadow-2xl" style={{ height: 'calc(100vh - 180px)' }}>
      <div ref={mountRef} className="w-full h-full" />

      {/* Agents Status Panel - Floating Card Style */}
      {showAgents && (
        <div className="absolute top-6 left-6 bg-nixtio-card/90 backdrop-blur-md rounded-3xl p-5 border border-white/10 min-w-[240px] max-h-[500px] overflow-y-auto shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-bold text-sm tracking-wide flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-nixtio-primary"></div>
              AC-UNIT STATUS
            </h3>
            <button
              onClick={() => setShowAgents(false)}
              className="text-nixtio-muted hover:text-white transition-colors"
            >
              <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center text-[10px] hover:bg-white/10">✕</div>
            </button>
          </div>
          <div className="space-y-3">
            {agentStates.length > 0 ? (
              agentStates.map((state, index) => (
                <div key={index} className="bg-black/40 rounded-2xl p-3 border border-white/5 hover:border-nixtio-primary/30 transition-all group">
                  <div className="flex justify-between items-center mb-1">
                    <div className="font-black text-sm text-nixtio-primary/80 group-hover:text-nixtio-primary">AG-{state.id}</div>
                    <div className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-gray-300">{state.mode}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-500 font-mono mb-2">
                    <div>R: {state.reward.toFixed(1)}</div>
                    <div className="text-right">S: {state.steps}</div>
                  </div>

                  <div className="relative h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${state.battery * 100}%` }}
                      className={`h-full transition-all duration-500 ${state.battery < 0.3 ? 'bg-red-500' : 'bg-nixtio-primary'}`}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-gray-500 text-xs italic text-center py-4">Scanning Sector...</div>
            )}
          </div>
        </div>
      )}

      {/* Show button when agents panel is hidden */}
      {!showAgents && (
        <button
          onClick={() => setShowAgents(true)}
          className="absolute top-6 left-6 bg-nixtio-card hover:bg-nixtio-highlight rounded-full px-5 py-3 border border-white/10 text-white text-xs font-bold transition-all shadow-lg flex items-center gap-2"
        >
          <div className="w-2 h-2 rounded-full bg-nixtio-primary animate-pulse"></div> Show Units
        </button>
      )}

      {/* Controls Panel - Bottom Floating Bar */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-3 bg-nixtio-card/80 backdrop-blur-md rounded-full border border-white/10 shadow-2xl">
        <div className={`text-sm font-bold flex items-center gap-2 ${isFlying ? 'text-nixtio-accent' : 'text-nixtio-primary'}`}>
          {isFlying ? (
            <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-current animate-ping" /> AERIAL MODE</span>
          ) : (
            <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-current" /> GROUND MODE</span>
          )}
        </div>
        <div className="h-4 w-px bg-white/10"></div>
        <div className="text-xs text-nixtio-muted font-mono flex items-center gap-3">
          <span><b className="text-white">SPACE x2</b> Toggle Fly</span>
          <span><b className="text-white">WASD</b> Move</span>
        </div>
      </div>

      {/* Ocean Parameters Panel - Right Side */}
      <div className="absolute top-6 right-6 bg-nixtio-card/90 backdrop-blur-md rounded-3xl p-5 border border-nixtio-primary/10 min-w-[260px] shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold text-sm flex items-center gap-2">
            <Globe className="text-nixtio-secondary" size={14} />
            ENVIRONMENT
          </h3>
          <button
            onClick={() => setShowParameters(!showParameters)}
            className="text-[10px] font-bold text-nixtio-muted hover:text-white transition-colors uppercase tracking-wider"
          >
            {showParameters ? 'Collapse' : 'Expand'}
          </button>
        </div>

        {showParameters && (
          <div className="space-y-2">
            {Object.entries(LAYERS).map(([id, layer]: any) => (
              <button
                key={id}
                onClick={() => setActiveParameter(Number(id))}
                className={`w-full text-left px-4 py-3 rounded-xl text-xs transition-all border flex justify-between items-center group ${activeParameter === Number(id)
                  ? 'bg-nixtio-secondary/10 border-nixtio-secondary/50 text-white'
                  : 'bg-black/20 border-transparent text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
              >
                <div className="font-bold group-hover:translate-x-1 transition-transform">{layer.name}</div>
                <div className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${activeParameter === Number(id) ? 'bg-nixtio-secondary text-black' : 'bg-gray-800 text-gray-500'}`}>
                  {layer.unit}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

