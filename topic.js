// =====================================================================
// TOPIC LIKHO, SAMAJH LO — topic search (Sehrish ka hukum, Dec 2026)
// Student koi topic likhe (heart, aorta, frontal bone, khopri...) to:
//   1) us part/structure ki AASAN explanation (beginner level, chhoti
//      lines, simple English + ek Roman Urdu line),
//   2) upar wale 3D viewer mein wahi part + structure highlight,
//   3) awaz: ▶ Suno / ⏸ Pause (resume wahi se) / 🔇 Mute — browser ki
//      apni speechSynthesis (100% free, on-device),
//   4) "Test Lo": usi part ke 5 sawal (KBC style, sahi = green,
//      ghalat = red, aakhir mein score + Dobara koshish).
// Label data (naam + hint) app3d.js ke SA_PART_INFO se aata hai —
// yahan sirf beginner explanations aur quiz ka data hai.
// =====================================================================
(function () {
  'use strict';

  // ---------- PART explanations (bilkul beginner level) ----------
  var PART_TEXT = {
    skull: {
      title: 'Skull',
      lines: [
        'The skull is the bony box of your head.',
        'It protects your brain, like a helmet.',
        'It is made of many flat bones joined together.',
        'Only one bone can move — the lower jaw (mandible).'
      ],
      urdu: 'Khopri tumhare dimagh ki hifazat karti hai — bilkul ek helmet ki tarah.'
    },
    hand: {
      title: 'Hand',
      lines: [
        'Your hand has 27 small bones.',
        'They work together so you can hold, write and grip things.',
        'The wrist has 8 small bones, in two rows.',
        'Each finger has 3 bones — the thumb has only 2.'
      ],
      urdu: 'Ek haath mein 27 chhoti haddiyan hoti hain.'
    },
    cage: {
      title: 'Rib Cage',
      lines: [
        'The rib cage is a cage of bones around your chest.',
        'It protects your heart and your lungs.',
        'It has 12 pairs of ribs — 24 ribs in total.',
        'In front, the ribs join the breastbone (sternum).',
        'When you breathe in, the cage moves up and out.'
      ],
      urdu: 'Pasliyon wala pinjra dil aur phephron ki hifazat karta hai.'
    },
    heart: {
      title: 'Heart',
      lines: [
        'The heart is a muscle that pumps blood.',
        'It is about the size of your fist.',
        'It has 4 rooms, called chambers.',
        'The top two chambers are the atria. The bottom two are the ventricles.',
        'Valves are small doors. They stop the blood from going back.'
      ],
      urdu: 'Dil ek pump hai jo poore jism mein khoon bhejta hai.'
    },
    brain: {
      title: 'Brain',
      lines: [
        'The brain is the control centre of your body.',
        'It helps you think, remember, see, hear and move.',
        'Its big parts are called lobes.',
        'The small part at the back (cerebellum) keeps your balance.',
        'The brain stem joins the brain to the spinal cord.'
      ],
      urdu: 'Dimagh poore jism ka control room hai.'
    },
    nerves: {
      title: 'Cranial Nerves',
      lines: [
        'Cranial nerves are 12 pairs of nerves that come from the brain.',
        'They carry messages between the brain and the face.',
        'They help you smell, see, hear, taste and move your face.',
        'Each pair has a number — from I (1) to XII (12).'
      ],
      urdu: 'Ye 12 jode dimagh se chehray tak paigham le jate hain.'
    },
    muscles: {
      title: 'Head Muscles',
      lines: [
        'Muscles are the soft parts that move your bones.',
        'The head and neck muscles help you chew, speak and turn your head.',
        'Some are big straps on the neck.',
        'Some are thin sheets, just under the skin.'
      ],
      urdu: 'Pathay (muscles) hi haddiyon ko hilate hain.'
    },
    arteries: {
      title: 'Arteries',
      lines: [
        'Arteries are tubes that carry blood away from the heart.',
        'They take fresh blood to every part of the body.',
        'The biggest artery is the aorta.',
        'You can feel an artery move at your wrist — that is your pulse.'
      ],
      urdu: 'Sharyanein (arteries) dil se saaf khoon poore jism tak le jati hain.'
    },
    shoulder: {
      title: 'Shoulder',
      lines: [
        'The shoulder is the most movable joint of the whole body.',
        'It is a ball-and-socket joint: the ball of the arm bone sits in a shallow socket.',
        'It has 3 bones, 6 muscles and 4 landmarks — 13 structures in all.',
        'Four muscles (the rotator cuff) hold the ball in the socket.'
      ],
      urdu: 'Kandha poore jism ka sab se zyada ghoomne wala joint hai.'
    },
    arm: {
      title: 'Arm',
      lines: [
        'The arm (upper arm) is the part from the shoulder to the elbow.',
        'It has one bone — the humerus — and the muscles that bend and straighten the elbow.',
        'The biceps bends the elbow. The triceps straightens it.',
        'At the elbow there are two bumps — the epicondyles — where the forearm muscles start.'
      ],
      urdu: 'Baazu kandhay se kohni tak ka hissa hai.'
    },
    elbow: {
      title: 'Elbow',
      lines: [
        'The elbow is a hinge joint — it bends like a door.',
        'Three bones meet here: the humerus from above, and the radius and ulna from the forearm.',
        'The ulna grips the spool (trochlea) of the humerus — that grip makes the hinge.',
        'It has 3 bones, 1 small muscle and 7 landmarks — 11 structures in all.'
      ],
      urdu: 'Kohni ek kabza (hinge) joint hai — darwaze ki tarah khulti band hoti hai.'
    },
    forearm: {
      title: 'Forearm',
      lines: [
        'The forearm is the part from the elbow to the wrist.',
        'It has two bones — the radius on the thumb side and the ulna on the little-finger side.',
        'Its muscles turn the palm, bend the fingers and straighten them again.',
        'It has 2 bones, 1 membrane, 6 muscles, 2 nerves and 1 artery — 12 structures in all. The two nerves are shown with yellow marker pins.'
      ],
      urdu: 'Forearm kohni se kalai tak ka hissa hai.'
    },
    wrist: {
      title: 'Wrist',
      lines: [
        'The wrist joins the forearm to the hand.',
        'It has 8 small carpal bones in two rows, from the scaphoid to the hamate.',
        'Most of the load passes through the wide lower end of the radius.',
        'It has 8 carpal bones and 4 landmarks — 12 structures in all. The landmarks are shown with yellow marker pins.'
      ],
      urdu: 'Kalai forearm ko haath se jodti hai, is mein 8 chhoti haddiyan hoti hain.'
    },
    hip: {
      title: 'Hip',
      lines: [
        'The hip is where your leg joins your body.',
        'The ball of the femur fits into a deep socket in the hip bone.',
        'The hip bone has three parts — ilium, ischium and pubis.',
        'It has 12 structures in all. Most are landmarks on the hip bone and femur, shown with yellow marker pins.'
      ],
      urdu: 'Kulha woh jor hai jahan taang jism se judti hai.'
    },
    thigh: {
      title: 'Thigh',
      lines: [
        'The thigh is the part from the hip to the knee.',
        'In the middle is the femur — the longest bone in your body.',
        'Front muscles straighten the knee, back muscles bend it.',
        'It has 1 bone, 7 muscles, 1 artery and 3 landmarks — 12 structures in all.'
      ],
      urdu: 'Raan kulhe se ghutne tak ka hissa hai, is mein sab se lambi haddi femur hai.'
    },
    knee: {
      title: 'Knee',
      lines: [
        'The knee is the joint between your thigh and your leg.',
        'The round ends of the femur roll on the flat top of the tibia.',
        'In front sits the patella — the kneecap. Inside, the ACL and PCL straps and the meniscus cushions keep the joint steady.',
        'It has 12 structures in all. The straps and cushions are shown with yellow marker pins.'
      ],
      urdu: 'Ghutna raan aur pindli ke darmiyan ka jor hai.'
    },
    leg: {
      title: 'Leg',
      lines: [
        'The leg is the part from the knee to the ankle.',
        'It has two bones — the thick tibia inside, which carries your weight, and the thin fibula outside.',
        'The calf muscles at the back push you up on tiptoe; the front muscle lifts your foot.',
        'It has 2 bones, 5 muscles, 1 artery and 4 landmarks — 12 structures in all.'
      ],
      urdu: 'Pindli ghutne se takhne tak ka hissa hai, is mein tibia aur fibula haddiyan hain.'
    },
    ankle: {
      title: 'Ankle',
      lines: [
        'The ankle joins your leg to your foot.',
        'The talus sits in a socket made by the tibia and fibula — the two bumps you feel on each side.',
        'Behind it, the Achilles tendon joins your calf to your heel. It is the thickest tendon in the body.',
        'It has 12 structures in all. The side straps are shown with yellow marker pins.'
      ],
      urdu: 'Takhna taang ko paon se jodta hai.'
    },
    foot: {
      title: 'Foot',
      lines: [
        'Your foot has 26 bones — heel, ankle bones, the arch, five metatarsals and the toes.',
        'The arch on the inner side works like a spring with every step.',
        'The big toe gives the final push when you walk.',
        'It has 12 structures in all. The arch and the band under the sole are shown with yellow marker pins.'
      ],
      urdu: 'Paon mein 26 haddiyan hain aur andar wala arch spring ki tarah kaam karta hai.'
    }
  };
  var PART_ORDER = ['skull', 'hand', 'cage', 'heart', 'brain', 'nerves', 'muscles', 'arteries', 'shoulder', 'arm', 'elbow', 'forearm', 'wrist', 'hip', 'thigh', 'knee', 'leg', 'ankle', 'foot'];

  // ---------- STRUCTURE explanations (beginner, 1–2 chhoti lines) ----------
  // key = part + ':' + structure id (SA_PART_INFO wala id)
  var EASY = {
    // ---- skull ----
    'skull:frontal': ['This is your forehead bone.', 'It makes the front of the skull.'],
    'skull:parietal': ['This bone is at the top of your head.', 'There are two — one on the left, one on the right.'],
    'skull:temporal': ['This bone is on the side of the skull, near your ear.', 'Your ear sits in this bone.'],
    'skull:occipital': ['This bone is at the back of your head.', 'The spinal cord passes through a hole in it.'],
    'skull:sphenoid': ['This bone is shaped like a butterfly.', 'It joins almost all the other skull bones together.'],
    'skull:ethmoid': ['This small bone sits between your eyes.', 'It makes the top of your nose, inside.'],
    'skull:nasal': ['These are two tiny bones.', 'They make the bridge of your nose.'],
    'skull:lacrimal': ['This is the smallest bone of the skull.', 'It sits at the inner corner of your eye, near the tear duct.'],
    'skull:zygomatic': ['This is your cheekbone.', 'There is one on each side of the face.'],
    'skull:maxilla': ['This is the upper jaw bone.', 'All your upper teeth sit in it.'],
    'skull:mandible': ['This is the lower jaw bone.', 'It is the only skull bone that can move — and the strongest.'],
    // ---- hand: carpals ----
    'hand:scaphoid': ['A small wrist bone, on the thumb side.', 'It is shaped a little like a boat. It is the wrist bone that breaks most often.'],
    'hand:lunate': ['A wrist bone shaped like a small moon.', 'It sits next to the scaphoid.'],
    'hand:triquetrum': ['A small wrist bone with three corners.', 'It sits on the little-finger side of the wrist.'],
    'hand:pisiform': ['The smallest wrist bone — as small as a pea.', 'It sits in front of the triquetrum.'],
    'hand:trapezium': ['This wrist bone sits under the thumb.', 'Its special joint lets your thumb move in many ways.'],
    'hand:trapezoid': ['A small, tightly packed wrist bone.', 'It sits under the index finger.'],
    'hand:capitate': ['The biggest wrist bone.', 'It sits right in the middle of the wrist.'],
    'hand:hamate': ['This wrist bone has a small hook on it.', 'It sits on the little-finger side.'],
    // ---- hand: metacarpals ----
    'hand:metacarpal-1': ['The palm bone of the thumb.', 'It is the shortest metacarpal — and it moves the most.'],
    'hand:metacarpal-2': ['The palm bone of the index finger.', 'It helps the index finger move and point.'],
    'hand:metacarpal-3': ['The palm bone of the middle finger.', 'The whole hand is built around its line.'],
    'hand:metacarpal-4': ['The palm bone of the ring finger.', 'It helps the ring finger move and grip.'],
    'hand:metacarpal-5': ['The palm bone of the little finger.', 'A punch injury often breaks this bone. Doctors call it a boxer\u2019s fracture.'],
    // ---- cage: khaas ribs + sternum (baqi ribs neeche pattern se) ----
    'cage:rib-1': ['The first rib — the shortest and widest rib.', 'It hides under the collarbone.'],
    'cage:rib-2': ['The second rib.', 'Doctors start counting ribs from the small mark (sternal angle) at this level.'],
    'cage:rib-3': ['Rib number 3 — a normal (typical) rib.', 'It has three parts: a head, a neck and a long body.', 'It protects the upper chest, and moves when you breathe.'],
    'cage:rib-4': ['Rib number 4 — a normal (typical) rib.', 'It passes over the heart.', 'That is why its protection is so important.'],
    'cage:rib-5': ['Rib number 5 — a normal (typical) rib, in the middle of the chest.', 'When you breathe, this rib moves the most.'],
    'cage:rib-6': ['Rib number 6 — a normal (typical) rib, in the middle of the chest.', 'In front, it joins the breastbone through soft cartilage.'],
    'cage:rib-7': ['The seventh rib.', 'It is the longest rib of all.'],
    'cage:sternum': ['The breastbone — the flat bone in the middle of your chest.', 'It has three parts: the top (manubrium), the middle (body) and a small tip (xiphoid). In CPR, we press on this bone.'],
    'cage:thoracic-1': ['Thoracic vertebra number 1 — a back bone of the chest.', 'The first rib joins here.'],
    'cage:thoracic-12': ['Thoracic vertebra number 12 — the last one.', 'Below it, the lower-back (lumbar) bones begin.'],
    // ---- heart ----
    'heart:right-atrium': ['The top right room (chamber) of the heart.', 'Blood from the whole body comes back into this chamber.'],
    'heart:left-atrium': ['The top left chamber of the heart.', 'Clean blood from the lungs comes into this chamber.'],
    'heart:right-ventricle': ['The bottom right chamber of the heart.', 'It pumps blood to the lungs.'],
    'heart:left-ventricle': ['The bottom left chamber of the heart.', 'It is the strongest pump — it sends blood to the whole body.'],
    'heart:tricuspid-valve': ['A small door (valve) on the right side of the heart.', 'It has three flaps. It stops the blood from flowing back.'],
    'heart:mitral-valve': ['A valve on the left side of the heart.', 'It has only two flaps — that is its special point.'],
    'heart:aortic-valve': ['The valve at the mouth of the aorta.', 'It has three small cups. It opens to let blood out of the heart.'],
    'heart:pulmonary-valve': ['The valve at the mouth of the pulmonary trunk.', 'It lets blood go to the lungs — and stops it coming back.'],
    'heart:aorta': ['The biggest artery of the body.', 'It carries blood from the heart to the whole body. At the top it bends like an arch.'],
    'heart:pulmonary-trunk': ['The big tube that takes blood from the heart to the lungs.', 'It is a short, wide tube. It splits into two — one part for each lung.'],
    'heart:superior-vena-cava': ['The big vein from the top half of the body.', 'It brings blood from the head and arms back to the heart.'],
    'heart:inferior-vena-cava': ['The big vein from the lower half of the body.', 'It brings blood from the legs and belly back to the heart.'],
    // ---- brain ----
    'brain:frontal-lobe': ['The front part of the brain.', 'It helps you think, plan and make decisions.'],
    'brain:parietal-lobe': ['The top-middle part of the brain.', 'It feels touch, and tells you where things are.'],
    'brain:temporal-lobe': ['The side part of the brain, near your ears.', 'It helps you hear and remember.'],
    'brain:occipital-lobe': ['The back part of the brain.', 'It helps you see.'],
    'brain:insula': ['A hidden part of the brain, deep inside.', 'You cannot see it from outside.'],
    'brain:limbic-lobe': ['The part of the brain for feelings and memory.', 'It sits deep inside, around the middle of the brain.'],
    'brain:white-matter': ['The white wiring inside the brain.', 'It carries messages from one part of the brain to another.'],
    'brain:hypothalamus': ['A very small part — but very important.', 'It controls hunger, thirst and body temperature. Like a control room.'],
    'brain:midbrain': ['The top part of the brain stem.', 'It joins the brain to the parts below.'],
    'brain:pons': ['Its name means bridge.', 'It joins parts of the brain, and helps control sleep and breathing.'],
    'brain:medulla-oblongata': ['The lowest part of the brain.', 'It controls breathing and the heartbeat — things you never think about.'],
    'brain:cerebellum': ['The little brain, at the back, below the big brain.', 'It keeps your balance and makes your movements smooth.'],
    // ---- cranial nerves ----
    'nerves:olfactory': ['Cranial nerve number 1 (CN I).', 'It carries the sense of smell from the nose to the brain.'],
    'nerves:optic': ['Cranial nerve number 2 (CN II).', 'It carries sight from the eyes to the brain.'],
    'nerves:oculomotor': ['Cranial nerve number 3 (CN III).', 'It moves the eye in most directions.'],
    'nerves:trochlear': ['Cranial nerve number 4 (CN IV).', 'It moves the eye down and in. It is the thinnest cranial nerve.'],
    'nerves:trigeminal': ['Cranial nerve number 5 (CN V).', 'It feels the face and helps you chew. It is the biggest cranial nerve.'],
    'nerves:abducent': ['Cranial nerve number 6 (CN VI).', 'It moves the eye outward, away from the nose.'],
    'nerves:facial': ['Cranial nerve number 7 (CN VII).', 'It makes your face smile, blink and show expressions.'],
    'nerves:vestibulocochlear': ['Cranial nerve number 8 (CN VIII).', 'It carries hearing and balance from the ear.'],
    'nerves:glossopharyngeal': ['Cranial nerve number 9 (CN IX).', 'It helps with taste and swallowing.'],
    'nerves:vagus': ['Cranial nerve number 10 (CN X).', 'Its name means the wanderer. It goes far — to the heart, the lungs and the belly.'],
    'nerves:accessory': ['Cranial nerve number 11 (CN XI).', 'It moves the neck and helps you shrug your shoulders.'],
    'nerves:hypoglossal': ['Cranial nerve number 12 (CN XII).', 'It moves the tongue.'],
    // ---- head muscles ----
    'muscles:sternocleidomastoid': ['The big strap muscle of the neck.', 'It turns your head to the opposite side.'],
    'muscles:trapezius': ['A big, diamond-shaped muscle of the neck and back.', 'It shrugs your shoulders up.'],
    'muscles:platysma': ['A very thin sheet of muscle under the skin of the neck.', 'It makes the skin of the neck tight.'],
    'muscles:scalenus-anterior': ['A deep muscle of the neck.', 'When you breathe in, it lifts the first rib.'],
    'muscles:scalenus-medius': ['The middle scalene muscle.', 'It is the biggest of the three scalene muscles.'],
    'muscles:scalenus-posterior': ['The back scalene muscle.', 'It lifts the second rib when you breathe in.'],
    'muscles:splenius-capitis': ['A muscle at the back of the neck, like a bandage.', 'It straightens the head and turns it.'],
    'muscles:semispinalis-capitis': ['A deep muscle at the back of the neck.', 'It holds your head up.'],
    'muscles:levator-scapulae': ['This muscle lifts the shoulder blade.', 'It runs from the side of the neck down to the shoulder blade.'],
    'muscles:digastric': ['A small muscle under the jaw, with two bellies (parts).', 'It helps you open your jaw.'],
    'muscles:mylohyoid': ['This muscle makes the floor of your mouth.', 'It sits under the tongue, going from one side of the jaw to the other.'],
    'muscles:geniohyoid': ['A small muscle just above the mylohyoid.', 'It pulls a small bone (the hyoid) forward when you swallow.'],
    'muscles:sternohyoid': ['A thin strap muscle at the front of the neck.', 'After you swallow, it pulls the hyoid bone back down.'],
    'muscles:omohyoid': ['A strap muscle that crosses the neck at an angle.', 'It joins the shoulder side to the hyoid bone.'],
    // ---- arteries ----
    'arteries:aorta': ['The biggest artery of the body.', 'All the other big arteries start from it.'],
    'arteries:pulmonary': ['This artery takes blood from the heart to the lungs.', 'It is special — it carries blood that needs fresh air (oxygen).'],
    'arteries:carotid': ['The main artery of the neck.', 'It takes blood to the brain. You can feel its pulse in the neck.'],
    'arteries:subclavian': ['This artery passes under the collarbone.', 'It takes blood to the shoulder and the arm.'],
    'arteries:brachial': ['The main artery of the upper arm.', 'Blood pressure (BP) is checked on this artery.'],
    'arteries:radial': ['The artery at the wrist, on the thumb side.', 'This is where you feel your pulse.'],
    'arteries:ulnar': ['The other artery of the forearm.', 'It runs on the little-finger side, down to the hand.'],
    'arteries:coronary': ['These small arteries feed the heart itself.', 'The heart also needs its own blood to keep pumping.'],
    'arteries:celiac': ['The first big branch for the belly organs.', 'It gives blood to the stomach, liver and spleen area.'],
    'arteries:renal': ['These arteries take blood to the kidneys.', 'The kidneys clean the blood.'],
    'arteries:iliac': ['Here the aorta splits into two big branches.', 'They take blood to the pelvis and the legs.'],
    'arteries:femoral': ['The big artery of the thigh.', 'It takes blood down the leg.'],
    'arteries:popliteal': ['This artery passes behind the knee.', 'Below the knee it splits into smaller arteries for the leg and foot.'],
    'arteries:anterior-tibial': ['The artery at the front of the lower leg.', 'It runs down to the top of the foot.'],
    // ---- shoulder ----
    'shoulder:clavicle': ['This is the collarbone — the long thin bone under your neck.', 'It joins the shoulder to the breastbone (sternum).'],
    'shoulder:scapula': ['This is the shoulder blade — the flat triangle on your back.', 'Its famous parts are the acromion, coracoid and glenoid (below).'],
    'shoulder:humerus': ['This is the upper-arm bone, from the shoulder to the elbow.', 'Its round top (the humeral head) sits in the shoulder socket.'],
    'shoulder:deltoid': ['This is the shoulder-cap muscle, shaped like a round cap.', 'It lifts the arm sideways, away from the body.'],
    'shoulder:supraspinatus': ['This is the first rotator-cuff muscle, above the scapula.', 'It starts the lift of the arm — the first few degrees come from it.'],
    'shoulder:infraspinatus': ['This is the cuff muscle on the back of the scapula.', 'It turns the arm outward, away from the body.'],
    'shoulder:teres-minor': ['This is the small round cuff muscle, just below infraspinatus.', 'It helps turn the arm outward.'],
    'shoulder:subscapularis': ['This is the only cuff muscle on the front of the scapula.', 'It turns the arm inward, toward the body.'],
    'shoulder:teres-major': ['This is the big round muscle on the back of the shoulder.', 'It pulls the arm down and back.'],
    'shoulder:acromion': ['This is the roof of the shoulder — the top point of the scapula.', 'It is a part of the scapula, not a separate bone — the yellow pin shows its place.'],
    'shoulder:coracoid': ['This is the beak-shaped point of the scapula, hooking forward.', 'Muscles like the biceps start from it. It is a part of the scapula — the yellow pin shows its place.'],
    'shoulder:glenoid': ['This is the shallow socket of the scapula.', 'The ball of the arm bone sits in it, so the shoulder can turn in every direction. It is a part of the scapula.'],
    'shoulder:humeral-head': ['This is the round ball at the top of the arm bone.', 'It sits in the glenoid socket — a ball-and-socket joint. It is a part of the humerus, not a separate bone.'],
    // ---- arm ----
    'arm:humerus': ['This is the upper-arm bone, from the shoulder to the elbow.', 'It is the longest and strongest bone of the arm.'],
    'arm:biceps-brachii': ['This is the front arm muscle — it has two heads, so it is called BI-ceps.', 'It bends the elbow and helps you lift things.'],
    'arm:triceps-brachii': ['This is the back arm muscle — it has three heads, so it is called TRI-ceps.', 'It straightens the elbow.'],
    'arm:brachialis': ['This is the muscle under the biceps.', 'It is the true elbow bender — even stronger than the biceps at bending.'],
    'arm:coracobrachialis': ['This is a small muscle from the coracoid point of the scapula to the arm bone.', 'It helps lift the arm forward.'],
    'arm:anconeus': ['This is the small muscle at the back of the elbow.', 'It helps the triceps straighten the elbow.'],
    'arm:medial-epicondyle': ['This is the bump on the inner side of the elbow.', 'The muscles that bend your fingers start from here. It is a part of the humerus — the yellow pin shows its place.'],
    'arm:lateral-epicondyle': ['This is the bump on the outer side of the elbow.', 'The muscles that lift your wrist start from here. It is a part of the humerus — the yellow pin shows its place.'],
    // ---- elbow ----
    'elbow:humerus': ['This is the upper-arm bone.', 'Its lower end makes the top half of the elbow joint.'],
    'elbow:radius': ['This is the forearm bone on the thumb side.', 'Its round head spins at the elbow when you turn your hand.'],
    'elbow:ulna': ['This is the forearm bone on the little-finger side.', 'Its top end makes the point of your elbow.'],
    'elbow:anconeus': ['This is a very small muscle at the back of the elbow.', 'It helps the triceps straighten the elbow.'],
    'elbow:olecranon': ['This is the point of your elbow — the tip you lean on.', 'It is a part of the ulna, not a separate bone — the yellow pin shows its place.'],
    'elbow:coronoid-process': ['This is the front lip of the ulna, at its top end.', 'It grips the spool of the humerus from the front. It is a part of the ulna — the yellow pin shows its place.'],
    'elbow:radial-head': ['This is the round top of the radius bone.', 'It sits under the capitulum and spins when you turn your hand. It is a part of the radius.'],
    'elbow:trochlea': ['This is the spool-shaped part at the end of the arm bone.', 'The ulna grips it tightly, so the elbow bends like a door hinge. It is a part of the humerus.'],
    'elbow:capitulum': ['This is the round knob at the end of the arm bone, on the outer side.', 'The head of the radius sits under it. It is a part of the humerus.'],
    'elbow:medial-epicondyle': ['This is the bump on the inner side of the elbow.', 'The funny-bone nerve (ulnar nerve) passes behind it. It is a part of the humerus — the yellow pin shows its place.'],
    'elbow:lateral-epicondyle': ['This is the bump on the outer side of the elbow.', 'The muscles that lift your wrist start here — pain here is called tennis elbow. It is a part of the humerus.'],
    // ---- forearm ----
    'forearm:radius': ['The radius is the forearm bone on the thumb side.', 'It is thin at the elbow and wide at the wrist.'],
    'forearm:ulna': ['The ulna is the forearm bone on the little-finger side.', 'Its top end makes the point of your elbow.'],
    'forearm:interosseous-membrane': ['A strong sheet joins the radius and ulna.', 'It shares force between the two bones.'],
    'forearm:pronator-teres': ['This muscle turns your palm downward.', 'The median nerve passes between its two heads.'],
    'forearm:flexor-carpi-radialis': ['It bends the wrist toward the thumb side.', 'The radial pulse is felt just beside its tendon.'],
    'forearm:flexor-digitorum-superficialis': ['It bends the middle joints of the fingers.', 'Its tendons split to let the deep flexor pass.'],
    'forearm:flexor-pollicis-longus': ['It bends the tip joint of the thumb.', 'It is supplied by the anterior interosseous nerve.'],
    'forearm:brachioradialis': ['It bends the elbow, best in mid-position.', 'It makes the outer bulk of the upper forearm.'],
    'forearm:extensor-digitorum': ['It straightens the fingers.', 'Its tendons show on the back of the hand.'],
    'forearm:median-nerve': ['It supplies most forearm flexor muscles.', 'It gives feeling to the thumb and first fingers.', 'There is no separate 3D model of this nerve here — the yellow pin only shows its path.'],
    'forearm:ulnar-nerve': ['It passes behind the inner elbow.', 'It supplies most small muscles of the hand.', 'There is no separate 3D model of this nerve here — the yellow pin only shows its path.'],
    'forearm:radial-artery': ['It runs down the thumb side of the forearm.', 'Its pulse is felt at the wrist.'],
    // ---- wrist ----
    'wrist:scaphoid': ['It is a small boat-shaped wrist bone.', 'It is the most commonly fractured carpal bone.'],
    'wrist:lunate': ['It is a moon-shaped wrist bone.', 'It sits in the middle of the first row.'],
    'wrist:triquetrum': ['It is a three-cornered wrist bone.', 'It lies on the little-finger side.'],
    'wrist:pisiform': ['It is a pea-shaped bone in the wrist.', 'It works like a pulley for a wrist tendon.'],
    'wrist:trapezium': ['It sits at the base of the thumb.', 'It makes the saddle joint of the thumb.'],
    'wrist:trapezoid': ['It is a small wedge-shaped wrist bone.', 'It supports the index finger metacarpal.'],
    'wrist:capitate': ['It is the largest wrist bone.', 'It sits in the centre of the wrist.'],
    'wrist:hamate': ['It has a hook on its palm side.', 'It supports the ring and little fingers.'],
    'wrist:distal-radius': ['It is the wide end of the radius at the wrist.', 'Most wrist load passes through it.', 'It is a part of the radius, not a separate bone — the yellow pin shows its place.'],
    'wrist:tfcc': ['It is a cushion on the little-finger side.', 'It steadies the wrist when you turn the forearm.', 'There is no separate 3D model of this here — the yellow pin only shows its place.'],
    'wrist:carpal-tunnel': ['It is a narrow tunnel in the wrist.', 'The median nerve passes through it.', 'There is no separate 3D model of this here — the yellow pin only shows its place.'],
    'wrist:flexor-retinaculum': ['It is the strong roof of the carpal tunnel.', 'Cutting it frees the median nerve.', 'There is no separate 3D model of this here — the yellow pin only shows its place.'],
    // ---- hip ----
    'hip:ilium': ['It is the wide upper part of the hip bone.', 'You feel it when you put hands on your hips.'],
    'hip:ischium': ['It is the lower back part of the hip bone.', 'You sit on its ischial tuberosity.'],
    'hip:pubis': ['It is the front part of the hip bone.', 'The two sides meet in the middle.'],
    'hip:acetabulum': ['It is the deep socket of the hip joint.', 'The ball of the femur fits inside it.'],
    'hip:femoral-head': ['It is the round ball at the top of the femur.', 'It fits into the hip socket.'],
    'hip:femoral-neck': ['It joins the femoral head to the shaft.', 'It is a common fracture site in old age.'],
    'hip:greater-trochanter': ['It is the big bump on the outer upper femur.', 'Hip abductor muscles attach here.'],
    'hip:lesser-trochanter': ['It is a small bump on the inner femur.', 'The iliopsoas muscle attaches here.'],
    'hip:iliac-crest': ['It is the top rim of the hip bone.', 'It is easy to feel under the skin.'],
    'hip:asis': ['It is the bony point at the front of the hip.', 'Doctors use it to measure leg length.'],
    'hip:sacroiliac-joint': ['It joins the spine to the hip bone.', 'It passes body weight to the legs.'],
    'hip:sciatic-nerve': ['It is the thickest nerve in the body.', 'It runs behind the hip into the leg.'],
    // ---- thigh ----
    'thigh:femur-shaft': ['The femur is the longest bone in the body.', 'It carries your weight when you stand.'],
    'thigh:rectus-femoris': ['It runs down the front of the thigh.', 'It straightens the knee and bends the hip.'],
    'thigh:vastus-lateralis': ['It is the big muscle on the outer thigh.', 'It helps straighten the knee.'],
    'thigh:vastus-medialis': ['It sits above the inner side of the knee.', 'It keeps the kneecap tracking straight.'],
    'thigh:biceps-femoris': ['It is the outer hamstring muscle.', 'It bends the knee and extends the hip.'],
    'thigh:semitendinosus': ['It is an inner hamstring muscle.', 'Its long tendon is easy to feel behind the knee.'],
    'thigh:adductor-magnus': ['It is the biggest muscle of the inner thigh.', 'It pulls the leg toward the midline.'],
    'thigh:sartorius': ['It crosses the thigh diagonally.', 'It is the longest muscle in the body.'],
    'thigh:femoral-artery': ['It is the main artery of the leg.', 'Its pulse is felt in the groin.'],
    'thigh:femoral-nerve': ['It supplies the front thigh muscles.', 'It carries the knee-jerk reflex.'],
    'thigh:femoral-triangle': ['It is a triangular area in the upper thigh.', 'The main nerve, artery and vein lie here.'],
    'thigh:linea-aspera': ['It is a rough ridge behind the femur.', 'Many thigh muscles attach to it.'],
    // ---- knee ----
    'knee:femoral-condyles': ['They are the two round ends of the femur.', 'They roll on top of the tibia.'],
    'knee:tibial-plateau': ['It is the flat top of the tibia.', 'The femur rests on this plateau.'],
    'knee:patella': ['It is the kneecap in front of the knee.', 'It makes the thigh muscle pull stronger.'],
    'knee:acl': ['It stops the tibia sliding forward.', 'It is often torn in sports injuries.'],
    'knee:pcl': ['It stops the tibia sliding backward.', 'It is stronger than the ACL.'],
    'knee:medial-meniscus': ['It is a C-shaped cushion in the knee.', 'It spreads weight across the joint.'],
    'knee:lateral-meniscus': ['It is the outer cushion of the knee.', 'It is more circular and mobile.'],
    'knee:mcl': ['It braces the inner side of the knee.', 'It stops the knee buckling inward.'],
    'knee:lcl': ['It braces the outer side of the knee.', 'It attaches to the head of the fibula.'],
    'knee:quadriceps-tendon': ['It connects the thigh muscle to the kneecap.', 'It is thick and strong.'],
    'knee:patellar-ligament': ['It joins the kneecap to the tibia.', 'The knee-jerk reflex is tapped here.'],
    'knee:popliteal-artery': ['It runs behind the knee.', 'It supplies blood to the lower leg.'],
    // ---- leg ----
    'leg:tibia': ['It is the thick inner bone of the leg.', 'It carries most of your weight.'],
    'leg:fibula': ['It is the thin outer bone of the leg.', 'It mainly anchors muscles.'],
    'leg:fibular-head': ['It is the bump below the outer knee.', 'A nerve winds around its neck.'],
    'leg:common-peroneal-nerve': ['It winds around the neck of the fibula.', 'It lifts the foot when you walk.'],
    'leg:gastrocnemius': ['It makes the upper bulge of the calf.', 'It helps you stand on tiptoe.'],
    'leg:soleus': ['It lies deep under the calf muscle.', 'It pumps blood back up the leg.'],
    'leg:tibialis-anterior': ['It runs down the front of the shin.', 'It lifts the front of the foot.'],
    'leg:tibialis-posterior': ['It lies deep in the calf.', 'It supports the arch of the foot.'],
    'leg:fibularis-longus': ['It runs down the outer leg.', 'It turns the sole of the foot outward.'],
    'leg:anterior-tibial-artery': ['It runs down the front of the leg.', 'It becomes the pulse on top of the foot.'],
    'leg:deep-peroneal-nerve': ['It supplies the front leg muscles.', 'It gives feeling between the first two toes.'],
    'leg:leg-compartments': ['The leg has four tight muscle compartments.', 'Swelling inside raises pressure fast.'],
    // ---- ankle ----
    'ankle:talus': ['It sits between the leg and the foot.', 'No muscle attaches to it.'],
    'ankle:calcaneus': ['It is the heel bone, the largest foot bone.', 'The Achilles tendon attaches to it.'],
    'ankle:medial-malleolus': ['It is the bump on the inner ankle.', 'It is the lower end of the tibia.'],
    'ankle:lateral-malleolus': ['It is the bump on the outer ankle.', 'It is the lower end of the fibula.'],
    'ankle:deltoid-ligament': ['It is the strong ligament of the inner ankle.', 'It stops the foot rolling outward.'],
    'ankle:atfl': ['It is a ligament on the outer ankle.', 'It is the first to tear in a sprain.'],
    'ankle:achilles-tendon': ['It is the thickest tendon in the body.', 'It joins the calf to the heel.'],
    'ankle:tibialis-posterior-tendon': ['It curves behind the inner ankle.', 'It holds up the arch of the foot.'],
    'ankle:peroneal-tendons': ['Two tendons pass behind the outer ankle.', 'They turn the foot outward.'],
    'ankle:flexor-hallucis-longus': ['It bends the big toe.', 'It helps push off when walking.'],
    'ankle:dorsalis-pedis-artery': ['It runs on top of the foot.', 'Its pulse shows blood flow to the foot.'],
    'ankle:tarsal-tunnel': ['It is a tunnel behind the inner ankle.', 'The tibial nerve passes through it.'],
    // ---- foot ----
    'foot:calcaneus-foot': ['It is the heel bone.', 'It strikes the ground first when walking.'],
    'foot:talus-foot': ['It carries weight from leg to foot.', 'It sits on top of the heel bone.'],
    'foot:navicular': ['It is a boat-shaped bone of the inner foot.', 'It is key to the foot arch.'],
    'foot:cuboid': ['It is a cube-shaped bone of the outer foot.', 'It supports the outer arch.'],
    'foot:cuneiforms': ['Three wedge-shaped bones sit mid-foot.', 'They join the arch to the toes.'],
    'foot:metatarsals': ['Five long bones form the front of the foot.', 'They connect the arch to the toes.'],
    'foot:phalanges-foot': ['These are the toe bones.', 'The big toe has two, others have three.'],
    'foot:plantar-fascia': ['It is a strong band under the foot.', 'It supports the arch like a bowstring.'],
    'foot:first-metatarsal': ['It is the thick bone behind the big toe.', 'It carries the most weight in push-off.'],
    'foot:fifth-metatarsal-base': ['It is the bump on the outer foot.', 'It can break when the ankle twists.'],
    'foot:sesamoids-foot': ['Two small bones sit under the big toe joint.', 'They act like pulleys for tendons.'],
    'foot:medial-longitudinal-arch': ['It is the curved arch of the inner foot.', 'It works like a spring when you walk.']
  };

  // Pattern wale structures (phalanges, ribs, thoracic) — har ek ke liye
  // poori lekin aasan explanation: kya hai, kahan hai, kya karta hai.
  // Koi structure bare one-liner par NAHI rehta (Sehrish ka hukum).
  var FINGERS = { thumb: 'thumb', index: 'index finger', middle: 'middle finger', ring: 'ring finger', little: 'little finger' };
  function easyFor(part, id) {
    var hit = EASY[part + ':' + id];
    if (hit) return hit;
    var m;
    if (part === 'hand' && (m = id.match(/^(proximal|middle|distal)-(\w+)$/))) {
      var f = FINGERS[m[2]] || m[2];
      if (m[1] === 'proximal') return [
        'The first long bone of the ' + f + '.',
        'It sits between the palm bone (metacarpal) and the next finger bone.',
        'It helps the finger bend, point and grip things.' + (m[2] === 'thumb' ? ' The thumb has only 2 finger bones — the other fingers have 3.' : '')
      ];
      if (m[1] === 'middle') return [
        'The middle bone of the ' + f + '.',
        'It sits between the first and the last finger bones.',
        'It helps the finger bend in the middle.'
      ];
      return [
        'The last bone of the ' + f + ' — the fingertip bone.',
        'It sits at the very tip of the finger, under the nail.',
        'It supports the fingertip, so you can feel things and pick up small things.'
      ];
    }
    if (part === 'cage' && (m = id.match(/^rib-(\d+)$/))) {
      var n = +m[1];
      if (n >= 8 && n <= 10) return [
        'Rib number ' + n + ' — a false rib.',
        'It sits in the lower chest. It does not join the breastbone directly — it joins the rib above it.',
        'Like all ribs, it protects the heart and lungs, and moves when you breathe.'
      ];
      if (n >= 11) return [
        'Rib number ' + n + ' — a floating rib.',
        'It sits at the bottom of the cage. It joins the back only — the front end is free.',
        'It still protects the organs behind it, like the kidney area.'
      ];
      return [
        'Rib number ' + n + ' — a normal (typical) rib of the chest.',
        'At the back it joins a back bone (thoracic vertebra). In front it joins the breastbone through soft cartilage.',
        'It protects the heart and lungs, and moves up and down when you breathe.'
      ];
    }
    if (part === 'cage' && (m = id.match(/^thoracic-(\d+)$/))) {
      var tn = +m[1];
      var suf = tn === 2 ? 'nd' : tn === 3 ? 'rd' : 'th';
      var extra = {
        2: ' The small mark on the chest (the sternal angle) is at this level.',
        4: ' It sits behind the heart.',
        7: ' The lower tip of the breastbone (xiphoid) is at about this level.'
      }[tn] || '';
      return [
        'Thoracic vertebra number ' + tn + ' — the ' + tn + suf + ' back bone of the chest, counting from the top.',
        'The ribs join the spine at these bones.' + extra,
        'Together, these bones hold the chest up and protect the spinal cord inside.'
      ];
    }
    return null;
  }

  // ---------- Roman Urdu / aam alfaaz ke synonyms ----------
  var PART_ALIASES = {
    skull: ['skull', 'khopri', 'khopri', 'cranium', 'head bones', 'sar ki haddiyan'],
    hand: ['hand', 'haath', 'fingers', 'ungli', 'ungliyan'],
    cage: ['rib cage', 'ribcage', 'ribs', 'rib', 'pasli', 'pasliyan', 'pasliyon', 'chest', 'seena', 'thoracic cage'],
    heart: ['heart', 'dil', 'cardiac'],
    brain: ['brain', 'dimagh', 'dimag', 'cerebrum'],
    nerves: ['cranial nerves', 'cranial nerve', 'nerves', 'nerve', 'asab'],
    muscles: ['muscles', 'muscle', 'head muscles', 'neck muscles', 'pathay', 'patthay'],
    arteries: ['arteries', 'artery', 'sharyan', 'sharyanein', 'blood vessels'],
    shoulder: ['shoulder', 'kandha', 'kandhay', 'kandhe', 'shoulder joint'],
    arm: ['arm', 'baazu', 'bazu', 'upper arm', 'baazoo'],
    elbow: ['elbow', 'kohni', 'elbow joint', 'kohni ka jor'],
    forearm: ['forearm', 'kohni se kalai', 'kohni se kalai tak', 'bazoo ka neeche wala hissa', 'baazu ka neeche wala hissa', 'kalai se kohni wala hissa'],
    wrist: ['wrist', 'kalai', 'kalai ka jor', 'wrist joint', 'kalai ki haddiyan'],
    hip: ['hip', 'kulha', 'kulhay', 'kulhe', 'hip joint', 'kulhe ka jor', 'pelvis'],
    thigh: ['thigh', 'raan', 'ran', 'raan ki haddi', 'femur wali jagah'],
    knee: ['knee', 'ghutna', 'ghutne', 'ghutnay', 'knee joint', 'ghutne ka jor'],
    leg: ['leg', 'pindli', 'taang', 'tang', 'pindli ki haddi wali jagah', 'lower leg'],
    ankle: ['ankle', 'takhna', 'takhne', 'takhnay', 'ankle joint', 'takhne ka jor'],
    foot: ['foot', 'paon', 'paun', 'pair', 'foot bones', 'paon ki haddiyan']
  };
  // kuch khaas structures ke aam naam
  var STRUCT_ALIASES = [
    ['naak', 'skull', 'nasal'], ['naak ki haddi', 'skull', 'nasal'],
    ['kaan', 'skull', 'temporal'], ['gaal', 'skull', 'zygomatic'],
    ['cheek', 'skull', 'zygomatic'], ['cheekbone', 'skull', 'zygomatic'],
    ['forehead', 'skull', 'frontal'], ['peshaani', 'skull', 'frontal'],
    ['lower jaw', 'skull', 'mandible'], ['neeche wala jabda', 'skull', 'mandible'],
    ['upper jaw', 'skull', 'maxilla'], ['upar wala jabda', 'skull', 'maxilla'],
    ['breastbone', 'cage', 'sternum'], ['seene ki haddi', 'cage', 'sternum'],
    ['nabz', 'arteries', 'radial'], ['pulse', 'arteries', 'radial'],
    ['bp', 'arteries', 'brachial'],
    ['smile nerve', 'nerves', 'facial'], ['smell nerve', 'nerves', 'olfactory'],
    ['vision nerve', 'nerves', 'optic'], ['sight nerve', 'nerves', 'optic'],
    ['tongue nerve', 'nerves', 'hypoglossal'], ['zabaan wali nerve', 'nerves', 'hypoglossal'],
    ['wanderer nerve', 'nerves', 'vagus'],
    ['shoulder blade lifter', 'muscles', 'levator-scapulae'],
    ['hansli', 'shoulder', 'clavicle'], ['collarbone', 'shoulder', 'clavicle'],
    ['kandhay ki haddi', 'shoulder', 'scapula'], ['shoulder blade', 'shoulder', 'scapula'],
    ['biceps', 'arm', 'biceps-brachii'], ['triceps', 'arm', 'triceps-brachii'],
    ['kohni', 'elbow', 'olecranon'], ['elbow', 'elbow', 'olecranon'],
    ['funny bone', 'elbow', 'medial-epicondyle'], ['tennis elbow', 'elbow', 'lateral-epicondyle'],
    ['elbow point', 'elbow', 'olecranon'],
    ['radius', 'forearm', 'radius'],
    ['ulna', 'forearm', 'ulna'],
    ['angoothay wali haddi', 'forearm', 'radius'],
    ['pronation', 'forearm', 'pronator-teres'],
    ['hatheli neeche', 'forearm', 'pronator-teres'],
    ['fds', 'forearm', 'flexor-digitorum-superficialis'],
    ['fpl', 'forearm', 'flexor-pollicis-longus'],
    ['ok sign', 'forearm', 'flexor-pollicis-longus'],
    ['median nerve', 'forearm', 'median-nerve'],
    ['ulnar nerve', 'forearm', 'ulnar-nerve'],
    ['claw hand', 'forearm', 'ulnar-nerve'],
    ['allen test', 'forearm', 'radial-artery'],
    ['scaphoid', 'wrist', 'scaphoid'],
    ['lunate', 'wrist', 'lunate'],
    ['triquetrum', 'wrist', 'triquetrum'],
    ['pisiform', 'wrist', 'pisiform'],
    ['trapezium', 'wrist', 'trapezium'],
    ['trapezoid', 'wrist', 'trapezoid'],
    ['capitate', 'wrist', 'capitate'],
    ['hamate', 'wrist', 'hamate'],
    ['snuffbox', 'wrist', 'scaphoid'],
    ['colles', 'wrist', 'distal-radius'],
    ['distal radius', 'wrist', 'distal-radius'],
    ['tfcc', 'wrist', 'tfcc'],
    ['carpal tunnel', 'wrist', 'carpal-tunnel'],
    ['hook of hamate', 'wrist', 'hamate'],
    ['flexor retinaculum', 'wrist', 'flexor-retinaculum'],
    ['hip fracture', 'hip', 'femoral-neck'],
    ['neck of femur', 'hip', 'femoral-neck'],
    ['asis', 'hip', 'asis'],
    ['iliac crest', 'hip', 'iliac-crest'],
    ['acetabulum', 'hip', 'acetabulum'],
    ['sciatic nerve', 'hip', 'sciatic-nerve'],
    ['sciatica', 'hip', 'sciatic-nerve'],
    ['greater trochanter', 'hip', 'greater-trochanter'],
    ['sacroiliac', 'hip', 'sacroiliac-joint'],
    ['femur', 'thigh', 'femur-shaft'],
    ['sab se lambi haddi', 'thigh', 'femur-shaft'],
    ['quadriceps', 'thigh', 'rectus-femoris'],
    ['hamstring', 'thigh', 'biceps-femoris'],
    ['sartorius', 'thigh', 'sartorius'],
    ['femoral artery', 'thigh', 'femoral-artery'],
    ['femoral nerve', 'thigh', 'femoral-nerve'],
    ['femoral triangle', 'thigh', 'femoral-triangle'],
    ['navy', 'thigh', 'femoral-triangle'],
    ['vastus lateralis', 'thigh', 'vastus-lateralis'],
    ['patella', 'knee', 'patella'],
    ['kneecap', 'knee', 'patella'],
    ['ghutne ki haddi', 'knee', 'patella'],
    ['acl', 'knee', 'acl'],
    ['pcl', 'knee', 'pcl'],
    ['mcl', 'knee', 'mcl'],
    ['lcl', 'knee', 'lcl'],
    ['meniscus', 'knee', 'medial-meniscus'],
    ['ghutne ki gaddi', 'knee', 'medial-meniscus'],
    ['popliteal artery', 'knee', 'popliteal-artery'],
    ['patellar ligament', 'knee', 'patellar-ligament'],
    ['tibia', 'leg', 'tibia'],
    ['shin', 'leg', 'tibia'],
    ['pindli ki haddi', 'leg', 'tibia'],
    ['fibula', 'leg', 'fibula'],
    ['foot drop', 'leg', 'common-peroneal-nerve'],
    ['paon girna', 'leg', 'common-peroneal-nerve'],
    ['gastrocnemius', 'leg', 'gastrocnemius'],
    ['soleus', 'leg', 'soleus'],
    ['second heart', 'leg', 'soleus'],
    ['calf pump', 'leg', 'soleus'],
    ['tibialis anterior', 'leg', 'tibialis-anterior'],
    ['shin splints', 'leg', 'tibialis-anterior'],
    ['compartment syndrome', 'leg', 'leg-compartments'],
    ['fasciotomy', 'leg', 'leg-compartments'],
    ['talus', 'ankle', 'talus'],
    ['calcaneus', 'ankle', 'calcaneus'],
    ['airhi', 'ankle', 'calcaneus'],
    ['heel', 'ankle', 'calcaneus'],
    ['achilles', 'ankle', 'achilles-tendon'],
    ['airhi ki tendon', 'ankle', 'achilles-tendon'],
    ['atfl', 'ankle', 'atfl'],
    ['moch', 'ankle', 'atfl'],
    ['sprain', 'ankle', 'atfl'],
    ['takhne ki moch', 'ankle', 'atfl'],
    ['deltoid ligament', 'ankle', 'deltoid-ligament'],
    ['medial malleolus', 'ankle', 'medial-malleolus'],
    ['lateral malleolus', 'ankle', 'lateral-malleolus'],
    ['dorsalis pedis', 'ankle', 'dorsalis-pedis-artery'],
    ['paon ki nabz', 'ankle', 'dorsalis-pedis-artery'],
    ['tarsal tunnel', 'ankle', 'tarsal-tunnel'],
    ['navicular', 'foot', 'navicular'],
    ['cuboid', 'foot', 'cuboid'],
    ['cuneiform', 'foot', 'cuneiforms'],
    ['metatarsal', 'foot', 'metatarsals'],
    ['march fracture', 'foot', 'metatarsals'],
    ['plantar fascia', 'foot', 'plantar-fascia'],
    ['plantar fasciitis', 'foot', 'plantar-fascia'],
    ['talwa', 'foot', 'plantar-fascia'],
    ['arch', 'foot', 'medial-longitudinal-arch'],
    ['flat foot', 'foot', 'medial-longitudinal-arch'],
    ['chapta paon', 'foot', 'medial-longitudinal-arch'],
    ['bunion', 'foot', 'first-metatarsal'],
    ['hallux valgus', 'foot', 'first-metatarsal'],
    ['jones fracture', 'foot', 'fifth-metatarsal-base'],
    ['sesamoid', 'foot', 'sesamoids-foot'],
    ['ungliyan paon', 'foot', 'phalanges-foot']
  ];

  // ---------- label data (app3d.js se; na mile to data.js fallback) ----------
  function partInfo(key) {
    if (window.SA_PART_INFO && window.SA_PART_INFO[key]) return window.SA_PART_INFO[key];
    var src = null;
    if (key === 'skull' && typeof BONES !== 'undefined') src = BONES;
    if (key === 'hand' && typeof HAND_BONES !== 'undefined') src = HAND_BONES;
    if (key === 'cage' && typeof CAGE_BONES !== 'undefined') src = CAGE_BONES;
    if (!src) return {};
    var m = {};
    src.forEach(function (b) { m[b.id] = { name: b.name, hint: b.hint, fact: b.fact }; });
    return m;
  }
  function factFor(key, id) {
    var src = null;
    if (key === 'skull' && typeof BONES !== 'undefined') src = BONES;
    if (key === 'hand' && typeof HAND_BONES !== 'undefined') src = HAND_BONES;
    if (key === 'cage' && typeof CAGE_BONES !== 'undefined') src = CAGE_BONES;
    if (!src) return null;
    for (var i = 0; i < src.length; i++) if (src[i].id === id) return src[i].fact || null;
    return null;
  }
  function labelsReady() { return !!(window.SA_PART_INFO && window.SA_PART_INFO.heart); }

  // ---------- matching ----------
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function stripSuffix(q) {
    return q.replace(/\s+(bone|bones|nerve|artery|muscle|kya hai|kiya hai|batao|samjhao|explain)$/g, '').trim();
  }
  function findTopic(raw) {
    var q = norm(raw);
    if (!q) return null;
    var variants = [q];
    var stripped = stripSuffix(q);
    if (stripped && stripped !== q) variants.push(stripped);
    var best = null; // {score, part, id|null}
    function consider(score, part, id) {
      if (score > 0 && (!best || score > best.score)) best = { score: score, part: part, id: id || null };
    }
    // 1) khaas synonyms (sab se pakke)
    STRUCT_ALIASES.forEach(function (a) {
      variants.forEach(function (v) { if (v === a[0]) consider(105, a[1], a[2]); });
    });
    // 2) structures: naam / id / hint par match
    PART_ORDER.forEach(function (pk) {
      var info = partInfo(pk);
      Object.keys(info).forEach(function (id) {
        var name = norm(info[id].name), idn = norm(id.replace(/-/g, ' '));
        variants.forEach(function (v) {
          if (v.length < 2) return;
          if (v === name || v === idn) consider(100, pk, id);
          else if (name.indexOf(v) === 0 || idn.indexOf(v) === 0) consider(80, pk, id);
          else if (v.length >= 3 && name.indexOf(v) >= 0) consider(70, pk, id);
          else if (v.length >= 4 && (name.length >= 4 && v.indexOf(name) >= 0)) consider(65, pk, id);
          else if (v.length >= 4 && norm(info[id].hint).indexOf(v) >= 0) consider(40, pk, id);
        });
      });
    });
    // 3) parts: title / aliases
    PART_ORDER.forEach(function (pk) {
      var names = [norm(PART_TEXT[pk].title)].concat(PART_ALIASES[pk].map(norm));
      variants.forEach(function (v) {
        names.forEach(function (n) {
          if (v === n) consider(90, pk, null);
          else if (v.length >= 3 && n.indexOf(v) === 0) consider(60, pk, null);
        });
      });
    });
    // kamzor hint-only match (40) akela kaafi nahi — warna "kidney" jaisi
    // out-of-scope search bhi galat panel khol deti. Threshold 50.
    return (best && best.score >= 50) ? best : null;
  }

  // ---------- DOM ----------
  var $ = function (id) { return document.getElementById(id); };
  var form = $('topicForm'), input = $('topicInput'), panel = $('topicPanel'),
      noMatch = $('topicNoMatch'), titleEl = $('tpTitle'), partEl = $('tpPart'),
      linesEl = $('tpLines'), testBtn = $('tpTestBtn'), quizBox = $('topicQuiz');
  if (!form || !panel) return;

  var current = null; // {part, id|null, title, speakText}

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function showMatch(m) {
    var pk = m.part, info = partInfo(pk), lines = [], speak = [];
    stopVoice();
    if (window.SA_HERO_RELEASE) window.SA_HERO_RELEASE();
    if (m.id && info[m.id]) {
      var st = info[m.id];
      current = { part: pk, id: m.id, title: st.name };
      titleEl.textContent = st.name;
      partEl.textContent = PART_TEXT[pk].title;
      var easy = easyFor(pk, m.id);
      if (easy) easy.forEach(function (l) { lines.push({ t: l }); speak.push(l); });
      if (st.hint) lines.push({ t: st.hint });
      var fact = factFor(pk, m.id);
      if (fact) lines.push({ t: fact, urdu: true });
      if (window.SA_HERO_FOCUS) window.SA_HERO_FOCUS(pk, m.id);
      else if (window.SA_HERO_PART) window.SA_HERO_PART(pk);
      speak.unshift(st.name + '.');
    } else {
      var pt = PART_TEXT[pk];
      current = { part: pk, id: null, title: pt.title };
      titleEl.textContent = pt.title;
      partEl.textContent = 'Poora part';
      pt.lines.forEach(function (l) { lines.push({ t: l }); speak.push(l); });
      lines.push({ t: pt.urdu, urdu: true });
      if (window.SA_HERO_PART) window.SA_HERO_PART(pk);
      speak.unshift(pt.title + '.');
    }
    // Clinical tip (13 Dec 2026): har structure ka exam pearl, panel mein alag box.
    var clinEl = $('tpClinical');
    if (clinEl) {
      var tip = (m.id && window.SA_CLINICAL_TIP_FOR) ? window.SA_CLINICAL_TIP_FOR(pk, m.id) : null;
      if (tip) { clinEl.textContent = tip; clinEl.hidden = false; }
      else { clinEl.textContent = ''; clinEl.hidden = true; }
    }
    current.speakText = speak.join(' ');
    linesEl.innerHTML = '';
    lines.forEach(function (l) {
      var p = document.createElement('p');
      if (l.urdu) p.className = 'tp-urdu';
      p.textContent = l.t;
      linesEl.appendChild(p);
    });
    quizBox.hidden = true;
    testBtn.hidden = false;
    panel.hidden = false;
    noMatch.hidden = true;
    resetVoiceUI();
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function showNoMatch() {
    stopVoice();
    panel.hidden = true;
    noMatch.hidden = false;
    var chips = $('topicChips');
    chips.innerHTML = '';
    PART_ORDER.forEach(function (pk) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'topic-chip';
      b.textContent = PART_TEXT[pk].title;
      b.addEventListener('click', function () { showMatch({ part: pk, id: null }); });
      chips.appendChild(b);
    });
    noMatch.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var tries = 0;
    (function attempt() {
      var m = findTopic(input.value);
      if (m) { showMatch(m); return; }
      // module (app3d) ke labels late aaye hon to thoda intezar
      if (!labelsReady() && tries < 20 && norm(input.value)) { tries++; setTimeout(attempt, 120); return; }
      showNoMatch();
    })();
  });

  // ---------- AWAZ: ▶ Suno / ⏸ Pause / 🔇 Mute ----------
  var listenBtn = $('tpListen'), pauseBtn = $('tpPause'), muteBtn = $('tpMute'), voiceMsg = $('tpVoiceMsg');
  var hasTTS = ('speechSynthesis' in window) && ('SpeechSynthesisUtterance' in window);
  var vState = 'idle'; // idle | playing | paused
  var vMuted = false;

  function pickVoice() {
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      var i, v;
      for (i = 0; i < vs.length; i++) { v = vs[i]; if (/^en/i.test(v.lang) && v.localService) return v; }
      for (i = 0; i < vs.length; i++) { v = vs[i]; if (/^en/i.test(v.lang)) return v; }
      return vs[0] || null;
    } catch (e) { return null; }
  }
  if (hasTTS) {
    // voices aksar thodi der se aati hain — list garam rakho
    try { window.speechSynthesis.getVoices(); window.speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {}
  }

  function updateVoiceUI() {
    if (!hasTTS) {
      listenBtn.disabled = true; pauseBtn.disabled = true; muteBtn.disabled = true;
      listenBtn.textContent = '▶ Suno';
      voiceMsg.textContent = 'Is browser mein awaz (voice) available nahi hai — explanation upar parh lo.';
      return;
    }
    listenBtn.disabled = false;
    listenBtn.textContent = vState === 'playing' ? '⏹ Roko' : (vState === 'paused' ? '▶ Resume' : '▶ Suno');
    pauseBtn.disabled = !(vState === 'playing' || vState === 'paused');
    pauseBtn.textContent = vState === 'paused' ? '▶ Resume' : '⏸ Pause';
    pauseBtn.classList.toggle('tp-on', vState === 'paused');
    muteBtn.disabled = !(vState === 'playing' || vState === 'paused' || vMuted);
    muteBtn.textContent = vMuted ? '🔊 Unmute' : '🔇 Mute';
    muteBtn.classList.toggle('tp-on', vMuted);
  }
  function resetVoiceUI() { vState = 'idle'; vMuted = false; voiceMsg.textContent = ''; updateVoiceUI(); }
  function stopVoice() {
    if (hasTTS) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    vState = 'idle'; vMuted = false;
  }

  function startSpeaking() {
    if (!hasTTS || !current) return;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    var u = new window.SpeechSynthesisUtterance(current.speakText);
    u.rate = 0.95;
    var v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-US'; }
    u.onend = function () { if (vState !== 'idle') { vState = 'idle'; updateVoiceUI(); } };
    u.onerror = function () { vState = 'idle'; updateVoiceUI(); };
    window.speechSynthesis.speak(u);
    vState = 'playing';
    vMuted = false;
    updateVoiceUI();
  }

  listenBtn.addEventListener('click', function () {
    if (!hasTTS) { updateVoiceUI(); return; }
    if (vState === 'paused') { // Play = resume, wahi se jahan ruka tha
      window.speechSynthesis.resume(); vState = 'playing'; updateVoiceUI();
    } else if (vState === 'playing') { // chalti awaz ko roko
      stopVoice(); updateVoiceUI();
    } else {
      startSpeaking();
    }
  });
  pauseBtn.addEventListener('click', function () {
    if (!hasTTS) return;
    if (vState === 'playing') { window.speechSynthesis.pause(); vState = 'paused'; }
    else if (vState === 'paused') { window.speechSynthesis.resume(); vState = 'playing'; }
    updateVoiceUI();
  });
  muteBtn.addEventListener('click', function () {
    if (!hasTTS) return;
    if (!vMuted) { // Mute: awaz foran band (cancel)
      try { window.speechSynthesis.cancel(); } catch (e) {}
      vState = 'idle'; vMuted = true; updateVoiceUI();
    } else { // Unmute: lecture saaf tor par shuru se dobara
      vMuted = false;
      startSpeaking();
    }
  });
  updateVoiceUI();

  // ---------- TEST LO: usi part ke 5 sawal ----------
  var quiz = null; // {qs:[{q, options:[{text,correct}]}], i, score, locked}
  var LETTERS = ['A', 'B', 'C', 'D'];

  function buildQuiz(pk) {
    var info = partInfo(pk);
    var tour = (window.SA_PART_TOUR && window.SA_PART_TOUR[pk]) || Object.keys(info);
    var ids = tour.filter(function (id) { return info[id]; });
    if (ids.length < 5) ids = Object.keys(info);
    ids = shuffle(ids.slice());
    var picked = ids.slice(0, 5);
    var types = shuffle(['A', 'B', 'C', 'A', 'C']);
    var qs = picked.map(function (id, i) {
      var st = info[id];
      var others = shuffle(ids.filter(function (x) { return x !== id; }).slice()).slice(0, 3);
      var type = types[i % types.length];
      var easy = easyFor(pk, id);
      if (type === 'C' && !easy) type = 'A';
      if (type === 'A') {
        return {
          q: 'Ye description kis ki hai?\n\u201C' + st.hint + '\u201D',
          options: shuffle([{ text: st.name, correct: true }].concat(others.map(function (o) { return { text: info[o].name, correct: false }; })))
        };
      }
      if (type === 'B') {
        return {
          q: st.name + ' ki sahi description konsi hai?',
          options: shuffle([{ text: st.hint, correct: true }].concat(others.map(function (o) { return { text: info[o].hint, correct: false }; })))
        };
      }
      return {
        q: st.name + ' ke baare mein sahi baat konsi hai?',
        options: shuffle([{ text: easy[0], correct: true }].concat(others.map(function (o) {
          var e2 = easyFor(pk, o);
          return { text: e2 ? e2[0] : info[o].hint, correct: false };
        })))
      };
    });
    return { qs: qs, i: 0, score: 0, locked: false };
  }

  function renderQ() {
    var q = quiz.qs[quiz.i];
    quiz.locked = false;
    $('tpQNum').textContent = 'Sawal ' + (quiz.i + 1) + ' / ' + quiz.qs.length;
    $('tpScore').textContent = 'Score ' + quiz.score;
    $('tpQuestion').textContent = q.q;
    $('tpMsg').textContent = '';
    $('tpMsg').className = 'kbc-msg';
    $('tpQuizEnd').hidden = true;
    var box = $('tpOptions');
    box.innerHTML = '';
    q.options.forEach(function (opt, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'kbc-opt';
      b.innerHTML = '<span class="kbc-opt-letter">' + LETTERS[i] + '</span><span class="kbc-opt-text"></span>';
      b.querySelector('.kbc-opt-text').textContent = opt.text;
      b.addEventListener('click', function () { answer(b, opt); });
      box.appendChild(b);
    });
  }

  function answer(btn, opt) {
    if (!quiz || quiz.locked) return;
    quiz.locked = true;
    var q = quiz.qs[quiz.i];
    var btns = $('tpOptions').children;
    var k;
    btn.classList.add('picked');
    if (opt.correct) {
      btn.classList.add('correct');
      quiz.score++;
      $('tpMsg').textContent = 'Sahi jawab! Shabash.';
      $('tpMsg').className = 'kbc-msg good';
    } else {
      btn.classList.add('wrong');
      for (k = 0; k < q.options.length; k++) if (q.options[k].correct) btns[k].classList.add('correct');
      $('tpMsg').textContent = 'Galat — sahi jawab green wala hai.';
      $('tpMsg').className = 'kbc-msg bad';
    }
    for (k = 0; k < btns.length; k++) btns[k].disabled = true;
    $('tpScore').textContent = 'Score ' + quiz.score;
    setTimeout(function () {
      quiz.i++;
      if (quiz.i < quiz.qs.length) renderQ();
      else endQuiz();
    }, 1500);
  }

  function endQuiz() {
    $('tpQNum').textContent = 'Test khatam';
    $('tpQuestion').textContent = '';
    $('tpOptions').innerHTML = '';
    $('tpMsg').textContent = '';
    $('tpMsg').className = 'kbc-msg'; // khaali laal bar na bane end screen par
    var total = quiz.qs.length;
    var msg = quiz.score === total ? 'Poora score! Tum ne topic pakka seekh liya.'
      : quiz.score >= 3 ? 'Bohat khoob! Thodi si aur practice aur pakka ho jayega.'
      : 'Koi baat nahi — explanation dobara parho/suno, phir test do.';
    $('tpFinalScore').textContent = 'Score: ' + quiz.score + ' / ' + total + ' — ' + msg;
    $('tpQuizEnd').hidden = false;
  }

  testBtn.addEventListener('click', function () {
    if (!current) return;
    stopVoice(); updateVoiceUI();
    quiz = buildQuiz(current.part);
    quizBox.hidden = false;
    renderQ();
    quizBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('tpRetry').addEventListener('click', function () {
    if (!current) return;
    quiz = buildQuiz(current.part);
    renderQ();
  });
  $('tpCloseQuiz').addEventListener('click', function () { quizBox.hidden = true; });

  // QA / coverage ke liye chhota sa darwaza (koi UI nahi):
  // har structure ki explanation + search ka test yahin se ho sakta hai.
  window.SA_TOPIC_FIND = findTopic;
  window.SA_TOPIC_EASY = easyFor;
})();
