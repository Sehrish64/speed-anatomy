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
