import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      nav: {
        home: "Home",
        features: "Features",
        howItWorks: "How It Works",
        faq: "FAQ",
        login: "Login",
        logout: "Logout",
        dashboard: "Dashboard",
        profile: "Profile",
        admin: "Admin Panel",
        docs: "Documentation",
        language: "Language"
      },
      home: {
        heroTitle: "Unlock the Power of",
        heroSub: "Your unified platform to harness local AI models effortlessly.",
        getStarted: "Get Started Now",
        learnMore: "Learn More",
        about: "About Us",
        featureTitle: "Powerful Features",
        howTitle: "How It Works",
        faqTitle: "Frequently Asked Questions",
        ready: "Ready to Start?",
        launch: "Launch Dashboard"
      },
      dashboard: {
        title: "Dashboard",
        welcome: "Welcome",
        subtitle: "Your personal AI hub awaits.",
        availableModels: "Available Ollama Models",
        readyChat: "Ready to Chat?",
        goChat: "Go to Chat",
        loading: "Fetching models...",
        noModels: "No models found. Ensure Ollama is running.",
        cols: { name: "Name", size: "Size", modified: "Modified" }
      },
      auth: {
        signIn: "Sign In",
        register: "Register",
        username: "Username",
        password: "Password",
        noAccount: "Don't have an account?",
        haveAccount: "Already have an account?"
      }
    }
  },
  id: {
    translation: {
      nav: {
        home: "Beranda",
        features: "Fitur",
        howItWorks: "Cara Kerja",
        faq: "FAQ",
        login: "Masuk",
        logout: "Keluar",
        dashboard: "Dasbor",
        profile: "Profil",
        admin: "Panel Admin",
        docs: "Dokumentasi",
        language: "Bahasa"
      },
      home: {
        heroTitle: "Buka Kekuatan",
        heroSub: "Platform terpadu Anda untuk memanfaatkan model AI lokal dengan mudah.",
        getStarted: "Mulai Sekarang",
        learnMore: "Pelajari Lebih Lanjut",
        about: "Tentang Kami",
        featureTitle: "Fitur Canggih",
        howTitle: "Cara Kerja",
        faqTitle: "Pertanyaan Umum",
        ready: "Siap Memulai?",
        launch: "Buka Dasbor"
      },
      dashboard: {
        title: "Dasbor",
        welcome: "Selamat Datang",
        subtitle: "Pusat AI pribadi Anda menanti.",
        availableModels: "Model Ollama Tersedia",
        readyChat: "Siap Mengobrol?",
        goChat: "Mulai Chat",
        loading: "Mengambil model...",
        noModels: "Model tidak ditemukan. Pastikan Ollama berjalan.",
        cols: { name: "Nama", size: "Ukuran", modified: "Diubah" }
      },
      auth: {
        signIn: "Masuk",
        register: "Daftar",
        username: "Nama Pengguna",
        password: "Kata Sandi",
        noAccount: "Belum punya akun?",
        haveAccount: "Sudah punya akun?"
      }
    }
  },
  ar: {
    translation: {
      nav: {
        home: "الرئيسية",
        features: "الميزات",
        howItWorks: "كيف يعمل",
        faq: "الأسئلة الشائعة",
        login: "تسجيل الدخول",
        logout: "خروج",
        dashboard: "لوحة التحكم",
        profile: "الملف الشخصي",
        admin: "لوحة المسؤول",
        docs: "وثائق",
        language: "اللغة"
      },
      home: {
        heroTitle: "أطلق العنان لقوة",
        heroSub: "منصتك الموحدة لتسخير نماذج الذكاء الاصطناعي المحلية بسهولة.",
        getStarted: "ابدأ الآن",
        learnMore: "تعرف على المزيد",
        about: "معلومات عنا",
        featureTitle: "ميزات قوية",
        howTitle: "كيف يعمل",
        faqTitle: "الأسئلة الشائعة",
        ready: "مستعد للبدء؟",
        launch: "تشغيل لوحة التحكم"
      },
      dashboard: {
        title: "لوحة التحكم",
        welcome: "مرحبًا",
        subtitle: "مركز الذكاء الاصطناعي الشخصي الخاص بك ينتظر.",
        availableModels: "نماذج Ollama المتاحة",
        readyChat: "مستعد للدردشة؟",
        goChat: "اذهب للدردشة",
        loading: "جاري جلب النماذج...",
        noModels: "لم يتم العثور على نماذج.",
        cols: { name: "اسم", size: "حجم", modified: "تعديل" }
      },
      auth: {
        signIn: "تسجيل الدخول",
        register: "تسجيل",
        username: "اسم المستخدم",
        password: "كلمة المرور",
        noAccount: "ليس لديك حساب؟",
        haveAccount: "هل لديك حساب بالفعل؟"
      }
    }
  },
  ja: {
    translation: {
      nav: {
        home: "ホーム",
        features: "特徴",
        howItWorks: "仕組み",
        faq: "よくある質問",
        login: "ログイン",
        logout: "ログアウト",
        dashboard: "ダッシュボード",
        profile: "プロフィール",
        admin: "管理パネル",
        docs: "ドキュメント",
        language: "言語"
      },
      home: {
        heroTitle: "力を解き放つ",
        heroSub: "ローカルAIモデルを簡単に活用するための統合プラットフォーム。",
        getStarted: "今すぐ始める",
        learnMore: "もっと詳しく",
        about: "私たちについて",
        featureTitle: "強力な機能",
        howTitle: "仕組み",
        faqTitle: "よくある質問",
        ready: "始める準備はできましたか？",
        launch: "ダッシュボードを起動"
      },
      dashboard: {
        title: "ダッシュボード",
        welcome: "ようこそ",
        subtitle: "あなたのパーソナルAIハブが待っています。",
        availableModels: "利用可能なOllamaモデル",
        readyChat: "チャットの準備はいいですか？",
        goChat: "チャットへ移動",
        loading: "モデルを取得中...",
        noModels: "モデルが見つかりません。",
        cols: { name: "名前", size: "サイズ", modified: "変更日" }
      },
      auth: {
        signIn: "サインイン",
        register: "登録",
        username: "ユーザー名",
        password: "パスワード",
        noAccount: "アカウントをお持ちでないですか？",
        haveAccount: "すでにアカウントをお持ちですか？"
      }
    }
  },
  ko: {
    translation: {
      nav: {
        home: "홈",
        features: "기능",
        howItWorks: "작동 원리",
        faq: "자주 묻는 질문",
        login: "로그인",
        logout: "로그아웃",
        dashboard: "대시보드",
        profile: "프로필",
        admin: "관리자 패널",
        docs: "문서",
        language: "언어"
      },
      home: {
        heroTitle: "힘을 잠금 해제",
        heroSub: "로컬 AI 모델을 손쉽게 활용할 수 있는 통합 플랫폼입니다.",
        getStarted: "지금 시작하기",
        learnMore: "더 알아보기",
        about: "회사 소개",
        featureTitle: "강력한 기능",
        howTitle: "작동 원리",
        faqTitle: "자주 묻는 질문",
        ready: "시작할 준비가 되셨나요?",
        launch: "대시보드 실행"
      },
      dashboard: {
        title: "대시보드",
        welcome: "환영합니다",
        subtitle: "개인 AI 허브가 기다리고 있습니다.",
        availableModels: "사용 가능한 Ollama 모델",
        readyChat: "채팅할 준비가 되셨나요?",
        goChat: "채팅으로 이동",
        loading: "모델 불러오는 중...",
        noModels: "모델을 찾을 수 없습니다.",
        cols: { name: "이름", size: "크기", modified: "수정됨" }
      },
      auth: {
        signIn: "로그인",
        register: "등록",
        username: "사용자 이름",
        password: "암호",
        noAccount: "계정이 없으신가요?",
        haveAccount: "이미 계정이 있으신가요?"
      }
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
      escapeValue: false,
    },
    detection: {
      order: ['cookie', 'localStorage', 'navigator'],
      caches: ['cookie', 'localStorage'],
    },
  });

export default i18n;
