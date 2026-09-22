import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { set } from 'lodash';
import { Workspace } from 'types/workspace';
import { AwsSigv4Auth, AwsSigv4CliProfileAuth, AwsSigv4InlineAuth } from 'types/auth';
import { Request } from 'types/request';
import { OpenedTabType } from 'types/opened-tab';
import { newId } from 'renderer/utils/new-id';

const initialState: Workspace = {
  schemaVersion: '2.0',
};

export const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    /**
     * Resets the workspace to initial state.
     *
     * @param state The state model object.
     * @param action The payload is the project path.
     */
    openProject(state, action: PayloadAction<string>) {
      const projectPath = action.payload;
      return {
        ...initialState,
        projectPath
      };
    },

    /**
     * Close the currently opened project.
     *
     * @param state The state model object.
     */
    closeProject(state) {
      delete state.projectPath;
    },

    /**
     * Sets the workspace state object.
     *
     * @param state The current state
     * @param action The action object.
     * @returns The new workspace object.
     */
    setWorkspace(state, action: PayloadAction<Workspace | undefined>) {
      if (!action.payload) {
        return;
      }

      return action.payload;
    },

    /**
     * Opens a tab with resource id.
     *
     * @param state The state object.
     * @param action The action that contains the resource id and type.
     * @returns
     */
    openTab(state, action: PayloadAction<{id: string, type: OpenedTabType}>) {
      const { id, type } = action.payload;

      if (!id || !type) {
        return;
      }

      const index = state.openedTabs?.findIndex(openedTab => openedTab.id === id) ?? -1;

      if (index >= 0) {
        state.selectedTabIndex = index;
      }
      else {
        if (!Array.isArray(state.openedTabs)) {
          state.openedTabs = [];
        }
        state.openedTabs.push({ id, type });
        state.selectedTabIndex = state.openedTabs.length - 1;
      }
    },

    /**
     * Puts a loaded request.
     *
     * @param state The state object.
     * @param action The request id and request object to put.
     */
    putLoadedRequest(state, action: PayloadAction<{id: string, request: Request}>) {
      const {id, request} = action.payload;

      if (!id) {
        return;
      }

      if (!state.loadedRequests || typeof state.loadedRequests !== 'object') {
        state.loadedRequests = {};
      }

      state.loadedRequests[id] = request;
    },

    /**
     * Puts load error.
     * @param state The state object.
     * @param action The resource id and error object.
     */
    putLoadError(state, action: PayloadAction<{id: string, error: Error}>) {
      const {id, error} = action.payload;

      if (!id || !error) {
        return;
      }

      if (typeof state.loadErrors !== 'object') {
        state.loadErrors = {};
      }

      state.loadErrors[id] = error;
    },

    /**
     * Adds a new request to opened tabs.
     *
     * @param state The workspace object.
     * @param action Optional request object.
     */
    newRequest(state, action: PayloadAction<Request | undefined>) {
      const payload = action?.payload;

      if (!state.loadedRequests || typeof state.loadedRequests !== 'object') {
        state.loadedRequests = {};
      }

      if (!Array.isArray(state.openedTabs)) {
        state.openedTabs = [];
      }

      const id = newId();

      state.loadedRequests[id] = (typeof payload === 'object' ?
        JSON.parse(JSON.stringify(payload)) :
        {
          method: 'GET',
          url: '',
        }
      );

      state.openedTabs.push({
        id,
        type: 'request',
        dirty: true
      });

      state.selectedTabIndex = state.openedTabs.length - 1;
    },

    /**
     * Closes an opened tab.
     *
     * @param state The workspace state.
     * @param action The action that contains the id of the tab to close.
     */
    closeTab(state, action: PayloadAction<number | string | undefined>) {
      const payload = action.payload;
      const index = payload === undefined ? state.selectedTabIndex ?? -1 :
        typeof payload === 'number' ? payload :
        state.openedTabs?.findIndex(r => r.id === payload) ?? -1;
      const tab = state.openedTabs?.[index];

      if (Array.isArray(state.openedTabs) && index >= 0 && index < state.openedTabs.length) {
        state.openedTabs = state.openedTabs.filter((_, i) => i !== index);

        if (state.openedTabs.length === 0) {
          delete state.selectedTabIndex;
        }
        else if (state.selectedTabIndex === index) {
          state.selectedTabIndex = (index === 0 ? 0 : index - 1);
        }
        else if (state.selectedTabIndex === undefined) {
          state.selectedTabIndex = 0;
        }
        else if (state.selectedTabIndex > index) {
          state.selectedTabIndex = state.selectedTabIndex - 1;
        }
      }

      if (state.loadedRequests && tab) {
        delete state.loadedRequests[tab.id];
      }

      if (state.loadErrors && tab) {
        delete state.loadErrors[tab.id];
      }
    },

    /**
     * Modifies the currently selected request object. If the currently selected resource is not
     * a request, then no action is performed. This function unsets the property if the value is an
     * empty string.
     *
     * @param state The workspace object.
     * @param action The action with payload.
     */
    // updateRequest(state, action: PayloadAction<{path: string, value: any}>) {
    //   const {path, value} = action.payload;
    //   const openedTab = state.openedTabs?.[state.selectedTabIndex ?? -1];
    //   const id = openedTab?.id ?? '';
    //   const request = state.loadedRequests?.[id];

    //   if (!path || !openedTab || !request) {
    //     return;
    //   }

    //   set (request, path, (typeof value !== 'string' || value) ? value : undefined);
    //   openedTab.dirty = true;
    // },

    /**
     * Sets the selected opened resource object.
     *
     * @param state The workspace object.
     * @param action The payload is the object to use.
     */
    // setResource(state, action: PayloadAction<OpenedTab>) {
    //   const index = state.selectedTabIndex;
    //   const openedTabs = state.openedTabs;

    //   if (!Array.isArray(openedTabs) || typeof index !== 'number' || index < 0 ||
    //     index > openedTabs.length - 1)
    //   {
    //     return;
    //   }

    //   openedTabs[index] = action.payload;
    // },

    /**
     * Updates the dirty flag of the currently selected tab.
     *
     * @param state The workspace object.
     * @param action Payload of true or false meaning dirty or not dirty.
     */
    setDirty(state, action: PayloadAction<boolean>) {
      const openedTab = state.openedTabs?.[state.selectedTabIndex ?? -1];
      if (openedTab) {
        if (action.payload) {
          openedTab.dirty = true;
        }
        else {
          delete openedTab.dirty;
        }
      }
    },

    /**
     * Sets the selected tab.
     *
     * @param state The workspace state
     * @param action The payload is either the index or resource id.
     */
    setSelectedTab(state, action: PayloadAction<number | string>) {
      const payload = action.payload;
      const openedTabs = state.openedTabs ?? [];
      const index = typeof payload === 'number' ? payload : openedTabs?.findIndex(
        item => item.id === payload
      ) ?? -1;

      if (index < 0 || index > openedTabs?.length || index === state.selectedTabIndex) {
        return;
      }

      state.selectedTabIndex = index;
    },

    /**
     * Expands a tree folder node.
     *
     * @param state The workspace object.
     * @param action Contains the id of the folder to expand.
     */
    expandTreeNode(state, action: PayloadAction<string>) {
      if (!state.treeExpandedState) {
        state.treeExpandedState = {};
      }

      state.treeExpandedState[action.payload] = true;
    },

    /**
     * Collapses a tree folder node.
     *
     * @param state The workspace object.
     * @param action Contains the id of the folder to collapse.
     */
    collapseTreeNode(state, action: PayloadAction<string>) {
      if (!state.treeExpandedState) {
        state.treeExpandedState = {};
      }

      state.treeExpandedState[action.payload] = false;
    },

    /**
     * Deletes tree expanded state for a node.
     *
     * @param state The workspace object.
     * @param action The id of the node.
     */
    deleteTreeExpandedState(state, action: PayloadAction<string>) {
      if (!state.treeExpandedState) {
        return;
      }

      delete state.treeExpandedState[action.payload];

      if (Object.keys(state.treeExpandedState).length === 0) {
        delete state.treeExpandedState;
      }
    },

    /**
     * Sets selected variant of a dimension.
     *
     * @param state The workspace object.
     * @param action The payload contains the dimension id and variant id.
     */
    selectVariant(state, action: PayloadAction<{dimensionId: string, variantId?: string}>) {
      const {dimensionId, variantId} = action.payload;

      if (!dimensionId) {
        return;
      }

      if (variantId) {
        if (!state.selectedVariants) {
          state.selectedVariants = {};
        }
        state.selectedVariants[dimensionId] = variantId;
      }
      else {
        if (state.selectedVariants) {
          delete state.selectedVariants[dimensionId];

          if (Object.keys(state.selectedVariants).length === 0) {
            delete state.selectedVariants;
          }
        }
      }
    },

    /**
     * Reorders/moves an opened resource tab.
     *
     * @param state
     * @param action
     */
    reorderResource(state, action: PayloadAction<{fromIndex: number, toIndex: number}>) {
      const {fromIndex, toIndex} = action.payload;
      const openedTabs = state.openedTabs ?? [];

      if (!Array.isArray(state.openedTabs) ||
          fromIndex === toIndex ||
          fromIndex < 0 || fromIndex > openedTabs.length - 1 ||
          toIndex < 0 || toIndex > openedTabs.length - 1)
      {
        return;
      }

      // Delete the item from the previous position
      const res = state.openedTabs.splice(fromIndex, 1);

      // Insert the item into the new position
      state.openedTabs.splice(toIndex, 0, res[0]);

      // Adjust selectedIndex
      state.selectedTabIndex = toIndex;
    },

    /**
     * Rename an opened resource.
     *
     * @param state The workspace model draft.
     * @param action The payload contains the id and new name of the resource.
     */
    renameResource(state, action: PayloadAction<{id: string, name: string}>) {
      const {id, name} = action.payload;
      const request = state.loadedRequests?.[id];

      if (!request || !name) {
        return;
      }

      request.name = name;
    },

    /**
     * Delete selectedVariant entries that has matching dimension id or variant id.
     *
     * @param state The workspace model.
     * @param action The payload contains dimension id or variant id to delete.
     */
    deleteSelectedVariant(state, action: PayloadAction<{dimId?: string, varId?: string}>) {
      const {dimId, varId} = action.payload;

      if (state.selectedVariants) {
        state.selectedVariants = Object.fromEntries(
          Object.entries(state.selectedVariants).filter(e => e[0] !== dimId && e[1] !== varId)
        )
      }
    },
  },
});

export default workspaceSlice.reducer
