import { useState, useEffect, useCallback } from 'react';
import { nexusCloudSync, CloudSyncSnapshot } from './nexusCloudSync';

export function useCloudSync() {
  const [snapshot, setSnapshot] = useState<CloudSyncSnapshot>(() => nexusCloudSync.getSnapshot());

  useEffect(() => {
    return nexusCloudSync.subscribe(setSnapshot);
  }, []);

  const reloadFromCloud = useCallback(() => {
    return nexusCloudSync.reloadFromCloud();
  }, []);

  const retryOrFlushPending = useCallback(() => {
    return nexusCloudSync.retryOrFlushPending();
  }, []);

  return {
    ...snapshot,
    reloadFromCloud,
    retryOrFlushPending,
  };
}
