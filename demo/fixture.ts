// Synthetic V4-like HTML. No remote content, real account or saved session.
const sections = [
  ['courrier', 'Votre Courrier', 'Échangez avec votre gestionnaire et retrouvez tous vos messages.'],
  ['dossier', 'Votre Dossier', 'Consultez votre dossier administratif et signalez un changement de situation.'],
  ['perspectives', 'Vos Perspectives', 'Découvrez vos perspectives de carrière et les possibilités d’avancement.'],
  ['cv', 'Votre Curriculum Vitae', 'Complétez votre curriculum vitae avec vos formations, expériences et publications.'],
  ['services', 'Vos Services', 'Accédez aux services de mutation, de promotion et d’inscription aux concours.'],
  ['guides', 'Les guides', 'Retrouvez les guides pratiques pour vos démarches administratives.']
] as const

function vintage(label: string, width: number, active = false) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="40">
    <defs>
      <linearGradient id="g" x2="0" y2="1">
        <stop stop-color="#fff"/><stop offset=".18" stop-color="${active ? '#30dcd3' : '#908aff'}"/>
        <stop offset=".67" stop-color="${active ? '#3ddadd' : '#6267f1'}"/><stop offset="1" stop-color="#11133f"/>
      </linearGradient>
    </defs>
    <rect x="3" y="6" width="${width - 6}" height="31" rx="14" fill="url(#g)" stroke="#262663"/>
    <circle cx="13" cy="12" r="7" fill="url(#g)" stroke="#202040"/>
    <text x="22" y="27" font-family="Arial,sans-serif" fill="#222" font-size="13">${label}</text>
    <text x="21" y="26" font-family="Arial,sans-serif" fill="white" font-size="13">${label}</text>
  </svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

function picture(label: string, file: string, width = 145, alt = label) {
  return `<img alt="${alt}" width="${width}" src="${vintage(label, width, file.includes('_on.'))}#/${file}" border="0">`
}

const arrow = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="30" height="32"><path d="M1 1 27 16 1 31 6 16Z" fill="#1cb9b3"/></svg>`) + '#/fleche.gif'

function mailDetail(date: string, subject: string, body: string) {
  return `<form name="f_message"></form>
    <table width="650px" role="presentation"><tr><td align="right" nowrap>
      <a href="#ecrire">${picture('Répondre au message', 'g_repondre.gif')}</a>&nbsp;
      <a href="#courrier">${picture('Retour à la liste des messages', 'g_retour_l.gif')}</a>&nbsp;
      <a href="#imprimer">${picture('Imprimer le détail du message', 'g_imprimer.gif')}</a>
    </td></tr></table>
    <table role="presentation"><tr><td class="infoMessages"><b>Date</b> ${date}</td></tr>
      <tr><td class="infoMessages"><b>Objet</b> ${subject}</td></tr>
      <tr><td class="infoMessages"><b>Émetteur</b> Secrétariat</td></tr>
      <tr><td><pre>Bonjour,\n\n${body}\n\nLe secrétariat</pre><font color="white">[0000000]</font></td></tr></table>`
}

const pages: Record<string, string> = {
  accueil: `<table width="900px" border="0" cellspacing="0" cellpadding="0" role="presentation">
    ${sections.map(([, , copy]) => `<tr height="56px"><td width="38"><img alt="" src="${arrow}"></td><td><font face="Arial" size="2">${copy}</font></td></tr>`).join('')}
    </table>
    <form name="formmail">
      <table role="presentation"><tr><td>Votre adresse académique reçoit déjà les alertes de courrier I-Prof. Vous pouvez aussi les recevoir sur votre adresse personnelle.</td></tr>
      <tr><td nowrap>
        <input id="email" name="melracine" type="text" value="camille.martin">
        <b>@</b>
        <input name="meldomaine" type="text" value="example.org">
        <a href="#valider"><img name="imgval" src="${vintage('Valider', 81)}#/b_valider_of.gif"></a>
      </td></tr></table><output></output>
    </form>`,
  message: mailDetail('12/06/2026', 'Affectation pour la rentrée', 'Votre affectation est consultable dans votre dossier.'),
  formation: mailDetail('04/06/2026', 'Réunion de préparation', 'La réunion de préparation aura lieu mercredi après-midi.'),
  ecrire: `<form name="f_message">
    <table width="650" role="presentation"><tr>
      <td class="sousMenuCourrier">Choix du thème <select name="codeThemeEnCours"><option>Carrière</option></select></td>
      <td align="right" nowrap><a href="#valider">${picture('Envoyer', 'e_envoyer.gif', 106, 'Envoyer le message')}</a>&nbsp;
        <a href="#courrier">${picture('Annuler', 'e_annuler.gif', 106, 'Retour à la liste des messages')}</a></td>
    </tr></table>
    <table width="650" role="presentation">
      <tr><td align="right" class="texteBold">Objet</td><td align="left"><input name="sujet" type="text" size="76"></td></tr>
      <tr><td colspan="2">&nbsp;</td></tr>
      <tr><td align="right" class="texteBold">Message</td><td align="left"><textarea name="corps" rows="10" cols="57"></textarea></td></tr>
      <tr><td colspan="2">&nbsp;</td></tr>
      <tr><td></td><td class="info">Vous pouvez joindre des documents (taille max : 5,24 Mo) :</td></tr>
      <tr><td></td><td><input type="file" name="pieceJointe"> <input type="button" name="ajoutPj" value="Ajouter"></td></tr>
    </table><output></output></form>`,
  archives: `<form name="f_message"></form>
    <table width="100%" role="presentation"><tr><td>${picture('Archives', 'archive.gif', 50)}</td>
      <td><font size="3">Archives de votre messagerie</font></td>
      <td width="100%" align="right"><a href="#courrier">${picture('Retour à la liste des messages', 'g_retour_l.gif')}</a></td></tr></table>
    <form name="f_message_critere">
      <b>Critères de recherche</b>
      <table class="stripe" role="presentation" width="100%">
        <tr><td>Consulter les messages <input type="radio" name="typeMessages" value="E"> émis
          <input type="radio" name="typeMessages" value="R" checked> reçus
          <select name="idTheme"><option>Tous les thèmes</option><option>Carrière</option></select></td></tr>
        <tr><td><input type="checkbox" name="texteEstActive">
          <select name="idTexte"><option>Le sujet</option><option>Le message</option></select> contient le texte
          <input type="text" name="valTexte"></td></tr>
        <tr><td><input type="checkbox" name="operationDateEstActive"> La date d’émission
          <select name="idOperationDate"><option>est le</option><option>est avant le</option></select>
          <input type="text" name="valDate"></td></tr>
      </table>
      <a href="#valider">${picture('Rechercher', 'loupe2.gif', 15, '')} Lancer la recherche</a><output></output>
    </form>
    <form name="f_message_tri"><table class="stripe" width="100%">
      <tr>${['Sujet', 'Date', 'Thème', 'Émetteur', 'Destinataire'].map((title, index) =>
        `<th scope="col">${title}
          ${index ? `<a href="#archives">${picture('ASC', 'tri_ASC_off.gif', 12)}</a>` : picture('ASC', 'tri_ASC_on.gif', 12)}
          <a href="#archives">${picture('DESC', 'tri_DESC_off.gif', 12)}</a></th>`).join('')}</tr>
      <tr><td><a href="#message">Affectation pour la rentrée</a></td><td>12/06/2026</td><td>Carrière</td>
        <td>Secrétariat</td><td><a href="#message">${picture('Afficher les détails du message', 'loupe2.gif', 15)}</a></td></tr>
    </table></form>`,
  services: `<p>Services de gestion de votre carrière</p><table width="700px" role="presentation">
    <tr><td><img alt="" src="${arrow}"></td><td><a href="#siam">SIAM</a> – Demandes de mutation</td></tr>
    <tr><td><img alt="" src="${arrow}"></td><td><form><label for="promotion">Campagne de promotion</label>
      <select name="promotion" id="promotion"><option>Hors classe</option><option>Classe exceptionnelle</option></select>
      <input type="submit" value="OK"> <output></output></form></td></tr></table>`,
  guides: '<p>Choisissez une rubrique pour retrouver les informations sur votre carrière.</p><a href="#aide">Aide à la navigation</a>',
  siam: '<h2>SIAM</h2><p>Les demandes de mutation sont désactivées dans la démonstration.</p><a href="#services">Retour aux services</a>',
  aide: '<h1>Aide</h1><p>Utilisez le logo I-Prof pour revenir à l’accueil.</p>',
  quitter: '<h1>Fin de la démonstration</h1><a href="#accueil">Recommencer</a>'
}

function inbox(page: string) {
  const folder = page === 'envoyes' ? 'émis' : 'reçu'
  return `<table border="0" role="presentation" width="650px"><tr><td>
    <table bgcolor="#6666FF" width="625px" height="36px" role="presentation"><tr>
      <td class="sousMenuCourrier" nowrap><b>Choix du thème</b>
        <select id="folder" name="codeThemeEnCours"><option>Tous les thèmes</option><option>Carrière</option><option>Formation</option></select>
      </td><td align="right" nowrap>
        <a href="#courrier">${picture('Reçus', 'bc_recus.gif', 92, 'Dossier messages reçus')}</a>
        <a href="#ecrire">${picture('Écrire', 'bc_ecrire.gif', 92, 'Écrire un message')}</a>
        <a href="#envoyes">${picture('Envoyés', 'bc_envoyes.gif', 92, 'Dossier messages envoyés')}</a>
        <a href="#archives">${picture('Archives', 'archive.gif', 92, 'Messages archivés')}</a>
      </td>
    </tr></table>
    </td></tr>
    ${page === 'courrier'
      ? `<tr><td class="infoMessages">
      <table class="infoMessages" role="presentation">
        <tr><td colspan="3">Informations boîte aux lettres</td></tr>
        <tr><td width="5%"></td><td width="25%"><b>Carrière</b></td><td>1 message non lu</td></tr>
      </table>
    </td></tr>`
      : ''}
    <tr><td class="infoMessages"><b>Courrier carrière ${folder} :</b></td></tr>
    <tr><td><table width="100%" role="presentation">
      ${page === 'courrier'
        ? `<tr data-theme="Carrière"><td></td><td><a href="#message"><span class="texteBoldSouligne">Affectation pour la rentrée</span></a></td><td align="right" class="texteBold">12/06/2026</td></tr>
           <tr data-theme="Formation"><td></td><td><a href="#formation"><span class="texteSouligne">Réunion de préparation</span></a></td><td align="right">04/06/2026</td></tr>`
        : '<tr><td>Aucun message dans ce dossier.</td></tr>'}
    </table></td></tr></table>`
}

const dossierTabs = [
  ['dossier', 'Synthèse', 'Dossier_Synthese'],
  ['carriere', 'Carrière', 'Dossier_Carriere'],
  ['affectation', 'Affectation', 'Dossier_AffectationDetachementJSP'],
  ['anciennete', 'Ancienneté', 'Dossier_Anciennete'],
  ['rapports', 'Rapports inspection', 'Consultation_Rapports_Inspection'],
  ['droits', 'Nouveaux droits', 'Nouveaux_Droits']
] as const

const cvTabs = [
  ['diplomes', 'Titres et diplômes', 'Cv_Diplomes'],
  ['formations', 'Formations et compétences', 'Cv_Formations'],
  ['activites', 'Activités professionnelles', 'Cv_ActivitesProf'],
  ['personnel', 'Activités personnelles', 'Cv_ActivitesPerso'],
  ['distinctions', 'Distinctions honorifiques', 'Cv_Distinctions'],
  ['edition', 'Éditer votre CV', 'Cv_Editer']
] as const

function curriculum(tab: string) {
  const remove = `<table role="presentation"><tr><td class="cellule"><a href="#retirer">${picture('Supprimer la référence', 'pb_supprimer_of.gif')}</a></td></tr></table>`
  const add = (href: string) => `<table width="641" role="presentation"><tr><td>Compléter le CV</td><td><a href="#${href}">${picture('Ajouter', 'b_ajouter_of.gif')}</a></td></tr></table>`
  const content: Record<string, string> = {
    diplomes: `<table width="900" role="presentation"><tr bgcolor="#0000AA">
      ${['', 'Type', 'Spécialité', 'Diplôme', 'Libellé', 'Année', 'Organisme', ''].map(name => `<td class="cellule">${name}</td>`).join('')}<td></td></tr>
      <tr><td></td><td>${picture('Type de formation', 'formationI.gif')}Université</td>
        <td>Mathématiques</td><td>Master métiers de l’enseignement</td><td>Master MEEF</td>
        <td>2019</td><td>Université des Alizés</td><td></td><td>${remove}</td></tr></table>${add('ajout-diplome')}`,
    formations: `<table width="700px" role="presentation">
      <tr><td class="cellule" colspan="6" bgcolor="#CFCFFF">Formations suivies de courte durée</td></tr>
      <tr bgcolor="#FFFFDD"><td></td><td>Numérique éducatif</td><td>Construire un parcours interactif</td><td>6 heures</td><td>2025/2026</td><td>${remove}</td></tr>
      <tr bgcolor="#FFFFFF"><td></td><td>Langues vivantes</td><td>Préparer la certification en anglais</td><td>2 jours</td><td>2024/2025</td><td>${remove}</td></tr></table>${add('ajout-formation')}`,
    activites: `<p>Coordination de l’équipe de mathématiques</p>${add('ajout-activite')}`,
    personnel: `<table width="630px" role="presentation"><tr><td>Animation d’un club de jeux de société</td><td>${remove}</td></tr></table>${add('ajout-personnel')}`,
    distinctions: `<p>Aucune distinction enregistrée</p>${add('ajout-distinction')}`,
    edition: `<table width="100%" border="1" role="presentation">
      <tr><td class="cellule" width="100%"><table width="100%" role="presentation">
      <tr><td colspan="2" class="cellule" bgcolor="#CFCFFF"><font>Mme&nbsp;</font><font>C</font><font size="1">AMILLE&nbsp;</font><font>MARTIN</font></td></tr>
      <tr><td class="cellule" width="65%">Mail professionnel : camille.martin@example.org</td><td class="cellule" width="35%">Académie de Normandie</td></tr>
      <tr><td class="cellule" colspan="2">&nbsp;</td></tr>
      <tr><td colspan="2" class="cellule" bgcolor="#CFCFFF">Diplôme(s) et titre(s)</td></tr>
      <tr><td colspan="2" class="cellule"><table width="100%" role="presentation">
        <tr><td class="cellule" width="7%">2019</td><td class="cellule" width="58%">${picture('Formation initiale', 'formationI.gif')} Master MEEF second degré mathématiques</td>
          <td class="cellule" width="35%">Master métiers de l’enseignement</td><td class="cellule" width="35%">Université des Alizés de Normandie</td></tr>
        <tr><td class="cellule" width="7%">2017</td><td class="cellule" width="58%">${picture('Formation initiale', 'formationI.gif')} Licence mention mathématiques</td>
          <td class="cellule" width="35%">Licence</td><td class="cellule" width="35%">Université des Alizés</td></tr>
        <tr><td class="cellule" width="7%">2014</td><td class="cellule" width="58%">${picture('Formation initiale', 'formationI.gif')} Baccalauréat général</td>
          <td class="cellule" width="35%">Baccalauréat</td><td class="cellule" width="35%"></td></tr>
        <tr><td colspan="3"><font size="1">Type de formation : ${picture('I', 'formationI.gif')} initiale, ${picture('C', 'formationC.gif')} continue.</font></td></tr>
      </table></td></tr>
      <tr><td colspan="2" class="cellule" bgcolor="#CFCFFF">Carrière à l’éducation nationale</td></tr>
      <tr><td colspan="2" class="cellule"><table width="100%" role="presentation">
        <tr><td class="cellule" width="30%"><b>Depuis le 01/09/2019</b></td><td class="cellule"><b>Professeure certifiée de mathématiques</b></td><td class="cellule">&nbsp;</td></tr>
        <tr><td class="cellule" width="30%">Depuis le 01/09/2019</td><td class="cellule">Classe normale</td><td class="cellule">&nbsp;</td></tr>
        <tr><td class="cellule">&nbsp;</td></tr>
      </table></td></tr>
      </table></td></tr>
      <tr><td colspan="2"><a href="#imprimer">${picture('Editer au format pdf', 'b_imprimerTel.gif', 175)}</a></td></tr>
    </table>`
  }
  return tabs(cvTabs, tab) + (content[tab] ?? '<p>Choisissez un onglet pour consulter ou compléter votre CV.</p>') + '<output></output>'
}

const editors = new Map([
  ['ajout-diplome', 'diplomes'],
  ['ajout-formation', 'formations'],
  ['ajout-activite', 'activites'],
  ['ajout-personnel', 'personnel'],
  ['ajout-distinction', 'distinctions']
])

function cvEditor(tab: string) {
  const year = '<option>2025</option><option>2026</option>'
  const fields: Record<string, string> = {
    diplomes: `<tr><td>Diplôme</td><td><select name="diplome"><option>Master</option></select></td></tr>
      <tr><td>Formation</td><td><input type="radio" name="nature" checked> Initiale <input type="radio" name="nature"> Continue</td></tr>
      <tr><td>Spécialité</td><td><input type="text" name="specialite"></td></tr>
      <tr><td>Libellé</td><td><input type="text" name="libelle"></td></tr>
      <tr><td>Année</td><td><select name="annee">${year}</select></td></tr>
      <tr><td>Organisme</td><td><input type="text" name="organisme"></td></tr>`,
    formations: `<tr><td>Type de formation ou de compétence</td><td><select name="codeType"><option>Langues étrangères</option></select></td></tr>
      <tr><td>Description</td><td><input type="text" name="description" size="60"></td></tr>
      <tr><td>Organisme</td><td><input type="text" name="organisme"></td></tr>
      <tr><td>Nom de la langue</td><td><input type="text" name="libelleLangue"></td></tr>
      <tr><td>Niveau</td><td><select name="niveauLangue"><option>A1 Notions</option></select></td></tr>`,
    activites: `<tr><td>Année de début</td><td><select name="anneeDebut">${year}</select></td>
      <td>Année de fin</td><td><select name="anneeFin">${year}</select></td></tr>
      <tr><td>Durée</td><td><input type="text" name="duree"></td></tr>
      <tr><td>Résumé</td><td><textarea name="resume" cols="55" rows="5"></textarea></td></tr>
      <tr><td>Adresse Internet</td><td><input type="text" name="adresseUrl" size="50"></td></tr>
      <tr><td>Document</td><td><input type="file" name="fileN"></td></tr>`,
    personnel: `<tr><td colspan="2">Décrivez votre activité personnelle.</td></tr>
      <tr><td colspan="2"><textarea name="activite" rows="5" cols="55"></textarea></td></tr>`,
    distinctions: `<tr><td>Distinction</td><td><select name="code"><option>Palmes académiques</option></select></td></tr>
      <tr><td>Année</td><td><select name="annee">${year}</select></td></tr>`
  }
  return `<form name="formValider">
    ${tab === 'activites' ? '<select name="categorie"><option>Coordination pédagogique</option></select>' : ''}
    <table role="presentation" width="830px" bgcolor="#CCCCFF">${fields[tab]}</table>
    <table role="presentation"><tr><td><a href="#valider">${picture('Valider les modifications', 'b_valider_of.gif')}</a></td>
    <td><a href="#${tab}">${picture('Annuler les modifications', 'b_annuler_of.gif')}</a></td></tr></table>
    <output></output></form>`
}

const perspectiveTabs = [
  ['promotions', 'Promotions', 'Perspectives_Promotions'],
  ['autres-affectations', 'Autres affectations', 'Perspectives_AutresAffectations'],
  ['autres-parcours', 'Autres parcours', 'Perspectives_AutresParcours'],
  ['cessation', 'Cessation de fonctions', 'Perspectives_Cessation']
] as const

function tabs(items: readonly (readonly [string, string, string])[], tab: string) {
  return `<table bgcolor="#6666FF" role="presentation"><tr>${items.map(([id, title, name]) => {
    const active = tab === id
    const img = `<img name="o_${id}" alt="${title}" src="${vintage(title, 130, active)}#/o_${name}_${active ? 'a' : 'i'}.gif">`
    return `<td>${active ? img : `<a href="#${id}">${img}</a>`}</td>`
  }).join('')}</tr></table>`
}

function perspectives(tab: string) {
  function links(title: string, names: string[]) {
    return `<table role="presentation" width="100%" class="info2" cellspacing="10" cellpadding="0">
      <tr><td><b>${title}</b></td></tr>
      <tr><td>${names.map(name => `Consulter <a class="lienInfo" href="#guides">${name}</a>`).join('<br><br>')}</td></tr>
    </table>`
  }
  const content: Record<string, string> = {
    'promotions': `<table role="presentation" width="100%" cellspacing="10" cellpadding="0">
      <tr><td align="center"><table role="presentation" width="100%" cellpadding="5" bgcolor="#FFFFFF">
        <tr><td align="left" bgcolor="#EEEEFF" nowrap><b>Avancement d’échelon</b></td>
          <td align="left" bgcolor="#EEEEFF" width="100%"><ul><li>6<sup>e</sup> échelon à compter de la prochaine rentrée.</li></ul></td>
        </tr></table></td></tr>
      <tr><td align="right"><form><a href="#imprimer">${picture('Imprimer', 'impression_grand_bouton.jpg')}</a></form></td></tr>
    </table>`,
    'autres-affectations': links('Changer d’affectation', ['le mouvement interacadémique', 'les postes spécifiques', 'les missions à l’étranger']),
    'autres-parcours': links('Faire évoluer son parcours professionnel', ['les possibilités de détachement', 'les concours internes', 'les dispositifs de formation']),
    'cessation': '<p>Les informations sur la fin de carrière figurent dans les guides.</p>'
  }
  return tabs(perspectiveTabs, tab) + (content[tab] ?? '<p>Choisissez un onglet pour consulter vos perspectives de carrière.</p>')
}

function dossier(tab: string) {
  const summaries: Record<string, string[][]> = {
    dossier: [['Corps', 'Professeurs certifiés'], ['Discipline', 'Mathématiques'], ['Académie', 'Normandie']],
    carriere: [['Grade', 'Classe normale'], ['Échelon', '6']],
    affectation: [['Établissement', 'Collège des Alizés'], ['Commune', 'Rouen']]
  } as const
  const details: Record<string, string> = {
    droits: `<table bgcolor="#330099" width="100%" role="presentation"><tr><td><b><font color="#FFFFFF">Mise à jour de votre situation</font></b></td></tr></table>
      <table bgcolor="#FFFFFF" width="100%" role="presentation"><tr><td width="10%"></td><td>Vous pouvez signaler un changement à votre gestionnaire.</td></tr>
      <tr bgcolor="#AFAFFF"><td></td><td>Votre situation est à jour.</td></tr>
      <tr><td></td><td><a href="#aide">${picture('Modifier ma situation', 'modifier.jpg', 164, '')}</a></td></tr></table>`,
    anciennete: `<table width="100%" cellspacing="0"><tr><td bgcolor="#330099" colspan="3"><b>Anciennetés</b></td><td align="right" bgcolor="#330099">au 01/09/2026</td></tr>
      <tr><td width="2%"></td><td colspan="2">Ancienneté dans le corps</td><td align="right">7 ans</td></tr>
      <tr><td width="2%"></td><td width="3%"></td><td>Ancienneté dans le grade</td><td align="right">7 ans</td></tr></table>`,
    rapports: '<text><center><b>Aucun rapport à consulter.</b></center></text>'
  }
  const content = details[tab] ?? `<table width="600px" border="1">${summaries[tab]?.map(([key, value]) => `<tr bgcolor="#FFFFFF"><th scope="row" bgcolor="#CCCCFF">${key}</th><td>${value}</td></tr>`).join('')}</table>`
  return tabs(dossierTabs, tab) + content
}

export function fixture(page: string) {
  let active = page
  let code = ''
  let main = Object.hasOwn(pages, page) ? pages[page] : undefined
  if (dossierTabs.some(([id]) => id === page)) {
    active = 'dossier'
    main = dossier(page)
  } else if (page === 'perspectives' || perspectiveTabs.some(([id]) => id === page)) {
    active = 'perspectives'
    main = perspectives(page)
  } else if (page === 'cv' || cvTabs.some(([id]) => id === page)) {
    active = 'cv'
    code = cvTabs.find(([id]) => id === page)?.[2] ?? 'Cv'
    main = curriculum(page)
  } else if (editors.has(page)) {
    const tab = editors.get(page)!
    code = cvTabs.find(([id]) => id === tab)![2] + '_MiseAJour'
    main = cvEditor(tab)
  } else if (page === 'message' || page === 'formation') {
    code = 'CourrierE_DetailMessage'
  } else if (page === 'ecrire' || page === 'archives') {
    code = page === 'ecrire' ? 'CourrierE_EmissionMessage' : 'CourrierE_Archive'
  } else if (page === 'courrier' || page === 'envoyes') {
    active = 'courrier'
    main = inbox(page)
  } else if (page === 'siam') {
    active = 'services'
  }
  main ??= pages.accueil
  return `<table width="100%" role="presentation" cellspacing="0" cellpadding="0">
    <tr><td height="1%"><table class="bandeau" width="100%" bgcolor="#6666ff" role="presentation">
      <tr>
        <td><table class="bandeau" role="presentation"><tr><td>
          <form name="bandeauTop" action="#accueil"><input type="image" name="presentation" alt="bandeau/c_top_a.jpg" src="${vintage('I-Prof - Votre assistant Carrière', 225)}"></form>
        </td></tr></table></td>
        <td class="bandeau" width="100%" align="right" nowrap><font color="#FFFFFF">CAMILLE MARTIN<br>Professeure certifiée<br>Mathématiques</font></td>
        <td><table width="82px" height="72px" role="presentation">
          <tr><td><a href="#quitter">${picture('Quitter', 'b_quitter_of.jpg', 75, 'Quitter l’application I-Prof')}</a></td></tr>
          <tr><td><a href="#aide">${picture('Aide', 'b_aide_of.jpg', 75, 'En savoir plus')}</a></td></tr>
        </table></td>
      </tr>
    </table></td></tr>
    <tr><td height="99%"><table width="100%" role="presentation" cellspacing="0" cellpadding="0"><tr><td width="160px" valign="top" nowrap>
      <table class="bandeau" bgcolor="#6666ff" cellspacing="0" width="160px" role="presentation">
        ${sections.map(([key, label]) => {
          const file = 's_' + (key === 'courrier' ? 'CourrierE' : key)
          const image = key === active ? picture(label, file + '_on.jpg', 145, 'dossier') : `<a class="asection" href="#${key}">${picture(label, file + '_of.jpg')}</a>`
          return `<tr height="56px"><td align="center">${image}</td></tr>`
        }).join('')}
      </table>
    </td><td valign="top" width="100%">${main}</td></tr></table></td></tr>
  </table>
  ${code ? `<table role="presentation" bgcolor="#eeeeff"><tr><td>Code page : ${code}</td></tr></table>` : ''}
  <center><p>Accessibilité du site : Non conforme</p></center>`
}
