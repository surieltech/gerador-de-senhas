// Configurações e constantes
const CONFIG = {
    characterSets: {
        uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        lowercase: 'abcdefghijklmnopqrstuvwxyz',
        numbers: '0123456789',
        special: '!@#$%^&*()_+-=[]{}|;:,.<>?'
    },
    strengthLevels: {
        veryWeak: { min: 0, max: 2, text: 'Muito Fraca', color: '#F44336' },
        weak: { min: 2, max: 3, text: 'Fraca', color: '#FF9800' },
        medium: { min: 3, max: 4.5, text: 'Média', color: '#FFC107' },
        strong: { min: 4.5, max: 6, text: 'Forte', color: '#4CAF50' },
        veryStrong: { min: 6, max: 7, text: 'Muito Forte', color: '#2196F3' }
    }
};

// Elementos da página
const elements = {
    password: document.getElementById('password'),
    copyBtn: document.getElementById('copy'),
    refreshBtn: document.getElementById('refresh'),
    generateBtn: document.getElementById('generate'),
    strengthFill: document.getElementById('strength-fill'),
    strengthText: document.getElementById('strength-text'),
    sizeSlider: document.getElementById('size'),
    lengthValue: document.getElementById('length-value'),
    uppercase: document.getElementById('include_uppercase'),
    lowercase: document.getElementById('include_lowercase'),
    numbers: document.getElementById('include_number'),
    special: document.getElementById('include_special_character'),
    errorMessage: document.getElementById('error-message')
};

// Estado da aplicação
let appState = {
    isInitialLoad: true
};

// Inicialização da aplicação
function init() {
    setupEventListeners();
    loadSavedSettings();
    handleFirstLoad();
}

// Configurar todos os event listeners
function setupEventListeners() {
    // Botões principais
    elements.generateBtn.addEventListener('click', generatePassword);
    elements.refreshBtn.addEventListener('click', generatePassword);
    elements.copyBtn.addEventListener('click', copyPassword);
    
    // Atualização em tempo real
    elements.sizeSlider.addEventListener('input', updateLengthDisplay);
    
    // Configurações que disparam nova geração
    const settingsInputs = [
        elements.sizeSlider,
        elements.uppercase,
        elements.lowercase,
        elements.numbers,
        elements.special
    ];
    
    settingsInputs.forEach(input => {
        input.addEventListener('change', handleSettingsChange);
    });
    
    // Atalhos de teclado
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Clique na senha para selecionar
    elements.password.addEventListener('click', selectPasswordText);
}

// Carregar configurações salvas
function loadSavedSettings() {
    const saved = localStorage.getItem('passwordSettings');
    
    if (saved) {
        const settings = JSON.parse(saved);
        applySettings(settings);
    } else {
        // Configurações padrão
        applySettings({
            length: 12,
            uppercase: true,
            lowercase: true,
            numbers: false,
            special: false
        });
    }
    
    updateLengthDisplay();
}

// Aplicar configurações na interface
function applySettings(settings) {
    elements.sizeSlider.value = settings.length;
    elements.uppercase.checked = settings.uppercase;
    elements.lowercase.checked = settings.lowercase;
    elements.numbers.checked = settings.numbers;
    elements.special.checked = settings.special;
}

// Manipular primeira carga da página
function handleFirstLoad() {
    if (hasSelectedOptions()) {
        generatePassword();
    } else {
        showWelcomeMessage();
    }
    appState.isInitialLoad = false;
}

// Mostrar mensagem de boas-vindas
function showWelcomeMessage() {
    elements.password.textContent = 'Configure as opções acima e clique em Gerar Senha';
    elements.password.classList.add('password-placeholder');
    updateStrengthDisplay('');
}

// Verificar se há opções selecionadas
function hasSelectedOptions() {
    return elements.uppercase.checked || 
           elements.lowercase.checked || 
           elements.numbers.checked || 
           elements.special.checked;
}

// Atualizar display do comprimento
function updateLengthDisplay() {
    elements.lengthValue.textContent = elements.sizeSlider.value;
}

// Manipular mudança nas configurações
function handleSettingsChange() {
    saveSettings();
    
    if (hasSelectedOptions()) {
        generatePassword();
    } else if (!appState.isInitialLoad) {
        showErrorMessage('Selecione pelo menos um tipo de caractere');
        clearPasswordDisplay();
    }
}

// Salvar configurações
function saveSettings() {
    const settings = {
        length: parseInt(elements.sizeSlider.value),
        uppercase: elements.uppercase.checked,
        lowercase: elements.lowercase.checked,
        numbers: elements.numbers.checked,
        special: elements.special.checked
    };
    
    localStorage.setItem('passwordSettings', JSON.stringify(settings));
}

// Gerar nova senha
function generatePassword() {
    if (!hasSelectedOptions()) {
        showErrorMessage('Selecione pelo menos um tipo de caractere');
        clearPasswordDisplay();
        return;
    }
    
    hideErrorMessage();
    
    const length = parseInt(elements.sizeSlider.value);
    const password = createPassword(length);
    
    displayPassword(password);
    updateStrengthDisplay(password);
    showSuccessToast('Senha gerada com sucesso!');
}

// Criar senha baseada nas opções
function createPassword(length) {
    let characterPool = '';
    const requiredCharacters = [];
    
    // Adicionar caracteres obrigatórios de cada tipo selecionado
    if (elements.uppercase.checked) {
        characterPool += CONFIG.characterSets.uppercase;
        requiredCharacters.push(getRandomCharacter(CONFIG.characterSets.uppercase));
    }
    
    if (elements.lowercase.checked) {
        characterPool += CONFIG.characterSets.lowercase;
        requiredCharacters.push(getRandomCharacter(CONFIG.characterSets.lowercase));
    }
    
    if (elements.numbers.checked) {
        characterPool += CONFIG.characterSets.numbers;
        requiredCharacters.push(getRandomCharacter(CONFIG.characterSets.numbers));
    }
    
    if (elements.special.checked) {
        characterPool += CONFIG.characterSets.special;
        requiredCharacters.push(getRandomCharacter(CONFIG.characterSets.special));
    }
    
    // Começar com os caracteres obrigatórios
    let password = requiredCharacters.join('');
    
    // Completar com caracteres aleatórios
    while (password.length < length) {
        password += getRandomCharacter(characterPool);
    }
    
    // Embaralhar a senha
    return shuffleString(password);
}

// Obter caractere aleatório de um conjunto
function getRandomCharacter(characterSet) {
    const randomIndex = Math.floor(Math.random() * characterSet.length);
    return characterSet[randomIndex];
}

// Embaralhar string
function shuffleString(str) {
    const characters = str.split('');
    
    for (let i = characters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [characters[i], characters[j]] = [characters[j], characters[i]];
    }
    
    return characters.join('');
}

// Mostrar senha na tela
function displayPassword(password) {
    elements.password.textContent = password;
    elements.password.classList.remove('password-placeholder');
}

// Limpar display da senha
function clearPasswordDisplay() {
    elements.password.textContent = 'Selecione opções para gerar senha';
    elements.password.classList.add('password-placeholder');
    updateStrengthDisplay('');
}

// Copiar senha para área de transferência
async function copyPassword() {
    const password = elements.password.textContent;
    
    if (!password || elements.password.classList.contains('password-placeholder')) {
        showErrorToast('Nenhuma senha para copiar');
        return;
    }
    
    try {
        await navigator.clipboard.writeText(password);
        showCopyFeedback();
        showSuccessToast('Senha copiada!');
    } catch (error) {
        // Fallback para navegadores antigos
        copyWithFallback(password);
    }
}

// Fallback para copiar
function copyWithFallback(password) {
    const textArea = document.createElement('textarea');
    textArea.value = password;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
        document.execCommand('copy');
        showCopyFeedback();
        showSuccessToast('Senha copiada!');
    } catch (error) {
        showErrorToast('Erro ao copiar senha');
    }
    
    document.body.removeChild(textArea);
}

// Feedback visual ao copiar
function showCopyFeedback() {
    const icon = elements.copyBtn.querySelector('i');
    const originalIcon = icon.className;
    
    icon.className = 'fas fa-check';
    elements.copyBtn.style.color = '#4CAF50';
    
    setTimeout(() => {
        icon.className = originalIcon;
        elements.copyBtn.style.color = '';
    }, 2000);
}

// Selecionar texto da senha
function selectPasswordText() {
    if (elements.password.classList.contains('password-placeholder')) return;
    
    const selection = window.getSelection();
    const range = document.createRange();
    
    range.selectNodeContents(elements.password);
    selection.removeAllRanges();
    selection.addRange(range);
}

// Calcular força da senha
function calculatePasswordStrength(password) {
    if (!password) return 0;
    
    let strength = 0;
    
    // Pontuação por comprimento
    if (password.length >= 8) strength += 1;
    if (password.length >= 12) strength += 1;
    if (password.length >= 16) strength += 1;
    
    // Pontuação por variedade de caracteres
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    
    // Bônus por mistura de maiúsculas/minúsculas
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) strength += 0.5;
    
    return Math.min(strength, 7);
}

// Atualizar display de força
function updateStrengthDisplay(password) {
    const strength = calculatePasswordStrength(password);
    const percentage = (strength / 7) * 100;
    
    elements.strengthFill.style.width = `${percentage}%`;
    
    // Encontrar nível de força correspondente
    const level = Object.values(CONFIG.strengthLevels).find(
        level => strength >= level.min && strength <= level.max
    ) || CONFIG.strengthLevels.veryWeak;
    
    elements.strengthFill.style.backgroundColor = level.color;
    elements.strengthText.textContent = level.text;
    elements.strengthText.style.color = level.color;
}

// Atalhos de teclado
function handleKeyboardShortcuts(event) {
    // Ctrl+C ou Cmd+C para copiar
    if ((event.ctrlKey || event.metaKey) && event.key === 'c') {
        if (!elements.password.classList.contains('password-placeholder')) {
            event.preventDefault();
            copyPassword();
        }
    }
    
    // Espaço ou Enter para gerar nova senha
    if ((event.key === ' ' || event.key === 'Enter') && event.target === document.body) {
        event.preventDefault();
        generatePassword();
    }
}

// Sistema de notificações
function showSuccessToast(message) {
    showToast(message, 'success');
}

function showErrorToast(message) {
    showToast(message, 'error');
}

function showToast(message, type) {
    const colors = {
        success: '#4CAF50',
        error: '#F44336',
        info: '#2196F3'
    };
    
    Toastify({
        text: message,
        duration: 3000,
        gravity: 'top',
        position: 'right',
        backgroundColor: colors[type] || colors.info,
        stopOnFocus: true
    }).showToast();
}

// Sistema de mensagens de erro
function showErrorMessage(message) {
    if (appState.isInitialLoad) return;
    
    elements.errorMessage.textContent = message;
    elements.errorMessage.hidden = false;
    elements.errorMessage.classList.add('show');
    
    setTimeout(hideErrorMessage, 5000);
}

function hideErrorMessage() {
    elements.errorMessage.hidden = true;
    elements.errorMessage.classList.remove('show');
}

// Iniciar aplicação quando a página carregar
document.addEventListener('DOMContentLoaded', init);