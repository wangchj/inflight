import { Folder } from 'types/folder';
import { Request } from 'types/request';
import { RequestTree } from 'types/request-tree';


/**
 * Maps id to folder object.
 */
type FolderRecords = Record<string, Folder>;

/**
 * Maps id to request label object.
 */
type RequestRecords = Record<string, Request>;

/**
 * Makes in-memory request tree.
 *
 * @param root The root RequestTree object.
 * @return The memory representation of the request tree or undefined.
 */
export function makeRequestTree(root: RequestTree | undefined) {
  if (!root || typeof root !== 'object') {
    return;
  }

  const folderRecords: FolderRecords = {};
  const requestRecords: RequestRecords = {};
  const tree = makeFolder(root, folderRecords, requestRecords);

  return {
    tree,
    folders: folderRecords,
    requests: requestRecords
  };
}

/**
 * Recursively constructs the request tree.
 *
 * @param requestTree The source request tree.
 * @param folderRecords The map that contains all folder records.
 * @param requestRecords The map that contains all request records.
 * @returns The folder id.
 */
function makeFolder(requestTree: RequestTree, folderRecords: FolderRecords, requestRecords: RequestRecords) {
  if (!requestTree || typeof requestTree !== 'object' || !requestTree.id) {
    return '';
  }

  const id = requestTree.id;

  folderRecords[id] = {
    ...requestTree,
    folders: requestTree
      .folders
      ?.map(child => makeFolder(child, folderRecords, requestRecords))
      .filter(id => !!id),
    requests: requestTree
      .requests
      ?.map(child => makeRequest(child, requestRecords))
      .filter(id => !!id),
  };

  return id;
}

/**
 * Adds a brief request object to the request map.
 *
 * @param request The brief request to be add to the map.
 * @param requestRecords The map that contains all request records.
 * @returns The request id.
 */
function makeRequest(request: Request, requestRecords: RequestRecords) {
  if (!request || typeof request != 'object' || !request.id) {
    return '';
  }

  const id = request.id;

  requestRecords[id] = {
    ...request,
  };

  return id;
}
