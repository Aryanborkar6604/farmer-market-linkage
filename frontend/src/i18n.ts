import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Translation files
const resources = {
  en: {
    translation: {
      "Dashboard": "Dashboard",
      "Marketplace": "Marketplace",
      "Add Crop": "Add Crop",
      "Active Listings": "Active Listings",
      "Profile Settings": "Profile Settings",
      "Logout": "Logout",
      "Welcome": "Welcome",
      "Total Asking Value": "Total Asking Value",
      "Premium Crops (Grade A)": "Premium Crops (Grade A)",
      "Recent Listings": "Recent Listings",
      "Crop": "Crop",
      "Grade": "Grade",
      "Quantity": "Quantity",
      "Price": "Price",
      "Status": "Status",
      "Sign In": "Sign In",
      "Get Started": "Get Started",
    }
  },
  hi: {
    translation: {
      "Dashboard": "डैशबोर्ड",
      "Marketplace": "बाज़ार",
      "Add Crop": "फसल जोड़ें",
      "Active Listings": "सक्रिय लिस्टिंग",
      "Profile Settings": "प्रोफ़ाइल सेटिंग",
      "Logout": "लॉग आउट",
      "Welcome": "स्वागत है",
      "Total Asking Value": "कुल मूल्य",
      "Premium Crops (Grade A)": "प्रीमियम फसलें (ग्रेड ए)",
      "Recent Listings": "हाल की लिस्टिंग",
      "Crop": "फसल",
      "Grade": "श्रेणी",
      "Quantity": "मात्रा",
      "Price": "कीमत",
      "Status": "स्थिति",
      "Sign In": "साइन इन",
      "Get Started": "शुरू करें",
    }
  },
  mr: {
    translation: {
      "Dashboard": "डॅशबोर्ड",
      "Marketplace": "बाजारपेठ",
      "Add Crop": "पीक जोडा",
      "Active Listings": "सक्रिय सूची",
      "Profile Settings": "प्रोफाइल सेटिंग",
      "Logout": "बाहेर पडा",
      "Welcome": "स्वागत आहे",
      "Total Asking Value": "एकूण मूल्य",
      "Premium Crops (Grade A)": "प्रीमियम पिके (ग्रेड ए)",
      "Recent Listings": "अलीकडील सूची",
      "Crop": "पीक",
      "Grade": "श्रेणी",
      "Quantity": "प्रमाण",
      "Price": "किंमत",
      "Status": "स्थिती",
      "Sign In": "साइन इन करा",
      "Get Started": "सुरू करा",
    }
  },
  te: {
    translation: {
      "Dashboard": "డాష్‌బోర్డ్",
      "Marketplace": "మార్కెట్‌ప్లేస్",
      "Add Crop": "పంటను జోడించండి",
      "Active Listings": "క్రియాశీల జాబితాలు",
      "Profile Settings": "ప్రొఫైల్ సెట్టింగ్‌లు",
      "Logout": "లాగ్ అవుట్",
      "Welcome": "స్వాగతం",
      "Total Asking Value": "మొత్తం విలువ",
      "Premium Crops (Grade A)": "ప్రీమియం పంటలు",
      "Recent Listings": "ఇటీవలి జాబితాలు",
      "Crop": "పంట",
      "Grade": "గ్రేడ్",
      "Quantity": "పరిమాణం",
      "Price": "ధర",
      "Status": "స్థితి",
      "Sign In": "సైన్ ఇన్ చేయండి",
      "Get Started": "ప్రారంభించండి",
    }
  },
  pa: {
    translation: {
      "Dashboard": "ਡੈਸ਼ਬੋਰਡ",
      "Marketplace": "ਮਾਰਕੀਟਪਲੇਸ",
      "Add Crop": "ਫਸਲ ਸ਼ਾਮਲ ਕਰੋ",
      "Active Listings": "ਸਰਗਰਮ ਸੂਚੀਆਂ",
      "Profile Settings": "ਪ੍ਰੋਫਾਈਲ ਸੈਟਿੰਗਾਂ",
      "Logout": "ਲੌਗ ਆਉਟ",
      "Welcome": "ਜੀ ਆਇਆਂ ਨੂੰ",
      "Total Asking Value": "ਕੁੱਲ ਮੁੱਲ",
      "Premium Crops (Grade A)": "ਪ੍ਰੀਮੀਅਮ ਫਸਲਾਂ",
      "Recent Listings": "ਹਾਲੀਆ ਸੂਚੀਆਂ",
      "Crop": "ਫਸਲ",
      "Grade": "ਗ੍ਰੇਡ",
      "Quantity": "ਮਾਤਰਾ",
      "Price": "ਕੀਮਤ",
      "Status": "ਸਥਿਤੀ",
      "Sign In": "ਸਾਈਨ ਇਨ ਕਰੋ",
      "Get Started": "ਸ਼ੁਰੂ ਕਰੋ",
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // react already safes from xss
    }
  });

export default i18n;

