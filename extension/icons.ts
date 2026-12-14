const paths = {
  trash: 'M3 6h18M9 6V3h6v3m-10 0 1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7',
  plus: 'M12 4v16M4 12h16',
  pencil: 'M4 20h4L19.5 8.5a2.8 2.8 0 0 0-4-4L4 16Zm9.5-13.5 4 4',
  menu: 'M3 5h18M3 12h18M3 19h18',
  chevron: 'm6 9 6 6 6-6',
  courrier: 'M5 4.5h14A2.5 2.5 0 0 1 21.5 7v10a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 17V7A2.5 2.5 0 0 1 5 4.5Zm-2 2 7.7 6a2 2 0 0 0 2.6 0l7.7-6',
  dossier: 'M2.5 8.5v-2a3 3 0 0 1 3-3H9l3 3h7a2.5 2.5 0 0 1 2.5 2.5v8a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3ZM3 10h18',
  perspectives: 'M3 19.5h18M5 16v-3m6 3v-6m6 6V9M3 9l5-4 4 2 7-5m-4 0h4v4',
  cv: 'M5 4a2 2 0 0 1 2-2h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2ZM14 2v5h5M9 9h1m-1 4h6m-6 4h6',
  services: 'M5 3h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm11 0h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM5 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Zm9 3.5h7m-3.5-3.5v7',
  guides: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-13-3a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01',
  warning: 'M12 8v5m0 3h.01M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3Z',
  exit: 'M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5m5-4 5-5-5-5m5 5H9',
  arrow: 'M4 12h16m-7-7 7 7-7 7'
}

export type Icon = keyof typeof paths

export function icon(name: Icon) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const path = document.createElementNS(ns, 'path')
  path.setAttribute('d', paths[name])
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.append(path)
  return svg
}
