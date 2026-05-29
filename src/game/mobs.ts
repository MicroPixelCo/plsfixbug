import * as THREE from 'three';
import { BlockType } from './blocks';
import { soundEngine } from './sounds';

/* -------------------------------------------------------------------------- */
/*                               Mob Types                                   */
/* -------------------------------------------------------------------------- */
export enum MobType {
  PIG = 'pig',
  COW = 'cow',
  CHICKEN = 'chicken',
  ZOMBIE = 'zombie',
  SPIDER = 'spider',
  FOREST_GUARDIAN = 'forest_guardian',
  SKELETON = 'skeleton',
  CREEPER = 'creeper',
}

/* -------------------------------------------------------------------------- */
/*                               Mob Interface                                 */
/* -------------------------------------------------------------------------- */
export interface Mob {
  type: MobType;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: number;
  health: number;
  maxHealth: number;
  mesh: THREE.Group;
  hostile: boolean;
  attackCooldown: number;
  soundTimer: number;
  wanderTimer: number;
  wanderAngle: number;
  targetPlayer: boolean;
  damageCooldown: number;
  dead: boolean;
  deathTimer: number;
  isBoss?: boolean;
  healCooldown?: number;
  experienceDrop?: number;
}

/* -------------------------------------------------------------------------- */
/*                         Helper Types                                        */
/* -------------------------------------------------------------------------- */
export type GetBlockFn = (x: number, y: number, z: number) => BlockType;

/* -------------------------------------------------------------------------- */
/*                         Pixel‑Art Material Helper                           */
/* -------------------------------------------------------------------------- */
export function createPixelMaterial(
  color: number,
  transparent: boolean = false,
  opacity: number = 1,
): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({
    color,
    transparent,
    opacity,
  });
}

/* -------------------------------------------------------------------------- */
/*                         Simple Mesh Generators                               */
/* -------------------------------------------------------------------------- */
function createMobMesh(type: MobType): THREE.Group {
  const group = new THREE.Group();

  // Base cube (1×1×1) – all mobs share this geometry
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  let material: THREE.MeshLambertMaterial;

  // Assign a distinct color per mob type (feel free to tweak)
  switch (type) {
    case MobType.PIG:
      material = createPixelMaterial(0xffc0cb);
      break;
    case MobType.COW:
      material = createPixelMaterial(0xffffff);
      break;
    case MobType.CHICKEN:
      material = createPixelMaterial(0xffffe0);
      break;
    case MobType.ZOMBIE:
      material = createPixelMaterial(0x5a7d3c);
      break;
    case MobType.SPIDER:
      material = createPixelMaterial(0x2b2b2b);
      break;
    case MobType.FOREST_GUARDIAN:
      material = createPixelMaterial(0x228b22);
      break;
    case MobType.SKELETON:
      material = createPixelMaterial(0xe0e0e0);
      break;
    case MobType.CREEPER:
      material = createPixelMaterial(0x00ff00);
      break;
    default:
      material = createPixelMaterial(0x888888);
  }

  const mesh = new THREE.Mesh(geometry, material);
  group.add(mesh);
  return group;
}

/* -------------------------------------------------------------------------- */
/*                         Mob Creation (spawnMob)                             */
/* -------------------------------------------------------------------------- */
export function spawnMob(
  type: MobType,
  x: number,
  y: number,
  z: number,
): Mob {
  const mesh = createMobMesh(type);
  mesh.position.set(x + 0.5, y, z + 0.5); // center on block

  // Basic stats – can be tuned per mob type
  const stats = {
    pig: { health: 6, hostile: false, exp: 1 },
    cow: { health: 10, hostile: false, exp: 2 },
    chicken: { health: 4, hostile: false, exp: 1 },
    zombie: { health: 20, hostile: true, exp: 5 },
    spider: { health: 12, hostile: true, exp: 4 },
    forest_guardian: { health: 30, hostile: true, exp: 8 },
    skeleton: { health: 18, hostile: true, exp: 6 },
    creeper: { health: 20, hostile: true, exp: 7 },
  }[type] as { health: number; hostile: boolean; exp: number };

  const mob: Mob = {
    type,
    position: new THREE.Vector3(x + 0.5, y, z + 0.5),
    velocity: new THREE.Vector3(),
    rotation: 0,
    health: stats.health,
    maxHealth: stats.health,
    mesh,
    hostile: stats.hostile,
    attackCooldown: 0,
    soundTimer: 0,
    wanderTimer: 0,
    wanderAngle: Math.random() * Math.PI * 2,
    targetPlayer: false,
    damageCooldown: 0,
    dead: false,
    deathTimer: 0,
    experienceDrop: stats.exp,
  };

  // Play spawn sound (optional – you can add a dedicated sound later)
  (soundEngine as any).playMobSpawn?.(type);
  return mob;
}

/* -------------------------------------------------------------------------- */
/*                         Damage Handling (damageMob)                         */
/* -------------------------------------------------------------------------- */
export function damageMob(
  mob: Mob,
  amount: number,
  scene: THREE.Scene,
): void {
  if (mob.dead) return;

  mob.health = Math.max(0, mob.health - amount);
  mob.damageCooldown = 0.2; // brief invulnerability

  // Play hit sound
  (soundEngine as any).playMobHit?.(mob.type);

  if (mob.health <= 0) {
    mob.dead = true;
    mob.deathTimer = 0;

    // Simple death animation – fade out
    const fadeMaterial = new THREE.MeshLambertMaterial({
      transparent: true,
      opacity: 1,
    });
    mob.mesh.traverse((obj) => {
      if ((obj as THREE.Mesh).material) {
        (obj as THREE.Mesh).material = fadeMaterial;
      }
    });

    // Play death sound
    (soundEngine as any).playMobDeath?.(mob.type);
  }
}

/* -------------------------------------------------------------------------- */
/*                         Mob Update Logic (updateMob)                        */
/* -------------------------------------------------------------------------- */
export interface MobUpdateResult {
  attackPlayer: boolean;
  damage: number;
}

/**
 * Updates a mob each frame.
 *
 * @param mob          The mob instance.
 * @param dt           Delta time (seconds).
 * @param playerPos    Player world position.
 * @param getBlock     Function to query block type at a world coordinate.
 * @param scene        Three.js scene (used for spawning particles, etc.).
 * @returns            Whether the mob attacked the player and how much damage.
 */
export function updateMob(
  mob: Mob,
  dt: number,
  playerPos: THREE.Vector3,
  getBlock: GetBlockFn,
  scene: THREE.Scene,
): MobUpdateResult {
  // Early‑out for dead mobs – just run death timer
  if (mob.dead) {
    mob.deathTimer += dt;
    // Fade out over 0.5 s
    const fade = Math.max(0, 1 - mob.deathTimer / 0.5);
mob.mesh.traverse((obj) => {
  const mesh = obj as THREE.Mesh;
  if (mesh.material) {
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach((m) => {
        (m as any).opacity = fade;
      });
    } else {
      (mesh.material as any).opacity = fade;
    }
  }
});
    if (mob.deathTimer > 0.5) {
      // Remove from scene (engine will handle removal)
      scene.remove(mob.mesh);
    }
    return { attackPlayer: false, damage: 0 };
  }

  // Timers
  mob.wanderTimer -= dt;
  mob.attackCooldown -= dt;
  mob.damageCooldown -= dt;
  mob.soundTimer -= dt;

  // -----------------------------------------------------------------------
  // 1️⃣  Simple wandering (non‑hostile or idle hostile mobs)
  // -----------------------------------------------------------------------
  if (mob.wanderTimer <= 0) {
    // Choose a new random direction every 2‑4 seconds
    mob.wanderAngle = Math.random() * Math.PI * 2;
    mob.wanderTimer = 2 + Math.random() * 2;
  }

  const speed = mob.hostile ? 2.5 : 1.5; // hostile mobs move a bit faster
  const dx = Math.cos(mob.wanderAngle) * speed * dt;
  const dz = Math.sin(mob.wanderAngle) * speed * dt;

  // Simple ground check – only move if the block below is solid
  const below = getBlock(
    Math.floor(mob.position.x),
    Math.floor(mob.position.y) - 1,
    Math.floor(mob.position.z),
  );
  if (below !== BlockType.AIR && below !== BlockType.WATER) {
    mob.position.x += dx;
    mob.position.z += dz;
    mob.mesh.position.set(mob.position.x, mob.position.y, mob.position.z);
    mob.rotation = Math.atan2(dz, dx);
    mob.mesh.rotation.y = -mob.rotation + Math.PI / 2;
  }

  // -----------------------------------------------------------------------
  // 2️⃣  Hostile AI – chase player if close enough
  // -----------------------------------------------------------------------
  const distanceToPlayer = mob.position.distanceTo(playerPos);
  const aggroRange = mob.hostile ? 12 : 0; // hostile mobs notice player within 12 blocks
  if (distanceToPlayer < aggroRange) {
    mob.targetPlayer = true;
    // Face the player
    const dir = new THREE.Vector3()
      .subVectors(playerPos, mob.position)
      .normalize();
    mob.rotation = Math.atan2(dir.z, dir.x);
    mob.mesh.rotation.y = -mob.rotation + Math.PI / 2;

    // Move toward player (simple linear movement)
    const chaseSpeed = 3.5;
    mob.position.x += dir.x * chaseSpeed * dt;
    mob.position.z += dir.z * chaseSpeed * dt;
    mob.mesh.position.set(mob.position.x, mob.position.y, mob.position.z);
  } else {
    mob.targetPlayer = false;
  }

  // -----------------------------------------------------------------------
  // 3️⃣  Attack handling
  // -----------------------------------------------------------------------
  let attacked = false;
  let damage = 0;
  if (mob.hostile && mob.targetPlayer && distanceToPlayer < 2 && mob.attackCooldown <= 0) {
    // Simple melee attack
    attacked = true;
    damage = mob.type === MobType.CREEPER ? 0 : 4; // creeper uses explosion elsewhere
    mob.attackCooldown = 1.2; // seconds between attacks
    // Play attack sound
    (soundEngine as any).playMobAttack?.(mob.type);
  }

  // -----------------------------------------------------------------------
  // 4️⃣  Ambient mob sounds (optional, every few seconds)
  // -----------------------------------------------------------------------
  if (mob.soundTimer <= 0) {
    (soundEngine as any).playMobAmbient?.(mob.type);
    mob.soundTimer = 5 + Math.random() * 10;
  }

  return { attackPlayer: attacked, damage };
}

/* -------------------------------------------------------------------------- */
/*                         Spawn Decision (shouldSpawnMob)                     */
/* -------------------------------------------------------------------------- */
export interface SpawnInfo {
  type: MobType;
  x: number;
  y: number;
  z: number;
}

/**
 * Determines whether a new mob should spawn near the player.
 *
 * @param playerPos   Player world position.
 * @param existing    Array of currently active mobs.
 * @param getBlock    Function to query block type at a world coordinate.
 * @returns           SpawnInfo if a mob should spawn, otherwise `null`.
 */
export function shouldSpawnMob(
  playerPos: THREE.Vector3,
  existing: Mob[],
  getBlock: GetBlockFn,
): SpawnInfo | null {
  // Limit total mob count to avoid performance issues
  const MAX_MOBS = 30;
  if (existing.length >= MAX_MOBS) return null;

  // Spawn only if player is far enough from other mobs (avoid clustering)
  const minDist = 8;
  for (const mob of existing) {
    if (mob.position.distanceTo(playerPos) < minDist) return null;
  }

  // Choose a random location around the player (within 12‑20 blocks)
  const radius = 12 + Math.random() * 8;
  const angle = Math.random() * Math.PI * 2;
  const x = Math.floor(playerPos.x + Math.cos(angle) * radius);
  const z = Math.floor(playerPos.z + Math.sin(angle) * radius);
  const y = Math.floor(playerPos.y);

  // Ensure the spawn position is on solid ground and not inside a block
  const blockBelow = getBlock(x, y - 1, z);
  const blockHere = getBlock(x, y, z);
  if (blockBelow === BlockType.AIR || blockHere !== BlockType.AIR) return null;

  // Randomly pick a mob type – weighted towards non‑hostile for variety
  const mobPool: { type: MobType; weight: number }[] = [
    { type: MobType.PIG, weight: 15 },
    { type: MobType.COW, weight: 12 },
    { type: MobType.CHICKEN, weight: 20 },
    { type: MobType.ZOMBIE, weight: 8 },
    { type: MobType.SPIDER, weight: 5 },
    { type: MobType.FOREST_GUARDIAN, weight: 2 },
    { type: MobType.SKELETON, weight: 6 },
    { type: MobType.CREEPER, weight: 4 },
  ];
  const totalWeight = mobPool.reduce((s, m) => s + m.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const entry of mobPool) {
    if (roll < entry.weight) {
      return { type: entry.type, x, y, z };
    }
    roll -= entry.weight;
  }

  return null;
}