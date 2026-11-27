-- Moves the 10 points of "Bộ thăng" to the positions computed from the
-- Bùi Quốc Châu chart grid ("Coordonnées des points BQC"), by
-- scripts/placement-points/placer.mjs:
--   node scripts/placement-points/placer.mjs 127 50:droite 19 37 1 73 189 103 300 0
--
-- Only a point still at its first, approximate position is changed: a point
-- already moved by hand in /admin/points is left alone. The result lists the
-- points that were updated.

update public.points as p
set pos_x = v.pos_x,
    pos_y = v.pos_y,
    pos_z = v.pos_z,
    normal_x = v.normal_x,
    normal_y = v.normal_y,
    normal_z = v.normal_z
from (values
  -- numero, first position (x, y), grid cell, new position, new normal
  ('127', 0.0::double precision, -0.112::double precision, 'XI 0',      0.0::double precision, -0.117::double precision, 0.30657::double precision, 0.0::double precision, -0.1354::double precision, 0.9908::double precision),
  ('50',  -0.097, 0.028, 'VIII-IX G (droite)', -0.1055, 0.0169,  0.27564, -0.5049, -0.0359, 0.8624),
  ('19',  0.0,    0.0,   'VIII-IX 0', 0.0,     0.0169,  0.3356,  0.0,     -0.2264, 0.974),
  ('37',  0.097,  0.028, 'VIII G',    0.1055,  0.0524,  0.27583, 0.4321,  0.0724,  0.8989),
  ('1',   0.0,    0.085, 'VII 0',     0.0,     0.09197, 0.36737, 0.0,     0.5555,  0.8315),
  ('73',  0.097,  0.126, 'VI G',      0.1055,  0.12748, 0.26216, 0.2143,  -0.0375, 0.976),
  ('189', 0.0,    0.126, 'VI 0',      0.0,     0.12748, 0.34401, 0.0,     0.5281,  0.8492),
  ('103', 0.0,    0.28,  'II 0',      0.0,     0.27599, 0.31131, 0.0,     0.361,   0.9326),
  ('300', 0.07,   0.335, 'I E',       0.08052, 0.31799, 0.27614, 0.3668,  0.4359,  0.8218),
  ('0',   0.22883, 0.1,  '7 P-Q',     0.22465, 0.09197, 0.05904, 0.9935,  -0.0289, 0.11)
) as v(numero, old_x, old_y, grille, pos_x, pos_y, pos_z, normal_x, normal_y, normal_z)
where p.model_version = 'head-v1'
  and p.numero = v.numero
  and p.pos_x = v.old_x
  and p.pos_y = v.old_y
returning p.numero, v.grille;
