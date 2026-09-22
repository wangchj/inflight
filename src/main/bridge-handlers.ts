import { app, dialog } from 'electron';
import fs from 'fs';
import path from 'path';
import CProject from "model/project";
import { AppState } from 'types/app-state';
import { Project } from 'types/project';
import { History } from 'types/history';
import { Request } from 'types/request';
import { RequestResult } from 'types/request-result';
import { Workspace } from 'types/workspace';
import * as client from './client';
import makeRequestOptions from './make-request-options';
import { updateMenu } from './menu-manager';
export { readFile } from './read-file';
import signRequestSigv4 from './sign-request-sigv4';
import { getWindow } from './window-manager';
import { openFileProject } from './open-file-project';
import { openDirProject } from './open-dir-project';
export { showOpenProjectDialog } from './show-open-project-dialog';

/**
 * Path to the Application Support folder.
 */
const dataDirPath = app.getPath('userData');

/**
 * Workspace file path for single file projects.
 */
const wsFilePath = path.join(dataDirPath, 'workspace.json');

/**
 * The directory path where opened requests for single-file projects are stored.
 */
const defaultOpenedRequestsDirPath = path.join(dataDirPath, 'opened-requests');

/**
 * History file path.
 */
const historyFilePath = path.join(dataDirPath, 'history.json');

/**
 * App session file path.
 */
const appStateFilePath = path.join(dataDirPath, 'app-state.json');

/**
 * Opens the app state file from disk.
 *
 * @returns The app state object or undefined if not exist.
 */
export function openAppState(): AppState | undefined {
  try {
    const str = fs.readFileSync(appStateFilePath, 'utf-8');
    return JSON.parse(str);
  } catch (error) {
    return;
  }
}

/**
 * Opens workspace from disk.
 *
 * @param projPath The project path. This can be a path of a project directory or a file.
 * @returns The workspace object or undefined if workspace does not exist.
 */
export function openWorkspace(projPath: string): Workspace | undefined {
  try {
    const isFile = fs.statSync(projPath).isFile();
    const filePath = isFile ? wsFilePath : path.join(projPath, '.inflight', 'workspace.json');
    const str = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(str);
  }
  catch (error) {
    return;
  }
}

/**
 * Saves workspace to disk.
 *
 * @param projPath The project path. This can be the path of a directory project or file project.
 * @param workspace The workspace object to save.
 */
export async function saveWorkspace(projPath: string, workspace: Workspace) {
  const isDirectory = fs.statSync(projPath).isDirectory();
  const dirPath = path.join(projPath, '.inflight');

  if (isDirectory) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  const filePath = isDirectory ? path.join(dirPath, 'workspace.json'): wsFilePath;
  fs.writeFileSync(filePath, JSON.stringify(workspace, null, 2), 'utf-8');
}

/**
 * Opens a project from disk.
 *
 * @param projPath The project absolute path. This can be the path of a directory or a file.
 * @returns The project object.
 * @throws This function throws an error if the project can't be opened.
 */
export function openProject(projPath: string): Project {
  try {
    const isFile = fs.statSync(projPath).isFile();
    const proj = isFile ? openFileProject(projPath) : openDirProject(projPath);
    updateMenu(true);
    return proj;
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      throw new Error(`Project path \`${projPath}\` does not exist.`);
    }

    throw error;
  }
}

/**
 * Marks has project to false, and updates application menu.
 */
export function closeProject() {
  updateMenu(false);
}

/**
 * Saves the project to disk.
 *
 * @param event Electron invoke event.
 * @param project
 */
export async function saveProject(path: string, project: Project) {
  fs.writeFileSync(path, JSON.stringify(project, null, 2), 'utf-8');
}

/**
 * Shows new project dialog.
 *
 * @param event Electron invoke event.
 * @param name The project filename.
 * @returns The path of the new project file.
 */
export async function showNewProjectDialog(name: string): Promise<string | undefined> {
  const window = getWindow();

  if (!window) {
    return;
  }

  const res = await dialog.showSaveDialog(window, {
    title: 'New Project',
    defaultPath: name
  });


  if (!res.canceled && res.filePath) {
    const ext = '.inflight.json';
    const filePath = res.filePath.endsWith(ext) ? res.filePath : `${res.filePath}${ext}`;
    fs.writeFileSync(filePath, JSON.stringify(new CProject(name), null, 2), 'utf-8');
    return filePath;
  }
}

/**
 * Loads a workspace opened request from disk.
 *
 * @param projPath The project directory path.
 * @param id The id of the request to load.
 * @return The request object.
 * @throws Error if the request fails to load.
 */
export function openWsOpenedRequest(projPath: string, id: string): Request {
  const isFile = fs.statSync(projPath).isFile();
  const filePath = isFile ? path.join(defaultOpenedRequestsDirPath, `${id}.json`) :
    path.join(projPath, '.inflight', 'opened-requests', `${id}.json`);
  const str = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(str);
}

/**
 * Saves a workspace opened request.
 *
 * @param projPath The project path.
 * @param id The request id.
 * @param request The request object to save.
 */
export function saveWsOpenedRequest(projPath: string, id: string, request: Request) {
  if (fs.statSync(projPath).isFile()) {
    saveWsOpenedRequestForFileProject(id, request);
  }
  else {
    saveWsOpenedRequestForDirProject(projPath, id, request);
  }
}

/**
 * Saves a workspace opened request for a single-file project.
 *
 * @param id The request id.
 * @param request The request object to save.
 */
export function saveWsOpenedRequestForFileProject(id: string, request: Request) {
  if (!fs.existsSync(defaultOpenedRequestsDirPath)) {
    fs.mkdirSync(defaultOpenedRequestsDirPath, { recursive: true });
  }

  const filePath = path.join(defaultOpenedRequestsDirPath, `${id}.json`);

  fs.writeFileSync(filePath, JSON.stringify(request, null, 2), 'utf-8');
}

/**
 * Saves a workspace opened request for a directory project.
 *
 * @param projPath The project path.
 * @param id The request id.
 * @param request The request object to save.
 */
export function saveWsOpenedRequestForDirProject(projPath: string, id: string, request: Request) {
  const dirPath = path.join(projPath, '.inflight', 'opened-requests');

  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  const filePath = path.join(dirPath, `${id}.json`);

  fs.writeFileSync(filePath, JSON.stringify(request, null, 2), 'utf-8');
}

/**
 * Deletes a workspace opened request.
 *
 * @param projPath The project path.
 * @param id The request id.
 */
export function deleteWsOpenedRequest(projPath: string, id: string) {
  if (!projPath || !id) {
    return;
  }

  if (!fs.existsSync(projPath)) {
    return;
  }

  if (fs.statSync(projPath).isDirectory()) {
    const filePath = path.join(projPath, '.inflight', 'opened-requests', `${id}.json`);
    fs.rmSync(filePath, {force: true});
  }
  else if (fs.statSync(projPath).isFile()) {
    const filePath = path.join(defaultOpenedRequestsDirPath, `${id}.json`);
    fs.rmSync(filePath, {force: true});
  }
}

/**
 * Opens a project request from disk. This is only used for directory-based project.
 *
 * @param projPath The project directory path.
 * @param id The request id.
 * @returns The request object.
 * @throws This function throws an error if request can't be loaded.
 */
export function openProjectRequest(projPath: string, id: string): Request {
  const filePath = path.resolve(projPath, 'requests', `${id}.json`);

  try {
    const str = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(str);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      throw new Error(`Request \`${filePath}\` does not exist.`)
    }
    else {
      throw error;
    }
  }
}

/**
 * Sends the HTTP request.
 *
 * @param request The request object to send
 * @returns The result object that contains the request info that's sent and the response object.
 */
export async function sendRequest(request: Request): Promise<RequestResult> {
  // Make https/http module request options.
  const requestOptions = makeRequestOptions(request);

  if (request.auth?.type === 'aws_sigv4') {
    await signRequestSigv4(requestOptions, request);
  }

  // Additional headers
  if (request.headers && request.headers.length > 0) {
    requestOptions.headers = {
      ...requestOptions.headers,
    }
  }

  // const await makeRequestOptionsForAws(request);
  const resp = await client.sendRequest(requestOptions, request);
  return {
    requestOptions,
    response: resp
  };
}

/**
 * Loads history from disk.
 *
 * @returns A list of history entries or undefined if the file does not exist.
 */
export function openHistory(): History | undefined {
  try {
    const str = fs.readFileSync(historyFilePath, 'utf-8');
    return JSON.parse(str);
  }
  catch (error) {
    return;
  }
}

/**
 * Saves history to disk.
 *
 * @param history The history object to save.
 */
export async function saveHistory(history: History) {
  try {
    fs.writeFileSync(
      historyFilePath,
      JSON.stringify(history, null, 2),
      'utf-8'
    );
  }
  catch (error: any) {
    console.warn('Fail to save history:', error.message);
  }
}
