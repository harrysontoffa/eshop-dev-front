/// <reference types="cypress" />
// SPEC TEMPORAIRE : relevé des contrastes réellement affichés (supprimée après usage)
const OUT = 'C:/Users/toffa/AppData/Local/Temp/claude/s/871606399471/scratchpad/contraste.json'
const API = 'http://localhost:3001'
const mesures: any[] = []

function mesurer(win: Window, page: string) {
  const doc = win.document
  const canvas = doc.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!

  // Couleur CSS (oklch, color-mix, rgba...) -> [r, g, b, a] en sRGB, en la peignant sur fond blanc puis noir
  const lire = (css: string): number[] => {
    const peindre = (fond: string) => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = fond
      ctx.fillRect(0, 0, 1, 1)
      ctx.fillStyle = css
      ctx.fillRect(0, 0, 1, 1)
      return ctx.getImageData(0, 0, 1, 1).data
    }
    const w = peindre('#ffffff')
    const b = peindre('#000000')
    const a = (3 - ((w[0] - b[0]) + (w[1] - b[1]) + (w[2] - b[2])) / 255) / 3
    if (a <= 0.001) return [0, 0, 0, 0]
    return [b[0] / a, b[1] / a, b[2] / a, a].map((v, i) => (i < 3 ? Math.min(255, Math.round(v)) : v))
  }
  const lum = (c: number[]) => {
    const [r, g, b] = c.slice(0, 3).map((v) => {
      const s = v / 255
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const ratio = (c1: number[], c2: number[]) => {
    const [h, l] = [lum(c1), lum(c2)].sort((x, y) => y - x)
    return (h + 0.05) / (l + 0.05)
  }
  const hex = (c: number[]) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()

  const fondEffectif = (el: Element) => {
    const couches: number[][] = []
    let image = false
    for (let n: Element | null = el; n; n = n.parentElement) {
      const cs = win.getComputedStyle(n)
      if (cs.backgroundImage !== 'none') image = true
      const c = lire(cs.backgroundColor)
      couches.push(c)
      if (c[3] >= 0.999) break
    }
    let rgb = [255, 255, 255]
    for (let i = couches.length - 1; i >= 0; i--) {
      const [r, g, b, a] = couches[i]
      rgb = [r * a + rgb[0] * (1 - a), g * a + rgb[1] * (1 - a), b * a + rgb[2] * (1 - a)]
    }
    return { rgb, image }
  }
  const opaciteCumulee = (el: Element) => {
    let o = 1
    for (let n: Element | null = el; n; n = n.parentElement) o *= Number(win.getComputedStyle(n).opacity)
    return o
  }
  const melanger = (t: number[], f: number[], a: number) => [0, 1, 2].map((i) => t[i] * a + f[i] * (1 - a))
  const ignore = (el: Element) =>
    !!el.closest('script,style,noscript,.sr-only,#nuxt-devtools-container,[id*="devtools"],[class*="devtools"],.vue-devtools__anchor')

  const enregistrer = (el: Element, texte: string, couleurCss: string, genre: string) => {
    const cs = win.getComputedStyle(el)
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0 || cs.visibility !== 'visible' || cs.display === 'none') return
    const opacite = opaciteCumulee(el)
    if (opacite < 0.05) return
    const t = lire(couleurCss)
    const { rgb: fond, image } = fondEffectif(el)
    const final = melanger(t, fond, t[3] * opacite)
    const taille = parseFloat(cs.fontSize)
    const gras = Number(cs.fontWeight) >= 700
    mesures.push({
      page,
      genre,
      texte: texte.slice(0, 45),
      couleur: hex(final),
      fond: hex(fond),
      ratio: ratio(final, fond),
      taille,
      gras,
      grand: taille >= 24 || (taille >= 18.66 && gras),
      image,
      desactive: !!el.closest(':disabled,[disabled]'),
      classes: (el.getAttribute('class') || '').slice(0, 90),
      balise: el.tagName.toLowerCase(),
    })
  }

  doc.body.querySelectorAll('*').forEach((el) => {
    if (ignore(el)) return
    const texte = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent || '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (texte) enregistrer(el, texte, win.getComputedStyle(el).color, 'texte')
    if (el.tagName === 'INPUT' && (el as HTMLInputElement).placeholder) {
      enregistrer(el, `[placeholder] ${(el as HTMLInputElement).placeholder}`, win.getComputedStyle(el, '::placeholder').color, 'placeholder')
    }
  })
}

const sur = (page: string) => cy.window().then((win) => mesurer(win, page))
const ouvrir = (chemin: string) => {
  cy.visit(chemin)
  cy.get('html[data-hydrated="true"]')
}

describe('Relevé des contrastes', () => {
  after(() => {
    cy.writeFile(OUT, JSON.stringify(mesures))
  })

  it('Accueil', () => {
    ouvrir('/acceuil')
    cy.wait(3000)
    sur('Accueil')
  })

  it('Catalogue', () => {
    ouvrir('/catalogue')
    cy.get('article', { timeout: 30000 }).should('have.length.greaterThan', 0)
    cy.wait(3000) // fin de l'animation d'apparition des cartes
    sur('Catalogue')
  })

  it('Fiche produit', () => {
    cy.request(`${API}/produit`).then(({ body }) => {
      ouvrir(`/produitDetaille/${body[0].idProduit}`)
    })
    cy.get('h1').should('not.be.empty')
    cy.wait(4000)
    sur('Fiche produit')
  })

  it('Connexion (repos puis erreurs)', () => {
    ouvrir('/connexion')
    sur('Connexion - repos')
    cy.get('#email').type('abc')
    cy.contains('email invalide').should('be.visible')
    sur('Connexion - erreur e-mail')
    cy.get('#email').clear().type(`inconnu${Date.now()}@gmail.com`)
    cy.get('#motDePasse').type('Cypress#Test2026')
    cy.get('form button[type="submit"]').click()
    cy.get('#affichageSatus').should('be.visible')
    sur('Connexion - alerte erreur')
  })

  it('Inscription (repos puis erreurs)', () => {
    ouvrir('/inscription')
    sur('Inscription - repos')
    cy.get('#nom').type('Jo')
    cy.get('#prenom').type('Je1')
    cy.get('#email').type('pas-un-email')
    cy.get('#telephone').type('123')
    cy.get('#motDePasse').type('abc')
    cy.get('#confirmation').type('xyz')
    cy.get('#email-erreur').should('be.visible')
    cy.contains('Format telephone invalide').should('be.visible')
    cy.contains('les deux mots de passe doivent être identiques').should('be.visible')
    cy.get('#motDePasse-aide li.text-red-600').should('have.length.greaterThan', 0)
    sur('Inscription - erreurs')
  })

  it('Contact', () => {
    ouvrir('/contact')
    cy.wait(2000)
    sur('Contact')
  })

  it('Panier', () => {
    ouvrir('/panier')
    sur('Panier')
  })
})
