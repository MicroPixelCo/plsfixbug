# Bug Fix Checklist

## Critical Bugs (Buttons Not Working)
- [x] Identify all bugs through code analysis
- [ ] **Fix 1: App.tsx** - Play button does nothing (`onPlay={() => {}}` is no-op). Need state management for menu flow.
- [ ] **Fix 2: HUD.tsx** - Inventory `onClose={() => {}}` is no-op, players get stuck in inventory.
- [ ] **Fix 3: HUD.tsx** - InventoryScreen and CraftingScreen close buttons don't work properly.

## Rendering Bugs
- [ ] **Fix 4: chunkMesh.ts** - Missing texture cases for ~13 new block types (Copper Ore, Tin Ore, Silver Ore, Sapphire Ore, Amethyst Ore, Platinum Ore, Mushroom Cap, Copper Block, Tin Block, Silver Block, Amethyst Block, Sapphire Block, Platinum Block). All render as stone.

## Physics & Gameplay Bugs
- [ ] **Fix 5: physics.ts** - `onGround` is set twice, second loop overrides the proper collision detection result.
- [ ] **Fix 6: inventory.ts** - `removeBlockType` partially removes items even when it can't fulfill full count.
- [ ] **Fix 7: mobs.ts** - Calls non-existent sound methods (playMobSpawn, playMobHit, playMobDeath, etc.) via optional chaining.

## Minor Issues
- [ ] **Fix 8: GameCanvas.tsx** - canvas width/height double-setting may cause sizing issues.
- [ ] **Fix 9: sounds.ts** - Add missing mob sound methods or remove the calls from mobs.ts.