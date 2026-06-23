'use client';

import { useSyncExternalStore } from 'react';

type UiState = {
  sidebarCollapsed: boolean;
};

let state: UiState = {
  sidebarCollapsed: false,
};

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => state;

const emit = () => {
  for (const listener of listeners) {
    listener();
  }
};

export const uiStore = {
  setSidebarCollapsed: (sidebarCollapsed: boolean) => {
    state = { ...state, sidebarCollapsed };
    emit();
  },
};

export function useUiStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
