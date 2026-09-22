import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { AppState } from 'types/app-state';

export const appStateSlice = createSlice({
  name: 'appState',
  initialState: null as AppState | null,
  reducers: {
    /**
     * Sets the app state object.
     *
     * @param state The current state
     * @param action The action object.
     * @returns The new app state object.
     */
    setAppState(state, action: PayloadAction<AppState | undefined>) {
      if (!action.payload) {
        return;
      }

      return action.payload;
    },
  },
});

export default appStateSlice.reducer
