export interface DistrictInfo {
  name: string;
  hindi_name: string;
  lat: number;
  lon: number;
}

export interface StateInfo {
  state: string;
  hindi_name: string;
  districts: DistrictInfo[];
}

export const INDIAN_AGRICULTURAL_REGIONS: StateInfo[] = [
  {
    state: "Punjab",
    hindi_name: "पंजाब",
    districts: [
      { name: "Ludhiana", hindi_name: "लुधियाना", lat: 30.9010, lon: 75.8573 },
      { name: "Amritsar", hindi_name: "अमृतसर", lat: 31.6340, lon: 74.8723 },
      { name: "Bathinda", hindi_name: "बठिंडा", lat: 30.2110, lon: 74.9455 },
      { name: "Patiala", hindi_name: "पटियाला", lat: 30.3398, lon: 76.3869 },
      { name: "Jalandhar", hindi_name: "जालंधर", lat: 31.3260, lon: 75.5762 },
    ]
  },
  {
    state: "Haryana",
    hindi_name: "हरियाणा",
    districts: [
      { name: "Karnal", hindi_name: "करनाल", lat: 29.6857, lon: 76.9905 },
      { name: "Hisar", hindi_name: "हिसार", lat: 29.1492, lon: 75.7217 },
      { name: "Sirsa", hindi_name: "सिरसा", lat: 29.5349, lon: 75.0296 },
      { name: "Ambala", hindi_name: "अंबाला", lat: 30.3782, lon: 76.7767 },
      { name: "Kurukshetra", hindi_name: "कुरुक्षेत्र", lat: 29.9695, lon: 76.8783 },
    ]
  },
  {
    state: "Uttar Pradesh",
    hindi_name: "उत्तर प्रदेश",
    districts: [
      { name: "Meerut", hindi_name: "मेरठ", lat: 28.9845, lon: 77.7064 },
      { name: "Varanasi", hindi_name: "वाराणसी", lat: 25.3176, lon: 82.9739 },
      { name: "Gorakhpur", hindi_name: "गोरखपुर", lat: 26.7606, lon: 83.3732 },
      { name: "Bareilly", hindi_name: "बरेली", lat: 28.3670, lon: 79.4304 },
      { name: "Aligarh", hindi_name: "अलीगढ़", lat: 27.8974, lon: 78.0880 },
      { name: "Kanpur Nagar", hindi_name: "कानपुर", lat: 26.4499, lon: 80.3319 },
    ]
  },
  {
    state: "Maharashtra",
    hindi_name: "महाराष्ट्र",
    districts: [
      { name: "Nashik", hindi_name: "नासिक", lat: 19.9975, lon: 73.7898 },
      { name: "Pune", hindi_name: "पुणे", lat: 18.5204, lon: 73.8567 },
      { name: "Nagpur", hindi_name: "नागपुर", lat: 21.1458, lon: 79.0882 },
      { name: "Ahmednagar", hindi_name: "अहमदनगर", lat: 19.0952, lon: 74.7480 },
      { name: "Kolhapur", hindi_name: "कोल्हापुर", lat: 16.7050, lon: 74.2433 },
      { name: "Solapur", hindi_name: "सोलापुर", lat: 17.6599, lon: 75.9064 },
    ]
  },
  {
    state: "Madhya Pradesh",
    hindi_name: "मध्य प्रदेश",
    districts: [
      { name: "Indore", hindi_name: "इंदौर", lat: 22.7196, lon: 75.8577 },
      { name: "Bhopal", hindi_name: "भोपाल", lat: 23.2599, lon: 77.4126 },
      { name: "Ujjain", hindi_name: "उज्जैन", lat: 23.1765, lon: 75.7885 },
      { name: "Hoshangabad (Narmadapuram)", hindi_name: "नर्मदापुरम", lat: 22.7519, lon: 77.7289 },
      { name: "Gwalior", hindi_name: "ग्वालियर", lat: 26.2183, lon: 78.1828 },
    ]
  },
  {
    state: "Rajasthan",
    hindi_name: "राजस्थान",
    districts: [
      { name: "Sri Ganganagar", hindi_name: "श्री गंगानगर", lat: 29.9038, lon: 73.8772 },
      { name: "Kota", hindi_name: "कोटा", lat: 25.2138, lon: 75.8648 },
      { name: "Jaipur", hindi_name: "जयपुर", lat: 26.9124, lon: 75.7873 },
      { name: "Jodhpur", hindi_name: "जोधपुर", lat: 26.2389, lon: 73.0243 },
    ]
  },
  {
    state: "Gujarat",
    hindi_name: "गुजरात",
    districts: [
      { name: "Rajkot", hindi_name: "राजकोट", lat: 22.3039, lon: 70.8022 },
      { name: "Anand", hindi_name: "आणंद", lat: 22.5645, lon: 72.9289 },
      { name: "Surat", hindi_name: "सूरत", lat: 21.1702, lon: 72.8311 },
      { name: "Mehsana", hindi_name: "मेहसाणा", lat: 23.5880, lon: 72.3693 },
    ]
  },
  {
    state: "Karnataka",
    hindi_name: "कर्नाटक",
    districts: [
      { name: "Dharwad", hindi_name: "धारवाड़", lat: 15.4589, lon: 75.0078 },
      { name: "Belagavi", hindi_name: "बेलगावी", lat: 15.8497, lon: 74.4977 },
      { name: "Mysuru", hindi_name: "मैसूरु", lat: 12.2958, lon: 76.6394 },
      { name: "Shivamogga", hindi_name: "शिवमोग्गा", lat: 13.9299, lon: 75.5681 },
    ]
  },
  {
    state: "Andhra Pradesh & Telangana",
    hindi_name: "आंध्र प्रदेश व तेलंगाना",
    districts: [
      { name: "Guntur", hindi_name: "गुंटूर", lat: 16.3067, lon: 80.4365 },
      { name: "Krishna", hindi_name: "कृष्णा", lat: 16.1809, lon: 81.1303 },
      { name: "Warangal", hindi_name: "वारंगल", lat: 17.9689, lon: 79.5941 },
      { name: "Karimnagar", hindi_name: "करीमनगर", lat: 18.4386, lon: 79.1288 },
    ]
  },
  {
    state: "Bihar",
    hindi_name: "बिहार",
    districts: [
      { name: "Patna", hindi_name: "पटना", lat: 25.5941, lon: 85.1376 },
      { name: "Muzaffarpur", hindi_name: "मुजफ्फरपुर", lat: 26.1209, lon: 85.3647 },
      { name: "Samastipur", hindi_name: "समस्तीपुर", lat: 25.8629, lon: 85.7811 },
      { name: "Purnia", hindi_name: "पूर्णिया", lat: 25.7771, lon: 87.4753 },
    ]
  }
];

export function findDistrictCoordinates(query: string): DistrictInfo | null {
  const cleanQuery = query.toLowerCase().trim();
  for (const st of INDIAN_AGRICULTURAL_REGIONS) {
    for (const d of st.districts) {
      if (
        d.name.toLowerCase().includes(cleanQuery) ||
        cleanQuery.includes(d.name.toLowerCase()) ||
        d.hindi_name.includes(cleanQuery)
      ) {
        return d;
      }
    }
  }
  return null;
}
