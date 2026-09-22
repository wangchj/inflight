import { OpenedTab } from "./opened-tab";
import { Request } from "./request";

export interface Workspace {
  schemaVersion: '2.0';

  /**
   * File path of the project file.
   *
   * @deprecated
   */
  projectPath?: string;

  /**
   * Opened editor tabs.
   */
  openedTabs?: OpenedTab[];

  /**
   * Index of the active tab in `openedTabs`.
   */
  selectedTabIndex?: number;

  /**
   * Requests loaded to memory and ready to be displayed and edited by the user.
   */
  loadedRequests?: Record<string, Request>;

  /**
   * When a resource (e.g., a request) fails to load from storage, the error object is added here
   * with resource id.
   */
  loadErrors?: Record<string, Error>;

  /** Tree expanded state */
  treeExpandedState?: Record<string, boolean>;

  /** Maps dimension id to its selected variant id */
  selectedVariants?: Record<string, string>;
}
