// Medical History System - Frontend JavaScript
console.log("🔄 Medical History System initializing...");

// API configuration
const API_BASE_URL = `${window.location.origin}/api`;
console.log(window.location.origin)

// Global variables
let currentData = [];
let isAPIConnected = false;

// DOM Ready
document.addEventListener('DOMContentLoaded', function() {
    console.log("✅ DOM loaded, initializing application...");
    initializeApp();
});

// Initialize application
function initializeApp() {
    console.log("🚀 Initializing Medical History System...");
    checkAPIConnection();
    setupEventListeners();
    loadInitialData();
}

// Check if API is connected
async function checkAPIConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();

        if (data.success && data.status === 'healthy') {
            isAPIConnected = true;
            document.getElementById('apiStatus').innerHTML = '✅ API Connected - Backend is running!';
            document.getElementById('apiStatus').style.background = '#27ae60';
            console.log("✅ Backend API is connected!", data);
        } else {
            throw new Error('Invalid health check response');
        }
    } catch (error) {
        console.error("❌ API Connection failed:", error);
        isAPIConnected = false;
        document.getElementById('apiStatus').innerHTML = '❌ API Not Connected - Backend not running!';
        document.getElementById('apiStatus').style.background = '#e74c3c';
        showError('Backend API tidak terhubung. Pastikan server Python berjalan di port 5000.');
    }
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('searchButton').addEventListener('click', searchDiagnosis);

    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') searchDiagnosis();
    });

    document.getElementById('payerFilter').addEventListener('change', function() {
        if (currentData.length > 0) {
            const searchTerm = document.getElementById('searchInput').value;
            if (searchTerm) performSearch(searchTerm);
        }
    });

    document.getElementById('itemTypeFilter').addEventListener('change', function() {
        if (currentData.length > 0) {
            const searchTerm = document.getElementById('searchInput').value;
            if (searchTerm) performSearch(searchTerm);
        }
    });

    console.log("✅ Event listeners setup completed");
}

// Load initial data
async function loadInitialData() {
    await loadStats();
    await loadCommonDiagnosis();
    console.log("✅ Initial data loading completed");
}

// Load statistics
async function loadStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/stats`);
        const data = await response.json();

        if (data.success) {
            displayStats(data.data);
        } else {
            showError('Gagal memuat statistik: ' + data.error);
        }
    } catch (error) {
        console.error('Error loading stats:', error);
        showError('Tidak dapat terhubung ke server. Pastikan backend berjalan.');
    }
}

// Display statistics
function displayStats(stats) {
    document.getElementById('totalRecords').textContent = stats.total_records;
    document.getElementById('totalPatients').textContent = stats.total_patients;
    document.getElementById('totalDiagnosis').textContent = stats.total_diagnosis;
}

// Load common diagnosis
async function loadCommonDiagnosis() {
    try {
        const response = await fetch(`${API_BASE_URL}/diagnosis/grouped`);
        const data = await response.json();

        if (data.success) {
            displayCommonDiagnosis(data.data);
        }
    } catch (error) {
        console.error('Error loading common diagnosis:', error);
        document.getElementById('commonDiagnosisList').innerHTML =
            '<div class="error">Gagal memuat daftar diagnosa</div>';
    }
}

// Display common diagnosis list
function displayCommonDiagnosis(groupedData) {
    const commonList = document.getElementById('commonDiagnosisList');
    const diagnosisArray = Object.values(groupedData)
        .sort((a, b) => b.record_count - a.record_count)
        .slice(0, 12);

    if (diagnosisArray.length === 0) {
        commonList.innerHTML = '<div class="no-data">Tidak ada data diagnosa</div>';
        return;
    }

    commonList.innerHTML = diagnosisArray.map(d => `
        <div class="diagnosis-item" onclick="searchSpecificDiagnosis('${d.diagnosis_name}')">
            <div class="diagnosis-name">${d.diagnosis_name}</div>
            <span class="diagnosis-count">${d.record_count} kasus</span>
        </div>
    `).join('');
}

// Search diagnosis
function searchDiagnosis() {
    const searchTerm = document.getElementById('searchInput').value.trim();
    if (!searchTerm) {
        showError('Masukkan nama diagnosa atau tindakan untuk dicari');
        return;
    }
    console.log("🔍 Searching for:", searchTerm);
    performSearch(searchTerm);
}

function searchSpecificDiagnosis(name) {
    document.getElementById('searchInput').value = name;
    performSearch(name);
}

// Perform search
async function performSearch(searchTerm) {
    showLoading();

    try {
        const payerFilter = document.getElementById('payerFilter').value;
        const itemTypeFilter = document.getElementById('itemTypeFilter').value;
        let url = `${API_BASE_URL}/diagnosis/search?q=${encodeURIComponent(searchTerm)}`;

        if (payerFilter) {
            url += `&payer=${encodeURIComponent(payerFilter)}`;
        }

        if (itemTypeFilter) {
            url += `&itemtype=${encodeURIComponent(itemTypeFilter)}`;
        }

        console.log("📡 API Request:", url);
        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
            currentData = data.data;
            displaySearchResults(data.data, searchTerm, data.payer_filter, data.itemtype_filter);
        } else {
            showError('Gagal melakukan pencarian: ' + data.error);
        }
    } catch (error) {
        console.error('Search error:', error);
        showError('Terjadi kesalahan saat melakukan pencarian. Periksa koneksi API.');
    }
}

// Display search results
function displaySearchResults(results, searchTerm, payerFilter, itemTypeFilter) {
    const resultsDiv = document.getElementById('results');

    if (results.length === 0) {
        let filterInfo = '';
        if (payerFilter) filterInfo += ` dengan filter payer "${payerFilter}"`;
        if (itemTypeFilter) filterInfo += ` dengan filter tipe item "${itemTypeFilter}"`;
        
        resultsDiv.innerHTML = `
            <div class="no-results">
                <h3>❌ Tidak ditemukan data untuk "${searchTerm}"${filterInfo}</h3>
                <p>Coba dengan nama diagnosa atau tindakan yang lain, atau ubah filter.</p>
            </div>
        `;
        return;
    }

    // Tampilkan informasi filter dan jumlah hasil
    let filterInfoHTML = '';
    if (payerFilter) {
        filterInfoHTML += `<p><strong>Filter Payer:</strong> ${payerFilter}</p>`;
    }
    if (itemTypeFilter) {
        filterInfoHTML += `<p><strong>Filter Tipe Item:</strong> ${itemTypeFilter}</p>`;
    }
    
    // Tampilkan hasil per record (tidak perlu grouped by disease_classification)
    let resultsHTML = `
        <div class="results-header">
            <h3>📊 Hasil Pencarian: "${searchTerm}"</h3>
            ${filterInfoHTML}
            <p><strong>Total Data Ditemukan:</strong> <span id="totalFoundRecords">${results.length}</span> record</p>
        </div>
        <div class="table-container">
            <table class="result-table">
                <thead>
                    <tr>
                        <th>DX</th>
                        <th>Sales Item Type</th>
                        <th>Sales Item</th>
                        <th>Payer</th>
                        <th>Patient Net</th>
                        <th>Payer Net</th>
                    </tr>
                    <tr class="filter-row">
                        <th><input type="text" class="column-filter" placeholder="Cari DX..." data-column="dx"></th>
                        <th><input type="text" class="column-filter" placeholder="Cari Tipe Item..." data-column="sales_itemtype"></th>
                        <th><input type="text" class="column-filter" placeholder="Cari Item..." data-column="sales_item"></th>
                        <th><input type="text" class="column-filter" placeholder="Cari Payer..." data-column="payer"></th>
                        <th><input type="text" class="column-filter" placeholder="Cari Patient Net..." data-column="patient_net"></th>
                        <th><input type="text" class="column-filter" placeholder="Cari Payer Net..." data-column="payer_net"></th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    ${results.map(r => `
                        <tr>
                            <td>${safeText(r.dx)}</td>
                            <td>${safeText(r.sales_itemtype)}</td>
                            <td>${safeText(r.sales_item)}</td>
                            <td>${safeText(r.payer)}</td>
                            <td>${safeText(r.patient_net)}</td>
                            <td>${safeText(r.payer_net)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

    resultsDiv.innerHTML = resultsHTML;
    
    // Setup filter event listeners
    setupColumnFilters(results);
}

function safeText(value, fallback = '-') {
    if (value === null || value === undefined || value === '') return fallback;
    return value;
}

// Setup column filters
function setupColumnFilters(originalData) {
    const filterInputs = document.querySelectorAll('.column-filter');
    
    filterInputs.forEach(input => {
        input.addEventListener('input', function() {
            filterTable(originalData);
        });
    });
}

// Filter table based on column inputs
function filterTable(originalData) {
    const tableBody = document.getElementById('tableBody');
    const filterInputs = document.querySelectorAll('.column-filter');
    
    const filters = {};
    filterInputs.forEach(input => {
        const column = input.getAttribute('data-column');
        const value = input.value.toLowerCase().trim();
        if (value) {
            filters[column] = value;
        }
    });
    
    // Filter data
    const filteredData = originalData.filter(row => {
        for (const [column, filterValue] of Object.entries(filters)) {
            const cellValue = String(row[column] || '').toLowerCase();
            if (!cellValue.includes(filterValue)) {
                return false;
            }
        }
        return true;
    });
    
    // Display filtered results
    if (filteredData.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 20px; color: #e74c3c;">
                    ❌ Tidak ada data yang sesuai dengan filter
                </td>
            </tr>
        `;
    } else {
        tableBody.innerHTML = filteredData.map(r => `
            <tr>
                <td>${safeText(r.dx)}</td>
                <td>${safeText(r.sales_itemtype)}</td>
                <td>${safeText(r.sales_item)}</td>
                <td>${safeText(r.payer)}</td>
                <td>${safeText(r.patient_net)}</td>
                <td>${safeText(r.payer_net)}</td>
            </tr>
        `).join('');
    }
    
    // Update total found records
    document.getElementById('totalFoundRecords').textContent = filteredData.length;
}

// Show loading
function showLoading() {
    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>Memuat data dari server...</p>
        </div>
    `;
}

// Show error
function showError(message) {
    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = `
        <div class="error-message">
            <h3>❌ Error</h3>
            <p>${message}</p>
            <button onclick="location.reload()">🔄 Refresh Page</button>
        </div>
    `;
}

// Make functions global
window.searchDiagnosis = searchDiagnosis;
window.searchSpecificDiagnosis = searchSpecificDiagnosis;

console.log("✅ Medical History System functions loaded");
