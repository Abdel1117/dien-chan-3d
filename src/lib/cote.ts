import type { Cote } from "@/lib/supabase/types";
import type { SurfaceHit, Vec3 } from "@/three/types";

/**
 * Closer than this to the midline (x = 0, in model units: about 1.5 mm), a
 * point counts as being on the midline. Same threshold as the migration
 * that added points.cote.
 */
export const MIDLINE = 0.005;

/** The side a freshly placed point most likely has, given where it was clicked. */
export function suggestCote(x: number, current: Cote): Cote {
  if (Math.abs(x) < MIDLINE) return "central";
  return current === "central" ? "les_deux" : current;
}

export function mirror({ position: [x, y, z], normal: [nx, ny, nz] }: SurfaceHit): SurfaceHit {
  return { position: [-x, y, z], normal: [-nx, ny, nz] };
}

/**
 * Moves a point to the side its cote says it is stored on: the person's left
 * (+X) for a point on both sides or on the left only, the right (-X) for a
 * point on the right only. Midline points stay where they are.
 */
export function storedSide(hit: SurfaceHit, cote: Cote): SurfaceHit {
  const x = hit.position[0];
  const onLeft = cote === "les_deux" || cote === "gauche";
  if ((onLeft && x < 0) || (cote === "droite" && x > 0)) return mirror(hit);
  return hit;
}

/** The mirror image of a point on both sides, to draw it on the other side too. */
export function reflection(position: Vec3, normal: Vec3, cote: Cote): SurfaceHit | null {
  return cote === "les_deux" ? mirror({ position, normal }) : null;
}
