-- Where a point exists on the face, as the chart draws it:
--   central  on the midline;
--   les_deux on both sides, stored once on the person's left (+X), the
--            other side being its mirror image;
--   gauche / droite  on that side of the person only.
-- (A parcours step still says which side to work on: parcours_etapes.cote.)

alter table public.points
  add column cote text not null default 'les_deux'
  check (cote in ('central', 'les_deux', 'gauche', 'droite'));

-- Existing points: those on the midline (within 0.005 model units, about
-- 1.5 mm)
-- become central; the others stay on both sides until said otherwise.
update public.points set cote = 'central' where abs(pos_x) < 0.005;
