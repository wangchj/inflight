import { dispatch, store } from "renderer/redux/store";
import resultEditorPath from "./result-editor-path";
import { resultsSlice } from "renderer/redux/results-slice";
import { workspaceSlice } from "renderer/redux/workspace-slice";
import { deleteWsOpenedRequest, saveWorkspace } from "./persistence";

/**
 * Closes a tab.
 *
 * @param index The index of the tab to close. If undefined, the active tab is closed.
 */
export async function closeTab(index?: number) {
  const workspace = store.getState().workspace;
  const tabIndex = (index === undefined ? workspace.selectedTabIndex : index) ?? -1;
  const id = workspace.openedTabs?.[tabIndex]?.id ?? '';

  // Look for Monaco model
  const model = window.monaco?.editor?.getModels()?.find(
    (m: any) => m._associatedResource.path === resultEditorPath(id)
  );

   // Dispose Monaco model if exists.
  if (model) {
    model.dispose();
  }

  dispatch(resultsSlice.actions.deleteResult(id));
  dispatch(workspaceSlice.actions.closeTab(tabIndex));

  try {
    await deleteWsOpenedRequest(id);
  } catch (error) {
    console.log('Failed to delete workspace opened request.', error);
  }

  saveWorkspace();
}
