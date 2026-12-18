// Kathmandu Dash: Momo Run — Sketchfab models. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   4b. MODELS — CC-BY models from Sketchfab, converted to compact .kdm meshes
   (one merged mesh each, colours baked into the vertices). boot.js fetches the
   files before the game scripts run; any model that fails to arrive falls back
   to the hand-built version, so the game never depends on them.
   Credits: see MODEL_CREDITS (shown on the Credits screen and in README.md).
   ===================================================================== */
const MODEL_CREDITS=[
  {id:'bus',   title:'Balaji Bus 3d model', author:'Meshmill', url:'https://sketchfab.com/3d-models/balaji-bus-3d-model-57e04a7aac6b4a62983bdf87dfa99608'},
  {id:'truck', title:'Indian Low-Poly Truck | 3D Game Asset', author:'Akverse', url:'https://sketchfab.com/3d-models/indian-low-poly-truck-3d-game-asset-e6a13185a7394eb38ab0b064d25e4d59'},
  {id:'temple',title:'Muktinath Temple || Nepali Low poly Temple', author:'sudeepsingh', url:'https://sketchfab.com/3d-models/muktinath-temple-nepali-low-poly-temple-45e1699679434d7894ef18019a90c498'},
  {id:'wheel', title:'Mani Khurtu -ish Prayer Wheel', author:'Kroko.blend', url:'https://sketchfab.com/3d-models/mani-khurtu-ish-prayer-wheel-9f263c7473c042cc97d5f6426affbd87'},
  {id:'momo',  title:'Steamed Dumplings in Steamer with Chili Oil', author:'qanitaarif0207', url:'https://sketchfab.com/3d-models/steamed-dumplings-in-steamer-with-chili-oil-1d5850a0632141ecb5fdd6c4e4a1cf0b'},
  {id:'chiya', title:'Tea_stall', author:'ProfoundTray1711', url:'https://sketchfab.com/3d-models/tea-stall-35bf0cfdd2e542ac9bfcfffba57194af'},
  {id:'cart',  title:'Low Poly Street Food Cart', author:'chongdashu', url:'https://sketchfab.com/3d-models/low-poly-street-food-cart-a74ed86472c945328f3f2cf98fb26977'},
  {id:'bell',  title:'Hindu Temple Bell', author:'Rush At Games', url:'https://sketchfab.com/3d-models/hindu-temple-bell-fd30810e3fa84866b1b4f767c083ea6d'},
  {id:'raju',  ids:['raju','rajulo'], title:'Raju Sitting Talking', author:'faizalramlan', url:'https://sketchfab.com/3d-models/raju-sitting-talking-83b49c7900904966b18769a3c0f792b2'},
  {id:'topi',  title:'Nepali Dhaka Topi 3D Model', author:'Zarus.m', url:'https://sketchfab.com/3d-models/nepali-dhaka-topi-3d-model-eeeb2cda11f948ada5750906aa4aadd9'},
  {id:'monkey',title:'Monkey', author:'charles.tizon250', url:'https://sketchfab.com/3d-models/monkey-2c3a8f2cf7f94f8aac2e1785679233c6'},
  {id:'biralo_jacket',title:'Female Leather Jacket - Free Model', author:'CG StudioX', url:'https://sketchfab.com/3d-models/female-leather-jacket-free-model-1dc7708fd7bd4ea1b035f4c48dbd7868'},
  {id:'shila', title:'Majd the Girl', author:'saadajaj35', url:'https://sketchfab.com/3d-models/majd-the-girl-839a873262a544c9906f3f5799ca4648'},
  {id:'bank',  title:'State Bank Of Pakistan, Low Poly Pakistan Bank', author:'00amza', url:'https://sketchfab.com/3d-models/state-bank-of-pakistan-low-poly-pakistan-bank-b04be1f2e7ca47ecb77d9a2b0db6686c'},
  {id:'garden', title:'garden 3D FBX', author:'Solcito Kawaii 3D (solcito3D)', url:'https://sketchfab.com/3d-models/garden-3d-fbx-092fc3acf8b14bdab630b205e9ffec10'},
  {id:'stonewall', title:'Los Hitos visigothic hut', author:'PabloGdeL', url:'https://sketchfab.com/3d-models/los-hitos-visigothic-hut-a3904fa3a0fa430c9b0b787973bc61c9'},
  {id:'tex-pothole', title:'Pothole, Vale of Glamorgan', author:'Nick Russill', url:'https://sketchfab.com/3d-models/pothole-vale-of-glamorgan-ad68f9a144134deca969e6561c630a17'},
  {id:'majid', title:'Majd the Boy', author:'saadajaj35', url:'https://sketchfab.com/3d-models/majd-the-boy-3ee158cbf94a49789c4a3c3e9df78917'},
  {id:'shrine',title:'Shrine (Temple) Low Poly Photogrammetry', author:'Semantic Creation', url:'https://sketchfab.com/3d-models/shrine-temple-low-poly-photogrammetry-1f5bf7002a1341d4aa7d417f54178b8d'},
  {id:'stupa', title:'Buddhist Stupa Shrine Realistic Low Poly', author:'Semantic Creation', url:'https://sketchfab.com/3d-models/buddhist-stupa-shrine-realistic-low-poly-bf73366362cb42bba9d10fd96568741a'},
  {id:'bhairav',title:'Kala Bhairava w/ 2 LOD - Nepal Heritage', author:'3Dystopia', url:'https://sketchfab.com/3d-models/kala-bhairava-w-2-lod-nepal-heritage-3975835d31634f1ca1027aa82836aba7'},
  {id:'kastha',title:'Kasthamandap || Nepali Temple', author:'RPSMABT', url:'https://sketchfab.com/3d-models/kasthamandap-nepali-temple-f9b6e7c807a04690beb3a071236ada3f'},
  {id:'dog',   title:'Low poly doggy', author:'Joe McDowall', url:'https://sketchfab.com/3d-models/low-poly-doggy-1c8c763518ab4751bfcddf0b6a34011a'},
  {id:'hen',   title:'Handpainted rooster and hen', author:'Enkarra', url:'https://sketchfab.com/3d-models/handpainted-rooster-and-hen-34b79d3f8adb43c583d08babf3ef6dc0'},
  {id:'hiace', title:'1990 Toyota Hiace (H100)', author:'ImperialBlue3D', url:'https://sketchfab.com/3d-models/1990-toyota-hiace-h100-1764351001194f66b85c495dd8ce2d71'},
  {id:'tanker',title:'10,000L Clean Water Bowser Truck', author:'KABURA KURIA', url:'https://sketchfab.com/3d-models/10000l-clean-water-bowser-truck-dec9adee220b4bc186a07a75d83a9210'},
  {id:'scooter',title:'Old Scooter', author:'Nadia Ribitis', url:'https://sketchfab.com/3d-models/old-scooter-5e9b5072b2224ba982366490ad5f31d9'},
  {id:'maruti',title:'PS1-Style Maruti 800 - Game Ready', author:'PROJEKTSANSSTUDIOS', url:'https://sketchfab.com/3d-models/ps1-style-maruti-800-game-ready-07af5bfb6f484e3d93d97743ef04dfd0'},
  {id:'people', title:'Free Pack - Lowpoly People', author:'PolyOne Studio (polyone)', url:'https://sketchfab.com/3d-models/free-pack-lowpoly-people-6c13a4d1d04943e487313f377b4f3548'},
  {id:'biralo', title:'Catwoman', author:'DshGames', url:'https://sketchfab.com/3d-models/catwoman-8420acb5236e4da68f53fc691997f1cc'},
  {id:'discoball', title:'Animated Disco Ball - Low Poly', author:'GrafilArtwork', url:'https://sketchfab.com/3d-models/animated-disco-ball-low-poly-714f0b588bf64c0daf83ea48588ca082'},
  {id:'dancefloor', title:'Animated Dance Floor neon lights', author:'WwWuengy', url:'https://sketchfab.com/3d-models/animated-dance-floor-neon-lights-440e71d520d94dccbb397a8a7df9bb47'},
  {id:'rucksack', title:'Rucksack', author:'sudreyskr', url:'https://sketchfab.com/3d-models/rucksack-ba8cd12090ce40ca8a649cf6d8cf8096'},
  {id:'bandana', title:'Bandana Mask', author:'Tactical_Beard', url:'https://sketchfab.com/3d-models/bandana-mask-1d39e7ae6b5748acb2ffddf420893f5a'},
  {id:'shades', title:'Sunglasses', author:'Pacheco2099', url:'https://sketchfab.com/3d-models/sunglasses-2e4a9f9bc3fe4e8ab622907dae33f0f1'},
  {id:'nandi', title:'150th model - Golden Ox w/3 LOD - Nepal Heritage', author:'Dystopia', url:'https://sketchfab.com/3d-models/150th-model-golden-ox-w3-lod-nepal-heritage-7d84c5a0e4d04eba904d49a4c55a978f'},
  {id:'bmask', title:'Nepalese tribal mask', author:'Rigsters', url:'https://sketchfab.com/3d-models/nepalese-tribal-mask-916f5ac8df4849ed910d8b3f5ec455ef'},
  {id:'yetkha', title:'YETKHA BAHAL', author:'Airlift Technology (airliftnepal)', url:'https://sketchfab.com/3d-models/yetkha-bahal-dedca951739f4362b51b777d3ea826e1'},
  {id:'chorten', title:'Himalayan Stupa', author:'niraju (Niraju Tamang)', url:'https://sketchfab.com/3d-models/himalayan-stupa-558fac1fa00c43a49f131327ea7f0245'},
  {id:'baloon', title:'Balen', author:'riteshregmi06', url:'https://sketchfab.com/3d-models/balen-30ea3e80aace4a238d2a9f1b6310c163'},   // Baloon, the runner in namaste (15 Dec 2026)
  {id:'mota', title:'Rida sidi ben ali Running', author:'Rida.Sidi.Ben.Ali', url:'https://sketchfab.com/3d-models/rida-sidi-ben-ali-running-487e9e949e4a4ea3a8fd59df7e842830'},   // Mota, a scan of the author himself (public since 18 Dec 2026)
  {id:'bablue', title:'Realistic Man Actor Punching (Daya Hang Rai)', author:'Semantic Creation', url:'https://sketchfab.com/3d-models/realistic-man-actor-punching-daya-hang-rai-18f908643e6e4f8390f31b4ee6e2989a'},   // Bablue (public since 18 Dec 2026)
  {id:'guddu', title:'Fast Boy in Quill', author:'Allen.Michael', url:'https://sketchfab.com/3d-models/fast-boy-in-quill-d2850f50920e44889ada8053eef90b09'},   // Guddu, the runner on a scooter (15 Dec 2026)
  {id:'dhara', title:'daharaha', author:'riteshregmi06', url:'https://sketchfab.com/3d-models/daharaha-682ab5758f48427f9e46c6d194924627'},   // the rebuilt Dharahara on the New Road skyline (15 Dec 2026)
  {id:'stop3', title:'Soviet Bus Stop 3', author:'Beograd Studio', url:'https://sketchfab.com/3d-models/soviet-bus-stop-3-ebcbdaab6b0f4f5596f70807832b0381'},   // the micro stations' shelter (15 Dec 2026)
  {id:'cbus', title:'Australian Bus Pack! Volgren Optimus Buses LHD', author:'JoTrain The Aussie & MochaRacc', url:'https://sketchfab.com/3d-models/australian-bus-pack-volgren-optimus-buses-lhd-54e75346887f41feb7545eac2eac04f8'},   // the bus at Raniban's micro stand, repainted (15 Dec 2026)
  {id:'dogjr', ids:['dogjr','dogbh','dogbt','dogmal'], title:'low poly dog pack', author:'compost the second', lic:'CC BY-SA 4.0', url:'https://sketchfab.com/3d-models/low-poly-dog-pack-b27eaa571da14c3b93bf664fe7d950c8'},   // five breeds among the street dogs (15 Dec 2026)
  {id:'labdog', title:'dog', author:'neighbor', url:'https://sketchfab.com/3d-models/dog-e395f26615ca445ab32f01ded17ff3bf'},   // Puffy, the Labrador who runs with you (the owner's pick, 16 Dec 2026, in place of the cartoon pup)
  // the owner's downloads of 15 Dec 2026: the second puppy, the shared wardrobe, and people's own runs, jumps, dance and taunts (motion only)
  {id:'wear-labrador', title:'Dog Puppy', author:'kenchoo', url:'https://sketchfab.com/3d-models/dog-puppy-72331763040e4314b154f84348fe0957'},
  {id:'wear-field', title:'Jacket', author:'Odinkaar', url:'https://sketchfab.com/3d-models/jacket-72fb01a3d2d54f888aaa90874e134ae5'},
  {id:'wear-denim', title:'Jeans Jacket #AgisoftClothesChallenge', author:'Sircher', url:'https://sketchfab.com/3d-models/jeans-jacket-agisoftclotheschallenge-4348be24475c45dd9a5bdf6e62ba7ebc'},
  {id:'wear-baggy', title:'JNCO Twin Cannon Baggy Jeans', author:'Roman Demichev (romazu3)', url:'https://sketchfab.com/3d-models/jnco-twin-cannon-baggy-jeans-024efe9c2b4345409e3b703ab7f565fc'},
  {id:'wear-jeans', title:'Impiant89 Bottoms Pants model 2025', author:'Bengala Sanskriti', url:'https://sketchfab.com/3d-models/impiant89-bottoms-pants-model-2025-7ebcb36dca0945dcbc7cf7dd6aa273a2'},
  {id:'beanie', title:'Beanie', author:'oscarherry3d', url:'https://sketchfab.com/3d-models/beanie-3724de1e56ba4f4bb0be2ca3170e39f2'},
  {id:'beanie2', title:'Beanie Hat blend', author:'3DMe', url:'https://sketchfab.com/3d-models/beanie-hat-blend-e30da3c70495497aa9714f0f2f06b99e'},
  {id:'balaclava', title:'Balaclava Ski Mask', author:'Leandro Nicolas', url:'https://sketchfab.com/3d-models/balaclava-ski-mask-5830d02e255246789c340d89693ce6c2'},
  {id:'snapback', title:'Iranam Snapback Cap', author:'Bebe Names', url:'https://sketchfab.com/3d-models/iranam-snapback-cap-0dd82c3846b74e3dab39daa8a62b5898'},
  {id:'trail', title:"Salomon XT6 Sneaker Photo Scan", author:'Renderedbyzhai', url:'https://sketchfab.com/3d-models/salomon-xt6-sneaker-photo-scan-717a18bd58544842afbabc81523cda77'},
  {id:'whites', title:"Slipper", author:'alejandro0511gg', url:'https://sketchfab.com/3d-models/slipper-87b8c0ce11474953ae96399e10c0213d'},
  {id:'jewel', title:"Jeweled Sandal High Heels", author:'hiirusama', url:'https://sketchfab.com/3d-models/jeweled-sandal-high-heels-8d47718cacf24c578be310d1fc9a9403'},
  {id:'redheel', title:"Zapato Fosco para Ana Loc_(king) Hunyuan IA", author:'vmmaniac', url:'https://sketchfab.com/3d-models/zapato-fosco-para-ana-loc-king-hunyuan-ia-413d85a1123b407290a2963bae6efbbe'},
  {id:'paddy', title:"Leather Paddy Cap", author:'MadeByYeshe', url:'https://sketchfab.com/3d-models/leather-paddy-cap-cba3a06ebf9b4b9bb1dbc91f054856dd'},
  {id:'wear-plaid', title:"Plaid Jacket", author:'MadeByYeshe', url:'https://sketchfab.com/3d-models/plaid-jacket-1280b6926d0b4b94b6478c29d7ddbb1f'},
  {id:'wear-hoodie', title:"Female Cloth1", author:'mega3d', url:'https://sketchfab.com/3d-models/female-cloth1-c5f828cf2c52461496a058f590e26cd6'},
  {id:'wear-leopard', title:"Leopard Dress And Fur Coat", author:'GangsterKitty', url:'https://sketchfab.com/3d-models/leopard-dress-and-fur-coat-45dfb3269bbb4500b19e9bb1692e6922'},
  {id:'wear-dragon', title:"Chinese Dragon Dress", author:'GangsterKitty', url:'https://sketchfab.com/3d-models/chinese-dragon-dress-6edcfbd811584d3e8f9dc7d024c30e84'},
  {id:'wear-winter', title:"Brown Winter Coat", author:'GangsterKitty', url:'https://sketchfab.com/3d-models/brown-winter-coat-298b3b38dcdb49fda25a09cba0a87df7'},
  {id:'vans', title:'Unused Blue Vans Shoe', author:'Lassi Kaukonen', url:'https://sketchfab.com/3d-models/unused-blue-vans-shoe-96baa4684df7415ba8ba87d39bd1c2ee'},
  {id:'khukuri', title:'Nepali Khukuri Knife | 3D Model FBX', author:'ashishphantom1', url:'https://sketchfab.com/3d-models/nepali-khukuri-knife-3d-model-fbx-d88a17bdcdf341e0bfb4d149ed38187e'},
  {id:'selfie', title:'Selfie Stick', author:'Mason (evgenivetoshkin)', url:'https://sketchfab.com/3d-models/selfie-stick-4b5cf17b53f94f87a23770f6df2ec7e1'},
  {id:'move-run', title:'Rida sidi ben ali Running', author:'Rida.Sidi.Ben.Ali', url:'https://sketchfab.com/3d-models/rida-sidi-ben-ali-running-487e9e949e4a4ea3a8fd59df7e842830'},
  {id:'move-leap', title:'Donald Trump Jump', author:'Vadim Fedenko', url:'https://sketchfab.com/3d-models/donald-trump-jump-e6bf01a8787346018fa89c3e68118369'},
  {id:'move-hop', title:'Boy Jumping', author:'myzatulsarah', url:'https://sketchfab.com/3d-models/boy-jumping-7bd8d2d9821449abbd8657e053bafea8'},
  {id:'move-hiphop', title:'Slide Hip Hop Dance', author:'Roddaman555', url:'https://sketchfab.com/3d-models/slide-hip-hop-dance-9468c80c4fc34a3c8f58f31e974ee800'},
  {id:'move-taunt', title:'Taunt', author:'Mixamo (mixamo.com2023)', url:'https://sketchfab.com/3d-models/taunt-0d9dd4efec9b4add97954e6d3830a243'},
  {id:'move-gesture', title:'Taunt Gesture', author:'tumpi68', url:'https://sketchfab.com/3d-models/taunt-gesture-d403eef8a45d485e905b968cc0a1670a'},
  {id:'move-kinetix', title:'Taunt - 5 High quality emotes - Standard Pack', author:'Kinetix', url:'https://sketchfab.com/3d-models/taunt-5-high-quality-emotes-standard-pack-1d0d9727bfa34ac09a52634d09c4e83c', lic:'CC BY-NC 4.0, non-commercial use only'},   // Neener Neener, Shoulder Brush, Boxer's Pride, Cut It Out, You Can't See Me (public since 18 Dec 2026)
  {id:'singha', title:'Low Poly Portuguese Palace', author:'AlexFerrart3D', url:'https://sketchfab.com/3d-models/low-poly-portuguese-palace-1351169f217b4fd4afb948d6fee42208'},   // Singha Durbar (15 Dec 2026)
  {id:'dzong', title:'Bhutan Building 3', author:'Klasy', url:'https://sketchfab.com/3d-models/bhutan-building-3-57ae6d0656da472d901c6ee85969221d'},   // Seto Gumba and the second monastery at Boudha (15 Dec 2026)
  {id:'shikhar', title:'Hindu temple', author:'Amagi_Arts', url:'https://sketchfab.com/3d-models/hindu-temple-1b1d870fe82047578ebb5e0267974414'},   // The Narasimha temple in Patan (15 Dec 2026)
  {id:'horse', title:'Equestrian Monument Ernst II. (Coburg)', author:'DigitalSouls', url:'https://sketchfab.com/3d-models/equestrian-monument-ernst-ii-coburg-b5391bc961de4a4c8e04ef6e9509030d'},   // The bronze rider at Tundikhel (15 Dec 2026)
  {id:'masjid', title:'Mosque Low Poly', author:'endomirebus', url:'https://sketchfab.com/3d-models/mosque-low-poly-152d26c4b6a24fe8888639405b4bb948'},   // The Jame Masjid (15 Dec 2026)
  {id:'pinge', title:'Ferris wheel', author:'n0stardust', url:'https://sketchfab.com/3d-models/ferris-wheel-09cc7c3403f9487ca0af0978f4e1274e'},   // The big wheel at Bhrikuti Mandap (15 Dec 2026)
  {id:'hiti', title:'Stone Tap Fountain (Dhunge Dhara) with Algae', author:'Semantic Creation (nepalvr360)', url:'https://sketchfab.com/3d-models/stone-tap-fountain-dhunge-dhara-with-algae-38aa9a9e585d4bcd956897b472165fd0'},   // Dhungedhara in Raniban (16 Dec 2026)
  {id:'gbuddha', title:'Buddha PBR', author:'dievitacola', url:'https://sketchfab.com/3d-models/buddha-pbr-9e95d92cd35547a6828ffbcaf7a3d1f2'},   // The three golden figures of Buddha Park (15 Dec 2026)
  {id:'pavilion', title:'French Neoclassical Pavilion', author:'fowen', url:'https://sketchfab.com/3d-models/french-neoclassical-pavilion-f206cdf57ecb4017855b79f4df56c9fe'},   // The pavilion in the Garden of Dreams (15 Dec 2026)
  {id:'lion', title:'Guardian Lion', author:'CaptainObvious', url:'https://sketchfab.com/3d-models/guardian-lion-e16e5d2caa7c4d82bc0dcc50e6f592da'},   // Stone lions at temple and palace gates (15 Dec 2026)
  {id:'chaitya2', title:'Buddha Chaitya (Shrine) Photogrammetry', author:'Semantic Creation', url:'https://sketchfab.com/3d-models/buddha-chaitya-shrine-photogrammetry-69d45b35d4c146dfad42d9bda6a7b5b8'},   // Small votive stupas in courtyards (15 Dec 2026)
  {id:'ganesh', title:'Ganesha Statue', author:'Arodin', url:'https://sketchfab.com/3d-models/ganesha-statue-4b19fcb66db049a89bf8d1dd3b0c733c'},   // Ashok Binayak and the Ganesh shrines of the toles (15 Dec 2026)
  {id:'kothi', title:'Old Style Nepali House || RPSMABT', author:'RPSMABT', url:'https://sketchfab.com/3d-models/old-style-nepali-house-rpsmabt-cd6ca82d2692475dbe9696f5dd187886'},   // The old mud house in Raniban (15 Dec 2026)
  {id:'cycle', title:'Rickshaw', author:'Sahjad Gaming Studio', url:'https://sketchfab.com/3d-models/rickshaw-cf0ed3955bea45119ccacde916a6d54a'},   // Cycle rickshaws (15 Dec 2026)
  {id:'gaiya', title:'Farm Cow Animated Dairy cattle', author:'Rukh3D', url:'https://sketchfab.com/3d-models/farm-cow-animated-dairy-cattle-0e780cb5ab6d457198ded7d4e191a03e'},   // Cows in the street, with their own idles (16 Dec 2026)
  {id:'bike', title:'Pulsar 135 Ls 2', author:'e-restrepo1114', url:'https://sketchfab.com/3d-models/pulsar-135-ls-2-accbf2048c9344718791588b70d2ebf8'},   // Parked motorbikes (15 Dec 2026)
  {id:'fruit', title:'Low Poly African Market Cart–Fruit Vendor Stall', author:'KidBi-Gaming', url:'https://sketchfab.com/3d-models/low-poly-african-market-cartfruit-vendor-stall-36fd56fd2be5498faf90ee72e52fbe8f'},   // Fruit carts (15 Dec 2026)
  {id:'pigeon', title:'Low-poly pigeon', author:'TenderMeatPopsicle', url:'https://sketchfab.com/3d-models/low-poly-pigeon-1707cf074a7e45fbbf621a886b4fb74e'},   // Pigeons in the squares (15 Dec 2026)
  {id:'crow', title:'Low Poly Crow', author:'Tsar Games', url:'https://sketchfab.com/3d-models/low-poly-crow-ae4159d55561493ab5481450c094847c'},   // Crows at Ranibari (15 Dec 2026)
  {id:'atr', title:'Atr_72_-_600 Domestic Airlines', author:'Ahmed Mahdi', url:'https://sketchfab.com/3d-models/atr-72---600-domestic-airlines-7d5fc744e3fd49eb8cd3cafdab1733e5'},   // The plane coming in to land (15 Dec 2026)
  {id:'archbridge', title:'Bridge', author:'Nikolayy', url:'https://sketchfab.com/3d-models/bridge-545a57d9785443bca9b135da2e497bc0'},   // The old mossy bridge over the Bishnumati (16 Dec 2026)
  {id:'redbridge', title:'Japanese Wood Bridge', author:'btitkin95', url:'https://sketchfab.com/3d-models/japanese-wood-bridge-9d483d5e092544b38ee98abccce55249'},   // The red bridge over the fish pond (16 Dec 2026)
  {id:'plankbridge', title:'Bridge over a river', author:'ap-school', url:'https://sketchfab.com/3d-models/bridge-over-a-river-19f263cebd894d73b84169a05858312e'},   // Plank footbridges over the streams (16 Dec 2026)
  {id:'pier', title:'Old pier [Game Ready]', author:'PT34', url:'https://sketchfab.com/3d-models/old-pier-game-ready-3c21842960a74452a13609a584f38762'},   // The jetty at Taudaha (16 Dec 2026)
  {id:'villa', title:'Low Poly Vietnamese Classic House (Game-Ready)', author:'RimiChama', url:'https://sketchfab.com/3d-models/low-poly-vietnamese-classic-house-game-ready-21ace2932f17413abd18f11a79409594'},   // The yellow house by the Raniban stream (16 Dec 2026)
  {id:'steps', title:'Mediterranean Stone Staircase', author:'Stuffin3D.com', lic:'CC0', url:'https://sketchfab.com/3d-models/mediterranean-stone-staircase-eaa9dab45bd448d0905a1c25a6b0b45b'},   // Stone steps down to the rivers (16 Dec 2026)
  {id:'column', title:'Ornate column', author:'Stuffin3D.com', lic:'CC0', url:'https://sketchfab.com/3d-models/ornate-column-620831343a514e79976dce476a22fedc'},   // White columns of the Rana buildings (16 Dec 2026)
  {id:'irondoor', title:'Gate of  Verdant Iron 3D model free', author:'iGauravRajput', url:'https://sketchfab.com/3d-models/gate-of--verdant-iron-3d-model-free-4c7da711b6bf4585a3891dd33f78acb6'},   // The old arched doors of the barracks (16 Dec 2026)
  {id:'armydoor', title:'Big door - Gate', author:'YouniqueĪdeaStudio', url:'https://sketchfab.com/3d-models/big-door-gate-6154a6180f804157a8c110a1b07a2de5'},   // The steel gates of the barracks (16 Dec 2026)
  {id:'tcan', title:'Metal Trash Can 01', author:'Console Art Cybernetic', lic:'Sketchfab Standard', url:'https://sketchfab.com/3d-models/metal-trash-can-01-d961b9bfa8e94b9a98f7e64da974e949'},   // Rusty bins (16 Dec 2026)
  {id:'pallet', title:'Wooden pallet free', author:'Tosmx', lic:'Sketchfab Standard', url:'https://sketchfab.com/3d-models/wooden-pallet-free-642781721b42419b9bb1f8ad66dfa36f'},   // Pallets outside the shops (16 Dec 2026)
  {id:'paverpile', title:'Stacked Interlocking Concrete Pavers', author:'Richard O', lic:'Sketchfab Standard', url:'https://sketchfab.com/3d-models/stacked-interlocking-concrete-pavers-c92928359bfe42fb8d1b7a80a59c41f9'},   // Pavers waiting to be laid (16 Dec 2026)
  {id:'tex-retro', title:'Big retro vibe', author:'OldTÜRK34', lic:'Sketchfab Standard', url:'https://sketchfab.com/3d-models/big-retro-vibe-184f3a92ef324bf993a8f7899a2d0b75'},   // Old windows and doors, planks and rusty tin (16 Dec 2026)
  {id:'tex-river', title:'Water animation', author:'Artise1', url:'https://sketchfab.com/3d-models/water-animation-e54ff76bef854b128af8d20cf9c03729'},   // The ripples and foam of the rivers (16 Dec 2026)
  {id:'tex-pond', title:'Water wave for AR', author:'Zinaida.Kovrova', url:'https://sketchfab.com/3d-models/water-wave-for-ar-ed1507642e7e488fa0ae55528c2c1be6'},   // The ripples of the ponds (16 Dec 2026)
  {id:'move-drunk',title:'Drunk Walk (motion only)', author:'nico.chevalier', url:'https://sketchfab.com/3d-models/drunk-walk-d89b2a0777604cacbe076bb027f80296'},
  {id:'move-rumba',title:'Rumba Dancing (motion only)', author:'kiritouJert', url:'https://sketchfab.com/3d-models/rumba-dancing-sasuke-9ae039d6d29d4be09d28f6e0795a6b5f'},
  {id:'move-leopard',title:'Leopard Animation Run (motion only)', author:'GremorySaiyan', url:'https://sketchfab.com/3d-models/leopard-animation-run-5a36868106f843d4a24d87334f1550fe'},   // the street dogs' gallop (16 Dec 2026)
  {id:'shield',title:'Police Shield / RiotShield', author:'StVoronckov', url:'https://sketchfab.com/3d-models/police-shield-riotshield-b1f1546f799943e5ac303f445a677ce1'},
];
/** Props whose picture is a cell of the house sheet (tools/props.mjs). */
const MODEL_CELL={irondoor:'pdoor',steps:'psteps',paverpile:'ppaver',tcan:'pcan',pallet:'ppallet',plankbridge:'pplank'};
const MODELS={}; // id -> {geo, mat, size:Vector3}
/** KDM2: the same data as KDM1, losslessly packed smaller for gzip (tools/kdm2.py): vertices in first-use order,
 *  each attribute stored as running differences, triangle indices as varint distances back from the newest vertex. */
function decodeKDM2(buf){
  const dv=new DataView(buf), hl=dv.getUint32(4,true), h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl)));
  const n=h.n, t=h.t, B=new Uint8Array(buf); let o=8+hl; const al=()=>{o=(o+3)&~3;};
  const idx=n>65535?new Uint32Array(t*3):new Uint16Array(t*3);
  for(let k=0,hw=0;k<t*3;k++){let c=0,sh=0,b; do{b=B[o++]; c+=(b&127)*2**sh; sh+=7;}while(b&128); idx[k]=hw-c; if(c===0)hw++;}
  al();
  const u16=(comp)=>{const out=new Uint16Array(n*comp); for(let k=0;k<comp;k++){let a=0; for(let i=0;i<n;i++){a=(a+dv.getUint16(o,true))&65535; o+=2; out[i*comp+k]=a;}} al(); return out;};
  const u8=(comp)=>{const out=new Uint8Array(n*comp); for(let k=0;k<comp;k++){let a=0; for(let i=0;i<n;i++){a=(a+B[o++])&255; out[i*comp+k]=a;}} al(); return out;};
  const q=u16(3), uvq=h.uv?u16(2):null, nq=u8(3), cq=u8(3);
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);
  for(let i=0;i<n*3;i++){const k=i%3, s=q[i]>32767?q[i]-65536:q[i], m=nq[i]>127?nq[i]-256:nq[i];
    pos[i]=h.min[k]+(s+32768)/65535*(h.max[k]-h.min[k]); nor[i]=m/127; col[i]=COL8[cq[i]];}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(nor,3)); g.setAttribute('color',new THREE.BufferAttribute(col,3)); if(LINEAR){const raw=new Float32Array(cq.length); for(let i=0;i<raw.length;i++) raw[i]=cq[i]/255; g.userData.srgb=raw;}   // labels and thresholds read the file's own values
  if(uvq){const uv=new Float32Array(n*2); for(let i=0;i<n*2;i++)uv[i]=uvq[i]/65535; g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}
  g.setIndex(new THREE.BufferAttribute(idx,1));
  if(h.sk){
    g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(buf.slice(o,o+n*4)),4)); o+=n*4;
    g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(buf.slice(o,o+n*4)),4,true)); o+=n*4;
    g.userData.region=new Uint8Array(buf.slice(o,o+n));
  }
  return {g,h};
}
/** A model's vertex colours (bytes, sRGB) as floats; linear light when the linear-colour preview is on. */
const COL8=new Float32Array(256).map((_,i)=>{const c=i/255; return LINEAR?(c<0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4)):c;});
function decodeKDM(buf){
  const dv=new DataView(buf); if(dv.getUint32(0,true)===0x324d444b) return decodeKDM2(buf);   // 'KDM2'
  if(dv.getUint32(0,true)!==0x314d444b) return null; // 'KDM1'
  const hl=dv.getUint32(4,true), h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl)));
  let o=8+hl; const al=()=>{o=(o+3)&~3;}, n=h.n, t=h.t, big=n>65535;
  const idx=big?new Uint32Array(buf.slice(o,o+t*12)):new Uint16Array(buf.slice(o,o+t*6)); o+=t*(big?12:6); al();
  const q=new Int16Array(buf.slice(o,o+n*6)); o+=n*6; al();
  let uv=null; if(h.uv){const u=new Uint16Array(buf.slice(o,o+n*4)); o+=n*4; al(); uv=new Float32Array(n*2); for(let i=0;i<n*2;i++)uv[i]=u[i]/65535;}
  const nq=new Int8Array(buf.slice(o,o+n*3)); o+=n*3; al();
  const cq=new Uint8Array(buf.slice(o,o+n*3)); o+=n*3; al();
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);
  for(let i=0;i<n*3;i++){const k=i%3; pos[i]=h.min[k]+(q[i]+32768)/65535*(h.max[k]-h.min[k]); nor[i]=nq[i]/127; col[i]=COL8[cq[i]];}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(nor,3)); g.setAttribute('color',new THREE.BufferAttribute(col,3)); if(LINEAR){const raw=new Float32Array(cq.length); for(let i=0;i<raw.length;i++) raw[i]=cq[i]/255; g.userData.srgb=raw;}   // labels and thresholds read the file's own values
  if(uv) g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setIndex(new THREE.BufferAttribute(idx,1));
  if(h.sk){ // skinned character: 4 bone ids + 4 weights per vertex, then a clothing-region id per vertex
    g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(buf.slice(o,o+n*4)),4)); o+=n*4;
    g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(buf.slice(o,o+n*4)),4,true)); o+=n*4;
    g.userData.region=new Uint8Array(buf.slice(o,o+n));
  }
  return {g,h};
}
// fit: {ry, rx, len (size along z), h (height), w (width along x)}: uniform scale to the smallest fit, base at y=0, centred
function fitModel(src,fit){
  const g=src.clone();
  if(fit.rx) g.rotateX(fit.rx); if(fit.ry) g.rotateY(fit.ry);
  g.computeBoundingBox(); const b=g.boundingBox, s=new THREE.Vector3(); b.getSize(s);
  let k=Infinity; if(fit.len)k=Math.min(k,fit.len/s.z); if(fit.h)k=Math.min(k,fit.h/s.y); if(fit.w)k=Math.min(k,fit.w/s.x); if(!isFinite(k))k=1;
  g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);
  if(fit.stretch) g.scale(fit.w?fit.w/s.x:k,fit.h?fit.h/s.y:k,fit.len?fit.len/s.z:k); else g.scale(k,k,k);
  g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
const _modelGeo={};
// a fitted mesh for model id, or null when the model is not available
function modelMesh(id,fit){
  const m=MODELS[id]; if(!m) return null;
  const key=id+JSON.stringify(fit); const geo=_modelGeo[key]||(_modelGeo[key]=fitModel(m.geo,fit));
  return new THREE.Mesh(geo,m.mat);
}
// a fitted geometry (shared, do not modify), e.g. for Kit.model()
function modelGeo(id,fit){const m=MODELS[id]; if(!m) return null; const key=id+JSON.stringify(fit); return _modelGeo[key]||(_modelGeo[key]=fitModel(m.geo,fit));}
/** A model in other colours: fn gets each corner's [r,g,b] and returns the new one. Made once for each key, then shared. */
function modelPaint(id,fit,key,fn){const k=id+JSON.stringify(fit)+key; if(_modelGeo[k]) return _modelGeo[k]; const src=modelGeo(id,fit); if(!src) return null; const g=src.clone(), C=g.attributes.color.array; for(let i=0;i<C.length;i+=3){const q=fn([C[i],C[i+1],C[i+2]]); if(q){C[i]=q[0];C[i+1]=q[1];C[i+2]=q[2];}} return _modelGeo[k]=g;}
/** For modelPaint: gives everything painted in a strong red the colour hex instead, keeping its light and shade. */
const reds=hex=>{const c=new THREE.Color(hex); return ([r,g,b])=>{if(r<.06||g>r*.5||b>r*.5) return null; const s=r*2.2; return [c.r*s,c.g*s,c.b*s].map(q=>Math.min(1,q));};};
// several copies of one model merged into a single mesh (keeps uv, so it works for textured models): at = [[x,y,z,ry,scale],...]
function modelCopies(id,fit,at){
  const src=modelGeo(id,fit); if(!src) return null;
  const A=src.attributes, n=A.position.count, I=src.index, ni=I.count, N=at.length, out={};
  for(const k of ['position','normal','color','uv']) if(A[k]) out[k]=new Float32Array(n*N*A[k].itemSize);
  const idx=n*N>65535?new Uint32Array(ni*N):new Uint16Array(ni*N), v=new THREE.Vector3(), m=new THREE.Matrix4(), nm=new THREE.Matrix3();
  at.forEach(([x,y,z,ry=0,sc=1],c)=>{
    _e.set(0,ry,0); _q.setFromEuler(_e); m.compose(_v.set(x,y,z),_q,_s.set(sc,sc,sc)); nm.getNormalMatrix(m); const o=c*n;
    for(let i=0;i<n;i++){
      v.fromBufferAttribute(A.position,i).applyMatrix4(m); out.position.set([v.x,v.y,v.z],(o+i)*3);
      v.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize(); out.normal.set([v.x,v.y,v.z],(o+i)*3);
    }
    if(out.color) out.color.set(A.color.array,o*3); if(out.uv) out.uv.set(A.uv.array,o*2);
    for(let i=0;i<ni;i++) idx[c*ni+i]=I.getX(i)+o;
  });
  const g=new THREE.BufferGeometry(); for(const k in out) g.setAttribute(k,new THREE.BufferAttribute(out[k],A[k].itemSize));
  g.setIndex(new THREE.BufferAttribute(idx,1)); g.computeBoundingSphere();
  return new THREE.Mesh(g,MODELS[id].mat);
}
const BRIGHT_UP={shrine:1.8,bhairav:1.15,stupa:1.05,yetkha:1.15,chorten:1.05};
// photo-scans whose colour is baked into the vertices: the gilt Nandi is warmed to gold, the painted mask lifted out of the shade
const TINT={nandi:{c:[1.5,1.2,0.62],e:0x140c00},bmask:{c:[1.9,1.8,1.8]}};
const TEX_MAT={};
function registerModels(data){
  for(const id in data){
    try{
      const d=data[id], r=decodeKDM(d.buf); if(!r) continue;
      let mat=VC;
      if(d.img){const cut=/\.png$/.test(d.img.src), key=d.img.src;   // PNG: leaves and needles with see-through edges, cut out; models sharing a texture share one material
        mat=TEX_MAT[key]||(TEX_MAT[key]=(()=>{const tex=new THREE.Texture(d.img); tex.flipY=false; if(LINEAR) tex.encoding=THREE.sRGBEncoding; tex.needsUpdate=true;
          return new THREE.MeshLambertMaterial(cut?{vertexColors:true,map:tex,alphaTest:0.45,side:THREE.DoubleSide,emissive:new THREE.Color(0x2f3b22)}   /* no leaf is black in its own shade */:{vertexColors:true,map:tex});})());}
      if(BRIGHT_UP[id]){if(mat===VC) mat=new THREE.MeshLambertMaterial({vertexColors:true}); mat.color.setScalar(BRIGHT_UP[id]);}   // dark photo-scanned stone reads better a little lifted (own material: VC is shared)
      if(TINT[id]){const t=TINT[id]; mat=new THREE.MeshLambertMaterial({vertexColors:true,color:new THREE.Color(...t.c),emissive:t.e||0});}
      MODELS[id]={geo:r.g,mat,bones:r.h.sk||null};
      if(r.h.hide) MODELS[id].hide=Uint8Array.from(atob(r.h.hide),c=>c.charCodeAt(0));   // a garment: which of the body's points it covers, one bit each
    }catch(e){ /* keep the hand-built fallback */ }
  }
}
registerModels(window.KD_MODEL_DATA||{}); window.KD_MODEL_DATA={};
/** Second wave (see js/boot.js): fetched once the title is up, then anything already built from the hand-made
 *  fallbacks is rebuilt with the real models (refreshAfterModels in 17-flow.js). Gives up on a model after 25 s. */
let lateModelsDone=false;
function loadLateModels(){
  const ids=window.KD_LATE_IDS||[], load=window.KD_LOAD_MODEL;
  if(!ids.length||!load){lateModelsDone=true;return;}
  Promise.race([Promise.all(ids.map(load)),new Promise(ok=>setTimeout(ok,25000))]).then(()=>{
    registerModels(window.KD_MODEL_DATA||{}); window.KD_MODEL_DATA={}; lateModelsDone=true; sharperHouses();
    if(typeof refreshAfterModels==='function') refreshAfterModels();
  });
}
