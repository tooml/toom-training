/** Wandelt eine Liste der Reihe nach um. Jeder Schritt bekommt mit, was aus den vorigen folgt. */
export function mapCarrying<Item, Result, Carried>(
  items: readonly Item[],
  first: Carried,
  convert: (item: Item, carried: Carried) => Result,
  carryOn: (result: Result, carried: Carried) => Carried,
): readonly Result[] {
  let carried = first;
  return items.map((item) => {
    const result = convert(item, carried);
    carried = carryOn(result, carried);
    return result;
  });
}
