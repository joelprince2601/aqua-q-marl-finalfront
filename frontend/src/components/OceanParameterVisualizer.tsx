import * as THREE from 'three';

export interface OceanParameterData {
  chlorophyll: number;
  oxygen: number;
  temperature: number;
  nitrate: number;
  pH: number;
  x: number;
  z: number;
  y?: number; // Optional Y position, will be calculated if not provided
}

export class OceanParameterVisualizer {
  private scene: THREE.Scene;
  private markers: THREE.Group[] = [];
  private markerPositions: THREE.Vector3[] = [];
  private textures: { [key: string]: THREE.Texture } = {};
  private activeParameter: number = 0; // 0-4 for the 5 parameters

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.loadTextures();
  }

  private loadTextures() {
    const loader = new THREE.TextureLoader();

    // Chlorophyll - Green/leaf texture (using a generated green texture)
    const chlTexture = this.createChlorophyllTexture();
    this.textures['chlorophyll'] = chlTexture;

    // Oxygen - Blue/bubbly texture
    const o2Texture = this.createOxygenTexture();
    this.textures['oxygen'] = o2Texture;

    // Temperature - Fire/heat texture
    const tempTexture = this.createTemperatureTexture();
    this.textures['temperature'] = tempTexture;

    // Nitrate - Chemical/particle texture
    const no3Texture = this.createNitrateTexture();
    this.textures['nitrate'] = no3Texture;

    // pH - Acid/base indicator texture
    const phTexture = this.createpHTexture();
    this.textures['pH'] = phTexture;
  }

  private createChlorophyllTexture(): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Green leaf-like pattern
    const gradient = ctx.createLinearGradient(0, 0, 256, 256);
    gradient.addColorStop(0, '#2d5016');
    gradient.addColorStop(0.5, '#4a7c2a');
    gradient.addColorStop(1, '#6ba83a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    // Add leaf vein pattern
    ctx.strokeStyle = '#1a3009';
    ctx.lineWidth = 2;
    for (let i = 0; i < 20; i++) {
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(
        128 + Math.cos(i * 0.3) * 100,
        128 + Math.sin(i * 0.3) * 100
      );
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    return texture;
  }

  private createOxygenTexture(): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Blue bubbly pattern
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, '#1e3a5f');
    gradient.addColorStop(0.5, '#2d5aa0');
    gradient.addColorStop(1, '#4a90e2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    // Add bubble circles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = Math.random() * 15 + 5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    return texture;
  }

  private createTemperatureTexture(): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Fire/heat gradient
    const gradient = ctx.createLinearGradient(0, 0, 256, 256);
    gradient.addColorStop(0, '#000000');
    gradient.addColorStop(0.3, '#420a68');
    gradient.addColorStop(0.6, '#932667');
    gradient.addColorStop(0.8, '#dd513a');
    gradient.addColorStop(1, '#fcffa4');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    // Add heat wave pattern
    ctx.fillStyle = 'rgba(255, 200, 0, 0.2)';
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * 256,
        Math.random() * 256,
        Math.random() * 30 + 10,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    return texture;
  }

  private createNitrateTexture(): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Chemical/particle pattern
    const gradient = ctx.createLinearGradient(0, 0, 256, 256);
    gradient.addColorStop(0, '#002051');
    gradient.addColorStop(0.5, '#39456B');
    gradient.addColorStop(1, '#FDEA45');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    // Add particle dots
    ctx.fillStyle = '#BFBCC0';
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.fillRect(x, y, 2, 2);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    return texture;
  }

  private createpHTexture(): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // pH indicator colors (purple/pink gradient)
    const gradient = ctx.createLinearGradient(0, 0, 256, 256);
    gradient.addColorStop(0, '#e2d9e2');
    gradient.addColorStop(0.3, '#697c98');
    gradient.addColorStop(0.6, '#462d4e');
    gradient.addColorStop(0.8, '#883348');
    gradient.addColorStop(1, '#d09081');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    // Add pH scale pattern
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 25.6, 0);
      ctx.lineTo(i * 25.6, 256);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    return texture;
  }

  public setActiveParameter(index: number) {
    this.activeParameter = index;
    this.updateMarkers();
  }

  public addParameterMarker(data: OceanParameterData) {
    const parameterNames = ['chlorophyll', 'oxygen', 'temperature', 'nitrate', 'pH'];
    const parameterValues = [
      data.chlorophyll,
      data.oxygen,
      data.temperature,
      data.nitrate,
      data.pH
    ];

    const value = parameterValues[this.activeParameter];
    const texture = this.textures[parameterNames[this.activeParameter]];

    // Create a floating marker
    const markerGroup = new THREE.Group();

    // Create a small sphere with the parameter texture
    const geometry = new THREE.SphereGeometry(50, 16, 16);
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      emissive: new THREE.Color().setHSL(0.5, 0.5, value * 0.3),
      emissiveIntensity: value
    });

    const sphere = new THREE.Mesh(geometry, material);
    markerGroup.add(sphere);

    // Add a glow effect
    const glowGeometry = new THREE.SphereGeometry(55, 16, 16);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHSL(0.5, 0.5, value * 0.5),
      transparent: true,
      opacity: value * 0.3
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    markerGroup.add(glow);

    // Position the marker - use provided Y or calculate based on value
    const yPosition = data.y !== undefined ? data.y : (value * 200 + 50);
    markerGroup.position.set(data.x, yPosition, data.z);

    // Add pulsing animation
    const originalScale = markerGroup.scale.clone();
    const animate = () => {
      const time = Date.now() * 0.001;
      markerGroup.scale.setScalar(
        originalScale.x + Math.sin(time * 2) * 0.1 * value
      );
    };

    this.scene.add(markerGroup);
    this.markers.push(markerGroup);
    this.markerPositions.push(new THREE.Vector3(data.x, yPosition, data.z));

    // Store animation function
    (markerGroup as any).animate = animate;

    return markerGroup;
  }

  public getMarkerPositions(): THREE.Vector3[] {
    return this.markerPositions.map(pos => pos.clone());
  }

  public getNearestMarker(position: THREE.Vector3, visited: Set<number>): { position: THREE.Vector3, index: number } | null {
    let nearest: { position: THREE.Vector3, index: number } | null = null;
    let minDistance = Infinity;

    this.markerPositions.forEach((markerPos, index) => {
      if (visited.has(index)) return;

      const distance = position.distanceTo(markerPos);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = { position: markerPos.clone(), index };
      }
    });

    return nearest;
  }

  private updateMarkers() {
    // Update all markers to show the active parameter
    this.markers.forEach((marker, index) => {
      // This would need the original data to update
      // For now, we'll just update visibility
    });
  }

  public updateAnimations() {
    this.markers.forEach(marker => {
      if ((marker as any).animate) {
        (marker as any).animate();
      }
    });
  }

  public clearMarkers() {
    this.markers.forEach(marker => {
      this.scene.remove(marker);
      marker.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (child.material instanceof THREE.Material) {
            child.material.dispose();
          }
        }
      });
    });
    this.markers = [];
    this.markerPositions = [];
  }

  public dispose() {
    this.clearMarkers();
    Object.values(this.textures).forEach(texture => texture.dispose());
  }
}

