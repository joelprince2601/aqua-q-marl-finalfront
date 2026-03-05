import numpy as np
import os
import sys
from stable_baselines3 import PPO

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
DATA_PATH = os.path.join(BASE_DIR, "data", "processed", "ocean_grid.npy")
MODEL_PATH = os.path.join(BASE_DIR, "models", "ppo_swarm_advanced.zip")

class OceanEnv:
    def __init__(self):
        # 1. Load Data
        if os.path.exists(DATA_PATH):
            print(f"✅ Web: Loading 4D Data from {DATA_PATH}")
            self.grid = np.load(DATA_PATH) 
            if self.grid.ndim == 3:
                 self.grid = np.repeat(self.grid[np.newaxis, ...], 12, axis=0)
        else:
            self.grid = np.random.rand(12, 50, 50, 5).astype(np.float32)
        
        self.num_months, self.grid_h, self.grid_w, _ = self.grid.shape
        annual_mean = np.mean(self.grid, axis=0)
        self.land_mask = annual_mean[:, :, 0] < 0.01 

        self.num_agents = 4
        self.max_steps = 200
        
        if os.path.exists(MODEL_PATH):
            print(f"🧠 Web: Loaded PPO Model from {MODEL_PATH}")
            self.model = PPO.load(MODEL_PATH)
        else:
            self.model = None

        self.fixed_month = 0 
        self.reset()

    def set_month(self, month_idx):
        self.fixed_month = month_idx
        self.current_month_idx = month_idx
        print(f"🔒 Web Env: Switched to Month {month_idx + 1}")

    def reset(self):
        self.agents = []
        h_min, h_max = 5, self.grid_h - 5
        w_min, w_max = 5, self.grid_w - 5
        
        spawned_pos = []
        for i in range(self.num_agents):
            while True:
                r = np.random.randint(h_min, h_max)
                c = np.random.randint(w_min, w_max)
                if not self.land_mask[r, c] and [r,c] not in spawned_pos:
                    self.agents.append({
                        "id": i, "r": r, "c": c, "battery": 1.0, 
                        "sensors": [0.0]*5,
                        "status": "NORMAL"
                    })
                    spawned_pos.append([r,c])
                    break
                    
        self.step_count = 0
        self.current_month_idx = self.fixed_month
        return self.get_state()

    def _get_obs_vector(self):
        current_map = self.grid[self.current_month_idx]
        obs_list = []
        for i in range(self.num_agents):
            a = self.agents[i]
            r, c = a["r"], a["c"]
            state = [r/self.grid_h, c/self.grid_w, a["battery"]]
            env_data = current_map[r, c]
            current_chl = env_data[0]
            gradients = []
            for dr, dc in [(1,0), (-1,0), (0,-1), (0,1)]:
                nr, nc = np.clip(r + dr, 0, self.grid_h-1), np.clip(c + dc, 0, self.grid_w-1)
                if self.land_mask[nr, nc]:
                    gradients.append(-1.0)
                else:
                    neighbor_chl = current_map[nr, nc, 0]
                    gradients.append((neighbor_chl - current_chl) * 10.0)
            full_obs = np.concatenate((state, env_data, gradients))
            obs_list.append(full_obs)
        return np.concatenate(obs_list).astype(np.float32)

    def detect_hazard(self, data):
        """
        SCIENTIFIC CLASSIFICATION (Normalized Space 0.0 - 1.0)
        
        Data Channels: 
        0: Chl (Biomass)
        1: O2 (Respiration/Health)
        2: NO3 (Nutrients)
        3: pH (Acidity)
        4: Temp
        """
        chl, o2, no3, ph, temp = data
        
        # 1. HYPOXIA (Priority 1 - The "Dead Zone")
        # Science: DO < 2mg/L. In normalized space, this is the bottom ~30%
        if o2 < 0.35: 
            return "DEAD ZONE (HYPOXIA)"
        
        # 2. SEVERE ALGAL BLOOM (Priority 2)
        # Science: Extreme biomass. Regardless of nutrients (which may be depleted).
        if chl > 0.75:
            return "SEVERE ALGAL BLOOM"

        # 3. EUTROPHICATION (Priority 3)
        # Science: High Biomass + High Nutrients availability. Active loading.
        if chl > 0.55 and no3 > 0.50:
            return "EUTROPHICATION"
            
        # 4. OCEAN ACIDIFICATION (Priority 4)
        # Science: pH drops significantly. Bottom 25%.
        if ph < 0.25:
            return "ACIDIFICATION"
            
        # 5. WARMING EVENT (Priority 5)
        # Science: SST spikes. Top 20%.
        if temp > 0.85:
            return "MARINE HEATWAVE"
            
        return "NORMAL OCEAN"

    def step(self):
        if self.model:
            obs = self._get_obs_vector()
            actions, _ = self.model.predict(obs, deterministic=False)
        else:
            actions = np.random.randint(0, 5, self.num_agents)

        proposed_positions = []
        
        for i, agent in enumerate(self.agents):
            action = actions[i]
            r, c = agent["r"], agent["c"]
            old_r, old_c = r, c
            
            if agent["battery"] > 0:
                if action == 1: r = min(r + 1, self.grid_h - 1)
                elif action == 2: r = max(r - 1, 0)
                elif action == 3: c = max(c - 1, 0)
                elif action == 4: c = min(c + 1, self.grid_w - 1)
                agent["battery"] -= 0.005

            hit_land = self.land_mask[r, c]
            collision = ([r, c] in proposed_positions) or \
                        any((a["r"] == r and a["c"] == c and a["id"] > i) for a in self.agents)
            
            if hit_land or collision:
                r, c = old_r, old_c 
            
            proposed_positions.append([r, c])
            agent["r"], agent["c"] = r, c
            
            # Update Sensors & Logic
            data = self.grid[self.current_month_idx, r, c]
            agent["sensors"] = data.tolist() 
            agent["status"] = self.detect_hazard(data)

        self.step_count += 1
        if self.step_count >= self.max_steps:
            self.reset()
            
        return self.get_state()

    def get_state(self):
        return {
            "agents": self.agents,
            "step": self.step_count,
            "month": self.current_month_idx + 1
        }