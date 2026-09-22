import fs from 'fs';
import path from 'path';
import { dimensionsToMemory } from './dimensions-to-memory';
import { loadDimensions } from './load-dimensions';
import { loadRequestTree } from './load-request-tree';
import { makeRequestTree } from './make-request-tree';
import { IdpProject } from 'types/idp-project';

/**
 * Opens a directory based project.
 *
 * @param projPath The directory path of th project.
 * @returns The project model object.
 */
export function openDirProject(projPath: string) {
  const project = openProjectFile(projPath);

  return {
    spec: project.spec,
    name: project.name,
    ...makeRequestTree(loadRequestTree(projPath)),
    ...dimensionsToMemory(loadDimensions(projPath))
  };
}

/**
 * Opens the `project.json` file given the project directory location.
 *
 * @param dirPath The project directory location.
 * @return The project model object
 * @throws This function throws error if file can't be opened or parsed.
 */
function openProjectFile(dirPath: string): IdpProject {
  /**
   * The file content.
   */
  let str: string;

  /**
   * The project object.
   */
  let proj: IdpProject;

  try {
    str = fs.readFileSync(path.resolve(dirPath, 'project.json'), 'utf-8');
  } catch (error: any) {
    throw new Error(`Unable to open \`project.json\`. ${error.message}`);
  }

  try {
    proj = JSON.parse(str);
  } catch (error: any) {
    throw new Error(`Unable to parse \`project.json\`. ${error.message}`);
  }

  validateProject(proj);

  return proj;
}

/**
 * Validates project model object.
 *
 * @param proj The project to validate.
 * @throw This function throws error if the project is invalid.
 */
function validateProject(proj: IdpProject) {
  if (typeof proj !== 'object') {
    throw new Error('Invalid project: `project.json` is not an object.');
  }

  validateSpec(proj);
}

/**
 * Validates the project spec field.
 *
 * @param proj The project to validate.
 * @throw This function throws error if the spec format is invalid.
 */
function validateSpec(proj: IdpProject) {
  const spec = proj.spec;
  const pattern = /^inflight-idp-\d+.\d+$/;
  if (!spec || !pattern.test(spec)) {
    throw new Error(`Invalid project: the project spec must match the pattern ${pattern}`);
  }
}
