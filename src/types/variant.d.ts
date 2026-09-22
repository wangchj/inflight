import { Var } from "types/var";

export interface Variant {
  /**
   * The id exists in the serialized format stored on disk, but does not exist once the variant is
   * loaded to memory.
   */
  id?: string;
  name: string;
  vars?: Var[];
}
