import { useEffect, useState } from 'react';
import { TierService } from '../services';

const cache = {};

export function getCachedTiers(programmeId) {
  return cache[programmeId] || [];
}

export async function preloadProgrammeTiers(programmeId) {
  return loadTiers(programmeId);
}

export async function loadTiers(programmeId) {
  if (!programmeId) return [];
  if (cache[programmeId]) return cache[programmeId];
  try {
    const res = await TierService.getTiersByProgramme(programmeId);
    cache[programmeId] = (res.data || []).slice().sort((a, b) => (a.level || 0) - (b.level || 0));
    return cache[programmeId];
  } catch {
    return [];
  }
}

export function resolveTier(programmeId, currentPoints) {
  const list = cache[programmeId] || [];
  if (!list.length) return null;
  const pts = Number(currentPoints) || 0;
  return list
    .filter((t) => pts >= (t.entryPoints || 0))
    .sort((a, b) => (b.level || 0) - (a.level || 0))[0] || list[0];
}

export function resolveNextTier(programmeId, currentTierLevel) {
  const list = cache[programmeId] || [];
  return list
    .filter((t) => (t.level || 0) > (currentTierLevel || 0))
    .sort((a, b) => (a.level || 0) - (b.level || 0))[0] || null;
}

export function useProgrammeTiers(programmeId) {
  const [tiers, setTiers] = useState(() => (programmeId ? cache[programmeId] || [] : []));
  useEffect(() => {
    let mounted = true;
    if (programmeId) {
      loadTiers(programmeId).then((t) => {
        if (mounted) setTiers(t);
      });
    }
    return () => {
      mounted = false;
    };
  }, [programmeId]);
  return tiers;
}
