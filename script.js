(function () {
    'use strict';

    const handlePreloader = () => {
        const preloader = document.getElementById('preloader');
        const mainContent = document.querySelector('.main-content');
        const startBtn = document.getElementById('preloader-start-btn');

        if (startBtn && preloader && mainContent) {
            startBtn.addEventListener('click', () => {
                preloader.classList.add('hidden');
                mainContent.classList.remove('hidden');
            });
        } else {
            if (mainContent) mainContent.classList.remove('hidden');
            if (preloader) preloader.classList.add('hidden');
        }
    };

    const dom = {
        html: document.documentElement,
        form: document.getElementById('lessonPlanForm'),
        tableBody: document.getElementById('scheduleTableBody'),
        autosaveStatus: document.getElementById('autosave-status'),
        archiveModal: document.getElementById('archiveModal'),
        archiveList: document.getElementById('archiveList'),
        confirmModal: document.getElementById('confirmModal'),
        promptModal: document.getElementById('promptModal'),
        themeModal: document.getElementById('themeModal'),
        updateModal: document.getElementById('updateModal'),
        actionsDropdown: document.getElementById("actionsDropdownContent"),
        toastContainer: document.getElementById('toast-container'),
        allTextareas: document.querySelectorAll('.auto-resize-textarea'),
        sections: document.querySelectorAll('.plan-sheet .section'),
        toggleSectionsBtn: document.getElementById('toggleSectionsBtn'),
    };

    const config = {
        keys: {
            archive: 'lessonPlanArchive_v6',
            autosave: 'lessonPlanAutosave_v6',
            theme: 'lessonPlanTheme_v6',
            collapsedSections: 'lessonPlanCollapsedSections_v6',
            pinnedValues: 'lessonPlanPinned_v6',
            geminiApiKey: 'lessonPlanGeminiApiKey_v6',
            geminiApiUse: 'lessonPlanGeminiApiUse_v6'
        },
        autosaveDelay: 1500,
    };
    let autosaveTimeout;
    let activeModal = null;
    let elementFocusedBeforeModal;

    // Multi-Language Dictionary & Engine (Badini, Sorani, Arabic, English)
    const i18n = {
        ku: {
            name: "بادینی",
            dir: "rtl",
            planTitle: "پلانا روژانە یا خواندنێ",
            schoolName: "قوتابخانا ... يا بنەرەت",
            theme_btn: "ثيم (50)",
            install_btn: "تثبيت التطبيق",
            actions_btn: "کردارەکان",
            ai_assistant_btn: "ژیر 🪄",
            ai_modal_title: "هاریکارێ ژیرییا دەستکرد",
            ai_modal_desc: "بابەتێ وانەیێ بنڤیسە، و بلا مۆلیدا زیرەکا ناڤخۆیی تەڤایا پلانێ بۆ تە ئامادە بکەت!",
            lbl_ai_topic: "بابەتێ وانەیێ:",
            lbl_ai_subject: "بابەت:",
            lbl_ai_grade: "پۆل:",
            btn_generate_ai: "تولید ب رێکا ژیرییا دەستکرد 🪄",
            class_label: "پۆلا",
            opt_math: "بیرکاری (الرياضيات)",
            opt_science: "زانست (العلوم)",
            opt_english: "ئینگلیزی (English)",
            opt_kurdish: "کوردی (اللغة الكردية)",
            opt_arabic: "عەرەبی (اللغة العربية)",
            opt_general: "گشتی (عام)",
            opt_religion: "ئایین (الدين)",
            opt_social: "کۆمەڵایەتی (الاجتماعيات)",
            opt_art: "هونەر (التربية الفنية)",
            opt_pe: "وەرزش (التربية الرياضية)",
            opt_skills: "کارامەیی (المهارات الحياتية)",
            opt_computer: "کۆمپیوتەر (الحاسوب)",
            opt_biology: "زیندەوەر (الأحياء)",
            opt_chemistry: "کیمیا (الكيمياء)",
            opt_physics: "فیزیا (الفيزياء)",
            opt_geography: "جوگرافیا (الجغرافيا)",
            opt_history: "مێژوو (التاريخ)",
            opt_economics: "ئابووری (الاقتصاد)",
            opt_rights: "ماف (حقوق الإنسان)",
            opt_genocide: "جینۆساید (دراسات الإبادة)",
            opt_philosophy: "فەلسەفە (الفلسفة)",
            opt_grade_1: "پۆلا ١ (الاول)",
            opt_grade_2: "پۆلا ٢ (الثاني)",
            opt_grade_3: "پۆلا ٣ (الثالث)",
            opt_grade_4: "پۆلا ٤ (الرابع)",
            opt_grade_5: "پۆلا ٥ (الخامس)",
            opt_grade_6: "پۆلا ٦ (السادس)",
            opt_grade_7: "پۆلا ٧ (السابع)",
            opt_grade_8: "پۆلا ٨ (الثامن)",
            opt_grade_9: "پۆلا ٩ (التاسع)",
            opt_grade_10: "پۆلا ١٠ (العاشر)",
            opt_grade_11: "پۆلا ١١ (الحادي عشر)",
            opt_grade_12: "پۆلا ١٢ (الثاني عشر)",
            new_plan: "پلانا نوى",
            archive: "ئەرشیف",
            save_local: "خەزنکرن",
            image_png: "وێنە (PNG)",
            print: "چاپکرن",
            save_json: "فایل (JSON)",
            load_json: "بارکرن ژ فایلێ",
            expand_all: "کرنەڤا هەمییان",
            collapse_all: "گرتنا هەمییان",
            sec_main_info: "پێزانینێن سه‌ره‌كی",
            lbl_teacher: "ماموستا:",
            lbl_subject: "بابەت:",
            lbl_principal: "رێڤەبەر:",
            lbl_supervisor: "سەرپەرشت:",
            sec_schedule: "خشتێ خواندنێ",
            th_class: "پول",
            th_section: "هوبا",
            th_date: "رێکەفت",
            th_topic: "بابەت",
            sec_objective: "ئارمانجێن وانەیێ",
            sec_methods: "رێکێن وانەگوتنێ",
            m_play: "یاریکرن",
            m_socratic: "سوقراتى",
            m_thinking: "نه‌خشێ هزری",
            m_singapore: "سینگاپوری",
            m_verbal: "نه‌خشێ زاراڤا",
            m_kwl: "KWL",
            m_hexagon: "شەش گوشەیی",
            m_hafftaman: "هەڤتە مەن",
            m_puzzle: "پەزڵ",
            m_evidence: "بەلگەیی",
            ph_other_method: "رێکەکا دى بنڤیسە...",
            sec_tools: "کەرەستێن فێرکرنێ",
            t_book: "پەرتوک",
            t_poster: "پوستەر",
            t_pen: "پێنوس",
            t_body: "زمانی جەستەیی",
            t_paper: "بەرپەر",
            t_science: "گ. زانستی",
            t_map: "نەخشە",
            t_student: "قوتابی",
            t_whiteboard: "تەختێ سپی",
            t_audio: "دەنگ",
            t_visit: "سەرەدان",
            t_video: "ڤیدیو",
            t_datashow: "داتاشو",
            t_questions: "پسیار",
            t_internet: "ئينترنێت",
            t_group: "گوروپ",
            ph_other_tool: "کەرەستەکێ دى بنڤیسە...",
            sec_activities: "شلوڤەکرنا چالاکی و ئەرکان",
            lbl_intro: "دەستپێک (٢-٥ خولەک):",
            lbl_review: "پێداچوون (٣-٥ خولەک):",
            lbl_main: "چالاکیا سەرەکی (٢٥-٣٠ خولەک):",
            lbl_homework: "ئەرکێ ماڵێ (٢-٣ خولەک):",
            sec_notes: "تێبینیێن تایبەت (بۆ ماموستای / ناهێتە چاپکرن)",
            ph_notes: "ل ڤێرە تێبینیێن خو بنڤیسە...",
            ft_rights: "هەمی ماف پاراستینە",
            ft_creator: "ئەڤ وێبسایتە هاتیە دروستکرن ژ لای ماموستا: طاهر محمود محمد",
            ft_contact: "تێبینی، ڕەخنه یاین پەیوەندی بکه: 07503727069",
            update_btn: "نوژەنکرنڤە (v2.4)",
            update_title: "نووترین نوژەنکرنڤە (v2.4)",
            update_welcome: "بخێر بێی بۆ وەشانا نوی يا بەرنامێ پلانا روژانە! ئەڤە گرنکترین گوهورین و تایبتمەندیێن نوی نـە:",
            up_feat_lang_title: "زێدەکرنا زمانان (العربية، English، کوردی):",
            up_feat_lang_desc: "بۆشیا گوڕینا زمانى ب ئاسانی بۆ عەرەبی، ئینگلیزی، سۆرانی و بادینی.",
            up_feat_theme_title: "50+ ثيمێن هادئ (ثيمات جديدة):",
            up_feat_theme_desc: "زێدەکرنا 50 ثيمێن هادئ و جوان بۆ ئارامکرنا چاڤی و پاراستنا حبرا چاپکەرى.",
            up_feat_pwa_title: "تطبيق مثبت وکارکرن بێ ئینترنێت (PWA):",
            up_feat_pwa_desc: "بۆشیا تثبیتکرنا بەرنامەی ل سەر شاشا موبایلێ یان کومپیوترێ و کارکرن بێ هێلا ئینترنێتێ.",
            up_feat_hd_title: "التقاط الصور HD وپاراستنا پەیڤان:",
            up_feat_hd_desc: "چێکرنا وێنەیێن PNG ناصع ب کوالێتیا بلندا HD بێ تێکچوونا ناڤ و پیتا.",
            up_feat_logo_title: "شعارێ نوی یێ دەفتەر و قلمى:",
            up_feat_logo_desc: "تصمیما نوی يا شعارێ بەرنامەی ب شێوازێ دەفتەر و قلمێ زێڕینی.",
            update_ok: "باشە، تێگەهشتم 👍",
            user_guest: "چێکرنا هەژمارێ",
            nav_login_reg: "چوونا ژوردا / چێکرنا هەژمارێ",
            nav_logout: "دەركەفتن ژ هەژمارێ",
            auth_modal_title: "هەژمارا کەسایەتی يا ماموستایی",
            tab_login: "چوونا ژوردا",
            tab_register: "چێکرنا هەژمارێ",
            badge_login: "چوونا ژوردا ل هەژمارا تە",
            badge_register: "دروستکرنا هەژمارا نوی يا ماموستایی",
            lbl_username: "ناڤێ ماموستایی:",
            lbl_password: "کلیل:",
            btn_login_submit: "چوونا ژوردا 👍",
            lbl_reg_fullname: "ناڤێ ماموستایی ب تەمامی:",
            lbl_reg_school: "قوتابخانه:",
            lbl_reg_subject: "بابەتێ سەرەکی:",
            lbl_reg_phone: "ژمارا تەلەفۆنێ:",
            lbl_reg_password: "کليلا نهێنی:",
            lbl_reg_confirm_password: "پشتراستکرنا کلیلێ:",
            btn_reg_submit: "چێکرنا هەژمارا نوی ✨",
            lbl_gemini_key: "کلیلێ API یێ Gemini (ئارەزوومەندانە):",
            ph_gemini_key: "کلیلێ ل ڤێرە بچسبینە...",
            link_get_key: "دەستکەفتنا کلیلەکا خۆڕایی ژ لایێ گوگل ڤە",
            lbl_gemini_settings: "ڕێکخستنێن ژیرییا Gemini 🔑",
            lbl_gemini_app_link: "📱 بكارئینانا بەرنامێ Gemini بۆ مۆبایلێ/گەڕۆکێ (بێ کلیلا API)",
            desc_gemini_app: "ئەگەر کلیلا API ل دەف تە نەبیت، تو دشێی بابەتێ پلانێ بنڤیسی و فەرمانا ژیر کۆپی بکەی و ل بەرنامێ Gemini یێ مۆبایلا خۆ بدەی، پاشان وەڵامێ کۆپی بکەی و ل ڤێرە دابنەی دا کو پلان ب تەمامی بهێتە پرکرن!",
            btn_copy_prompt: "١. کۆپیکردنا فەرمانا زیرەک و ڤەکرنا بەرنامێ Gemini",
            lbl_paste_gemini: "٢. بەرسڤا وەرگرتی ژ Gemini ل ڤێرە دابنە (Paste):",
            btn_apply_paste: "٣. جێبەجێکرنا پلانا وەرگرتی"
        },
        ckb: {
            name: "سۆرانی",
            dir: "rtl",
            planTitle: "پلانی ڕۆژانەی وانەوتنەوە",
            schoolName: "قوتابخانەی ...ی بنەڕەتی",
            theme_btn: "ڕووکار (50)",
            install_btn: "دابەزاندنی بەرنامە",
            actions_btn: "کردارەکان",
            ai_assistant_btn: "ژیر 🪄",
            ai_modal_title: "یارمەتیدەری ژیریی دەستکرد",
            ai_modal_desc: "بابەتی وانەکە بنووسە، و با مۆلیدەی ژیریی دەستکرد هەموو پلانەکەت بۆ ئامادە بکات!",
            lbl_ai_topic: "بابەتی وانەکە:",
            lbl_ai_subject: "بابەت:",
            lbl_ai_grade: "پۆل:",
            btn_generate_ai: "تولید بە ڕێگای ژیریی دەستکرد 🪄",
            class_label: "پۆلی",
            opt_math: "بیرکاری (الرياضيات)",
            opt_science: "زانست (العلوم)",
            opt_english: "ئینگلیزی (English)",
            opt_kurdish: "کوردی (اللغة الكردية)",
            opt_arabic: "عەرەبی (اللغة العربية)",
            opt_general: "گشتی (عام)",
            opt_religion: "ئایین (الدين)",
            opt_social: "کۆمەڵایەتی (الاجتماعيات)",
            opt_art: "هونەر (التربية الفنية)",
            opt_pe: "وەرزش (التربية الرياضية)",
            opt_skills: "کارامەیی (المهارات الحياتية)",
            opt_computer: "کۆمپیوتەر (الحاسوب)",
            opt_biology: "زیندەوەر (الأحياء)",
            opt_chemistry: "کیمیا (الكيمياء)",
            opt_physics: "فیزیا (الفيزياء)",
            opt_geography: "جوگرافیا (الجغرافيا)",
            opt_history: "مێژوو (التاريخ)",
            opt_economics: "ئابووری (الاقتصاد)",
            opt_rights: "ماف (حقوق الإنسان)",
            opt_genocide: "جینۆساید (دراسات الإبادة)",
            opt_philosophy: "فەلسەفە (الفلسفة)",
            opt_grade_1: "پۆلی ١ (الاول)",
            opt_grade_2: "پۆلی ٢ (الثاني)",
            opt_grade_3: "پۆلی ٣ (الثالث)",
            opt_grade_4: "پۆلی ٤ (الرابع)",
            opt_grade_5: "پۆلی ٥ (الخامس)",
            opt_grade_6: "پۆلی ٦ (السادس)",
            opt_grade_7: "پۆلی ٧ (السابع)",
            opt_grade_8: "پۆلی ٨ (الثامن)",
            opt_grade_9: "پۆلی ٩ (التاسع)",
            opt_grade_10: "پۆلی ١٠ (العاشر)",
            opt_grade_11: "پۆلی ١١ (الحادي عشر)",
            opt_grade_12: "پۆلی ١٢ (الثاني عشر)",
            new_plan: "پلانی تازه",
            archive: "ئەرشیڤ",
            save_local: "پاشکەوتکردن",
            image_png: "وێنە (PNG)",
            print: "چاپکردن",
            save_json: "فایل (JSON)",
            load_json: "بارکردن لە فایل",
            expand_all: "کردنەوەی هەمووی",
            collapse_all: "داخستنی هەمووی",
            sec_main_info: "زانیارییە سەرەکییەکان",
            lbl_teacher: "مامۆستا:",
            lbl_subject: "بابەت:",
            lbl_principal: "بەڕێوەبەر:",
            lbl_supervisor: "سەرپەرشتیار:",
            sec_schedule: "خشتەی وانەکان",
            th_class: "پۆل",
            th_section: "لقی",
            th_date: "بەروار",
            th_topic: "بابەت",
            sec_objective: "ئامانجەکانی وانەکە",
            sec_methods: "ڕێگاکانی وانەوتنەوە",
            m_play: "یاری پێکردن",
            m_socratic: "سۆقڕاتی",
            m_thinking: "نهخشێ هزری",
            m_singapore: "سینگاپووری",
            m_verbal: "نهخشێ زاراڤا",
            m_kwl: "KWL",
            m_hexagon: "شەش گۆشەیی",
            m_hafftaman: "حەوت مەن",
            m_puzzle: "پەزڵ (Jigsaw)",
            m_evidence: "بەڵگەنامەیی",
            ph_other_method: "ڕێگەیەکی تر بنووسە...",
            sec_tools: "هۆیەکانی فێرکردن",
            t_book: "پەڕتووک",
            t_poster: "پۆستەر",
            t_pen: "پێنووس",
            t_body: "زمانی جەستە",
            t_paper: "کاغەزی ڕەنگاوڕەنگ",
            t_science: "گۆشەی زانستی",
            t_map: "نەخشە",
            t_student: "خوێندکار",
            t_whiteboard: "تەختەی سپی",
            t_audio: "دەنگ",
            t_visit: "سەردانی مەیدانی",
            t_video: "ڤیدیۆ",
            t_datashow: "داتاشۆ",
            t_questions: "پرسیارەکان",
            t_internet: "ئینتەرنێت",
            t_group: "گرووپەکان",
            ph_other_tool: "هۆییکی تر بنووسە...",
            sec_activities: "شیکردنەوەی چالاکی و ئەرکەکان",
            lbl_intro: "دەستپێک (٢-٥ خولەک):",
            lbl_review: "پێداچوونەوە (٣-٥ خولەک):",
            lbl_main: "چالاکی سەرەکی (٢٥-٣٠ خولەک):",
            lbl_homework: "ئەرکی مالەوە (٢-٣ خولەک):",
            sec_notes: "تێبینییە تایبەتەکان (بۆ مامۆستا / چاپ ناکرێت)",
            ph_notes: "لێرە تێبینییەکانت بنووسە...",
            ft_rights: "هەموو مافەکان پارێزراون",
            ft_creator: "ئەم ماڵپەڕە دروستکراوە لەلایەن مامۆستا: طاهر محمود محمد",
            ft_contact: "تێبینی یان ڕەخنە، پەیوەندی بکەن: 07503727069",
            update_btn: "نوێکارییەکان (v2.4)",
            update_title: "نوێترین نوێکارییەکان (v2.4)",
            update_welcome: "بەخێربێن بۆ وەشانی نوێی بەرنامەی پلانی ڕۆژانە! ئەمەش گرنگترین گۆڕانکارییەکانە:",
            up_feat_lang_title: "زیادکردنی زمانەکان (العربية، English، کوردی):",
            up_feat_lang_desc: "توانای گۆڕینی زمان بە ئاسانی بۆ عەرەبی، ئینگلیزی، سۆرانی و بادینی.",
            up_feat_theme_title: "50+ ڕوکاری هێمن (ثیمات جديدة):",
            up_feat_theme_desc: "زیادکردنی 50 ڕووکاری جوان بۆ ئارامکردنی چاو و پاراستنی مرەکەبی چاپکەر.",
            up_feat_pwa_title: "بەرنامەی جێگیر و کارکردن بێ ئینتەرنێت (PWA):",
            up_feat_pwa_desc: "توانای دابەزاندنی بەرنامەکە لەسەر شاشەی مۆبایل و کارکردن بێ ئینتەرنێت.",
            up_feat_hd_title: "گرتنی وێنەی HD و پاراستنی وشەکان:",
            up_feat_hd_desc: "دروستکردنی وێنەی PNG بە کوالێتی بەرز بێ تێکچوونی پیتەکان.",
            up_feat_logo_title: "لۆگۆی نوێی دەفتەر و پێنووس:",
            up_feat_logo_desc: "دیزاینی نوێی لۆگۆی بەرنامەکە بە شێوازی دەفتەر و پێنووسی زێڕین.",
            update_ok: "باشە، تێگەیشتم 👍",
            user_guest: "دروستکردنی هەژمار",
            nav_login_reg: "چوونەژوورەوە / دروستکردنی هەژمار",
            nav_logout: "دەرچوون لە هەژمار",
            auth_modal_title: "هەژماری تایبەتی مامۆستا",
            tab_login: "چوونەژوورەوە",
            tab_register: "دروستکردنی هەژمار",
            badge_login: "چوونەژوورەوە بۆ هەژمارەکەت",
            badge_register: "دروستکردنی هەژماری نوێی مامۆستا",
            lbl_username: "ناوی مامۆستا:",
            lbl_password: "وشەی نهێنی:",
            btn_login_submit: "چوونەژوورەوە 👍",
            lbl_reg_fullname: "ناوی تەواوی مامۆستا:",
            lbl_reg_school: "قوتابخانە:",
            lbl_reg_subject: "بابەتی سەرەکی:",
            lbl_reg_phone: "ژمارەی تەلەفۆن:",
            lbl_reg_password: "وشەی نهێنی:",
            lbl_reg_confirm_password: "دووبارەکردنەوەی وشەی نهێنی:",
            btn_reg_submit: "دروستکردنی هەژماری نوێ ✨",
            lbl_gemini_key: "کلیلەی API یی Gemini (ئارەزوومەندانە):",
            ph_gemini_key: "کلیلەکە لێرە بچسپێنە...",
            link_get_key: "دەستکەوتنی کلیلێکی خۆڕایی لە لایەن گووگڵەوە",
            lbl_gemini_settings: "ڕێکخستنەکانی ژیریی Gemini 🔑",
            lbl_gemini_app_link: "📱 بەکارهێنانی بەرنامەی Gemini بۆ مۆبایل/وێبگەڕ (بێ کلیلی API)",
            desc_gemini_app: "ئەگەر کلیلی APIت نییە، دەتوانیت بابەتی پلانەکە بنووسیت و فەرمانی ژیر کۆپی بکەیت و لە بەرنامەی Geminiی مۆبایلەکەتدا لکی بدەیت، پاشان وەڵامەکەی کۆپی بکەیت و لێرەدا دایبنێیت بۆ پڕکردنەوەی پلانەکە!",
            btn_copy_prompt: "١. کۆپیکردنی فەرمانی زیرەک و کردنەوەی بەرنامەی Gemini",
            lbl_paste_gemini: "٢. وەڵامی وەرگیراو لە Gemini لێرەدا دابنێ (Paste):",
            btn_apply_paste: "٣. جێبەجێکردنی پلانی وەرگیراو"
        },
        ar: {
            name: "العربية",
            dir: "rtl",
            planTitle: "الخطة اليومية للتدريس",
            schoolName: "مدرسة ... الابتدائية",
            theme_btn: "الثيمات (50)",
            install_btn: "تثبيت التطبيق",
            actions_btn: "الإجراءات",
            ai_assistant_btn: "الذكاء 🪄",
            ai_modal_title: "مساعد الذكاء الاصطناعي",
            ai_modal_desc: "اكتب موضوع الدرس، ودع مولد الذكاء الاصطناعي يجهز لك الخطة كاملة!",
            lbl_ai_topic: "موضوع الدرس:",
            lbl_ai_subject: "المادة:",
            lbl_ai_grade: "الصف:",
            btn_generate_ai: "توليد بالذكاء الاصطناعي 🪄",
            class_label: "الصف",
            opt_math: "الرياضيات",
            opt_science: "العلوم",
            opt_english: "اللغة الإنكليزية",
            opt_kurdish: "اللغة الكردية",
            opt_arabic: "اللغة العربية",
            opt_general: "عام",
            opt_religion: "التربية الإسلامية / الدين",
            opt_social: "الاجتماعيات",
            opt_art: "التربية الفنية",
            opt_pe: "التربية الرياضية",
            opt_skills: "المهارات الحياتية",
            opt_computer: "الحاسوب / الكمبيوتر",
            opt_biology: "علم الأحياء",
            opt_chemistry: "الكيمياء",
            opt_physics: "الفيزياء",
            opt_geography: "الجغرافيا",
            opt_history: "التاريخ",
            opt_economics: "الاقتصاد",
            opt_rights: "حقوق الإنسان",
            opt_genocide: "دراسات الإبادة الجماعية",
            opt_philosophy: "الفلسفة",
            opt_grade_1: "الصف الأول",
            opt_grade_2: "الصف الثاني",
            opt_grade_3: "الصف الثالث",
            opt_grade_4: "الصف الرابع",
            opt_grade_5: "الصف الخامس",
            opt_grade_6: "الصف السادس",
            opt_grade_7: "الصف السابع",
            opt_grade_8: "الصف الثامن",
            opt_grade_9: "الصف التاسع",
            opt_grade_10: "الصف العاشر",
            opt_grade_11: "الصف الحادي عشر",
            opt_grade_12: "الصف الثاني عشر",
            new_plan: "خطة جديدة",
            archive: "الأرشيف",
            save_local: "حفظ الخطة",
            image_png: "صورة (PNG)",
            print: "طباعة الخطة",
            save_json: "ملف (JSON)",
            load_json: "تحميل من ملف",
            expand_all: "توسيع الكل",
            collapse_all: "طي الكل",
            sec_main_info: "المعلومات الأساسية",
            lbl_teacher: "المعلم:",
            lbl_subject: "المادة:",
            lbl_principal: "المدير:",
            lbl_supervisor: "المشرف:",
            sec_schedule: "جدول الدروس",
            th_class: "الصف",
            th_section: "الشعبة",
            th_date: "التاريخ",
            th_topic: "الموضوع",
            sec_objective: "أهداف الدرس",
            sec_methods: "طرائق التدريس",
            m_play: "التعلم باللعب",
            m_socratic: "الطريقة السقراطية",
            m_thinking: "الخريطة الذهنية",
            m_singapore: "الطريقة السنغافورية",
            m_verbal: "الخريطة الدلالية",
            m_kwl: "استراتيجية KWL",
            m_hexagon: "التعلم السداسي",
            m_hafftaman: "استراتيجية 7-Man",
            m_puzzle: "استراتيجية اللغز",
            m_evidence: "القائم على الأدلة",
            ph_other_method: "اكتب طريقة أخرى...",
            sec_tools: "الوسائل التعليمية",
            t_book: "الكتاب المدرسي",
            t_poster: "ملصق تعليمي",
            t_pen: "أقلام ملونة",
            t_body: "لغة الجسد",
            t_paper: "ورق ملون",
            t_science: "المختبر العلمي",
            t_map: "خريطة جغرافية",
            t_student: "الطالب",
            t_whiteboard: "السبورة البيضاء",
            t_audio: "تسجيلات صوتية",
            t_visit: "زيارة ميدانية",
            t_video: "مقاطع فيديو",
            t_datashow: "جهاز العرض DataShow",
            t_questions: "أسئلة خاصة",
            t_internet: "الإنترنت",
            t_group: "مجموعات العمل",
            ph_other_tool: "اكتب وسيلة أخرى...",
            sec_activities: "الأنشطة والمهام التعليمية",
            lbl_intro: "التمهيد (٢-٥ دقائق):",
            lbl_review: "المراجعة (٣-٥ دقائق):",
            lbl_main: "النشاط الرئيسي (٢٥-٣٠ دقيقة):",
            lbl_homework: "الواجب المنزلي (٢-٣ دقائق):",
            sec_notes: "ملاحظات خاصة (للمعلم / لا تطبع)",
            ph_notes: "اكتب ملاحظاتك الخاصة هنا...",
            ft_rights: "جميع الحقوق محفوظة",
            ft_creator: "تم تصميم وتطوير الموقع بواسطة المعلم: طاهر محمود محمد",
            ft_contact: "الملاحظات والاستفسارات، تواصل معنا: 07503727069",
            update_btn: "التحديث الجديد (v2.4)",
            update_title: "تفاصيل التحديث الجديد (v2.4)",
            update_welcome: "أهلاً بك في الإصدار الجديد من برنامج الخطة اليومية! إليك أهم الميزات والتحديثات الجديدة:",
            up_feat_lang_title: "إضافة اللغات (العربية، English، کوردی):",
            up_feat_lang_desc: "إمكانية تغيير لغة الموقع بسهولة بين العربية والإنكليزية والسورانية والبادينية.",
            up_feat_theme_title: "50+ ثيم هادئ ومريح للعين:",
            up_feat_theme_desc: "إضافة 50 ثيماً مريحاً للعين موفرة لحبر الطباعة.",
            up_feat_pwa_title: "تطبيق قابل للتثبيت ويعمل بدون إنترنت (PWA):",
            up_feat_pwa_desc: "إمكانية تثبيت البرنامج على الهاتف أو الكمبيوتر والعمل كاملاً بدون إنترنت.",
            up_feat_hd_title: "تصدير صور HD عالية الدقة بدون تشويه النص:",
            up_feat_hd_desc: "التقاط صور ناصعة بعالية الدقة HD مع حماية كاملة لتنسيق وتوصيل الحروف.",
            up_feat_logo_title: "شعار دفتر وقلم ذهبي ثلاثي الأبعاد:",
            up_feat_logo_desc: "تصميم شعار جديد فريد يدمج الدفتر بالحلزون الذهبي والقلم.",
            update_ok: "حسناً، فهمت 👍",
            user_guest: "تسجيل الدخول / حساب جديد",
            nav_login_reg: "تسجيل الدخول / حساب جديد",
            nav_logout: "تسجيل الخروج",
            auth_modal_title: "حساب المعلم الشخصي",
            tab_login: "تسجيل الدخول",
            tab_register: "إنشاء حساب جديد",
            badge_login: "تسجيل الدخول إلى حسابك",
            badge_register: "إنشاء حساب معلم جديد",
            lbl_username: "اسم المعلم:",
            lbl_password: "كلمة المرور:",
            btn_login_submit: "تسجيل الدخول 👍",
            lbl_reg_fullname: "الاسم الكامل للمعلم:",
            lbl_reg_school: "المدرسة الافتراضية:",
            lbl_reg_subject: "المادة التخصصية:",
            lbl_reg_phone: "رقم الهاتف:",
            lbl_reg_password: "كلمة المرور:",
            lbl_reg_confirm_password: "تأكيد كلمة المرور:",
            btn_reg_submit: "إنشاء حساب معلم جديد ✨",
            lbl_gemini_key: "مفتاح API لـ Gemini (اختياري):",
            ph_gemini_key: "الصق مفتاح Gemini هنا...",
            link_get_key: "الحصول على مفتاح مجاني من جوجل",
            lbl_gemini_settings: "إعدادات ذكاء Gemini 🔑",
            lbl_gemini_app_link: "📱 استخدام تطبيق Gemini للهاتف/المتصفح (بدون كود API)",
            desc_gemini_app: "إذا لم يكن لديك مفتاح API، يمكنك نسخ نص التوجيه الذكي المولد تلقائياً ولصقه في تطبيق Gemini في هاتفك أو المتصفح، ثم نسخ النتيجة ولصقها هنا لتعبئة الخطة فوراً!",
            btn_copy_prompt: "١. نسخ التوجيه الذكي وفتح تطبيق Gemini",
            lbl_paste_gemini: "٢. ألصق النتيجة المستلمة من تطبيق Gemini هنا:",
            btn_apply_paste: "٣. تطبيق الخطة المنسوخة"
        },
        en: {
            name: "English",
            dir: "ltr",
            planTitle: "Daily Lesson Plan",
            schoolName: "Elementary School...",
            theme_btn: "Themes (50)",
            install_btn: "Install App",
            actions_btn: "Actions",
            ai_assistant_btn: "AI 🪄",
            ai_modal_title: "AI Assistant",
            ai_modal_desc: "Enter the lesson topic, and let the AI assistant generate the complete plan for you!",
            lbl_ai_topic: "Lesson Topic:",
            lbl_ai_subject: "Subject:",
            lbl_ai_grade: "Grade:",
            btn_generate_ai: "Generate with AI 🪄",
            class_label: "Grade",
            opt_math: "Mathematics",
            opt_science: "Science",
            opt_english: "English Language",
            opt_kurdish: "Kurdish Language",
            opt_arabic: "Arabic Language",
            opt_general: "General / Other",
            opt_religion: "Religion / Islamic Ed.",
            opt_social: "Social Studies",
            opt_art: "Art Education",
            opt_pe: "Physical Education (PE)",
            opt_skills: "Life Skills",
            opt_computer: "Computer Science",
            opt_biology: "Biology",
            opt_chemistry: "Chemistry",
            opt_physics: "Physics",
            opt_geography: "Geography",
            opt_history: "History",
            opt_economics: "Economics",
            opt_rights: "Human Rights",
            opt_genocide: "Genocide Studies",
            opt_philosophy: "Philosophy",
            opt_grade_1: "Grade 1",
            opt_grade_2: "Grade 2",
            opt_grade_3: "Grade 3",
            opt_grade_4: "Grade 4",
            opt_grade_5: "Grade 5",
            opt_grade_6: "Grade 6",
            opt_grade_7: "Grade 7",
            opt_grade_8: "Grade 8",
            opt_grade_9: "Grade 9",
            opt_grade_10: "Grade 10",
            opt_grade_11: "Grade 11",
            opt_grade_12: "Grade 12",
            new_plan: "New Plan",
            archive: "Archive",
            save_local: "Save Plan",
            image_png: "Image (PNG)",
            print: "Print Plan",
            save_json: "File (JSON)",
            load_json: "Load JSON",
            expand_all: "Expand All",
            collapse_all: "Collapse All",
            sec_main_info: "Main Information",
            lbl_teacher: "Teacher:",
            lbl_subject: "Subject:",
            lbl_principal: "Principal:",
            lbl_supervisor: "Supervisor:",
            sec_schedule: "Class Schedule",
            th_class: "Class",
            th_section: "Section",
            th_date: "Date",
            th_topic: "Topic",
            sec_objective: "Lesson Objectives",
            sec_methods: "Teaching Methods",
            m_play: "Learning by Play",
            m_socratic: "Socratic Method",
            m_thinking: "Mind Map",
            m_singapore: "Singapore Method",
            m_verbal: "Semantic Map",
            m_kwl: "KWL Strategy",
            m_hexagon: "Hexagon Learning",
            m_hafftaman: "7-Man Strategy",
            m_puzzle: "Puzzle (Jigsaw)",
            m_evidence: "Evidence-Based",
            ph_other_method: "Write another method...",
            sec_tools: "Learning Tools",
            t_book: "Textbook",
            t_poster: "Educational Poster",
            t_pen: "Pens / Markers",
            t_body: "Body Language",
            t_paper: "Colored Paper",
            t_science: "Science Corner",
            t_map: "Geography Map",
            t_student: "Student",
            t_whiteboard: "Whiteboard",
            t_audio: "Audio Recording",
            t_visit: "Field Visit",
            t_video: "Video Clip",
            t_datashow: "DataShow Projector",
            t_questions: "Special Questions",
            t_internet: "Internet",
            t_group: "Work Groups",
            ph_other_tool: "Write another tool...",
            sec_activities: "Activities & Tasks Analysis",
            lbl_intro: "Warm Up (2-5 mins):",
            lbl_review: "Review (3-5 mins):",
            lbl_main: "Main Activity (25-30 mins):",
            lbl_homework: "Homework (2-3 mins):",
            sec_notes: "Private Notes (Teacher Only / No Print)",
            ph_notes: "Write your private notes here...",
            ft_rights: "All Rights Reserved",
            ft_creator: "Created & Developed by Teacher: Taher Mahmood Mahmood",
            ft_contact: "Feedback & Contact: 07503727069",
            update_btn: "What's New (v2.4)",
            update_title: "What's New in Update (v2.4)",
            update_welcome: "Welcome to the new version of Daily Lesson Plan! Here are the key new features & improvements:",
            up_feat_lang_title: "Multi-Language Support (Arabic, English, Kurdish):",
            up_feat_lang_desc: "Easily switch between English, Arabic, Sorani Kurdish, and Badini Kurdish.",
            up_feat_theme_title: "50+ Calm & Sleek Themes:",
            up_feat_theme_desc: "Added 50 tailored quiet themes designed to preserve eyes & save ink.",
            up_feat_pwa_title: "Installable Offline App (PWA):",
            up_feat_pwa_desc: "Install the app directly on your phone or desktop and use offline.",
            up_feat_hd_title: "HD PNG Image Export:",
            up_feat_hd_desc: "Export ultra clean HD PNG images without any character disconnection.",
            up_feat_logo_title: "Golden Notebook & Pen Logo:",
            up_feat_logo_desc: "Brand new logo featuring 3D notebook, spiral rings, and golden fountain pen.",
            update_ok: "Got it, thanks! 👍",
            user_guest: "Login / Register",
            nav_login_reg: "Login / Register Account",
            nav_logout: "Logout",
            auth_modal_title: "Teacher Personal Account",
            tab_login: "Sign In",
            tab_register: "Create Account",
            badge_login: "Sign in to your account",
            badge_register: "Create new teacher account",
            lbl_username: "Teacher Name:",
            lbl_password: "Password:",
            btn_login_submit: "Sign In 👍",
            lbl_reg_fullname: "Full Teacher Name:",
            lbl_reg_school: "Default School Name:",
            lbl_reg_subject: "Specialized Subject:",
            lbl_reg_phone: "Phone Number:",
            lbl_reg_password: "Password:",
            lbl_reg_confirm_password: "Confirm Password:",
            btn_reg_submit: "Create Teacher Account ✨",
            lbl_gemini_key: "Gemini API Key (Optional):",
            ph_gemini_key: "Paste your Gemini API key here...",
            link_get_key: "Get a free API key from Google AI Studio",
            lbl_gemini_settings: "Gemini AI Settings 🔑",
            lbl_gemini_app_link: "📱 Use Gemini Mobile App / Web (No API Key)",
            desc_gemini_app: "If you do not have an API key, you can copy the auto-generated smart prompt, paste it in the Gemini mobile app or web, and then copy the response and paste it here to populate your plan instantly!",
            btn_copy_prompt: "1. Copy Smart Prompt & Open Gemini App",
            lbl_paste_gemini: "2. Paste the response received from Gemini here:",
            btn_apply_paste: "3. Apply Pasted Plan"
        }
    };

    let currentLang = localStorage.getItem('app_language') || 'ku';
    window.currentLang = currentLang;

    const setLanguage = (langKey) => {
        if (!i18n[langKey]) langKey = 'ku';
        currentLang = langKey;
        window.currentLang = langKey;
        const dict = i18n[langKey];

        dom.html.setAttribute('dir', dict.dir || 'rtl');
        dom.html.setAttribute('lang', langKey);

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            if (dict[key]) el.textContent = dict[key];
        });

        document.querySelectorAll('[data-i18n-ph]').forEach(el => {
            const key = el.dataset.i18nPh;
            if (dict[key]) el.setAttribute('placeholder', dict[key]);
        });

        document.querySelectorAll('[data-i18n-val]').forEach(el => {
            const key = el.dataset.i18nVal;
            if (dict[key] && (!el.value || el.value === el.defaultValue || el.dataset.isDefault === 'true')) {
                el.value = dict[key];
                el.defaultValue = dict[key];
                el.dataset.isDefault = 'true';
            }
        });

        const langLabel = document.getElementById('currentLangText');
        if (langLabel) langLabel.textContent = dict.name;

        localStorage.setItem('app_language', langKey);
        updateToggleAllBtn();
        updateUserUI();
    };

    // --- User Account System (Firebase Auth + Firestore) ---

    // Convert teacher name → deterministic Firebase-compatible email
    const nameToEmail = (name) => {
        const encoded = btoa(unescape(encodeURIComponent(name.trim().toLowerCase())))
            .replace(/[^a-zA-Z0-9]/g, '');
        return encoded + '@planapp.io';
    };

    // In-memory cache for the logged-in user's profile
    let _currentUserProfile = null;

    const getCurrentUser = () => _currentUserProfile;

    // Update all UI elements that depend on auth state
    const updateUserUI = (user) => {
        const userBtnLabel = document.getElementById('currentUserName');
        const logoutOpt = document.getElementById('logoutUserOption');
        const openRegBtn = document.getElementById('openRegisterModalBtn');
        const openLoginBtn = document.getElementById('openLoginModalBtn');

        if (user) {
            if (userBtnLabel) userBtnLabel.textContent = user.name;
            if (openRegBtn) openRegBtn.style.display = 'none';
            if (openLoginBtn) openLoginBtn.style.display = 'none';
            if (logoutOpt) logoutOpt.style.display = 'block';

            // Auto-fill plan fields from profile
            const teacherInput = document.getElementById('teacher_name');
            const schoolInput = document.getElementById('schoolName');
            const subjectInput = document.getElementById('subject');

            if (teacherInput && (!teacherInput.value || teacherInput.value === 'م. طاهر محمود'))
                teacherInput.value = user.name;
            if (schoolInput && user.school && (!schoolInput.value || schoolInput.value === 'قوتابخانا ... يا بنەرەت'))
                schoolInput.value = user.school;
            if (subjectInput && user.subject && !subjectInput.value)
                subjectInput.value = user.subject;
        } else {
            const dict = i18n[currentLang] || i18n.ku;
            if (userBtnLabel) userBtnLabel.textContent = dict.user_guest || 'چێکرنا حسابى';
            if (openRegBtn) openRegBtn.style.display = 'block';
            if (openLoginBtn) openLoginBtn.style.display = 'block';
            if (logoutOpt) logoutOpt.style.display = 'none';
        }
    };

    // 🔥 Listen to Firebase auth state changes
    if (typeof fbAuth !== 'undefined') {
        fbAuth.onAuthStateChanged(async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    const doc = await fbDB.collection('users').doc(firebaseUser.uid).get();
                    _currentUserProfile = doc.exists
                        ? { uid: firebaseUser.uid, ...doc.data() }
                        : { uid: firebaseUser.uid, name: firebaseUser.email };
                } catch (err) {
                    console.error('Firestore fetch error:', err);
                    _currentUserProfile = null;
                }
            } else {
                _currentUserProfile = null;
            }
            updateUserUI(_currentUserProfile);
        });
    }

    const generateUniqueId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

    const showToast = (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `toast-notification`;
        toast.textContent = message;
        let bgColor = 'var(--success-color)';
        if (type === 'error') bgColor = 'var(--danger-color)';
        if (type === 'info') bgColor = 'var(--primary-color)';
        toast.style.backgroundColor = bgColor;

        dom.toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => dom.toastContainer.removeChild(toast), 400);
            }, 3000);
        }, 50);
    };

    const openModal = (modal) => {
        if (!modal) return;
        elementFocusedBeforeModal = document.activeElement;
        modal.style.display = 'flex';
        activeModal = modal;
        const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusableElements.length > 0) focusableElements[0].focus();
        document.addEventListener('keydown', trapFocusInModal);
    };

    const closeModal = (modal) => {
        if (!modal) return;
        modal.style.display = 'none';
        activeModal = null;
        if (elementFocusedBeforeModal) elementFocusedBeforeModal.focus();
        document.removeEventListener('keydown', trapFocusInModal);
    };

    function trapFocusInModal(e) {
        if (!activeModal || e.key !== 'Tab') return;

        const focusableElements = activeModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                lastElement.focus();
                e.preventDefault();
            }
        } else {
            if (document.activeElement === lastElement) {
                firstElement.focus();
                e.preventDefault();
            }
        }
    }

    const showConfirm = (message, onConfirm) => {
        const confirmText = dom.confirmModal.querySelector('#confirmModalText');
        const okBtn = dom.confirmModal.querySelector('#confirmModalOk');
        const cancelBtn = dom.confirmModal.querySelector('#confirmModalCancel');

        confirmText.textContent = message;

        const close = () => closeModal(dom.confirmModal);

        const okListener = () => { onConfirm(); close(); cleanup(); };
        const cancelListener = () => { close(); cleanup(); };
        const cleanup = () => {
            okBtn.removeEventListener('click', okListener);
            cancelBtn.removeEventListener('click', cancelListener);
        };

        okBtn.addEventListener('click', okListener);
        cancelBtn.addEventListener('click', cancelListener);
        openModal(dom.confirmModal);
    };

    const showPrompt = (title, defaultValue, onConfirm) => {
        const modal = dom.promptModal;
        const titleEl = modal.querySelector('#promptModalTitle');
        const inputEl = modal.querySelector('#promptModalInput');
        const okBtn = modal.querySelector('#promptModalOk');
        const cancelBtn = modal.querySelector('#promptModalCancel');

        titleEl.textContent = title;
        inputEl.value = defaultValue;

        const close = () => closeModal(modal);

        const okListener = () => { onConfirm(inputEl.value); close(); cleanup(); };
        const cancelListener = () => { onConfirm(null); close(); cleanup(); }; // Pass null on cancel
        const enterListener = (e) => { if (e.key === 'Enter') okListener(); };

        const cleanup = () => {
            okBtn.removeEventListener('click', okListener);
            cancelBtn.removeEventListener('click', cancelListener);
            inputEl.removeEventListener('keydown', enterListener);
        };

        okBtn.addEventListener('click', okListener);
        cancelBtn.addEventListener('click', cancelListener);
        inputEl.addEventListener('keydown', enterListener);
        openModal(modal);
        inputEl.select();
    };

    const updateWordCount = (textarea) => {
        const parent = textarea.parentElement;
        let counter = parent.querySelector('.word-count-display');
        if (!counter) {
            counter = document.createElement('span');
            counter.className = 'word-count-display';
            parent.appendChild(counter);
        }
        const words = textarea.value.trim().split(/\s+/).filter(word => word.length > 0);
        counter.textContent = `${words.length} پەیڤ`;
    };

    const resizeTextarea = (ta) => {
        if (window.matchMedia('print').matches) return;
        ta.style.height = 'auto';
        ta.style.height = `${ta.scrollHeight}px`;
        updateWordCount(ta);
    };

    const updatePrintableContent = (textarea) => {
        let printableDiv = textarea.nextElementSibling;
        if (!printableDiv || !printableDiv.classList.contains('printable-content')) {
            printableDiv = document.createElement('div');
            printableDiv.className = 'printable-content';
            textarea.parentNode.insertBefore(printableDiv, textarea.nextSibling);
        }
        const sanitizedText = textarea.value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        printableDiv.innerHTML = sanitizedText.replace(/\n/g, '<br>');
    };

    const createTableRow = (data = {}) => {
        const row = dom.tableBody.insertRow();
        const hasDate = data.date && data.date !== '';
        row.innerHTML = `<td class="table-actions no-print"><button type="button" class="btn-delete-row" title="рێزێ ژێبە" aria-label="рێزێ ژێبە"><svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"></path></svg></button></td><td><input type="text" class="table-input" data-key="class" value="${data.class || ''}" aria-label="پول"></td><td><input type="text" class="table-input" data-key="section" value="${data.section || ''}" aria-label="هوبا"></td><td><input type="${hasDate ? 'date' : 'text'}" class="table-input" data-key="date" value="${data.date || ''}" aria-label="رێکەفت" placeholder=" " onfocus="(this.type='date')" onblur="if(!this.value) this.type='text'"></td><td><input type="text" class="table-input" data-key="topic" value="${data.topic || ''}" aria-label="بابەت"></td>`;
        row.querySelector('.btn-delete-row').addEventListener('click', () => { row.remove(); triggerAutosave(); });
        return row;
    };

    const getFormData = () => {
        const data = { id: document.getElementById('current_plan_id').value || generateUniqueId() };
        document.querySelectorAll('.plan-header input').forEach(el => data[el.id] = el.value);
        dom.form.querySelectorAll('input[id]:not([type=checkbox]), textarea[id]').forEach(el => data[el.id] = el.value);

        data.method = Array.from(document.querySelectorAll('#teaching_methods input:checked')).map(cb => cb.value);
        data.tool = Array.from(document.querySelectorAll('#learning_tools input:checked')).map(cb => cb.value);
        data.tableRows = Array.from(dom.tableBody.rows).map(row => {
            const rowData = {};
            row.querySelectorAll('.table-input').forEach(input => rowData[input.dataset.key] = input.value);
            return rowData;
        });
        return data;
    };

    const loadFormData = (plan) => {
        if (!plan || typeof plan !== 'object') return;
        dom.form.reset();
        document.getElementById('planTitle').value = plan.planTitle || 'پلانا روژانە یا خواندنێ';
        document.getElementById('schoolName').value = plan.schoolName || 'قوتابخانا ... يا بنەرەت';

        Object.keys(plan).forEach(key => {
            const el = document.getElementById(key);
            if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
                el.value = plan[key] || '';
                el.dispatchEvent(new Event('input'));
            }
        });
        document.querySelectorAll('#teaching_methods input').forEach(cb => cb.checked = (plan.method || []).includes(cb.value));
        document.querySelectorAll('#learning_tools input').forEach(cb => cb.checked = (plan.tool || []).includes(cb.value));
        dom.tableBody.innerHTML = '';
        (plan.tableRows && plan.tableRows.length > 0 ? plan.tableRows : [{}]).forEach(createTableRow);
        document.getElementById('current_plan_id').value = plan.id || '';

        // Sync pin highlights with the loaded plan
        updatePinButtonsUI();

        setTimeout(() => {
            dom.allTextareas.forEach(ta => {
                resizeTextarea(ta);
                updatePrintableContent(ta);
            });
        }, 50);
    };

    const clearForm = () => {
        dom.form.reset();
        document.getElementById('planTitle').value = 'پلانا روژانە یا خواندنێ';
        document.getElementById('schoolName').value = 'قوتابخانا ... يا بنەرەت';
        document.getElementById('current_plan_id').value = '';

        dom.tableBody.innerHTML = '';
        const pinned = getPinnedValues();
        if (pinned.hasOwnProperty('plan_table') && Array.isArray(pinned.plan_table) && pinned.plan_table.length > 0) {
            pinned.plan_table.forEach(rowData => createTableRow(rowData));
        } else {
            const newRow = createTableRow();
            newRow.querySelector('input[data-key="class"]').focus();
        }

        localStorage.removeItem(config.keys.autosave);
        dom.autosaveStatus.textContent = '';

        // Apply pinned defaults to override form reset
        applyPinnedValues();

        setTimeout(() => {
            dom.allTextareas.forEach(ta => {
                resizeTextarea(ta);
                updatePrintableContent(ta);
            });
        }, 50);
    };

    // --- Pinned Fields & Default Values System (📌) ---
    const getPinnedValues = () => JSON.parse(localStorage.getItem(config.keys.pinnedValues) || '{}');

    const setPinnedValue = (key, value) => {
        const pinned = getPinnedValues();
        pinned[key] = value;
        localStorage.setItem(config.keys.pinnedValues, JSON.stringify(pinned));
    };

    const removePinnedValue = (key) => {
        const pinned = getPinnedValues();
        delete pinned[key];
        localStorage.setItem(config.keys.pinnedValues, JSON.stringify(pinned));
    };

    const sectionFieldsMap = {
        'section_main_info': ['teacher_name', 'subject', 'supervisor_name', 'class_supervisor'],
        'section_schedule': ['plan_table'],
        'section_objective': ['lesson_objective'],
        'section_methods': ['teaching_methods'],
        'section_tools': ['learning_tools'],
        'section_activities': ['introduction', 'review', 'main_activity', 'homework'],
        'section_notes': ['private_notes']
    };

    const updatePinButtonsUI = () => {
        const pinned = getPinnedValues();

        // 1. Update field-level pins
        document.querySelectorAll('.pin-btn[data-target]').forEach(btn => {
            const targetId = btn.dataset.target;
            if (pinned.hasOwnProperty(targetId)) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // 2. Update section-level pins (active if ALL fields inside are pinned)
        Object.keys(sectionFieldsMap).forEach(secId => {
            const fields = sectionFieldsMap[secId];
            const allPinned = fields.every(f => pinned.hasOwnProperty(f));
            const secBtn = document.querySelector(`.pin-btn[data-section-target="${secId}"]`);
            if (secBtn) {
                if (allPinned) {
                    secBtn.classList.add('active');
                } else {
                    secBtn.classList.remove('active');
                }
            }
        });
    };

    const initPinSystem = () => {
        const pinTargets = [
            'teacher_name', 'subject', 'supervisor_name', 'class_supervisor',
            'lesson_objective', 'introduction', 'review', 'main_activity', 'homework', 'private_notes'
        ];

        // 1. Add pin buttons to individual form group fields (and voice mics for textareas)
        pinTargets.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;

            const formGroup = el.closest('.form-group');
            if (formGroup) {
                const label = formGroup.querySelector('label');
                const pinBtn = document.createElement('button');
                pinBtn.type = 'button';
                pinBtn.className = 'pin-btn';
                pinBtn.dataset.target = id;
                pinBtn.title = 'تثبيت الحقل كافتراضي / جێگیرکرن';
                pinBtn.innerHTML = '<i class="fas fa-thumbtack"></i>';

                const actionsWrapper = document.createElement('div');
                actionsWrapper.className = 'field-actions';
                actionsWrapper.appendChild(pinBtn);

                if (el.tagName === 'TEXTAREA' && (window.SpeechRecognition || window.webkitSpeechRecognition)) {
                    const micBtn = document.createElement('button');
                    micBtn.type = 'button';
                    micBtn.className = 'mic-btn';
                    micBtn.dataset.dictateTarget = id;
                    micBtn.title = 'الإدخال الصوتي / نڤیسینا ب دەنگی';
                    micBtn.innerHTML = '<i class="fas fa-microphone"></i>';
                    actionsWrapper.appendChild(micBtn);
                }

                if (label && !label.classList.contains('sr-only')) {
                    // Visible label - place wrapper inside the label
                    label.style.display = 'flex';
                    label.style.justifyContent = 'space-between';
                    label.style.alignItems = 'center';
                    label.style.width = '100%';
                    label.appendChild(actionsWrapper);
                } else {
                    // No label or sr-only label - place wrapper in a header above field
                    const headerDiv = document.createElement('div');
                    headerDiv.className = 'field-pin-header';
                    headerDiv.appendChild(actionsWrapper);
                    el.parentNode.insertBefore(headerDiv, el);
                }
            }
        });

        // 2. Add pin button to schoolName and planTitle in header
        ['schoolName', 'planTitle'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                const wrapper = document.createElement('div');
                wrapper.className = 'header-input-wrapper';
                el.parentNode.insertBefore(wrapper, el);
                wrapper.appendChild(el);

                const pinBtn = document.createElement('button');
                pinBtn.type = 'button';
                pinBtn.className = 'pin-btn header-pin';
                pinBtn.dataset.target = id;
                pinBtn.title = 'تثبيت كافتراضي / جێگیرکرن';
                pinBtn.innerHTML = '<i class="fas fa-thumbtack"></i>';
                wrapper.appendChild(pinBtn);
            }
        });

        // 3. Add single section-level pin button to each section header
        const sections = [
            'section_main_info', 'section_schedule', 'section_objective',
            'section_methods', 'section_tools', 'section_activities', 'section_notes'
        ];
        sections.forEach(secId => {
            const sec = document.getElementById(secId);
            if (sec) {
                const header = sec.querySelector('.section-header h2');
                if (header) {
                    const pinBtn = document.createElement('button');
                    pinBtn.type = 'button';
                    pinBtn.className = 'pin-btn section-pin';
                    pinBtn.dataset.sectionTarget = secId;
                    pinBtn.title = 'تثبيت القسم بالكامل كافتراضي / جێگیرکرن';
                    pinBtn.innerHTML = '<i class="fas fa-thumbtack"></i>';
                    header.appendChild(pinBtn);
                }
            }
        });

        // 4. Click event handler for all pin buttons (both field and section pins)
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.pin-btn');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();

            // A. Section-Level Pin Button
            if (btn.dataset.sectionTarget) {
                const secId = btn.dataset.sectionTarget;
                const isPinned = btn.classList.contains('active');
                const fields = sectionFieldsMap[secId] || [];

                if (isPinned) {
                    // Unpin all fields in this section
                    fields.forEach(fieldId => removePinnedValue(fieldId));
                    showToast('تم إلغاء التثبيت الافتراضي للقسم.', 'info');
                } else {
                    // Pin all fields in this section
                    fields.forEach(fieldId => {
                        let value;
                        if (fieldId === 'plan_table') {
                            value = Array.from(dom.tableBody.querySelectorAll('tr')).map(row => {
                                const rowData = {};
                                row.querySelectorAll('.table-input').forEach(input => rowData[input.dataset.key] = input.value);
                                return rowData;
                            });
                        } else if (fieldId === 'teaching_methods' || fieldId === 'learning_tools') {
                            const selector = fieldId === 'teaching_methods' ? '#teaching_methods input:checked' : '#learning_tools input:checked';
                            value = Array.from(document.querySelectorAll(selector)).map(cb => cb.value);
                        } else {
                            const input = document.getElementById(fieldId);
                            value = input ? input.value : '';
                        }
                        setPinnedValue(fieldId, value);
                    });
                    showToast('تم تثبيت القسم كافتراضي بنجاح!', 'success');
                }
                updatePinButtonsUI();
            }
            // B. Field-Level Pin Button
            else if (btn.dataset.target) {
                const targetId = btn.dataset.target;
                const isPinned = btn.classList.contains('active');

                if (isPinned) {
                    removePinnedValue(targetId);
                    showToast('تم إلغاء التثبيت الافتراضي.', 'info');
                } else {
                    let value;
                    if (targetId === 'teaching_methods' || targetId === 'learning_tools') {
                        const selector = targetId === 'teaching_methods' ? '#teaching_methods input:checked' : '#learning_tools input:checked';
                        value = Array.from(document.querySelectorAll(selector)).map(cb => cb.value);
                    } else if (targetId === 'plan_table') {
                        value = Array.from(dom.tableBody.querySelectorAll('tr')).map(row => {
                            const rowData = {};
                            row.querySelectorAll('.table-input').forEach(input => rowData[input.dataset.key] = input.value);
                            return rowData;
                        });
                    } else {
                        const input = document.getElementById(targetId);
                        value = input ? input.value : '';
                    }

                    setPinnedValue(targetId, value);
                    showToast('تم تثبيت القيمة كافتراضية بنجاح!', 'success');
                }
                updatePinButtonsUI();
            }
        });

        applyPinnedValues();
    };

    const getArchive = () => JSON.parse(localStorage.getItem(config.keys.archive) || '[]');
    const saveToArchiveDB = (archive) => localStorage.setItem(config.keys.archive, JSON.stringify(archive));

    const saveDataToLocal = () => {
        const data = getFormData();
        if (!data.teacher_name && !data.subject) return showToast("هیڤیدارین ناڤێ ماموستای یان بابەتی بنڤیسە.", "error");
        data.id = generateUniqueId();
        let archive = getArchive();
        archive.unshift(data);
        saveToArchiveDB(archive);
        showToast('پلانا نوى هاتە خەزنکرن!');
        document.getElementById('current_plan_id').value = data.id;
        localStorage.removeItem(config.keys.autosave);
        dom.autosaveStatus.textContent = 'خەزنکریە';
    };

    const renderArchive = () => {
        const archive = getArchive();
        dom.archiveList.innerHTML = archive.length === 0
            ? '<li class="empty-state">چ پلانێن خەزنکری نینن.</li>'
            : archive.map(plan => {
                const lastEdited = new Date(parseInt(plan.id, 36)).toLocaleString('ku-IQ', { dateStyle: 'short', timeStyle: 'short' });
                return `<li data-plan-id="${plan.id}">
                    <div class="archive-item-info"><strong>${plan.subject || 'بێ بابەت'}</strong> - ${plan.teacher_name || 'بێ ناڤ'}<br><small>دۆماهیک دەستکاری: ${lastEdited}</small></div>
                    <div class="archive-item-actions">
                        <button class="action-btn btn-duplicate" title="کۆپیکرن" aria-label="کۆپیکرنا پلانێ"><svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"></path></svg></button>
                        <button class="action-btn btn-load-edit">بارکرن</button>
                        <button class="action-btn btn-delete-archive" style="color: var(--danger-color);">ژێبرن</button>
                    </div>
                </li>`;
            }).join('');
    };

    dom.archiveList.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;

        const planId = e.target.closest('li').dataset.planId;
        const archive = getArchive();
        const plan = archive.find(p => p.id === planId);
        if (!plan) return;

        if (target.classList.contains('btn-load-edit')) {
            loadFormData(plan);
            closeModal(dom.archiveModal);
            showToast('پلان هاتە بارکرن.', 'info');
        } else if (target.classList.contains('btn-delete-archive')) {
            showConfirm(`پشتراستی ژ ژێبرنا پلانێ؟`, () => {
                saveToArchiveDB(archive.filter(p => p.id !== planId));
                renderArchive();
                showToast("پلان هاتە ژێبرن.");
            });
        } else if (target.classList.contains('btn-duplicate')) {
            const newPlan = JSON.parse(JSON.stringify(plan));
            newPlan.id = '';
            newPlan.subject = `${newPlan.subject || ''} (کۆپی)`;
            loadFormData(newPlan);
            closeModal(dom.archiveModal);
            showToast("پلان هاتە کۆپیکرن.", "info");
        }
    });

    const triggerAutosave = () => {
        if (dom.autosaveStatus.textContent !== 'خەزنکرن...') {
            dom.autosaveStatus.textContent = 'خەزنکرن...';
        }
        clearTimeout(autosaveTimeout);
        autosaveTimeout = setTimeout(() => {
            const data = getFormData();
            if (data.tableRows.some(r => r.class || r.topic) || data.teacher_name || data.subject || data.lesson_objective) {
                localStorage.setItem(config.keys.autosave, JSON.stringify(data));
                const time = new Date().toLocaleTimeString('ku-IQ', { hour: '2-digit', minute: '2-digit' });
                dom.autosaveStatus.textContent = `خەزنکری: ${time}`;
            }
        }, config.autosaveDelay);
    };

    const checkAutosave = () => {
        const data = localStorage.getItem(config.keys.autosave);
        if (data) {
            showConfirm("تە پلانەکا نەهاتیە خەزنکرن هەیە. دێ خوازی وێ بزڤرینی؟", () => {
                loadFormData(JSON.parse(data));
                showToast("پلانا خەزنکری هاتە زڤراندن", "info");
            }, () => {
                localStorage.removeItem(config.keys.autosave);
            });
        }
    };

    const themesList = [
        {
            catId: "default",
            group: "الرئيسي والداكن",
            items: [
                { id: "light", name: "الافتراضي الرئيسي", color: "#3498db", secColor: "#2c3e50" },
                { id: "dark", name: "الثيم الليلي", color: "#1a202c", secColor: "#2d3748" }
            ]
        },
        {
            catId: "nature",
            group: "🌿 طبيعة وأعشاب (Nature & Sage)",
            items: [
                { id: "sage-green", name: "مريمية هادئة", color: "#52796f", secColor: "#354f52" },
                { id: "soft-mint", name: "نعناع ناعم", color: "#457b9d", secColor: "#1d3557" },
                { id: "olive-branch", name: "غصن زيتون", color: "#6b705c", secColor: "#3f4238" },
                { id: "forest-mist", name: "ضباب الغابة", color: "#3d5a80", secColor: "#293241" },
                { id: "spring-leaf", name: "ورقة الربيع", color: "#588157", secColor: "#3a5a40" },
                { id: "eucalyptus", name: "يوكاليپتوس", color: "#4a7c59", secColor: "#2b4c36" },
                { id: "moss-stone", name: "حجر الحزاز", color: "#656d4a", secColor: "#414833" },
                { id: "bamboo-pale", name: "خيزران باهت", color: "#78853f", secColor: "#4a5421" },
                { id: "tea-green", name: "شاي أخضر", color: "#557a55", secColor: "#344e34" },
                { id: "pine-needle", name: "إبر الصنوبر", color: "#386641", secColor: "#1b4332" }
            ]
        },
        {
            catId: "sky",
            group: "🌊 بحار وسماء (Sky & Ocean)",
            items: [
                { id: "sky-blue", name: "سماء هادئة", color: "#4a90e2", secColor: "#2c5282" },
                { id: "ocean-breeze", name: "نسيم المحيط", color: "#3a7ca5", secColor: "#16425b" },
                { id: "slate-blue", name: "أزرق صلب", color: "#486581", secColor: "#243b53" },
                { id: "soft-denim", name: "جينز ناعم", color: "#5c6b73", secColor: "#253238" },
                { id: "cloud-grey", name: "غيم رمادي", color: "#627d98", secColor: "#334e68" },
                { id: "cyan-mist", name: "سوان ضبابي", color: "#3b8296", secColor: "#1d4d5a" },
                { id: "navy-light", name: "كحلي فاتح", color: "#335c67", secColor: "#1e383f" },
                { id: "arctic-ice", name: "جليد القطب", color: "#4682b4", secColor: "#264653" },
                { id: "lagoon-soft", name: "بحيرة ناعمة", color: "#2a9d8f", secColor: "#1d6a61" },
                { id: "twilight-sky", name: "شفق سماوي", color: "#4357ad", secColor: "#283468" }
            ]
        },
        {
            catId: "floral",
            group: "🌸 زهور ولطائف (Floral & Pastel)",
            items: [
                { id: "dusty-rose", name: "وردي غباري", color: "#9e5a6c", secColor: "#5c323e" },
                { id: "soft-lavender", name: "خزامى ناعم", color: "#7b68ee", secColor: "#483d8b" },
                { id: "blush-pink", name: "بلش وردي", color: "#b56576", secColor: "#6d3b45" },
                { id: "mauve-mist", name: "موف ضبابي", color: "#88607e", secColor: "#50374a" },
                { id: "plum-soft", name: "برقوق ناعم", color: "#725176", secColor: "#443047" },
                { id: "heather-purple", name: "بنفسجي هادئ", color: "#6b5b95", secColor: "#3f3558" },
                { id: "peach-cream", name: "خوخي كريمي", color: "#b06d50", secColor: "#6b3e2b" },
                { id: "wild-orchid", name: "أوركيد بري", color: "#8e4a77", secColor: "#542b47" },
                { id: "sweet-violet", name: "بنفسج ناعم", color: "#5e5061", secColor: "#362e38" },
                { id: "coral-soft", name: "مرجاني باهت", color: "#a85d56", secColor: "#663530" }
            ]
        },
        {
            catId: "earth",
            group: "🍂 أرض ورمال (Earth & Sand)",
            items: [
                { id: "warm-sand", name: "رمل دافئ", color: "#8c6d58", secColor: "#523f33" },
                { id: "terracotta-pale", name: "فخار باهت", color: "#9d5c4d", secColor: "#5d342a" },
                { id: "taupe-soft", name: "توب هادئ", color: "#7d6e63", secColor: "#493f38" },
                { id: "warm-beige", name: "بيج دافئ", color: "#8a7968", secColor: "#52473c" },
                { id: "coffee-latte", name: "لاتيه قهوة", color: "#7f6a5b", secColor: "#4a3d34" },
                { id: "clay-earth", name: "طين أرضي", color: "#8d5b4c", secColor: "#52342b" },
                { id: "cinnamon-soft", name: "دارسين ناعم", color: "#965737", secColor: "#5b331f" },
                { id: "amber-gold", name: "عنبر خفيف", color: "#9e7832", secColor: "#5d461c" },
                { id: "oak-wood", name: "خشب البلوط", color: "#6e5a47", secColor: "#403429" },
                { id: "chestnut-pale", name: "کستناء باهت", color: "#7a4e3a", secColor: "#472d21" }
            ]
        },
        {
            catId: "slate",
            group: "🩶 رماديات متناسقة (Monochrome & Slate)",
            items: [
                { id: "slate-grey", name: "صلب رمادي", color: "#52606d", secColor: "#323f4b" },
                { id: "charcoal-light", name: "فحم خفيف", color: "#4a5568", secColor: "#2d3748" },
                { id: "silver-stone", name: "حجر فضي", color: "#64748b", secColor: "#334155" },
                { id: "smoke-grey", name: "دخاني ناعم", color: "#5f6c7b", secColor: "#36414e" },
                { id: "graphite-soft", name: "غرافيت هادئ", color: "#485460", secColor: "#1e272e" },
                { id: "steel-cool", name: "حديد بارد", color: "#516273", secColor: "#2c3846" },
                { id: "pebble-grey", name: "حصى رمادي", color: "#6c757d", secColor: "#343a40" },
                { id: "industrial-slate", name: "صخور إندستريال", color: "#3d4852", secColor: "#22292f" },
                { id: "monochrome-soft", name: "أحادي ناعم", color: "#434955", secColor: "#252830" },
                { id: "neutral-minimal", name: "حيادي مبسط", color: "#57606f", secColor: "#2f3542" }
            ]
        }
    ];

    let currentActiveTab = 'all';
    let currentSearchQuery = '';

    const renderThemeTabs = () => {
        const tabsContainer = document.getElementById('themeTabs');
        if (!tabsContainer) return;

        const categories = [
            { id: 'all', name: 'هەمی (52)' },
            { id: 'default', name: 'سەرەکی' },
            { id: 'nature', name: '🌿 سروشت' },
            { id: 'sky', name: '🌊 دەریا و ئاسمان' },
            { id: 'floral', name: '🌸 گوڵ' },
            { id: 'earth', name: '🍂 ئاخ و عەرد' },
            { id: 'slate', name: '🩶 ڕەساسی' }
        ];

        tabsContainer.innerHTML = categories.map(cat =>
            `<button class="theme-tab-btn ${currentActiveTab === cat.id ? 'active' : ''}" data-tab="${cat.id}">${cat.name}</button>`
        ).join('');

        tabsContainer.querySelectorAll('.theme-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentActiveTab = btn.dataset.tab;
                renderThemeTabs();
                renderThemePicker();
            });
        });
    };

    const renderThemePicker = () => {
        const modalBody = document.getElementById('themeModalBody');
        if (!modalBody) return;
        const currentTheme = dom.html.getAttribute('data-theme') || 'light';
        const query = currentSearchQuery.trim().toLowerCase();

        let html = '';
        let totalVisible = 0;

        themesList.forEach(group => {
            if (currentActiveTab !== 'all' && group.catId !== currentActiveTab) return;

            const matchingItems = group.items.filter(item =>
                !query || item.name.toLowerCase().includes(query) || group.group.toLowerCase().includes(query)
            );

            if (matchingItems.length > 0) {
                totalVisible += matchingItems.length;
                html += `<div class="theme-category">
                    <div class="theme-category-title">${group.group}</div>
                    <div class="theme-grid">`;

                matchingItems.forEach(t => {
                    const isActive = currentTheme === t.id ? 'active' : '';
                    const secBg = t.secColor || t.color;
                    html += `<div class="theme-card ${isActive}" data-theme-id="${t.id}">
                        <span class="active-badge"><i class="fas fa-check"></i></span>
                        <div class="theme-swatches-wrapper">
                            <span class="theme-swatch-main" style="background-color: ${t.color};"></span>
                            <span class="theme-swatch-sec" style="background-color: ${secBg};"></span>
                        </div>
                        <span class="theme-card-name">${t.name}</span>
                    </div>`;
                });

                html += `</div></div>`;
            }
        });

        if (totalVisible === 0) {
            html = `<div style="text-align: center; padding: 40px; color: var(--muted-text-color);">
                <i class="fas fa-search" style="font-size: 2rem; margin-bottom: 10px; opacity: 0.5;"></i>
                <p>چ ثيم ب ڤى ناڤى نەهاتن لیدیتن.</p>
            </div>`;
        }

        modalBody.innerHTML = html;

        modalBody.querySelectorAll('.theme-card').forEach(card => {
            card.addEventListener('click', () => {
                const selectedTheme = card.dataset.themeId;
                setTheme(selectedTheme);
                renderThemePicker();
                closeModal(dom.themeModal);
                showToast(`ثيم المختار: ${card.querySelector('.theme-card-name').textContent}`, 'info');
            });
        });
    };

    const setupThemeSearch = () => {
        const searchInput = document.getElementById('themeSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                currentSearchQuery = e.target.value;
                renderThemePicker();
            });
        }
    };

    const setTheme = (themeId) => {
        dom.html.setAttribute('data-theme', themeId);
        localStorage.setItem(config.keys.theme, themeId);
    };

    const toggleTheme = () => {
        const currentTheme = dom.html.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
    };
    const applySavedTheme = () => {
        setTheme(localStorage.getItem(config.keys.theme) || 'light');
    };

    const saveCollapsedState = () => {
        const collapsedIds = Array.from(dom.sections).filter(s => s.classList.contains('collapsed')).map(s => s.id);
        localStorage.setItem(config.keys.collapsedSections, JSON.stringify(collapsedIds));
    };
    const loadCollapsedState = () => {
        const collapsedIds = JSON.parse(localStorage.getItem(config.keys.collapsedSections) || '[]');
        dom.sections.forEach(section => {
            section.classList.toggle('collapsed', collapsedIds.includes(section.id));
        });
        updateToggleAllBtn();
    };
    const updateToggleAllBtn = () => {
        if (!dom.toggleSectionsBtn) return;
        const areAllCollapsed = Array.from(dom.sections).every(s => s.classList.contains('collapsed'));
        const btnText = dom.toggleSectionsBtn.querySelector('span');
        const dict = i18n[currentLang] || i18n.ku;
        if (btnText) {
            btnText.textContent = areAllCollapsed ? (dict.expand_all || "کرنەڤا هەمییان") : (dict.collapse_all || "گرتنا هەمییان");
        }
        dom.toggleSectionsBtn.setAttribute('data-action', areAllCollapsed ? 'expand' : 'collapse');
    };

    const setupEventListeners = () => {
        document.getElementById('newPlanBtn').addEventListener('click', () => {
            showPrompt("ناونیشانێ پلانا نوى بنڤیسە:", "پلانا روژانە یا خواندنێ", (newTitle) => {
                if (newTitle !== null && newTitle.trim() !== "") {
                    clearForm();
                    document.getElementById('planTitle').value = newTitle;
                    showToast("فۆرم بۆ پلانا نوى هاتە پاقژکرن.", "info");
                }
            });
        });

        document.getElementById('saveLocalBtn').addEventListener('click', saveDataToLocal);

        document.getElementById('saveImgBtn').addEventListener('click', () => {
            showToast("دروستکرنا وێنەی...", "info");
            const planElement = document.getElementById('planSheet');
            const container = document.querySelector('.container');
            const originalShadow = container.style.boxShadow;
            container.style.boxShadow = 'none';

            html2canvas(planElement, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: window.getComputedStyle(planElement).backgroundColor || '#ffffff',
                onclone: (doc) => {
                    doc.documentElement.setAttribute('data-theme', dom.html.getAttribute('data-theme'));
                    const clonedSheet = doc.getElementById('planSheet');
                    if (!clonedSheet) return;

                    clonedSheet.querySelectorAll('.no-print, #section_notes').forEach(el => {
                        el.style.display = 'none';
                    });

                    const signature = clonedSheet.querySelector('.print-signature-left');
                    if (signature) {
                        signature.style.display = 'block';
                        signature.style.position = 'absolute';
                        signature.style.bottom = '8px';
                        signature.style.left = '12px';
                        signature.style.fontSize = '10px';
                        signature.style.color = '#333333';
                    }
                }
            }).then(canvas => {
                container.style.boxShadow = originalShadow;
                const a = document.createElement('a');
                a.href = canvas.toDataURL('image/png', 1.0);
                a.download = `پلانا-روژانە-${Date.now()}.png`;
                a.click();
                showToast("وێنە هاتە خەزنکرن ب سەرکەفتیانە!", "success");
            }).catch(err => {
                container.style.boxShadow = originalShadow;
                showToast("کێشەیەک د دروستکرنا وێنەی دا رویدا.", "error");
                console.error("html2canvas error:", err);
            });
        });
        document.getElementById('printPlanBtn').addEventListener('click', () => {
            window.print();
        });

        document.getElementById('saveFileBtn').addEventListener('click', () => {
            const data = getFormData();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `plan-${data.id}.json`; a.click(); URL.revokeObjectURL(a.href);
        });
        document.getElementById('loadFileBtn').addEventListener('click', () => document.getElementById('file-input').click());
        document.getElementById('file-input').addEventListener('change', (e) => {
            const file = e.target.files[0]; if (!file) return; const reader = new FileReader();
            reader.onload = (event) => { try { loadFormData(JSON.parse(event.target.result)); showToast("پلان ژ فایلێ هاتە بارکرن.", 'info'); } catch { showToast("فایلێ هەلبژارتی نە دروستە.", "error"); } };
            reader.readAsText(file); e.target.value = '';
        });

        document.getElementById('planSheet').addEventListener('input', triggerAutosave);

        dom.allTextareas.forEach(ta => {
            let rafId = null;
            ta.addEventListener('input', () => {
                if (rafId) cancelAnimationFrame(rafId);
                rafId = requestAnimationFrame(() => {
                    resizeTextarea(ta);
                    updatePrintableContent(ta);
                });
            });
        });

        document.getElementById('addRowBtn').addEventListener('click', () => createTableRow());

        // Global Dropdown Manager
        document.addEventListener('click', (e) => {
            const actionsMenuBtn = document.getElementById("actionsMenuBtn");
            const userProfileBtn = document.getElementById("userProfileBtn");
            const langSelectBtn = document.getElementById("langSelectBtn");

            const actionsDropdown = document.getElementById("actionsDropdownContent");
            const userDropdown = document.getElementById("userDropdownContent");
            const langDropdown = document.getElementById("langDropdownContent");

            const isClickActions = actionsMenuBtn && actionsMenuBtn.contains(e.target);
            const isClickUser = userProfileBtn && userProfileBtn.contains(e.target);
            const isClickLang = langSelectBtn && langSelectBtn.contains(e.target);

            if (isClickActions) {
                if (userDropdown) userDropdown.classList.remove('show');
                if (langDropdown) langDropdown.classList.remove('show');
                if (actionsDropdown) actionsDropdown.classList.toggle('show');
            } else if (isClickUser) {
                if (actionsDropdown) actionsDropdown.classList.remove('show');
                if (langDropdown) langDropdown.classList.remove('show');
                if (userDropdown) userDropdown.classList.toggle('show');
            } else if (isClickLang) {
                if (actionsDropdown) actionsDropdown.classList.remove('show');
                if (userDropdown) userDropdown.classList.remove('show');
                if (langDropdown) langDropdown.classList.toggle('show');
            } else {
                if (actionsDropdown && !actionsDropdown.contains(e.target)) actionsDropdown.classList.remove('show');
                if (userDropdown && !userDropdown.contains(e.target)) userDropdown.classList.remove('show');
                if (langDropdown && !langDropdown.contains(e.target)) langDropdown.classList.remove('show');
            }
        });

        document.getElementById('archiveBtn').addEventListener('click', () => { renderArchive(); openModal(dom.archiveModal); });
        const updateOkBtn = document.getElementById('updateModalOk');
        if (updateOkBtn) {
            updateOkBtn.addEventListener('click', () => {
                localStorage.setItem('last_seen_app_version', CURRENT_APP_VERSION);
                closeModal(document.getElementById('updateModal'));
            });
        }

        document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
        document.getElementById('theme-selector-btn').addEventListener('click', () => {
            renderThemeTabs();
            renderThemePicker();
            setupThemeSearch();
            openModal(dom.themeModal);
        });

        [dom.archiveModal, dom.confirmModal, dom.promptModal, dom.themeModal, document.getElementById('updateModal'), document.getElementById('authModal'), document.getElementById('aiModal')].forEach(modal => {
            if (!modal) return;
            const closeBtn = modal.querySelector('.modal-close-btn');
            if (closeBtn) {
                closeBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (modal.id === 'updateModal') localStorage.setItem('last_seen_app_version', CURRENT_APP_VERSION);
                    closeModal(modal);
                });
            }
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    if (modal.id === 'updateModal') localStorage.setItem('last_seen_app_version', CURRENT_APP_VERSION);
                    closeModal(modal);
                }
            });
        });

        dom.sections.forEach(section => {
            section.querySelector('.section-header').addEventListener('click', () => {
                section.classList.toggle('collapsed');
                saveCollapsedState();
                updateToggleAllBtn();
            });
        });

        if (dom.toggleSectionsBtn) {
            dom.toggleSectionsBtn.addEventListener('click', () => {
                const action = dom.toggleSectionsBtn.getAttribute('data-action') || 'collapse';
                const shouldCollapse = action === 'collapse';
                dom.sections.forEach(s => s.classList.toggle('collapsed', shouldCollapse));
                saveCollapsedState();
                updateToggleAllBtn();
            });
        }

        // Language Selector Listeners
        const langBtn = document.getElementById('langSelectBtn');
        const langDropdown = document.getElementById('langDropdownContent');
        if (langBtn && langDropdown) {
            document.querySelectorAll('.lang-opt').forEach(opt => {
                opt.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const selectedLang = opt.getAttribute('data-lang');
                    if (selectedLang) {
                        setLanguage(selectedLang);
                        langDropdown.classList.remove('show');
                        showToast(`زمانێ المختار: ${i18n[selectedLang].name}`, 'info');
                    }
                });
            });
        }
        // User Account Dropdown and Modals Listeners
        const userBtn = document.getElementById('userProfileBtn');
        const userDropdown = document.getElementById('userDropdownContent');
        const authModal = document.getElementById('authModal');       // Register modal
        const loginModal = document.getElementById('loginModal');     // Login modal
        const logoutOpt = document.getElementById('logoutUserOption');
        const openRegisterBtn = document.getElementById('openRegisterModalBtn');
        const openLoginBtn = document.getElementById('openLoginModalBtn');

        // User button dropdown toggle is managed globally

        // Open Register Modal button
        if (openRegisterBtn && authModal) {
            openRegisterBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (userDropdown) userDropdown.classList.remove('show');
                openModal(authModal);
            });
        }

        // Open Login Modal button
        if (openLoginBtn && loginModal) {
            openLoginBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (userDropdown) userDropdown.classList.remove('show');
                openModal(loginModal);
            });
        }

        // Switch from login modal to register modal
        const switchToRegBtn = document.getElementById('switchToRegisterBtn');
        if (switchToRegBtn) {
            switchToRegBtn.addEventListener('click', () => {
                closeModal(loginModal);
                openModal(authModal);
            });
        }

        // Close login modal via X and overlay
        if (loginModal) {
            const closeBtn = loginModal.querySelector('.modal-close-btn');
            if (closeBtn) closeBtn.addEventListener('click', () => closeModal(loginModal));
            loginModal.addEventListener('click', (e) => { if (e.target === loginModal) closeModal(loginModal); });
        }

        // 🔥 Logout via Firebase
        if (logoutOpt) {
            logoutOpt.addEventListener('click', async () => {
                try {
                    await fbAuth.signOut();
                    showToast('تم تسجيل الخروج بنجاح.', 'info');
                } catch (err) {
                    console.error('Logout error:', err);
                    showToast('حەڤتە هاتە غەلەت کرن!', 'error');
                }
                if (userDropdown) userDropdown.classList.remove('show');
            });
        }

        // 🔒 Login Form Submit (Firebase Auth + Rate Limiting)
        const loginFormEl = document.getElementById('loginForm');
        if (loginFormEl) {
            loginFormEl.addEventListener('submit', async (e) => {
                e.preventDefault();
                const username = document.getElementById('login_name').value.trim();
                const password = document.getElementById('login_password').value;

                if (!username || !password) {
                    showToast('تكايه ناڤ و کلیل بنڤیسه!', 'error');
                    return;
                }

                // 🛡️ Rate limit check BEFORE attempting Firebase Auth
                if (typeof rlCheck === 'function') {
                    const rl = rlCheck(username);
                    if (!rl.allowed) {
                        showToast(rl.message, 'error');
                        return;
                    }
                }

                // Sanitize input
                const cleanName = typeof sanitize === 'function' ? sanitize(username) : username;

                const submitBtn = loginFormEl.querySelector('button[type="submit"]');
                if (submitBtn) { submitBtn.disabled = true; submitBtn.style.opacity = '0.7'; }

                try {
                    const email = nameToEmail(cleanName);
                    await fbAuth.signInWithEmailAndPassword(email, password);
                    // ✅ Clear rate limit on success
                    if (typeof rlSuccess === 'function') rlSuccess(username);
                    closeModal(loginModal);
                    showToast(`بخێر بێی م. ${cleanName}!`, 'success');
                    loginFormEl.reset();
                } catch (err) {
                    console.error('Login error details:', err);
                    // ❌ Register failed attempt
                    let attemptsLeft = null;
                    if (typeof rlFailed === 'function') {
                        attemptsLeft = rlFailed(username);
                    }

                    const currentLang = window.currentLang || 'ku';

                    const errMsgs = {
                        'auth/user-not-found': {
                            ku: 'ناڤێ ماموستایی نە یێ تۆمارکریە. تكايه پشتڕاست بە کو ناڤی ب دروستی بنڤیسی هەروەک چەوا تە جارا ئێکێ تۆمارکری (بۆ نموونە دگەل بۆشاییان یان پاشگرێن وەک م.).',
                            ckb: 'ناوی مامۆستا تۆمار نەکراوە. تکایە دڵنیابە لە نووسینی ناوەکە بە تەواوی وەک یەکەم جار کە تۆمارت کردووە (بۆ نموونە لەگەڵ بۆشایییەکان یان پاشگرەکانی وەک م.).',
                            ar: 'اسم المعلم غير مسجل. يرجى التأكد من كتابة الاسم تماماً كما سجلته أول مرة (بما في ذلك المسافات أو بادئة م.).',
                            en: 'Teacher name not registered. Please ensure you write the name exactly as registered (e.g., spaces or "M." prefix).'
                        },
                        'auth/wrong-password': {
                            ku: 'کليل خەلاتە! تكايه پشتڕاست بە و دووبارە هەوڵ بدە.',
                            ckb: 'وشەی نهێنی هەڵەیە! تکایە دڵنیابە و دووبارە هەوڵ بدەرەوە.',
                            ar: 'كلمة المرور غير صحيحة. يرجى التأكد وإعادة المحاولة.',
                            en: 'Incorrect password. Please verify and try again.'
                        },
                        'auth/invalid-credential': {
                            ku: 'ناڤێ ماموستایی یان کليل خەلاتە! تكايه پشتڕاست بە کو ناڤی ب دروستی بنڤیسی هەروەک چەوا تە جارا ئێکێ تۆمارکری.',
                            ckb: 'ناوی مامۆستا یان وشەی نهێنی هەڵەیە! تکایە دڵنیابە لە نووسینی ناوەکە بە تەواوی وەک یەکەم جار کە تۆمارت کردووە.',
                            ar: 'اسم المعلم أو كلمة المرور غير صحيحة. يرجى التأكد من كتابة الاسم تماماً كما سجلته أول مرة.',
                            en: 'Incorrect name or password. Please make sure you write the name exactly as registered.'
                        },
                        'auth/network-request-failed': {
                            ku: 'پەیوەندی ب شەبەکێ ڤە نەما! تكايه هێلا ئینترنێتێ پشکنین بکە.',
                            ckb: 'پەیوەندی بە هێڵەوە نەما! تکایە هێڵی ئینتەرنێتەکەت بپشکنە.',
                            ar: 'فشل الاتصال بالشبكة. يرجى التحقق من اتصال الإنترنت.',
                            en: 'Network connection failed. Please check your internet connection.'
                        },
                        'default': {
                            ku: 'ناڤێ ماموستایی یان کلیل خەلاتە!',
                            ckb: 'ناوی مامۆستا یان وشەی نهێنی هەڵەیە!',
                            ar: 'اسم المعلم أو كلمة المرور غير صحيحة!',
                            en: 'Incorrect teacher name or password!'
                        }
                    };

                    const code = err.code || 'default';
                    const category = errMsgs[code] ? code : 'default';
                    let errorMsg = errMsgs[category][currentLang] || errMsgs[category].ku;

                    if (attemptsLeft !== null && attemptsLeft <= 2 && attemptsLeft > 0) {
                        const attemptsMsg = {
                            ku: ` (باقی ${attemptsLeft} هەوڵدان)`,
                            ckb: ` (باقی ${attemptsLeft} هەوڵدان)`,
                            ar: ` (باقي ${attemptsLeft} محاولات)`,
                            en: ` (${attemptsLeft} attempts remaining)`
                        };
                        errorMsg += attemptsMsg[currentLang] || attemptsMsg.ku;
                    }

                    showToast(errorMsg, 'error');
                } finally {
                    if (submitBtn) { submitBtn.disabled = false; submitBtn.style.opacity = '1'; }
                }
            });
        }

        // 🔒 Register Form Submit (Firebase Auth + Firestore + Sanitization)
        const registerFormEl = document.getElementById('registerForm');
        if (registerFormEl) {
            registerFormEl.addEventListener('submit', async (e) => {
                e.preventDefault();
                // Sanitize ALL inputs before processing
                const san = typeof sanitize === 'function' ? sanitize : (s) => s.trim();
                const name = san(document.getElementById('reg_name').value);
                const school = san(document.getElementById('reg_school').value);
                const subject = san(document.getElementById('reg_subject').value);
                const phone = san(document.getElementById('reg_phone') ? document.getElementById('reg_phone').value : '');
                const password = document.getElementById('reg_password').value;
                const confirmPassword = document.getElementById('reg_confirm_password')
                    ? document.getElementById('reg_confirm_password').value
                    : password;

                if (!name || !password) {
                    showToast('تكايه ناڤ و کلیل بنڤیسه!', 'error');
                    return;
                }
                if (password.length < 6) {
                    showToast('کلیل دیواست کووت بی - لانی کم 6 پیت!', 'error');
                    return;
                }
                if (password !== confirmPassword) {
                    showToast('کلیلێن هاتیە نڤیسین وەک ئێک نینن!', 'error');
                    return;
                }

                // Check password strength
                if (typeof checkPasswordStrength === 'function') {
                    const strength = checkPasswordStrength(password);
                    if (strength.level === 'weak') {
                        showToast(`کلیل نەبەس قووت! ${strength.hint}`, 'error');
                        return;
                    }
                }

                const submitBtn = registerFormEl.querySelector('button[type="submit"]');
                if (submitBtn) { submitBtn.disabled = true; submitBtn.style.opacity = '0.7'; }

                try {
                    const email = nameToEmail(name);
                    const userCred = await fbAuth.createUserWithEmailAndPassword(email, password);

                    // Store sanitized data in Firestore
                    await fbDB.collection('users').doc(userCred.user.uid).set({
                        name, school, subject, phone, createdAt: Date.now()
                    });

                    closeModal(authModal);
                    showToast('هەژمارا تە ب سەرکەفتیانە هاتە چێکرن! ✨', 'success');
                    registerFormEl.reset();
                } catch (err) {
                    console.error('Registration failed with error:', err);
                    if (err.code === 'auth/email-already-in-use') {
                        showToast('ئەڤ ناڤە یێ هاتیە تۆمارکرن بەری نوکە!', 'error');
                    } else if (err.code === 'auth/weak-password') {
                        showToast('کلیل نەبەس قووت! لانی کم 6 پیت بنڤیسە.', 'error');
                    } else {
                        showToast('هەڤتە هاتە غەلەت کرن! تكايه ئازار بده.', 'error');
                    }
                } finally {
                    if (submitBtn) { submitBtn.disabled = false; submitBtn.style.opacity = '1'; }
                }
            });
        }

        // --- AI Assistant Events ---
        document.getElementById('openAiAssistantBtn')?.addEventListener('click', () => {
            const topicInput = document.getElementById('aiTopicInput');
            if (topicInput) topicInput.value = '';

            // Load Gemini Settings
            const keyInput = document.getElementById('aiGeminiApiKey');
            const useCheckbox = document.getElementById('aiUseGeminiApi');
            if (keyInput) keyInput.value = localStorage.getItem(config.keys.geminiApiKey) || '';
            if (useCheckbox) useCheckbox.checked = localStorage.getItem(config.keys.geminiApiUse) === 'true';

            const loadingContainer = document.getElementById('aiLoadingContainer');
            if (loadingContainer) loadingContainer.style.display = 'none';
            const progressBar = document.getElementById('aiProgressBar');
            if (progressBar) progressBar.style.width = '0%';
            openModal(document.getElementById('aiModal'));
        });

        // Save Gemini Settings on modification
        document.getElementById('aiUseGeminiApi')?.addEventListener('change', (e) => {
            localStorage.setItem(config.keys.geminiApiUse, e.target.checked);
        });
        document.getElementById('aiGeminiApiKey')?.addEventListener('input', (e) => {
            localStorage.setItem(config.keys.geminiApiKey, e.target.value.trim());
        });

        document.getElementById('copyAiPromptBtn')?.addEventListener('click', () => {
            const topic = document.getElementById('aiTopicInput').value.trim();
            if (!topic) {
                const msgs = {
                    ku: 'هیڤیدارین ناڤێ بابەتێ بنڤیسە بەری کۆپیکردنا فەرمانێ.',
                    ckb: 'تکایە ناوی بابەتەکە بنووسە پێش کۆپیکردنی فەرمانەکە.',
                    ar: 'يرجى كتابة عنوان الموضوع قبل نسخ التوجيه.',
                    en: 'Please write a topic name before copying the prompt.'
                };
                showToast(msgs[currentLang] || msgs.ku, 'error');
                return;
            }
            const subject = document.getElementById('aiSubjectSelect').value;
            const grade = document.getElementById('aiGradeSelect').value;
            const prompt = compileAIPrompt(topic, subject, grade, currentLang);
            
            navigator.clipboard.writeText(prompt).then(() => {
                const toastMsgs = {
                    ku: 'تێکستێ فەرمانا زیرەک هاتە کۆپیکرن! دێ بەرنامێ Gemini ڤەبیت نوکە.',
                    ckb: 'دەقی فەرمانی زیرەک کۆپی کرا! ئێستا بەرنامەی Gemini دەکرێتەوە.',
                    ar: 'تم نسخ نص التوجيه الذكي بنجاح! سيتم فتح موقع/تطبيق Gemini الآن.',
                    en: 'Smart prompt copied to clipboard! Gemini will open now.'
                };
                showToast(toastMsgs[currentLang] || toastMsgs.ku, 'success');
                setTimeout(() => {
                    window.open('https://gemini.google.com/', '_blank');
                }, 1000);
            }).catch(err => {
                showToast('Failed to copy to clipboard', 'error');
            });
        });

        document.getElementById('applyPastedPlanBtn')?.addEventListener('click', () => {
            const pasteArea = document.getElementById('aiPasteArea');
            if (!pasteArea) return;
            let text = pasteArea.value.trim();
            if (!text) {
                const msgs = {
                    ku: 'هیڤیدارین ئەنجامێ وەرگرتی ل ڤێرە دابنێ (Paste).',
                    ckb: 'تکایە وەڵامە وەرگیراوەکە لێرەدا دابنێ.',
                    ar: 'يرجى لصق النتيجة المستلمة أولاً.',
                    en: 'Please paste the received response first.'
                };
                showToast(msgs[currentLang] || msgs.ku, 'error');
                return;
            }

            if (text.startsWith('```')) {
                text = text.replace(/^```json/, '').replace(/```$/, '').trim();
            }

            try {
                const plan = JSON.parse(text);
                const formattedPlan = {
                    objective: plan.objective || '',
                    intro: plan.intro || '',
                    review: plan.review || '',
                    activity: plan.activity || '',
                    homework: plan.homework || '',
                    methods: Array.isArray(plan.methods) ? plan.methods : [],
                    tools: Array.isArray(plan.tools) ? plan.tools : []
                };

                const subject = document.getElementById('aiSubjectSelect').value;
                const grade = document.getElementById('aiGradeSelect').value;
                const topic = document.getElementById('aiTopicInput').value.trim();

                populateLessonPlanUI(formattedPlan, topic, subject, grade);
                closeModal(document.getElementById('aiModal'));
                pasteArea.value = '';
                
                const msgs = {
                    ku: 'ژیرییا دەستکرد پلان ب سەرکەفتیانە دروست کر! 🪄✨',
                    ckb: 'ژیریی دەستکرد پلان بە سەرکەوتوویی دروست کرد! 🪄✨',
                    ar: 'تم تطبيق الخطة بنجاح من الاستجابة المنسوخة! 🪄✨',
                    en: 'Plan successfully applied from pasted response! 🪄✨'
                };
                showToast(msgs[currentLang] || msgs.ku, 'success');
            } catch (err) {
                const msgs = {
                    ku: 'شلوڤەکرنا دەقی ب سەرنەکەفت! تكايه دڵنیابە کو وەڵام ب شێوازێ JSON هاتیە کۆپیکرن ب دروستی.',
                    ckb: 'شیکردنەوەی دەقەکە سەرکەوتوو نەبوو! تکایە دڵنیابە لە کۆپیکردنی وەڵامەکە بە شێوازی JSON بە دروستی.',
                    ar: 'فشل تحليل النص! يرجى التأكد من نسخ النتيجة بصيغة JSON كاملة وبشكل صحيح.',
                    en: 'Failed to parse JSON content! Please make sure you copied the valid JSON output from Gemini.'
                };
                showToast(msgs[currentLang] || msgs.ku, 'error');
                console.error(err);
            }
        });

        document.getElementById('generateAiPlanBtn')?.addEventListener('click', runLocalAIGenerator);

        // --- Voice Dictation Trigger Event ---
        document.addEventListener('click', (e) => {
            const micBtn = e.target.closest('.mic-btn');
            if (micBtn) {
                e.preventDefault();
                e.stopPropagation();
                toggleSpeechRecognition(micBtn.dataset.dictateTarget, micBtn);
            }
        });
    };

    // ==========================================
    // Local Offline AI Lesson Planner Assistant
    // ==========================================
    const runLocalAIGenerator = () => {
        const topicInput = document.getElementById('aiTopicInput');
        const subjectSelect = document.getElementById('aiSubjectSelect');
        const gradeSelect = document.getElementById('aiGradeSelect');
        const generateBtn = document.getElementById('generateAiPlanBtn');
        const loadingContainer = document.getElementById('aiLoadingContainer');
        const progressBar = document.getElementById('aiProgressBar');
        const statusText = document.getElementById('aiStatusText');

        const topic = topicInput ? topicInput.value.trim() : '';
        if (!topic) {
            showToast('تكايه ناڤێ بابەتێ وانەیێ بنڤیسە!', 'error');
            return;
        }

        const subject = subjectSelect ? subjectSelect.value : 'general';
        const grade = gradeSelect ? gradeSelect.value : '1';

        // Check if Gemini API is enabled
        const useGemini = localStorage.getItem(config.keys.geminiApiUse) === 'true';
        const geminiApiKey = localStorage.getItem(config.keys.geminiApiKey) || '';

        if (useGemini) {
            if (!geminiApiKey) {
                const msgs = {
                    ku: 'تكايه کلیلێ API یێ Gemini بنڤیسە یان دۆخێ سەر هێڵ لادە بۆ کارکرن ب شێوەیێ بێ ئینتەرنێت!',
                    ckb: 'تکایە کلیلەی API یی Gemini بنووسە یان دۆخی سەر هێڵ لادە بۆ کارکردن بە شێوەی بێ ئینتەرنێت!',
                    ar: 'يرجى إدخال مفتاح API لـ Gemini أو إيقاف تشغيل الوضع المتصل لاستخدام المولد المحلي.',
                    en: 'Please enter your Gemini API Key or disable Online Mode to use the offline generator.'
                };
                const currentLang = window.currentLang || 'ku';
                showToast(msgs[currentLang] || msgs.ku, 'error');
                return;
            }
            runGeminiAIGenerator(topic, subject, grade, geminiApiKey);
            return;
        }

        if (generateBtn) generateBtn.disabled = true;
        if (loadingContainer) loadingContainer.style.display = 'block';
        if (progressBar) progressBar.style.width = '0%';

        const statusSteps = [
            { limit: 30, text: 'ژیرییا دەستکرد بابەت و پۆلێ شلوڤە دکەت... 🧠' },
            { limit: 70, text: 'جاری ئامادەکرنا ئارمانجێن وانەیێ و گەڕیان... 🪄' },
            { limit: 99, text: 'دارشتنا چالاکی و ئەرکێن قوتابیان ب ڕێکا ناڤخۆیی... ✨' },
            { limit: 100, text: 'ب دوماهی هات! 🚀' }
        ];

        let progress = 0;
        const interval = setInterval(() => {
            if (progress < 100) {
                progress += Math.floor(Math.random() * 15) + 5;
                if (progress > 100) progress = 100;

                if (progressBar) progressBar.style.width = `${progress}%`;

                const step = statusSteps.find(s => progress <= s.limit) || statusSteps[statusSteps.length - 1];
                if (statusText) statusText.textContent = step.text;

                if (progress === 100) {
                    clearInterval(interval);
                    setTimeout(() => {
                        applyAILessonPlan(topic, subject, grade);
                        closeModal(document.getElementById('aiModal'));
                        if (generateBtn) generateBtn.disabled = false;
                        if (loadingContainer) loadingContainer.style.display = 'none';
                        showToast('ژیرییا دەستکرد پلان ب سەرکەفتیانە دروست کر! 🪄✨', 'success');
                    }, 500);
                }
            }
        }, 300);
    };

    const compileAIPrompt = (topic, subjectKey, grade, currentLang) => {
        const langNames = {
            ku: 'Kurdish (Badini dialect using standard Kurdish Arabic alphabet)',
            ckb: 'Kurdish (Sorani dialect using standard Kurdish Arabic alphabet)',
            ar: 'Arabic (اللغة العربية)',
            en: 'English'
        };
        const langName = langNames[currentLang] || langNames.ku;

        const subjectNames = {
            math: 'Mathematics (بیرکاری / الرياضيات)',
            science: 'Science (زانست / العلوم)',
            english: 'English Language (ئینگلیزی / اللغة الإنكليزية)',
            kurdish: 'Kurdish Language (کوردی / اللغة الكردية)',
            arabic: 'Arabic Language (عەرەبی / اللغة العربية)',
            religion: 'Religion / Islamic Education (ئایین / التربية الإسلامية)',
            social: 'Social Studies (کۆمەڵایەتی / الاجتماعيات)',
            art: 'Art Education (هونەر / التربية الفنية)',
            pe: 'Physical Education (وەرزش / التربية الرياضية)',
            skills: 'Life Skills (کارامەیی / المهارات الحياتية)',
            computer: 'Computer Science (کۆمپیوتەر / الحاسوب)',
            biology: 'Biology (زیندەوەر / علم الأحياء)',
            chemistry: 'Chemistry (کیمیا / الكيمياء)',
            physics: 'Physics (فیزیا / الفيزياء)',
            geography: 'Geography (جوگرافیا / الجغرافيا)',
            history: 'History (مێژوو / التاريخ)',
            economics: 'Economics (ئابووری / الاقتصاد)',
            rights: 'Human Rights (ماف / حقوق الإنسان)',
            genocide: 'Genocide Studies (جینۆساید / دراسات الإبادة الجماعية)',
            philosophy: 'Philosophy (فەلسەفە / الفلسفة)',
            general: 'General / Other (گشتی / عام)'
        };
        const subjectName = subjectNames[subjectKey] || subjectKey;

        let curriculumContext = '';
        if (subjectKey === 'math' && grade === '5') {
            curriculumContext = `\n\nIMPORTANT CURRICULUM CONTEXT:\nThe user is teaching Mathematics Grade 5. The official textbook is "Mathematics for All, Grade 5 Basic, Part 2" (بيركاری بۆ هەمووان، پۆلا پێنجێ بنەڕەتی، پەرتووکا قوتابی، پشکادوو). Here are the official chapters/topics covered in this textbook:\n- Unit 1: Numbers Theory (Divisibility, Least Common Multiple - LCM, Greatest Common Factor - GCF, Exponent Form, Evaluate Exponents)\n- Unit 2: Fractions and Mixed Numbers (Fractions and Decimals, Simplest Form, Ordering Fractions, Mixed Numbers)\n- Unit 3: Fractions Operations (Adding & Subtracting Fractions, Common Denominators, Adding & Subtracting Mixed Numbers, Multiplying Natural Numbers by Fractions, Multiplying Fractions)\n- Unit 4: Geometry (Measuring Angles, Circles, Quadrilaterals, Transformations, Solid Figures)\n- Unit 5: Measure (Perimeter, Circumference, Area of Triangles & Parallelograms, Mass, Capacity, Volume)\nEnsure that your generated lesson plan aligns perfectly with these topics and terms. Translate these curriculum concepts accurately into the requested output language (${langName}).\n`;
        }

        const pedagogicalFramework = `\n\nPEDAGOGICAL FRAMEWORK & ACTIVE LEARNING METHODS GUIDE:\n- "play" (Learning through play / التعلم باللعب / یاریکرن): Design a brief educational game or competition where students active-learn concepts.\n- "socratic" (Socratic Method / الحوار السقراطي / سوقراتى): Guide students through questioning and answers rather than lecturing, sparking analytical thinking.\n- "thinking" (Concept/Mental Map / الخريطة الذهنية / نه‌خشێ هزری): Students visualize concepts graphically on whiteboard or papers, drawing connections between subtopics.\n- "singapore" (Singapore Math / الطريقة السنغافورية / سینگاپوری): Focus on Concrete-Pictorial-Abstract transition. Use visual blocks/bar models before abstract numbers.\n- "verbal" (Semantic/Terminology Map / خريطة المفاهيم / نه‌خشێ زاراڤا): Focus on vocabulary building, root meanings, and structural definitions of terms.\n- "kwl" (KWL Chart / جدول التعلم / KWL): Structure warm-up around "What I Know", "What I Want to know", and end-of-lesson "What I Learnt".\n- "hexagon" (Hexagonal Learning / التعلم السداسي / شەش گوشەیی): Hexagon cards representing ideas are linked together, showing multidirectional cause-effect relationships.\n- "hafftaman" (7-E Learning Model / التعلم السباعي / هەڤتە مەن): Cycle through Excite, Explore, Explain, Elaborate, Evaluate, Extend, Exchange.\n- "puzzle" (Jigsaw Puzzle method / أحجية الصور مقطعة / پەزڵ): Cooperative learning where each student masters one piece of information and teaches it to their peers.\n- "evidence" (Inquiry-Based Learning / الاستقصاء العلمي / بەلگەیی): Focus on research, evidence gathering, data analysis, and validating scientific/historical statements.\n\nCLASSROOM TOOLS GUIDELINES:\n- "body_language" (Gesture and movement / لغة الجسد): The teacher uses active roleplay, gestures, or physical enactments to illustrate concepts.\n- "colored_paper" (Work cards / أوراق ملونة): Collaborative group worksheets, flashcards, or sorting tokens.\n- "datashow" / "video" (Digital projector / عرض البيانات): Injected media to illustrate highly visual, microscopic, or historical events.\n- "special_questions" (Differentiated questions / أسئلة تمايزية): Target weak, average, and talented students specifically.\n- "group" (Teamwork / مجموعات): Ensure activities mention role assignments (scribe, presenter, timekeeper).\nEnsure that whenever you select a method or tool in the JSON response, the "activity" and "intro" descriptions must explicitly detail how that method and tool are practically implemented.\n`;

        let kurdishSpecificInstructions = '';
        if (currentLang === 'ku') {
            kurdishSpecificInstructions = `\nDIALECT RULES FOR KURDISH BADINI (ku):\n- Use Badini dialect words: "پەرتووك" (not کتێب), "قوتابی" (not خوێندکار), "بەرسڤ" (not وەڵام), "پسیار" (not پرسیار), "دەفتەر" (not دەفتەرەکە), "ڤەکری" (not کراوە), "چەوا" (not چۆن), "ل سەر" (not لەسەر), "ل" (not لە), "نڤیسین" (not نووسین), "بووری" (not ڕابردوو), "کارکرن" (not کارکردن).\n- Verbs should use Badini prefixes and suffixes: e.g. "دروست بکەت" (not دروست بکات), "فێر ببیت" (not فێر بێت).\n- Ensure spelling uses correct Kurdish Unicode characters (e.g., standard "ڕ" and "ڵ" where appropriate, correct "ە" and "ێ").\n`;
        } else if (currentLang === 'ckb') {
            kurdishSpecificInstructions = `\nDIALECT RULES FOR KURDISH SORANI (ckb):\n- Use Sorani dialect words: "کتێب" or "پەڕتووک", "قوتابی" or "خوێندکار", "وەڵام" (not بەرسڤ), "پرسیار" (not پسیار), "کراوە" (not ڤەکری), "چۆن" (not چەوا), "لەسەر" (not ل سەر), "لە" (not ل), "نووسین" (not نڤیسین), "ڕابردوو" (not بووری).\n- Verbs should use Sorani prefixes and suffixes: e.g. "دروست بکات" (not دروست بکەت), "فێر ببێت" (not فێر ببیت).\n- Ensure spelling uses correct Kurdish Unicode characters (e.g., standard "ڕ" and "ڵ" where appropriate, correct "ە" and "ێ").\n`;
        }

        const prompt = `You are a professional lesson planning assistant for schools. Write a completely unique, highly creative, and detailed daily lesson plan for the topic: "${topic}", subject: "${subjectName}", and grade: "${grade}".${curriculumContext}${pedagogicalFramework}
IMPORTANT: Do NOT use generic or templated phrases. The objective, warm-up (intro), review, activity, and homework MUST be specifically custom-tailored to the technical nuances of the topic (${topic}) for this particular subject (${subjectName}) and grade level (${grade}), rather than general outlines. Make it extremely realistic and practical for a school teacher, ensuring high variety and zero repetitive sentences.
The response MUST be a single raw JSON object matching this schema EXACTLY:
{
  "objective": "Detailed, clear, educational objective for the lesson",
  "intro": "Engaging warm-up activity (2-5 minutes)",
  "review": "Quick review of previous concepts (3-5 minutes)",
  "activity": "Main classroom learning activity (25-30 minutes), group work, explanation, and practice",
  "homework": "Specific homework assignment matching the topic (2-3 minutes)",
  "methods": ["play", "socratic", "thinking", "singapore", "verbal", "kwl", "hexagon", "hafftaman", "puzzle", "evidence"],
  "tools": ["book", "poster", "pen", "body_language", "colored_paper", "science", "map", "student", "whiteboard", "audio", "field_visit", "video", "datashow", "special_questions", "internet", "group"]
}
Notes for methods:
- "thinking" stands for Concept/Mental Map (نەخشێ هزری)
- "verbal" stands for Semantic/Terminology Map (نەخشێ زاراڤا)
Select only the methods and tools from the provided list that are relevant and appropriate for this lesson.
Output language requirement: The fields "objective", "intro", "review", "activity", and "homework" MUST be written completely in the ${langName} language. Do not mix other languages. Use standard educational terminology in the requested language.${kurdishSpecificInstructions}

Example of expected detailed quality (shown in English for schema illustration, but you must output in ${langName}):
{
  "objective": "Students will construct and solve addition equations using multi-digit numbers, applying place value charts to resolve real-world pricing scenarios.",
  "intro": "Show two shopping cards with items costing 120 and 345 dinars. Ask students: 'If you want to buy both, how do you add them up quickly? Let's write down your estimates on the board.' (3 minutes)",
  "review": "Conduct a quick verbal game where students call out place values of numbers like 4,050 to ensure they remember units, tens, and hundreds. (4 minutes)",
  "activity": "Walk the students through place value addition steps on the whiteboard using colored markers for carry-overs. Then, divide the class into cooperative groups of 4 and distribute store catalogues. Each group chooses three items, writes addition sums on worksheets, and helps weaker group members. The teacher monitors and offers live feedback. (25 minutes)",
  "homework": "Select and write down the costs of three appliances in your home, construct addition equations, and solve them in your notebook to share with classmates tomorrow. (3 minutes)",
  "methods": ["play", "thinking"],
  "tools": ["book", "whiteboard", "colored_paper"]
}`;
        return prompt;
    };

    const runGeminiAIGenerator = (topic, subjectKey, grade, apiKey) => {
        const generateBtn = document.getElementById('generateAiPlanBtn');
        const loadingContainer = document.getElementById('aiLoadingContainer');
        const progressBar = document.getElementById('aiProgressBar');
        const statusText = document.getElementById('aiStatusText');

        if (generateBtn) generateBtn.disabled = true;
        if (loadingContainer) loadingContainer.style.display = 'block';
        if (progressBar) progressBar.style.width = '10%';

        const currentLang = window.currentLang || 'ku';

        const statusMsgs = {
            ku: {
                step1: 'پەیوەندی ب داتابەیسا Gemini دهێتەکرن... 🌐',
                step2: 'ژیرییا دەستکرد بابەت و پۆلێ شلوڤە دکەت... 🧠',
                step3: 'دارشتنا پلانا نوی یا وانەیێ... 🪄',
                err: 'شەبەکەیێ خەلەتییەک دروستکر! لادانا بۆ مۆلیدا بێ ئینتەرنێت...'
            },
            ckb: {
                step1: 'پەیوەندی بە داتابەیسی Gemini دەکرێت... 🌐',
                step2: 'ژیریی دەستکرد بابەت و پۆلەکە شیکار دەکات... 🧠',
                step3: 'داڕشتنی پلانی نوێی وانەکە... 🪄',
                err: 'تۆڕەکە هەڵەیەکی دروستکرد! گەڕانەوە بۆ مۆلیدەی بێ ئینتەرنێت...'
            },
            ar: {
                step1: 'جاري الاتصال بقاعدة بيانات Gemini... 🌐',
                step2: 'يقوم الذكاء الاصطناعي بتحليل الموضوع والصف... 🧠',
                step3: 'جاري صياغة خطة الدرس الجديدة... 🪄',
                err: 'حدث خطأ في الاتصال! جاري التحويل للمولد المحلي...'
            },
            en: {
                step1: 'Connecting to Gemini API... 🌐',
                step2: 'AI is analyzing topic and grade... 🧠',
                step3: 'Generating new lesson plan content... 🪄',
                err: 'Network error! Falling back to local offline generator...'
            }
        };
        const msg = statusMsgs[currentLang] || statusMsgs.ku;

        if (statusText) statusText.textContent = msg.step1;
        if (progressBar) progressBar.style.width = '30%';

        const prompt = compileAIPrompt(topic, subjectKey, grade, currentLang);

        setTimeout(() => {
            if (statusText) statusText.textContent = msg.step2;
            if (progressBar) progressBar.style.width = '60%';
        }, 1000);

        fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    responseMimeType: 'application/json',
                    temperature: 0.7,
                    maxOutputTokens: 2048
                }
            })
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('API request failed');
                }
                return response.json();
            })
            .then(data => {
                if (statusText) statusText.textContent = msg.step3;
                if (progressBar) progressBar.style.width = '90%';

                let text = data.candidates[0].content.parts[0].text.trim();
                if (text.startsWith('```')) {
                    text = text.replace(/^```json/, '').replace(/```$/, '').trim();
                }

                const plan = JSON.parse(text);

                const formattedPlan = {
                    objective: plan.objective || '',
                    intro: plan.intro || '',
                    review: plan.review || '',
                    activity: plan.activity || '',
                    homework: plan.homework || '',
                    methods: Array.isArray(plan.methods) ? plan.methods : [],
                    tools: Array.isArray(plan.tools) ? plan.tools : []
                };

                setTimeout(() => {
                    if (progressBar) progressBar.style.width = '100%';

                    populateLessonPlanUI(formattedPlan, topic, subjectKey, grade);

                    closeModal(document.getElementById('aiModal'));
                    if (generateBtn) generateBtn.disabled = false;
                    if (loadingContainer) loadingContainer.style.display = 'none';

                    const successMsgs = {
                        ku: 'پلان ژ لایێ ژیرییا دەستکرد یا Gemini ڤە ب سەرکەفتیانە هاتە دروستکرن! 🪄✨',
                        ckb: 'پلان لە لایەن ژیریی دەستکردی Gemini بە سەرکەوتوویی دروستکرا! 🪄✨',
                        ar: 'تم توليد الخطة بنجاح بواسطة ذكاء Gemini! 🪄✨',
                        en: 'Lesson plan successfully generated by Gemini AI! 🪄✨'
                    };
                    showToast(successMsgs[currentLang] || successMsgs.ku, 'success');
                }, 800);
            })
            .catch(err => {
                console.error('Gemini API Error:', err);
                if (statusText) statusText.textContent = msg.err;
                if (progressBar) progressBar.style.width = '95%';

                setTimeout(() => {
                    applyLocalFallback(topic, subjectKey, grade);
                }, 2000);
            });
    };

    const applyLocalFallback = (topic, subjectKey, grade) => {
        const generateBtn = document.getElementById('generateAiPlanBtn');
        const loadingContainer = document.getElementById('aiLoadingContainer');

        applyAILessonPlan(topic, subjectKey, grade);

        closeModal(document.getElementById('aiModal'));
        if (generateBtn) generateBtn.disabled = false;
        if (loadingContainer) loadingContainer.style.display = 'none';
        const currentLang = window.currentLang || 'ku';
        const msgs = {
            ku: 'ژیرییا دەستکرد پلان ب سەرکەفتیانە دروست کر! 🪄✨',
            ckb: 'ژیریی دەستکرد پلان بە سەرکەوتوویی دروست کرد! 🪄✨',
            ar: 'تم توليد الخطة بنجاح بواسطة المولد المحلي! 🪄✨',
            en: 'Lesson plan successfully generated offline! 🪄✨'
        };
        showToast(msgs[currentLang] || msgs.ku, 'success');
    };

    const localAIDatabase = {
        math: [
            {
                keywords: ['جمع', 'كۆكرن', 'addition', '+'],
                objective: 'قوتابی ل دوماهییا وانەیێ بنەما و چەمکێن کۆکرنا ژمارێن فرە-خانەیی بە دروستی فێر ببیت، بتوانێت نیشانا کۆکرنێ (+) بکاره بینیت، و پاشکەوتێن ڕیزبەندی کۆم بکات ب شێوەیەکێ دروست بۆ چارەسەرکردنا پرسیارێن ژمارەیی یێن ژیانا ڕۆژانە.',
                intro: 'نیشاندانی دوو دەستە پێنوس یان کەرەستەیێن سادە یێن پۆلی بە جیاواز بە قوتابیان و پسیارکردن: ئەگەر ئەڤان پێکەوە کۆم بکەین دێ بنە چەند؟ تۆمارکردنی وەڵامان ل سەر تەختە و گەنگەشەکرن ل سەر مانا زیادبوونێ (٣ خولەک).',
                review: 'پێداچوونەوە و لێکدانا بنەمایی یا کۆکرنا ژمارێن سادە ژ ١ تا ٢٠ ب شێوازێ کایەکا خێرا یا پرسیار و وەڵامێن بەکۆم د پۆلێ دا (٤ خولەک).',
                activity: 'شلوڤەکرنا پرۆسەیا کۆکرنێ بە ڕێکارێن خانەیی (یەکەکان، دەهەکان، سەدەکان) لەسەر تەختەی ڕەش. پێشکەشکردنی سِێ نموونەیێن ورد یێن کۆکرنا بە کۆم و بە جیاواز. دابەشکردنی پۆلێ بۆ گرووپێن ٣ تا ٥ قوتابی بۆ کارکردن ل سەر ڕاهێنانێن لاپەرەکا تایبەت و هاوکاریکردنا قوتابیێن لاواز، و پاشان پێشکەشکردنی وەڵامێن گرووپان ل سەر تەختە ژلایێ قوتابیانەوە (٢٣ خولەک).',
                homework: 'چارەسەرکردنا پرسیار و ڕاهێنانێن لاپەرە ٢٥ و ٢٦ ژ پەڕتووکا فەرمی یا قوتابی، و نڤیسینا سێ ژمارێن پێنج-خانەیی و کۆمکردنا وان د دەفتەرێ دا (٣ خولەک).',
                methods: ['play', 'verbal', 'singapore'],
                tools: ['whiteboard', 'colored_paper', 'student']
            },
            {
                keywords: ['ضرب', 'لێكدانی', 'multiplication', 'جار'],
                objective: 'قوتابی بتوانێت خشتێ لێکدانێ بە دروستی فێر ببیت، لە چەمکی لێکدان وەک کۆکردنەوەیەکی دووبارە تێبگات، و پرسیار و کێشە کورتەکانی لێکدانێ چارەسەر بکەت.',
                intro: 'پێشاندانا چەمکێ لێکدانێ وەک پرۆسەیەکا کۆکرنەکا دووبارە ب بەکارهێنانی کەرەستە و بلۆکان (نموونە: ٣ کۆمەڵە و هەر کۆمەڵەیەک ٣ بلۆک) (٣ خولەک).',
                review: 'پێداچوونەوەیا خێرا ل سەر کۆکرنا دووبارە یا ژمارەکان و نووسینیان لەسەر تەختێ ڕەش (٤ خولەک).',
                activity: 'پێشاندانی خشتەی لێکدان لەسەر تەختە و ڕوونکردنەوەی شێوازی کارکردنی. ئەنجامدانی ڕاهێنانی بەکۆم لەگەڵ قوتابیان بە شێوەی کایە و گۆرانی پیتەکان. دابەشکردنی قوتابیان بۆ گرووپ بۆ چارەسەرکردنی کورتە پرسیاری لێکدان لەسەر کارتەکان و پێشاندانی وەڵامەکان ل سەر تەختەی سپی (٢٣ خولەک).',
                homework: 'خەفزکردنا خشتێ لێکدانێ ژ ٢ تا ٥ د دەفتەرێ دا و نووسینی هر خشتەیەک بۆ سێ جاران بە ڕێکی (٣ خولەک).',
                methods: ['socratic', 'thinking', 'verbal'],
                tools: ['whiteboard', 'book']
            },
            {
                keywords: ['ملیون', 'ملیار', 'million', 'billion', 'مەزن'],
                objective: 'قوتابی ل دوماهییا وانەیێ بنەما و چەمکێن ژمارێن مەزن (مەلیون و ملیار) بنڤیسیت و بخوێنیتەوە، بشێت خانەیێن بهایێ جێگۆڕکێ یێن وان دیار بکەت و پرسیاران پێ چارەسەر بکەت ب شێوەیەکێ دروست و ڕێک.',
                intro: 'پێشاندانا چیکەکێ یاری یان پارەیەکێ مەزنی چاپکری (مەلیون دینار) و پسیارکردن ژ قوتابیان: ئەگەر هەکە مە دەهـ جاران ئەڤ بڕە هەبیت دێ بیتە چەند؟ دێ پێزانینان ل سەر کۆمکرنا سفران گەنگەشە کەین (٣ خولەک).',
                review: 'پێداچوونەوەیا خێرا ل سەر خانەیێن بهایێ جێگۆڕکێ یێن پێشتر (تا کلتورێ سەدان و هزاران) ل سەر تەختێ ڕەش (٤ خولەک).',
                activity: 'شلوڤەکرنا بابەتێ (مەلیون و ملیار) ل سەر تەختێ سپی ب کێشانا خشتێ بەهایێ جهی (یەکەیان، هزاران، ملیۆنان، ملیاران) بۆ ڕوونکردنەوەیا بەهایێ جهی یێ ژماران ب دروستی. پاشان دابەشکردنا قوتابیان بۆ گروپێن سێ کەسی بۆ خواندن و نڤیسینا ژمارێن مەزن یێن د ناڤ لاپەڕێن پەڕتووکێ دا دیارکری، و ڕاهێنانا کرداری ل سەر خواندنا دەنگ ب دەنگ و گۆڕینی شێوازێ ژمارەیی بۆ شێوازێ پەیڤی د ناڤ پۆلێ دا (٢٣ خولەک).',
                homework: 'چارەسەرکردنا پرسیارێن لاپەرە ٢٨ و ٢٩ ژ پەرتۆکا قوتابی، و نڤیسینا سێ ژمارێن پێکهاتوو ژ مەلیون و ملیار د دەفتەرێ دا (٣ خولەک).',
                methods: ['play', 'thinking', 'singapore'],
                tools: ['whiteboard', 'colored_paper', 'student']
            },
            {
                keywords: ['هندسة', 'هەندەسە', 'geometry', 'شكل', 'سێگۆشە', 'چوارگۆشە', 'بازنە'],
                objective: 'قوتابی د وانەیێ دا بشێت جورێن شێوەیێن ئەندازەیی (سێگۆشە، چوارگۆشە, بازنە) و لایەن و گۆشەیێن وان دیار بکەت و ژ یەکتر جیاواز بکەت ب دروستی.',
                intro: 'پێشاندانا کەرەستەیێن ژیانا ڕۆژانە (وەک ڕاستەکێ، کلاوێ یاری، پەرداخ) و ناساندنی شێوەیێ ئەندازەیی یێ هەر یەک ژ وان (٣ خولەک).',
                review: 'پێداچوون ل سەر هێڵێن ڕاست و هێڵێن چەماو و چەمکێن سەرەکی یێن ئەندازەیی (٤ خولەک).',
                activity: 'کێشانا شێوەیێن ئەندازەیی سەرەکی ل سەر تەختێ سپی، پێشاندانا تایبەتمەندیێن هەر شێوەیەکێ (ژمارەیا لایان و گۆشەکان). دابەشکردنا کارتا ڕەنگاوڕەنگ بەسەر قوتابیان دا بۆ دروستکردنی شێوەیێن ئەندازەیی ب بەکارهێنانی داوی یان داران و ناڤکرنا پێکپاتەیێن وان بەکۆم (٢٣ خولەک).',
                homework: 'دۆزینەوەیا پێنج شێوەیێن ئەندازەیی جیاواز د مال دا و نڤیسینا ناڤێن وان د دەفتەرێ دا (٣ خولەک).',
                methods: ['discovery', 'thinking', 'hexagon'],
                tools: ['whiteboard', 'colored_paper']
            }
        ],
        science: [
            {
                keywords: ['ماء', 'ئاڤ', 'water', 'دورة', 'باران'],
                objective: 'قوتابی د قۆناغێن جیاواز یێن خولا ئاڤێ (هەلمین، چڕبوون، بارین) بگەهیت و گرنگیا ئاڤێ بۆ ژیانێ و هاوسەنگییا ژینگەهێ بزانیت.',
                intro: 'پسیارکردن ل سەر بارانێ و کا چەوا دهێتە خوارێ و ئاڤا سەر عەردی کیڤە دچیت و چەوا دروست دەبێت؟ (٣ خولەک).',
                review: 'پێداچوونەوەیا بابەتێ سەرچاوێن سروشتی یێن ئاڤێ د جیهانێ دا و سەرچاوەکانی (٤ خولەک).',
                activity: 'پێشاندانا وێنە و ڤیدیۆ ل سەر خولا ئاڤێ و چاوانییا هەلمین و چڕبوونا ئاڤێ ب ئەنجامدانی تاقیکردنەوەیەکا سادە ب ئاڤا گەرم د پۆلێ دا بۆ دۆزینەوەیا ڕاستییا زانستی بە شێوەی بەکۆم (٢٣ خولەک).',
                homework: 'کێشانی خولا ئاڤێ د دەفتەرێ دا و ڕەنگکرنا وێ بە تەواوی و پێشکەشکردنی لە وانەی داهاتوودا (٣ خولەک).',
                methods: ['discovery', 'thinking', 'socratic'],
                tools: ['poster', 'video']
            },
            {
                keywords: ['أحياء', 'ژینناسی', 'biology', 'خلية', 'تەندروست', 'نبات', 'خوراکی', 'گیانەوەر'],
                objective: 'قوتابی ب دروستی چەمکێ ئەندامێن زیندوو و پێکپاتەیا خانەیا ڕووەکی و گیانەوەری فێر ببیت و بتوانێت کار و گرنگیا هەر بەشەکێ شلوڤە بکەت.',
                intro: 'نیشاندانی وێنەیەکا میکرۆسکۆپی یا خانەکا زیندوو یان گەڵایەکێ شین و پسیارکردن: ئەڤ بەرهەمە مەزنە ژ چ هاتیە دروستکرن؟ (٣ خولەک).',
                review: 'پێداچوونەوەیا جیاوازیێن سەرەکی یێن د ناڤبەرا زیندەوەران و نازیندەوەران دا (٤ خولەک).',
                activity: 'ڕوونکردنەوەیا پێکپاتەیا خانەیێ (ناوک، پەنیر، سایتۆپلازم) ل سەر تەختە بە بەکارهێنانی پۆستەرەکێ ڕەنگاوڕەنگ. قوتابی دێ شێوازێ بەراوردکرنا خانەیێ ب کارگەیەکێ بچووک گەنگەشە کەن و د شێوەیێ گروپان دا وێنەیێ خانەیێ کێشن و ناڤان بنڤیسن (٢٣ خولەک).',
                homework: 'نڤیسینا پێنج خالان ل سەر جیاوازیێن د ناڤبەرا خانەیا ڕووەکی و خانەیا گیانەوەری د دەفتەرێ دا (٣ خولەک).',
                methods: ['discovery', 'thinking', 'socratic'],
                tools: ['poster', 'video', 'book']
            },
            {
                keywords: ['طبيعة', 'سروشت', 'nature', 'ژینگەهـ', 'بيئة', 'هاوسەنگی'],
                objective: 'قوتابی تێگەهشتن و هەستیارییەکا باش ل سەر ژینگەهـ و سروشت و پاراستنی داروبار و گیانەوەران و هاوسەنگییا ژینگەهێ بدەستڤەبینیت.',
                intro: 'پێشاندانا کورتە ڤیدیۆیەکێ ل سەر دارستانەکا جوان و پسیارکردن کا چەوا مرۆڤ دکارن ژینگەهێ بپارِێزن و کاریگەری لەسەر ژیانیان چییە (٣ خولەک).',
                review: 'پێداچوونەوەیا مانا ژینگەهێ و پێکپاتەیێن وێ یێن زیندەوەر و نازیندەوەر د سروشتدا (٤ خولەک).',
                activity: 'گەنگەشەکرن ل سەر زنجیرەیا خۆراکی د سروشتێ دا و چاوانییا کاریگەرییا ئێک ئەندام ل سەر تەڤایا ژینگەهێ. قوتابی د گرووپان دا کورتە فۆرمەکێ بۆ پاراستنی سروشتی د پۆلێ دا ئامادە دکەن و پێشاندانی وێ دکەن (٢٣ خولەک).',
                homework: 'بنڤیسە چ کارەک تە دڤێت ئەنجام بدەی بۆ کێمکرنا پیسبوونا ژینگەهێ د گەڕەکا خوە دا بۆ پاراستنی سروشتی (٣ خولەک).',
                methods: ['thinking', 'verbal', 'puzzle'],
                tools: ['video', 'poster']
            }
        ],
        english: [
            {
                keywords: ['greeting', 'hello', 'introductions', 'hi'],
                objective: 'Students will be able to greet classmates with "Hello/Hi", ask "What\'s your name?", and answer "My name is..." with high confidence and proper English pronunciation.',
                intro: 'Walk into the classroom waving and saying "Hello!" enthusiastically to get students\' attention, initiating a fun greeting sequence (3 mins).',
                review: 'Review English alphabet letters song to refresh verbal capabilities (4 mins).',
                activity: 'Model greeting dialogues on the board. Let students stand up and practice greetings with at least 3 peers in the classroom, followed by representative group roleplaying at the front of the class (23 mins).',
                homework: 'Practice introducing yourself to family members in English at home and write a 3-line dialogue in your notebook (3 mins).',
                methods: ['play', 'verbal'],
                tools: ['student', 'audio']
            }
        ],
        kurdish: [
            {
                keywords: ['پیتێن', 'letters', 'ئەلفوبێ', 'زمان'],
                objective: 'قوتابی بتوانێت پیتا دیاریکراو بناسێت، بنووسێت و لەگەڵ وشەکاندا لێکیان بداتەوە بە شێوەیەکێ دروست د دەفتەر و تەختەدا.',
                intro: 'نیشاندانی چەند وێنەیەکی سەرنجڕاکێش کە بە پیتی نوێ دەست پێ دەکەن بۆ ڕاکێشانا چاڤان و ڕوونکردنەوەی بە کورتە چیرۆکێک (٣ خولەک).',
                review: 'پێداچوونەوەی خێرا بە پیتەکانی پێشوو بە شێوازی یاری وێنەکان ل سەر تەختێ ڕەش بە شێوازێ بەکۆم (٤ خولەک).',
                activity: 'فێرکردنی شێوازی دەنگ و نڤیسینی پیتی نوێ لەسەر تەختە و ڕاهێنانی قوتابیان لەسەر دەفتەرەکانیان، دابەشکردنی قوتابیان بۆ دوو گرووپ بۆ نووسینی وشەکان لەسەر کێبڕکێ (٢٣ خولەک).',
                homework: 'نڤیسینی پیتی نوێ بۆ پێنج جاران لە دەفتەردا بە خەتەکا جوان و ڕێک بە بەکارهێنانی ڕەنگەکان (٣ خولەک).',
                methods: ['verbal', 'puzzle'],
                tools: ['whiteboard', 'poster']
            }
        ],
        arabic: [
            {
                keywords: ['حروف', 'أبجدية', 'قراءة', 'لغة'],
                objective: 'أن يتعرف الطالب على الحرف الجديد صوتاً ورسماً وكتابةً، ويقرأ كلمات تحتوي عليه بشكل صحيح.',
                intro: 'عرض مجسمات أو صور تبدأ بالحرف الجديد وسؤال الطلاب عن أسمائها لتشويقهم (3 دقائق).',
                review: 'مراجعة سريعة للحروف السابقة بطريقة البطاقات الخاطفة السريعة (4 دقائق).',
                activity: 'شرح طريقة لفظ الحرف وكتابته بأشكاله المختلفة على السبورة، وحل تدريبات الكتاب المدرسي بشكل جماعي وثنائي (23 دقيقة).',
                homework: 'كتابة الحرف الجديد مع حركاته الثلاث في دفتر الواجب الدراسي (3 دقائق).',
                methods: ['verbal', 'discovery'],
                tools: ['whiteboard', 'book']
            }
        ]
    };

    const populateLessonPlanUI = (plan, topic, subjectKey, grade) => {
        const dict = i18n[currentLang] || i18n.ku;
        const subjectName = dict['opt_' + subjectKey] || subjectKey;

        document.getElementById('subject').value = subjectName;

        document.getElementById('lesson_objective').value = plan.objective || '';
        document.getElementById('introduction').value = plan.intro || '';
        document.getElementById('review').value = plan.review || '';
        document.getElementById('main_activity').value = plan.activity || '';
        document.getElementById('homework').value = plan.homework || '';

        document.querySelectorAll('#teaching_methods input').forEach(cb => {
            cb.checked = plan.methods.includes(cb.value);
        });
        document.querySelectorAll('#learning_tools input').forEach(cb => {
            cb.checked = plan.tools.includes(cb.value);
        });

        const rows = document.querySelectorAll('#scheduleTableBody tr');
        if (rows.length > 0) {
            const classInput = rows[0].querySelector('input[data-key="class"]');
            if (classInput) {
                const dict = i18n[currentLang] || i18n.ku;
                classInput.value = `${dict.class_label || 'Grade'} ${grade}`;
            }
            const topicInput = rows[0].querySelector('input[data-key="topic"]');
            if (topicInput) {
                topicInput.value = topic;
            }
        }

        const allTAs = [
            'lesson_objective', 'introduction', 'review', 'main_activity', 'homework'
        ];
        allTAs.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.dispatchEvent(new Event('input'));
        });

        triggerAutosave();
    };

    const applyAILessonPlan = (topic, subjectKey, grade) => {
        let plan = null;

        const dbList = localAIDatabase[subjectKey];
        if (dbList) {
            const query = topic.toLowerCase();
            plan = dbList.find(item =>
                item.keywords.some(kw => query.includes(kw))
            );
        }

        if (!plan) {
            plan = generateDynamicAIPlan(topic, subjectKey, grade);
        }

        populateLessonPlanUI(plan, topic, subjectKey, grade);
    };

    const generateDynamicAIPlan = (topic, subjectKey, grade = '1') => {
        const getHash = (str) => {
            let hash = 0;
            for (let i = 0; i < str.length; i++) {
                hash = (hash << 5) - hash + str.charCodeAt(i);
                hash |= 0;
            }
            return Math.abs(hash);
        };

        const h = getHash(topic);
        const sShift = getHash(subjectKey || 'general');
        const gShift = parseInt(grade) || 1;

        const oIdx = (h + sShift + gShift + 1) % 4;
        const iIdx = (h + sShift + gShift + 2) % 4;
        const rIdx = (h + sShift + gShift + 3) % 4;
        const aIdx = (h + sShift + gShift + 4) % 4;
        const hwIdx = (h + sShift + gShift + 5) % 4;

        const kurdishSyn = {
            objectives: [
                (t) => `قوتابی ل دوماهییا وانەیێ بنەما و چەمکێن سەرەکی یێن بابەتێ (${t}) بە دروستی فێر ببیت، بتوانێت پێناسیەکا زانستی بۆ دەستنیشان بکەت، و پێکهاتەیان دیار بکەت ب شێوەیەکێ دروست بۆ چارەسەرکردنا پرسیارێن تایبەت.`,
                (t) => `ئارمانجا سەرەکی ئەوە کو قوتابی بشێت بابەتێ (${t}) بگەهیت و پێکهاتەیێن جیاواز یێن دیار بکەت، و شارەزاییەکا باش د چارەسەرکرنا پرسیارێن پێوەندیدار دا دەستڤەبینیت دگەل هاوڕێیان.`,
                (t) => `فێربوونا چەمکێن دەستپێکی و پێشکەفتی یێن بابەتێ (${t}) و چاوانییا بەکارهێنانا ڤان زانیارییان د ژیانا ڕۆژانە دا بە شێوازەکێ کرداری و دروست و ب دەستڤەئانینا کارامەیان.`,
                (t) => `پەرەپێدانی شیانێن قوتابیان د بابەتێ (${t}) دا، ب شێوازەکێ کو بتوانن هەموو بەش و مۆدێلێن جیاواز یێن ڤی بابەتی بناسن و شیكاری بۆ بکەن ب دروستی.`
            ],
            intros: [
                (t) => `پیشاندانی وێنە یان نموونەیەکی کەتوار ژ ژیانا ڕۆژانە یێ پێوەندیدار بە بابەتێ نوو (${t}) بۆ ڕاکێشانا چاڤان و سەرنجا قوتابیان د پۆلێ دا و نووسینی ناڤان (٣ خولەک).`,
                (t) => `پێشکەشکردنی کورتە چیرۆکەکا سەرنجڕاکێش یان دیاردەیەکا سروشتی ل سەر بابەتێ (${t}) و ئاراستەکردنی پسیارەکا کراوە بۆ هاندانا مێشکێ قوتابیان و پشکداریکردنا وان (٣ خولەک).`,
                (t) => `دەستپێکرنی وانەیێ ب پێشاندانی هێما یان کەرەستەیەکی فێرکاری یێ کەتوار کو بە ڕاستەوخۆ گرێدای بابەتێ (${t}) یە و پسیارکردن ژ قوتابیان بۆ دۆزینەوەیا ڕاستییان (٣ خولەک).`,
                (t) => `گەنگەشەکرن و گفتوگۆیەکی کورت لەگەڵ قوتابیان دەربارەی تێبینییەکانیان ل سەر بابەتێ (${t}) و چۆن د ژیانا خوە دا دبینن و چارەسەر دکەن (٣ خولەک).`
            ],
            reviews: [
                (t) => `پێداچوونەوەیا خێرا ل سەر بنەما و زانیاریێن پێشین یێن قوتابیان دەربارەی (${t}) ب ڕێکا پسیار و وەڵامێن بەکۆم ل سەر تەختێ سپی (٤ خولەک).`,
                (t) => `گرێدانی وانەیا ڕابردوو ب وانەیا نوو ل سەر بابەتێ (${t}) بە نووسینی چەند وشە یان یاسایەکی سەرەکی ل سەر تەختەی ڕەش بۆ نووکرنەوەیا زانیارییان (٤ خولەک).`,
                (t) => `پێداچوون ل سەر وانەیا پێشوو ب کایەکا کورت یا دەقیقی دا کو قوتابی تێدا پێوەندییا زانیارییێن خوە ب بابەتێ نوو (${t}) دیار بکەن (٤ خولەک).`,
                (t) => `هەڵسەنگاندن و پێداچوونەوەی خێرا بە کارامەییەکانی پێشوو یێن قوتابیان کو پشتگیری بابەتێ نوو یێ (${t}) دکەن ل سەر تەختێ ڕەش (٤ خولەک).`
            ],
            activities: [
                (t) => `شلوڤەکرن و ڕوونکردنەوەیا بەتر و وردەکاریێن بابەتێ (${t}) ل سەر تەختەی ڕەش ب پێشاندانی چەمکان و نیشاندانی چەندین نموونە و یاسایێن کرداری یێن جیاواز دگەل چارەسەرکردنا وان ب پشكدارییا قوتابیان. پاشان دابەشکردنی پۆلێ بۆ گروپێن کارکەر یێن بچووک (٣ تا ٥ قوتابی) بۆ ڕاهێنان و چارەسەرکردنی پرسیارێن لاپەڕێن پەڕتووکێ و دروستکردنی کێبڕکێ د ناڤبەرا وان دا و هاندانی قوتابیێن لاواز ژلایێ هاوڕێیەکانیانەوە (٢٣ خولەک).`,
                (t) => `پێشاندانی بابەتێ (${t}) بە شێوازێ وێنەیی یان ب بەکارهێنانی کارت و مۆدێلان. فێرکردنی قوتابیان بۆ بەراوردکردن و دۆزینەوەیا پەیوەندییان د بابەتێ نوو دا. دابەشکردنی پۆل بۆ تیمێن جیاواز بۆ کارکردنی پراکتیکی لەسەر دەفتەرەکانیان و پێشکەشکردنی وەڵامەکان ل سەر تەختە ژلایێ نوێنەرێ هەر گرووپەکێ ڤە و پێدانی فیدباک ژلایێ مامۆستا ڤە (٢٣ خولەک).`,
                (t) => `ڕوونکردنەوەیا تێۆری یا گشتگیر ل سەر بابەتێ (${t}) و پاشان ئەنجامدانی چالاکیەکا کرداری ب بەکارهێنانی کەرەستە و پۆستەرێن فێرکاری. دابەشکردنی قوتابیان بۆ گرووپێن جیاواز بۆ دیاریکردن و دەستنیشانکردنی پێکهاتەیان، و نووسینی ڕاپۆرتەکا کورت ل سەر ئەنجامان د دەفتەرێ دا ب هەڤکاری و وردبینی (٢٣ خولەک).`,
                (t) => `شرحکردنی پرۆسە و چەمکێن بابەتێ (${t}) ل سەر تەختێ سپی بە نموونەی کرداری ژ پەڕتووکا فەرمی. دابەشکردنی کارتێن کار بەسەر قوتابیان دا بۆ چارەسەرکردنی بە کۆم و بە جیاواز، پاشان ئەنجامدانی گفتوگۆیەکی گشتی د پۆلێ دا بۆ دڵنیابوون لە تێگەهشتنی گشتی یێ بابەتێ وانەیێ (٢٣ خولەک).`
            ],
            homeworks: [
                (t) => `چارەسەرکردن و نڤیسینا پرسیار و ڕاهێنانێن بەشێ (${t}) د پەڕتووکا فەرمی یا قوتابی دا ل لاپەڕێن دیاریکری د دەفتەرا ئەرکێ مال دا ب خەتەکا جوان و ڕێکخستی (٣ خولەک).`,
                (t) => `نڤیسینی سێ نموونەیێن جیاواز ل سەر بەکارهێنانی بابەتێ (${t}) د ژیانا ڕۆژانە دا و کێشانی وێنەیەکا کورت ل سەر بابەت د دەفتەرێ دا بۆ هەلسەنگاندنێ (٣ خولەک).`,
                (t) => `چارەسەرکرنا ڕاهێنانێن بەشێ (${t}) ژ پەڕتووکا ڕاهێنانان و نڤیسینی کورتەیەکا سادە یا پێکهاتوو ژ سێ دێڕان ل سەر وانەیا نوو (٣ خولەک).`,
                (t) => `ئامادەکردنی پرسیارەک و وەڵامەک لەسەر بابەتێ نوێ یێ (${t}) د دەفتەرێ دا بە یارمەتی خێزانێ بۆ پشکنین د وانەیا داهاتوودا (٣ خولەک).`
            ]
        };

        const soraniSyn = {
            objectives: [
                (t) => `قوتابی لە کۆتایی وانەکەدا بنەما و چەمکە سەرەکییەکانی بابەتی (${t}) بە دروستی فێر ببێت، بتوانێت پێناسەیەکی زانستی بۆ دەستنیشان بکات، و پێکهاتەکان دیار بکات بە شێوازێکی دروست بۆ چارەسەرکردنی پرسیارە تایبەتەکان.`,
                (t) => `ئامانجی سەرەکی ئەوەیە کە قوتابی بتوانێت لە بابەتی (${t}) تێبگات و پێکهاتە جیاوازەکان دیار بکات، و شارەزاییەکی باش لە چارەسەرکردنی پرسیارە پەیوەندیدارەکاندا بەدەستبهێنێت لەگەڵ هاوڕێکانیدا.`,
                (t) => `فێربوونی چەمکە سەرەتایی و پێشەکەوتووەکانی بابەتی (${t}) و چۆنيەتی بەکارهێنانی ئەم زانیارییانە لە ژیانی ڕۆژانەدا بە شێوازێکی کرداری و دروست و بەدەستهێنانی کارامەیییەکان.`,
                (t) => `پەرەپێدانی تواناکانی قوتابیان لە بابەتی (${t}) دا، بە شێوازێک کە بتوانن هەموو بەش و مۆدێلە جیاوازەکانی ئەم بابەتە بناسن و شیکاری بۆ بکەن بە دروستی.`
            ],
            intros: [
                (t) => `پیشاندانی وێنە یان نموونەیەکی ڕاستەقینە لە ژیانی ڕۆژانە کە پەیوەندیدارە بە بابەتی نوێ (${t}) بۆ ڕاکێشانی سەرنجی قوتابیان لە پۆلدا و نووسینی ناوەکان (٣ خولەک).`,
                (t) => `پێشکەشکردنی کورتە چیرۆکێکی سەرنجڕاکێش یان دیاردەیەکی سروشتی لەسەر بابەتی (${t}) و ئاراستەکردنی پرسیارێکی کراوە بۆ هاندانی مێشکی قوتابیان و بەشداریپێکردنیان (٣ خولەک).`,
                (t) => `دەستپێکردنی وانەکە بە پیشاندانی هێما یان کەرەستەیەکی فێرکاری ڕاستەقینە کە بە ڕاستەوخۆ گرێدراوی بابەتی (${t}) یە و پرسیارکردن لە قوتابیان بۆ دۆزینەوەی ڕاستییەکان (٣ خولەک).`,
                (t) => `گفتوگۆیەکی کورت لەگەڵ قوتابیان دەربارەی تێبینییەکانیان لەسەر بابەتی (${t}) و چۆن لە ژیانی خۆیاندا دەیبینن و چارەسەری دەکەن (٣ خولەک).`
            ],
            reviews: [
                (t) => `پێداچوونەوەی خێرا لەسەر بنەما و زانیارییە پێشینەکانی قوتابیان دەربارەی (${t}) بە ڕێگای پرسیار و وەڵامەکانی بەکۆم لەسەر تەختەی سپی (٤ خولەک).`,
                (t) => `گرێدانی وانەی ڕابردوو بە وانەی نوێ لەسەر بابەتی (${t}) بە نووسینی چەند وشە یان یاسایەکی سەرەکی لەسەر تەختەی ڕەش بۆ نوێکردنەوەی زانیارییەکان (٤ خولەک).`,
                (t) => `پێداچوونەوە لەسەر وانەی پێشوو بە یارییەکی کورت کە قوتابیان تێیدا پەیوەندی زانیارییەکانی خۆیان بە بابەتی نوێ (${t}) دیار بکەن (٤ خولەک).`,
                (t) => `هەڵسەنگاندن و پێداچوونەوەی خێرا بە کارامەییەکانی پێشووی قوتابیان کە پاڵپشتی بابەتی نوێی (${t}) دەکەن لەسەر تەختەی ڕەش (٤ خولەک).`
            ],
            activities: [
                (t) => `شیکردنەوە و ڕوونکردنەوەی زیاتر و وردەکارییەکانی بابەتی (${t}) لەسەر تەختەی ڕەش بە پیشاندانی چەمکەکان و پیشاندانی چەندین نموونە و یاسای کرداری جیاواز لەگەڵ چارەسەرکردنیان بە بەشداری قوتابیان. پاشان دابەشکردنی پۆلەکە بۆ گرووپی بچووک (٣ تا ٥ قوتابی) بۆ ڕاهێنان و چارەسەرکردنی پرسیارەکانی لاپەڕەکانی پەڕتووکەکە و دروستکردنی کێبڕکێ لە نێوانیاندا (٢٣ خولەک).`,
                (t) => `پیشاندانی بابەتی (${t}) بە شێوازی وێنەیی یان بە بەکارهێنانی کارت و مۆدێلەکان. فێرکردنی قوتابیان بۆ بەراوردکردن و دۆزینەوەی پەیوەندییەکان لە بابەتی نوێدا. دابەشکردنی پۆل بۆ تیمە جیاوازەکان بۆ کارکردنی پراکتیکی لەسەر دەفتەرەکانیان و پێشکەشکردنی وەڵامەکان لەسەر تەختە لەلایەن نوێنەری هەر گرووپێکەوە (٢٣ خولەک).`,
                (t) => `ڕوونکردنەوەی تیۆری گشتگیر لەسەر بابەتی (${t}) و پاشان ئەنجامدانی چالاکییەکی کرداری بە بەکارهێنانی کەرەستە و پۆستەرە فێرکارییەکان. دابەشکردنی قوتابیان بۆ گرووپە جیاوازەکان بۆ دیاریکردن و دەستنیشانکردنی پێکهاتەکان، و نووسینی ڕاپۆرتێکی کورت لەسەر ئەنجامەکان لە دەفتەردا (٢٣ خولەک).`,
                (t) => `شیکردنەوەی پرۆسە و چەمکەکانی بابەتی (${t}) لەسەر تەختەی سپی بە نموونەی کرداری لە پەڕتووکی فەرمی. دابەشکردنی کارتی کار بەسەر قوتابیاندا بۆ چارەسەرکردنی بە کۆم، پاشان ئەنجامدانی گفتوگۆیەکی گشتی لە پۆلدا بۆ دڵنیابوون لە تێگەیشتنی گشتی (٢٣ خولەک).`
            ],
            homeworks: [
                (t) => `چارەسەرکردن و نووسینی پرسیار و ڕاهێنانەکانی بەشی (${t}) لە پەڕتووکی فەرمی قوتابیدا لە لاپەڕە دیاریکراوەکان لە دەفتەری ئەرکی ماڵەوەدا بە خەتێکی جوان و ڕێکخراو (٣ خولەک).`,
                (t) => `نووسینی سێ نموونەی جیاواز لەسەر بەکارهێنانی بابەتی (${t}) لە ژیانی ڕۆژانەدا و کێشانی وێنەیەکی کورت لەسەر بابەتەکە لە دەفتەردا بۆ هەڵسەنگاندن (٣ خولەک).`,
                (t) => `چارەسەرکردنی ڕاهێنانەکانی بەشی (${t}) لە پەڕتووکی ڕاهێنانەکان و نووسینی کورتەیەکی سادە کە پێکهاتبێت لە سێ دێڕ لەسەر وانە نوێیەکە (٣ خولەک).`,
                (t) => `ئامادەکردنی پرسیارێک و وەڵامێک لەسەر بابەتی نوێی (${t}) لە دەفتەردا بە یارمەتی خێزان بۆ پێداچوونەوە لە وانەی داهاتوودا (٣ خولەک).`
            ]
        };

        const arabicSyn = {
            objectives: [
                (t) => `أن يتعرف الطالب في نهاية الحصّة الدراسية على المفاهيم والقواعد الأساسية الخاصة بموضوع (${t}) بشكل صحيح، وأن يتمكن من تطبيق القوانين لحل التمارين بدقة وموضوعية.`,
                (t) => `يهدف هذا الدرس إلى تمكين الطالب من استيعاب وفهم فكرة (${t}) وتحديد عناصره المختلفة، واكتساب مهارة جيدة في حل المسائل الحسابية والعملية المرتبطة به مع الزملاء.`,
                (t) => `فهم المبادئ الأولية والمتقدمة لموضوع (${t}) وكيفية استخدام هذه المعلومات والمهارات في الحياة اليومية بشكل عملي ومستقل وتطبيق القوانين بنجاح.`,
                (t) => `تطوير قدرات الطلاب التحليلية في موضوع (${t})، بحيث يستطيعون التعرف على الأشكال والنماذج المختلفة للموضوع وحل المشكلات المتعلقة بها بكل سهولة.`
            ],
            intros: [
                (t) => `عرض صور أو عينات ملموسة من واقع الحياة اليومية مرتبطة بالموضوع الجديد (${t}) لجذب انتباه الطلاب واهتمامهم في الصف وطرح الأسئلة الحوارية (3 دقائق).`,
                (t) => `تقديم قصة قصيرة مشوقة أو ظاهرة علمية/طبيعية حول موضوع (${t}) وطرح سؤال مفتوح لتنشيط التفكير والذهن لدى المتعلمين وحثهم على الإجابة (3 دقائق).`,
                (t) => `بدء الدرس بعرض رمز أو وسيلة تعليمية مجسدة ترتبط مباشرة بدرس (${t}) وسؤال الطلاب عن معلوماتهم السابقة حولها لاستثارة الشغف لديهم (3 دقائق).`,
                (t) => `إجراء مناقشة وحوار قصير مع الطلاب حول مشاهداتهم اليومية لموضوع (${t}) وكيف يرونه في البيئة المحيطة بهم وسبل الاستفادة العملية منه (3 دقائق).`
            ],
            reviews: [
                (t) => `إجراء مراجعة سريعة للمعلومات والخبرات السابقة للطلاب حول موضوع (${t}) عن طريق أسئلة وأجوبة تفاعلية على السبورة لتقييم المكتسبات (4 دقائق).`,
                (t) => `ربط الدرس السابق بالدرس الجديد حول موضوع (${t}) بكتابة بعض الكلمات أو القوانين المحورية على السبورة لتنشيط الذاكرة وتسهيل الفهم (4 دقائق).`,
                (t) => `مراجعة المفاهيم السابقة بلعبة تعليمية قصيرة يربط فيها الطالب معلوماته القديمة بموضوع درس اليوم (${t}) بطريقة تنافسية وممتعة (4 دقائق).`,
                (t) => `تقييم سريع للمهارات السابقة المكتسبة التي تدعم موضوع الدرس الجديد (${t}) من خلال بطاقات خاطفة وأسئلة شفوية سريعة (4 دقائق).`
            ],
            activities: [
                (t) => `شرح وتوضيح تفاصيل موضوع (${t}) على السبورة البيضاء مع كتابة المفاهيم العلمية والقوانين الرياضية، وتقديم أمثلة عملية متعددة وحلها بمشاركة تفاعلية من الطلاب. ثم تقسيم الصف إلى مجموعات صغيرة (3 إلى 5 طلاب) للعمل على حل تمارين الكتاب المدرسي وتشجيع التعاون ومساعدة الطلاب الضعفاء من قبل أقرانهم وتوجيه المعلم لهم (23 دقيقة).`,
                (t) => `عرض موضوع (${t}) بطريقة بصرية باستخدام بطاقات تعليمية أو مجسمات، وتعليم الطلاب كيفية استنتاج العلاقات وحل المسائل في مجموعات ثنائية على دفاترهم، ثم يقوم ممثل كل مجموعة بعرض الحل على السبورة وتصحيحه جماعياً وإبداء الملاحظات الهامة (23 دقيقة).`,
                (t) => `تقديم شرح نظري وافٍ لموضوع (${t}) ثم إجراء نشاط عملي تطبيقي باستخدام وسائل إيضاح، حيث يعمل الطلاب في مجموعات لتطبيق الخطوات وتدوين الملاحظات والاستنتاجات في دفاترهم ومناقشتها للوصول للنتائج (23 دقيقة).`,
                (t) => `شرح العملية الحسابية/العلمية الخاصة بموضوع (${t}) من خلال أمثلة الكتاب الرسمي، وتوزيع أوراق عمل على الطلاب لحلها جماعياً وفردياً، ثم فتح باب النقاش العام للتأكد من فهم جميع الطلاب لهدف الدرس المخطط له (23 دقيقة).`
            ],
            homeworks: [
                (t) => `حل كتابة الواجبات والتمارين الخاصة بموضوع (${t}) في الدفتر المدرسي من الصفحات المحددة في الكتاب المنهجي بخط واضح ومرتب لتأكيد الفهم (3 دقائق).`,
                (t) => `كتابة ثلاثة أمثلة متنوعة حول كيفية الاستفادة من موضوع (${t}) في الحياة اليومية ورسم توضيح بسيط للدرس في دفتر الواجب كنشاط إثرائي (3 دقائق).`,
                (t) => `حل تدريبات كتاب النشاط الخاصة بدرس (${t}) وكتابة ملخص بسيط لا يتجاوز ثلاثة أسطر يلخص ما تعلمه الطالب اليوم في الحصة الدراسية (3 دقائق).`,
                (t) => `تحضير سؤال وإجابة مبتكرة حول موضوع الدرس الجديد (${t}) في الدفتر لمراجعته في بداية الحصة القادمة مع زملاء الصف (3 دقائق).`
            ]
        };

        const englishSyn = {
            objectives: [
                (t) => `Students will be able to identify, understand, and apply the core principles and structures of (${t}) accurately in their practical and written exercises.`,
                (t) => `To enable students to comprehend the main concept of (${t}), explain its different components, and gain strong problem-solving skills in related activities.`,
                (t) => `To build a solid understanding of both basic and advanced features of (${t}) and discuss how to use this knowledge in daily real-life situations.`,
                (t) => `To develop students' analytical skills regarding (${t}), allowing them to categorize different models and solve textbook exercises independently.`
            ],
            intros: [
                (t) => `Introduce the topic (${t}) by showing real-world images or objects to trigger interest and spark a short classroom discussion (3 mins).`,
                (t) => `Start the lesson with an engaging short story or scenario related to (${t}) and ask an open question to stimulate active learning (3 mins).`,
                (t) => `Whip up excitement by putting a card or symbol representing (${t}) on the board and asking students to guess its relevance (3 mins).`,
                (t) => `Begin with a quick warm-up talk about what students already know or observe in their surroundings regarding (${t}) (3 mins).`
            ],
            reviews: [
                (t) => `Conduct a quick interactive Q&A session to review students' prior knowledge and assumptions about (${t}) (4 mins).`,
                (t) => `Connect the previous lesson with the new topic (${t}) by writing key vocabulary words or rules on the whiteboard (4 mins).`,
                (t) => `Review prerequisite skills using a short check-in activity that bridges prior concepts to the current lesson on (${t}) (4 mins).`,
                (t) => `Evaluate past grammar/vocabulary concepts that support the comprehension of today's topic (${t}) using flashcards (4 mins).`
            ],
            activities: [
                (t) => `Explain the details of (${t}) on the board with key definitions and grammar/math patterns, providing practical examples. Divide the class into small groups (3 to 5 students) to solve workbook exercises together, encouraging peer teaching and collective explanation (23 mins).`,
                (t) => `Present the topic of (${t}) visually with charts or cards. Guide students to identify connections and practice dialogue/equations in pairs on their work sheets, followed by student presentations at the board (23 mins).`,
                (t) => `Provide a comprehensive theoretical overview of (${t}), then run a hands-on learning activity. Students work in groups to note down observations, complete sentences, and construct summary guides (23 mins).`,
                (t) => `Demonstrate the main patterns of (${t}) using textbook exercises. Distribute task sheets for individual and group practice, ending with a whole-class review to assess learning outcomes (23 mins).`
            ],
            homeworks: [
                (t) => `Complete all assigned workbook questions on (${t}) in your notebook with clean and organized handwriting (3 mins).`,
                (t) => `Write three sentences illustrating how (${t}) is used in your daily life, and draw a simple sketch showing the concept (3 mins).`,
                (t) => `Solve exercises in the supplementary activity book for (${t}) and write a 3-line summary of what you learned today (3 mins).`,
                (t) => `Create one question and its answer based on today's lesson of (${t}) in your notebook to share with a partner tomorrow (3 mins).`
            ]
        };

        let selectedSyn = kurdishSyn;
        if (currentLang === 'ckb') selectedSyn = soraniSyn;
        else if (currentLang === 'ar') selectedSyn = arabicSyn;
        else if (currentLang === 'en') selectedSyn = englishSyn;

        let methods = ['verbal', 'thinking'];
        let tools = ['whiteboard', 'book'];

        if (subjectKey === 'math') {
            methods = ['play', 'verbal', 'thinking'];
            tools = ['whiteboard', 'student'];
        } else if (subjectKey === 'science') {
            methods = ['discovery', 'thinking', 'socratic'];
            tools = ['poster', 'video'];
        } else if (subjectKey === 'english') {
            methods = ['play', 'verbal'];
            tools = ['student', 'audio'];
        }

        return {
            objective: selectedSyn.objectives[oIdx](topic),
            intro: selectedSyn.intros[iIdx](topic),
            review: selectedSyn.reviews[rIdx](topic),
            activity: selectedSyn.activities[aIdx](topic),
            homework: selectedSyn.homeworks[hwIdx](topic),
            methods: methods,
            tools: tools
        };
    };

    // --- Voice Dictation (Speech-to-Text) Logic ---
    let activeRecognition = null;
    let activeMicBtn = null;

    const toggleSpeechRecognition = (targetId, btn) => {
        const recognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!recognitionClass) {
            showToast('الإدخال الصوتي غير مدعوم في متصفحك حالياً.', 'error');
            return;
        }

        const targetInput = document.getElementById(targetId);
        if (!targetInput) return;

        if (activeRecognition) {
            activeRecognition.stop();
            if (activeMicBtn === btn) {
                return;
            }
        }

        const recognition = new recognitionClass();
        recognition.continuous = true;
        recognition.interimResults = false;

        let langCode = 'ar-IQ';
        if (currentLang === 'en') {
            langCode = 'en-US';
        } else {
            // Check the current subject or content to choose language
            const subjectVal = (document.getElementById('subject')?.value || '').toLowerCase();
            const isEnglishSubject = subjectVal.includes('english') || subjectVal.includes('ئینگلیزی') || subjectVal.includes('انجليزي') || subjectVal.includes('انكليزي');
            if (isEnglishSubject) {
                langCode = 'en-US';
            } else {
                langCode = 'ar-IQ'; // Fallback to fully supported Arabic (Iraq)
            }
        }

        recognition.lang = langCode;

        recognition.onstart = () => {
            activeRecognition = recognition;
            activeMicBtn = btn;
            btn.classList.add('mic-active');
            btn.innerHTML = '<i class="fas fa-microphone-slash"></i>';

            const startMsgs = {
                ku: 'جاری الاستماعە... تو دکاری نوکە باخڤی 🎙️',
                ckb: 'جاری الاستماعە... دەتوانی ئێستا قسە بکەیت 🎙️',
                ar: 'جاري الاستماع... يمكنك التحدث الآن 🎙️',
                en: 'Listening... You can speak now 🎙️'
            };
            showToast(startMsgs[currentLang] || startMsgs.ku, 'info');
        };

        recognition.onresult = (event) => {
            const resultText = event.results[event.results.length - 1][0].transcript;
            const spacer = targetInput.value ? ' ' : '';
            targetInput.value += spacer + resultText;
            targetInput.dispatchEvent(new Event('input'));
        };

        recognition.onerror = (e) => {
            console.error('Speech recognition error:', e);
            btn.classList.remove('mic-active');
            btn.innerHTML = '<i class="fas fa-microphone"></i>';

            const errMsgs = {
                'not-allowed': {
                    ku: 'پێدانا دەستووردانێ بۆ مایکڕۆفۆنێ هاتە ڕەتکرن! تکایە ڕێگە بدە.',
                    ckb: 'مۆڵەتی بەکارهێنانی مایکرۆفۆن ڕەتکرایەوە! تکایە ڕێگە بدە.',
                    ar: 'تم رفض إذن الوصول إلى الميكروفون! يرجى تفعيل الإذن من إعدادات المتصفح.',
                    en: 'Microphone permission denied! Please enable it in browser settings.'
                },
                'no-speech': {
                    ku: 'چ دەنگ نەهاتنە بیستن! تکایە نێزیکی مایکڕۆفۆنێ ببە و دووبارە باخڤە.',
                    ckb: 'هیچ دەنگێک نەبیسترا! تکایە لە مایکرۆفۆنەکە نزیک ببنەوە و دووبارە قسە بکەن.',
                    ar: 'لم يتم كشف أي صوت! يرجى التحدث بوضوح بالقرب من الميكروفون.',
                    en: 'No speech detected! Please speak clearly near the microphone.'
                },
                'network': {
                    ku: 'خەلەتی د پەيوەندییا ئینتەرنێتێ دا! بۆ کارکرنا مایکڕۆفۆنێ پێدڤی ب ئینتەرنێتێ هەیە.',
                    ckb: 'هەڵە لە پەیوەندی ئینتەرنێت! بۆ کارکردنی مایکرۆفۆن پێویستت بە ئینتەرنێت هەیە.',
                    ar: 'خطأ في الشبكة! خدمة الإملاء الصوتي تتطلب اتصالاً بالإنترنت.',
                    en: 'Network error! Speech recognition requires an internet connection.'
                },
                'default': {
                    ku: 'خەلەتییەک د مایکڕۆفۆنێ دا ڕوویدا: ' + e.error,
                    ckb: 'هەڵەیەک لە مایکرۆفۆنەکەدا ڕوویدا: ' + e.error,
                    ar: 'حدث خطأ في الاستماع: ' + e.error,
                    en: 'Speech recognition error: ' + e.error
                }
            };

            const code = e.error || 'default';
            const category = errMsgs[code] ? code : 'default';
            const errorMsg = errMsgs[category][currentLang] || errMsgs[category].ku;
            showToast(errorMsg, 'error');
        };

        recognition.onend = () => {
            btn.classList.remove('mic-active');
            btn.innerHTML = '<i class="fas fa-microphone"></i>';
            if (activeRecognition === recognition) {
                activeRecognition = null;
                activeMicBtn = null;

                const endMsgs = {
                    ku: 'تۆمارکرن هاتە ڕاگرتن.',
                    ckb: 'تۆمارکردن ڕاگیرا.',
                    ar: 'توقف الاستماع.',
                    en: 'Listening stopped.'
                };
                showToast(endMsgs[currentLang] || endMsgs.ku, 'info');
            }
        };

        recognition.start();
    };

    // Service Worker & PWA Installation Logic
    let deferredPrompt;
    const registerPWA = () => {
        const installBtn = document.getElementById('pwa-install-btn');
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true || localStorage.getItem('pwa_installed') === 'true';

        if (isStandalone && installBtn) {
            installBtn.style.display = 'none';
        }

        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('./sw.js')
                    .then((reg) => console.log('PWA ServiceWorker registered:', reg.scope))
                    .catch((err) => console.log('ServiceWorker error:', err));
            });
        }

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            if (installBtn && !isStandalone) {
                installBtn.style.display = 'inline-flex';
            }
        });

        window.addEventListener('appinstalled', () => {
            localStorage.setItem('pwa_installed', 'true');
            if (installBtn) installBtn.style.display = 'none';
            showToast('تم تثبيت التطبيق بنجاح!', 'success');
        });

        if (installBtn) {
            installBtn.addEventListener('click', async () => {
                if (deferredPrompt) {
                    deferredPrompt.prompt();
                    const { outcome } = await deferredPrompt.userChoice;
                    if (outcome === 'accepted') {
                        localStorage.setItem('pwa_installed', 'true');
                        installBtn.style.display = 'none';
                        showToast('تم تثبيت التطبيق بنجاح!', 'success');
                    }
                    deferredPrompt = null;
                } else {
                    showToast('لتثبيت التطبيق: من قائمة المتصفح (⋮) اختر "إضافة إلى الشاشة الرئيسية" أو "تثبيت التطبيق"', 'info');
                }
            });
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        handlePreloader();
        applySavedTheme();
        setLanguage(currentLang);
        setupEventListeners();
        updateUserUI();
        initPinSystem();
        clearForm();
        checkAutosave();
        loadCollapsedState();
        registerPWA();
        dom.allTextareas.forEach(updatePrintableContent);
    });
})();