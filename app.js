// ========== MOBILE MENU TOGGLE ==========
document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close menu when a link is clicked
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
    
    // Set active nav link
    setActiveNavLink();
});

function setActiveNavLink() {
    const currentLocation = location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if ((currentLocation === '' && href === 'index.html') || (currentLocation === href)) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// ========== SMART PLANT MONITORING LOGIC ==========

// Watering interval configuration (in days)
const wateringIntervals = {
    succulent: { indoor: 14, outdoor: 10 },
    flower: { indoor: 7, outdoor: 3 },
    herb: { indoor: 5, outdoor: 2 },
    tree: { indoor: 10, outdoor: 5 },
    vegetable: { indoor: 5, outdoor: 2 },
    cactus: { indoor: 21, outdoor: 14 }
};

// Light requirements (hours per day)
const lightNeeds = {
    succulent: { min: 4, max: 6, ideal: 5 },
    flower: { min: 6, max: 8, ideal: 7 },
    herb: { min: 6, max: 10, ideal: 8 },
    tree: { min: 8, max: 12, ideal: 10 },
    vegetable: { min: 6, max: 10, ideal: 8 },
    cactus: { min: 4, max: 6, ideal: 5 }
};

// Care recommendations
const careRecommendations = {
    succulent: 'الصبار متحمل للجفاف. تجنب الري المفرط. يفضل التربة الرملية الجافة.',
    flower: 'الزهور تحتاج ري منتظم. حافظ على التربة رطبة لكن ليست مشبعة بالماء.',
    herb: 'الأعشاب تحتاج ري متكرر وتوفر ضوء جيد. استخدم حاويات بتصريف جيد.',
    tree: 'الأشجار تحتاج ري أسبوعي منتظم وإضاءة جيدة. توفر مساحة كافية للنمو.',
    vegetable: 'الخضروات تحتاج ري يومي تقريبا وإضاءة قوية. تأكد من التصريف الجيد.',
    cactus: 'الصبار نبات صحراوي. ري نادر جدا. تأكد من إضاءة قوية وتربة جيدة التصريف.'
};

// Calculate days since last watering
function daysSince(dateStr) {
    if (!dateStr) return 0;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return 0;
    return Math.floor((new Date() - date) / (1000 * 60 * 60 * 24));
}

// Get watering status
function getWateringStatus(plant) {
    const interval = wateringIntervals[plant.type]?.[plant.location] || 7;
    const days = daysSince(plant.lastWatered);
    
    if (days > interval * 1.5) return 'danger';
    if (days > interval * 0.8) return 'warning';
    return 'success';
}

// Get alert message
function getAlertMessage(plant) {
    const days = daysSince(plant.lastWatered);
    const interval = wateringIntervals[plant.type]?.[plant.location] || 7;
    
    if (days === 0) {
        return `تم سقي ${plant.name} اليوم 🌱`;
    } else if (days === 1) {
        return `تم سقي ${plant.name} منذ يوم واحد 💚`;
    } else if (days < interval) {
        return `تم سقي ${plant.name} منذ ${days} أيام - حالة جيدة ✅`;
    } else if (days === interval) {
        return `${plant.name} يحتاج إلى ري الآن ⚠️`;
    } else if (days < interval * 1.5) {
        return `⚠️ لم تسقِ ${plant.name} منذ ${days} يوم - يحتاج ري عاجل!`;
    } else {
        return `🚨 خطير! ${plant.name} لم يسقَ منذ ${days} يوم - ري فوري مطلوب!`;
    }
}

// Get light status
function getLightStatus(lightHours, type) {
    const needs = lightNeeds[type];
    if (!needs) return 'غير معروف';
    
    if (lightHours < needs.min) return 'قليل جدا - النبات يعاني 🌑';
    if (lightHours < needs.ideal) return 'أقل من المثالي 🌤️';
    if (lightHours === needs.ideal) return 'مثالي ☀️';
    if (lightHours > needs.max) return 'كثير جدا - قد يحترق 🔥';
    return 'جيد 🌞';
}

// Get care recommendation
function getCareRecommendation(plant) {
    const wateringStatus = getWateringStatus(plant);
    const lightStatus = getLightStatus(plant.lightHours, plant.type);
    const baseRec = careRecommendations[plant.type] || 'اعتنِ بالنبات بعناية';
    
    let rec = baseRec + '\n\n';
    
    if (wateringStatus === 'danger') {
        rec += '⚠️ الري: نبات في خطر! ري فوري مطلوب.\n';
    } else if (wateringStatus === 'warning') {
        rec += '⚠️ الري: يحتاج إلى ري قريب.\n';
    } else {
        rec += '✅ الري: حالة النبات جيدة.\n';
    }
    
    if (plant.lightHours < lightNeeds[plant.type]?.min) {
        rec += '🌞 الإضاءة: زيادة الإضاءة مطلوبة - حرّك النبات إلى مكان أكثر إضاءة.\n';
    } else if (plant.lightHours > lightNeeds[plant.type]?.max) {
        rec += '☀️ الإضاءة: قلل الإضاءة المباشرة - استخدم ستار رقيق أو انقل النبات قليلا.\n';
    } else {
        rec += '🌤️ الإضاءة: حالة الإضاءة مثالية.\n';
    }
    
    return rec;
}

// Get next watering date
function getNextWateringDate(plant) {
    const interval = wateringIntervals[plant.type]?.[plant.location] || 7;
    const lastWatered = new Date(plant.lastWatered);
    const nextWatering = new Date(lastWatered.getTime() + interval * 24 * 60 * 60 * 1000);
    return nextWatering.toLocaleDateString('ar-SA');
}

// Load plants from localStorage
function loadPlants() {
    const stored = localStorage.getItem('plants');
    return stored ? JSON.parse(stored) : [];
}

// Save plants to localStorage
function savePlants(plants) {
    localStorage.setItem('plants', JSON.stringify(plants));
}

// Add plant
function addPlant(plantData) {
    const plants = loadPlants();
    plants.push(plantData);
    savePlants(plants);
    return plants;
}

// Delete plant by name
function deletePlant(plantName) {
    const plants = loadPlants();
    const index = plants.findIndex(p => p.name === plantName);
    if (index !== -1) {
        plants.splice(index, 1);
        savePlants(plants);
    }
    return plants;
}

// Render plant card HTML
function renderPlantCard(plant) {
    const status = getWateringStatus(plant);
    const alertMsg = getAlertMessage(plant);
    const nextWater = getNextWateringDate(plant);
    const plantName = plant.name.replace(/'/g, "\\'")
    
    return `
        <div class="plant-card">
            <h4>🌿 ${plant.name}</h4>
            <p>
                <span><strong>النوع:</strong> ${plant.type}</span>
                <span>${status === 'success' ? '✅' : status === 'warning' ? '⚠️' : '🚨'}</span>
            </p>
            <p>
                <strong>آخر سقي:</strong> 
                <span>${daysSince(plant.lastWatered)} يوم</span>
            </p>
            <p>
                <strong>الموقع:</strong> 
                <span>${plant.location === 'indoor' ? '🏠 داخلي' : '🌳 خارجي'}</span>
            </p>
            <p>
                <strong>الإضاءة اليومية:</strong> 
                <span>${plant.lightHours} ساعة</span>
            </p>
            <div class="alert ${status}">
                💬 ${alertMsg}
            </div>
            <p><strong>موعد الري المقترح:</strong> ${nextWater}</p>
            <div class="plant-actions">
                <button class="btn-small btn-delete" onclick="handleDeletePlant('${plantName}')">حذف</button>
                <button class="btn-small btn-edit" onclick="handleEditPlant('${plantName}')">توصيات</button>
            </div>
        </div>
    `;
}

// Handle delete
function handleDeletePlant(plantName) {
    if (confirm('هل تريد حذف هذا النبات؟')) {
        deletePlant(plantName);
        location.reload();
    }
}

// Handle edit/recommendations
function handleEditPlant(plantName) {
    const plants = loadPlants();
    const plant = plants.find(p => p.name === plantName);
    if (plant) {
        const rec = getCareRecommendation(plant);
        alert(`💚 التوصيات المتخصصة لـ ${plant.name}:\n\n${rec}`);
    }
}

// Render dashboard
function renderDashboard() {
    const plantCards = document.getElementById('plantCards');
    if (!plantCards) return;
    
    const plants = loadPlants();
    
    if (plants.length === 0) {
        plantCards.innerHTML = `
            <div class="alert success">
                <i class="fas fa-info-circle"></i> 
                لا توجد نباتات مضافة بعد. ابدأ بإضافة نبات جديد!
            </div>
        `;
        return;
    }
    
    // Sort plants by urgency
    plants.sort((a, b) => {
        const statusOrder = { danger: 0, warning: 1, success: 2 };
        const statusA = getWateringStatus(a);
        const statusB = getWateringStatus(b);
        return statusOrder[statusA] - statusOrder[statusB];
    });
    
    plantCards.innerHTML = plants.map(plant => renderPlantCard(plant)).join('');
}

// Form submission handler
function handlePlantFormSubmit() {
    const form = document.getElementById('plantForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('plantName').value,
            type: document.getElementById('plantType').value,
            lastWatered: document.getElementById('lastWatered').value,
            location: document.getElementById('location').value,
            lightHours: parseInt(document.getElementById('lightHours').value)
        };
        
        if (!formData.name || !formData.type || !formData.lastWatered || !formData.location) {
            alert('الرجاء ملء جميع الحقول المطلوبة');
            return;
        }
        
        // Generate results
        const status = getWateringStatus(formData);
        const alertMsg = getAlertMessage(formData);
        const rec = getCareRecommendation(formData);
        const lightStatus = getLightStatus(formData.lightHours, formData.type);
        const nextWater = getNextWateringDate(formData);
        
        const resultsDiv = document.getElementById('results');
        if (resultsDiv) {
            resultsDiv.innerHTML = `
                <h3>📊 نتائج تحليل ${formData.name}</h3>
                <div class="alert ${status}">
                    💬 ${alertMsg}
                </div>
                <p>
                    <strong>الحالة العامة:</strong>
                    <span style="color: ${status === 'success' ? 'green' : status === 'warning' ? 'orange' : 'red'}; font-weight: 700;">
                        ${status === 'success' ? '✅ طبيعي' : status === 'warning' ? '⚠️ يحتاج عناية' : '🚨 خطير'}
                    </span>
                </p>
                <p>
                    <strong>حالة الإضاءة:</strong> 
                    <span>${lightStatus}</span>
                </p>
                <p>
                    <strong>موعد الري المقترح:</strong> 
                    <span>${nextWater}</span>
                </p>
                <div style="background: var(--white); padding: 1.5rem; border-radius: 10px; margin-top: 1rem;">
                    <h4>💚 التوصيات المتخصصة:</h4>
                    <p style="white-space: pre-wrap; line-height: 1.8; margin-top: 1rem;">${rec}</p>
                </div>
            `;
            resultsDiv.classList.add('show');
        }
        
        // Add plant to storage
        addPlant(formData);
        
        // Show success message
        alert('تم إضافة النبات بنجاح! ✅');
        
        // Reset form
        form.reset();
        
        // Redirect to dashboard if exists
        const nextButton = document.querySelector('a[href*="dashboard"]');
        if (nextButton) {
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 500);
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    handlePlantFormSubmit();
    renderDashboard();
});

// Demo plants
function addDemoPlants() {
    const demoPlants = [
        {
            name: 'أرز داخلي',
            type: 'tree',
            lastWatered: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            location: 'indoor',
            lightHours: 8
        },
        {
            name: 'صبار الصحراء',
            type: 'cactus',
            lastWatered: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            location: 'indoor',
            lightHours: 5
        },
        {
            name: 'ورد أحمر',
            type: 'flower',
            lastWatered: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            location: 'outdoor',
            lightHours: 8
        },
        {
            name: 'نعناع طازج',
            type: 'herb',
            lastWatered: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            location: 'indoor',
            lightHours: 7
        }
    ];
    
    const plants = loadPlants();
    demoPlants.forEach(plant => {
        if (!plants.some(p => p.name === plant.name)) {
            plants.push(plant);
        }
    });
    savePlants(plants);
    renderDashboard();
    alert('تمت إضافة نباتات تجريبية! 🌱');
}

// Global function for test
window.addDemoPlants = addDemoPlants;