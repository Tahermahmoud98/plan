(function() {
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
            collapsedSections: 'lessonPlanCollapsedSections_v6'
        },
        autosaveDelay: 1500,
    };
    let autosaveTimeout;
    let activeModal = null;
    let elementFocusedBeforeModal;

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
        if(elementFocusedBeforeModal) elementFocusedBeforeModal.focus();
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
            counter.className = 'word-count-display no-print';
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
        const newRow = createTableRow();
        newRow.querySelector('input[data-key="class"]').focus();
        localStorage.removeItem(config.keys.autosave);
        dom.autosaveStatus.textContent = '';
        
        setTimeout(() => {
            dom.allTextareas.forEach(ta => {
                resizeTextarea(ta);
                updatePrintableContent(ta);
            });
        }, 50);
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
                    <div class="archive-item-info"><strong>${plan.subject||'بێ بابەت'}</strong> - ${plan.teacher_name||'بێ ناڤ'}<br><small>دۆماهیک دەستکاری: ${lastEdited}</small></div>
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
        dom.autosaveStatus.textContent = 'خەزنکرن...';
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
        if(data) {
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
        const areAllCollapsed = Array.from(dom.sections).every(s => s.classList.contains('collapsed'));
        const btnText = dom.toggleSectionsBtn.querySelector('span');
        btnText.textContent = areAllCollapsed ? "کرنەڤا هەمییان" : "گرتنا هەمییان";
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
        document.getElementById('printBtn').addEventListener('click', () => window.print());
        
        document.getElementById('saveImgBtn').addEventListener('click', () => {
            showToast("دروستکرنا وێنەی...", "info");
            const planElement = document.getElementById('planSheet');
            const container = document.querySelector('.container');
            const originalShadow = container.style.boxShadow;
            container.style.boxShadow = 'none'; // Temporarily remove shadow for cleaner image

            html2canvas(planElement, {
                scale: 2,
                useCORS: true,
                logging: false,
                onclone: (doc) => { // Ensure dark mode colors are rendered correctly
                    doc.documentElement.setAttribute('data-theme', dom.html.getAttribute('data-theme'));
                }
            }).then(canvas => {
                container.style.boxShadow = originalShadow; // Restore shadow
                const a = document.createElement('a');
                a.href = canvas.toDataURL('image/png', 1.0);
                a.download = `plan-${Date.now()}.png`;
                a.click();
            }).catch(err => {
                container.style.boxShadow = originalShadow; // Restore shadow on error
                showToast("کێشەیەک د دروستکرنا وێنەی دا رویدا.", "error");
                console.error("html2canvas error:", err);
            });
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
        
        dom.allTextareas.forEach(ta => ta.addEventListener('input', () => {
            resizeTextarea(ta);
            updatePrintableContent(ta);
        }));

        document.getElementById('addRowBtn').addEventListener('click', () => createTableRow());
        
        document.getElementById("actionsMenuBtn").addEventListener("click", (e) => { e.stopPropagation(); dom.actionsDropdown.classList.toggle("show"); });
        window.addEventListener('click', () => { if (dom.actionsDropdown.classList.contains('show')) dom.actionsDropdown.classList.remove('show'); });
        
        document.getElementById('archiveBtn').addEventListener('click', () => { renderArchive(); openModal(dom.archiveModal); });

        document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
        document.getElementById('theme-selector-btn').addEventListener('click', () => {
            renderThemeTabs();
            renderThemePicker();
            setupThemeSearch();
            openModal(dom.themeModal);
        });
        
        [dom.archiveModal, dom.confirmModal, dom.promptModal, dom.themeModal].forEach(modal => {
            modal.querySelector('.modal-close-btn').addEventListener('click', () => closeModal(modal));
            modal.addEventListener('click', (e) => { if(e.target === modal) closeModal(modal); });
        });

        dom.sections.forEach(section => {
            section.querySelector('.section-header').addEventListener('click', () => {
                section.classList.toggle('collapsed');
                saveCollapsedState();
                updateToggleAllBtn();
            });
        });
        dom.toggleSectionsBtn.addEventListener('click', () => {
            const action = dom.toggleSectionsBtn.getAttribute('data-action') || 'collapse';
            const shouldCollapse = action === 'collapse';
            dom.sections.forEach(s => s.classList.toggle('collapsed', shouldCollapse));
            saveCollapsedState();
            updateToggleAllBtn();
        });
    };
    
    // Service Worker & PWA Installation Logic
    let deferredPrompt;
    const registerPWA = () => {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('./sw.js')
                    .then((reg) => console.log('PWA ServiceWorker registered:', reg.scope))
                    .catch((err) => console.log('ServiceWorker error:', err));
            });
        }

        const installBtn = document.getElementById('pwa-install-btn');
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            if (installBtn) installBtn.style.display = 'inline-flex';
        });

        if (installBtn) {
            installBtn.addEventListener('click', async () => {
                if (deferredPrompt) {
                    deferredPrompt.prompt();
                    const { outcome } = await deferredPrompt.userChoice;
                    if (outcome === 'accepted') {
                        showToast('تـم تثبـيت التطبيـق بنجـاح!', 'success');
                        installBtn.style.display = 'none';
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
        setupEventListeners();
        clearForm();
        checkAutosave();
        loadCollapsedState();
        registerPWA();
        dom.allTextareas.forEach(updatePrintableContent);
    });
})();