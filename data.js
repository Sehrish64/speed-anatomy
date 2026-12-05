// Speed Anatomy MVP — Skull data
// Bone ids match the group ids inside the inline SVG (bone-<id>).
const BONES = [
  { id: 'frontal',   name: 'Frontal',   hint: 'the forehead · the front of the cranium',   fact: 'Ye tumhari peshaani (forehead) ki haddi hai.' },
  { id: 'parietal',  name: 'Parietal',   hint: 'the crown · top and sides of the cranium, a pair',  fact: 'Khopri ke upar ki bari haddi — left aur right do hoti hain, ye side wali hai.' },
  { id: 'temporal',  name: 'Temporal',   hint: 'the side of the skull · the ear sits in it',  fact: 'Kaan ke neechay wali haddi — kaan ka andar wala hissa isi ke andar mehfooz hai.' },
  { id: 'occipital', name: 'Occipital',   hint: 'the back of the head · the spinal cord passes through it', fact: 'Khopri ke peechay aur neechay wali haddi — sar ka pichla hissa.' },
  { id: 'sphenoid',  name: 'Sphenoid',   hint: 'the \'bat\' bone · the keystone at the base of the skull',  fact: 'Titli (butterfly) jaisi haddi jo khopri ki taqreeban har haddi ko jodti hai.' },
  { id: 'ethmoid',   name: 'Ethmoid',   hint: 'between the eyes · the roof of the nose',   fact: 'Aankhon ke darmiyan chhupi hui chhoti si haddi — naak ki buniyad.' },
  { id: 'nasal',     name: 'Nasal',   hint: 'the bridge of the nose · two tiny bones',     fact: 'Naak ke upar wali chhoti si haddi.' },
  { id: 'lacrimal',  name: 'Lacrimal',   hint: 'the smallest bone · by the tear duct, inner eye corner',  fact: 'Khopri ki sab se chhoti haddi — aankh ke andar wale konay mein, aansu wali jagah par.' },
  { id: 'zygomatic', name: 'Zygomatic',   hint: '\'yoke\' · the cheekbone, a pair', fact: 'Gaal (cheek) ki haddi — chehray ki ubri hui khubsurat haddi.' },
  { id: 'maxilla',   name: 'Maxilla',   hint: 'the upper jaw · holds all the upper teeth',   fact: 'Upar wala jabda (upper jaw) — upar ke saaray daant isi mein lagay hain.' },
  { id: 'mandible',  name: 'Mandible',   hint: 'the lower jaw · the only skull bone that moves',  fact: 'Nechay wala jabda — khopri ki sab se mazboot aur akeli hilne wali haddi.' }
];

// Speed Anatomy — Hand data (RIGHT hand, 27 bones)
// Bone ids match the OBJ file basenames in models-hand/ (BodyParts3D, DBCLS).
// Phalanx naming: 'Proximal/Distal <finger>' aur darmiyani wali ke liye
// 'Mid <finger>' (Mid = middle phalanx) — typing game ke liye saaf naam.
const HAND_BONES = [
  // ---- carpals (kalai) ----
  { id: 'scaphoid',   name: 'Scaphoid',   hint: 'the boat bone · wrist, thumb side',  fact: 'Kalai (wrist) ki sab se aam tootne wali haddi — girte hue haath tekne se yehi tootti hai.' },
  { id: 'lunate',     name: 'Lunate',     hint: 'the moon bone · scaphoid ke saath wali',  fact: 'Chaand (moon) jaisi shakal ki haddi — ye dislocate ho jaye to kalai mein sakht dard hota hai.' },
  { id: 'triquetrum', name: 'Triquetrum', hint: 'the three-cornered bone · little-finger side',  fact: 'Teen konon wali chhoti haddi — kalai ke andar wali taraf hoti hai.' },
  { id: 'pisiform',   name: 'Pisiform',   hint: 'the pea bone · sab se chhoti carpal',  fact: 'Matar (pea) ke daanay jitni chhoti — kalai ki sab se chhoti haddi.' },
  { id: 'trapezium',  name: 'Trapezium',  hint: 'thumb ke neechay wali · saddle joint',  fact: 'Angoothay ki buniyad wali haddi — isi saddle joint ki wajah se angootha har taraf ghoom sakta hai.' },
  { id: 'trapezoid',  name: 'Trapezoid',  hint: 'chhoti aur bandhi hui · index ke neechay',  fact: 'Index ungli ke neechay chhupi chhoti si mazboot haddi.' },
  { id: 'capitate',   name: 'Capitate',   hint: 'the head bone · carpus ki sab se bari',  fact: 'Kalai ki sab se bari haddi — haath ke bilkul darmiyan mein hoti hai.' },
  { id: 'hamate',     name: 'Hamate',     hint: 'the hook bone · little-finger side',  fact: 'Is par ek chhota sa hook (kunda) hota hai — isiliye is ka naam Hamate hai.' },
  // ---- metacarpals (hatheli) ----
  { id: 'metacarpal-1', name: 'Metacarpal One',   hint: 'angoothay wali · sab se chhoti, sab se zyada hilne wali',  fact: 'Angoothay ki metacarpal — baqiyon se chhoti, lekin sab se zyada hilti hai.' },
  { id: 'metacarpal-2', name: 'Metacarpal Two',   hint: 'index ungli wali',  fact: 'Index ungli ki metacarpal — is ki buniyad (base) sab metacarpals mein lambi hoti hai.' },
  { id: 'metacarpal-3', name: 'Metacarpal Three', hint: 'middle ungli wali · haath ki dhuri (axis)',  fact: 'Middle ungli ki metacarpal — poora haath isi ki seedh (axis) par banta hai.' },
  { id: 'metacarpal-4', name: 'Metacarpal Four',  hint: 'ring ungli wali',  fact: 'Ring ungli ki metacarpal — angoothi pehenne wali ungli ki buniyad.' },
  { id: 'metacarpal-5', name: 'Metacarpal Five',  hint: 'little ungli wali · boxer fracture yahin',  fact: 'Little ungli ki metacarpal — mukka marne se tootne wali mashhoor boxer fracture yahin hoti hai.' },
  // ---- proximal phalanges (pehli) ----
  { id: 'proximal-thumb',  name: 'Proximal Thumb',  hint: 'angoothay ki pehli phalanx',  fact: 'Angoothay ki pehli phalanx — angoothay mein kul sirf 2 phalanges hoti hain, baqi unglion mein 3.' },
  { id: 'proximal-index',  name: 'Proximal Index',  hint: 'index ungli ki pehli phalanx',  fact: 'Index ungli ki pehli phalanx — ishara karne wali ungli ki buniyad.' },
  { id: 'proximal-middle', name: 'Proximal Middle', hint: 'middle ungli ki pehli phalanx',  fact: 'Middle ungli ki pehli phalanx — haath ki sab se lambi ungli ki buniyad.' },
  { id: 'proximal-ring',   name: 'Proximal Ring',   hint: 'ring ungli ki pehli phalanx',  fact: 'Ring ungli ki pehli phalanx.' },
  { id: 'proximal-little', name: 'Proximal Little', hint: 'little ungli ki pehli phalanx',  fact: 'Sab se chhoti ungli ki pehli phalanx.' },
  // ---- middle phalanges (darmiyani — 'Mid') ----
  { id: 'middle-index',  name: 'Mid Index',  hint: 'index ungli ki darmiyani (middle) phalanx',  fact: 'Index ungli ki darmiyani phalanx — Mid ka matlab hai middle phalanx.' },
  { id: 'middle-middle', name: 'Mid Middle', hint: 'middle ungli ki darmiyani phalanx',  fact: 'Middle ungli ki darmiyani phalanx — is ka naam hi double middle hai!' },
  { id: 'middle-ring',   name: 'Mid Ring',   hint: 'ring ungli ki darmiyani phalanx',  fact: 'Ring ungli ki darmiyani phalanx.' },
  { id: 'middle-little', name: 'Mid Little', hint: 'little ungli ki darmiyani phalanx',  fact: 'Little ungli ki darmiyani phalanx — bohat hi chhoti si.' },
  // ---- distal phalanges (aakhri — nakhun wali) ----
  { id: 'distal-thumb',  name: 'Distal Thumb',  hint: 'angoothay ki aakhri phalanx · nakhun wali',  fact: 'Angoothay ki aakhri haddi — isi ke upar nakhun (nail) lagta hai.' },
  { id: 'distal-index',  name: 'Distal Index',  hint: 'index ungli ki aakhri phalanx',  fact: 'Index ungli ki aakhri haddi — ungli ka sira (tip).' },
  { id: 'distal-middle', name: 'Distal Middle', hint: 'middle ungli ki aakhri phalanx',  fact: 'Middle ungli ki aakhri haddi.' },
  { id: 'distal-ring',   name: 'Distal Ring',   hint: 'ring ungli ki aakhri phalanx',  fact: 'Ring ungli ki aakhri haddi.' },
  { id: 'distal-little', name: 'Distal Little', hint: 'little ungli ki aakhri phalanx · sab se chhoti',  fact: 'Little ungli ki aakhri haddi — poore haath ki sab se chhoti haddiyon mein se ek.' }
];
