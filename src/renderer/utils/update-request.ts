import { Draft } from 'immer';
import { dispatch, store } from 'renderer/redux/store';
import { workspaceSlice } from 'renderer/redux/workspace-slice';
import { Request } from 'types/request';
import { saveWorkspaceDelay, saveWsOpenedRequestDelay } from './persistence';
import { pure } from './pure';

/**
 * Updates the active request of the workspace and persists the update.
 *
 * @param mutator The mutator function
 * @params params The mutator function parameters.
 */
export function updateRequest(
  mutator: (request: Draft<Request>, ...params: any[]) => void,
  ...params: any[]
): void {
  const workspace = store.getState().workspace;
  const openedTab = workspace.openedTabs?.[workspace.selectedTabIndex ?? -1];
  const requestId = openedTab ? openedTab.id : '';
  const request = workspace.loadedRequests?.[requestId];

  if (!request || !mutator) {
    return;
  }

  const updated = pure(request, mutator, ...params);

  dispatch(workspaceSlice.actions.putLoadedRequest({id: requestId, request: updated}));
  dispatch(workspaceSlice.actions.setDirty(true));

  try {
    saveWsOpenedRequestDelay(requestId);
    saveWorkspaceDelay();
  } catch (error: any) {
    console.log('Error persisting request updates', error);
  }
}
