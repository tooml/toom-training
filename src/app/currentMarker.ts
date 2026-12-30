export function currentMarker(id: string, activeId: string): "page" | undefined {
  return id === activeId ? "page" : undefined;
}
