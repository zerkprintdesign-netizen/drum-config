-- ─────────────────────────────────────────────────────────────────────────────
-- KitPlanner — Seed Data
-- ─────────────────────────────────────────────────────────────────────────────

-- ─── Categories ───────────────────────────────────────────────────────────────
INSERT INTO categories (name, slug, type, icon_name, sort_order) VALUES
  -- Drums
  ('Kick Drum',          'kick-drum',       'drum',        'kick',         1),
  ('Snare Drum',         'snare-drum',      'drum',        'snare',        2),
  ('Tom (Rack)',         'tom-rack',        'drum',        'tom-rack',     3),
  ('Tom (Floor)',        'tom-floor',       'drum',        'tom-floor',    4),
  ('Side Snare',         'side-snare',      'drum',        'snare',        5),
  -- Cymbals
  ('Hi-Hat',             'hi-hat',          'cymbal',      'hihat',        10),
  ('Ride',               'ride',            'cymbal',      'ride',         11),
  ('Crash',              'crash',           'cymbal',      'crash',        12),
  ('Splash',             'splash',          'cymbal',      'splash',       13),
  ('China',              'china',           'cymbal',      'china',        14),
  ('Effect / Stack',     'effect-stack',    'cymbal',      'cymbal',       15),
  -- Hardware
  ('Bass Drum Pedal (Single)', 'bd-pedal-single', 'hardware', 'pedal',    20),
  ('Bass Drum Pedal (Double)', 'bd-pedal-double', 'hardware', 'pedal-double', 21),
  ('Hi-Hat Stand',       'hi-hat-stand',    'hardware',    'hihat-stand',  22),
  ('Snare Stand',        'snare-stand',     'hardware',    'snare-stand',  23),
  ('Boom Cymbal Stand',  'cymbal-stand-boom','hardware',   'cymbal-stand', 24),
  ('Straight Cymbal Stand','cymbal-stand-straight','hardware','cymbal-stand',25),
  ('Drum Throne',        'drum-throne',     'hardware',    'throne',       26),
  ('Tom Arm / Clamp',    'tom-arm',         'hardware',    'clamp',        27),
  -- Latin
  ('Conga',              'conga',           'latin',       'conga',        30),
  ('Bongo',              'bongo',           'latin',       'bongo',        31),
  ('Djembe',             'djembe',          'latin',       'djembe',       32),
  ('Cajon',              'cajon',           'latin',       'cajon',        33),
  ('Cowbell',            'cowbell',         'latin',       'cowbell',      34),
  ('Tambourine',         'tambourine',      'latin',       'tambourine',   35),
  ('Shaker',             'shaker',          'latin',       'shaker',       36)
ON CONFLICT (slug) DO NOTHING;

-- ─── Brands ───────────────────────────────────────────────────────────────────
INSERT INTO brands (name, slug, website_url, country) VALUES
  ('Pearl',     'pearl',    'https://pearldrum.com',      'Japan'),
  ('DW',        'dw',       'https://dwdrums.com',        'USA'),
  ('Tama',      'tama',     'https://tama.com',           'Japan'),
  ('Ludwig',    'ludwig',   'https://ludwig-drums.com',   'USA'),
  ('Yamaha',    'yamaha',   'https://yamahadrums.com',    'Japan'),
  ('Sonor',     'sonor',    'https://sonor.com',          'Germany'),
  ('Mapex',     'mapex',    'https://mapexdrums.com',     'Taiwan'),
  ('Gretsch',   'gretsch',  'https://gretschdrums.com',   'USA'),
  ('Zildjian',  'zildjian', 'https://zildjian.com',       'USA'),
  ('Sabian',    'sabian',   'https://sabian.com',         'Canada'),
  ('Meinl',     'meinl',    'https://meinlcymbals.com',   'Germany'),
  ('Paiste',    'paiste',   'https://paiste.com',         'Switzerland'),
  ('Istanbul Agop', 'istanbul-agop', 'https://istanbulcymbals.com', 'Turkey'),
  ('Gibraltar', 'gibraltar','https://gibraltar-hardware.com','USA'),
  ('LP',        'lp',       'https://lpmusic.com',        'USA'),
  ('Toca',      'toca',     'https://tocapercussion.com', 'USA'),
  ('Remo',      'remo',     'https://remo.com',           'USA')
ON CONFLICT (slug) DO NOTHING;
