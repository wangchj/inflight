import { Dimension } from "./dimension";
import { RequestTree } from "./request-tree";

/**
 * The IDP `project.json` structure.
 */
export interface IdpProject {
  spec: string;
  name: string;
  requests?: RequestTree;
  dimensions?: Dimension[];
}
