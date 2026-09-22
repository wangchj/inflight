import { Request } from "./request";

export interface RequestTree {
  id: string;
  name: string;
  folders?: RequestTree[];
  requests?: Request[];
}
