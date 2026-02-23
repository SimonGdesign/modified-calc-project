// ==================== SELECT ELEMENTS ====================
const display = document.getElementById('display');
const historyLog = document.getElementById('history-log');
const historyContent = document.getElementById('history-content');
let history = [];
let currentPanel = 'basic';

// ==================== 1. BASIC CALCULATOR LOGIC ====================
function appendToDisplay(input) {
    // Prevent multiple operators in a row
    const lastChar = display.value[display.value.length - 1];
    const operators = ['+', '-', '*', '/'];
    
    if (operators.includes(input) && operators.includes(lastChar)) {
        return;
    }
    
    display.value += input;
    // Auto-scroll to end of display
    display.scrollLeft = display.scrollWidth;
}

function clearDisplay() {
    display.value = "";
}

function backspace() {
    display.value = display.value.slice(0, -1);
}

function calculate() {
    try {
        // Validate expression
        if (display.value.trim() === "") {
            display.value = "Error";
            return;
        }

        // Replace symbols for proper evaluation
        let expression = display.value
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/√/g, 'Math.sqrt');

        let result = eval(expression);
        
        // Handle invalid results
        if (!isFinite(result)) {
            display.value = "Error";
            return;
        }

        // Round to avoid floating point errors
        result = parseFloat(result.toFixed(10));
        
        let calculation = `${display.value} = ${result}`;
        addToHistory(calculation);
        display.value = result;
    } catch (error) {
        display.value = "Error";
        console.error("Calculation error:", error);
    }
}

// ==================== 2. SCIENTIFIC CALCULATOR LOGIC ====================
function sciFunction(func) {
    const value = parseFloat(display.value);
    let result;

    try {
        switch(func) {
            case 'sin':
                // Convert degrees to radians
                result = Math.sin(value * Math.PI / 180).toFixed(10);
                addToHistory(`sin(${value}°) = ${result}`);
                break;
            case 'cos':
                result = Math.cos(value * Math.PI / 180).toFixed(10);
                addToHistory(`cos(${value}°) = ${result}`);
                break;
            case 'tan':
                result = Math.tan(value * Math.PI / 180).toFixed(10);
                addToHistory(`tan(${value}°) = ${result}`);
                break;
            case 'log':
                result = Math.log10(value).toFixed(10);
                addToHistory(`log(${value}) = ${result}`);
                break;
            case 'ln':
                result = Math.log(value).toFixed(10);
                addToHistory(`ln(${value}) = ${result}`);
                break;
            case 'sqrt':
                result = Math.sqrt(value).toFixed(10);
                addToHistory(`√(${value}) = ${result}`);
                break;
            case 'square':
                result = (value * value).toFixed(10);
                addToHistory(`${value}² = ${result}`);
                break;
            case 'cube':
                result = (value * value * value).toFixed(10);
                addToHistory(`${value}³ = ${result}`);
                break;
            case 'pow':
                let exponent = prompt("Enter exponent:", "2");
                if (exponent === null) return;
                result = Math.pow(value, parseFloat(exponent)).toFixed(10);
                addToHistory(`${value}^${exponent} = ${result}`);
                break;
            default:
                return;
        }

        if (!isFinite(result)) {
            display.value = "Error";
            return;
        }

        display.value = parseFloat(result);
    } catch (error) {
        display.value = "Error";
        console.error("Scientific function error:", error);
    }
}

// ==================== 3. GPA CALCULATOR LOGIC ====================
function calculateGPA() {
    let totalPoints = 0;
    let totalUnits = 0;
    let subjects = prompt("How many subjects? (Enter number between 1-10)", "3");
    
    if (!subjects) return;

    subjects = parseInt(subjects);
    
    // Validate input
    if (isNaN(subjects) || subjects < 1 || subjects > 10) {
        alert("❌ Please enter a valid number between 1 and 10.");
        return;
    }

    for (let i = 1; i <= subjects; i++) {
        let grade = parseFloat(prompt(`📚 Subject ${i}\nEnter Grade Point (0-4.0):`));
        
        if (isNaN(grade) || grade < 0 || grade > 4) {
            alert("❌ Invalid grade. Please enter a value between 0 and 4.");
            return;
        }

        let units = parseFloat(prompt(`📚 Subject ${i}\nEnter Credit Units:`));
        
        if (isNaN(units) || units <= 0) {
            alert("❌ Invalid credit units. Please enter a positive number.");
            return;
        }

        totalPoints += (grade * units);
        totalUnits += units;
    }

    if (totalUnits > 0) {
        let gpa = (totalPoints / totalUnits).toFixed(2);
        alert(`🎓 Your GPA is: ${gpa}`);
        addToHistory(`GPA Calculated: ${gpa}`);
        display.value = gpa;
    } else {
        alert("❌ Invalid input. Please try again.");
    }
}

// ==================== 4. HISTORY FEATURE ====================
function addToHistory(calculation) {
    history.push(calculation);
    // Keep only last 10 items
    if (history.length > 10) {
        history.shift();
    }
    // Store in localStorage
    localStorage.setItem('calcHistory', JSON.stringify(history));
}

function showHistory() {
    if (history.length === 0) {
        alert("📋 No calculation history yet!");
        return;
    }
    
    // Toggle visibility
    historyLog.classList.toggle('hidden');
    
    // Display last 5 calculations
    let recentHistory = history.slice(-5)
        .reverse()
        .map(item => `<div class="history-item">• ${item}</div>`)
        .join('');
    
    historyContent.innerHTML = recentHistory || '<p>No history</p>';
}

function loadHistory() {
    const saved = localStorage.getItem('calcHistory');
    if (saved) {
        try {
            history = JSON.parse(saved);
        } catch (error) {
            console.error("Error loading history:", error);
            history = [];
        }
    }
}

// ==================== 5. DARK MODE TOGGLE ====================
function toggleTheme() {
    const isDarkMode = document.body.classList.toggle('dark-mode');
    
    // Save preference to localStorage
    localStorage.setItem('darkMode', isDarkMode ? 'enabled' : 'disabled');
    
    // Update icon
    const themeBtn = document.querySelector('.theme-btn i');
    if (themeBtn) {
        themeBtn.classList.toggle('fa-sun');
        themeBtn.classList.toggle('fa-moon');
    }
}

function loadThemePreference() {
    const saved = localStorage.getItem('darkMode');
    if (saved === 'enabled') {
        document.body.classList.add('dark-mode');
        const themeBtn = document.querySelector('.theme-btn i');
        if (themeBtn) {
            themeBtn.classList.remove('fa-sun');
            themeBtn.classList.add('fa-moon');
        }
    }
}

// ==================== 6. TAB NAVIGATION ====================
function switchTab(tabName, element) {
    // Hide all panels
    const allPanels = document.querySelectorAll('.panel');
    allPanels.forEach(panel => panel.classList.remove('active'));
    
    // Remove active class from all tabs
    const allTabs = document.querySelectorAll('.tab-btn');
    allTabs.forEach(tab => {
        tab.classList.remove('active');
        tab.setAttribute('aria-selected', 'false');
    });
    
    // Show selected panel
    const selectedPanel = document.getElementById(`${tabName}-panel`);
    if (selectedPanel) {
        selectedPanel.classList.add('active');
    }
    
    // Mark selected tab as active
    element.classList.add('active');
    element.setAttribute('aria-selected', 'true');
    
    currentPanel = tabName;
}

// ==================== 7. DEVELOPER MODE UTILITIES ====================
function convertBase() {
    const input = document.getElementById('dev-input').value.trim();
    const fromBase = parseInt(document.getElementById('dev-from').value);
    const toBase = parseInt(document.getElementById('dev-to').value);
    const resultDiv = document.getElementById('dev-result');

    if (!input) {
        resultDiv.innerHTML = '<span style="color: #ff6b6b;">❌ Please enter a number</span>';
        return;
    }

    try {
        // Convert from source base to decimal
        const decimal = parseInt(input, fromBase);

        if (isNaN(decimal)) {
            resultDiv.innerHTML = '<span style="color: #ff6b6b;">❌ Invalid number for selected base</span>';
            return;
        }

        // Convert from decimal to target base
        const result = decimal.toString(toBase).toUpperCase();

        resultDiv.innerHTML = `
            <div>
                <strong>${input}</strong> (Base ${fromBase}) = <strong>${result}</strong> (Base ${toBase})
            </div>
        `;

        addToHistory(`Base Conversion: ${input}(${fromBase}) = ${result}(${toBase})`);
    } catch (error) {
        resultDiv.innerHTML = '<span style="color: #ff6b6b;">❌ Conversion failed</span>';
        console.error("Conversion error:", error);
    }
}

function calculateSubnet() {
    const ipInput = document.getElementById('ip-input').value.trim();
    const cidrInput = document.getElementById('cidr-input').value.trim();
    const resultDiv = document.getElementById('subnet-result');

    if (!ipInput || !cidrInput) {
        resultDiv.innerHTML = '<span style="color: #ff6b6b;">❌ Please enter both IP and CIDR</span>';
        return;
    }

    try {
        const cidr = parseInt(cidrInput);
        
        if (cidr < 1 || cidr > 32) {
            resultDiv.innerHTML = '<span style="color: #ff6b6b;">❌ CIDR must be between 1 and 32</span>';
            return;
        }

        const ipParts = ipInput.split('.').map(Number);
        
        // Validate IP address
        if (ipParts.length !== 4 || ipParts.some(part => isNaN(part) || part < 0 || part > 255)) {
            resultDiv.innerHTML = '<span style="color: #ff6b6b;">❌ Invalid IP address format</span>';
            return;
        }

        // Create binary mask
        let mask = '';
        for (let i = 0; i < 32; i++) {
            mask += i < cidr ? '1' : '0';
        }

        // Calculate network address
        let network = [];
        for (let i = 0; i < 4; i++) {
            const octetMask = parseInt(mask.substr(i * 8, 8), 2);
            network.push(ipParts[i] & octetMask);
        }

        // Calculate broadcast address
        let broadcast = [];
        for (let i = 0; i < 4; i++) {
            const octetMask = parseInt(mask.substr(i * 8, 8), 2);
            broadcast.push(network[i] | (~octetMask & 255));
        }

        // Calculate number of hosts
        const numHosts = Math.pow(2, 32 - cidr) - 2;

        resultDiv.innerHTML = `
            <div style="text-align: left;">
                <p><strong>Network:</strong> ${network.join('.')}</p>
                <p><strong>Broadcast:</strong> ${broadcast.join('.')}</p>
                <p><strong>Usable Hosts:</strong> ${numHosts}</p>
            </div>
        `;

        addToHistory(`Subnet: ${ipInput}/${cidr} - Network: ${network.join('.')}`);
    } catch (error) {
        resultDiv.innerHTML = '<span style="color: #ff6b6b;">❌ Calculation failed</span>';
        console.error("Subnet calculation error:", error);
    }
}

// ==================== 8. KEYBOARD SUPPORT ====================
document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    // Number keys
    if (!isNaN(key)) {
        appendToDisplay(key);
    }
    
    // Operators
    switch(key) {
        case '+':
        case '-':
        case '*':
        case '/':
            event.preventDefault();
            appendToDisplay(key);
            break;
        case '.':
            event.preventDefault();
            appendToDisplay('.');
            break;
        case 'Enter':
            event.preventDefault();
            calculate();
            break;
        case 'Backspace':
            event.preventDefault();
            backspace();
            break;
        case 'Escape':
            event.preventDefault();
            clearDisplay();
            break;
    }
});

// ==================== 9. INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    loadHistory();
    loadThemePreference();
    
    // Add history styling
    const style = document.createElement('style');
    style.textContent = `
        .history-item {
            padding: 4px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            font-size: 12px;
        }
        
        .history-item:last-child {
            border-bottom: none;
        }
    `;
    document.head.appendChild(style);
    
    console.log("Calculator initialized successfully");
});