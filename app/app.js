// ========================================
// Ask Monie — Phase 1+2 Web Prototype
// Core Loop: Log → History → Budget → Goals
// © 2026 TeamAM (teamam.org)
// ========================================

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ---- Sample Data Generator ----
function generateSampleData(profileId) {
    const transactions = [];
    const now = new Date();
    const categories = {
        'Rent': { emoji: '🏠', amounts: [1200] },
        'Grocery': { emoji: '🛒', amounts: [38, 45, 62, 55, 72, 48, 33, 67] },
        'Food': { emoji: '🍔', amounts: [5.50, 12, 8.75, 15, 22, 18, 9, 35] },
        'Transport': { emoji: '🚗', amounts: [12, 35, 8, 45, 25, 15] },
        'Shopping': { emoji: '🛍️', amounts: [28, 65, 42, 110] },
        'Entertainment': { emoji: '🎬', amounts: [15.99, 9.99, 35, 55] },
        'Utilities': { emoji: '⚡', amounts: [75, 55] },
        'Health': { emoji: '💊', amounts: [35, 18] },
    };

    for (let mo = -2; mo <= 0; mo++) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() + mo, 1);
        const y = monthDate.getFullYear();
        const m = monthDate.getMonth();
        const daysInMonth = new Date(y, m + 1, 0).getDate();

        transactions.push({ id: uid(), title: 'Rent', amount: 1200, category: 'Rent', emoji: '🏠', date: new Date(y, m, 1), income: false, note: '', profileId });
        transactions.push({ id: uid(), title: 'Electric Bill', amount: 65 + Math.random() * 30, category: 'Utilities', emoji: '⚡', date: new Date(y, m, 15), income: false, note: '', profileId });
        transactions.push({ id: uid(), title: 'Internet', amount: 55, category: 'Utilities', emoji: '⚡', date: new Date(y, m, 16), income: false, note: '', profileId });
        transactions.push({ id: uid(), title: 'Gym Membership', amount: 35, category: 'Health', emoji: '💊', date: new Date(y, m, 1), income: false, note: '', profileId });
        transactions.push({ id: uid(), title: 'Paycheck', amount: 2800, category: 'Income', emoji: '💰', date: new Date(y, m, 1), income: true, note: '', profileId });
        transactions.push({ id: uid(), title: 'Paycheck', amount: 2800, category: 'Income', emoji: '💰', date: new Date(y, m, 15), income: true, note: '', profileId });

        for (let w = 0; w < 4; w++) {
            const d1 = Math.min(w * 7 + 3, daysInMonth);
            const d2 = Math.min(w * 7 + 6, daysInMonth);
            transactions.push({ id: uid(), title: 'Grocery Store', amount: pick(categories.Grocery.amounts), category: 'Grocery', emoji: '🛒', date: new Date(y, m, d1), income: false, note: '', profileId });
            transactions.push({ id: uid(), title: 'Grocery Store', amount: pick(categories.Grocery.amounts), category: 'Grocery', emoji: '🛒', date: new Date(y, m, d2), income: false, note: '', profileId });
        }
        const foodTitles = ['Coffee Shop', 'Lunch', 'Dinner Out', 'Takeout', 'Pizza', 'Sushi', 'Burrito', 'Bakery'];
        for (let i = 0; i < 8; i++) {
            transactions.push({ id: uid(), title: foodTitles[i], amount: pick(categories.Food.amounts), category: 'Food', emoji: '🍔', date: new Date(y, m, (i * 3 + 2) % daysInMonth + 1), income: false, note: '', profileId });
        }
        const transportTitles = ['Gas', 'Uber', 'Parking', 'Bus Pass', 'Lyft'];
        for (let i = 0; i < 4 + Math.floor(Math.random() * 3); i++) {
            transactions.push({ id: uid(), title: transportTitles[i % transportTitles.length], amount: pick(categories.Transport.amounts), category: 'Transport', emoji: '🚗', date: new Date(y, m, (i * 5 + 4) % daysInMonth + 1), income: false, note: '', profileId });
        }
        const shopTitles = ['Amazon', 'Target', 'Clothes', 'Electronics'];
        for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) {
            transactions.push({ id: uid(), title: shopTitles[i % shopTitles.length], amount: pick(categories.Shopping.amounts), category: 'Shopping', emoji: '🛍️', date: new Date(y, m, (i * 8 + 5) % daysInMonth + 1), income: false, note: '', profileId });
        }
        const entTitles = ['Netflix', 'Spotify', 'Movie Tickets'];
        for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) {
            transactions.push({ id: uid(), title: entTitles[i % entTitles.length], amount: pick(categories.Entertainment.amounts), category: 'Entertainment', emoji: '🎬', date: new Date(y, m, (i * 9 + 6) % daysInMonth + 1), income: false, note: '', profileId });
        }
    }

    const today = new Date();
    transactions.push({ id: uid(), title: 'Coffee Shop', amount: 5.50, category: 'Food', emoji: '🍔', date: today, income: false, note: 'Morning coffee', profileId });
    transactions.push({ id: uid(), title: 'Uber', amount: 12, category: 'Transport', emoji: '🚗', date: today, income: false, note: '', profileId });
    transactions.push({ id: uid(), title: 'Lunch', amount: 15, category: 'Food', emoji: '🍔', date: today, income: false, note: 'Team lunch', profileId });

    return transactions.sort((a, b) => b.date - a.date);
}

let _uid = 0;
function uid() { return 't' + Date.now() + '_' + (++_uid); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function fmt(n) { return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function fmtShort(n) { return '$' + Math.round(n).toLocaleString(); }

// ---- State ----
const defaultProfileId = 'profile_default';
const state = {
    tab: 'today',
    profiles: [
        { id: defaultProfileId, name: 'Personal', emoji: '👤' },
    ],
    activeProfile: defaultProfileId,
    transactions: generateSampleData(defaultProfileId),
    budgets: [
        { category: 'Food', emoji: '🍔', limit: 300 },
        { category: 'Grocery', emoji: '🛒', limit: 400 },
        { category: 'Transport', emoji: '🚗', limit: 200 },
        { category: 'Shopping', emoji: '🛍️', limit: 200 },
        { category: 'Entertainment', emoji: '🎬', limit: 100 },
    ],
    goals: [
        { id: 'g1', title: 'Trip to Korea', category: 'Travel', icon: '✈️', target: 4000, saved: 1000, startDate: new Date(2026, 0, 1), endDate: new Date(2026, 6, 1), gradient: 'linear-gradient(135deg, #B2DFDB 0%, #E0F7FA 100%)' },
        { id: 'g2', title: 'Emergency Fund', category: 'Emergency', icon: '🛡️', target: 10000, saved: 3200, startDate: new Date(2026, 0, 1), endDate: new Date(2027, 0, 1), gradient: 'linear-gradient(135deg, #C8E6C9 0%, #E8F5E9 100%)' },
    ],
    showLog: false,
    historyMonth: new Date(),
    historyFilter: null,
    historySearch: '',
    // Sub-screen navigation
    subScreen: null, // null, 'notifications', 'currency', 'appearance', 'privacy', 'support', 'addGoal', 'goalDetail', 'txnDetail', 'report', 'profileCreate', 'profileSelect'
    subScreenData: null,
    // Log form state
    _logCategory: 'Food',
    _logIncome: false,
    _logTitle: '',
    _logNote: '',
    _logDate: null,
    // Report
    _reportMode: 'month',
    _reportMonth: new Date(),
    _reportStart: null,
    _reportEnd: null,
    // Settings
    currency: 'USD',
    notifications: { budgetAlerts: true, dailyReminder: false, weeklyReport: true },
    appearance: 'light',
    // Add goal form
    _goalTitle: '',
    _goalCategory: 'Travel',
    _goalTarget: '',
    _goalStartDate: null,
    _goalEndDate: null,
    // Save animation
    _saveSuccess: false,
};

// ---- Helpers ----
function isToday(d) {
    const t = new Date();
    return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
}
function isSameMonth(a, b) { return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear(); }
function monthName(d) { return d.toLocaleDateString('en', { month: 'long', year: 'numeric' }); }
function dayLabel(d) { return d.toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' }); }
function dateInputVal(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
function updateTime() {
    const now = new Date();
    const el = $('#statusTime');
    if (el) el.textContent = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
}
setInterval(updateTime, 10000);

// Get transactions for active profile
function profileTransactions() {
    return state.transactions.filter(t => t.profileId === state.activeProfile);
}
function activeProfileName() {
    const p = state.profiles.find(p => p.id === state.activeProfile);
    return p ? p.name : 'Personal';
}
function activeProfileEmoji() {
    const p = state.profiles.find(p => p.id === state.activeProfile);
    return p ? p.emoji : '👤';
}

// ---- Compute ----
function todayTransactions() { return profileTransactions().filter(t => isToday(t.date)); }
function todaySpent() { return todayTransactions().filter(t => !t.income).reduce((s, t) => s + t.amount, 0); }
function monthTransactions(d) { return profileTransactions().filter(t => isSameMonth(t.date, d)); }
function monthSpent(d) { return monthTransactions(d).filter(t => !t.income).reduce((s, t) => s + t.amount, 0); }
function monthIncome(d) { return monthTransactions(d).filter(t => t.income).reduce((s, t) => s + t.amount, 0); }
function monthCategoryBreakdown(d) {
    const map = {};
    monthTransactions(d).filter(t => !t.income).forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => {
        const emoji = state.transactions.find(t => t.category === cat)?.emoji || '📌';
        return { category: cat, emoji, amount: amt };
    });
}
function budgetStatus(budget) {
    const spent = monthTransactions(new Date()).filter(t => !t.income && t.category === budget.category).reduce((s, t) => s + t.amount, 0);
    return { ...budget, spent, ratio: budget.limit > 0 ? spent / budget.limit : 0 };
}

const currencySymbols = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', KRW: '₩', CAD: 'C$', AUD: 'A$' };
function cs() { return currencySymbols[state.currency] || '$'; }
function fmtC(n) { return cs() + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function fmtShortC(n) { return cs() + Math.round(n).toLocaleString(); }

// ---- Render ----
function render() {
    const container = $('#screenContainer');
    const frame = document.getElementById('app');
    frame.classList.toggle('dark', state.appearance === 'dark');
    container.style.background = '';
    $('#tabBar').style.display = state.subScreen ? 'none' : 'flex';

    if (state.subScreen) {
        container.innerHTML = renderSubScreen();
    } else if (state.showLog) {
        container.innerHTML = renderLog();
        $('#tabBar').style.display = 'none';
    } else {
        switch (state.tab) {
            case 'today': container.innerHTML = renderToday(); break;
            case 'history': container.innerHTML = renderHistory(); break;
            case 'goals': container.innerHTML = renderGoals(); break;
            case 'settings': container.innerHTML = renderSettings(); break;
        }
    }
    updateTabBar();
    updateTime();
    bindEvents();
    // Render charts after DOM is ready
    if (state.subScreen === 'report') {
        requestAnimationFrame(() => renderCharts());
    }
    // Mini sparkline on Today
    if (state.tab === 'today' && !state.subScreen && !state.showLog) {
        requestAnimationFrame(() => renderMiniSparkline());
    }
    // Apply dark mode inline styles as fallback
    applyDarkModeStyles();
}

function updateTabBar() {
    $$('.tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === state.tab));
}

// ---- SUB SCREENS ----
function renderSubScreen() {
    switch (state.subScreen) {
        case 'notifications': return renderNotifications();
        case 'currency': return renderCurrency();
        case 'appearance': return renderAppearance();
        case 'privacy': return renderPrivacy();
        case 'support': return renderSupport();
        case 'addGoal': return renderAddGoal();
        case 'goalDetail': return renderGoalDetail();
        case 'txnDetail': return renderTxnDetail();
        case 'report': return renderReport();
        case 'profileCreate': return renderProfileCreate();
        case 'profileSelect': return renderProfileSelect();
        default: return '';
    }
}

function subHeader(title, rightBtn) {
    return `<div class="sub-header">
        <button class="back-btn pressable" onclick="goBack()">‹</button>
        <div class="sub-header-title">${title}</div>
        ${rightBtn || '<div style="width:34px"></div>'}
    </div>`;
}

function goBack() {
    state.subScreen = null;
    state.subScreenData = null;
    render();
}

// ---- NOTIFICATIONS ----
function renderNotifications() {
    const n = state.notifications;
    return `<div class="sub-screen">${subHeader('Notifications')}
        <div class="sub-content">
            <div class="settings-group" style="margin:0 0 var(--space-lg)">
                <div class="settings-group-label">ALERTS</div>
                <div class="settings-list">
                    <div class="settings-item">
                        <div class="settings-icon" style="background:var(--orange-soft);color:var(--orange)">!</div>
                        <span class="settings-item-label">Budget Alerts</span>
                        <label class="toggle-switch"><input type="checkbox" ${n.budgetAlerts ? 'checked' : ''} onchange="state.notifications.budgetAlerts=this.checked"><span class="toggle-slider"></span></label>
                    </div>
                    <div class="settings-item">
                        <div class="settings-icon" style="background:var(--accent-soft);color:var(--accent)">◷</div>
                        <span class="settings-item-label">Daily Reminder</span>
                        <label class="toggle-switch"><input type="checkbox" ${n.dailyReminder ? 'checked' : ''} onchange="state.notifications.dailyReminder=this.checked"><span class="toggle-slider"></span></label>
                    </div>
                    <div class="settings-item">
                        <div class="settings-icon" style="background:var(--blue-soft);color:var(--blue)">◉</div>
                        <span class="settings-item-label">Weekly Report</span>
                        <label class="toggle-switch"><input type="checkbox" ${n.weeklyReport ? 'checked' : ''} onchange="state.notifications.weeklyReport=this.checked"><span class="toggle-slider"></span></label>
                    </div>
                </div>
            </div>
            <p class="sub-note">Notifications are simulated in this prototype. In the full app, these will trigger real push notifications.</p>
        </div>
    </div>`;
}

// ---- CURRENCY ----
function renderCurrency() {
    const currencies = [
        { code: 'USD', name: 'US Dollar', symbol: '$' },
        { code: 'EUR', name: 'Euro', symbol: '€' },
        { code: 'GBP', name: 'British Pound', symbol: '£' },
        { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
        { code: 'KRW', name: 'Korean Won', symbol: '₩' },
        { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
        { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    ];
    return `<div class="sub-screen">${subHeader('Currency')}
        <div class="sub-content">
            <div class="settings-group" style="margin:0">
                <div class="settings-list">
                    ${currencies.map(c => `
                        <div class="settings-item ${state.currency === c.code ? 'selected' : ''}" onclick="state.currency='${c.code}';render()">
                            <span class="currency-symbol">${c.symbol}</span>
                            <span class="settings-item-label">${c.name}</span>
                            ${state.currency === c.code ? '<span class="check-mark">✓</span>' : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    </div>`;
}

// ---- APPEARANCE ----
function renderAppearance() {
    return `<div class="sub-screen">${subHeader('Appearance')}
        <div class="sub-content">
            <div class="appearance-options">
                <div class="appearance-card ${state.appearance === 'light' ? 'active' : ''}" onclick="setAppearance('light')">
                    <div class="appearance-preview light-preview">
                        <div class="preview-bar"></div>
                        <div class="preview-card"></div>
                        <div class="preview-line"></div>
                        <div class="preview-line short"></div>
                    </div>
                    <div class="appearance-label">Light</div>
                </div>
                <div class="appearance-card ${state.appearance === 'dark' ? 'active' : ''}" onclick="setAppearance('dark')">
                    <div class="appearance-preview dark-preview">
                        <div class="preview-bar"></div>
                        <div class="preview-card"></div>
                        <div class="preview-line"></div>
                        <div class="preview-line short"></div>
                    </div>
                    <div class="appearance-label">Dark</div>
                </div>
            </div>
        </div>
    </div>`;
}

function setAppearance(mode) {
    state.appearance = mode;
    const frame = document.getElementById('app');
    if (mode === 'dark') {
        frame.classList.add('dark');
        frame.style.background = '#000000';
        frame.style.color = '#F5F5F7';
    } else {
        frame.classList.remove('dark');
        frame.style.background = '';
        frame.style.color = '';
    }
    render();
}

// Apply dark mode inline styles after every render
function applyDarkModeStyles() {
    if (state.appearance !== 'dark') return;
    const container = $('#screenContainer');
    if (container) {
        container.style.background = '#000000';
        container.style.color = '#F5F5F7';
    }
    // Force all cards, lists, and inputs to have dark backgrounds and light text
    document.querySelectorAll('.phone-frame.dark .today-card, .phone-frame.dark .month-card, .phone-frame.dark .summary-bar, .phone-frame.dark .goal-card, .phone-frame.dark .goal-info-card, .phone-frame.dark .settings-list, .phone-frame.dark .alert-row, .phone-frame.dark .profile-card, .phone-frame.dark .insight-card-v2, .phone-frame.dark .report-stat, .phone-frame.dark .stat-pill, .phone-frame.dark .goal-preview, .phone-frame.dark .faq-item').forEach(el => {
        el.style.background = '#1C1C1E';
        el.style.color = '#F5F5F7';
        el.style.borderColor = '#3A3A3C';
    });
    document.querySelectorAll('.phone-frame.dark .field-input, .phone-frame.dark .search-input, .phone-frame.dark .log-amount-input').forEach(el => {
        el.style.color = '#F5F5F7';
        el.style.background = '#2C2C2E';
    });
    document.querySelectorAll('.phone-frame.dark .sub-screen, .phone-frame.dark .sub-header').forEach(el => {
        el.style.background = '#000000';
        el.style.color = '#F5F5F7';
    });
    document.querySelectorAll('.phone-frame.dark .log-screen').forEach(el => {
        el.style.background = '#1C1C1E';
        el.style.color = '#F5F5F7';
    });
    // Tab bar
    const tabBar = document.querySelector('.phone-frame.dark .tab-bar');
    if (tabBar) {
        tabBar.style.background = '#1C1C1E';
        tabBar.style.borderTopColor = '#3A3A3C';
    }
}

// ---- PRIVACY POLICY ----
function renderPrivacy() {
    return `<div class="sub-screen">${subHeader('Privacy Policy')}
        <div class="sub-content policy-text">
            <h3>Your Privacy Matters</h3>
            <p>Ask Monie is designed with an offline-first approach. Your financial data stays on your device.</p>
            <h4>Data Storage</h4>
            <p>All transaction data, budgets, and goals are stored locally on your device. We do not transmit your financial information to any server.</p>
            <h4>No Third-Party Tracking</h4>
            <p>We do not use analytics trackers, advertising SDKs, or any third-party services that access your data.</p>
            <h4>Data Export</h4>
            <p>You can export your data as CSV at any time from Settings. Your data belongs to you.</p>
            <h4>Contact</h4>
            <p>Questions about privacy? Reach us at <strong>privacy@teamam.org</strong></p>
            <p style="margin-top:24px;font-size:11px;color:var(--ink-tertiary)">Last updated: March 2026</p>
        </div>
    </div>`;
}

// ---- SUPPORT ----
function renderSupport() {
    return `<div class="sub-screen">${subHeader('Support')}
        <div class="sub-content">
            <div class="support-header">
                <div class="support-icon">💬</div>
                <h3>How can we help?</h3>
            </div>
            <div class="faq-section">
                <div class="faq-item" onclick="this.classList.toggle('open')">
                    <div class="faq-q">How do I log a transaction?</div>
                    <div class="faq-a">Tap the + button in the center of the tab bar. Enter the amount, select a category, optionally add a title and note, then tap Save.</div>
                </div>
                <div class="faq-item" onclick="this.classList.toggle('open')">
                    <div class="faq-q">Can I edit a transaction?</div>
                    <div class="faq-a">Tap any transaction in your history or recent list to view its details. From there you can edit or delete it.</div>
                </div>
                <div class="faq-item" onclick="this.classList.toggle('open')">
                    <div class="faq-q">How do profiles work?</div>
                    <div class="faq-a">Profiles let you separate transactions into different categories (e.g., Personal vs Business). Create profiles in Settings and switch between them.</div>
                </div>
                <div class="faq-item" onclick="this.classList.toggle('open')">
                    <div class="faq-q">Is my data safe?</div>
                    <div class="faq-a">Yes! All data is stored locally on your device. We never send your financial information to any server.</div>
                </div>
                <div class="faq-item" onclick="this.classList.toggle('open')">
                    <div class="faq-q">How do I generate a report?</div>
                    <div class="faq-a">Go to Settings and tap "Monthly Report" to see a breakdown of your spending and earning patterns for the current profile.</div>
                </div>
            </div>
            <div style="text-align:center;margin-top:24px">
                <p class="sub-note">Need more help?</p>
                <p style="font:var(--text-caption);font-weight:700;color:var(--accent)">support@teamam.org</p>
            </div>
        </div>
    </div>`;
}

// ---- GOAL HELPERS ----
function goalTimeInfo(g) {
    const now = new Date();
    const start = g.startDate instanceof Date ? g.startDate : new Date(g.startDate);
    const end = g.endDate instanceof Date ? g.endDate : new Date(g.endDate);
    const totalDays = Math.max(1, Math.round((end - start) / 86400000));
    const elapsedDays = Math.max(0, Math.round((now - start) / 86400000));
    const remainingDays = Math.max(0, Math.round((end - now) / 86400000));
    const remainingMonths = Math.max(0, Math.round(remainingDays / 30.44));
    const totalMonths = Math.max(1, Math.round(totalDays / 30.44));
    const timePct = Math.min(100, (elapsedDays / totalDays) * 100);
    const isExpired = now > end;
    const remaining = g.target - g.saved;
    const monthlyNeeded = remainingMonths > 0 ? remaining / remainingMonths : remaining;
    const dailyNeeded = remainingDays > 0 ? remaining / remainingDays : remaining;
    return { start, end, totalDays, elapsedDays, remainingDays, remainingMonths, totalMonths, timePct, isExpired, remaining, monthlyNeeded, dailyNeeded };
}

function goalTimeLabel(g) {
    const { remainingDays, remainingMonths, isExpired } = goalTimeInfo(g);
    if (isExpired) return 'Past deadline';
    if (remainingDays <= 0) return 'Due today';
    if (remainingDays < 30) return `${remainingDays} days left`;
    return `${remainingMonths} month${remainingMonths !== 1 ? 's' : ''} left`;
}

// ---- ADD GOAL ----
function renderAddGoal() {
    const goalCategories = [
        { name: 'Travel', icon: '✈️' }, { name: 'Emergency', icon: '🛡️' },
        { name: 'Education', icon: '📚' }, { name: 'Home', icon: '🏠' },
        { name: 'Car', icon: '🚗' }, { name: 'Wedding', icon: '💍' },
        { name: 'Retirement', icon: '🏖️' }, { name: 'Other', icon: '🎯' },
    ];

    const todayStr = dateInputVal(new Date());
    const defaultEnd = new Date();
    defaultEnd.setMonth(defaultEnd.getMonth() + 6);
    const startStr = state._goalStartDate ? dateInputVal(state._goalStartDate) : todayStr;
    const endStr = state._goalEndDate ? dateInputVal(state._goalEndDate) : dateInputVal(defaultEnd);

    // Compute preview
    const start = state._goalStartDate || new Date();
    const end = state._goalEndDate || defaultEnd;
    const daysTotal = Math.max(1, Math.round((end - start) / 86400000));
    const monthsTotal = Math.max(1, Math.round(daysTotal / 30.44));
    const targetAmt = parseFloat(state._goalTarget) || 0;
    const monthlyNeeded = monthsTotal > 0 && targetAmt > 0 ? targetAmt / monthsTotal : 0;

    return `<div class="sub-screen">${subHeader('New Goal')}
        <div class="sub-content">
            <div class="field-group">
                <div class="field-label">Goal Name</div>
                <input class="field-input" id="goalTitle" placeholder="e.g., Trip to Japan" value="${state._goalTitle}" oninput="state._goalTitle=this.value">
            </div>
            <div class="field-group">
                <div class="field-label">Category</div>
                <div class="goal-cat-grid">
                    ${goalCategories.map(c => `
                        <button class="goal-cat-btn ${state._goalCategory === c.name ? 'active' : ''}" onclick="state._goalCategory='${c.name}';render()">
                            <span>${c.icon}</span>
                            <span>${c.name}</span>
                        </button>
                    `).join('')}
                </div>
            </div>
            <div class="field-group">
                <div class="field-label">Target Amount (${cs()})</div>
                <input class="field-input" id="goalTarget" type="number" placeholder="0" inputmode="decimal" value="${state._goalTarget}" oninput="state._goalTarget=this.value;render()">
            </div>

            <!-- Date range -->
            <div class="field-group">
                <div class="field-label">Time Frame</div>
                <div class="goal-date-range">
                    <div class="range-field">
                        <label>Start</label>
                        <input type="date" class="field-input" value="${startStr}" onchange="state._goalStartDate=new Date(this.value+'T00:00:00');render()">
                    </div>
                    <div class="range-arrow">→</div>
                    <div class="range-field">
                        <label>End</label>
                        <input type="date" class="field-input" value="${endStr}" onchange="state._goalEndDate=new Date(this.value+'T23:59:59');render()">
                    </div>
                </div>
            </div>

            ${targetAmt > 0 ? `
            <!-- Preview -->
            <div class="goal-preview">
                <div class="goal-preview-row">
                    <span>Duration</span>
                    <span class="bold">${monthsTotal} month${monthsTotal !== 1 ? 's' : ''} (${daysTotal} days)</span>
                </div>
                <div class="goal-preview-row">
                    <span>Monthly saving needed</span>
                    <span class="bold">${fmtShortC(monthlyNeeded)}</span>
                </div>
                <div class="goal-preview-row">
                    <span>Daily saving needed</span>
                    <span class="bold">${fmtC(targetAmt / daysTotal)}</span>
                </div>
            </div>` : ''}

            <button class="btn-save pressable" onclick="saveGoal()" style="margin-top:16px">Create Goal</button>
        </div>
    </div>`;
}

function saveGoal() {
    const title = state._goalTitle.trim();
    const target = parseFloat(state._goalTarget);
    if (!title || !target || target <= 0) return;

    const defaultEnd = new Date();
    defaultEnd.setMonth(defaultEnd.getMonth() + 6);
    const startDate = state._goalStartDate || new Date();
    const endDate = state._goalEndDate || defaultEnd;

    if (endDate <= startDate) return; // end must be after start

    const gradients = {
        Travel: 'linear-gradient(135deg, #B2DFDB 0%, #E0F7FA 100%)',
        Emergency: 'linear-gradient(135deg, #C8E6C9 0%, #E8F5E9 100%)',
        Education: 'linear-gradient(135deg, #BBDEFB 0%, #E3F2FD 100%)',
        Home: 'linear-gradient(135deg, #FFE0B2 0%, #FFF3E0 100%)',
        Car: 'linear-gradient(135deg, #D1C4E9 0%, #EDE7F6 100%)',
        Wedding: 'linear-gradient(135deg, #F8BBD0 0%, #FCE4EC 100%)',
        Retirement: 'linear-gradient(135deg, #DCEDC8 0%, #F1F8E9 100%)',
        Other: 'linear-gradient(135deg, #CFD8DC 0%, #ECEFF1 100%)',
    };
    const icons = { Travel:'✈️', Emergency:'🛡️', Education:'📚', Home:'🏠', Car:'🚗', Wedding:'💍', Retirement:'🏖️', Other:'🎯' };

    state.goals.push({
        id: 'g' + Date.now(),
        title,
        category: state._goalCategory,
        icon: icons[state._goalCategory] || '🎯',
        target,
        saved: 0,
        startDate,
        endDate,
        gradient: gradients[state._goalCategory] || gradients.Other,
    });

    state._goalTitle = '';
    state._goalTarget = '';
    state._goalStartDate = null;
    state._goalEndDate = null;
    state._goalCategory = 'Travel';
    state.subScreen = null;
    render();
}

// ---- GOAL DETAIL ----
function renderGoalDetail() {
    const g = state.subScreenData;
    if (!g) return '';
    const pct = Math.min((g.saved / g.target) * 100, 100);
    const info = goalTimeInfo(g);
    const dateFmt = { month: 'short', day: 'numeric', year: 'numeric' };

    return `<div class="sub-screen">${subHeader(g.title)}
        <div class="sub-content">
            <div class="goal-detail-hero" style="background:${g.gradient}">
                <span class="goal-detail-icon">${g.icon}</span>
            </div>
            <div class="goal-detail-stats">
                <div class="goal-stat">
                    <div class="goal-stat-val">${fmtShortC(g.saved)}</div>
                    <div class="goal-stat-label">Saved</div>
                </div>
                <div class="goal-stat">
                    <div class="goal-stat-val">${fmtShortC(g.target)}</div>
                    <div class="goal-stat-label">Target</div>
                </div>
                <div class="goal-stat">
                    <div class="goal-stat-val">${info.remainingDays}d</div>
                    <div class="goal-stat-label">Left</div>
                </div>
            </div>

            <!-- Savings progress -->
            <div style="margin-bottom:4px">
                <div style="display:flex;justify-content:space-between;font:var(--text-nano);color:var(--ink-tertiary);margin-bottom:4px">
                    <span>Savings: ${Math.round(pct)}%</span>
                    <span>${fmtShortC(g.saved)} / ${fmtShortC(g.target)}</span>
                </div>
                <div class="goal-progress-bar" style="height:10px"><div class="goal-progress-fill" style="width:${pct}%"></div></div>
            </div>

            <!-- Time progress -->
            <div style="margin-bottom:20px">
                <div style="display:flex;justify-content:space-between;font:var(--text-nano);color:var(--ink-tertiary);margin-bottom:4px;margin-top:12px">
                    <span>Time elapsed: ${Math.round(info.timePct)}%</span>
                    <span>${info.elapsedDays} / ${info.totalDays} days</span>
                </div>
                <div class="goal-progress-bar" style="height:6px"><div class="goal-progress-fill" style="width:${info.timePct}%;background:${info.timePct > pct ? 'var(--orange)' : 'var(--accent)'}"></div></div>
                ${info.timePct > pct + 10 ? `<div style="font:var(--text-nano);color:var(--orange);margin-top:4px">⚠ You're behind schedule — savings pace is slower than time elapsed</div>` : ''}
            </div>

            <div class="goal-info-card">
                <div class="goal-info-row"><span>Start date</span><span class="bold">${info.start.toLocaleDateString('en', dateFmt)}</span></div>
                <div class="goal-info-row"><span>End date</span><span class="bold">${info.end.toLocaleDateString('en', dateFmt)}</span></div>
                <div class="goal-info-row"><span>Remaining</span><span class="bold">${fmtShortC(info.remaining)}</span></div>
                <div class="goal-info-row"><span>Monthly needed</span><span class="bold">${info.remainingMonths > 0 ? fmtShortC(info.monthlyNeeded) : '—'}</span></div>
                <div class="goal-info-row"><span>Daily needed</span><span class="bold">${info.remainingDays > 0 ? fmtC(info.dailyNeeded) : '—'}</span></div>
            </div>
            <button class="btn-save pressable" onclick="addToGoal('${g.id}')" style="margin-top:24px">Add Savings</button>
            <button class="btn-delete pressable" onclick="deleteGoal('${g.id}')">Delete Goal</button>
        </div>
    </div>`;
}

function addToGoal(goalId) {
    const amount = prompt('How much to add?');
    const val = parseFloat(amount);
    if (!val || val <= 0) return;
    const g = state.goals.find(g => g.id === goalId);
    if (g) { g.saved = Math.min(g.saved + val, g.target); state.subScreenData = g; render(); }
}

function deleteGoal(goalId) {
    if (!confirm('Delete this goal?')) return;
    state.goals = state.goals.filter(g => g.id !== goalId);
    goBack();
}

// ---- TRANSACTION DETAIL ----
function renderTxnDetail() {
    const t = state.subScreenData;
    if (!t) return '';
    const sign = t.income ? '+' : '-';
    const color = t.income ? 'var(--accent)' : 'var(--ink)';
    return `<div class="sub-screen">${subHeader('Transaction')}
        <div class="sub-content" style="text-align:center">
            <div class="txn-detail-emoji">${t.emoji}</div>
            <div class="txn-detail-amount" style="color:${color}">${sign}${fmtC(t.amount)}</div>
            <div class="txn-detail-title">${t.title}</div>
            <div class="txn-detail-meta">${t.category} · ${t.date.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
            ${t.note ? `<div class="txn-detail-note">"${t.note}"</div>` : ''}
            <div class="txn-detail-actions">
                <button class="btn-outline" onclick="editTransaction('${t.id}')">Edit</button>
                <button class="btn-outline btn-outline-danger" onclick="deleteTransaction('${t.id}')">Delete</button>
            </div>
        </div>
    </div>`;
}

function editTransaction(txnId) {
    const t = state.transactions.find(t => t.id === txnId);
    if (!t) return;
    const newTitle = prompt('Title:', t.title);
    if (newTitle !== null) t.title = newTitle.trim() || t.title;
    const newAmount = prompt('Amount:', t.amount.toFixed(2));
    if (newAmount !== null) {
        const val = parseFloat(newAmount);
        if (val > 0) t.amount = val;
    }
    const newNote = prompt('Note:', t.note || '');
    if (newNote !== null) t.note = newNote;
    state.subScreenData = t;
    render();
}

function deleteTransaction(txnId) {
    if (!confirm('Delete this transaction?')) return;
    state.transactions = state.transactions.filter(t => t.id !== txnId);
    goBack();
}

// ---- REPORT & INSIGHTS ----
// Report range: 'month', 'overall', 'custom'
function getReportRange() {
    const mode = state._reportMode || 'month';
    const now = new Date();
    if (mode === 'month') {
        const rm = state._reportMonth || now;
        const start = new Date(rm.getFullYear(), rm.getMonth(), 1);
        const end = new Date(rm.getFullYear(), rm.getMonth() + 1, 0, 23, 59, 59);
        return { start, end, label: monthName(rm) };
    } else if (mode === 'overall') {
        const txns = profileTransactions();
        if (txns.length === 0) return { start: now, end: now, label: 'All Time' };
        const sorted = txns.sort((a, b) => a.date - b.date);
        return { start: sorted[0].date, end: sorted[sorted.length - 1].date, label: 'All Time' };
    } else {
        const start = state._reportStart || new Date(now.getFullYear(), now.getMonth(), 1);
        const end = state._reportEnd || now;
        return { start, end, label: `${start.toLocaleDateString('en', {month:'short', day:'numeric'})} – ${end.toLocaleDateString('en', {month:'short', day:'numeric'})}` };
    }
}

function rangeTxns(range) {
    return profileTransactions().filter(t => t.date >= range.start && t.date <= range.end);
}

function renderReport() {
    const mode = state._reportMode || 'month';
    const range = getReportRange();
    const txns = rangeTxns(range);
    const expenses = txns.filter(t => !t.income);
    const incomes = txns.filter(t => t.income);
    const spent = expenses.reduce((s, t) => s + t.amount, 0);
    const income = incomes.reduce((s, t) => s + t.amount, 0);
    const net = income - spent;
    const totalTxns = txns.length;

    // Category breakdown
    const catMap = {};
    expenses.forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });
    const breakdown = Object.entries(catMap).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => {
        const emoji = txns.find(t => t.category === cat)?.emoji || '📌';
        return { category: cat, emoji, amount: amt };
    });

    // Daily spending for chart
    const dayMap = {};
    expenses.forEach(t => {
        const key = t.date.toISOString().split('T')[0];
        dayMap[key] = (dayMap[key] || 0) + t.amount;
    });

    // Days in range
    const days = [];
    const d = new Date(range.start);
    while (d <= range.end) {
        const key = d.toISOString().split('T')[0];
        days.push({ date: new Date(d), key, amount: dayMap[key] || 0 });
        d.setDate(d.getDate() + 1);
    }

    const avgPerDay = days.length > 0 ? spent / days.length : 0;

    // Top spending day
    const topDay = days.length > 0 ? days.reduce((a, b) => a.amount > b.amount ? a : b) : null;

    // Day of week pattern
    const dowTotals = [0,0,0,0,0,0,0];
    const dowCounts = [0,0,0,0,0,0,0];
    expenses.forEach(t => { const dow = t.date.getDay(); dowTotals[dow] += t.amount; dowCounts[dow]++; });
    const dowAvg = dowTotals.map((total, i) => dowCounts[i] > 0 ? total / dowCounts[i] : 0);
    const dowNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

    // Previous period for comparison
    const rangeDays = Math.max(1, Math.round((range.end - range.start) / 86400000));
    const prevStart = new Date(range.start.getTime() - rangeDays * 86400000);
    const prevEnd = new Date(range.start.getTime() - 1);
    const prevTxns = profileTransactions().filter(t => t.date >= prevStart && t.date <= prevEnd && !t.income);
    const prevSpent = prevTxns.reduce((s, t) => s + t.amount, 0);
    const diff = spent - prevSpent;
    const diffPct = prevSpent > 0 ? Math.round((diff / prevSpent) * 100) : 0;

    // Generate insights
    const insights = generateInsights(txns, expenses, incomes, breakdown, dowAvg, avgPerDay, diff, diffPct, prevSpent);

    // Month navigation for month mode
    const rm = state._reportMonth || new Date();

    return `<div class="sub-screen">${subHeader('Insights')}
        <div class="sub-content">
            <!-- Range Tabs -->
            <div class="report-tabs">
                <button class="report-tab ${mode === 'month' ? 'active' : ''}" onclick="state._reportMode='month';render()">Monthly</button>
                <button class="report-tab ${mode === 'overall' ? 'active' : ''}" onclick="state._reportMode='overall';render()">Overall</button>
                <button class="report-tab ${mode === 'custom' ? 'active' : ''}" onclick="state._reportMode='custom';render()">Custom</button>
            </div>

            ${mode === 'month' ? `
            <div class="report-month-nav">
                <button class="month-arrow pressable" onclick="changeReportMonth(-1)">‹</button>
                <span class="report-period-label">${monthName(rm)}</span>
                <button class="month-arrow pressable" onclick="changeReportMonth(1)">›</button>
            </div>` : ''}

            ${mode === 'custom' ? `
            <div class="report-custom-range">
                <div class="range-field">
                    <label>From</label>
                    <input type="date" class="field-input compact" value="${dateInputVal(state._reportStart || new Date(new Date().getFullYear(), new Date().getMonth(), 1))}" onchange="state._reportStart=new Date(this.value+'T00:00:00');render()">
                </div>
                <div class="range-field">
                    <label>To</label>
                    <input type="date" class="field-input compact" value="${dateInputVal(state._reportEnd || new Date())}" max="${dateInputVal(new Date())}" onchange="state._reportEnd=new Date(this.value+'T23:59:59');render()">
                </div>
            </div>` : ''}

            <!-- Hero stats -->
            <div class="report-hero">
                <div class="report-hero-amount" data-animate="${spent}">${fmtShortC(spent)}</div>
                <div class="report-hero-label">total spent</div>
            </div>

            <div class="report-summary-grid">
                <div class="report-stat green">
                    <div class="report-stat-val">${fmtShortC(income)}</div>
                    <div class="report-stat-label">Income</div>
                </div>
                <div class="report-stat ${net >= 0 ? 'green' : 'red'}">
                    <div class="report-stat-val">${net >= 0 ? '+' : ''}${fmtShortC(net)}</div>
                    <div class="report-stat-label">Net</div>
                </div>
            </div>

            ${diff !== 0 && prevSpent > 0 ? `
            <div class="trend-note ${diff > 0 ? 'up' : 'down'}" style="margin:0 0 20px">
                ${diff > 0 ? '↑' : '↓'} ${fmtC(Math.abs(diff))} (${Math.abs(diffPct)}%) vs previous period
            </div>` : ''}

            <!-- Spending Trend Chart (Canvas) -->
            ${days.length > 1 ? `
            <div class="chart-section">
                <div class="chart-title">Spending Trend</div>
                <canvas id="trendChart" width="350" height="160"></canvas>
            </div>` : ''}

            <!-- Category Donut (SVG) -->
            ${breakdown.length > 0 ? `
            <div class="chart-section">
                <div class="chart-title">Where your money goes</div>
                <div class="donut-container">
                    <svg id="donutChart" width="180" height="180" viewBox="0 0 180 180"></svg>
                    <div class="donut-center">
                        <div class="donut-center-val">${breakdown.length}</div>
                        <div class="donut-center-label">categories</div>
                    </div>
                </div>
                <div class="donut-legend">
                    ${breakdown.map((c, i) => {
                        const pct = spent > 0 ? Math.round(c.amount / spent * 100) : 0;
                        return `<div class="legend-item">
                            <span class="legend-dot" style="background:${getCatColor(i)}"></span>
                            <span class="legend-name">${c.emoji} ${c.category}</span>
                            <span class="legend-pct">${pct}%</span>
                            <span class="legend-amt">${fmtShortC(c.amount)}</span>
                        </div>`;
                    }).join('')}
                </div>
            </div>` : ''}

            <!-- Day of Week Pattern (SVG bars) -->
            ${expenses.length > 0 ? `
            <div class="chart-section">
                <div class="chart-title">Spending by day of week</div>
                <svg id="dowChart" width="350" height="140" viewBox="0 0 350 140"></svg>
            </div>` : ''}

            <!-- Insights -->
            ${insights.length > 0 ? `
            <div class="chart-section">
                <div class="chart-title">Insights</div>
                ${insights.map(ins => `
                    <div class="insight-card-v2 ${ins.type}">
                        <span class="insight-icon">${ins.icon}</span>
                        <div class="insight-text">${ins.text}</div>
                    </div>
                `).join('')}
            </div>` : ''}

            <!-- Quick stats -->
            <div class="chart-section">
                <div class="chart-title">Quick stats</div>
                <div class="stats-grid">
                    <div class="stat-pill"><span class="stat-pill-val">${totalTxns}</span><span class="stat-pill-label">transactions</span></div>
                    <div class="stat-pill"><span class="stat-pill-val">${fmtShortC(avgPerDay)}</span><span class="stat-pill-label">per day</span></div>
                    ${topDay && topDay.amount > 0 ? `<div class="stat-pill"><span class="stat-pill-val">${fmtShortC(topDay.amount)}</span><span class="stat-pill-label">highest day</span></div>` : ''}
                    <div class="stat-pill"><span class="stat-pill-val">${breakdown.length}</span><span class="stat-pill-label">categories</span></div>
                </div>
            </div>
        </div>
    </div>`;
}

function changeReportMonth(offset) {
    const rm = state._reportMonth || new Date();
    const next = new Date(rm.getFullYear(), rm.getMonth() + offset, 1);
    if (next <= new Date()) { state._reportMonth = next; render(); }
}

// Category color palette (not gradients — flat, distinct)
const CAT_COLORS_LIGHT = ['#0D0D0D','#1DB954','#FF3B30','#007AFF','#FF9500','#AF52DE','#5AC8FA','#FF2D55','#30D158','#FFD60A'];
const CAT_COLORS_DARK = ['#F5F5F7','#30D158','#FF453A','#0A84FF','#FF9F0A','#BF5AF2','#64D2FF','#FF375F','#30D158','#FFD60A'];
const CAT_COLORS = () => state.appearance === 'dark' ? CAT_COLORS_DARK : CAT_COLORS_LIGHT;
function getCatColor(i) { const c = CAT_COLORS(); return c[i % c.length]; }

// ---- CHART RENDERERS (called after DOM render) ----
function renderCharts() {
    renderTrendChart();
    renderDonutChart();
    renderDowChart();
}

function renderTrendChart() {
    const canvas = document.getElementById('trendChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 350 * dpr;
    canvas.height = 160 * dpr;
    canvas.style.width = '350px';
    canvas.style.height = '160px';
    ctx.scale(dpr, dpr);

    const range = getReportRange();
    const expenses = rangeTxns(range).filter(t => !t.income);
    const dayMap = {};
    expenses.forEach(t => { const key = t.date.toISOString().split('T')[0]; dayMap[key] = (dayMap[key] || 0) + t.amount; });

    const days = [];
    const d = new Date(range.start);
    while (d <= range.end) {
        days.push({ key: d.toISOString().split('T')[0], amount: dayMap[d.toISOString().split('T')[0]] || 0 });
        d.setDate(d.getDate() + 1);
    }
    if (days.length < 2) return;

    const W = 350, H = 160;
    const padL = 0, padR = 0, padT = 16, padB = 28;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const maxAmt = Math.max(...days.map(d => d.amount), 1);

    // Build points
    const pts = days.map((d, i) => ({
        x: padL + (i / (days.length - 1)) * chartW,
        y: padT + chartH - (d.amount / maxAmt) * chartH,
        amt: d.amount,
        label: d.key,
    }));

    // Animated draw
    let progress = 0;
    function draw() {
        progress = Math.min(progress + 0.04, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        const visiblePts = Math.ceil(pts.length * ease);

        ctx.clearRect(0, 0, W, H);

        // Area fill
        ctx.beginPath();
        ctx.moveTo(pts[0].x, H - padB);
        for (let i = 0; i < visiblePts; i++) {
            if (i === 0) ctx.lineTo(pts[i].x, pts[i].y);
            else {
                const prev = pts[i - 1];
                const cpx = (prev.x + pts[i].x) / 2;
                ctx.bezierCurveTo(cpx, prev.y, cpx, pts[i].y, pts[i].x, pts[i].y);
            }
        }
        ctx.lineTo(pts[visiblePts - 1].x, H - padB);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, padT, 0, H - padB);
        grad.addColorStop(0, 'rgba(29, 185, 84, 0.15)');
        grad.addColorStop(1, 'rgba(29, 185, 84, 0.01)');
        ctx.fillStyle = grad;
        ctx.fill();

        // Line
        ctx.beginPath();
        for (let i = 0; i < visiblePts; i++) {
            if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
            else {
                const prev = pts[i - 1];
                const cpx = (prev.x + pts[i].x) / 2;
                ctx.bezierCurveTo(cpx, prev.y, cpx, pts[i].y, pts[i].x, pts[i].y);
            }
        }
        ctx.strokeStyle = state.appearance === 'dark' ? '#30D158' : '#1DB954';
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Glow effect on line (Three.js inspired)
        ctx.beginPath();
        for (let i = 0; i < visiblePts; i++) {
            if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
            else {
                const prev = pts[i - 1];
                const cpx = (prev.x + pts[i].x) / 2;
                ctx.bezierCurveTo(cpx, prev.y, cpx, pts[i].y, pts[i].x, pts[i].y);
            }
        }
        ctx.strokeStyle = 'rgba(29, 185, 84, 0.25)';
        ctx.lineWidth = 8;
        ctx.stroke();

        // End dot with glow
        if (visiblePts > 0) {
            const last = pts[visiblePts - 1];
            ctx.beginPath();
            ctx.arc(last.x, last.y, 8, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(29, 185, 84, 0.15)';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = state.appearance === 'dark' ? '#30D158' : '#1DB954';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(last.x, last.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();
        }

        // X-axis labels (show a few)
        ctx.fillStyle = state.appearance === 'dark' ? '#6E6E73' : '#8E8E93';
        ctx.font = '500 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        const step = Math.max(1, Math.floor(days.length / 5));
        for (let i = 0; i < days.length; i += step) {
            const date = new Date(days[i].key + 'T12:00:00');
            ctx.fillText(date.toLocaleDateString('en', { month: 'short', day: 'numeric' }), pts[i].x, H - 6);
        }

        if (progress < 1) requestAnimationFrame(draw);
    }
    draw();
}

function renderDonutChart() {
    const svg = document.getElementById('donutChart');
    if (!svg) return;
    svg.innerHTML = '';

    const range = getReportRange();
    const expenses = rangeTxns(range).filter(t => !t.income);
    const catMap = {};
    expenses.forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });
    const cats = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
    const total = cats.reduce((s, c) => s + c[1], 0);
    if (total === 0) return;

    const cx = 90, cy = 90, r = 70, strokeW = 20;
    const circumference = 2 * Math.PI * r;
    let offset = 0;

    cats.forEach(([cat, amt], i) => {
        const pct = amt / total;
        const dashLen = pct * circumference;
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', cx);
        circle.setAttribute('cy', cy);
        circle.setAttribute('r', r);
        circle.setAttribute('fill', 'none');
        circle.setAttribute('stroke', getCatColor(i));
        circle.setAttribute('stroke-width', strokeW);
        circle.setAttribute('stroke-dasharray', `${dashLen} ${circumference - dashLen}`);
        circle.setAttribute('stroke-dashoffset', -offset);
        circle.setAttribute('transform', `rotate(-90 ${cx} ${cy})`);
        circle.style.transition = 'stroke-dasharray 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)';

        // Animate in
        circle.setAttribute('stroke-dasharray', `0 ${circumference}`);
        svg.appendChild(circle);
        setTimeout(() => {
            circle.setAttribute('stroke-dasharray', `${dashLen} ${circumference - dashLen}`);
        }, 50 + i * 80);

        offset += dashLen;
    });
}

function renderDowChart() {
    const svg = document.getElementById('dowChart');
    if (!svg) return;
    svg.innerHTML = '';

    const range = getReportRange();
    const expenses = rangeTxns(range).filter(t => !t.income);
    const dowTotals = [0,0,0,0,0,0,0];
    const dowCounts = [0,0,0,0,0,0,0];
    expenses.forEach(t => { const dow = t.date.getDay(); dowTotals[dow] += t.amount; dowCounts[dow]++; });
    const dowAvg = dowTotals.map((t, i) => dowCounts[i] > 0 ? t / dowCounts[i] : 0);
    const dowNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const maxVal = Math.max(...dowAvg, 1);

    const W = 350, H = 140;
    const barW = 32, gap = (W - barW * 7) / 8;
    const chartH = 90;

    dowAvg.forEach((val, i) => {
        const x = gap + i * (barW + gap);
        const barH = (val / maxVal) * chartH;
        const y = H - 28 - barH;

        // Bar
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x);
        rect.setAttribute('y', H - 28);
        rect.setAttribute('width', barW);
        rect.setAttribute('height', 0);
        rect.setAttribute('rx', 4);
        const accentClr = state.appearance === 'dark' ? '#30D158' : '#1DB954';
        const barClr = state.appearance === 'dark' ? '#F5F5F7' : '#0D0D0D';
        rect.setAttribute('fill', i === new Date().getDay() ? accentClr : barClr);
        rect.setAttribute('opacity', i === new Date().getDay() ? '1' : '0.15');
        svg.appendChild(rect);

        // Animate bar
        setTimeout(() => {
            rect.setAttribute('y', y);
            rect.setAttribute('height', barH);
            rect.style.transition = 'y 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), height 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
        }, 60 + i * 50);

        // Value label
        if (val > 0) {
            const valText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            valText.setAttribute('x', x + barW / 2);
            valText.setAttribute('y', y - 6);
            valText.setAttribute('text-anchor', 'middle');
            valText.setAttribute('fill', state.appearance === 'dark' ? '#6E6E73' : '#8E8E93');
            valText.setAttribute('font-size', '10');
            valText.setAttribute('font-family', 'Inter, sans-serif');
            valText.setAttribute('font-weight', '600');
            valText.setAttribute('opacity', '0');
            valText.textContent = fmtShortC(val);
            svg.appendChild(valText);
            setTimeout(() => { valText.setAttribute('opacity', '1'); valText.style.transition = 'opacity 0.3s'; }, 300 + i * 50);
        }

        // Day label
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x + barW / 2);
        text.setAttribute('y', H - 8);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', i === new Date().getDay() ? (state.appearance === 'dark' ? '#30D158' : '#1DB954') : (state.appearance === 'dark' ? '#6E6E73' : '#8E8E93'));
        text.setAttribute('font-size', '11');
        text.setAttribute('font-family', 'Inter, sans-serif');
        text.setAttribute('font-weight', '600');
        text.textContent = dowNames[i];
        svg.appendChild(text);
    });
}

// ---- MINI SPARKLINE (Today screen) ----
function renderMiniSparkline() {
    const canvas = document.getElementById('miniSparkline');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 100 * dpr;
    canvas.height = 36 * dpr;
    canvas.style.width = '100px';
    canvas.style.height = '36px';
    ctx.scale(dpr, dpr);

    // Last 14 days of spending
    const now = new Date();
    const dayMap = {};
    profileTransactions().filter(t => !t.income).forEach(t => {
        const key = t.date.toISOString().split('T')[0];
        dayMap[key] = (dayMap[key] || 0) + t.amount;
    });
    const days = [];
    for (let i = 13; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        days.push(dayMap[d.toISOString().split('T')[0]] || 0);
    }

    const W = 100, H = 36;
    const pad = 4;
    const maxVal = Math.max(...days, 1);
    const pts = days.map((v, i) => ({
        x: pad + (i / (days.length - 1)) * (W - pad * 2),
        y: pad + (H - pad * 2) - (v / maxVal) * (H - pad * 2),
    }));

    // Area
    ctx.beginPath();
    ctx.moveTo(pts[0].x, H - pad);
    pts.forEach((p, i) => {
        if (i === 0) ctx.lineTo(p.x, p.y);
        else {
            const prev = pts[i - 1];
            const cpx = (prev.x + p.x) / 2;
            ctx.bezierCurveTo(cpx, prev.y, cpx, p.y, p.x, p.y);
        }
    });
    ctx.lineTo(pts[pts.length - 1].x, H - pad);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, 'rgba(29, 185, 84, 0.18)');
    grad.addColorStop(1, 'rgba(29, 185, 84, 0.02)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else {
            const prev = pts[i - 1];
            const cpx = (prev.x + p.x) / 2;
            ctx.bezierCurveTo(cpx, prev.y, cpx, p.y, p.x, p.y);
        }
    });
    ctx.strokeStyle = state.appearance === 'dark' ? '#30D158' : '#1DB954';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // End dot
    const last = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = state.appearance === 'dark' ? '#30D158' : '#1DB954';
    ctx.fill();
}

// ---- INSIGHTS ENGINE ----
function generateInsights(txns, expenses, incomes, breakdown, dowAvg, avgPerDay, diff, diffPct, prevSpent) {
    const insights = [];

    // Spending trend
    if (prevSpent > 0 && Math.abs(diffPct) >= 10) {
        if (diff > 0) {
            insights.push({ type: 'warn', icon: '📈', text: `You're spending ${Math.abs(diffPct)}% more than the previous period. Your biggest increase is likely in ${breakdown[0]?.category || 'general spending'}.` });
        } else {
            insights.push({ type: 'good', icon: '📉', text: `Great job! You've cut spending by ${Math.abs(diffPct)}% compared to the previous period.` });
        }
    }

    // Top category
    if (breakdown.length > 0) {
        const total = expenses.reduce((s, t) => s + t.amount, 0);
        const topPct = total > 0 ? Math.round(breakdown[0].amount / total * 100) : 0;
        if (topPct >= 40) {
            insights.push({ type: 'info', icon: '🎯', text: `${breakdown[0].emoji} ${breakdown[0].category} accounts for ${topPct}% of your spending. Consider if there's room to optimize here.` });
        }
    }

    // Highest spending day of week
    const maxDow = dowAvg.indexOf(Math.max(...dowAvg));
    const minDow = dowAvg.indexOf(Math.min(...dowAvg.filter(v => v > 0)));
    const dowNames = ['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];
    if (dowAvg[maxDow] > 0 && dowAvg[maxDow] > avgPerDay * 1.3) {
        insights.push({ type: 'info', icon: '📅', text: `You tend to spend the most on ${dowNames[maxDow]} (avg ${fmtShortC(dowAvg[maxDow])}). ${dowNames[minDow]} are your lightest days.` });
    }

    // Savings rate
    const totalIncome = incomes.reduce((s, t) => s + t.amount, 0);
    const totalSpent = expenses.reduce((s, t) => s + t.amount, 0);
    if (totalIncome > 0) {
        const saveRate = Math.round(((totalIncome - totalSpent) / totalIncome) * 100);
        if (saveRate >= 20) {
            insights.push({ type: 'good', icon: '💪', text: `You're saving ${saveRate}% of your income. That's solid — the general recommendation is 20%.` });
        } else if (saveRate >= 0) {
            insights.push({ type: 'info', icon: '💡', text: `Your savings rate is ${saveRate}%. Try to aim for 20% — even small increases compound over time.` });
        } else {
            insights.push({ type: 'warn', icon: '⚠️', text: `You're spending ${Math.abs(saveRate)}% more than you earn this period. Review your largest categories for opportunities to cut back.` });
        }
    }

    // Small frequent purchases
    const smallTxns = expenses.filter(t => t.amount < 10);
    const smallTotal = smallTxns.reduce((s, t) => s + t.amount, 0);
    if (smallTxns.length >= 10 && smallTotal > 50) {
        insights.push({ type: 'info', icon: '☕', text: `You made ${smallTxns.length} small purchases (under ${cs()}10) totaling ${fmtC(smallTotal)}. These add up — consider which ones are habits vs. needs.` });
    }

    // Rent/housing burden
    const rentSpend = expenses.filter(t => t.category === 'Rent').reduce((s, t) => s + t.amount, 0);
    if (totalIncome > 0 && rentSpend > 0) {
        const rentPct = Math.round((rentSpend / totalIncome) * 100);
        if (rentPct > 30) {
            insights.push({ type: 'warn', icon: '🏠', text: `Housing takes ${rentPct}% of your income. The 30% rule suggests this is high — look for ways to offset with savings elsewhere.` });
        }
    }

    return insights.slice(0, 5); // max 5 insights
}

// ---- PROFILE CREATE ----
function renderProfileCreate() {
    const emojis = ['👤', '💼', '🏠', '🎮', '📚', '💪', '🎨', '🌍'];
    return `<div class="sub-screen">${subHeader('New Profile')}
        <div class="sub-content">
            <div class="field-group">
                <div class="field-label">Profile Name</div>
                <input class="field-input" id="profileName" placeholder="e.g., Business" autofocus>
            </div>
            <div class="field-group">
                <div class="field-label">Icon</div>
                <div class="emoji-picker">
                    ${emojis.map((e, i) => `<button class="emoji-btn ${i === 0 ? 'active' : ''}" onclick="$$('.emoji-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active')" data-emoji="${e}">${e}</button>`).join('')}
                </div>
            </div>
            <button class="btn-save pressable" onclick="saveProfile()" style="margin-top:24px">Create Profile</button>
        </div>
    </div>`;
}

function saveProfile() {
    const name = $('#profileName')?.value?.trim();
    if (!name) return;
    const activeEmoji = $('.emoji-btn.active');
    const emoji = activeEmoji ? activeEmoji.dataset.emoji : '👤';
    const id = 'profile_' + Date.now();
    state.profiles.push({ id, name, emoji });
    state.activeProfile = id;
    state.subScreen = null;
    render();
}

// ---- PROFILE SELECT ----
function renderProfileSelect() {
    return `<div class="sub-screen">${subHeader('Switch Profile')}
        <div class="sub-content">
            <div class="settings-group">
                <div class="settings-list">
                    ${state.profiles.map(p => `
                        <div class="settings-item ${state.activeProfile === p.id ? 'selected' : ''}" onclick="switchProfile('${p.id}')">
                            <span style="font-size:22px">${p.emoji}</span>
                            <span class="settings-item-label">${p.name}</span>
                            ${state.activeProfile === p.id ? '<span class="check-mark">✓</span>' : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
            <button class="btn-save pressable" style="margin-top:24px" onclick="state.subScreen='profileCreate';render()">+ New Profile</button>
        </div>
    </div>`;
}

function switchProfile(profileId) {
    state.activeProfile = profileId;
    // Generate sample data for new profiles that have no transactions
    if (!state.transactions.some(t => t.profileId === profileId)) {
        state.transactions.push(...generateSampleData(profileId));
    }
    state.subScreen = null;
    render();
}

// ---- TODAY ----
function renderToday() {
    const ts = todaySpent();
    const tc = todayTransactions().filter(t => !t.income).length;
    const ms = monthSpent(new Date());
    const mi = monthIncome(new Date());
    const alerts = state.budgets.map(budgetStatus).filter(b => b.ratio >= 0.8).sort((a, b) => b.ratio - a.ratio);
    const recent = profileTransactions().slice(0, 10);

    return `
        <div class="home-screen">
            <!-- Top bar: profile + theme toggle -->
            <div class="today-topbar">
                <div class="profile-indicator pressable" onclick="state.subScreen='profileSelect';render()">
                    <span>${activeProfileEmoji()}</span>
                    <span>${activeProfileName()}</span>
                    <span class="profile-arrow">▾</span>
                </div>
                <button class="theme-toggle pressable" onclick="setAppearance(state.appearance==='dark'?'light':'dark')" title="Toggle theme">
                    ${state.appearance === 'dark' ? '☀️' : '🌙'}
                </button>
            </div>

            <div class="today-card">
                <div class="today-label">Today's Spending</div>
                <div class="today-amount">${fmtC(ts)}</div>
                <div class="today-sub">${tc === 0 ? 'No spending yet — tap + to log' : tc + ' transaction' + (tc > 1 ? 's' : '')}</div>
            </div>

            <div class="month-cards">
                <div class="month-card">
                    <div class="month-card-label">Spent</div>
                    <div class="month-card-amount">${fmtShortC(ms)}</div>
                    <div class="month-card-sub">this month</div>
                </div>
                <div class="month-card">
                    <div class="month-card-label">Earned</div>
                    <div class="month-card-amount green">${fmtShortC(mi)}</div>
                    <div class="month-card-sub">this month</div>
                </div>
            </div>

            ${alerts.length > 0 ? `
            <div class="section" style="margin-bottom:24px">
                <div class="section-label">BUDGET ALERTS</div>
                ${alerts.map(a => `
                    <div class="alert-row ${a.ratio >= 1 ? 'over' : 'warn'}" onclick="openBudgetDetail('${a.category}')">
                        <div class="alert-icon">${a.emoji}</div>
                        <div class="alert-info">
                            <div class="alert-title">${a.category}</div>
                            <div class="alert-detail">${fmtC(a.spent)} of ${fmtC(a.limit)}</div>
                        </div>
                        <div class="alert-pct ${a.ratio >= 1 ? 'over' : 'warn'}">${Math.round(a.ratio * 100)}%</div>
                    </div>
                `).join('')}
            </div>` : ''}

            <!-- Insights teaser -->
            <div class="section" style="margin-bottom:20px">
                <div class="insights-teaser" onclick="state.subScreen='report';state._reportMode='month';render()">
                    <div class="teaser-left">
                        <div class="teaser-label">INSIGHTS</div>
                        <div class="teaser-text">View spending trends and patterns</div>
                    </div>
                    <canvas id="miniSparkline" width="100" height="36"></canvas>
                    <span class="chevron">›</span>
                </div>
            </div>

            <div class="section">
                <div class="section-label">RECENT</div>
                ${recent.map(t => transactionRowHTML(t)).join('')}
            </div>
        </div>`;
}

function openBudgetDetail(category) {
    // Navigate to history filtered by this category
    state.tab = 'history';
    state.historyMonth = new Date();
    state.historyFilter = category;
    state.showLog = false;
    render();
}

// ---- HISTORY (Phase 2) ----
function renderHistory() {
    const d = state.historyMonth;
    const ms = monthSpent(d);
    const mi = monthIncome(d);
    const net = mi - ms;
    const breakdown = monthCategoryBreakdown(d);

    let txns = monthTransactions(d);
    if (state.historyFilter) txns = txns.filter(t => t.category === state.historyFilter);
    if (state.historySearch) {
        const q = state.historySearch.toLowerCase();
        txns = txns.filter(t => t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || (t.note && t.note.toLowerCase().includes(q)));
    }
    txns.sort((a, b) => b.date - a.date);

    const grouped = {};
    txns.forEach(t => {
        const key = t.date.toDateString();
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(t);
    });

    const daysHTML = Object.entries(grouped).map(([dateStr, dayTxns]) => `
        <div class="day-group">
            <div class="day-label">${dayLabel(new Date(dateStr)).toUpperCase()}</div>
            ${dayTxns.map(t => transactionRowHTML(t)).join('')}
        </div>
    `).join('');

    const prevMonth = new Date(d.getFullYear(), d.getMonth() - 1, 1);
    const prevSpent = monthSpent(prevMonth);
    const diff = ms - prevSpent;
    const diffPct = prevSpent > 0 ? Math.round((diff / prevSpent) * 100) : 0;

    return `
        <div class="history-screen">
            <!-- Search bar -->
            <div class="search-bar">
                <span class="search-icon">🔍</span>
                <input class="search-input" type="text" placeholder="Search transactions..." value="${state.historySearch}" oninput="state.historySearch=this.value;render()" id="historySearch">
                ${state.historySearch ? '<button class="search-clear" onclick="state.historySearch=\'\';render()">✕</button>' : ''}
            </div>

            <div class="month-selector">
                <button class="month-arrow pressable" onclick="changeMonth(-1)">‹</button>
                <div class="month-name">${monthName(d)}</div>
                <button class="month-arrow pressable" onclick="changeMonth(1)">›</button>
            </div>

            <div class="summary-bar">
                <div class="summary-col"><div class="summary-label">Spent</div><div class="summary-val">${fmtShortC(ms)}</div></div>
                <div class="summary-divider"></div>
                <div class="summary-col"><div class="summary-label">Earned</div><div class="summary-val" style="color:var(--accent)">${fmtShortC(mi)}</div></div>
                <div class="summary-divider"></div>
                <div class="summary-col"><div class="summary-label">Net</div><div class="summary-val" style="color:${net >= 0 ? 'var(--accent)' : 'var(--red)'}">${fmtShortC(net)}</div></div>
            </div>

            ${diff !== 0 && prevSpent > 0 ? `
            <div class="trend-note ${diff > 0 ? 'up' : 'down'}">
                ${diff > 0 ? '↑' : '↓'} ${fmtC(Math.abs(diff))} (${Math.abs(diffPct)}%) ${diff > 0 ? 'more' : 'less'} than ${prevMonth.toLocaleDateString('en', {month: 'short'})}
            </div>` : ''}

            <div class="chip-scroll">
                <button class="chip ${!state.historyFilter ? 'active' : ''}" onclick="filterCategory(null)">All ${fmtShortC(ms)}</button>
                ${breakdown.map(c => `
                    <button class="chip ${state.historyFilter === c.category ? 'active' : ''}" onclick="filterCategory('${c.category}')">${c.emoji} ${c.category} ${fmtShortC(c.amount)}</button>
                `).join('')}
            </div>

            ${daysHTML || '<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-text">No transactions found</div></div>'}
        </div>`;
}

// ---- QUICK LOG (improved) ----
function renderLog() {
    const categories = [
        { name: 'Food', emoji: '🍔' }, { name: 'Grocery', emoji: '🛒' },
        { name: 'Transport', emoji: '🚗' }, { name: 'Rent', emoji: '🏠' },
        { name: 'Utilities', emoji: '⚡' }, { name: 'Entertainment', emoji: '🎬' },
        { name: 'Shopping', emoji: '🛍️' }, { name: 'Health', emoji: '💊' },
        { name: 'Education', emoji: '📚' }, { name: 'Other', emoji: '📌' },
    ];
    const selCat = state._logCategory || 'Food';
    const isIncome = state._logIncome || false;
    const quickAmounts = [5, 10, 25, 50, 100];
    const todayStr = dateInputVal(new Date());
    const logDateStr = state._logDate ? dateInputVal(state._logDate) : todayStr;

    if (state._saveSuccess) {
        return `<div class="log-screen save-success-screen">
            <div class="save-success">
                <div class="save-check">✓</div>
                <div class="save-msg">Saved!</div>
            </div>
        </div>`;
    }

    return `
        <div class="log-screen">
            <div class="log-header">
                <button class="log-cancel pressable" onclick="closeLog()">Cancel</button>
                <div class="log-title">${isIncome ? 'Add Income' : 'Add Expense'}</div>
                <div style="width:60px"></div>
            </div>

            <div class="log-toggle">
                <button class="toggle-btn ${!isIncome ? 'active' : ''}" onclick="state._logIncome=false;render()">Expense</button>
                <button class="toggle-btn ${isIncome ? 'active' : ''}" onclick="state._logIncome=true;render()">Income</button>
            </div>

            <!-- Amount -->
            <div class="log-amount-section">
                <div class="log-prompt">${isIncome ? 'How much earned?' : 'How much spent?'}</div>
                <div class="log-amount-row">
                    <span class="log-dollar">${cs()}</span>
                    <input class="log-amount-input" id="logAmount" type="number" step="0.01" placeholder="0" inputmode="decimal" autofocus>
                </div>
                <!-- Quick amounts -->
                <div class="quick-amounts">
                    ${quickAmounts.map(a => `<button class="quick-amt pressable" onclick="$('#logAmount').value=${a};$('#logAmount').focus()">${cs()}${a}</button>`).join('')}
                </div>
            </div>

            <!-- Title -->
            <div class="log-field" style="padding:0 var(--page-pad);margin-bottom:12px">
                <input class="field-input" id="logTitle" placeholder="Title (optional)" value="${state._logTitle}" oninput="state._logTitle=this.value">
            </div>

            ${!isIncome ? `
            <!-- Categories -->
            <div class="log-categories">
                ${categories.map(c => `
                    <button class="cat-btn ${selCat === c.name ? 'active' : ''}" onclick="state._logCategory='${c.name}';render();$('#logAmount').focus()">
                        <span class="cat-icon">${c.emoji}</span>
                        <span class="cat-name">${c.name}</span>
                    </button>
                `).join('')}
            </div>` : ''}

            <!-- Date & Note -->
            <div class="log-extras">
                <div class="log-field-row">
                    <span class="log-field-icon">📅</span>
                    <input class="field-input compact" id="logDate" type="date" value="${logDateStr}" max="${todayStr}" onchange="state._logDate=new Date(this.value+'T12:00:00')">
                </div>
                <div class="log-field-row">
                    <span class="log-field-icon">📝</span>
                    <input class="field-input compact" id="logNote" placeholder="Add a note..." value="${state._logNote}" oninput="state._logNote=this.value">
                </div>
            </div>

            <div style="flex:1"></div>
            <button class="btn-save pressable" onclick="saveTransaction()">Save</button>
        </div>`;
}

// ---- GOALS ----
function renderGoals() {
    return `
        <div class="goals-screen">
            <div class="section" style="padding-top:8px">
                <div class="section-header">
                    <div class="section-title-display" style="font-size:24px;">MY GOALS</div>
                    <button class="btn-outline" onclick="state.subScreen='addGoal';state._goalTitle='';state._goalTarget='';state._goalStartDate=null;state._goalEndDate=null;render()">ADD +</button>
                </div>
            </div>
            ${state.goals.length === 0 ? `
                <div class="empty-state" style="margin:0 22px">
                    <div class="empty-icon">🎯</div>
                    <div class="empty-text">No goals yet. Tap ADD + to create your first goal!</div>
                </div>
            ` : state.goals.map(g => {
                const pct = Math.min((g.saved / g.target) * 100, 100);
                return `
                <div class="goal-card pressable" onclick="openGoalDetail('${g.id}')">
                    <div class="goal-card-thumb" style="background:${g.gradient}">${g.icon}</div>
                    <div class="goal-card-badge">${g.category}</div>
                    <div class="goal-card-body">
                        <div class="goal-card-title">${g.title}</div>
                        <div class="goal-detail-row"><span class="goal-detail-label">Goal :</span><span class="goal-detail-value">${fmtShortC(g.target)}</span></div>
                        <div class="goal-detail-row"><span class="goal-detail-label">Saved :</span><span class="goal-detail-value">${fmtShortC(g.saved)}</span></div>
                        <div class="goal-time">${goalTimeLabel(g)}</div>
                        <div class="goal-progress-bar"><div class="goal-progress-fill" style="width:${pct}%"></div></div>
                    </div>
                </div>`;
            }).join('')}
        </div>`;
}

function openGoalDetail(goalId) {
    const g = state.goals.find(g => g.id === goalId);
    if (g) { state.subScreen = 'goalDetail'; state.subScreenData = g; render(); }
}

// ---- SETTINGS ----
function renderSettings() {
    const count = profileTransactions().length;
    return `
        <div class="settings-screen">
            <div class="section" style="padding-top:8px">
                <div class="section-title-display" style="margin-bottom:16px;">SETTINGS</div>
            </div>

            <!-- Profile card -->
            <div class="profile-card" onclick="state.subScreen='profileSelect';render()">
                <div class="profile-avatar">${activeProfileEmoji()}</div>
                <div class="profile-info">
                    <div class="profile-name">${activeProfileName()}</div>
                    <div class="profile-sub">${count} transactions</div>
                </div>
                <span class="chevron">›</span>
            </div>

            <div class="settings-group">
                <div class="settings-group-label">DATA</div>
                <div class="settings-list">
                    <div class="settings-item" onclick="state.transactions=state.transactions.filter(t=>t.profileId!==state.activeProfile).concat(generateSampleData(state.activeProfile));render()">
                        <div class="settings-icon" style="background:var(--accent-soft);color:var(--accent)">↻</div>
                        <span class="settings-item-label">Reload Sample Data</span>
                        <span class="chevron">›</span>
                    </div>
                    <div class="settings-item" onclick="state.subScreen='report';render()">
                        <div class="settings-icon" style="background:var(--blue-soft);color:var(--blue)">◉</div>
                        <span class="settings-item-label">Monthly Report</span>
                        <span class="chevron">›</span>
                    </div>
                    <div class="settings-item" onclick="exportCSV()">
                        <div class="settings-icon" style="background:var(--accent-soft);color:var(--accent)">↗</div>
                        <span class="settings-item-label">Export as CSV</span>
                        <span class="chevron">›</span>
                    </div>
                    <div class="settings-item" onclick="clearProfileData()">
                        <div class="settings-icon" style="background:var(--red-soft);color:var(--red)">✕</div>
                        <span class="settings-item-label">Clear Profile Data</span>
                        <span class="chevron">›</span>
                    </div>
                </div>
            </div>
            <div class="settings-group">
                <div class="settings-group-label">PREFERENCES</div>
                <div class="settings-list">
                    <div class="settings-item" onclick="state.subScreen='notifications';render()">
                        <div class="settings-icon" style="background:var(--orange-soft);color:var(--orange)">●</div>
                        <span class="settings-item-label">Notifications</span>
                        <span class="chevron">›</span>
                    </div>
                    <div class="settings-item" onclick="state.subScreen='currency';render()">
                        <div class="settings-icon" style="background:var(--accent-soft);color:var(--accent)">${cs()}</div>
                        <span class="settings-item-label">Currency</span>
                        <span class="settings-item-detail">${state.currency}</span>
                        <span class="chevron">›</span>
                    </div>
                    <div class="settings-item" onclick="state.subScreen='appearance';render()">
                        <div class="settings-icon" style="background:var(--surface-secondary);color:var(--ink)">◐</div>
                        <span class="settings-item-label">Appearance</span>
                        <span class="settings-item-detail">${state.appearance === 'light' ? 'Light' : 'Dark'}</span>
                        <span class="chevron">›</span>
                    </div>
                </div>
            </div>
            <div class="settings-group">
                <div class="settings-group-label">ABOUT</div>
                <div class="settings-list">
                    <div class="settings-item" onclick="state.subScreen='privacy';render()">
                        <div class="settings-icon" style="background:var(--surface-secondary);color:var(--ink)">⊘</div>
                        <span class="settings-item-label">Privacy Policy</span>
                        <span class="chevron">›</span>
                    </div>
                    <div class="settings-item" onclick="state.subScreen='support';render()">
                        <div class="settings-icon" style="background:var(--blue-soft);color:var(--blue)">?</div>
                        <span class="settings-item-label">Support</span>
                        <span class="chevron">›</span>
                    </div>
                    <div class="settings-item">
                        <div class="settings-icon" style="background:var(--surface-secondary);color:var(--ink-tertiary)">i</div>
                        <span class="settings-item-label">Version 1.0.0</span>
                        <span class="chevron"></span>
                    </div>
                </div>
            </div>
            <div class="copyright">© 2026 TeamAM (teamam.org)</div>
        </div>`;
}

function exportCSV() {
    const txns = profileTransactions().sort((a, b) => a.date - b.date);
    let csv = 'Date,Title,Category,Amount,Type,Note\n';
    txns.forEach(t => {
        const d = t.date.toISOString().split('T')[0];
        csv += `${d},"${t.title}",${t.category},${t.amount.toFixed(2)},${t.income ? 'Income' : 'Expense'},"${t.note || ''}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `askmonie_${activeProfileName()}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

function clearProfileData() {
    if (!confirm(`Clear all data for "${activeProfileName()}"?`)) return;
    state.transactions = state.transactions.filter(t => t.profileId !== state.activeProfile);
    render();
}

// ---- Shared ----
function transactionRowHTML(t) {
    const sign = t.income ? '+' : '-';
    const color = t.income ? 'var(--accent)' : 'var(--ink)';
    return `
        <div class="txn-row" onclick="openTxnDetail('${t.id}')">
            <div class="txn-icon">${t.emoji}</div>
            <div class="txn-info">
                <div class="txn-title">${t.title}</div>
                <div class="txn-date">${t.date.toLocaleDateString('en', { month: 'short', day: 'numeric' })}${t.note ? ' · ' + t.note : ''}</div>
            </div>
            <div class="txn-amount" style="color:${color}">${sign}${fmtC(t.amount)}</div>
        </div>`;
}

function openTxnDetail(txnId) {
    const t = state.transactions.find(t => t.id === txnId);
    if (t) { state.subScreen = 'txnDetail'; state.subScreenData = t; render(); }
}

// ---- Actions ----
function switchTab(tab) { state.tab = tab; state.showLog = false; state.subScreen = null; render(); }
function openLog() {
    state.showLog = true;
    state._logCategory = 'Food';
    state._logIncome = false;
    state._logTitle = '';
    state._logNote = '';
    state._logDate = null;
    state._saveSuccess = false;
    render();
    setTimeout(() => { const el = $('#logAmount'); if (el) el.focus(); }, 100);
}
function closeLog() { state.showLog = false; state._saveSuccess = false; render(); }
function changeMonth(offset) {
    const d = state.historyMonth;
    const next = new Date(d.getFullYear(), d.getMonth() + offset, 1);
    if (next <= new Date()) { state.historyMonth = next; state.historyFilter = null; render(); }
}
function filterCategory(cat) { state.historyFilter = state.historyFilter === cat ? null : cat; render(); }

function saveTransaction() {
    const el = $('#logAmount');
    const amount = parseFloat(el?.value);
    if (!amount || amount <= 0) return;

    const isIncome = state._logIncome || false;
    const cat = isIncome ? 'Income' : (state._logCategory || 'Food');
    const emojiMap = { Food:'🍔', Grocery:'🛒', Transport:'🚗', Rent:'🏠', Utilities:'⚡', Entertainment:'🎬', Shopping:'🛍️', Health:'💊', Education:'📚', Income:'💰', Other:'📌' };
    const title = state._logTitle.trim() || (isIncome ? 'Income' : cat);
    const date = state._logDate || new Date();

    state.transactions.unshift({
        id: uid(),
        title: title,
        amount: amount,
        category: cat,
        emoji: emojiMap[cat] || '📌',
        date: date,
        income: isIncome,
        note: state._logNote || '',
        profileId: state.activeProfile,
    });

    // Show success animation
    state._saveSuccess = true;
    render();
    setTimeout(() => {
        state._saveSuccess = false;
        state.showLog = false;
        state.tab = 'today';
        render();
    }, 800);
}

// ---- Events ----
function bindEvents() {
    $$('.tab-btn').forEach(btn => { btn.onclick = () => switchTab(btn.dataset.tab); });
    const logBtn = $('.tab-btn-log');
    if (logBtn) logBtn.onclick = () => openLog();

    // Preserve search focus
    if (state.tab === 'history' && !state.subScreen) {
        const searchEl = $('#historySearch');
        if (searchEl && state.historySearch) {
            searchEl.focus();
            searchEl.setSelectionRange(searchEl.value.length, searchEl.value.length);
        }
    }
}

// ---- Init ----
render();
