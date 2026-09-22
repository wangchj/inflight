import fs from 'fs';
import path from 'path';
import { DimensionFull } from 'types/dimension-full';

/**
 * Loads `dimension.json` from disk.
 *
 * @param dirPath The directory path of the project.
 * @returns The dimensions model or undefined.
 */
export function loadDimensions(dirPath: string): DimensionFull[] | undefined {
  const filePath = path.resolve(dirPath, 'dimensions.json');

  try {
    if (fs.existsSync(filePath)) {
      const str = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(str);
    }
  } catch (error: any) {
    console.log(`Unable to load ${filePath} from disk.`, error);
  }
}
