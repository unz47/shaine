import "react";
declare module "react" {
  interface HTMLAttributes<T> {
    /** Name of a registered Shaine shader. */
    shaine?: string;
    "shaine-target"?: string;
    "shaine-contrast"?: "off";
    "shaine-press"?: "dent" | "ripple" | "click" | "none";
  }
}
