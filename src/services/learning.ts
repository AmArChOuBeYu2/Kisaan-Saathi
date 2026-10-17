import { LearningLesson } from '@/types';

export const LEARNING_LESSONS: LearningLesson[] = [
  {
    slug: "ai-and-iot-in-farming",
    title: "Understanding AI and IoT in Everyday Farming",
    hindi_title: "रोजमर्रा की खेती में AI और IoT की सरल समझ",
    category: "Modern Technology",
    read_time_minutes: 4,
    summary: "How simple phone apps and solar sensors can save hours of physical work, diesel costs, and water without needing engineering skills.",
    hindi_summary: "बिना किसी तकनीकी ज्ञान के कैसे सामान्य मोबाइल ऐप और सोलर सेंसर आपके घंटों की मेहनत, डीजल का खर्च और पानी बचा सकते हैं।",
    sections: [
      {
        heading: "What is IoT and AI for a Farmer?",
        hindi_heading: "किसान के लिए IoT और AI का क्या अर्थ है?",
        content: "IoT (Internet of Things) simply means small battery or solar sensors placed in your soil that measure moisture, temperature, and pump status, and send the data to your mobile phone. AI (Artificial Intelligence) acts like a digital agronomist that analyzes that data alongside weather forecasts to advise you when to water or spray.",
        hindi_content: "IoT का सीधा सा मतलब है आपके खेत में लगे छोटे सोलर या बैटरी वाले सेंसर, जो मिट्टी की नमी और ट्यूबवेल की स्थिति मापकर आपके मोबाइल पर भेजते हैं। AI (कृत्रिम बुद्धिमत्ता) एक डिजिटल कृषि विशेषज्ञ की तरह मौसम और आपकी फसल की अवस्था देखकर बताता है कि कब पानी देना है या कब छिड़काव करना है।"
      },
      {
        heading: "Do You Need Expensive Smartphones or 5G?",
        hindi_heading: "क्या इसके लिए महंगा स्मार्टफोन या 5G चाहिए?",
        content: "No. Most smart farm tools in India communicate via basic 2G/4G GSM or SMS. You can even receive alerts via automated voice calls or missed-call motor switches without high-speed internet.",
        hindi_content: "बिल्कुल नहीं। भारत में अधिकांश कृषि सेंसर 2G/4G या सामान्य SMS पर काम करते हैं। यहां तक कि सामान्य फोन पर मिस्ड कॉल या फोन कॉल द्वारा भी मोटर चालू-बंद की जा सकती है।"
      }
    ],
    practical_checklist: [
      "Start small: Try a mobile motor starter first before purchasing complex automated systems.",
      "Check whether your tubewell area has at least basic 2G GSM cellular reception.",
      "Always ask vendors for local service centers and warranty terms in your district."
    ],
    hindi_practical_checklist: [
      "शुरुआत में पूरे खेत का ऑटोमेशन करने के बजाय पहले एक मोबाइल मोटर स्टार्टर लगाकर देखें।",
      "जांचें कि आपके ट्यूबवेल के पास कम से कम 2G मोबाइल नेटवर्क सिग्नल आता है या नहीं।",
      "सेंसर या उपकरण खरीदने से पहले अपने जिले में सर्विस सेंटर और वारंटी की जानकारी अवश्य लें।"
    ]
  },
  {
    slug: "soil-moisture-and-smart-irrigation",
    title: "Soil Moisture and Smart Irrigation Management",
    hindi_title: "मिट्टी की नमी और स्मार्ट सिंचाई प्रबंधन",
    category: "Water Conservation",
    read_time_minutes: 5,
    summary: "Preventing crop root suffocation and saving 30% electricity by watering based on root-zone tension instead of calendar habits.",
    hindi_summary: "कैलेंडर या आदत के बजाय मिट्टी की नमी देखकर पानी दें; फसल की जड़ों को सड़ने से बचाएं और 30% बिजली व डीजल की बचत करें।",
    sections: [
      {
        heading: "The Danger of Over-Irrigation",
        hindi_heading: "जरूरत से ज्यादा पानी देने के गंभीर नुकसान",
        content: "Many farmers believe more water means more crop yield. In reality, crop roots need oxygen just as much as water. Saturated soggy soil suffocates roots, leaches costly fertilizers below root depth, and triggers fungal root rots.",
        hindi_content: "कई किसान सोचते हैं कि ज्यादा पानी देने से पैदावार बढ़ेगी। हकीकत में पौधे की जड़ों को पानी के साथ-साथ हवा (ऑक्सीजन) की भी जरूरत होती है। खेत में लगातार पानी भरे रहने से जड़ें सड़ जाती हैं और महंगी खाद बहकर नीचे चली जाती है।"
      },
      {
        heading: "Affordable Ways to Measure Moisture",
        hindi_heading: "मिट्टी की नमी नापने के सस्ते और आसान तरीके",
        content: "You don't always need ₹20,000 sensors. A simple vacuum tensiometer costing ₹1,500 tells you exact soil tension. Alternatively, the manual 'feel and appearance method' (making a soil ball from 6-inch depth) provides immediate guidance.",
        hindi_content: "हमेशा महंगे सेंसर की जरूरत नहीं होती। 1,500 रुपये का एक साधारण टेन्शियोमीटर भी बता देता है कि मिट्टी में कितना खिंचाव है। या फिर 6 इंच गहराई की मिट्टी हाथ में दबाकर 'लड्डू बनाकर' भी नमी का सही अंदाजा लगाया जा सकता है।"
      }
    ],
    practical_checklist: [
      "Never irrigate immediately after a rain event unless soil dries below root zone.",
      "In sandy loam soils, give frequent light waterings rather than heavy flood pooling.",
      "Clean drip filters weekly to maintain uniform line pressure."
    ],
    hindi_practical_checklist: [
      "बारिश के तुरंत बाद सिंचाई न करें; मिट्टी को सूखने और हवा लगने दें।",
      "बलुई दोमट मिट्टी में एक बार में ज्यादा पानी भरने के बजाय थोड़े-थोड़े अंतराल पर पानी दें।",
      "ड्रिप सिस्टम के फिल्टर को हफ्ते में एक बार साफ करें ताकि सभी पौधों को बराबर पानी मिले।"
    ]
  },
  {
    slug: "crop-disease-prevention-ipm",
    title: "Crop Disease Prevention & Integrated Pest Management (IPM)",
    hindi_title: "फसल रोग रोकथाम और एकीकृत कीट प्रबंधन (IPM)",
    category: "Crop Health",
    read_time_minutes: 5,
    summary: "Using yellow sticky traps, neem oil, and biological seed treatment to cut chemical expenditure by 40% safely.",
    hindi_summary: "येलो स्टिकी ट्रैप, नीम का तेल और बीज शोधन का उपयोग करके रासायनिक कीटनाशकों का 40% खर्च सुरक्षित रूप से घटाएं।",
    sections: [
      {
        heading: "Why Hasty Chemical Sprays Often Backfire",
        hindi_heading: "जल्दबाजी में रासायनिक कीटनाशकों के छिड़काव से नुकसान",
        content: "Spraying heavy synthetic chemicals at the first sight of an insect kills beneficial predator bugs (like ladybird beetles and spiders) that naturally control pests. This causes pest resurgence and secondary outbreaks.",
        hindi_content: "एक-दो कीड़े दिखने पर ही तुरंत तेज रसायनों का छिड़काव करने से हमारे मित्र कीट (जैसे लेडीबर्ड बीटल और मकड़ियां) मर जाते हैं, जो प्राकृतिक रूप से शत्रु कीड़ों को खाते हैं। इससे कुछ दिनों बाद कीटों का हमला और बढ़ जाता है।"
      },
      {
        heading: "Three-Tier Defense Strategy",
        hindi_heading: "फसल सुरक्षा की तीन-स्तरीय रणनीति",
        content: "1. Seed Treatment with Trichoderma viride. 2. Mechanical monitoring with pheromone and yellow sticky traps. 3. Preventive biological sprays (5ml neem oil/liter). Reserve toxic synthetic chemicals only when economic threshold is crossed.",
        hindi_content: "१. ट्राइकोडर्मा विरिडी से बीज शोधन। २. पीले चिपचिपे कार्ड और फेरोमोन ट्रैप से निगरानी। ३. नीम तेल का सुरक्षात्मक छिड़काव। रासायनिक दवाओं का उपयोग केवल तभी करें जब कीट आर्थिक नुकसान सीमा से ऊपर पहुंच जाएं।"
      }
    ],
    practical_checklist: [
      "Install 15-20 yellow sticky traps per acre at crop height to catch whiteflies and aphids.",
      "Always treat seeds before sowing to prevent soil-borne damping off.",
      "Spray in early morning or late evening when pollinating honeybees are not active."
    ],
    hindi_practical_checklist: [
      "सफेद मक्खी और माहू पकड़ने के लिए प्रति एकड़ 15-20 पीले चिपचिपे कार्ड फसल की ऊंचाई पर लगाएं।",
      "जड़ गलन और उकठा रोग से बचाव के लिए बुवाई से पहले बीजोपचार जरूर करें।",
      "छिड़काव सुबह जल्दी या शाम को करें ताकि परागण करने वाली मधुमक्खियों को नुकसान न पहुंचे।"
    ]
  },
  {
    slug: "weather-aware-farming-decisions",
    title: "Weather-Aware Farming: Turning Forecasts into Action",
    hindi_title: "मौसम-सचेत खेती: पूर्वानुमान को सही निर्णयों में बदलें",
    category: "Climate Resilience",
    read_time_minutes: 4,
    summary: "How to read rain probability, wind speed, and humidity to avoid washed-out fertilizers and drifted pesticides.",
    hindi_summary: "बारिश के अनुमान, हवा की गति और आर्द्रता को समझकर खाद बहने और कीटनाशक बर्बाद होने से कैसे बचें।",
    sections: [
      {
        heading: "The 3 Critical Weather Metrics",
        hindi_heading: "खेती के लिए ३ सबसे जरूरी मौसमी आंकड़े",
        content: "1. Wind Speed (> 15 km/h causes severe spray drift). 2. Precipitation Probability (> 50% means hold off on urea top-dressing). 3. Relative Humidity (> 80% with warm air indicates incoming fungal pressure).",
        hindi_content: "१. हवा की गति (15 किमी/घंटे से तेज हवा में छिड़काव हवा में उड़कर बर्बाद होता है)। २. बारिश का अनुमान (50% से अधिक संभावना हो तो यूरिया का छिड़काव रोक दें)। ३. हवा में नमी (80% से अधिक नमी में फफूंद जनित रोगों का खतरा बढ़ जाता है)।"
      }
    ],
    practical_checklist: [
      "Check 3-day weather forecast before buying or mixing expensive chemicals.",
      "Ensure field drainage outlets are unclogged before monsoon showers begin.",
      "In cold winter spells, light irrigation protects crops from frost damage."
    ],
    hindi_practical_checklist: [
      "दवा घोलने या खाद छिड़कने से पहले अगले ३ दिनों का मौसम पूर्वानुमान अवश्य देखें।",
      "भारी बारिश से पहले खेत की जलनिकासी नालियों को साफ रखें।",
      "सर्दियों में कड़ाके की ठंड और पाले की संभावना होने पर खेत में हल्की सिंचाई कर दें।"
    ]
  },
  {
    slug: "affordable-equipment-custom-hiring",
    title: "Affordable Equipment & Custom Hiring Centres (CHC)",
    hindi_title: "सस्ते कृषि उपकरण और कस्टम हायरिंग सेंटर (CHC)",
    category: "Farm Economics",
    read_time_minutes: 4,
    summary: "Accessing high-tech machinery like laser levelers and drones without taking heavy loans.",
    hindi_summary: "बिना भारी कर्ज लिए लेजर लेवलर और ड्रोन जैसी महंगी मशीनों का किराए पर लाभ कैसे उठाएं।",
    sections: [
      {
        heading: "Why Renting via CHC Makes Sense for Small Farmers",
        hindi_heading: "छोटे किसानों के लिए मशीन खरीदने से बेहतर किराया क्यों?",
        content: "A laser leveler costs ₹3.5 Lakhs, which makes no financial sense for a 3-acre farm. But renting it from a local Custom Hiring Centre (CHC) for ₹800/hour levels your field for ₹1,500 and saves 25% water every year.",
        hindi_content: "लेजर लेवलर ३.५ लाख रुपये का आता है, जो ३ एकड़ के किसान के लिए खरीदना घाटे का सौदा है। लेकिन अपने ब्लॉक के कस्टम हायरिंग सेंटर (CHC) से ८०० रु/घंटे में किराए पर लेकर मात्र १५०० रुपये में खेत समतल हो जाता है।"
      }
    ],
    practical_checklist: [
      "Download the Government 'FARMS-CHC' app or visit your local PACS to find nearby hiring centers.",
      "Pool equipment needs with 2-3 neighboring farmers to negotiate better hourly rates.",
      "Check Sub-Mission on Agricultural Mechanization (SMAM) subsidies before purchasing."
    ],
    hindi_practical_checklist: [
      "सरकारी FARMS-CHC मोबाइल ऐप डाउनलोड करें या अपनी सहकारी समिति से संपर्क करें।",
      "पड़ोसी किसानों के साथ मिलकर एक साथ मशीन किराए पर बुलाएं जिससे आने-जाने का भाड़ा बचे।",
      "कोई भी मशीन खरीदने से पहले कृषि विभाग के SMAM पोर्टल पर सब्सिडी का आवेदन जांचें।"
    ]
  },
  {
    slug: "safe-use-of-farming-inputs",
    title: "Safe and Judicious Use of Agrochemicals",
    hindi_title: "कृषि रसायनों का सुरक्षित और संतुलित उपयोग",
    category: "Safety & Health",
    read_time_minutes: 5,
    summary: "Protecting farmer health, preventing soil toxicity, and following correct pre-harvest intervals.",
    hindi_summary: "किसान के स्वास्थ्य की रक्षा, मिट्टी की उर्वरता बनाए रखना और दवा छिड़काव के बाद सुरक्षित तुड़ाई के नियम।",
    sections: [
      {
        heading: "Essential Farmer Safety Precautions",
        hindi_heading: "दवा छिड़काव के समय जरूरी सावधानियां",
        content: "Never spray pesticides against the wind direction. Always wear a mask, rubber gloves, and long boots. Never use empty pesticide containers for household storage or drinking water.",
        hindi_content: "हवा की उल्टी दिशा में कभी छिड़काव न करें। मुंह पर मास्क, हाथों में दस्ताने और जूते अवश्य पहनें। कीटनाशक के खाली डिब्बों को कभी भी घरेलू उपयोग या पानी भरने के काम में न लाएं।"
      },
      {
        heading: "Understanding the Pre-Harvest Interval (PHI)",
        hindi_heading: "तुड़ाई पूर्व प्रतीक्षा अवधि (PHI) को समझना",
        content: "Every chemical pesticide has a required waiting period (e.g. 7 to 15 days) between spraying and harvesting vegetables or fruit. Consuming or selling produce before this interval poses serious toxic chemical residue hazards.",
        hindi_content: "प्रत्येक कीटनाशक के छिड़काव और सब्जी/फल तोड़ने के बीच कुछ दिनों का अनिवार्य अंतर (जैसे ७ से १५ दिन) होना चाहिए। छिड़काव के तुरंत बाद तुड़ाई करने से उपज में जहरीले अवशेष रह जाते हैं।"
      }
    ],
    practical_checklist: [
      "Wash hands and face with soap and take a bath immediately after chemical spraying.",
      "Never mix two random chemical products together unless approved by agricultural experts.",
      "Store all agrochemicals under lock and key out of reach of children and livestock."
    ],
    hindi_practical_checklist: [
      "छिड़काव के तुरंत बाद साबुन से अच्छी तरह नहाएं और कपड़े धोएं।",
      "बिना विशेषज्ञ सलाह के दो अलग-अलग कीटनाशकों को आपस में मिलाकर 'कॉकटेल' न बनाएं।",
      "सभी कीटनाशकों को ताले में रखें ताकि बच्चे और मवेशी उन तक न पहुंच सकें।"
    ]
  }
];

export function getLessonBySlug(slug: string): LearningLesson | null {
  return LEARNING_LESSONS.find(l => l.slug === slug) || null;
}
