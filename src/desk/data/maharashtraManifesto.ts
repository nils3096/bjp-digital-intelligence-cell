import type { DeskLocale } from "../i18n";
import type { JourneyLine } from "./bjpMaharashtraJourney";

export type ManifestoAreaId = "infra" | "welfare" | "agri" | "water";

export type ManifestoArea = {
  id: ManifestoAreaId;
  photo: string;
  pct: number;
  color: string;
  tone: "population" | "urban" | "rural" | "gsdp";
  progressNote: JourneyLine;
  promises: readonly JourneyLine[];
  delivered: JourneyLine;
  gaps: JourneyLine;
  benefit: JourneyLine;
  risk: JourneyLine;
  plan: JourneyLine;
};

function pick(line: JourneyLine, locale: DeskLocale): string {
  if (locale === "hi") return line.hi;
  if (locale === "mr") return line.mr;
  return line.en;
}

export const MANIFESTO_AREAS: readonly ManifestoArea[] = [
  {
    id: "infra",
    photo: "manifesto-infra.jpg",
    pct: 78,
    color: "#ea580c",
    tone: "population",
    progressNote: {
      en: "Flagship corridors and urban transit are delivering. Village farm tracks and the next expressway tranche are the 2026–29 gap.",
      hi: "मुख्य गलियारे और शहरी परिवहन आगे हैं। गाँवों तक फार्म ट्रैक और अगली एक्सप्रेसवे कड़ी 2026–29 का अंतर है।",
      mr: "मुख्य गल्ली आणि शहरी वाहतूक पुढे आहेत. गावांपर्यंत फार्म ट्रॅक आणि पुढील एक्सप्रेसवे हा 2026–29 चा अंतर आहे.",
    },
    promises: [
      {
        en: "5,000+ km of expressways and statewide farm tracks to 45,000 villages",
        hi: "5,000+ किमी एक्सप्रेसवे और 45,000 गाँवों तक फार्म ट्रैक",
        mr: "5,000+ किमी एक्सप्रेसवे आणि 45,000 गावांपर्यंत फार्म ट्रॅक",
      },
      {
        en: "Metro expansion in Mumbai, Pune and Nagpur; new airports and Vadhavan Port",
        hi: "मुंबई, पुणे, नागपुर मेट्रो विस्तार; नए हवाई अड्डे और वाधवन बंदरगाह",
        mr: "मुंबई, पुणे, नागपूर मेट्रो विस्तार; नवे विमानतळ आणि वाधवन बंदर",
      },
    ],
    delivered: {
      en: "Samruddhi Mahamarg (701 km) is open end-to-end (Jun 2025). Navi Mumbai airport Phase 1 and the fully underground Mumbai Metro Aqua Line were inaugurated (Oct 2025). Coastal Road / Atal Setu already in use; Vadhavan Port and Shaktipeeth Expressway are in planning.",
      hi: "समृद्धि महामार्ग (701 किमी) पूरा खुला (जून 2025)। नवी मुंबई हवाई अड्डा चरण-1 और भूमिगत एक्वा लाइन का उद्घाटन (अक्टूबर 2025)। कोस्टल रोड / अटल सेतु चालू; वाधवन बंदरगाह और शक्तिपीठ एक्सप्रेसवे नियोजन में।",
      mr: "समृद्धी महामार्ग (701 किमी) पूर्ण खुला (जून 2025). नवी मुंबई विमानतळ टप्पा-1 आणि भूमिगत एक्वा लाईन उद्घाटन (ऑक्टोबर 2025). कोस्टल रोड / अटल सेतू सुरू; वाधवन बंदर आणि शक्तीपीठ एक्सप्रेसवे नियोजनात.",
    },
    gaps: {
      en: "45,000 village farm tracks, remaining Pune/Nagpur metro phases, and Vadhavan / Shaktipeeth are not yet visible to rural booths. Inaugurals are urban-heavy.",
      hi: "45,000 गाँव फार्म ट्रैक, पुणे/नागपुर मेट्रो के बाकी चरण, वाधवन/शक्तिपीठ ग्रामीण बूथ तक नहीं पहुँचे। उद्घाटन शहरी केंद्रित हैं।",
      mr: "45,000 गाव फार्म ट्रॅक, पुणे/नागपूर मेट्रोचे उरलेले टप्पे, वाधवन/शक्तीपीठ ग्रामीण बूथपर्यंत पोहोचले नाहीत. उद्घाटन शहरी केंद्रित आहेत.",
    },
    benefit: {
      en: "Faster freight to JNPT, tourism on Samruddhi, and a second Mumbai airport give karyakartas a visible ‘kaam dikhta hai’ story in MMR, Vidarbha and the expressway belt.",
      hi: "जेएनपीटी तक तेज़ माल, समृद्धि पर पर्यटन और दूसरा मुंबई हवाई अड्डा एमएमआर, विदर्भ और एक्सप्रेसवे पट्टी में ‘काम दिखता है’ कहानी देता है।",
      mr: "जेएनपीटीपर्यंत जलद माल, समृद्धीवर पर्यटन आणि दुसरे मुंबई विमानतळ एमएमआर, विदर्भ आणि एक्सप्रेसवे पट्ट्यात ‘काम दिसते’ कथा देते.",
    },
    risk: {
      en: "If village roads and next corridors stall, opposition will frame this as ‘Mumbai vs Maharashtra’ and peel farmer/booth workers who expected last-mile tracks.",
      hi: "यदि गाँव सड़कें और अगले गलियारे रुकें, तो विपक्ष इसे ‘मुंबई बनाम महाराष्ट्र’ बनाएगा और फार्म ट्रैक की उम्मीद रखने वाले बूथ कार्यकर्ता छिटक सकते हैं।",
      mr: "गाव रस्ते आणि पुढील गल्ली थांबल्यास विरोध ‘मुंबई विरुद्ध महाराष्ट्र’ म्हणेल आणि फार्म ट्रॅक अपेक्षेतील बूथ कार्यकर्ते दूर जातील.",
    },
    plan: {
      en: "2026: publish a district farm-track dashboard and start 10,000 village links. 2027: lock Shaktipeeth land + Vadhavan marine works. 2028–29: open Pune/Nagpur metro Phase 2 stretches before the next Assembly.",
      hi: "2026: ज़िला फार्म-ट्रैक डैशबोर्ड और 10,000 गाँव कड़ियाँ। 2027: शक्तिपीठ भूमि + वाधवन समुद्री कार्य। 2028–29: अगले विधानसभा से पहले पुणे/नागपुर मेट्रो चरण-2।",
      mr: "2026: जिल्हा फार्म-ट्रॅक डॅशबोर्ड आणि 10,000 गाव जोड. 2027: शक्तीपीठ जमीन + वाधवन सागरी कामे. 2028–29: पुढील विधानसभेपूर्वी पुणे/नागपूर मेट्रो टप्पा-2.",
    },
  },
  {
    id: "welfare",
    photo: "manifesto-welfare.jpg",
    pct: 58,
    color: "#2563eb",
    tone: "urban",
    progressNote: {
      en: "Majhi Ladki Bahin is running at ₹1,500 — the scheme exists, the Sankalp Patra hike to ₹2,100 has not landed. Power-bill cut is only a proposal.",
      hi: "माझी लाडकी बहीण ₹1,500 पर चल रही है — योजना है, संकल्प पत्र की ₹2,100 वृद्धि नहीं आई। बिजली कटौती अभी प्रस्ताव है।",
      mr: "माझी लाडकी बहीण ₹1,500 वर सुरू आहे — योजना आहे, संकल्प पत्रातील ₹2,100 वाढ आली नाही. वीज कपात अद्याप प्रस्ताव आहे.",
    },
    promises: [
      {
        en: "Raise Ladki Bahin and old-age pension to ₹2,100 / month; 30% cut in electricity bills",
        hi: "लाडकी बहीण और वृद्ध पेंशन ₹2,100/माह; बिजली बिल में 30% कटौती",
        mr: "लाडकी बहीण आणि वृद्ध पेन्शन ₹2,100/महिना; वीज बिलात 30% कपात",
      },
      {
        en: "Food and shelter for the poor; Umed Malls for women’s SHGs",
        hi: "गरीबों के लिए भोजन-आश्रय; महिलाओं के एसएचजी के लिए उमेद मॉल",
        mr: "गरीबांसाठी अन्न-निवारा; महिला बचत गटांसाठी उमेद मॉल्स",
      },
    ],
    delivered: {
      en: "Ladki Bahin continues (about ₹33,000–36,000 cr a year). Umed Malls announced for 10 districts. 1.5 lakh government jobs and WhatsApp citizen services cited in the Mahayuti one-year report.",
      hi: "लाडकी बहीण जारी (लगभग ₹33–36 हज़ार करोड़/वर्ष)। 10 ज़िलों में उमेद मॉल घोषित। एक-वर्ष रिपोर्ट में 1.5 लाख सरकारी नौकरियाँ और व्हाट्सऐप सेवाएँ।",
      mr: "लाडकी बहीण सुरू (सुमारे ₹33–36 हजार कोटी/वर्ष). 10 जिल्ह्यांत उमेद मॉल्स. एक-वर्ष अहवालात 1.5 लाख सरकारी नोकऱ्या आणि व्हॉट्सअॅप सेवा.",
    },
    gaps: {
      en: "₹2,100 hike skipped in Budget 2025–26 under a ₹9.32 lakh cr debt load. Allocation for Ladki Bahin was trimmed vs the election-year projection. 30% power cut and pension hike are pending.",
      hi: "₹9.32 लाख करोड़ कर्ज के चलते बजट 2025–26 में ₹2,100 वृद्धि नहीं। लाडकी बहीण आवंटन चुनावी अनुमान से कम। 30% बिजली कटौती और पेंशन वृद्धि बाकी।",
      mr: "₹9.32 लाख कोटी कर्जावर बजेट 2025–26 मध्ये ₹2,100 वाढ नाही. लाडकी बहीण तरतूद निवडणूक अंदाजापेक्षा कमी. 30% वीज कपात आणि पेन्शन वाढ बाकी.",
    },
    benefit: {
      en: "A visible ₹600 extra in women’s accounts is the strongest booth-level proof of Sankalp Patra. It locks the women-voter coalition that delivered 2024.",
      hi: "महिला खातों में साफ़ ₹600 अतिरिक्त संकल्प पत्र का सबसे मज़बूत बूथ प्रमाण है। यही 2024 का महिला गठबंधन बाँधेगा।",
      mr: "महिला खात्यात स्पष्ट ₹600 अतिरिक्त हे संकल्प पत्राचे सर्वात मजबूत बूथ पुरावे आहे. हे 2024 चे महिला गठबंधन बांधेल.",
    },
    risk: {
      en: "Delay lets opposition say ‘vote liya, ₹2,100 bhool gaye’. SHG and beneficiary lists become protest lists. Women turnout can cool before local body polls.",
      hi: "देरी पर विपक्ष कहेगा ‘वोट लिया, ₹2,100 भूल गए’। लाभार्थी सूची विरोध सूची बन सकती है। स्थानीय चुनाव से पहले महिला मतदान ठंडा पड़ सकता है।",
      mr: "विलंबावर विरोध म्हणेल ‘वोट घेतले, ₹2,100 विसरले’. लाभार्थी यादी निषेध यादी होऊ शकते. स्थानिक निवडणुकीपूर्वी महिला मतदान थंड होऊ शकते.",
    },
    plan: {
      en: "2026: announce a phased hike (₹1,800 then ₹2,100) with a one-month notice as the CM promised. Ring-fence the scheme from other department raids. Open first Umed Malls and publish beneficiary grievance TAT.",
      hi: "2026: चरणबद्ध वृद्धि (₹1,800 फिर ₹2,100) — मुख्यमंत्री के अनुसार एक माह पूर्व सूचना। योजना को अन्य विभागों से सुरक्षित रखें। पहले उमेद मॉल खोलें।",
      mr: "2026: टप्प्याटप्प्याने वाढ (₹1,800 मग ₹2,100) — मुख्यमंत्र्यांनी सांगितल्याप्रमाणे एक महिना आधी सूचना. योजना इतर विभागांपासून सुरक्षित ठेवा. पहिले उमेद मॉल्स उघडा.",
    },
  },
  {
    id: "agri",
    photo: "manifesto-agri.jpg",
    pct: 54,
    color: "#16a34a",
    tone: "rural",
    progressNote: {
      en: "Relief packages and a waiver committee moved; the Sankalp Patra loan waiver and MSP-linked price support are not in farmers’ accounts yet.",
      hi: "राहत पैकेज और माफी समिति आगे बढ़ी; संकल्प पत्र की ऋण माफी और एमएसपी मूल्य समर्थन अभी किसानों के खाते में नहीं।",
      mr: "मदत पॅकेज आणि माफी समिती पुढे गेली; संकल्प पत्रातील कर्जमाफी आणि एमएसपी किंमत आधार अद्याप शेतकऱ्यांच्या खात्यात नाही.",
    },
    promises: [
      {
        en: "Farm loan waiver; Kisan Samman ₹12,000 → ₹15,000; MSP-linked support up to 20% price swing",
        hi: "कृषि ऋण माफी; किसान सम्मान ₹12,000 → ₹15,000; एमएसपी से 20% तक मूल्य समर्थन",
        mr: "शेती कर्जमाफी; किसान सन्मान ₹12,000 → ₹15,000; एमएसपीशी 20% किंमत आधार",
      },
      {
        en: "Soybean floor ₹6,000/quintal; 12-hour daytime solar power for farms; organic area 25 lakh ha by 2029",
        hi: "सोयाबीन ₹6,000/क्विंटल; दिन में 12 घंटे सौर बिजली; 2029 तक 25 लाख हेक्टेयर जैविक",
        mr: "सोयाबीन ₹6,000/क्विंटल; दिवसा 12 तास सौर वीज; 2029 पर्यंत 25 लाख हेक्टर सेंद्रिय",
      },
    ],
    delivered: {
      en: "₹31,268–32,000 cr calamity relief announced (Centre nod pending). Crop-loan recovery stayed. 44.04 lakh of 50.6 lakh eligible farmers paid under Chhatrapati Shivaji Maharaj Shetkari Sanman. Animal husbandry and fisheries given agriculture status. Pardeshi committee on waiver submitted (Apr 2026).",
      hi: "₹31,268–32,000 करोड़ आपदा राहत घोषित (केंद्र सहमति बाकी)। फसल ऋण वसूली रोकी। 50.6 लाख में से 44.04 लाख को शेतकरी सम्मान। पशुपालन-मत्स्य को कृषि दर्जा। परदेशी समिति रिपोर्ट (अप्रैल 2026)।",
      mr: "₹31,268–32,000 कोटी आपत्ती मदत घोषित (केंद्र मान्यता बाकी). पीक कर्ज वसुली थांबवली. 50.6 लाखापैकी 44.04 लाख शेतकरी सन्मान. पशुसंवर्धन-मत्स्योद्योगास कृषि दर्जा. परदेशी समिती अहवाल (एप्रिल 2026).",
    },
    gaps: {
      en: "Waiver still cabinet-pending after the committee. Six lakh Shetkari Sanman cases remain. Kisan Samman hike, soybean floor and solar day-power not rolled out. Official data cited 800+ farmer suicides in the first year.",
      hi: "समिति के बाद भी माफी मंत्रिमंडल पर। छह लाख शेतकरी सम्मान बाकी। किसान सम्मान वृद्धि, सोयाबीन फ्लोर, दिन की सौर बिजली नहीं। पहले वर्ष में 800+ आत्महत्याएँ दर्ज।",
      mr: "समितीनंतरही माफी मंत्रिमंडळावर. सहा लाख शेतकरी सन्मान बाकी. किसान सन्मान वाढ, सोयाबीन फ्लोअर, दिवसाची सौर वीज नाही. पहिल्या वर्षी 800+ आत्महत्या नोंद.",
    },
    benefit: {
      en: "A capped waiver plus MSP buffer in soybean/cotton belts (Marathwada, Vidarbha, North Maharashtra) rebuilds rural trust after the Lok Sabha dip.",
      hi: "सीमित माफी और सोयाबीन/कपास पट्टी (मराठवाड़ा, विदर्भ, उत्तर महाराष्ट्र) में एमएसपी बफर लोकसभा गिरावट के बाद ग्रामीण विश्वास लौटाता है।",
      mr: "मर्यादित माफी आणि सोयाबीन/कापूस पट्ट्यात (मराठवाडा, विदर्भ, उत्तर महाराष्ट्र) एमएसपी बफर लोकसभा घसरणीनंतर ग्रामीण विश्वास परत आणते.",
    },
    risk: {
      en: "Unmet waiver + suicides become the opposition’s farm tape. Agitations (as with Prahar/Bachchu Kadu) can spill into zilla parishad season and split NDA rural booths.",
      hi: "अधूरी माफी और आत्महत्याएँ विपक्ष का कृषि टेप बनेंगी। आंदोलन ज़िला परिषद सीजन में फैलकर ग्रामीण बूथ तोड़ सकते हैं।",
      mr: "अपूर्ण माफी आणि आत्महत्या विरोधकांचे शेती टेप होतील. आंदोलने जिल्हा परिषद हंगामात पसरून ग्रामीण बूथ तोडू शकतात.",
    },
    plan: {
      en: "90 days: cabinet the Pardeshi formula (waiver up to ₹2 lakh, ₹50,000 prompt-payer incentive) and clear remaining 6.56 lakh Sanman cases. 2026 kharif: soybean price window. 2027: first solar-feeder clusters for 12-hour daytime power.",
      hi: "90 दिन: परदेशी सूत्र मंत्रिमंडल में (₹2 लाख तक माफी, समय पर चुकाने पर ₹50,000) और बाकी 6.56 लाख सम्मान। 2026 खरीफ: सोयाबीन मूल्य खिड़की। 2027: 12 घंटे दिन बिजली के सौर फीडर।",
      mr: "90 दिवस: परदेशी सूत्र मंत्रिमंडळात (₹2 लाखांपर्यंत माफी, वेळेवर भरणाऱ्यांना ₹50,000) आणि उरलेली 6.56 लाख सन्मान प्रकरणे. 2026 खरीप: सोयाबीन किंमत खिडकी. 2027: 12 तास दिवसा वीज सौर फीडर.",
    },
  },
  {
    id: "water",
    photo: "manifesto-water.jpg",
    pct: 64,
    color: "#0f766e",
    tone: "gsdp",
    progressNote: {
      en: "Jalyukt Shivar 2.0 field works are the bright spot. River-link and Marathwada grid — the drought-free-in-five-years promise — are still on paper and in-principle approvals.",
      hi: "जलयुक्त शिवार 2.0 के मैदानी काम चमक हैं। नदी जोड़ और मराठवाड़ा ग्रिड — पाँच वर्ष में सूखा-मुक्त वादा — अभी कागज़ और सैद्धांतिक मंजूरी पर हैं।",
      mr: "जलयुक्त शिवार 2.0 ची मैदानी कामे चमक आहेत. नदी जोड आणि मराठवाडा ग्रिड — पाच वर्षांत दुष्काळमुक्त वचन — अद्याप कागद आणि तत्त्वतः मंजुरीवर.",
    },
    promises: [
      {
        en: "Drought-free Maharashtra in five years; Jalyukt Shivar 3.0; village water budgets; Magel Tyala Shet Tale",
        hi: "पाँच वर्ष में सूखा-मुक्त महाराष्ट्र; जलयुक्त शिवार 3.0; गाँव जल बजट; मागेल त्याला शेत तळे",
        mr: "पाच वर्षांत दुष्काळमुक्त महाराष्ट्र; जलयुक्त शिवार 3.0; गाव जल अंदाजपत्रक; मागेल त्याला शेत तळे",
      },
      {
        en: "Marathwada Water Grid, Wainganga–Nalganga, Nar–Par–Girna, Damanganga–Godavari links",
        hi: "मराठवाड़ा वाटर ग्रिड, वैनगंगा–नालगंगा, नार–पार–गिरना, दमनगंगा–गोदावरी जोड़",
        mr: "मराठवाडा वॉटर ग्रिड, वैनगंगा–नालगंगा, नार–पार–गिरना, दमनगंगा–गोदावरी जोड",
      },
    ],
    delivered: {
      en: "Jalyukt 2.0: 1,02,417 of 1,44,865 works done by Jun 2025 (5,818 villages); 100-day drive completed 31,353 soil-water works vs 25,000 target. 3,084 small irrigation jobs finished. Wainganga–Nalganga got in-principle nod (₹88,574 cr / 3.71 lakh ha). Marathwada grid listed at ₹37,668 cr with IFI support.",
      hi: "जलयुक्त 2.0: जून 2025 तक 1,44,865 में से 1,02,417 काम (5,818 गाँव); 100-दिन में 31,353 बनाम लक्ष्य 25,000। 3,084 लघु सिंचाई पूर्ण। वैनगंगा–नालगंगा सैद्धांतिक मंजूरी (₹88,574 करोड़ / 3.71 लाख हेक्टेयर)। मराठवाड़ा ग्रिड ₹37,668 करोड़।",
      mr: "जलयुक्त 2.0: जून 2025 पर्यंत 1,44,865 पैकी 1,02,417 कामे (5,818 गावे); 100-दिवसांत 31,353 विरुद्ध लक्ष्य 25,000. 3,084 लघु पाटबंधारे पूर्ण. वैनगंगा–नालगंगा तत्त्वतः मंजुरी (₹88,574 कोटी / 3.71 लाख हेक्टर). मराठवाडा ग्रिड ₹37,668 कोटी.",
    },
    gaps: {
      en: "Jalyukt 3.0 not launched. Marathwada grid has seen little ground activity since it was first floated. Wainganga–Nalganga is a ~10-year build. ‘Drought-free by 2029’ needs water in canals, not only GRs.",
      hi: "जलयुक्त 3.0 शुरू नहीं। मराठवाड़ा ग्रिड पर ज़मीनी काम कम। वैनगंगा–नालगंगा ~10 वर्ष का निर्माण। 2029 तक सूखा-मुक्त के लिए नहर में पानी चाहिए, केवल शासन निर्णय नहीं।",
      mr: "जलयुक्त 3.0 सुरू नाही. मराठवाडा ग्रिडवर मैदानी काम कमी. वैनगंगा–नालगंगा ~10 वर्षांचे बांधकाम. 2029 पर्यंत दुष्काळमुक्तसाठी कालव्यात पाणी हवे, केवळ शासन निर्णय नाही.",
    },
    benefit: {
      en: "Assured rabi water in Marathwada and western Vidarbha is the anti-migration, anti-tanker story. It converts drought rallies into ‘paani aala’ booth talks.",
      hi: "मराठवाड़ा और पश्चिमी विदर्भ में सुनिश्चित रबी पानी पलायन और टैंकर विरोधी कहानी है। सूखा रैली को ‘पानी आया’ बूथ चर्चा में बदलता है।",
      mr: "मराठवाडा आणि पश्चिम विदर्भात निश्चित रब्बी पाणी हे स्थलांतर व टँकरविरोधी कथा आहे. दुष्काळ मोर्चे ‘पाणी आले’ बूथ चर्चेत बदलते.",
    },
    risk: {
      en: "Another tanker summer in Beed–Jalna–Dharashiv without grid pipes lets MVA own the drought narrative. River-link delays will be read as Vidarbha neglect.",
      hi: "ग्रिड पाइप बिना बीड–जालना–धाराशिव में एक और टैंकर गर्मी एमवीए को सूखा नैरेटिव देगी। नदी-जोड़ देरी विदर्भ उपेक्षा मानी जाएगी।",
      mr: "ग्रिड पाइपशिवाय बीड–जालना–धाराशिवमध्ये आणखी एक टँकर उन्हाळा एमव्हीएला दुष्काळ कथा देईल. नदी-जोड विलंब विदर्भ उपेक्षा समजला जाईल.",
    },
    plan: {
      en: "Finish remaining Jalyukt 2.0 by Mar 2026, then notify 3.0. 2026: first sealed Marathwada grid stretches + Magel Tyala Shet Tale surge. 2027–28: land and forest clearances for Wainganga–Nalganga so 2029 has visible canal heads, not only DPRs.",
      hi: "मार्च 2026 तक जलयुक्त 2.0 बाकी काम, फिर 3.0 अधिसूचना। 2026: मराठवाड़ा ग्रिड के पहले सील पाइप + शेत तळे अभियान। 2027–28: वैनगंगा–नालगंगा भूमि-वन मंजूरी ताकि 2029 में नहर सिर दिखें।",
      mr: "मार्च 2026 पर्यंत जलयुक्त 2.0 उरलेली कामे, मग 3.0 अधिसूचना. 2026: मराठवाडा ग्रिडचे पहिले सील पाइप + शेत तळे अभियान. 2027–28: वैनगंगा–नालगंगा जमीन-वन मंजुरी जेणेकरून 2029 मध्ये कालव्याची सुरुवात दिसेल.",
    },
  },
];

export const MANIFESTO_OVERALL_PCT = Math.round(
  MANIFESTO_AREAS.reduce((sum, area) => sum + area.pct, 0) / MANIFESTO_AREAS.length,
);

export const MANIFESTO_ON_TRACK_PCT = 70;

export function manifestoLine(line: JourneyLine, locale: DeskLocale): string {
  return pick(line, locale);
}

/** Turn manifesto prose into short bullets for the detail grid (all categories). */
export function manifestoBullets(line: JourneyLine, locale: DeskLocale): string[] {
  const text = pick(line, locale).trim();
  if (!text) return [];

  const yearMilestone = /(?=(?:\d{4}(?:[–-]\d{2,4})?|\d+\s+days?):\s)/i;
  const yearParts = text.split(yearMilestone).map((s) => s.trim()).filter(Boolean);
  if (yearParts.length > 1) return yearParts;

  if (text.includes(";")) {
    return text
      .split(/\s*;\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const sentences = text
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length > 1) return sentences;

  if (/[—–]/.test(text)) {
    return text
      .split(/\s*[—–]\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return [text];
}

