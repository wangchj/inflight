import { Project } from "types/project";

/**
 * Checks project spec field to determine if the project is directory based project (IDP).
 *
 * @param project The project object to check.
 * @returns True if the project is IDP; false otherwise.
 */
export function isDirectoryProject(project: Project): boolean {
  return project && typeof project.spec === 'string' && project.spec.startsWith('inflight-idp-');
}
