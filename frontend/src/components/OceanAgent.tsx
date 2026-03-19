import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AnimationMixer, AnimationAction } from 'three';

export interface AgentState {
  id: number;
  position: THREE.Vector3;
  battery: number; // 0-1
  steps: number;
  reward: number;
  mode: 'Idle' | 'Walking' | 'Running' | 'Dance' | 'Death' | 'Sitting' | 'Standing';
  speed: number; // units per second
  target?: THREE.Vector3;
}

export class OceanAgent {
  private scene: THREE.Scene;
  private model: THREE.Group | null = null;
  private mixer: AnimationMixer | null = null;
  private actions: { [key: string]: AnimationAction } = {};
  private activeAction: AnimationAction | null = null;
  private previousAction: AnimationAction | null = null;
  private state: AgentState;
  private target: THREE.Vector3 | null = null;
  private direction: THREE.Vector3 = new THREE.Vector3();
  private isMoving: boolean = false;
  private batteryDrainRate: number = 0.0001; // per second
  private rewardAccumulation: number = 0;
  public visitedMarkers: Set<number> = new Set();
  public pathQueue: THREE.Vector3[] = [];

  constructor(scene: THREE.Scene, initialState: AgentState) {
    this.scene = scene;
    this.state = initialState;
    // Create fallback model immediately so agent is visible right away
    this.createFallbackModel();
    // Then try to load the GLTF model (will replace fallback if successful)
    this.loadModel().catch(err => {
      console.error(`Agent ${this.state.id}: Error loading model:`, err);
    });
  }

  private async loadModel() {
    const loader = new GLTFLoader();

    try {
      // Try to load the robot model from Three.js examples
      const gltf = await new Promise<any>((resolve, reject) => {
        loader.load(
          'https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb',
          resolve,
          undefined,
          reject
        );
      });

      if (!gltf || !gltf.scene) {
        console.warn(`Agent ${this.state.id}: GLTF scene is null`);
        return;
      }

      // Store and remove old fallback model
      const oldModel = this.model;
      if (oldModel && oldModel.parent) {
        this.scene.remove(oldModel);
        oldModel.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose();
            if (child.material instanceof THREE.Material) {
              child.material.dispose();
            }
          }
        });
      }

      // Clone and setup new model
      const newModel = gltf.scene.clone();
      if (!newModel) {
        console.warn(`Agent ${this.state.id}: Failed to clone GLTF model`);
        return;
      }

      // Use local variable to avoid TypeScript null issues
      const model = newModel;
      this.model = model;

      model.scale.set(27, 27, 27); // Make robots 3x bigger (27x total scale)
      model.position.copy(this.state.position);

      // Ensure model is visible
      model.traverse((child: THREE.Object3D) => {
        if (child instanceof THREE.Mesh) {
          child.visible = true;
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      this.scene.add(model);

      console.log(`Agent ${this.state.id} GLTF model loaded at position:`, this.state.position);

      // Setup animations
      this.mixer = new AnimationMixer(model);
      const animations = gltf.animations;

      for (let i = 0; i < animations.length; i++) {
        const clip = animations[i];
        const action = this.mixer.clipAction(clip);
        this.actions[clip.name] = action;

        // Set one-time actions
        const oneTimeActions = ['Death', 'Sitting', 'Standing', 'Jump', 'Yes', 'No', 'Wave', 'Punch', 'ThumbsUp'];
        if (oneTimeActions.indexOf(clip.name) >= 0) {
          action.clampWhenFinished = true;
          action.loop = THREE.LoopOnce;
        }
      }

      // Start with Idle animation
      this.fadeToAction('Idle', 0);
    } catch (error) {
      console.warn(`Agent ${this.state.id}: Failed to load robot model, using fallback:`, error);
      // Fallback model is already created in constructor
    }
  }

  private createFallbackModel() {
    // Create a simple robot-like shape as fallback - make it larger and more visible
    const group = new THREE.Group();

    // Body - larger and brighter (9x size increase from original)
    const bodyGeometry = new THREE.BoxGeometry(360, 540, 270);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ffff, // Bright cyan
      emissive: 0x004444,
      emissiveIntensity: 0.5
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 270; // Adjusted for 9x size
    group.add(body);

    // Head - larger (9x size increase from original)
    const headGeometry = new THREE.BoxGeometry(270, 270, 270);
    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      emissive: 0x004444,
      emissiveIntensity: 0.5
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 675; // Adjusted for 9x size
    group.add(head);

    // Eyes - make it more visible (9x size increase from original)
    const eyeGeometry = new THREE.SphereGeometry(45, 8, 8);
    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
      emissiveIntensity: 1.0
    });

    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-72, 720, 135); // Adjusted for 9x size
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(72, 720, 135); // Adjusted for 9x size
    group.add(rightEye);

    // Arms (9x size increase from original)
    const armGeometry = new THREE.BoxGeometry(90, 360, 90);
    const armMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      emissive: 0x004444,
      emissiveIntensity: 0.5
    });

    const leftArm = new THREE.Mesh(armGeometry, armMaterial);
    leftArm.position.set(-225, 360, 0); // Adjusted for 9x size
    group.add(leftArm);

    const rightArm = new THREE.Mesh(armGeometry, armMaterial);
    rightArm.position.set(225, 360, 0); // Adjusted for 9x size
    group.add(rightArm);

    // Legs (9x size increase from original)
    const legGeometry = new THREE.BoxGeometry(108, 360, 108);
    const legMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      emissive: 0x004444,
      emissiveIntensity: 0.5
    });

    const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
    leftLeg.position.set(-108, -180, 0); // Adjusted for 9x size
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
    rightLeg.position.set(108, -180, 0); // Adjusted for 9x size
    group.add(rightLeg);

    this.model = group;
    this.model.position.copy(this.state.position);

    // Ensure fallback model is visible
    this.model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.visible = true;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    this.scene.add(this.model);

    console.log(`Agent ${this.state.id} fallback model created at position:`, this.state.position);
  }

  private fadeToAction(name: string, duration: number) {
    if (!this.mixer || !this.actions[name]) return;

    this.previousAction = this.activeAction;
    this.activeAction = this.actions[name];

    if (this.previousAction !== this.activeAction) {
      if (this.previousAction) {
        this.previousAction.fadeOut(duration);
      }
    }

    this.activeAction
      .reset()
      .setEffectiveTimeScale(1)
      .setEffectiveWeight(1)
      .fadeIn(duration)
      .play();

    this.state.mode = name as AgentState['mode'];
  }

  public setTarget(target: THREE.Vector3) {
    this.target = target.clone();
    this.isMoving = true;
    this.fadeToAction('Walking', 0.3);
  }

  public setPath(path: THREE.Vector3[]) {
    this.pathQueue = [...path];
    if (this.pathQueue.length > 0) {
      this.setTarget(this.pathQueue.shift()!);
    }
  }

  public getVisitedMarkers(): Set<number> {
    return new Set(this.visitedMarkers);
  }

  public markMarkerVisited(index: number) {
    this.visitedMarkers.add(index);
    // Give reward for visiting a marker
    this.state.reward += 5;
  }

  public update(delta: number, getY: (x: number, z: number) => number) {
    // Update animation mixer
    if (this.mixer) {
      this.mixer.update(delta);
    }

    // Update battery (drains over time)
    this.state.battery = Math.max(0, this.state.battery - this.batteryDrainRate * delta);

    // If battery is low, go to Idle mode
    if (this.state.battery < 0.2 && this.state.mode !== 'Idle') {
      this.fadeToAction('Idle', 0.5);
      this.isMoving = false;
      this.target = null;
    }

    // Move towards target if we have one and battery is sufficient
    if (this.target && this.isMoving && this.state.battery > 0.2) {
      this.direction.subVectors(this.target, this.state.position);
      const distance = this.direction.length();

      if (distance > 10) {
        // Still moving towards target
        this.direction.normalize();
        const moveDistance = this.state.speed * delta;

        // Update position
        this.state.position.add(this.direction.multiplyScalar(moveDistance));

        // Keep agent on ocean floor (on top of terrain blocks)
        const worldHalfWidth = 64; // 128 / 2
        const worldHalfDepth = 64; // 128 / 2
        const gridX = Math.round((this.state.position.x / 100) + worldHalfWidth);
        const gridZ = Math.round((this.state.position.z / 100) + worldHalfDepth);
        // Clamp grid coordinates to valid range
        const clampedGridX = Math.max(0, Math.min(127, gridX));
        const clampedGridZ = Math.max(0, Math.min(127, gridZ));
        const terrainHeight = getY(clampedGridX, clampedGridZ) * 100;
        this.state.position.y = terrainHeight + 100; // On top of the block (ocean floor)

        // Rotate model to face movement direction
        if (this.model) {
          this.model.lookAt(this.state.position.clone().add(this.direction));
        }

        this.state.steps++;

        // Accumulate small reward for movement
        this.rewardAccumulation += 0.01;
      } else {
        // Reached target
        this.isMoving = false;
        this.target = null;

        // Check if there are more targets in the path queue
        if (this.pathQueue.length > 0) {
          // Move to next target in path
          this.setTarget(this.pathQueue.shift()!);
        } else {
          // Path complete, go to Idle
          this.fadeToAction('Idle', 0.5);

          // Give reward for reaching target
          this.state.reward += 10;
        }
      }
    } else if (!this.isMoving && this.state.battery > 0.2) {
      // Randomly perform actions when idle
      if (Math.random() < 0.001) { // 0.1% chance per frame
        const randomActions = ['Jump', 'Yes', 'No', 'Wave', 'Punch', 'ThumbsUp'];
        const randomAction = randomActions[Math.floor(Math.random() * randomActions.length)];
        this.fadeToAction(randomAction, 0.2);

        // Return to Idle after emote
        setTimeout(() => {
          if (this.state.mode === randomAction) {
            this.fadeToAction('Idle', 0.2);
          }
        }, 2000);
      }
    }

    // Update model position
    if (this.model) {
      this.model.position.copy(this.state.position);
    }

    // Update reward periodically
    if (this.rewardAccumulation >= 1) {
      this.state.reward += Math.floor(this.rewardAccumulation);
      this.rewardAccumulation = 0;
    }
  }

  public getState(): AgentState {
    return { ...this.state };
  }

  public getModel(): THREE.Group | null {
    return this.model;
  }

  public getDirection(): THREE.Vector3 {
    return this.direction.clone();
  }

  public rechargeBattery(amount: number) {
    this.state.battery = Math.min(1, this.state.battery + amount);
  }

  public addReward(amount: number) {
    this.state.reward += amount;
  }

  public syncState(reward: number, steps: number, mode: AgentState['mode']) {
    this.state.reward = reward;
    this.state.steps = steps;
    this.state.mode = mode;
  }

  public dispose() {
    if (this.model) {
      this.scene.remove(this.model);
      this.model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (child.material instanceof THREE.Material) {
            child.material.dispose();
          }
        }
      });
    }
    if (this.mixer) {
      this.mixer.stopAllAction();
    }
  }
}

