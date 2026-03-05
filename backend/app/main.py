import matplotlib
matplotlib.use('Agg') 
import matplotlib.pyplot as plt

from fastapi import FastAPI, Body
from fastapi.middleware.cors import CORSMiddleware
from .environment import OceanEnv
import io, base64, numpy as np

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

sim = OceanEnv()
CMAPS = ['viridis', 'plasma', 'inferno', 'cividis', 'twilight']

@app.post("/set_month")
def set_month(payload: dict = Body(...)):
    # Frontend sends 1-12, convert to 0-11
    month = payload.get("month", 1) - 1
    month = max(0, min(11, month))
    sim.set_month(month)
    return sim.get_state()

@app.post("/state")
def get_state(payload: dict = Body(...)):
    layer = payload.get("layer", 0)
    state = sim.get_state()
    
    # 1. Global Map Generation
    fig = plt.figure(figsize=(5, 5), dpi=150)
    ax = plt.Axes(fig, [0., 0., 1., 1.])
    ax.set_axis_off()
    fig.add_axes(ax)
    
    # Slice 4D array: [Month, Height, Width, Layer]
    month_idx = sim.current_month_idx
    layer_data = sim.grid[month_idx, :, :, layer]
    
    # Mask Land
    masked_data = np.ma.masked_where(sim.land_mask, layer_data)
    
    ax.set_facecolor("black")
    
    # IMPORTANT: interpolation='nearest' ensures crisp pixels
    ax.imshow(masked_data, cmap=CMAPS[layer], aspect='auto', origin='upper', 
              interpolation='nearest', vmin=0, vmax=1)
    
    buf = io.BytesIO()
    plt.savefig(buf, format='png', bbox_inches='tight', pad_inches=0, facecolor='black')
    plt.close(fig)
    buf.seek(0)
    b64 = base64.b64encode(buf.getvalue()).decode('utf-8')
    
    # 2. Local Grid Extraction
    local_grids = []
    for agent in state["agents"]:
        r, c = agent["r"], agent["c"]
        full_layer = sim.grid[month_idx, :, :, layer]
        padded = np.pad(full_layer, pad_width=2, mode='constant', constant_values=-1.0)
        pr, pc = r + 2, c + 2
        slice_5x5 = padded[pr-2 : pr+3, pc-2 : pc+3]
        local_grids.append(slice_5x5.tolist())

    return {
        "map_image": b64,
        "agents": state["agents"],
        "step": state["step"],
        "month": state["month"],
        "local_grids": local_grids
    }

@app.post("/step")
def step():
    return sim.step()

@app.post("/reset")
def reset():
    return sim.reset()