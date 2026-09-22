import { migrateProject } from "model/migrate-project";
import { migrateWorkspace } from "model/migrate-workspace";
import { store } from "renderer/redux/store";
import { History } from "types/history";
import { Project } from "types/project";
import { Workspace } from "types/workspace";

/**
 * Save workspace timeout id.
 */
let saveWorkspaceTimeout: number;

/**
 * Save project timeout id.
 */
let saveProjectTimeout: number;

/**
 * A set of timeout id by resource id.
 */
const timeouts: Record<string, number> = {};

/**
 * A list of property names to remove when serializing workspace to the main process.
 */
const wsSerIgnoredProps = new Set(['loadedRequests', 'loadErrors']);

/**
 * The replacer function when serialize the workspace object to the main process for persistence.
 */
function wsSerReplacer(key: string, value: any) {
  return wsSerIgnoredProps.has(key) ? undefined : value;
}

/**
 * Loads workspace from storage.
 */
export async function openWorkspace(projPath?: string): Promise<Workspace | undefined> {
  if (!projPath || typeof projPath !== 'string') {
    return;
  }

  let workspace = await window.bridge.openWorkspace(projPath);
  workspace = migrateWorkspace(workspace);

  clearTimeout(saveWorkspaceTimeout);
  return workspace;
}

/**
 * Flushes workspace to storage (disk).
 */
export async function saveWorkspace() {
  clearTimeout(saveWorkspaceTimeout);

  const appState = store.getState().appState;
  const projPath = appState?.projectPath;
  const workspace = store.getState().workspace;

  if (!projPath) {
    throw new Error('Workspace is not saved because project path is not defined.');
  }

  if (!workspace) {
    throw new Error('Workspace is not saved because workspace is not defined.');
  }

  /**
   * Sanitize the workspace object for persistence.
   */
  const ws = JSON.parse(JSON.stringify(workspace, wsSerReplacer));

  await window.bridge.saveWorkspace(projPath, ws);
}

/**
 * Saves the workspace to storage (disk) with a short delay so that multiple saves are batched.
 */
export function saveWorkspaceDelay() {
  clearTimeout(saveWorkspaceTimeout);

  saveWorkspaceTimeout = window.setTimeout(() => {
    const workspace = store.getState().workspace;

    if (!workspace) {
      throw new Error('Workspace is not saved because it is undefined.');
    }

    saveWorkspace();
  }, 500);
}

/**
 * Loads project from storage.
 *
 * @param path The project path.
 */
export async function openProject(path?: string): Promise<Project | undefined> {
  if (!path || typeof path !== 'string') {
    return;
  }

  let project = await window.bridge.openProject(path);

  // If not directory based project, run migration.
  if (!project?.spec?.includes('idp')) {
    project = migrateProject(project);
  }

  clearTimeout(saveProjectTimeout);
  return project;
}

/**
 * Flushes project to storage (disk).
 *
 * @param path The project file path.
 * @param project The project model object to save.
 */
export async function saveProject() {
  clearTimeout(saveProjectTimeout);

  const projPath = store.getState().appState?.projectPath;
  const project = store.getState().project;

  if (!projPath) {
    throw new Error('Project is not saved because project path is not specified.');
  }

  if (!project) {
    throw new Error('Project is not saved because it is undefined.');
  }

  await window.bridge.saveProject(projPath, project);
}

/**
 * Saves the project to storage (disk) with a short delay so that multiple saves are batched.
 */
export function saveProjectDelay() {
  clearTimeout(saveWorkspaceTimeout);
  saveProjectTimeout = window.setTimeout(() => saveProject(), 500);
}

/**
 * Loads a workspace opened request object from disk.
 *
 * An opened request is represented on the UI as a tab; however, the actual request settings object
 * might not be loaded into memory; thus this function.
 *
 * @param id The id of the request.
 */
export async function openWsOpenedRequest(id: string) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Unable load opened request because request id is invalid.');
  }

  const projPath = store.getState().appState?.projectPath;

  if (!projPath) {
    throw new Error('Project is not saved because project path is not specified.');
  }

  return await window.bridge.openWsOpenedRequest(projPath, id);
}

/**
 * Saves a workspace opened request to disk.
 *
 * @param id The id of the request.
 */
export async function saveWsOpenedRequest(id: string) {
  clearTimeout(timeouts[id]);

  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Unable load save opened request because id is invalid.');
  }

  const projPath = store.getState().appState?.projectPath;
  const request = store.getState().workspace.loadedRequests?.[id];

  if (!projPath) {
    throw new Error('Project is not saved because project path is not specified.');
  }

  if (!request || typeof request !== 'object') {
    throw new Error('Unable load save opened request because request is invalid.');
  }

  await window.bridge.saveWsOpenedRequest(projPath, id, request);
}

/**
 * Saves the opened request to storage (disk) with a short delay so that multiple saves are batched.
 */
export function saveWsOpenedRequestDelay(id: string) {
  if (typeof id !== 'string' || !id.trim()) {
    return;
  }

  clearTimeout(timeouts[id]);
  timeouts[id] = window.setTimeout(() => saveWsOpenedRequest(id), 500);
}

/**
 * Deletes a workspace opened request from disk.
 *
 * @param id The request id.
 */
export async function deleteWsOpenedRequest(id: string) {
  clearTimeout(timeouts[id]);

  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Unable delete opened request because id is invalid.');
  }

  const projPath = store.getState().appState?.projectPath;

  if (!projPath) {
    throw new Error('Opened request is not deleted because project path is not specified.');
  }

  await window.bridge.deleteWsOpenedRequest(projPath, id);
}

/**
 * Loads a project request from disk.
 *
 * @param id The request id.
 * @return A promise object that resolves to a request object.
 * @throws If request can't be loaded.
 */
export async function openProjectRequest(id: string) {
  if (typeof id !== 'string') {
    throw new Error("Unable to load request because request id is not a string.");
  }

  if (!id.trim()) {
    throw new Error("Unable to load request because request id is not defined.");
  }

  const projPath = store.getState().appState?.projectPath;

  if (!projPath) {
    throw new Error('Project is not saved because project path is not specified.');
  }

  return await window.bridge.openProjectRequest(projPath, id);
}

/**
 * Loads the history from disk.
 *
 * @return The history object or undefined.
 */
export async function openHistory(): Promise<History> {
  let history = await window.bridge.openHistory();
  return history;
}

/**
 * Saves history to disk.
 */
export function saveHistory() {
  const history = store.getState().history;
  window.bridge.saveHistory(history);
}
