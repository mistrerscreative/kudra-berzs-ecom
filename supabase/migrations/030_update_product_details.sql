-- Set specifications for all products
UPDATE public.products
SET details = '[
  {"label":"Dimensions","value":"Length 1000 mm × Width 500 mm × Height 600 mm"},
  {"label":"Weight","value":"22 kg"},
  {"label":"Wood","value":"Baltic oak, air-dried 8+ months"},
  {"label":"Joinery","value":"Hand-cut dovetail, no fasteners"},
  {"label":"Hardware","value":"Hand-cast solid brass, uncoated"},
  {"label":"Finish","value":"Natural lacquer, 3-week cure"},
  {"label":"Interior","value":"Alcantara"}
]'::jsonb;
