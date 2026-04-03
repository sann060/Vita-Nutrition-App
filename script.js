/**
 * VITA | Precision Nutrition Engine
 * Comprehensive logic for AI Library, Dashboard, and Recipe Laboratory
 */

// ==========================================
// 1. CREDENTIALS & DATA SOURCES
// ==========================================

// Edamam API Credentials
const FOOD_API = { 
    id: process.env.EDAMAM_FOOD_ID,  
    key: process.env.EDAMAM_FOOD_KEY  
};

const RECIPE_API = { 
    id: process.env.EDAMAM_RECIPE_ID, 
    key: process.env.EDAMAM_RECIPE_KEY 
};

// Main Library Data - INITIALIZE FROM FIREBASE (or empty)
let pantryData = window.pantryData || [];
let monthlyData = window.monthlyData || { p: 0, c: 0, o: 0 };
let lastSavedEntry = { p: 0, c: 0, o: 0 }; 
let currentCategory = 'all';
let currentModalItemId = null;
let nutrientChart;

// ==========================================
// 2. DATA SYNCHRONIZATION (FIREBASE → LOCAL)
// ==========================================

// ✅ THIS FUNCTION SYNCS FIREBASE DATA TO LOCAL VARIABLES
function syncDataFromFirebase() {
    if (window.pantryData && window.pantryData.length > 0) {
        pantryData = window.pantryData;
        console.log("✅ Pantry synced from Firebase:", pantryData.length, "items");
    }
    
    if (window.monthlyData) {
        monthlyData = window.monthlyData;
        console.log("✅ Monthly data synced from Firebase:", monthlyData);
    }
}

// ==========================================
// 2. INITIALIZATION
// ==========================================

window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    if(loader) setTimeout(() => loader.style.transform = 'translateY(-100%)', 1500);

    // ✅ Sync Firebase data when page loads
    syncDataFromFirebase();
    
    initChart();
    initSmoothScrolling();
});

function initSmoothScrolling() {
    document.querySelectorAll('.nav-item').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if(target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// ==========================================
// 3. PANTRY ENGINE (SEARCH & FILTER)
// ==========================================

function renderPantry(searchTerm = "") {
    const grid = document.getElementById('pantry-grid');
    if(!grid) return;
    grid.innerHTML = '';

    const filtered = pantryData.filter(item => {
        const matchesCat = currentCategory === 'all' || item.cat === currentCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCat && matchesSearch;
    });

    filtered.forEach(item => {
        let themeColor = '#00d2ff'; 
        if (item.cat === 'carbs') themeColor = '#f59e0b';
        if (item.cat === 'vitamins') themeColor = '#a855f7';

        const card = document.createElement('div');
        card.className = 'card pantry-card-small'; 
        card.onclick = () => openModal(item);
        
        card.innerHTML = `
            <span style="color: ${themeColor}; font-size: 0.55rem; letter-spacing: 1px; text-transform: uppercase; font-weight: 700;">${item.cat}</span>
            <h4 style="margin: 8px 0; font-size: 1.1rem; font-weight: 600;">${item.name}</h4>
            <div style="display: flex; align-items: center; gap: 12px; margin-top: 10px;">
                <div style="width: 3px; height: 35px; background: ${themeColor}; border-radius: 4px; box-shadow: 0 0 10px ${themeColor}44;"></div>
                <div>
                    <strong style="font-size: 1.1rem; display: block;">${item.grams}</strong>
                    <small style="color: #64748b; font-size: 0.7rem;">${item.spec}</small>
                </div>
            </div>
            <p style="font-size: 0.6rem; color: #475569; margin-top: 18px; opacity: 0.6;">Bio-Data Details →</p>
        `;
        grid.appendChild(card);
    });
}

function handleSearch() {
    const term = document.getElementById('pantry-search').value;
    renderPantry(term);
}

function filterPantry(cat) {
    currentCategory = cat;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        const btnText = btn.innerText.toLowerCase();
        btn.classList.toggle('active', (cat === 'all' && btnText === 'all') || (btnText.includes(cat)));
    });
    renderPantry();
}

// ==========================================
// 4. AI INGREDIENT LOGGING
// ==========================================

async function addNewIngredient() {
    const name = document.getElementById('new-name').value;
    const cat = document.getElementById('new-cat').value;
    const grams = document.getElementById('new-grams').value;

    if(!name || !grams) return vitaNotify("Input Required", "Please provide name and weight.");

    const saveBtn = document.querySelector('[onclick="addNewIngredient()"]');
    saveBtn.innerText = "AI ANALYZING...";

    try {
        const url = `https://api.edamam.com/api/food-database/v2/parser?app_id=${FOOD_API.id}&app_key=${FOOD_API.key}&ingr=${encodeURIComponent(name)}`;
        const response = await fetch(url);
        const data = await response.json();

        let aiSpec = "Bio-Data Not Found";
        let aiCals = "--";

        if (data.hints && data.hints.length > 0) {
            const nutrients = data.hints[0].food.nutrients;
            aiCals = Math.round(nutrients.ENERC_KCAL) + " kcal";
            aiSpec = `Fiber: ${Math.round(nutrients.FIBTG || 0)}g | Fat: ${Math.round(nutrients.FAT || 0)}g`;
        }

        const newItem = {
            id: Date.now(),
            name: name,
            cat: cat,
            grams: grams + 'g',
            spec: aiSpec,
            cals: aiCals
        };

        pantryData.unshift(newItem);
        await syncProgressToCloud(); // ADD THIS LINE HERE
        renderPantry();
        closeAddModal();
        saveBtn.innerText = "SAVE TO PANTRY";
        await vitaNotify("AI ANALYSIS COMPLETE", `${name.toUpperCase()} verified.`);

    } catch (error) {
        saveBtn.innerText = "SAVE TO PANTRY";
        await vitaNotify("CONNECTION ERROR", "Saved with manual placeholders.");
    }
}

// ==========================================
// 5. RECIPE LABORATORY (AI MEALS)
// ==========================================

async function fetchAIRecipes() {
    const grid = document.getElementById('recipe-grid');
    const genBtn = document.getElementById('recipe-gen-btn');
    
    if (pantryData.length < 1) return vitaNotify("Library Empty", "Add assets to the pantry first.");

    genBtn.innerText = "ORCHESTRATING...";
    grid.innerHTML = '<p style="color: #94a3b8; text-align: center; width: 100%; grid-column: 1/-1;">AI is searching for culinary matches...</p>';

    const query = pantryData.slice(0, 3).map(i => i.name).join(' ');
    const url = `https://api.edamam.com/api/recipes/v2?type=public&q=${encodeURIComponent(query)}&app_id=${RECIPE_API.id}&app_key=${RECIPE_API.key}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        
        grid.innerHTML = '';
        genBtn.innerText = "GENERATE AI RECIPES";

        if (!data.hits || data.hits.length === 0) {
            grid.innerHTML = '<p style="grid-column: 1/-1;">No AI matches found for these assets.</p>';
            return;
        }

        data.hits.slice(0, 6).forEach(hit => {
            const r = hit.recipe;
            const card = document.createElement('div');
            card.className = 'card recipe-card';
            card.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                        <span style="color: #a855f7; font-size: 0.55rem; letter-spacing: 1px; font-weight: 800; text-transform: uppercase;">AI Suggestion</span>
                        <span style="color: #64748b; font-size: 0.6rem;">${r.yield} Servings</span>
                    </div>
                    <h4 style="margin: 0 0 15px 0; font-size: 1rem; color: #fff; line-height: 1.3; height: 2.6em; overflow: hidden;">${r.label}</h4>
                    <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 12px;">
                        <div>
                            <span style="color: #a855f7; font-weight: 700; font-size: 0.9rem;">${Math.round(r.calories)}</span>
                            <small style="color: #64748b; font-size: 0.5rem; text-transform: uppercase; margin-left: 2px;">kcal</small>
                        </div>
                        <a href="${r.url}" target="_blank" style="color: #a855f7; font-size: 0.7rem; text-decoration: none; font-weight: 700; letter-spacing: 1px;">VIEW PREP →</a>
                    </div>
                    `;
                 grid.appendChild(card);
        });

    } catch (e) {
        genBtn.innerText = "GENERATE AI RECIPES";
        grid.innerHTML = '<p style="grid-column: 1/-1;">Recipe AI unreachable.</p>';
    }
}

// ==========================================
// 6. DASHBOARD & CHARTING
// ==========================================

function initChart() {
    const canvas = document.getElementById('nutrientChart');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');

    const centerPlugin = {
        id: 'centerText',
        afterDatasetsDraw(chart) {
            const { ctx, chartArea: { left, top, width, height } } = chart;
            const total = chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
            ctx.save();
            ctx.textAlign = 'center';
            ctx.fillStyle = '#94a3b8'; 
            ctx.font = '300 12px Montserrat'; 
            ctx.fillText('MONTHLY TOTAL', left + width / 2, top + height / 2 - 15);
            ctx.fillStyle = '#fff'; 
            ctx.font = 'bold 28px Montserrat'; 
            ctx.fillText(Math.round(total) + 'g', left + width / 2, top + height / 2 + 20);
            ctx.restore();
        }
    };

    nutrientChart = new Chart(ctx, {
        type: 'doughnut',
        plugins: [centerPlugin],
        data: {
            labels: ['Protein', 'Carbs', 'Others'],
            datasets: [{
                data: [monthlyData.p, monthlyData.c, monthlyData.o],
                backgroundColor: ['#00d2ff', '#f59e0b', '#a855f7'],
                spacing: 0,
                borderRadius: 0,
                hoverOffset: 10,            
            }]
        },
        options: {
            cutout: '82%', responsive: true, maintainAspectRatio: false,
            layout: { padding: 60 },
            plugins: { legend: { position: 'bottom', labels: { color: '#ffffff', font: { size: 14 }, padding: 20 } } }
        }
    });
}

function updateAllMetrics() {
    const pToday = parseFloat(document.getElementById('p-val')?.value) || 0;
    const cToday = parseFloat(document.getElementById('c-val')?.value) || 0;
    const oToday = parseFloat(document.getElementById('v-val')?.value) || 0;

    const totalP = Math.max(0, monthlyData.p + pToday);
    const totalC = Math.max(0, monthlyData.c + cToday);
    const totalO = Math.max(0, monthlyData.o + oToday);

    if(nutrientChart) {
        nutrientChart.data.datasets[0].data = [totalP, totalC, totalO];
        nutrientChart.update('none');
    }

    const pGoal = (parseFloat(document.getElementById('p-goal')?.value) || 1) * 30;
    const cGoal = (parseFloat(document.getElementById('c-goal')?.value) || 1) * 30;
    const oGoal = (parseFloat(document.getElementById('o-goal')?.value) || 1) * 30;

    syncBar('p', totalP, pGoal);
    syncBar('c', totalC, cGoal);
    syncBar('o', totalO, oGoal);
}

function syncBar(id, act, goal) {
    const perc = Math.min((act / goal) * 100, 100);
    const bar = document.getElementById(`${id}-bar`);
    const ratio = document.getElementById(`${id}-ratio`);
    if(bar) bar.style.width = perc + "%";
    if(ratio) ratio.innerText = `${Math.round(act)} / ${Math.round(goal)}g`;
}

async function saveDailyRecord() {
    const pIn = parseFloat(document.getElementById('p-val').value) || 0;
    const cIn = parseFloat(document.getElementById('c-val').value) || 0;
    const oIn = parseFloat(document.getElementById('v-val').value) || 0;

    if(pIn === 0 && cIn === 0 && oIn === 0) return vitaNotify("Empty Logs", "Enter values before saving.");

    // Update local variables
    lastSavedEntry = { p: pIn, c: cIn, o: oIn };
    monthlyData.p += pIn;
    monthlyData.c += cIn;
    monthlyData.o += oIn;

    // ✅ SYNC TO WINDOW VARIABLES (Keep in sync with Firebase)
    window.monthlyData = monthlyData;
    window.pantryData = pantryData;

    // Trigger Cloud Sync
    try {
        const user = window.auth.currentUser;
        if (user) {
            // We use window.doc and window.setDoc which we bridged from index.html
            const userRef = window.doc(window.db, "users", user.uid);
            await window.setDoc(userRef, { 
                monthlyData: monthlyData, 
                pantry: pantryData 
            }, { merge: true });
            
            console.log("✅ Cloud Saved Successfully - Daily Record");
        }
    } catch (error) {
        console.error("❌ Cloud Save Failed:", error);
    }

    // Reset Inputs
    document.getElementById('p-val').value = 0;
    document.getElementById('c-val').value = 0;
    document.getElementById('v-val').value = 0;

    updateAllMetrics();
    await vitaNotify("Day Saved!", "Daily intake committed to cloud memory.");
}

async function resetMonthlyData() {
    // 1. Ask for confirmation
    const confirmReset = await vitaNotify(
        "ARCHIVE & RESET", 
        "This will generate your final monthly report and PERMANENTLY clear all dashboard data. Proceed?", 
        true
    );
    
    if (confirmReset) {
        // 2. Trigger the report generation first (let it open before we clear data)
        window.printTracker(); 

        // 3. Brief delay to allow the print window to trigger before clearing
        setTimeout(async () => {
            // ✅ Reset monthly data to zero
            monthlyData = { p: 0, c: 0, o: 0 };
            window.monthlyData = { p: 0, c: 0, o: 0 };
            lastSavedEntry = { p: 0, c: 0, o: 0 };
            
            // ✅ Sync the reset state to Firebase
            try {
                const user = window.auth.currentUser;
                if (user) {
                    const userRef = window.doc(window.db, "users", user.uid);
                    await window.setDoc(userRef, { 
                        monthlyData: { p: 0, c: 0, o: 0 },
                        pantry: pantryData  // Keep pantry, only reset monthly data
                    }, { merge: true });
                    console.log("✅ Monthly data reset and synced to Firebase");
                }
            } catch (error) {
                console.error("❌ Cloud Reset Failed:", error);
            }
            
            // ✅ Clear UI inputs and refresh dashboard
            document.getElementById('p-val').value = 0;
            document.getElementById('c-val').value = 0;
            document.getElementById('v-val').value = 0;
            
            updateAllMetrics();
            
            await vitaNotify("SYSTEM RESET", "New cycle initialized. Monthly history archived.");
            
            // 4. Reload to fresh state
            location.reload();
        }, 1000);
    }
}

// ==========================================
// 7. MODAL UTILITIES
// ==========================================

function openModal(item) {
    if (!item) return;
    currentModalItemId = item.id;
    const body = document.getElementById('modal-body');
    const deleteBtn = document.getElementById('delete-asset-btn');
    const useBtn = document.getElementById('use-asset-btn');
    
    let themeColor = '#00d2ff';
    if (item.cat === 'carbs') themeColor = '#f59e0b';
    if (item.cat === 'vitamins') themeColor = '#a855f7';

    body.innerHTML = `
        <h1 class="label-title" style="color: ${themeColor}; letter-spacing: 3px; font-size: 0.8rem;">NUTRITION FACTS</h1>
        <p style="font-size: 1.4rem; font-weight: 700; margin: 15px 0; color: #fff;">${item.name.toUpperCase()}</p>
        <div class="label-row" style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.05); padding: 10px 0;">
            <span style="color: #64748b; font-size: 0.7rem;">CATEGORY</span>
            <span style="color: ${themeColor}; font-weight: 600;">${item.cat.toUpperCase()}</span>
        </div>
        <div class="label-row" style="display: flex; justify-content: space-between; padding: 10px 0;">
            <span style="color: #64748b; font-size: 0.7rem;">NET WEIGHT</span>
            <span style="color: #fff;">${item.grams}</span>
        </div>
    `;

    if (useBtn) {
        useBtn.style.backgroundColor = themeColor;
        useBtn.onclick = () => useAsset(item);
    }

    if (deleteBtn) {
        deleteBtn.onclick = (e) => {
            e.preventDefault();
            deleteIngredient(item.id, item.name);
        };
    }
    document.getElementById('nutrition-modal').style.display = 'flex';
}

function useAsset(item) {
    const weightValue = parseFloat(item.grams);
    let inputId = 'v-val'; 
    if (item.cat === 'protein') inputId = 'p-val';
    if (item.cat === 'carbs') inputId = 'c-val';

    const targetInput = document.getElementById(inputId);
    if (targetInput) {
        targetInput.value = (parseFloat(targetInput.value) || 0) + weightValue;
        updateAllMetrics();
        closeModal();
        document.getElementById('dashboard').scrollIntoView({ behavior: 'smooth' });
    }
}

async function deleteIngredient(id, name) {
    const confirmDelete = await vitaNotify("PURGE ASSET?", `Permanent removal of ${name.toUpperCase()}. Proceed?`, true);
    if (confirmDelete) {
        pantryData = pantryData.filter(i => i.id !== id);
        await syncProgressToCloud();         
        renderPantry();
        closeModal();
        await vitaNotify("SYSTEM UPDATE", "Asset purged from memory.");
    }
}

function openAddModal() { document.getElementById('add-ingredient-modal').style.display = 'flex'; }
function closeAddModal() { document.getElementById('add-ingredient-modal').style.display = 'none'; }
function closeModal() { document.getElementById('nutrition-modal').style.display = 'none'; }

window.onclick = (e) => { 
    if (e.target.id == 'nutrition-modal') closeModal(); 
    if (e.target.id == 'add-ingredient-modal') closeAddModal();
};

window.vitaNotify = function(title, message, isConfirm = false) {
    return new Promise((resolve) => {
        const modal = document.getElementById('vita-alert');
        const titleEl = document.getElementById('alert-title');
        const msgEl = document.getElementById('alert-message');
        const okBtn = document.getElementById('alert-ok');
        const cancelBtn = document.getElementById('alert-cancel');
        if(!modal) return resolve(true); 
        titleEl.innerText = title;
        msgEl.innerText = message;
        cancelBtn.style.display = isConfirm ? 'block' : 'none';
        modal.style.display = 'flex';
        okBtn.onclick = () => { modal.style.display = 'none'; resolve(true); };
        cancelBtn.onclick = () => { modal.style.display = 'none'; resolve(false); };
    });
};


// 8. PRINT TRACKER ENGINE (1-Page Fix & Proper Spacing)
window.printTracker = function() {
    // ✅ Use monthlyData directly - it already includes all daily entries
    const totalP = Math.max(0, Math.round(monthlyData.p));
    const totalC = Math.max(0, Math.round(monthlyData.c));
    const totalO = Math.max(0, Math.round(monthlyData.o));
    
    // For the daily intake section, show the last entry (if any)
    const pIn = lastSavedEntry?.p || 0;
    const cIn = lastSavedEntry?.c || 0;
    const vIn = lastSavedEntry?.o || 0;
    
    const pGoal = (parseFloat(document.getElementById('p-goal')?.value) || 1) * 30;
    const cGoal = (parseFloat(document.getElementById('c-goal')?.value) || 1) * 30;
    const oGoal = (parseFloat(document.getElementById('o-goal')?.value) || 1) * 30;

    const pPerc = (totalP / pGoal) * 100;
    const cPerc = (totalC / cGoal) * 100;
    const oPerc = (totalO / oGoal) * 100;
    
    let statusMessage = "On Track";
    let insight = "Your nutrient distribution is balanced for your current cycle.";

    if (pPerc < cPerc && pPerc < oPerc) {
        insight = "Protein intake is slightly behind. Consider adding lean sources like salmon or Greek yogurt to reach your target.";
        statusMessage = "Focus on Protein";
    } else if (cPerc < pPerc && cPerc < oPerc) {
        insight = "Carbohydrate levels are lower than projected. Ensure you are fueling with complex carbs like sweet potatoes.";
        statusMessage = "Focus on Carbs";
    }

    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <html>
        <head>
            <title>VITA Performance Report</title>
            <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&display=swap');
                
                @page { 
                    size: A4 portrait; 
                    margin: 0; 
                }

                body { 
                    background: #05070a; 
                    color: white; 
                    font-family: 'Montserrat', sans-serif; 
                    padding: 0;
                    margin: 0;
                    -webkit-print-color-adjust: exact;
                    display: flex;
                    justify-content: center;
                    align-items: flex-start;
                    min-height: 100vh;
                }

                /* Container to force 1-page scale */
                .print-container {
                    width: 210mm; /* A4 Width */
                    height: 297mm; /* A4 Height */
                    padding: 40px;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    transform: scale(0.95); /* Shrinks content to ensure it fits 1 page */
                    transform-origin: top center;
                }

                .header { 
                    border-bottom: 2px solid #00d2ff; 
                    padding-bottom: 15px; 
                    margin-bottom: 30px; 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: flex-end; 
                }

                .layout-split { 
                    display: grid; 
                    grid-template-columns: 1fr 1fr; 
                    gap: 25px; /* Spacing between top boxes */
                    margin-bottom: 25px;
                }

                .card { 
                    background: rgba(255,255,255,0.05); 
                    border: 1px solid rgba(255,255,255,0.1); 
                    padding: 25px; 
                    border-radius: 15px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }

                .insight-card {
                    padding: 25px;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 15px;
                    margin-top: 5px; /* Spacing above performance box */
                }

                .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; text-align: center; }
                .label { color: #94a3b8; font-size: 0.65rem; text-transform: uppercase; letter-spacing: 1px; }
                .val { font-size: 1.4rem; font-weight: 700; color: #fff; margin-top: 5px;}
                
                .bar-bg { height: 8px; background: rgba(255,255,255,0.1); border-radius: 10px; margin: 8px 0 20px 0; overflow: hidden; }
                .bar-fill { height: 100%; border-radius: 10px; }
                .chart-box { height: 200px; width: 100%; position: relative; margin: 10px 0; }
            </style>
        </head>
        <body>
            <div class="print-container">
                <div class="header">
                    <h1 style="margin:0">VITA <span style="color:#00d2ff">| NUTRITION REPORT</span></h1>
                    <div style="text-align:right">
                        <p style="opacity:0.6; margin:0; font-size: 0.8rem;">Issued: ${new Date().toLocaleDateString()}</p>
                    </div>
                </div>

                <div class="layout-split">
                    <div class="card">
                        <h2 style="margin-top:0; font-size: 0.9rem; color:#00d2ff">TODAY'S INTAKE</h2>
                        <div class="chart-box"><canvas id="dailyDonut"></canvas></div>
                        <div class="grid-3">
                            <div><div class="label">P</div><div class="val">${pIn}g</div></div>
                            <div><div class="label">C</div><div class="val">${cIn}g</div></div>
                            <div><div class="label">O</div><div class="val">${vIn}g</div></div>
                        </div>
                    </div>

                    <div class="card">
                        <h2 style="margin-top:0; font-size: 0.9rem; color:#00d2ff">MONTHLY PROGRESS</h2>
                        <div style="margin-top:10px">
                            <div style="display:flex; justify-content:space-between; font-size:0.75rem"><span>PROTEIN</span><span>${totalP} / ${pGoal}g</span></div>
                            <div class="bar-bg"><div class="bar-fill" style="width:${Math.min(pPerc, 100)}%; background:#00d2ff"></div></div>
                            
                            <div style="display:flex; justify-content:space-between; font-size:0.75rem"><span>CARBOHYDRATES</span><span>${totalC} / ${cGoal}g</span></div>
                            <div class="bar-bg"><div class="bar-fill" style="width:${Math.min(cPerc, 100)}%; background:#f59e0b"></div></div>
                            
                            <div style="display:flex; justify-content:space-between; font-size:0.75rem"><span>OTHERS</span><span>${totalO} / ${oGoal}g</span></div>
                            <div class="bar-bg"><div class="bar-fill" style="width:${Math.min(oPerc, 100)}%; background:#a855f7"></div></div>
                        </div>
                    </div>
                </div>

                <div class="insight-card">
                    <h2 style="margin-top:0; font-size: 0.9rem; color:#00d2ff">PERFORMANCE INSIGHT</h2>
                    <p style="font-size: 0.9rem; line-height: 1.6; margin-bottom: 0;">${insight}</p>
                </div>
            </div>

            <script>
                window.onload = function() { 
                    const ctx = document.getElementById('dailyDonut').getContext('2d');
                    new Chart(ctx, {
                        type: 'doughnut',
                        data: {
                            labels: ['P', 'C', 'O'],
                            datasets: [{
                                data: [${pIn}, ${cIn}, ${vIn}],
                                backgroundColor: ['#00d2ff', '#f59e0b', '#a855f7'],
                                borderWidth: 0
                            }]
                        },
                        options: { 
                            cutout: '80%', 
                            responsive: true, 
                            maintainAspectRatio: false, 
                            plugins: { legend: { display: false } } 
                        }
                    });
                    setTimeout(() => { window.print(); }, 600);
                }
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
};


// Firebase functions are now in index.html - do not duplicate here

// THE GATEKEEPER: Shows/Hides the app based on login status


async function syncProgressToCloud() {
    // ✅ KEEP BOTH VARIABLES IN SYNC
    window.pantryData = pantryData;
    window.monthlyData = monthlyData;
    
    const user = window.auth.currentUser;
    if (user) {
        try {
            const userRef = window.doc(window.db, "users", user.uid);
            await window.setDoc(userRef, { 
                monthlyData: monthlyData,
                pantry: pantryData
            }, { merge: true });
            console.log("✅ Cloud Sync Complete for " + user.email);
        } catch (e) {
            console.error("❌ Cloud Sync Error:", e);
        }
    } else {
        console.warn("⚠️ User not authenticated - data will sync when logged in");
    }
}