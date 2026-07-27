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
            pinnedValues: 'lessonPlanPinned_v6'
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
        },
        ckb: {
            name: "سۆرانی",
            dir: "rtl",
            planTitle: "پلانی ڕۆژانەی وانەوتنەوە",
            schoolName: "قوتابخانەی ...ی بنەڕەتی",
            theme_btn: "ڕووکار (50)",
            install_btn: "دابەزاندنی بەرنامە",
            actions_btn: "کردارەکان",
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
        },
        ar: {
            name: "العربية",
            dir: "rtl",
            planTitle: "الخطة اليومية للتدريس",
            schoolName: "مدرسة ... الابتدائية",
            theme_btn: "الثيمات (50)",
            install_btn: "تثبيت التطبيق",
            actions_btn: "الإجراءات",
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
        },
        en: {
            name: "English",
            dir: "ltr",
            planTitle: "Daily Lesson Plan",
            schoolName: "Elementary School...",
            theme_btn: "Themes (50)",
            install_btn: "Install App",
            actions_btn: "Actions",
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

        [dom.archiveModal, dom.confirmModal, dom.promptModal, dom.themeModal, document.getElementById('updateModal'), document.getElementById('authModal')].forEach(modal => {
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