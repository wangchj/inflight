import { projectSlice } from "renderer/redux/project-slice";
import { dispatch, store } from "renderer/redux/store";
import { workspaceSlice } from "renderer/redux/workspace-slice";
import { openSaveRequestModal } from "renderer/ui/save-request-modal";
import * as Persistence from "renderer/utils/persistence";

export default async function onSave() {
  const workspace = store.getState().workspace;
  const project = store.getState().project;
  const openedTab = workspace?.openedTabs?.[workspace?.selectedTabIndex ?? -1];
  const requestId = openedTab?.id;
  const request = requestId ? workspace.loadedRequests?.[requestId] : undefined;

  if (!workspace || !project || !openedTab || !requestId || !request) {
    return;
  }

  if (project.requests?.[requestId]) {
    if (openedTab.dirty) {
      dispatch(projectSlice.actions.setRequest({id: openedTab.id, request}));

      try {
        await Persistence.saveProject();
        dispatch(workspaceSlice.actions.setDirty(false));
        await Persistence.saveWorkspace();
      }
      catch (error) {
        throw new Error(`Error saving request: ${error}`);
      }
    }
  }
  else {
    openSaveRequestModal(openedTab);
  }
}
