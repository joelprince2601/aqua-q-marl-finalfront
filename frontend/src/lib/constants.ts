export const LAYERS = {
  0: { name: 'Chlorophyll', unit: 'Index', cmap: 'viridis', desc: "Chlorophyll-a concentration." },
  1: { name: 'Oxygen', unit: 'ml/L', cmap: 'plasma', desc: "Dissolved Oxygen (DO)." },
  2: { name: 'Nitrate', unit: 'µM', cmap: 'cividis', desc: "Nitrate Nutrients." },
  3: { name: 'pH', unit: 'pH', cmap: 'twilight', desc: "Ocean Acidity." },
  4: { name: 'Temperature', unit: '°C', cmap: 'inferno', desc: "Sea Surface Temperature." },
};

export const convertUnit = (val: number, type: number) => {
  // Clamp values strictly between 0 and 1 for conversion safety
  const v = Math.max(0, Math.min(1, val));
  
  switch (type) {
    case 1: return (3.0 + v * 4.0).toFixed(2);  // O2: 3.0 to 7.0 ml/L
    case 2: return (v * 5.0).toFixed(2);        // Nitrate: 0 to 5.0 µM
    case 3: return (8.0 + v * 0.25).toFixed(2); // pH: 8.00 to 8.25
    case 4: return (26.0 + v * 5.0).toFixed(1); // Temp: 26 to 31 °C
    default: return v.toFixed(2);               // Chl: 0.00 to 1.00 (Index)
  }
};

// Helper for LocalGrid colors
export const getMapColor = (val: number, cmap: string) => {
    // Return CSS color string based on value
    if (val === -1) return 'transparent';
    const v = Math.max(0, Math.min(1, val));
    
    // Simple RGB approximations for the frontend to save bandwidth
    const r = Math.floor(v * 255);
    if (cmap === 'viridis') return `rgb(${r}, ${r*0.8}, ${150-r})`;
    if (cmap === 'inferno') return `rgb(${r}, ${r*0.5}, 0)`; // Red/Yellow
    if (cmap === 'plasma') return `rgb(${r}, 0, ${255-r})`; // Purple/Red
    if (cmap === 'cividis') return `rgb(${r*0.8}, ${r*0.8}, ${100+r*0.5})`; // Blue/Yellowish
    
    return `rgb(${r}, ${r}, ${r})`; // Grayscale fallback
};