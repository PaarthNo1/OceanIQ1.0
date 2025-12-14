import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../locals/en.json";
import hi from "../locals/hi.json";

i18n.use(initReactI18next).init({
  fallbackLng: "en",
  lng: "en",

  resources: {
    en: { translation: en },
    hi: { translation: hi },
  },
});

export default i18n;
