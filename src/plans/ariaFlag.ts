/** Diese Attribute brauchen auch für „nein“ einen Text, sonst fehlten sie ganz. */
export function ariaFlag(value: boolean): "true" | "false" {
  return value ? "true" : "false";
}
