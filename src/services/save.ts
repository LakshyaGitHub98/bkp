const key = 'corporate-kalesh-losses'

export function loadLosses() {
  try {
    const losses = Number(localStorage.getItem(key))
    return Number.isSafeInteger(losses) && losses >= 0 ? losses : 0
  } catch {
    return 0
  }
}

export function saveLosses(losses: number) {
  try {
    localStorage.setItem(key, String(losses))
  } catch {
    // Keep the in-memory loss count when storage is unavailable.
  }
}
