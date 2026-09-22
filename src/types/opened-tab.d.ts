import { OpenedResourceProps } from "types/opened-resource-props";

export type OpenedTabType = 'request' | 'variant';

export interface OpenedTab {
  /**
   * The id of the opened resource within the project.
   */
  id: string;

  /**
   * The type of the opened resource.
   */
  type: OpenedTabType;

  /**
   * Determines if the opened request has unsaved changes.
   */
  dirty?: boolean;
}
