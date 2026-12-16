// =====================================================================
// CLINICAL TIPS — har structure ke liye ek chhota exam pearl
// (Sehrish ka hukum, 13 Dec 2026 — Speed Anatomy EXTRA preview)
//
// Sirf seekhne ke liye hai: fracture, nerve injury, landmark aur
// common exam trap. Ye diagnosis ya ilaaj ki salah NAHI hai.
//
// 154 explicit tips (topic.js ke EASY map wali keys) +
// pattern-generated 29 tips (14 phalanges + 5 ribs + 10 thoracic)
// = kul 183 topics cover.
// =====================================================================
(function () {
  'use strict';

  window.SA_CLINICAL_TIPS = {
    // ---- skull ----
    'skull:frontal': 'Clinical tip: forehead ke andar frontal sinus hota hai, aur bhavein ke upar supraorbital nerve nikalta hai. Exam trap: pterion frontal par nahi, side par hota hai.',
    'skull:parietal': 'Clinical tip: dono parietal bones ke darmiyan sagittal suture hai, us ke neeche superior sagittal sinus chalta hai. Sir ke upar wali chot mein ye line yaad rakho.',
    'skull:temporal': 'Clinical tip: kaan ke peeche mastoid process landmark hai, aur facial nerve usi ke paas se bahar aata hai. Mastoid par neel (Battle sign) skull-base fracture ki nishani ho sakta hai.',
    'skull:occipital': 'Clinical tip: is ke bare suraakh (foramen magnum) se spinal cord guzarta hai. Peeche ubhra hua point, external occipital protuberance, ek asaan surface landmark hai.',
    'skull:sphenoid': 'Clinical tip: ye khopri ki keystone hai — taqreeban har skull bone ko chhoota hai. Is ke beech sella turcica mein pituitary gland baitha hota hai.',
    'skull:ethmoid': 'Clinical tip: is ki patli cribriform plate se smell wali nerve guzarti hai. Yahan fracture ho to naak se saaf paani jaisa fluid (CSF) aa sakta hai — exam favourite.',
    'skull:nasal': 'Clinical tip: naak ki ye do chhoti haddiyan chehre ki sab se zyada tootne wali haddiyon mein se hain. Bridge dab jaye to fracture socho.',
    'skull:lacrimal': 'Clinical tip: khopri ki sab se chhoti haddi, aankh ke andar wale kone par. Aansu yahin se nasolacrimal duct ke zariye naak tak jate hain.',
    'skull:zygomatic': 'Clinical tip: gaal ki ubhri haddi; is ka arch toot jaye to munh kholne mein dard ho sakta hai. Exam mein isay tripod fracture ke saath yaad karte hain.',
    'skull:maxilla': 'Clinical tip: upar ke daant isi mein hain aur is ke andar sab se bara paranasal sinus (maxillary sinus) hai. Aankh ke neeche infraorbital nerve ka suraakh bhi yahin hai.',
    'skull:mandible': 'Clinical tip: khopri ki wahid hilne wali haddi, aur mental foramen se thuddi ki nerve nikalti hai. Fracture aksar angle ya condyle ke paas hota hai.',

    // ---- hand: carpals ----
    'hand:scaphoid': 'Clinical tip: anguthe ki taraf anatomical snuffbox mein dabane se dard ho to scaphoid fracture socho. Is ki khoon ki supply ulta chalti hai, is liye upar wala hissa mar sakta hai (avascular necrosis).',
    'hand:lunate': 'Clinical tip: ye chaand jaisi haddi khisak (dislocate) sakti hai aur median nerve ko daba sakti hai. Is ki khoon ki kami se Kienbock disease hoti hai — naam yaad rakho.',
    'hand:triquetrum': 'Clinical tip: chhoti ungli wali taraf ki haddi; girne par is ke peeche se chhota tukra (chip fracture) aksar toot-ta hai. Kalai ke side dard mein ye bhi socho.',
    'hand:pisiform': 'Clinical tip: matar jitni chhoti haddi, ek tendon ke andar bani hai (sesamoid). Is ke bilkul paas se ulnar nerve haath mein dakhil hota hai (Guyon canal).',
    'hand:trapezium': 'Clinical tip: anguthe ke neeche saddle joint banata hai, isiliye angutha itna ghoomta hai. Umar ke saath yahin anguthe ki jar mein arthritis aam hai.',
    'hand:trapezoid': 'Clinical tip: index finger ke neeche kas ke phansi hui haddi, is liye ye bohat kam toot-ti hai. Exam trap: trapezium anguthe ke neeche hai, trapezoid index ke neeche.',
    'hand:capitate': 'Clinical tip: kalai ki sab se bari haddi aur bilkul beech mein — haath ki harkat ka centre. Bari hone ke bawajood is ka akela fracture kam hota hai.',
    'hand:hamate': 'Clinical tip: is ke chhote hook par bat ya club pakarne walon ka fracture mashhoor hai. Hook ke paas ulnar nerve guzarta hai, is liye ungliyon mein jhanjhanahat ho sakti hai.',

    // ---- hand: metacarpals ----
    'hand:metacarpal-1': 'Clinical tip: anguthe ki jar ka fracture Bennett fracture kehlata hai aur joint ko bhi bigaadta hai. Angutha pinch ke liye sab se ahem hai, is liye ye fracture khaas hai.',
    'hand:metacarpal-2': 'Clinical tip: ye aam tor par sab se lambi metacarpal hai aur is ki jar sakht bandhi hoti hai. Isi liye index finger mazbooti se point karta hai.',
    'hand:metacarpal-3': 'Clinical tip: darmiyani ungli ki line poore haath ka centre hai — haath kholne band karne mein baqi ungliyan isi line ki taraf aati hain.',
    'hand:metacarpal-4': 'Clinical tip: ring finger ki palm haddi thodi si hil sakti hai, isiliye mutthi band karne mein grip gol banti hai. Yahan fracture ho to ungli ki rotation check karna exam point hai.',
    'hand:metacarpal-5': 'Clinical tip: mukka marne se is ki gardan (neck) toot-ti hai — boxer fracture. Chhoti ungli wali taraf soojan aur dabao is ki pehchan hai.',

    // ---- cage: khaas ribs + sternum ----
    'cage:rib-1': 'Clinical tip: hansli ke neeche chhupi sab se chhoti, chaudi pasli; is ke upar se baazu ki bari khoon ki naliyan guzarti hain. Ye tootay to bari chot ka shak hota hai.',
    'cage:rib-2': 'Clinical tip: seene ke chhote ubhar (sternal angle) ke level par doosri pasli lagti hai — pasliyan ginna yahin se shuru karte hain. Ye counting wala landmark exam mein pakka aata hai.',
    'cage:rib-3': 'Clinical tip: har pasli ke neeche wale kinare ki naali mein vein, artery, nerve (VAN) chalte hain. Isi liye seene mein sui hamesha pasli ke upar wale kinare se guzarte hain.',
    'cage:rib-4': 'Clinical tip: ye pasli dil ke upar se guzarti hai; mardon mein nipple aam tor par chauthi pasliyon ke darmiyan wali jagah ke level par hota hai — surface marking yaad rakho.',
    'cage:rib-5': 'Clinical tip: seene ke beech wali pasli; saans lete waqt pasliyon ke darmiyan wali jagah (intercostal space) ginna yahin se asaan hota hai. Dil ki awaz sunne ki jagahen bhi inhi spaces se gin-te hain.',
    'cage:rib-6': 'Clinical tip: aage ye naram cartilage se sternum se jurti hai, isiliye seena saans ke saath phail sakta hai. Cartilage sakht ho jaye to saans ki harkat kam ho jati hai.',
    'cage:rib-7': 'Clinical tip: aam tor par sab se lambi pasli aur aakhri true rib — is ke baad wali pasliyan seedha sternum se nahi jurti. True aur false ribs ki hadd yahin hai.',
    'cage:sternum': 'Clinical tip: CPR mein dabao sternum ke neeche wale aadhe hisse par dete hain, xiphoid tip par nahi. Sternal angle peeche T4/T5 level ka landmark hai.',
    'cage:thoracic-1': 'Clinical tip: pehli pasli yahin jurti hai aur is level ki nerve baazu ke andar wali taraf ki skin ko mehsoos karati hai. Gardan aur seene ki sarhad yahi hai.',
    'cage:thoracic-12': 'Clinical tip: aakhri thoracic haddi; is ke neeche kamar ki lumbar haddiyan shuru hoti hain. Peeth ki chot aksar isi thoracolumbar junction par hoti hai.',

    // ---- heart ----
    'heart:right-atrium': 'Clinical tip: dil ki natural pacemaker (SA node) isi chamber ki deewar mein, upar wali bari vein ke munh ke paas hai. Jism se wapas aaya khoon pehle yahin aata hai.',
    'heart:left-atrium': 'Clinical tip: dil ka sab se peeche wala chamber, khaane ki naali (oesophagus) ke bilkul aage. Phephron se saaf khoon chaar pulmonary veins se yahin aata hai.',
    'heart:right-ventricle': 'Clinical tip: dil ka sab se aage wala chamber, sternum ke peeche — seene ki chot mein ye sab se pehle mutasir ho sakta hai. Ye khoon phephron ko bhejta hai.',
    'heart:left-ventricle': 'Clinical tip: sab se moti deewar wala chamber, poore jism ko khoon bhejta hai. Is ki nok (apex) ki dharkan aam tor par 5th intercostal space mein mehsoos hoti hai.',
    'heart:tricuspid-valve': 'Clinical tip: teen flap wala right-side darwaza; is ki awaz sternum ke neeche left kinare par sunte hain. Exam trap: mitral do flap, tricuspid teen.',
    'heart:mitral-valve': 'Clinical tip: sirf do flap wala valve — yehi is ki pehchan hai. Is ki awaz dil ki nok (apex) par, 5th intercostal space mein sab se saaf sunai deti hai.',
    'heart:aortic-valve': 'Clinical tip: teen chhote cup wala darwaza; is ki awaz sternum ke right taraf 2nd intercostal space mein sunte hain. Sakht (stenosed) ho to awaz gardan ki taraf jati hai.',
    'heart:pulmonary-valve': 'Clinical tip: is ki awaz sternum ke left taraf 2nd intercostal space mein sunte hain — aortic se ulta side, yehi exam trap hai. Khoon yahan se phephron ko jata hai.',
    'heart:aorta': 'Clinical tip: is ke arch se teen bari shakhen nikalti hain — brachiocephalic, left carotid, left subclavian, isi tartib mein. Ye tartib exam mein bar bar poochte hain.',
    'heart:pulmonary-trunk': 'Clinical tip: ye artery hone ke bawajood woh khoon le jata hai jisay abhi oxygen chahiye — sab se bara exam trap. Aage ja kar ye do hisso mein bant jata hai, ek har phephre ke liye.',
    'heart:superior-vena-cava': 'Clinical tip: sar aur baazuon ka khoon dil ko wapas lati hai aur is mein koi valve nahi hota. Ye band ho jaye to chehra aur gardan sooj sakte hain.',
    'heart:inferior-vena-cava': 'Clinical tip: taangon aur pait ka khoon wapas lati hai aur diaphragm ke suraakh se guzar kar dil mein dakhil hoti hai. Ye jism ki sab se bari vein hai.',

    // ---- brain ----
    'brain:frontal-lobe': 'Clinical tip: soch, planning aur shakhsiyat ka hissa; is ke peeche wali patti (precentral gyrus) jism ki harkat chalati hai. Bolne ka Broca area bhi aam tor par yahin hota hai.',
    'brain:parietal-lobe': 'Clinical tip: chhoone ka ehsaas yahan banta hai (postcentral gyrus). Ek taraf ka nuqsan ho to mareez apne jism ke doosre hisse ko nazarandaz kar sakta hai (neglect).',
    'brain:temporal-lobe': 'Clinical tip: sunne aur yaad ka hissa; alfaaz samajhne ka Wernicke area yahin hai. Andar chhupa hippocampus nayi yaadein banane mein madad karta hai.',
    'brain:occipital-lobe': 'Clinical tip: dekhne ka centre sar ke sab se peeche hai. Yahan nuqsan ho to aankh theek hone par bhi nazar ka kuch hissa ja sakta hai.',
    'brain:insula': 'Clinical tip: andar chhupa hua hissa jo zaaiqe aur jism ke andar ke ehsaas se jura hai. Exam trap: ye bahar se nazar nahi aata, lobes gin-te waqt bhool jata hai.',
    'brain:limbic-lobe': 'Clinical tip: jazbaat aur yaad ka jaal, dimagh ke beech mein. Amygdala dar aur jazbaat se, hippocampus yaad se jura hai — dono naam saath yaad rakho.',
    'brain:white-matter': 'Clinical tip: ye dimagh ki safed wiring hai — myelin wale taar paigham tez le jate hain. Myelin kharab ho to paigham sust ho jata hai, jaise multiple sclerosis mein.',
    'brain:hypothalamus': 'Clinical tip: chhota sa control room — bhook, pyaas, jism ka darja-e-hararat aur hormones sambhalta hai. Ye pituitary gland ko bhi hukum deta hai.',
    'brain:midbrain': 'Clinical tip: brain stem ka upar wala hissa; aankh ghumane wali nerves (III aur IV) yahin se nikalti hain. Is mein substantia nigra hai, jis ka nuqsan Parkinson se jura hai.',
    'brain:pons': 'Clinical tip: naam ka matlab hai pul (bridge); saans aur neend ke control mein hissa leta hai. Chehre aur sunne wali nerves ke centre bhi yahin ke aas paas hain.',
    'brain:medulla-oblongata': 'Clinical tip: saans aur dil ki dharkan ke centre yahin hain, aur harkat wale taar yahin cross karte hain — isiliye dimagh ka ek hissa jism ke doosri taraf ko chalata hai.',
    'brain:cerebellum': 'Clinical tip: tawazun aur harkat ki safai ka hissa. Yahan nuqsan ho to chaal ladkhadati hai (ataxia) aur asar aam tor par usi taraf hota hai.',

    // ---- cranial nerves ----
    'nerves:olfactory': 'Clinical tip: CN I, soonghne ki nerve. Sar ki chot ke baad soonghna chala jaye to ye patli nerve cribriform plate par kat sakti hai.',
    'nerves:optic': 'Clinical tip: CN II, nazar ki nerve — asal mein dimagh ka hissa hai. Aankh ke peeche soojan (papilloedema) dimagh ke dabao ki nishani ho sakti hai.',
    'nerves:oculomotor': 'Clinical tip: CN III aankh ki zyada tar harkat, palak uthana aur putli sikorna sambhalta hai. Ye kharab ho to palak gir jati hai aur aankh neeche-bahar ki taraf rehti hai.',
    'nerves:trochlear': 'Clinical tip: CN IV sab se patli cranial nerve hai aur peeche se nikalti hai. Ye aankh ko neeche-andar ghumati hai; kharab ho to seedhiyan utarne mein dohra dikhta hai.',
    'nerves:trigeminal': 'Clinical tip: CN V sab se bari cranial nerve — chehre ka ehsaas aur chabana. Is ki teen shakhen hain, aur chabane wale pathay sirf teesri shakh (V3) se chalte hain.',
    'nerves:abducent': 'Clinical tip: CN VI aankh ko bahar ki taraf ghumata hai. Is ka rasta lamba hai, is liye dimagh ka dabao badhne par ye pehle mutasir ho sakti hai.',
    'nerves:facial': 'Clinical tip: CN VII chehre ke izhaar chalata hai. Poora aadha chehra, peshaani samet, ruk jaye to Bell palsy jaisi nerve ki kharabi sochte hain — peshaani bach jaye to masla dimagh mein ho sakta hai.',
    'nerves:vestibulocochlear': 'Clinical tip: CN VIII sunna aur tawazun dono le jata hai. Ek kaan se sunna kam aur kaan mein awaz (tinnitus) ho to is nerve ke paas ki growth bhi sochte hain.',
    'nerves:glossopharyngeal': 'Clinical tip: CN IX zabaan ke peeche wale hisse ka zaaiqa aur gag reflex ka mehsoos karne wala hissa hai. Ye thook wale gland (parotid) ko bhi chalata hai.',
    'nerves:vagus': 'Clinical tip: CN X sab se lambi bhatakti nerve — dil, phephre aur pait tak jati hai. Is ki shakh (recurrent laryngeal) kharab ho to awaz bhaari ho jati hai.',
    'nerves:accessory': 'Clinical tip: CN XI gardan ke bare pathay (sternocleidomastoid aur trapezius) chalata hai. Ye gardan ki side mein satah ke qareeb chalti hai, is liye chot asaan hai.',
    'nerves:hypoglossal': 'Clinical tip: CN XII zabaan chalata hai. Nerve kharab ho to zabaan bahar nikalne par kharab taraf ki taraf mur jati hai — exam ki classic nishani.',

    // ---- head muscles ----
    'muscles:sternocleidomastoid': 'Clinical tip: ye gardan ko doosri taraf ghumata hai. Ek taraf chhota ho jaye to sar ek taraf jhuka rehta hai (torticollis).',
    'muscles:trapezius': 'Clinical tip: kandhe uchkane wala patha, accessory nerve se chalta hai. Nerve kharab ho to kandha neeche gir jata hai aur baazu uthana mushkil hota hai.',
    'muscles:platysma': 'Clinical tip: gardan ki jild ke neeche patli chaadar, facial nerve se chalti hai. Exam trap: ye gardan ka patha hai magar nerve chehre wali hai.',
    'muscles:scalenus-anterior': 'Clinical tip: is ke aage wali satah par phrenic nerve chalta hai jo diaphragm ko chalata hai. Is ke peeche baazu ki naliyan aur nerves ka jaal guzarta hai.',
    'muscles:scalenus-medius': 'Clinical tip: teen scalene pathon mein sab se bara; is ke aas paas se baazu ki nerves nikalti hain. Pehli pasli uthane mein madad karta hai.',
    'muscles:scalenus-posterior': 'Clinical tip: sab se peeche wala scalene, doosri pasli ko uthata hai. Teenon scalene saans lete waqt pasliyan uthane mein madad karte hain.',
    'muscles:splenius-capitis': 'Clinical tip: gardan ke peeche patti jaisa patha; sar ko peeche aur usi taraf ghumata hai. Gardan ke peeche dard mein ye aksar sakht mehsoos hota hai.',
    'muscles:semispinalis-capitis': 'Clinical tip: gardan ke peeche gehra patha jo sar ko seedha rakhta hai. Sar ke peeche wali bari nerve (greater occipital) is mein se guzarti hai.',
    'muscles:levator-scapulae': 'Clinical tip: kandhe ki haddi (scapula) ko uthata hai; gardan ke side dard aur akrao mein ye aam mujrim hai. Kandhe ke andar wale kone par dabane se dard hota hai.',
    'muscles:digastric': 'Clinical tip: do pet (bellies) wala chhota patha jabde ke neeche — munh kholne aur nigalne mein madad karta hai. Ye gardan ke triangles ka landmark bhi hai.',
    'muscles:mylohyoid': 'Clinical tip: munh ka farsh banata hai aur zabaan ko sahara deta hai. Thook wala gland is ke peeche wale kinare ke gird lipat-ta hai — exam point.',
    'muscles:geniohyoid': 'Clinical tip: mylohyoid ke upar chhota patha, nigalte waqt hyoid haddi ko aage kheenchta hai. Exam trap: ye C1 nerve se chalta hai jo hypoglossal ke saath safar karti hai.',
    'muscles:sternohyoid': 'Clinical tip: gardan ke aage patli patti; nigalne ke baad hyoid ko wapas neeche lati hai. Ye strap muscles ansa cervicalis se chalte hain.',
    'muscles:omohyoid': 'Clinical tip: tirchhi patti jo gardan ke peeche wale triangle ko do hisso mein baant-ti hai. Landmark ke tor par exam mein is ka ye kaam poochte hain.',

    // ---- arteries ----
    'arteries:aorta': 'Clinical tip: jism ki sab se bari artery; is ke arch ki teen shakhen tartib se yaad rakho — brachiocephalic, left carotid, left subclavian. Neeche ja kar ye do iliac arteries mein bant jati hai.',
    'arteries:pulmonary': 'Clinical tip: artery hote hue bhi ye woh khoon le jati hai jisay oxygen chahiye — sab se mashhoor exam trap. Saaf khoon phephron se veins ke zariye wapas aata hai.',
    'arteries:carotid': 'Clinical tip: gardan mein is ki nabz mehsoos hoti hai; ye do hisso mein bant-ti hai jahan dabao napne wala carotid sinus hota hai. Dimagh ko khoon yahin se jata hai.',
    'arteries:subclavian': 'Clinical tip: hansli ke neeche se guzar kar baazu ko jati hai; pehli pasli ke kinare par is ka naam axillary ho jata hai. Dimagh ko jane wali vertebral artery is ki shakh hai.',
    'arteries:brachial': 'Clinical tip: BP isi artery par napte hain, kohni ke aage wale hisse mein. Kohni ke upar fracture ho to is artery ki nabz check karna lazmi hai.',
    'arteries:radial': 'Clinical tip: kalai par anguthe wali taraf nabz yahin mehsoos karte hain. Ye anguthe ke peeche anatomical snuffbox se bhi guzarti hai.',
    'arteries:ulnar': 'Clinical tip: chhoti ungli wali taraf se haath mein dakhil hoti hai, ulnar nerve ke saath. Haath ki khoon ki supply mein ye aam tor par bari shirkat karti hai.',
    'arteries:coronary': 'Clinical tip: dil ko khud khoon dene wali naliyan; in mein rukawat dil ke doray ki aam wajah hai. Aage wali shakh (LAD) dil ke aage wale hisse ko khoon deti hai.',
    'arteries:celiac': 'Clinical tip: pait ke upar wale organs — maida, jigar, tilli — ko khoon dene wali pehli bari shakh. Is ki teen shakhen exam mein poochte hain.',
    'arteries:renal': 'Clinical tip: gurdon ko khoon deti hain; right wali left se lambi hoti hai kyun ke aorta beech se left taraf hai. Gurde khoon saaf karte hain, is liye ye naliyan ahem hain.',
    'arteries:iliac': 'Clinical tip: aorta naaf ke aas paas ke level par do iliac arteries mein bant jati hai. Yahi level surface marking mein yaad rakhte hain.',
    'arteries:femoral': 'Clinical tip: jaangh ke aage is ki nabz mehsoos hoti hai. Tartib yaad rakho: bahar se andar — nerve, artery, vein.',
    'arteries:popliteal': 'Clinical tip: ghutne ke peeche gehri chhupi artery; ghutna khisak jaye to isay nuqsan ka khatra hota hai. Neeche ja kar ye taang ki arteries mein bant jati hai.',
    'arteries:anterior-tibial': 'Clinical tip: taang ke aage se utar kar paon ke upar dorsalis pedis ban jati hai — paon ki nabz yahin check karte hain. Ye naam ki tabdeeli exam trap hai.',

    // ---- shoulder ----
    'shoulder:clavicle': 'Clinical tip: jism ki sab se zyada tootne wali haddiyon mein se hai, aksar beech wale hisse se. Is ke peeche baazu ki bari naliyan chhupi hoti hain.',
    'shoulder:scapula': 'Clinical tip: peeche ki chapti takoni haddi; isay seene se chipkaye rakhne wala patha kamzor ho to haddi bahar ubhar aati hai (winging). Ye aksar long thoracic nerve ki kharabi se hota hai.',
    'shoulder:humerus': 'Clinical tip: is ke upar wale hisse (surgical neck) ke paas axillary nerve aur beech mein radial nerve lipte hote hain. Fracture ki jagah se nerve ka andaza lagana exam point hai.',
    'shoulder:deltoid': 'Clinical tip: kandhe ki topi wala patha, axillary nerve se chalta hai. Kandhe par chot ke baad is hisse ki jild ka ehsaas check karna nerve ki jaanch hai.',
    'shoulder:supraspinatus': 'Clinical tip: baazu uthana shuru karne wala rotator-cuff patha, aur cuff mein sab se zyada phatne wala bhi. Upar wali haddi ke neeche dabne se dard wala arc banta hai.',
    'shoulder:infraspinatus': 'Clinical tip: baazu ko bahar ghumane wala cuff patha. Kandha khisakne ke baad bahar ghumane ki taqat check karna is ki jaanch hai.',
    'shoulder:teres-minor': 'Clinical tip: chhota gol cuff patha, axillary nerve se chalta hai — deltoid wali hi nerve. Baazu bahar ghumane mein infraspinatus ki madad karta hai.',
    'shoulder:subscapularis': 'Clinical tip: scapula ke aage wala wahid cuff patha; baazu andar ghumata hai. Exam trap: baqi teen cuff pathay peeche/upar hain, ye aage hai.',
    'shoulder:teres-major': 'Clinical tip: bara gol patha baazu ko neeche-peeche kheenchta hai. Exam trap: naam milta julta hai magar ye rotator cuff ka hissa NAHI hai.',
    'shoulder:acromion': 'Clinical tip: kandhe ki chhat; is ke neeche supraspinatus aur ek naram theli (bursa) hoti hai. Yahan dabao padne se baazu uthane mein dard hota hai (impingement).',
    'shoulder:coracoid': 'Clinical tip: chonch jaisi nok jahan se biceps ka chhota hissa shuru hota hai. Ye scapula ka hissa hai, alag haddi nahi — yehi trap hai.',
    'shoulder:glenoid': 'Clinical tip: uthla sa socket, isiliye kandha sab se zyada ghoomta hai magar khisak bhi sab se asaan hai. Kandha aam tor par aage ki taraf khisakta hai.',
    'shoulder:humeral-head': 'Clinical tip: baazu ki haddi ki gol gend jo socket mein baithti hai. Is ki khoon ki supply nazuk hai, is liye upar wale fracture mein ye hissa mar sakta hai.',

    // ---- arm ----
    'arm:humerus': 'Clinical tip: nerve ka naqsha yaad rakho — upar axillary, beech mein radial, kohni ke paas median aur brachial artery. Fracture ki jagah bata deti hai konsi nerve check karni hai.',
    'arm:biceps-brachii': 'Clinical tip: kohni modne ke saath hatheli upar ghumana (supination) is ka khaas kaam hai. Is ka lamba tendon phat jaye to baazu par Popeye jaisa ubhar banta hai.',
    'arm:triceps-brachii': 'Clinical tip: kohni seedhi karne wala patha, radial nerve se chalta hai. Kohni ke peeche wala reflex (C7) isi se check karte hain.',
    'arm:brachialis': 'Clinical tip: biceps ke neeche chhupa asal kohni modne wala patha — hatheli kisi bhi taraf ho, ye kaam karta hai. Yehi baat isay biceps se alag karti hai.',
    'arm:coracobrachialis': 'Clinical tip: chhota patha jis mein se musculocutaneous nerve guzarta hai — ye guzar hi is ki pehchan hai. Baazu aage uthane mein madad karta hai.',
    'arm:anconeus': 'Clinical tip: kohni ke peeche chhota patha jo triceps ki madad karta hai aur radial nerve se chalta hai. Exam trap: jagah peeche hai magar kaam seedha karna hai.',
    'arm:medial-epicondyle': 'Clinical tip: andar wale ubhar se ungliyan modne wale pathay shuru hote hain; yahan dard golfer elbow kehlata hai. Is ke peeche se funny-bone nerve (ulnar) guzarta hai.',
    'arm:lateral-epicondyle': 'Clinical tip: bahar wale ubhar se kalai uthane wale pathay shuru hote hain; yahan ka dard tennis elbow mashhoor hai. Naam tennis hai magar aam logon ko bhi hota hai.',

    // ---- elbow ----
    'elbow:humerus': 'Clinical tip: is ke neeche do hisse hain — andar spool (trochlea) aur bahar gol knob (capitulum). Kohni ke upar ka fracture bachon mein aam hai aur nerve/artery check karna lazmi hai.',
    'elbow:radius': 'Clinical tip: anguthe wali taraf ki haddi; is ka gol sar ghumne se hatheli upar-neeche hoti hai. Girne par is ke sar ka fracture aam hai.',
    'elbow:ulna': 'Clinical tip: chhoti ungli wali taraf ki haddi, kohni ki nok isi ki hai. Is ka fracture ho to radius ke sar ka khisakna bhi check karte hain (Monteggia).',
    'elbow:anconeus': 'Clinical tip: kohni ke peeche chhota patha, triceps ka madadgar aur radial nerve se chalta hai. Chhota hai magar exam mein nerve pooch lete hain.',
    'elbow:olecranon': 'Clinical tip: kohni ki nok jahan triceps lagta hai; yahan ki naram theli sooj jaye to student elbow kehte hain. Ye ulna ka hissa hai, alag haddi nahi.',
    'elbow:coronoid-process': 'Clinical tip: ulna ke aage wala kinara jo kohni ko aage se rok kar mazboot rakhta hai. Ye tootay to kohni ke dobara khisakne ka khatra badhta hai.',
    'elbow:radial-head': 'Clinical tip: radius ka gol sar capitulum ke neeche ghumta hai. Yahan dard aur ghumane mein takleef ho to is ke fracture ka shak hota hai.',
    'elbow:trochlea': 'Clinical tip: spool jaisa hissa jisay ulna kas ke pakadta hai — yehi pakad kohni ko kabza (hinge) banati hai. Ye humerus ka hissa hai, alag haddi nahi.',
    'elbow:capitulum': 'Clinical tip: bahar wala gol knob jis ke neeche radial head baithta hai. Bachon aur naujawanon mein yahan ki haddi ka masla khaas tor par dekha jata hai.',
    'elbow:medial-epicondyle': 'Clinical tip: is ke peeche ulnar nerve guzarta hai — kohni takraye to chhoti ungli tak jhanjhanahat isiliye hoti hai, funny bone. Andar ke pathay yahin se shuru hote hain.',
    'elbow:lateral-epicondyle': 'Clinical tip: bahar wale ubhar se kalai uthane wale pathay shuru hote hain; yahan ka dard tennis elbow hai. Ye humerus ka hissa hai, alag haddi nahi.',
    // ---- forearm ----
    'forearm:radius': 'Clinical tip: Distal radius fracture (Colles) girne par haath ke bal girne se hota hai — dinner-fork deformity mashhoor hai.',
    'forearm:ulna': 'Clinical tip: Ulnar nerve kohni ke peeche medial epicondyle ke paas se guzarti hai — wahi \'funny bone\' wali jhanjhanahat.',
    'forearm:interosseous-membrane': 'Clinical tip: Essex-Lopresti injury mein radial head fracture ke saath ye membrane phat sakti hai — wrist dard check karna lazmi hai.',
    'forearm:pronator-teres': 'Clinical tip: Pronator syndrome mein median nerve yahan dab sakti hai — carpal tunnel se farq: hatheli ki hiss bhi mutasir hoti hai.',
    'forearm:flexor-carpi-radialis': 'Clinical tip: Radial pulse FCR tendon ke lateral side par li jati hai — clinical exam ka roz ka point.',
    'forearm:flexor-digitorum-superficialis': 'Clinical tip: FDS test: baqi ungliyan pakad kar ek ungli modna — PIP joint flexion FDS ko check karta hai.',
    'forearm:flexor-pollicis-longus': 'Clinical tip: Anterior interosseous nerve palsy mein \'OK sign\' nahi banta — FPL aur FDP index kamzor ho jate hain.',
    'forearm:brachioradialis': 'Clinical tip: Brachioradialis reflex C5-C6 check karta hai; radial nerve ki supply hai magar ye flexor hai — exam trap.',
    'forearm:extensor-digitorum': 'Clinical tip: Posterior interosseous nerve palsy mein ungliyan seedhi nahi hotin magar kalai ka extension bacha rehta hai.',
    'forearm:median-nerve': 'Clinical tip: Carpal tunnel syndrome isi nerve ke dabne se hota hai — raat ko haath sun hona classic hai.',
    'forearm:ulnar-nerve': 'Clinical tip: Ulnar palsy mein claw hand aur Froment sign milta hai; chhoti ungli ki hiss jati hai.',
    'forearm:radial-artery': 'Clinical tip: Allen test radial artery lene se pehle (graft/ABG) ulnar collateral flow check karta hai.',
    // ---- wrist ----
    'wrist:scaphoid': 'Clinical tip: Anatomical snuffbox mein dard = scaphoid fracture samjho jab tak sabit na ho; khoon ki supply ulta aati hai, avascular necrosis ka khatra.',
    'wrist:lunate': 'Clinical tip: Lunate dislocation mein median nerve dab sakti hai; Kienböck disease mein is ki khoon supply band hoti hai.',
    'wrist:triquetrum': 'Clinical tip: Triquetral chip fracture haath ke peeche ulnar side dard ki aam wajah hai.',
    'wrist:pisiform': 'Clinical tip: Guyon\'s canal pisiform ke paas hai — yahan ulnar nerve dab sakti hai (cyclist palsy).',
    'wrist:trapezium': 'Clinical tip: Thumb base (1st CMC) osteoarthritis auraton mein aam hai — jar kholne mein dard classic hai.',
    'wrist:trapezoid': 'Clinical tip: Trapezoid fracture bohat kam hota hai kyun ke ye haddi achi tarah mehfooz hoti hai.',
    'wrist:capitate': 'Clinical tip: Capitate ka sar lunate ke khadday mein baithta hai — perilunate dislocation mein ye rishta bigadta hai.',
    'wrist:hamate': 'Clinical tip: Hook of hamate fracture golf/baseball bat pakadne walon mein hota hai, ulnar nerve paas se guzarti hai.',
    'wrist:distal-radius': 'Clinical tip: Colles fracture yahin hota hai; Smith fracture is ka ulta (hatheli ki taraf displacement) hai.',
    'wrist:tfcc': 'Clinical tip: TFCC tear mein ulnar side kalai dard aur darwaza ghumane par click/dard hota hai.',
    'wrist:carpal-tunnel': 'Clinical tip: Carpal tunnel syndrome: raat ko pehli teen ungliyan sun, haath jhatakne se araam (flick sign).',
    'wrist:flexor-retinaculum': 'Clinical tip: Carpal tunnel release mein transverse carpal ligament kata jata hai — median nerve ki recurrent branch bachana lazmi hai.',
    // ---- hip ----
    'hip:ilium': 'Clinical tip: Bone marrow biopsy aam tor par posterior iliac crest se li jati hai.',
    'hip:ischium': 'Clinical tip: Ischial tuberosity hamstrings ki jar hai — \'hamstring origin\' dard yahin hota hai.',
    'hip:pubis': 'Clinical tip: Pubic rami fracture buzurgon mein girne se aam hai; pelvic fracture mein bladder injury check karo.',
    'hip:acetabulum': 'Clinical tip: Hip dislocation mein femur ka sar aksar peeche nikalta hai aur sciatic nerve ko khatra hota hai.',
    'hip:femoral-head': 'Clinical tip: Femoral head ki khoon supply retinacular arteries se aati hai — neck fracture mein avascular necrosis ho sakta hai.',
    'hip:femoral-neck': 'Clinical tip: Neck of femur fracture: taang chhoti aur bahar ki taraf ghumi hui — classic exam tasveer.',
    'hip:greater-trochanter': 'Clinical tip: Greater trochanteric pain syndrome (bursitis) side par letne se dard karta hai.',
    'hip:lesser-trochanter': 'Clinical tip: Bina chot ke lesser trochanter fracture buzurgon mein metastasis ki nishani ho sakta hai.',
    'hip:iliac-crest': 'Clinical tip: Dono iliac crests ko jodne wali line L4 vertebra par hoti hai — lumbar puncture ka landmark.',
    'hip:asis': 'Clinical tip: ASIS se medial malleolus tak asal taang ki lambai napi jati hai.',
    'hip:sacroiliac-joint': 'Clinical tip: Ankylosing spondylitis mein sacroiliitis sab se pehle hota hai — subah kamar akarna classic hai.',
    'hip:sciatic-nerve': 'Clinical tip: Sciatica mein dard kulhe se taang ke peeche paon tak jata hai; IM injection upper outer quadrant mein lagta hai taake ye bache.',
    // ---- thigh ----
    'thigh:femur-shaft': 'Clinical tip: Femoral shaft fracture mein 1-1.5 litre khoon raan mein jama ho sakta hai — shock ka khatra.',
    'thigh:rectus-femoris': 'Clinical tip: Rectus femoris do jodon par kaam karta hai — kick marne mein strain aam hai.',
    'thigh:vastus-lateralis': 'Clinical tip: Chhote bachon mein IM injection vastus lateralis mein lagta hai, gluteal mein nahi.',
    'thigh:vastus-medialis': 'Clinical tip: VMO kamzor ho to patella bahar ki taraf khisakti hai — ghutne ke samne dard ki wajah.',
    'thigh:biceps-femoris': 'Clinical tip: Hamstring strain sprinting mein aam hai; biceps femoris sab se zyada mutasir hoti hai.',
    'thigh:semitendinosus': 'Clinical tip: ACL reconstruction mein aksar semitendinosus-gracilis graft liya jata hai.',
    'thigh:adductor-magnus': 'Clinical tip: Adductor canal se femoral artery guzarti hai — yahan block bhi diya jata hai.',
    'thigh:sartorius': 'Clinical tip: Sartorius \'tailor muscle\' hai — chaukri mar kar baithne wali harkat karti hai.',
    'thigh:femoral-artery': 'Clinical tip: Angiography ke liye femoral artery aam rasta hai; NAVY yaad rakho — nerve, artery, vein bahar se andar.',
    'thigh:femoral-nerve': 'Clinical tip: Femoral nerve palsy mein ghutna seedha nahi hota aur seedhi chadhna mushkil ho jata hai.',
    'thigh:femoral-triangle': 'Clinical tip: Femoral hernia isi ilaqe mein nikalta hai aur phasne (strangulation) ka khatra zyada hota hai.',
    'thigh:linea-aspera': 'Clinical tip: Linea aspera muscles ke khichao se femur fracture ke tukde apni jagah se hat sakte hain.',
    // ---- knee ----
    'knee:femoral-condyles': 'Clinical tip: Medial femoral condyle lateral se bara hota hai — ghutne ki harkat mein screw-home mechanism isi se banta hai.',
    'knee:tibial-plateau': 'Clinical tip: Tibial plateau fracture bumper ki chot se hota hai aur baad mein arthritis kar sakta hai.',
    'knee:patella': 'Clinical tip: Patella dislocation aam tor par bahar (lateral) ki taraf hota hai.',
    'knee:acl': 'Clinical tip: ACL tear mein \'pop\' ki awaz, foran soojan aur Lachman test positive hota hai.',
    'knee:pcl': 'Clinical tip: Dashboard injury mein PCL phat sakta hai — posterior sag sign mashhoor hai.',
    'knee:medial-meniscus': 'Clinical tip: Medial meniscus MCL se juda hota hai, is liye chot mein zyada phasta hai — unhappy triad ka hissa.',
    'knee:lateral-meniscus': 'Clinical tip: Discoid lateral meniscus bachon mein ghutne mein click ki wajah ho sakta hai.',
    'knee:mcl': 'Clinical tip: MCL aam tor par baghair operation ke theek ho jata hai — ACL se bara farq.',
    'knee:lcl': 'Clinical tip: LCL ke bilkul paas common peroneal nerve hai — chot mein paon uthna band ho sakta hai.',
    'knee:quadriceps-tendon': 'Clinical tip: Quadriceps tendon rupture buzurgon mein hota hai — taang seedhi uthana namumkin ho jata hai.',
    'knee:patellar-ligament': 'Clinical tip: Osgood-Schlatter mein is ke neeche wale hisse (tibial tuberosity) par dard hota hai, khaas kar nojawan khiladiyon mein.',
    'knee:popliteal-artery': 'Clinical tip: Ghutne ki dislocation mein popliteal artery phat sakti hai — nabz check karna lazmi hai.',
    // ---- leg ----
    'leg:tibia': 'Clinical tip: Tibia ki samne wali satah jild ke bilkul neeche hai — khula fracture (open fracture) yahan aam hai.',
    'leg:fibula': 'Clinical tip: Fibula ka neeche wala sira lateral malleolus banata hai — takhne ki mazbooti ke liye ahem hai.',
    'leg:fibular-head': 'Clinical tip: Fibular neck par plaster ya chot se common peroneal nerve dab sakti hai — foot drop ho jata hai.',
    'leg:common-peroneal-nerve': 'Clinical tip: Is nerve ki chot se foot drop aur high-stepping gait hota hai — exam ka pasandeeda sawal.',
    'leg:gastrocnemius': 'Clinical tip: Tennis leg gastrocnemius ke andar wale sar ka phatna hai — achanak pindli mein dard.',
    'leg:soleus': 'Clinical tip: Soleus ko \'second heart\' kehte hain — calf pump band ho to DVT ka khatra badhta hai.',
    'leg:tibialis-anterior': 'Clinical tip: Shin splints mein is ilaqe mein dard hota hai; deep peroneal nerve isay chalati hai.',
    'leg:tibialis-posterior': 'Clinical tip: Tibialis posterior kharab ho to baraon mein paon chapta (flat foot) ho sakta hai.',
    'leg:fibularis-longus': 'Clinical tip: Superficial peroneal nerve isay chalati hai; is ki tendon paon ke neeche se guzar kar arch ko sahara deti hai.',
    'leg:anterior-tibial-artery': 'Clinical tip: Compartment syndrome mein ye artery dab sakti hai — dard sab se pehli nishani hai.',
    'leg:deep-peroneal-nerve': 'Clinical tip: Pehli do ungliyon ke darmiyan hiss sirf deep peroneal nerve ki hai — chot check karne ka asan test.',
    'leg:leg-compartments': 'Clinical tip: Compartment syndrome ki pehchan: hadd se zyada dard aur passive stretch par dard — fasciotomy mein der nahi karni chahiye.',
    // ---- ankle ----
    'ankle:talus': 'Clinical tip: Talus ki gardan ke fracture mein khoon ki supply band ho kar avascular necrosis ho sakta hai.',
    'ankle:calcaneus': 'Clinical tip: Unchai se girne par calcaneus fracture ke saath reedh ki haddi ka fracture bhi check karo.',
    'ankle:medial-malleolus': 'Clinical tip: Medial malleolus ke peeche tibial nerve aur artery guzarte hain — posterior tibial pulse yahin li jati hai.',
    'ankle:lateral-malleolus': 'Clinical tip: Lateral malleolus medial se zyada neeche aur peeche hota hai — takhne ki mazbooti isi se hai.',
    'ankle:deltoid-ligament': 'Clinical tip: Deltoid itna mazboot hai ke is ke phatne se pehle haddi toot jati hai.',
    'ankle:atfl': 'Clinical tip: Aam takhne ki moch mein ATFL phatta hai — paon andar ki taraf mudne (inversion) se.',
    'ankle:achilles-tendon': 'Clinical tip: Achilles rupture mein achanak peeche laat lagne jaisa ehsaas hota hai; Thompson test (pindli dabana) mashhoor hai.',
    'ankle:tibialis-posterior-tendon': 'Clinical tip: Is tendon ki kharabi baron mein chapta paon (acquired flat foot) ki sab se aam wajah hai.',
    'ankle:peroneal-tendons': 'Clinical tip: Peroneal tendon khisakne (subluxation) mein takhne ke bahar click aur dard hota hai.',
    'ankle:flexor-hallucis-longus': 'Clinical tip: Dancers mein FHL tendonitis aam hai — \'dancer\'s tendinitis\' kehte hain.',
    'ankle:dorsalis-pedis-artery': 'Clinical tip: Diabetes mein paon ki nabz (dorsalis pedis + posterior tibial) check karna lazmi hai.',
    'ankle:tarsal-tunnel': 'Clinical tip: Tarsal tunnel syndrome mein talwe mein jalan aur sun hona hota hai — carpal tunnel ka paon wala bhai.',
    // ---- foot ----
    'foot:calcaneus-foot': 'Clinical tip: Plantar fasciitis mein dard airhi ke andar wale hisse par hota hai, subah pehle qadam par zyada.',
    'foot:talus-foot': 'Clinical tip: Talus ki khoon supply nazuk hai — gardan ka fracture necrosis kar sakta hai.',
    'foot:navicular': 'Clinical tip: Navicular stress fracture khiladiyon mein khatarnak hai — khoon ki supply kam honay se dair se bharta hai.',
    'foot:cuboid': 'Clinical tip: Cuboid ke neeche se peroneus longus ki tendon guzarti hai.',
    'foot:cuneiforms': 'Clinical tip: Lisfranc injury mein ye haddiyan metatarsals se alag ho jati hain — paon ke darmiyan neel (bruise) nishani hai.',
    'foot:metatarsals': 'Clinical tip: March fracture doosri metatarsal ka stress fracture hai — zyada chalne walon mein hota hai.',
    'foot:phalanges-foot': 'Clinical tip: Angootha (hallux) chalne ke dhakke ke liye sab se ahem hai — hallux rigidus mein ye akard jata hai.',
    'foot:plantar-fascia': 'Clinical tip: Plantar fasciitis: subah pehle qadam par airhi mein tez dard — sab se aam pehchan.',
    'foot:first-metatarsal': 'Clinical tip: Bunion (hallux valgus) mein angootha doosri ungli ki taraf mud jata hai.',
    'foot:fifth-metatarsal-base': 'Clinical tip: Jones fracture is ke qareeb hota hai aur khoon kam honay se dair se bharta hai — avulsion se farq ahem hai.',
    'foot:sesamoids-foot': 'Clinical tip: Sesamoiditis mein angoothay ke neeche dard hota hai, khaas kar daudne walon mein.',
    'foot:medial-longitudinal-arch': 'Clinical tip: Arch girne se chapta paon (flat foot) banta hai; tibialis posterior aur spring ligament isay sambhalte hain.',
  };

  // ---------- Pattern-generated tips (baqi 29 topics) ----------
  var FINGERS = {
    thumb: 'anguthe (thumb)',
    index: 'index finger',
    middle: 'darmiyani ungli (middle finger)',
    ring: 'ring finger',
    little: 'chhoti ungli (little finger)'
  };
  var FINGER_EXTRA = {
    thumb: 'Angutha pinch aur pakad ke liye sab se ahem hai, aur is mein sirf 2 haddiyan hoti hain.',
    index: 'Index finger point karne aur bareek pakad mein sab se zyada kaam aati hai.',
    middle: 'Ye aam tor par sab se lambi ungli hai aur haath ki darmiyani line banati hai.',
    ring: 'Ring finger ki jar thodi hil sakti hai, isiliye mutthi ki grip gol banti hai.',
    little: 'Chhoti ungli mutthi ki taqat aur grip ko mukammal karti hai.'
  };

  function phalanxTip(row, finger) {
    var f = FINGERS[finger];
    var extra = FINGER_EXTRA[finger];
    if (row === 'proximal') {
      return 'Clinical tip: ' + f + ' ki pehli lambi haddi; jar wale joint (MCP) ke paas fracture ho to ungli ki rotation lazmi check karte hain. ' + extra;
    }
    if (row === 'middle') {
      return 'Clinical tip: ' + f + ' ki beech wali haddi; is ke upar wala joint (PIP) sakht ho jaye to ungli ki harkat bohat kam ho jati hai. ' + extra;
    }
    return 'Clinical tip: ' + f + ' ki nok wali haddi, naakhun ke bilkul neeche. Darwaze mein ungli aaye to ye nok (tuft) aur naakhun ka bistar aksar saath zakhmi hote hain. ' + extra;
  }

  function ribTip(n) {
    if (n >= 8 && n <= 10) {
      return 'Clinical tip: pasli ' + n + ' false rib hai — seedha sternum se nahi jurti, upar wali pasli ke cartilage se milti hai. Neeche wali pasliyon ki chot mein pait ke upar wale organs bhi zehen mein rakho.';
    }
    return 'Clinical tip: pasli ' + n + ' floating rib hai — aage se khuli, sirf peeche jurti hai. Ye peeche gurday wale hisse ki hifazat karti hai, is liye is ki chot mein woh hissa bhi check karte hain.';
  }

  var THORACIC_EXTRA = {
    2: 'Doosri pasli aage sternal angle ke level par lagti hai, jahan se pasliyan ginna shuru karte hain.',
    3: 'Kandhe ki haddi ki upar wali patti (spine of scapula) aam tor par isi level ke aas paas hoti hai.',
    4: 'Seene ke aage sternal angle ka level peeche takreeban T4/T5 ke paas padta hai — counting ka mashhoor landmark.',
    5: 'Dil ki bari naliyan isi hisse ke aas paas se guzarti hain, is liye seene ke beech ka ye level ahem hai.',
    6: 'Ye seene ke beech ka hissa hai jahan pasliyan dil aur phephron ko gheray rakhti hain.',
    7: 'Kandhe ki haddi ka neeche wala kona (inferior angle) aam tor par T7 level par hota hai — surface landmark.',
    8: 'Diaphragm se guzarne wali bari vein (IVC) ka level takreeban T8 hai.',
    9: 'Sternum ki chhoti nok (xiphoid) ka level takreeban T9 hai.',
    10: 'Khaane ki naali (oesophagus) diaphragm se takreeban T10 level par guzarti hai.',
    11: 'Neeche wali floating pasliyan isi hisse ke aas paas jurti hain aur gurday wale hisse ki hifazat karti hain.'
  };

  function thoracicTip(n) {
    return 'Clinical tip: thoracic vertebra ' + n + ' se pasliyan jurti hain aur is ke andar spinal cord mehfooz rehta hai. ' + THORACIC_EXTRA[n];
  }

  // Explicit map pehle, phir pattern. Na mile to null.
  window.SA_CLINICAL_TIP_FOR = function (part, id) {
    var hit = window.SA_CLINICAL_TIPS[part + ':' + id];
    if (hit) return hit;
    var m;
    if (part === 'hand' && (m = String(id).match(/^(proximal|middle|distal)-(thumb|index|middle|ring|little)$/))) {
      if (m[1] === 'middle' && m[2] === 'thumb') return null; // anguthe ki middle haddi hoti hi nahi
      return phalanxTip(m[1], m[2]);
    }
    if (part === 'cage' && (m = String(id).match(/^rib-(\d+)$/))) {
      var n = +m[1];
      if (n >= 8 && n <= 12) return ribTip(n);
      return null;
    }
    if (part === 'cage' && (m = String(id).match(/^thoracic-(\d+)$/))) {
      var tn = +m[1];
      if (tn >= 2 && tn <= 11) return thoracicTip(tn);
      return null;
    }
    return null;
  };
})();
