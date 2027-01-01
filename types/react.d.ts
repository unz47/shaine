import "react";
declare module "react" {
  interface HTMLAttributes<T> {
    /** Name of a registered Shaine shader. */
    shaine?: string;
    "shaine-target"?: string;
    "shaine-contrast"?: "off";
    "shaine-press"?: "bloom" | "shatter" | "swirl" | "chroma" | "moire" | "kaleido" | "slice" | "burst" | "topo" | "bauhaus" | "melt" | "lens" | "dent" | "ripple" | "click" | "none";
  }
}
