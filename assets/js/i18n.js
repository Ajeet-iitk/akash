/* ═══════════════════════════════════════════════════════════════
   AKASH — language layer
   Three tongues for one sky: English, हिन्दी, Hinglish.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const LEVELS = {
    en: [
      { name: "First Light", poem: "Every light begins as a wish that refused to go out." },
      { name: "Twin Moons", poem: "Two moons, one pull. Learn to lean into the space between." },
      { name: "The Weaver", poem: "The sky is a loom. You are the thread that forgot its shape." },
      { name: "Eclipse", poem: "Even the moon must disappear to become whole again." },
      { name: "Riptide", poem: "Do not fight the current. Become the reason it turns." },
      { name: "The Loom", poem: "Four corners, one pattern. The pattern is you." },
      { name: "Black Sun", poem: "Some light can only be seen by circling the dark." },
      { name: "Falling Sky", poem: "When the sky falls, catch it with your quiet." },
      { name: "Ascent", poem: "You were never the star. You were the space between." },
      { name: "The Spiral", poem: "Every orbit is a sentence the dark keeps rewriting." },
      { name: "Event Horizon", poem: "At the edge, time forgets your name. Keep moving." },
      { name: "The Last Light", poem: "Everything you gathered becomes the sky you leave behind." },
      { name: "The Ninth", poem: "The ninth light has no name. It only has you." }
    ],
    hi: [
      { name: "पहला प्रकाश", poem: "हर प्रकाश एक ऐसी इच्छा है जो बुझने से इंकार कर गई।" },
      { name: "जुड़वाँ चाँद", poem: "दो चाँद, एक खिंचाव। बीच के खालीपन में झुकना सीखो।" },
      { name: "बुनकर", poem: "आकाश एक करघा है। तुम वह धागा हो जो अपनी शक्ल भूल गया।" },
      { name: "ग्रहण", poem: "पूरा होने के लिए चाँद को भी गायब होना पड़ता है।" },
      { name: "ज्वार", poem: "धारा से मत लड़ो। उसके मुड़ने की वजह बनो।" },
      { name: "करघा", poem: "चार कोने, एक बुनावट। वह बुनावट तुम हो।" },
      { name: "काला सूर्य", poem: "कुछ प्रकाश अंधकार का चक्कर लगाकर ही दिखता है।" },
      { name: "गिरता आकाश", poem: "जब आकाश गिरे, उसे अपनी शांति से थाम लो।" },
      { name: "आरोहण", poem: "तुम कभी तारा नहीं थे। तुम बीच का आकाश थे।" },
      { name: "भँवर", poem: "हर कक्षा एक वाक्य है जिसे अंधकार फिर से लिखता रहता है।" },
      { name: "घटना क्षितिज", poem: "किनारे पर समय तुम्हारा नाम भूल जाता है। चलते रहो।" },
      { name: "अंतिम प्रकाश", poem: "जो कुछ तुमने समेटा, वही आकाश बन जाता है जो तुम पीछे छोड़ते हो।" },
      { name: "नवाँ", poem: "नौवें प्रकाश का कोई नाम नहीं। उसके पास सिर्फ़ तुम हो।" }
    ],
    hg: [
      { name: "Pehla Noor", poem: "Har roshni ek aisi wish hai jo bujhne se mana kar gayi." },
      { name: "Do Chaand", poem: "Do chaand, ek khinchav. Beech ke khaali pan mein jhukna seekh." },
      { name: "Bunkar", poem: "Aakash ek kargha hai. Tu woh dhaaga hai jo apni shakal bhool gaya." },
      { name: "Grahan", poem: "Poora hone ke liye chaand ko bhi gayab hona padta hai." },
      { name: "Jwaar", poem: "Current se mat lad. Uske mudne ki wajah ban." },
      { name: "Kargha", poem: "Chaar kone, ek bunawat. Woh bunawat tu hai." },
      { name: "Kaala Sooraj", poem: "Kuch roshni andhkar ka chakkar lagakar hi dikhti hai." },
      { name: "Girta Aakash", poem: "Jab aakash gire, usse apni shaanti se thaam le." },
      { name: "Aarohan", poem: "Tu kabhi star nahi tha. Tu beech ka aakash tha." },
      { name: "Bhanwar", poem: "Har orbit ek line hai jise andhkar dobara likhta rehta hai." },
      { name: "Event Horizon", poem: "Kinare pe waqt tera naam bhool jata hai. Chalte reh." },
      { name: "Aakhri Noor", poem: "Jo bhi tu uthaya, wahi sky ban jata hai jo tu peeche chhodta hai." },
      { name: "Nauvaan", poem: "Nauve roshni ka koi naam nahi. Uske paas sirf tu hai." }
    ]
  };

  const SECRETS = {
    en: [
      ["konami", "The Void Code", "↑ ↑ ↓ ↓ ← → ← → B A — the oldest spell."],
      ["spoken", "The True Name", "Type the sky's own name, anywhere."],
      ["wish", "A Wish", "A star falls through the hero's sky. Catch it."],
      ["quiet", "The Quiet", "Do nothing. For a long, long while."],
      ["weaver", "The Weaver's Room", "Tap the little star inside the logo — seven times."],
      ["om", "The First Sound", "ॐ — somewhere in the credits."],
      ["untouched", "Untouched", "Write a constellation without a single wound."],
      ["ninth", "The Ninth Constellation", "Five quiet stars do not belong in your sky. Find them all."],
      ["rainbow", "Chromatic Drift", "Three fingers on a touchscreen. Or say the word."],
      ["foundation", "The Foundation", "Tap the footer star three times."],
      ["machine", "A Whisper in the Machine", "Open the console. Listen."],
      ["whole", "The Whole Sky", "Finish all twelve constellations."],
      ["fleet", "The Silent Fleet", "Something long and silver crosses the sky. Touch it."]
    ],
    hi: [
      ["konami", "वॉयड कोड", "↑ ↑ ↓ ↓ ← → ← → B A — सबसे पुराना मंत्र।"],
      ["spoken", "सच्चा नाम", "आकाश का अपना नाम टाइप करो — कहीं भी।"],
      ["wish", "एक इच्छा", "हीरो के आकाश से एक तारा गिरता है। उसे पकड़ो।"],
      ["quiet", "मौन", "कुछ मत करो। बहुत, बहुत देर तक।"],
      ["weaver", "बुनकर का कक्ष", "लोगो के अंदर वाले छोटे तारे को सात बार दबाओ।"],
      ["om", "पहली ध्वनि", "ॐ — श्रेय में कहीं।"],
      ["untouched", "अछूता", "बिना एक भी चोट के तारामंडल लिखो।"],
      ["ninth", "नवाँ तारामंडल", "पाँच ख़ामोश तारे तुम्हारे आकाश के नहीं हैं। सबको ढूँढो।"],
      ["rainbow", "रंगीन बहाव", "टचस्क्रीन पर तीन उँगलियाँ। या शब्द कहो।"],
      ["foundation", "नींव", "फ़ुटर के तारे को तीन बार दबाओ।"],
      ["machine", "मशीन में एक फुसफुसाहट", "कंसोल खोलो। सुनो।"],
      ["whole", "पूरा आकाश", "सभी बारह तारामंडल पूरे करो।"],
      ["fleet", "ख़ामोश बेड़ा", "कुछ लंबा और चाँदी जैसा आकाश पार करता है। उसे छुओ।"]
    ],
    hg: [
      ["konami", "Void Code", "↑ ↑ ↓ ↓ ← → ← → B A — sabse purana spell."],
      ["spoken", "Asli Naam", "Aakash ka apna naam type kar — kahin bhi."],
      ["wish", "Ek Wish", "Hero ke sky se ek star girta hai. Usko pakad."],
      ["quiet", "Shaant", "Kuch mat kar. Bahut, bahut der tak."],
      ["weaver", "Bunkar ka Room", "Logo ke andar wale chhote star ko saat baar tap kar."],
      ["om", "Pehli Dhwani", "ॐ — credits mein kahin."],
      ["untouched", "Untouched", "Bina ek bhi chot ke constellation likh."],
      ["ninth", "Nauva Taremandal", "Paanch khamosh stars tere sky ke nahi hain. Sabko dhoondh."],
      ["rainbow", "Rangeen Bahav", "Touchscreen pe teen fingers. Ya word bol."],
      ["foundation", "Neenv", "Footer star ko teen baar tap kar."],
      ["machine", "Machine mein Fusfusahat", "Console khol. Sun."],
      ["whole", "Poora Aakash", "Saare baarah constellations finish kar."],
      ["fleet", "Khamosh Beda", "Kuch lamba aur chaandi jaisa sky paar karta hai. Usko touch kar."]
    ]
  };

  const S = {
    en: {
      "nav.play": "Play", "nav.explore": "Explore", "nav.sky": "Your Sky", "nav.secrets": "Secrets", "nav.about": "About",
      "menu.language": "Language",

      "hero.kicker": "A game about the space between",
      "hero.lead": "You cannot move the light. You can only bend the space around it.",
      "hero.body": "A small drifter falls forever through a sky that remembers. Fold gravity with your hand, gather the lost motes, and draw a constellation of your own.",
      "hero.cta": "Begin the Drift", "hero.how": "How to play",
      "hero.stat1": "constellations", "hero.stat2": "secrets", "hero.stat3": "skies",
      "hero.scroll": "scroll to fall", "hero.tip": "bend the void",

      "play.eyebrow": "01 — The Drift", "play.heading": "Bend the void.",
      "play.sub": "Hold anywhere to fold gravity. The drifter is not yours to command — only the space around it.",
      "hud.level": "Level", "hud.energy": "ENERGY",
      "mode.story": "Story", "mode.zen": "Zen", "mode.void": "Void",
      "play.hint1": "to bend", "play.hint2": "to recharge", "play.hint3": "to pause",
      "play.notech": "no downloads · runs on starlight",

      "explore.eyebrow": "02 — Explore", "explore.heading": "Everything here is a star.",
      "explore.sub": "Six stars hold this whole sky together. Touch one to see what it carries.",
      "explore.n1": "Play", "explore.n2": "Your Sky", "explore.n3": "Secrets",
      "explore.n4": "Sound", "explore.n5": "Languages", "explore.n6": "Modes",
      "explore.d1": "A gravitational game of patience. Bend space, gather light, keep the sky.",
      "explore.d2": "Every constellation you finish is drawn here forever. Your own private dome.",
      "explore.d3": "Thirteen hidden things. Konami, wishes, whispers, and a room behind the logo.",
      "explore.d4": "A living score generated in your browser. No audio files. Every note is maths.",
      "explore.d5": "English, हिन्दी and Hinglish — the whole sky changes tongue.",
      "explore.d6": "Story, Zen, and a Void that only opens for those who know the old spell.",
      "explore.readout": "Touch a star to read it.",
      "whisper.hold": "Hold anywhere. The space will bend.",
      "whisper.gate": "The gate opens. Find it.",
      "whisper.locked": "The gate is still closed. Gather the rest.",
      "whisper.quiet": "You stopped. The sky kept breathing.",
      "whisper.idle": "The sky is patient. It can wait longer than you.",
      "whisper.zen": "No end. No rifts. Just this.",
      "whisper.fleet": "A silent fleet crosses the dark. You were not alone.",
      "secret.foundNote": "Kept in your sky.",

      "sky.eyebrow": "03 — Your Sky", "sky.heading": "The sky remembers.",
      "sky.sub": "Every constellation you finish is drawn here, permanently, on this device. It is yours.",
      "sky.empty": "The dome is empty. The first light is waiting.",
      "sky.panelK": "CONSTELLATION", "sky.none": "Nothing written yet",
      "sky.noneSub": "Finish a level and its stars will stay here forever.",
      "sky.of": "of", "sky.written": "written", "sky.reset": "Forget this sky",
      "sky.rating": "rating", "sky.time": "best time", "sky.motes": "motes",
      "sky.locked": "The stars are still cold.",

      "secrets.eyebrow": "04 — Secrets", "secrets.heading": "Thirteen secrets hide in this sky.",
      "secrets.sub": "Some are keys. Some are wishes. Some are only found when you stop trying.",
      "secrets.hints": "Whisper a hint",

      "about.eyebrow": "05 — About", "about.heading": "Made of light and maths.",
      "about.big": "AKASH is a small, hand-built universe. There are no images, no libraries and no shortcuts — every nebula, every chime and every star is drawn by code at runtime.",
      "about.p1": "The idea is simple: you never touch the little light. You bend the emptiness around it. Most games hand you a character; this one hands you the space between.",
      "about.p2": "Finish a level and its constellation is written into your sky, saved on your device. Finish all twelve and the sky belongs to you.",
      "about.source": "Read the source on GitHub", "about.credits": "Credits & the quiet room",
      "about.quote": "“You were never the star. You were the space between.”",
      "about.f1k": "Build", "about.f2k": "Made in", "about.f3k": "By",
      "about.note": "Best with headphones. Play in the dark.",

      "footer.tag": "Hand-built with canvas, WebAudio & stubborn wonder.",
      "footer.note": "No libraries. No images. Every star is code.",
      "footer.music": "Music", "footer.musicOn": "on", "footer.musicOff": "off",
      "mix.title": "The sound of the sky", "mix.music": "Music", "mix.sfx": "Effects",
      "mix.master": "All sound", "mix.hint": "M to mute",

      "ov.levelOf": "Constellation {n} of 12", "ov.drift": "Drift", "ov.back": "Back",
      "ov.next": "Next constellation", "ov.retry": "Try again", "ov.resume": "Resume",
      "ov.restart": "Restart", "ov.quit": "Leave the drift", "ov.sky": "See your sky",
      "ov.startHint": "Hold anywhere to bend gravity. Gather every mote. The gate will open.",
      "ov.pauseK": "Paused", "ov.pauseT": "Stillness", "ov.pauseP": "Even the sky holds its breath.",
      "ov.doneK": "Constellation written", "ov.doneP": "The sky remembers. It is yours now.",
      "ov.failK": "The dark took you", "ov.failT": "Not yet.", "ov.failP": "The sky does not judge. It waits.",
      "ov.finalK": "The whole sky", "ov.finalT": "You are the space between.",
      "ov.finalP": "Twelve constellations. One quiet hand. The sky is yours.",
      "ov.perfect": "PERFECT · UNTOUCHED",
      "stat.time": "TIME", "stat.motes": "MOTES", "stat.sparks": "SPARKS", "stat.rating": "RATING",
      "stat.constellations": "CONSTELLATIONS", "stat.secrets": "SECRETS",
      "hud.sky": "YOUR SKY", "ov.meta": "PAR {s}s · {n} MOTES", "ov.twoSparks": "2 SPARKS",
      "ov.gate": "The gate opens.", "ov.zenK": "Endless", "ov.zenT": "Zen drift",
      "ov.zenP": "No rifts. No end. Just light and the space you make for it.",
      "ov.voidK": "Dangerous", "ov.voidT": "Void drift",
      "ov.voidP": "Faster light. Hungrier dark. The spell holds the door open.",
      "ov.zenScore": "Motes gathered", "ov.zenQuit": "Wake up",
      "ov.again": "Again", "ov.nine": "The Ninth",

      "mode.locked": "This sky is still closed.",
      "toast.secret": "Secret found", "toast.unlock": "Unlocked", "toast.wish": "Wish granted",
      "toast.saved": "Sky saved", "toast.reset": "The sky is blank again",
      "toast.resetAsk": "Forget every constellation?",
      "toast.zen": "Zen drift is open", "toast.void": "Void drift is open",
      "toast.ninth": "The Ninth is open",
      "toast.rainbow": "Chromatic drift",
      "toast.welcome": "Sound on. Hold anywhere.",
      "toast.copy": "Link copied to the sky",

      "how.kicker": "The only rule", "how.title": "How to bend a sky",
      "how.r1t": "Hold anywhere", "how.r1p": "A gravity well blooms beneath your hand. The drifter is pulled toward it — gently at first, then hard.",
      "how.r2t": "Release to recharge", "how.r2p": "Your energy returns. Coast. Slingshot around stars. Do not chase the light — lead it.",
      "how.r3t": "Gather the motes", "how.r3p": "Every mote you touch draws a line in the constellation. Collect them all and the gate opens.",
      "how.r4t": "Avoid the rifts", "how.r4p": "Three sparks per level. The dark takes one if you touch it. It does not give it back.",
      "how.note": "On a phone: hold and drag with one finger. The well appears just above your thumb.",
      "how.cta": "I am ready",

      "credits.kicker": "Made by", "credits.title": "The quiet room",
      "credits.p1": "A one-person sky. Designed, written, tuned and doubted by Ajeet Kushwaha.",
      "credits.r1": "Design, code, sound", "credits.r2": "Physics & tuning", "credits.r3": "Languages", "credits.r4": "Inspiration", "credits.r5": "Engine", "credits.r6": "Special thanks",
      "credits.v1": "Ajeet Kushwaha", "credits.v2": "many quiet evenings", "credits.v3": "English · हिन्दी · Hinglish", "credits.v4": "gravity, calligraphy, insomnia", "credits.v5": "Canvas 2D · WebGL · WebAudio", "credits.v6": "you, for falling this far",
      "credits.p2": "If you are reading this in the quiet room, you already know the sky is not above you.",
      "credits.om": "Say the first sound here: ॐ",

      "wish.kicker": "A falling star", "wish.title": "Make a wish",
      "wish.p1": "The sky heard you. Type something small and true. It will be kept here, quietly, forever.",
      "wish.ph": "a small true thing…", "wish.cta": "Send it to the sky",
      "wish.thanks": "The sky has it.", "wish.thanks2": "You have one more spark, and the Ninth constellation is open.",
      "wish.already": "You have already wished.", "wish.continue": "Continue",

      "hint.kicker": "Whispers", "hint.title": "The sky leans closer",
      "hint.p": "Three things are still hidden. Here is what the dark is willing to say:",
      "hint.none": "Nothing is hidden. You found everything. Now go and be quiet.",

      "reset.body": "Every constellation in your dome will be unwritten. Secrets stay.",

      "weaver.kicker": "Behind the logo", "weaver.title": "The Weaver's Room",
      "weaver.p1": "You found the room where the sky is measured. There is a loom here, and it is breathing.",
      "weaver.p2": "The Weaver says: a constellation is not a shape. It is a promise you make to the dark and then keep.",
      "weaver.secret": "A secret has been written into your sky.",

      "ninth.kicker": "Hidden constellation", "ninth.title": "The Ninth",
      "ninth.locked": "You need a wish, or five stars that do not belong.",

      "guide.title": "What lives in this sky",
      "guide.well.k": "Gravity well", "guide.well.d": "Hold anywhere. Space bends toward your hand and the light follows it.",
      "guide.motes.k": "Motes", "guide.motes.d": "Touch every drifting mote to draw the constellation and open the gate.",
      "guide.anchors.k": "Anchors", "guide.anchors.d": "Heavy stars. Their pull is strong and constant — slingshot past them, never through.",
      "guide.rifts.k": "Rifts", "guide.rifts.d": "Torn space. A single touch costs a spark. Some drift on their own path.",
      "guide.eclipse.k": "Eclipse", "guide.eclipse.d": "The dark moon swallows the sky. Stay out of its shadow or lose a spark.",
      "guide.wind.k": "Stellar wind", "guide.wind.d": "A current pushes the drifter. Ride it, or fight it with your well.",
      "guide.hole.k": "Black hole", "guide.hole.d": "A bottomless pull. The event horizon is death — circle wide, never close.",
      "guide.wormhole.k": "Wormhole", "guide.wormhole.d": "Two doors, one fold in space. Enter one and you leave from the other.",
      "guide.nebula.k": "Nebula", "guide.nebula.d": "Thick gas. It slows the light and hides the dark. Cross it carefully.",
      "guide.pulsar.k": "Pulsar", "guide.pulsar.d": "A spinning beam of radiation. Cross when the beam is turned away.",
      "guide.planet.k": "Dying planet", "guide.planet.d": "A cracked world with a heavy pull. Its surface is solid — do not fall in.",
      "guide.satellite.k": "Satellites", "guide.satellite.d": "Debris in orbit. Fast, small, and unforgiving. Time your pass.",
      "guide.hunter.k": "Hunters", "guide.hunter.d": "Shards that chase the light. Trap them in your well to break them.",
      "guide.hint": "Tap the ? anytime for this guide."
    },
    hi: {
      "nav.play": "खेलें", "nav.explore": "खोजें", "nav.sky": "तुम्हारा आकाश", "nav.secrets": "रहस्य", "nav.about": "परिचय",
      "menu.language": "भाषा",

      "hero.kicker": "बीच के खालीपन का एक खेल",
      "hero.lead": "तुम प्रकाश को छू नहीं सकते। तुम सिर्फ़ उसके आस-पास का आकाश मोड़ सकते हो।",
      "hero.body": "एक छोटा प्रकाश-कण उस आकाश में गिरता है जिसे याद रहता है। अपने हाथ से गुरुत्व मोड़ो, खोए कण समेटो, और अपना तारामंडल लिखो।",
      "hero.cta": "बहाव शुरू करो", "hero.how": "कैसे खेलें",
      "hero.stat1": "तारामंडल", "hero.stat2": "रहस्य", "hero.stat3": "आकाश",
      "hero.scroll": "गिरने के लिए स्क्रॉल करो", "hero.tip": "खालीपन मोड़ो",

      "play.eyebrow": "०१ — बहाव", "play.heading": "शून्य को मोड़ो।",
      "play.sub": "कहीं भी दबाए रखो और गुरुत्व मोड़ो। प्रकाश तुम्हारा नहीं है — सिर्फ़ उसके आस-पास का आकाश तुम्हारा है।",
      "hud.level": "स्तर", "hud.energy": "ऊर्जा",
      "mode.story": "कथा", "mode.zen": "ज़ेन", "mode.void": "शून्य",
      "play.hint1": "मोड़ने के लिए", "play.hint2": "फिर भरने के लिए", "play.hint3": "रुकने के लिए",
      "play.notech": "कोई डाउनलोड नहीं · सिर्फ़ तारों की रोशनी",

      "explore.eyebrow": "०२ — खोज", "explore.heading": "यहाँ सब कुछ एक तारा है।",
      "explore.sub": "छह तारे इस पूरे आकाश को थामे हैं। किसी को छूकर देखो कि उसके पास क्या है।",
      "explore.n1": "खेलें", "explore.n2": "तुम्हारा आकाश", "explore.n3": "रहस्य",
      "explore.n4": "ध्वनि", "explore.n5": "भाषाएँ", "explore.n6": "मोड",
      "explore.d1": "धैर्य का गुरुत्व-खेल। आकाश मोड़ो, प्रकाश समेटो, आकाश रख लो।",
      "explore.d2": "तुम्हारा पूरा किया हर तारामंडल यहाँ हमेशा के लिए लिखा जाता है। तुम्हारा अपना गुंबद।",
      "explore.d3": "तेरह छिपी चीज़ें। कोनामी, इच्छाएँ, फुसफुसाहटें, और लोगो के पीछे एक कमरा।",
      "explore.d4": "तुम्हारे ब्राउज़र में बनता जीवित संगीत। कोई ऑडियो फ़ाइल नहीं। हर सुर गणित है।",
      "explore.d5": "अंग्रेज़ी, हिन्दी और हिंग्लिश — पूरा आकाश अपनी भाषा बदल लेता है।",
      "explore.d6": "कथा, ज़ेन, और एक शून्य जो सिर्फ़ पुराना मंत्र जानने वालों के लिए खुलता है।",
      "explore.readout": "पढ़ने के लिए किसी तारे को छुओ।",
      "whisper.hold": "कहीं भी दबाओ। आकाश झुकेगा।",
      "whisper.gate": "फाटक खुल गया। उसे ढूँढो।",
      "whisper.locked": "फाटक अभी बंद है। बाकी कण समेटो।",
      "whisper.quiet": "तुम रुके। आकाश साँस लेता रहा।",
      "whisper.idle": "आकाश धैर्यवान है। वह तुमसे ज़्यादा इंतज़ार कर सकता है।",
      "whisper.zen": "कोई अंत नहीं। कोई दरार नहीं। सिर्फ़ यह।",
      "whisper.fleet": "एक ख़ामोश बेड़ा अंधकार पार करता है। तुम अकेले नहीं थे।",
      "secret.foundNote": "तुम्हारे आकाश में रखा है।",

      "sky.eyebrow": "०३ — तुम्हारा आकाश", "sky.heading": "आकाश याद रखता है।",
      "sky.sub": "तुम्हारा पूरा किया हर तारामंडल यहाँ, हमेशा के लिए, इसी डिवाइस पर लिखा जाता है। यह तुम्हारा है।",
      "sky.empty": "गुंबद खाली है। पहली रोशनी इंतज़ार कर रही है।",
      "sky.panelK": "तारामंडल", "sky.none": "अभी कुछ नहीं लिखा",
      "sky.noneSub": "एक स्तर पूरा करो और उसके तारे हमेशा यहाँ रहेंगे।",
      "sky.of": "में से", "sky.written": "लिखे", "sky.reset": "इस आकाश को भुला दो",
      "sky.rating": "रेटिंग", "sky.time": "सर्वश्रेष्ठ समय", "sky.motes": "कण",
      "sky.locked": "तारे अभी ठंडे हैं।",

      "secrets.eyebrow": "०४ — रहस्य", "secrets.heading": "इस आकाश में तेरह रहस्य छिपे हैं।",
      "secrets.sub": "कुछ चाबियाँ हैं। कुछ इच्छाएँ। कुछ सिर्फ़ तब मिलते हैं जब तुम ढूँढना छोड़ देते हो।",
      "secrets.hints": "एक इशारा फुसफुसाओ",

      "about.eyebrow": "०५ — परिचय", "about.heading": "प्रकाश और गणित से बना।",
      "about.big": "आकाश एक छोटा, हाथ से बना ब्रह्मांड है। कोई तस्वीर नहीं, कोई लाइब्रेरी नहीं, कोई शॉर्टकट नहीं — हर नीहारिका, हर ध्वनि और हर तारा रनटाइम पर कोड से बनता है।",
      "about.p1": "विचार सरल है: तुम छोटी सी रोशनी को कभी नहीं छूते। तुम उसके आस-पास का खालीपन मोड़ते हो। ज़्यादातर खेल तुम्हें एक पात्र देते हैं; यह तुम्हें बीच का आकाश देता है।",
      "about.p2": "एक स्तर पूरा करो और उसका तारामंडल तुम्हारे आकाश में लिखा जाता है, तुम्हारे डिवाइस पर सहेजा जाता है। सब बारह पूरे करो और आकाश तुम्हारा हो जाता है।",
      "about.source": "GitHub पर सोर्स पढ़ो", "about.credits": "श्रेय और शांत कमरा",
      "about.quote": "“तुम कभी तारा नहीं थे। तुम बीच का आकाश थे।”",
      "about.f1k": "निर्माण", "about.f2k": "बना", "about.f3k": "द्वारा",
      "about.note": "हेडफ़ोन के साथ सबसे अच्छा। अंधेरे में खेलो।",

      "footer.tag": "कैनवास, WebAudio और ज़िद्दी आश्चर्य से हाथ से बना।",
      "footer.note": "कोई लाइब्रेरी नहीं। कोई तस्वीर नहीं। हर तारा कोड है।",
      "footer.music": "संगीत", "footer.musicOn": "चालू", "footer.musicOff": "बंद",
      "mix.title": "आकाश की ध्वनि", "mix.music": "संगीत", "mix.sfx": "प्रभाव",
      "mix.master": "सारी ध्वनि", "mix.hint": "मौन के लिए M",

      "ov.levelOf": "तारामंडल {n} / 12", "ov.drift": "बहो", "ov.back": "वापस",
      "ov.next": "अगला तारामंडल", "ov.retry": "फिर कोशिश", "ov.resume": "जारी रखो",
      "ov.restart": "फिर शुरू", "ov.quit": "बहाव छोड़ो", "ov.sky": "अपना आकाश देखो",
      "ov.startHint": "कहीं भी दबाए रखो और गुरुत्व मोड़ो। हर कण समेटो। फाटक खुल जाएगा।",
      "ov.pauseK": "रुका हुआ", "ov.pauseT": "ठहराव", "ov.pauseP": "आकाश भी अपनी साँस रोकता है।",
      "ov.doneK": "तारामंडल लिखा गया", "ov.doneP": "आकाश याद रखता है। अब यह तुम्हारा है।",
      "ov.failK": "अंधकार ने तुम्हें ले लिया", "ov.failT": "अभी नहीं।", "ov.failP": "आकाश जज नहीं करता। वह इंतज़ार करता है।",
      "ov.finalK": "पूरा आकाश", "ov.finalT": "तुम बीच का आकाश हो।",
      "ov.finalP": "बारह तारामंडल। एक शांत हाथ। आकाश तुम्हारा है।",
      "ov.perfect": "पूर्ण · अछूता",
      "stat.time": "समय", "stat.motes": "कण", "stat.sparks": "चिंगारियाँ", "stat.rating": "रेटिंग",
      "stat.constellations": "तारामंडल", "stat.secrets": "रहस्य",
      "hud.sky": "तुम्हारा आकाश", "ov.meta": "पार {s}से · {n} कण", "ov.twoSparks": "2 चिंगारियाँ",
      "ov.gate": "फाटक खुलता है।", "ov.zenK": "अंतहीन", "ov.zenT": "ज़ेन बहाव",
      "ov.zenP": "कोई दरार नहीं। कोई अंत नहीं। सिर्फ़ प्रकाश और तुम्हारा बनाया खालीपन।",
      "ov.voidK": "खतरनाक", "ov.voidT": "शून्य बहाव",
      "ov.voidP": "तेज़ प्रकाश। भूखा अंधकार। मंत्र ने दरवाज़ा खोल दिया है।",
      "ov.zenScore": "समेटे कण", "ov.zenQuit": "जागो",
      "ov.again": "फिर से", "ov.nine": "नवाँ",

      "mode.locked": "यह आकाश अभी बंद है।",
      "toast.secret": "रहस्य मिला", "toast.unlock": "खुल गया", "toast.wish": "इच्छा पूरी हुई",
      "toast.saved": "आकाश सहेजा गया", "toast.reset": "आकाश फिर से खाली है",
      "toast.resetAsk": "हर तारामंडल भुला दें?",
      "toast.zen": "ज़ेन बहाव खुल गया", "toast.void": "शून्य बहाव खुल गया",
      "toast.ninth": "नवाँ खुल गया",
      "toast.rainbow": "रंगीन बहाव",
      "toast.welcome": "ध्वनि चालू। कहीं भी दबाओ।",
      "toast.copy": "आकाश का लिंक कॉपी हुआ",

      "how.kicker": "एकमात्र नियम", "how.title": "आकाश कैसे मोड़ें",
      "how.r1t": "कहीं भी दबाओ", "how.r1p": "तुम्हारे हाथ के नीचे गुरुत्व का कुआँ खिलता है। प्रकाश उसकी ओर खिंचता है — पहले धीरे, फिर ज़ोर से।",
      "how.r2t": "छोड़ो, ऊर्जा लौटेगी", "how.r2p": "साँस लो। तारों के चक्कर लगाओ। प्रकाश का पीछा मत करो — उसे रास्ता दो।",
      "how.r3t": "कण समेटो", "how.r3p": "हर कण तारामंडल में एक रेखा खींचता है। सब इकट्ठे करो और फाटक खुल जाएगा।",
      "how.r4t": "दरारों से बचो", "how.r4p": "हर स्तर में तीन चिंगारियाँ। छुआ तो अंधकार एक ले लेगा। वह लौटाता नहीं।",
      "how.note": "फ़ोन पर: एक उँगली से दबाओ और खींचो। कुआँ अँगूठे के थोड़ा ऊपर बनता है।",
      "how.cta": "मैं तैयार हूँ",

      "credits.kicker": "बनाया", "credits.title": "शांत कमरा",
      "credits.p1": "एक इंसान का आकाश। अजीत कुशवाहा द्वारा सोचा, लिखा, ट्यून किया और शक किया गया।",
      "credits.r1": "डिज़ाइन, कोड, ध्वनि", "credits.r2": "भौतिकी और ट्यूनिंग", "credits.r3": "भाषाएँ", "credits.r4": "प्रेरणा", "credits.r5": "इंजन", "credits.r6": "विशेष धन्यवाद",
      "credits.v1": "अजीत कुशवाहा", "credits.v2": "कई शांत शामें", "credits.v3": "English · हिन्दी · Hinglish", "credits.v4": "गुरुत्व, सुलेख, अनिद्रा", "credits.v5": "Canvas 2D · WebGL · WebAudio", "credits.v6": "तुम — इतनी दूर तक गिरने के लिए",
      "credits.p2": "अगर तुम यह शांत कमरे में पढ़ रहे हो, तो तुम पहले से जानते हो कि आकाश तुम्हारे ऊपर नहीं है।",
      "credits.om": "यहाँ पहली ध्वनि कहो: ॐ",

      "wish.kicker": "गिरता हुआ तारा", "wish.title": "एक इच्छा करो",
      "wish.p1": "आकाश ने सुन लिया। कुछ छोटा और सच्चा लिखो। यह यहाँ, चुपचाप, हमेशा रखा जाएगा।",
      "wish.ph": "एक छोटी सच्ची बात…", "wish.cta": "आकाश को भेज दो",
      "wish.thanks": "आकाश के पास है।", "wish.thanks2": "तुम्हारे पास एक और चिंगारी है, और नवाँ तारामंडल खुल गया है।",
      "wish.already": "तुमने पहले ही इच्छा कर ली है।", "wish.continue": "आगे बढ़ो",

      "hint.kicker": "फुसफुसाहटें", "hint.title": "आकाश थोड़ा और झुकता है",
      "hint.p": "तीन चीज़ें अभी छिपी हैं। अंधकार इतना ही कहने को तैयार है:",
      "hint.none": "कुछ छिपा नहीं है। तुमने सब पा लिया। अब चुप हो जाओ।",

      "reset.body": "तुम्हारे गुंबद का हर तारामंडल मिट जाएगा। रहस्य रहेंगे।",

      "weaver.kicker": "लोगो के पीछे", "weaver.title": "बुनकर का कक्ष",
      "weaver.p1": "तुमने वह कमरा ढूँढ लिया जहाँ आकाश नापा जाता है। यहाँ एक करघा है, और वह साँस ले रहा है।",
      "weaver.p2": "बुनकर कहता है: तारामंडल कोई आकृति नहीं, अंधकार से किया गया वादा है — जिसे तुम निभाते हो।",
      "weaver.secret": "तुम्हारे आकाश में एक रहस्य लिखा गया है।",

      "ninth.kicker": "छिपा तारामंडल", "ninth.title": "नवाँ",
      "ninth.locked": "तुम्हें एक इच्छा चाहिए, या पाँच तारे जो यहाँ के नहीं हैं।",

      "guide.title": "इस आकाश में क्या रहता है",
      "guide.well.k": "गुरुत्व कुआँ", "guide.well.d": "कहीं भी दबाओ। अंतरिक्ष तुम्हारे हाथ की ओर झुकता है और प्रकाश उसका पीछा करता है।",
      "guide.motes.k": "कण", "guide.motes.d": "हर बहते कण को छुओ ताकि तारामंडल बने और फाटक खुले।",
      "guide.anchors.k": "लंगर", "guide.anchors.d": "भारी तारे। उनका खिंचाव तेज़ और स्थिर है — उनके पास से गुज़रो, अंदर नहीं।",
      "guide.rifts.k": "दरारें", "guide.rifts.d": "फटा हुआ अंतरिक्ष। एक स्पर्श एक चिंगारी लेता है। कुछ अपने रास्ते चलती हैं।",
      "guide.eclipse.k": "ग्रहण", "guide.eclipse.d": "काला चाँद आकाश को निगल लेता है। उसकी छाया से बाहर रहो वरना चिंगारी जाएगी।",
      "guide.wind.k": "तारकीय हवा", "guide.wind.d": "एक धारा ड्रिफ्टर को धकेलती है। उस पर सवार हो, या अपने कुएँ से लड़ो।",
      "guide.hole.k": "काला छिद्र", "guide.hole.d": "अथाह खिंचाव। घटना क्षितिज मृत्यु है — दूर से घूमो, कभी पास मत आओ।",
      "guide.wormhole.k": "वर्महोल", "guide.wormhole.d": "दो दरवाज़े, अंतरिक्ष में एक मोड़। एक में जाओ, दूसरे से निकलो।",
      "guide.nebula.k": "नीहारिका", "guide.nebula.d": "गाढ़ी गैस। यह प्रकाश को धीमा करती है और अंधकार छिपाती है। सावधानी से पार करो।",
      "guide.pulsar.k": "पल्सर", "guide.pulsar.d": "घूमती विकिरण की किरण। जब किरण दूसरी ओर हो तभी पार करो।",
      "guide.planet.k": "मरता ग्रह", "guide.planet.d": "दरारों वाली भारी दुनिया। इसकी सतह ठोस है — इसमें मत गिरो।",
      "guide.satellite.k": "उपग्रह", "guide.satellite.d": "कक्षा में मलबा। तेज़, छोटा और बेरहम। अपना समय चुनो।",
      "guide.hunter.k": "शिकारी", "guide.hunter.d": "प्रकाश का पीछा करने वाले टुकड़े। उन्हें अपने कुएँ में फँसाकर तोड़ो।",
      "guide.hint": "इस गाइड के लिए कभी भी ? दबाओ।"
    },
    hg: {
      "nav.play": "Khelo", "nav.explore": "Explore", "nav.sky": "Tera Sky", "nav.secrets": "Secrets", "nav.about": "About",
      "menu.language": "Bhasha",

      "hero.kicker": "Beech ke khaali pan ka ek game",
      "hero.lead": "Tu light ko chhoo nahi sakta. Tu sirf uske aas-paas ka space mod sakta hai.",
      "hero.body": "Ek chhota drifter us sky mein girta hai jo yaad rakhta hai. Haath se gravity mod, kho gaye motes utha, aur apna constellation likh.",
      "hero.cta": "Drift shuru kar", "hero.how": "Kaise khelna hai",
      "hero.stat1": "constellations", "hero.stat2": "secrets", "hero.stat3": "skies",
      "hero.scroll": "girne ke liye scroll kar", "hero.tip": "void ko mod",

      "play.eyebrow": "01 — The Drift", "play.heading": "Void ko mod.",
      "play.sub": "Kahin bhi hold kar aur gravity mod. Drifter tera nahi hai — sirf uske aas-paas ka space tera hai.",
      "hud.level": "Level", "hud.energy": "ENERGY",
      "mode.story": "Story", "mode.zen": "Zen", "mode.void": "Void",
      "play.hint1": "modne ke liye", "play.hint2": "recharge ke liye", "play.hint3": "pause ke liye",
      "play.notech": "koi download nahi · sirf starlight pe chalta hai",

      "explore.eyebrow": "02 — Explore", "explore.heading": "Yahan sab kuch ek star hai.",
      "explore.sub": "Chhe stars is poore sky ko thaame hue hain. Kisi ko touch karke dekh uske paas kya hai.",
      "explore.n1": "Play", "explore.n2": "Tera Sky", "explore.n3": "Secrets",
      "explore.n4": "Sound", "explore.n5": "Languages", "explore.n6": "Modes",
      "explore.d1": "Patience ka gravity game. Space mod, light utha, sky rakh le.",
      "explore.d2": "Jo constellation tu finish karega, yahan hamesha ke liye likha jayega. Tera apna dome.",
      "explore.d3": "Terah chhupi cheezein. Konami, wishes, whispers, aur logo ke peeche ek room.",
      "explore.d4": "Tere browser mein banta live score. Koi audio file nahi. Har note maths hai.",
      "explore.d5": "English, Hindi aur Hinglish — poora sky apni bhasha badal leta hai.",
      "explore.d6": "Story, Zen, aur ek Void jo sirf purana spell jaanne walon ke liye khulta hai.",
      "explore.readout": "Padhne ke liye kisi star ko touch kar.",
      "whisper.hold": "Kahin bhi hold kar. Space jhukega.",
      "whisper.gate": "Gate khul gaya. Usko dhoondh.",
      "whisper.locked": "Gate abhi band hai. Baaki motes utha.",
      "whisper.quiet": "Tu ruka. Sky saans leta raha.",
      "whisper.idle": "Sky patient hai. Woh tujhse zyada wait kar sakta hai.",
      "whisper.zen": "Koi end nahi. Koi rift nahi. Sirf yeh.",
      "whisper.fleet": "Ek khamosh beda andhkar paar karta hai. Tu akela nahi tha.",
      "secret.foundNote": "Tere sky mein rakha hai.",

      "sky.eyebrow": "03 — Tera Sky", "sky.heading": "Sky yaad rakhta hai.",
      "sky.sub": "Jo constellation tu finish karega woh yahan, hamesha ke liye, isi device pe likha jayega. Yeh tera hai.",
      "sky.empty": "Dome khaali hai. Pehli roshni wait kar rahi hai.",
      "sky.panelK": "CONSTELLATION", "sky.none": "Abhi kuch nahi likha",
      "sky.noneSub": "Ek level finish kar aur uske stars hamesha yahan rahenge.",
      "sky.of": "mein se", "sky.written": "likhe", "sky.reset": "Yeh sky bhool ja",
      "sky.rating": "rating", "sky.time": "best time", "sky.motes": "motes",
      "sky.locked": "Stars abhi thande hain.",

      "secrets.eyebrow": "04 — Secrets", "secrets.heading": "Is sky mein terah secrets chhipe hain.",
      "secrets.sub": "Kuch keys hain. Kuch wishes. Kuch sirf tab milte hain jab tu dhoondhna chhod de.",
      "secrets.hints": "Ek hint phusphusa",

      "about.eyebrow": "05 — About", "about.heading": "Light aur maths se bana.",
      "about.big": "AKASH ek chhota, haath se bana universe hai. Koi images nahi, koi libraries nahi, koi shortcut nahi — har nebula, har chime aur har star runtime pe code se banta hai.",
      "about.p1": "Idea simple hai: tu us chhoti light ko kabhi touch nahi karta. Tu uske aas-paas ka khaali pan modta hai. Baaki games tujhe ek character dete hain; yeh tujhe beech ka sky deta hai.",
      "about.p2": "Ek level finish kar aur uska constellation tere sky mein likha jata hai, tere device pe save hota hai. Saare baarah finish kar aur sky tera ho jata hai.",
      "about.source": "GitHub pe source padh", "about.credits": "Credits aur shaant room",
      "about.quote": "“Tu kabhi star nahi tha. Tu beech ka aakash tha.”",
      "about.f1k": "Build", "about.f2k": "Bana", "about.f3k": "By",
      "about.note": "Headphones ke saath best. Andhere mein khelo.",

      "footer.tag": "Canvas, WebAudio aur ziddu wonder se haath se bana.",
      "footer.note": "Koi libraries nahi. Koi images nahi. Har star code hai.",
      "footer.music": "Music", "footer.musicOn": "on", "footer.musicOff": "off",
      "mix.title": "Sky ki dhwani", "mix.music": "Music", "mix.sfx": "Effects",
      "mix.master": "Saari dhwani", "mix.hint": "Mute ke liye M",

      "ov.levelOf": "Constellation {n} / 12", "ov.drift": "Drift", "ov.back": "Wapas",
      "ov.next": "Agla constellation", "ov.retry": "Phir try kar", "ov.resume": "Resume",
      "ov.restart": "Restart", "ov.quit": "Drift chhod", "ov.sky": "Apna sky dekh",
      "ov.startHint": "Kahin bhi hold kar aur gravity mod. Har mote utha. Gate khul jayega.",
      "ov.pauseK": "Ruka hua", "ov.pauseT": "Stillness", "ov.pauseP": "Sky bhi apni saans rokta hai.",
      "ov.doneK": "Constellation likha gaya", "ov.doneP": "Sky yaad rakhta hai. Ab yeh tera hai.",
      "ov.failK": "Andhkar ne tujhe le liya", "ov.failT": "Abhi nahi.", "ov.failP": "Sky judge nahi karta. Woh wait karta hai.",
      "ov.finalK": "Poora sky", "ov.finalT": "Tu beech ka aakash hai.",
      "ov.finalP": "Baarah constellations. Ek shaant haath. Sky tera hai.",
      "ov.perfect": "PERFECT · UNTOUCHED",
      "stat.time": "TIME", "stat.motes": "MOTES", "stat.sparks": "SPARKS", "stat.rating": "RATING",
      "stat.constellations": "Constellations", "stat.secrets": "Secrets",
      "hud.sky": "Tera Aakash", "ov.meta": "Par {s}s · {n} motes", "ov.twoSparks": "2 sparks",
      "ov.gate": "Gate khul raha hai.", "ov.zenK": "Endless", "ov.zenT": "Zen drift",
      "ov.zenP": "Koi rift nahi. Koi end nahi. Sirf light aur tera banaya space.",
      "ov.voidK": "Dangerous", "ov.voidT": "Void drift",
      "ov.voidP": "Tez light. Bhookha andhkar. Spell ne darwaza khol diya hai.",
      "ov.zenScore": "Motes uthaye", "ov.zenQuit": "Uth ja",
      "ov.again": "Phir se", "ov.nine": "Nauvaan",

      "mode.locked": "Yeh sky abhi band hai.",
      "toast.secret": "Secret mila", "toast.unlock": "Unlocked", "toast.wish": "Wish poori hui",
      "toast.saved": "Sky save ho gaya", "toast.reset": "Sky phir se khaali hai",
      "toast.resetAsk": "Saare constellations bhool jaayein?",
      "toast.zen": "Zen drift khul gaya", "toast.void": "Void drift khul gaya",
      "toast.ninth": "Nauvaan khul gaya",
      "toast.rainbow": "Chromatic drift",
      "toast.welcome": "Sound on. Kahin bhi hold kar.",
      "toast.copy": "Sky ka link copy ho gaya",

      "how.kicker": "The only rule", "how.title": "Sky ko kaise modna hai",
      "how.r1t": "Kahin bhi hold kar", "how.r1p": "Tere haath ke neeche gravity ka kuwan khilta hai. Drifter us taraf khinchta hai — pehle halka, phir zor se.",
      "how.r2t": "Chhod de, energy wapas aayegi", "how.r2p": "Saans le. Stars ke chakkar laga. Light ka peecha mat kar — usse raasta de.",
      "how.r3t": "Motes utha", "how.r3p": "Har mote constellation mein ek line kheenchta hai. Saare utha aur gate khul jayega.",
      "how.r4t": "Rifts se bach", "how.r4p": "Har level mein teen sparks. Chhua toh andhkar ek le lega. Wapas nahi karta.",
      "how.note": "Phone pe: ek ungli se hold karke drag kar. Kuwan thumb ke thoda upar banta hai.",
      "how.cta": "Main ready hoon",

      "credits.kicker": "Banaya", "credits.title": "Shaant room",
      "credits.p1": "Ek insaan ka sky. Ajeet Kushwaha ne socha, likha, tune kiya aur doubt kiya.",
      "credits.r1": "Design, code, sound", "credits.r2": "Physics aur tuning", "credits.r3": "Languages", "credits.r4": "Inspiration", "credits.r5": "Engine", "credits.r6": "Special thanks",
      "credits.v1": "Ajeet Kushwaha", "credits.v2": "kai shaant shaamein", "credits.v3": "English · हिन्दी · Hinglish", "credits.v4": "gravity, calligraphy, neend kam", "credits.v5": "Canvas 2D · WebGL · WebAudio", "credits.v6": "tu — itni door tak girne ke liye",
      "credits.p2": "Agar tu yeh shaant room mein padh raha hai, toh tu already jaanta hai ki sky tere upar nahi hai.",
      "credits.om": "Yahan pehli dhwani bol: ॐ",

      "wish.kicker": "Girta hua star", "wish.title": "Ek wish kar",
      "wish.p1": "Sky ne sun liya. Kuch chhota aur sach likh. Yeh yahan, chupchaap, hamesha rakha jayega.",
      "wish.ph": "ek chhoti sachchi baat…", "wish.cta": "Sky ko bhej de",
      "wish.thanks": "Sky ke paas hai.", "wish.thanks2": "Tere paas ek aur spark hai, aur Nauvaan constellation khul gaya hai.",
      "wish.already": "Tu pehle hi wish kar chuka hai.", "wish.continue": "Chal aage",

      "hint.kicker": "Whispers", "hint.title": "Sky thoda aur jhukta hai",
      "hint.p": "Teen cheezein abhi chhupi hain. Andhkar itna hi kehne ko ready hai:",
      "hint.none": "Kuch chhupa nahi hai. Tu sab paa gaya. Ab chup ho ja.",

      "reset.body": "Tere dome ka har constellation mit jayega. Secrets rahenge.",

      "weaver.kicker": "Logo ke peeche", "weaver.title": "Bunkar ka Room",
      "weaver.p1": "Tu woh room dhoondh liya jahan sky naapa jata hai. Yahan ek kargha hai, aur woh saans le raha hai.",
      "weaver.p2": "Bunkar kehta hai: constellation koi shape nahi, andhkar se kiya gaya promise hai — jise tu nibhata hai.",
      "weaver.secret": "Tere sky mein ek secret likha gaya hai.",

      "ninth.kicker": "Chhupa constellation", "ninth.title": "Nauvaan",
      "ninth.locked": "Tujhe ek wish chahiye, ya paanch stars jo yahan ke nahi hain.",

      "guide.title": "Is sky mein kya rehta hai",
      "guide.well.k": "Gravity kuwan", "guide.well.d": "Kahin bhi hold kar. Space tere haath ki taraf jhukta hai aur light uske peeche aati hai.",
      "guide.motes.k": "Motes", "guide.motes.d": "Har behta mote ko touch kar taaki constellation bane aur gate khule.",
      "guide.anchors.k": "Anchors", "guide.anchors.d": "Bhaari stars. Unka khinchav tez aur constant hai — unke paas se guzar, andar nahi.",
      "guide.rifts.k": "Rifts", "guide.rifts.d": "Phata hua space. Ek touch ek spark leta hai. Kuch apne raaste chalti hain.",
      "guide.eclipse.k": "Grahan", "guide.eclipse.d": "Kaala chaand sky ko nigal leta hai. Uski chhaya se bahar reh warna spark jayega.",
      "guide.wind.k": "Stellar wind", "guide.wind.d": "Ek current drifter ko dhakelta hai. Uspe sawaar ho, ya apne kuwan se lad.",
      "guide.hole.k": "Black hole", "guide.hole.d": "Athaah khinchav. Event horizon maut hai — door se ghoom, kabhi paas mat aa.",
      "guide.wormhole.k": "Wormhole", "guide.wormhole.d": "Do darwaze, space mein ek mod. Ek mein jaa, doosre se nikal.",
      "guide.nebula.k": "Nebula", "guide.nebula.d": "Gadhi gas. Yeh light ko dheema karti hai aur andhkar chhupati hai. Dhyan se paar kar.",
      "guide.pulsar.k": "Pulsar", "guide.pulsar.d": "Ghoomti radiation ki beam. Jab beam doosri taraf ho tabhi paar kar.",
      "guide.planet.k": "Marta grah", "guide.planet.d": "Daraaron wali bhaari duniya. Iski surface solid hai — isme mat gir.",
      "guide.satellite.k": "Satellites", "guide.satellite.d": "Orbit mein malba. Tez, chhota aur berahm. Apna time chun.",
      "guide.hunter.k": "Hunters", "guide.hunter.d": "Light ka peecha karne wale shards. Unhe apne kuwan mein phansakar tod.",
      "guide.hint": "Is guide ke liye kabhi bhi ? tap kar."
    }
  };

  const langCodes = { en: "en", hi: "hi", hg: "hi-Latn" };

  function current() {
    const l = document.documentElement.getAttribute("data-lang");
    return S[l] ? l : "en";
  }

  function t(key, vars) {
    const lang = current();
    let s = (S[lang] && S[lang][key]) || S.en[key] || key;
    if (vars) {
      for (const k in vars) s = s.replace(new RegExp("\\{" + k + "\\}", "g"), vars[k]);
    }
    return s;
  }

  function level(index) {
    const lang = current();
    const arr = LEVELS[lang] || LEVELS.en;
    return arr[index] || LEVELS.en[index] || { name: "", poem: "" };
  }

  function secrets() {
    const lang = current();
    return (SECRETS[lang] || SECRETS.en).map(([id, name, hint]) => ({ id, name, hint }));
  }

  const GUIDE_ICONS = {
    well: "◉", motes: "✦", anchors: "◍", rifts: "◌", eclipse: "◐",
    wind: "≋", hole: "●", wormhole: "◎", nebula: "❋", pulsar: "✳",
    planet: "◑", satellite: "✧", hunter: "▲"
  };

  function guide(features) {
    return (features || []).map(function (id) {
      return {
        id: id,
        icon: GUIDE_ICONS[id] || "·",
        k: t("guide." + id + ".k"),
        d: t("guide." + id + ".d")
      };
    }).filter(function (g) {
      return g.k !== "guide." + g.id + ".k";
    });
  }

  window.AKASH_I18N = { t, level, secrets, guide, current, codes: langCodes, LEVELS };
})();
