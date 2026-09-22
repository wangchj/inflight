import fs from 'fs';
import path from 'path';
import { RequestTree } from 'types/request-tree';

/**
 * Loads `request-tree.json` from disk.
 *
 * @param dirPath The directory path of the project.
 * @returns The request tree or undefined.
 */
export function loadRequestTree(dirPath: string): RequestTree | undefined {
  const filePath = path.resolve(dirPath, 'request-tree.json');

  try {
    if (fs.existsSync(filePath)) {
      const str = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(str);
    }
  } catch (error: any) {
    console.log(`Unable to load ${filePath} from disk.`, error);
  }
}
