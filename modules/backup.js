import { showConfirmModal, showInfoModal } from './modal.js'
import { getTranslation } from './settings.js'

const BACKUP_APP = 'copdull'
const BACKUP_VERSION = 1
const BOOKMARKS_BAR_ID = '1'

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function serializeBookmarkNode(node) {
  if (Array.isArray(node.children)) {
    return {
      title: node.title || '',
      children: node.children.map(serializeBookmarkNode)
    }
  }

  return {
    title: node.title || '',
    url: node.url || ''
  }
}

export function findBookmarksBarNode(rootNodes) {
  if (!Array.isArray(rootNodes) || rootNodes.length === 0) return null

  const root = rootNodes[0]
  if (Array.isArray(root.children)) {
    const byId = root.children.find(child => child.id === BOOKMARKS_BAR_ID)
    if (byId) return byId
    if (root.children.length > 0) return root.children[0]
  }

  return null
}

export function serializeBookmarksTree(rootNodes) {
  const barNode = findBookmarksBarNode(rootNodes)
  if (!barNode || !Array.isArray(barNode.children)) return []
  return barNode.children.map(serializeBookmarkNode)
}

export function buildBackupPayload(config, bookmarks, date = new Date()) {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: date.toISOString(),
    config: { ...config },
    bookmarks: Array.isArray(bookmarks) ? bookmarks : []
  }
}

export function getBackupFilename(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `copdull-backup-${year}-${month}-${day}.json`
}

export function validateBackup(data) {
  if (!isPlainObject(data)) {
    return { valid: false, reason: 'root_not_object' }
  }
  if (data.app !== BACKUP_APP) {
    return { valid: false, reason: 'invalid_app' }
  }
  if (data.version !== BACKUP_VERSION) {
    return { valid: false, reason: 'invalid_version' }
  }
  if (!isPlainObject(data.config)) {
    return { valid: false, reason: 'invalid_config' }
  }
  if (!Array.isArray(data.bookmarks)) {
    return { valid: false, reason: 'invalid_bookmarks' }
  }

  return { valid: true }
}

export function exportBackup(config) {
  browser.bookmarks.getTree((nodes) => {
    try {
      const now = new Date()
      const bookmarks = serializeBookmarksTree(nodes)
      const payload = buildBackupPayload(config, bookmarks, now)
      const json = JSON.stringify(payload, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = url
      link.download = getBackupFilename(now)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Export backup failed:', err)
      showInfoModal(getTranslation('modalInfoTitle'), getTranslation('backupExportError'))
    }
  })
}

function getTreeAsync() {
  return new Promise((resolve) => {
    browser.bookmarks.getTree((nodes) => resolve(nodes))
  })
}

function removeBookmarkNode(node) {
  return new Promise((resolve) => {
    if (Array.isArray(node.children)) {
      browser.bookmarks.removeTree(node.id, () => resolve())
    } else {
      browser.bookmarks.remove(node.id, () => resolve())
    }
  })
}

function createBookmarkAsync(details) {
  return new Promise((resolve) => {
    browser.bookmarks.create(details, (created) => resolve(created))
  })
}

async function createBookmarksRecursively(parentId, nodes) {
  for (const node of nodes) {
    if (!isPlainObject(node)) continue

    if (Array.isArray(node.children)) {
      const createdFolder = await createBookmarkAsync({
        parentId,
        title: typeof node.title === 'string' ? node.title : ''
      })
      if (createdFolder && createdFolder.id) {
        await createBookmarksRecursively(createdFolder.id, node.children)
      }
    } else if (typeof node.url === 'string') {
      await createBookmarkAsync({
        parentId,
        title: typeof node.title === 'string' ? node.title : '',
        url: node.url
      })
    }
  }
}

async function replaceBookmarksBar(importedBookmarks) {
  const tree = await getTreeAsync()
  const barNode = findBookmarksBarNode(tree)
  const targetParentId = barNode && barNode.id ? barNode.id : BOOKMARKS_BAR_ID

  if (barNode && Array.isArray(barNode.children)) {
    for (const child of barNode.children) {
      await removeBookmarkNode(child)
    }
  }

  await createBookmarksRecursively(targetParentId, importedBookmarks)
}

async function refreshBookmarksView() {
  const container = document.getElementById('bookmarkList')
  const { displayBookmarks } = await import('./bookmarks.js')
  const { initDragDrop } = await import('./dragDrop.js')

  if (container) container.innerHTML = ''

  browser.bookmarks.getTree(async (nodes) => {
    await displayBookmarks(nodes)
    initDragDrop()
  })
}

export function handleImportFile(file, onConfigImported) {
  if (!file) return

  file.text()
    .then((text) => {
      let parsed
      try {
        parsed = JSON.parse(text)
      } catch {
        showInfoModal(getTranslation('modalInfoTitle'), getTranslation('backupInvalidFile'))
        return
      }

      const validation = validateBackup(parsed)
      if (!validation.valid) {
        showInfoModal(getTranslation('modalInfoTitle'), getTranslation('backupInvalidFile'))
        return
      }

      showConfirmModal(
        getTranslation('modalConfirmTitle'),
        getTranslation('backupImportConfirm'),
        async () => {
          onConfigImported(parsed.config)
          await replaceBookmarksBar(parsed.bookmarks)
          await refreshBookmarksView()
          showInfoModal(getTranslation('modalInfoTitle'), getTranslation('backupImportSuccess'))
        }
      )
    })
    .catch((err) => {
      console.error('Import backup failed:', err)
      showInfoModal(getTranslation('modalInfoTitle'), getTranslation('backupInvalidFile'))
    })
}
