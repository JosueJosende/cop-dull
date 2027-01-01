
import { fadeIn, fadeOut } from './nav.js'
import { I18N } from '../i18n/translations.js'
import { exportBackup, handleImportFile } from './backup.js'

// Default Configuration
const DEFAULT_CONFIG = {
  theme: 'light',
  language: 'es',
  showRecentTop: true,
  showCleaner: true,
  showApps: false, // Aunque apps.js está desactivado, lo preparamos
  enableSync: false,
  folderColor: '#85b9ea'
}

let currentConfig = { ...DEFAULT_CONFIG }

// ... initSettings existente ...
export function applyTranslations() {
  const t = I18N[currentConfig.language] || I18N.es
  
  // Modales genéricos
  safeTextContent('confirmTitle', t.modalConfirmTitle)
  safeTextContent('infoTitle', t.modalInfoTitle)
  safeTextContent('confirmOkBtn', t.modalAccept)
  safeTextContent('confirmCancelBtn', t.modalCancelGeneric)
  safeTextContent('infoOkBtn', t.modalAccept)

  // ... resto de la función ...
  safeTextContent('toggleRecentsBtn', t.recentsBtn)
  safeTextContent('cleanerBtn', t.cleanBtn)
  safeTitle('toggleRecentsBtn', t.recentsBtn)
  safeTitle('cleanerBtn', t.cleanBtn)
  safeTitle('addFolderBtn', t.addFolderTitle)
  safeTitle('settingsBtn', t.settingsTitleBtn)
  
  const searchInput = document.getElementById('searchInput')
  if (searchInput) searchInput.placeholder = t.searchPlaceholder

  safeTextContent('dupCount', '0') 
  
  const cleanerHeader = document.querySelector('.cleaner-header h2')
  if (cleanerHeader) cleanerHeader.textContent = t.cleanerTitle

  safeTextContentSelector('#editModal .modal-header h3', t.modalEditTitle)
  safeTextContentSelector('label[for="editTitle"]', t.modalEditLabelTitle)
  safeTextContentSelector('label[for="editUrl"]', t.modalEditLabelUrl)
  safeTextContent('saveEdit', t.modalSave)
  safeTextContent('cancelEdit', t.modalCancel)
  
  safeTextContentSelector('#addFolderModal .modal-header h3', t.modalNewFolderTitle)
  safeTextContentSelector('label[for="newFolderTitle"]', t.modalNewFolderLabel)
  safeTextContent('createFolderBtn', t.modalCreate)
  safeTextContent('cancelAddFolder', t.modalCancel2)
  
  updateTextNode('menuClone', t.ctxClone)
  updateTextNode('menuOpenNewTab', t.ctxOpenTab)
  updateTextNode('menuEdit', t.ctxEdit)
  updateTextNode('menuDelete', t.ctxDelete)
  
  updateTextNode('cardMenuEdit', t.ctxEditName)
  updateTextNode('cardMenuNewFolder', t.ctxNewFolder)
  updateTextNode('cardMenuOpenAll', t.ctxOpenAll)
  updateTextNode('cardMenuDelete', t.ctxDelFolder)
}

function updateTextNode(id, newText) {
  const el = document.getElementById(id)
  if (!el) return
  
  let textNode = null
  for (let node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
      textNode = node
      break
    }
  }
  
  if (textNode) {
    textNode.textContent = newText.startsWith(' ') ? newText : ' ' + newText
  } else {
    el.appendChild(document.createTextNode(' ' + newText))
  }
}

function safeTextContent(id, text) {
  const el = document.getElementById(id)
  if (el) el.textContent = text
}

function safeTextContentSelector(sel, text) {
  const el = document.querySelector(sel)
  if (el) el.textContent = text
}

function safeTitle(id, text) {
  const el = document.getElementById(id)
  if (el) el.title = text
}

export function getTranslation(key) {
  const t = I18N[currentConfig.language] || I18N.es
  return t[key] || key
}

export function initSettings() {
  const btn = document.getElementById('settingsBtn')
  const container = document.getElementById('settingsView')
  
  container.style.opacity = '0'
  container.style.transition = 'opacity 0.2s ease-in-out'

  const loadPromise = loadConfig().then(() => {
    // Sync the exported variable with the loaded config
    folderColor = currentConfig.folderColor
    applyConfig()
    applyTranslations()
  })

  btn.addEventListener('click', () => {
    const isShowing = container.style.display !== 'none'
    
    if (isShowing) {
      closeSettings()
    } else {
      openSettings()
    }
  })

  return loadPromise
}

export let folderColor = currentConfig.folderColor

function openSettings() {
  const container = document.getElementById('settingsView')
  const bookmarkContainer = document.getElementById('bookmarkList')
  const searchContainer = document.getElementById('searchResults')
  const cleanerContainer = document.getElementById('cleanerView')
  const dashboardContainer = document.getElementById('recentTopList')
  const btn = document.getElementById('settingsBtn')
  
  const views = [bookmarkContainer, searchContainer, cleanerContainer, dashboardContainer]
  const visibleView = views.find(v => v.style.display !== 'none' && v.style.opacity !== '0')

  renderSettingsUI()
  
  if (visibleView) {
    fadeOut(visibleView, () => {
      visibleView.style.display = 'none'
      container.style.display = 'block'
      container.style.opacity = '0'
      requestAnimationFrame(() => fadeIn(container))
    })
  } else {
    container.style.display = 'block'
    container.style.opacity = '0'
    requestAnimationFrame(() => fadeIn(container))
  }
  
  btn.style.background = 'rgba(0,0,0,0.1)'
  
  const recentsBtn = document.getElementById('toggleRecentsBtn')
  if (recentsBtn) recentsBtn.style.background = ''
  
  const addFolderBtn = document.getElementById('addFolderBtn')
  if (addFolderBtn) addFolderBtn.style.display = 'none'
}

export function closeSettings() {
  const container = document.getElementById('settingsView')
  const bookmarkContainer = document.getElementById('bookmarkList')
  const btn = document.getElementById('settingsBtn')
  const addFolderBtn = document.getElementById('addFolderBtn')

  fadeOut(container, () => {
    container.style.display = 'none'
    bookmarkContainer.style.display = 'block'
    requestAnimationFrame(() => fadeIn(container)) // This was weird in older code maybe? fadeIn(bookmarkContainer)
    
    requestAnimationFrame(() => fadeIn(bookmarkContainer))

    if (addFolderBtn) addFolderBtn.style.display = 'flex'
  })
  
  btn.style.background = ''
}

function renderSettingsUI() {
  const container = document.getElementById('settingsView')
  const t = I18N[currentConfig.language] || I18N.es
  
  container.innerHTML = `
    <div class="settings-header">
      <h2>${t.settingsTitle}</h2>
      <button id="closeSettingsBtn" class="close-btn" style="font-size: 24px;">&times;</button>
    </div>
    
    <div class="settings-section">
      <h3>${t.general}</h3>
      
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">${t.showRecents}</span>
          <span class="setting-desc">${t.showRecentsDesc}</span>
        </div>
        <label class="switch">
          <input type="checkbox" id="toggleRecentsSetting" ${currentConfig.showRecentTop ? 'checked' : ''}>
          <span class="slider"></span>
        </label>
      </div>
      
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">${t.showCleaner}</span>
          <span class="setting-desc">${t.showCleanerDesc}</span>
        </div>
        <label class="switch">
          <input type="checkbox" id="toggleCleanerSetting" ${currentConfig.showCleaner ? 'checked' : ''}>
          <span class="slider"></span>
        </label>
      </div>

    </div>

    <div class="settings-section">
      <h3>${t.syncSection}</h3>
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">${t.enableSync}</span>
          <span class="setting-desc">${t.enableSyncDesc}</span>
          <span class="setting-note">${t.syncUnavailableNote}</span>
        </div>
        <label class="switch">
          <input type="checkbox" id="toggleSyncSetting" disabled>
          <span class="slider"></span>
        </label>
      </div>
    </div>

    <div class="settings-section">
      <h3>${t.backupSection}</h3>
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-desc">${t.backupDesc}</span>
        </div>
        <div class="backup-actions">
          <button id="exportBackupBtn" class="btn btn-secondary" type="button">${t.exportBackup}</button>
          <button id="importBackupBtn" class="btn btn-secondary" type="button">${t.importBackup}</button>
          <input type="file" id="importBackupInput" accept="application/json,.json" style="display: none;">
        </div>
      </div>
    </div>

    <div class="settings-section">
      <h3>${t.appearance}</h3>
      
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">${t.theme}</span>
        </div>
        <select id="themeSelect" class="select-control">
          <option value="light" ${currentConfig.theme === 'light' ? 'selected' : ''}>${t.themeLight}</option>
          <option value="dark" ${currentConfig.theme === 'dark' ? 'selected' : ''}>${t.themeDark}</option>
        </select>
      </div>

      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">${t.folderColor}</span>
          <span class="setting-desc">${t.folderColorDesc}</span>
        </div>
 
        <input type="color" id="folderColorSetting" value="${currentConfig.folderColor}">
      </div>
    </div>

    <div class="settings-section">
      <h3>${t.language}</h3>
      
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">${t.selectLang}</span>
        </div>
        <select id="langSelect" class="select-control">
          <option value="es" ${currentConfig.language === 'es' ? 'selected' : ''}>Español</option>
          <option value="en" ${currentConfig.language === 'en' ? 'selected' : ''}>English</option>
          <option value="ca" ${currentConfig.language === 'ca' ? 'selected' : ''}>Català</option>
        </select>
      </div>
    </div>
  `
  
  // Attach Listeners
  document.getElementById('closeSettingsBtn').addEventListener('click', closeSettings)
  
  document.getElementById('toggleRecentsSetting').addEventListener('change', (e) => {
    updateConfig('showRecentTop', e.target.checked)
  })
  
  document.getElementById('toggleCleanerSetting').addEventListener('change', (e) => {
    updateConfig('showCleaner', e.target.checked)
  })

  document.getElementById('exportBackupBtn').addEventListener('click', () => {
    exportBackup(currentConfig)
  })

  const importBackupInput = document.getElementById('importBackupInput')
  document.getElementById('importBackupBtn').addEventListener('click', () => {
    importBackupInput.click()
  })

  importBackupInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0]
    if (file) {
      handleImportFile(file, applyImportedConfig)
    }
    e.target.value = ''
  })
  
  document.getElementById('themeSelect').addEventListener('change', (e) => {
    updateConfig('theme', e.target.value)
  })
  
  document.getElementById('langSelect').addEventListener('change', (e) => {
    updateConfig('language', e.target.value)
    renderSettingsUI()
    applyTranslations()
  })

  document.getElementById('folderColorSetting').addEventListener('change', (e) => {
    updateConfig('folderColor', e.target.value)
  })
}

function updateConfig(key, value) {
  if (key === 'enableSync') return
  currentConfig[key] = value
  if (key === 'folderColor') folderColor = value
  saveConfig()
  applyConfig()
}

function applyImportedConfig(importedConfig) {
  currentConfig = { ...DEFAULT_CONFIG, ...importedConfig, enableSync: false }
  folderColor = currentConfig.folderColor
  saveConfig()
  applyConfig()
  applyTranslations()
  renderSettingsUI()
}

function saveConfig() {
  localStorage.setItem('copdullConfig', JSON.stringify(currentConfig))
}

function loadConfig() {
  return new Promise((resolve) => {
    const stored = localStorage.getItem('copdullConfig')
    let localConfig = {}

    if (stored) {
      try {
        localConfig = JSON.parse(stored)
      } catch {
        localConfig = {}
      }
    }

    currentConfig = { ...DEFAULT_CONFIG, ...localConfig, enableSync: false }
    resolve()
  })
}

function applyConfig() {
  // Apply Visibility
  const recentsBtn = document.getElementById('toggleRecentsBtn')
  if (recentsBtn) {
    recentsBtn.style.display = currentConfig.showRecentTop ? 'flex' : 'none'
  }
  
  const cleanerBtn = document.getElementById('cleanerBtn')
  if (cleanerBtn) {
    cleanerBtn.style.display = currentConfig.showCleaner ? 'flex' : 'none'
  }
  
  // Apply Theme
  document.documentElement.classList.remove('theme-dark', 'theme-light')
  document.documentElement.classList.add(`theme-${currentConfig.theme}`)

  // Apply visual updates: Folder Color
  const folderSvgs = document.querySelectorAll('.folder-title svg')
  folderSvgs.forEach(svg => {
     svg.setAttribute('fill', currentConfig.folderColor)
  })
}


