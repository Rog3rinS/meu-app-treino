/**
 * Network status service
 * Provides hooks and utilities to check internet connectivity
 */

import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

// We'll use a simple approach that works without additional dependencies
// For production, consider using @react-native-community/netinfo

type NetworkState = {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
};

let state: NetworkState = {
  isConnected: true,
  isInternetReachable: true,
};

const listeners = new Set<() => void>();

function notify() {
  for (const l of Array.from(listeners)) l();
}

/**
 * Simple connectivity check by fetching a small resource
 */
async function checkConnectivity(): Promise<boolean> {
  try {
    // Use a reliable endpoint that responds quickly
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch('https://www.google.com/generate_204', {
      method: 'HEAD',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    return response.ok || response.status === 204;
  } catch {
    return false;
  }
}

/**
 * Update network state and notify listeners
 */
async function updateNetworkState() {
  const isConnected = await checkConnectivity();

  if (state.isConnected !== isConnected) {
    state = {
      isConnected,
      isInternetReachable: isConnected,
    };
    notify();
  }
}

// Initial check
if (Platform.OS !== 'web') {
  updateNetworkState();
}

// Periodic check every 30 seconds
if (Platform.OS !== 'web') {
  setInterval(updateNetworkState, 30000);
}

/**
 * Subscribe to network state changes
 */
export function subscribeNetwork(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Get current network state snapshot
 */
export function getNetworkSnapshot(): NetworkState {
  return state;
}

/**
 * Hook to get current network status
 * Returns true if connected, false if offline, null if unknown
 */
export function useNetworkStatus(): boolean | null {
  const networkState = useSyncExternalStore(
    subscribeNetwork,
    getNetworkSnapshot,
    getNetworkSnapshot,
  );
  return networkState.isConnected;
}

/**
 * Hook that returns full network state
 */
export function useNetworkState(): NetworkState {
  return useSyncExternalStore(subscribeNetwork, getNetworkSnapshot, getNetworkSnapshot);
}

/**
 * Imperative check for network connectivity
 */
export async function checkNetwork(): Promise<boolean> {
  return checkConnectivity();
}

/**
 * Force refresh network state
 */
export async function refreshNetworkState(): Promise<boolean> {
  await updateNetworkState();
  return state.isConnected ?? false;
}
