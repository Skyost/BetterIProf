// Synthetic V4-like HTML. No remote content, real account or saved session.
import graphics from './v4.json' with { type: 'json' }

const sections = [
  ['courrier', 'Votre Courrier', 'Échangez avec votre correspondant de gestion, lisez les messages qu’il vous a adressés...'],
  ['dossier', 'Votre Dossier', 'Consultez votre dossier administratif, signalez vos changements de situation...'],
  ['perspectives', 'Vos Perspectives', 'Informez-vous sur vos perspectives de carrière...'],
  ['cv', 'Votre Curriculum Vitae', 'Complétez votre curriculum vitae : précisez vos diplômes, vos expériences professionnelles ou personnelles, vos travaux de recherche, vos publications...'],
  ['services', 'Vos Services', 'Utilisez les services applicatifs internet : SIAP pour vos demandes de promotion, SIAM pour vos demandes de mutation, SIAC pour vous inscrire à des concours...'],
  ['guides', 'Les guides', 'Informez-vous sur les procédures de gestion qui vous concernent...']
] as const

// Only static V4 artwork, embedded for offline use. The extension relies on
// the original filenames, including those of the few missing states/icons.
function svg(width: number, height: number, content: string) {
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${content}</svg>`)
}

const images: Record<string, string> = {
  ...graphics,
  's_guides_on.jpg': graphics['s_guides_of.jpg'],
  'o_perspectives_cessation_a.gif': graphics['o_perspectives_cessation_i.gif'],
  'e_annuler.gif': graphics['b_annuler_of.gif'],
  'e_envoyer.gif': svg(93, 30, `<rect x="1" y="2" width="91" height="26" rx="12" fill="#333399" stroke="#9999ff"/>
    <text x="46" y="20" text-anchor="middle" fill="white" font-family="Arial" font-size="13">Envoyer</text>`),
  'loupe2.gif': svg(15, 15, '<path d="M9 9l5 5" stroke="navy" stroke-width="3"/><circle cx="6" cy="6" r="5" stroke="navy" fill="#ccf"/>'),
  'trombone.gif': svg(15, 15, '<path d="M5 8l5-5q3-1 2 2l-7 7q-5 2-3-3l8-8" stroke="#555" fill="none"/>'),
  'tri_asc_on.gif': svg(12, 12, '<path fill="navy" d="M1 10L6 2l5 8Z"/>'),
  'tri_asc_off.gif': svg(12, 12, '<path fill="#888" d="M1 10L6 2l5 8Z"/>'),
  'tri_desc_off.gif': svg(12, 12, '<path fill="#888" d="M1 2l5 8 5-8Z"/>')
}

function source(file: string) {
  const data = images[file.toLowerCase()]
  if (!data) {
    throw new Error(`Missing V4 artwork: ${file}`)
  }
  return `${data}#/${file}`
}

function picture(label: string, file: string, alt = label) {
  return `<img alt="${alt}" src="${source(file)}" border="0">`
}

function mailbar(actions: string) {
  return `<td valign="top"><img alt="" width="15" height="50" src="${source('o_bord_gauche.jpg')}"></td><td valign="top" width="100%">
    <table width="100%" height="36px" bgcolor="#6666FF" border="0" cellspacing="0" cellpadding="0" role="presentation"><tr>${actions}</tr></table>
    </td><td nowrap valign="top"><img alt="" width="30" height="36" src="${source('o_bord_droit.jpg')}"></td>`
}

function mailDetail(date: string, subject: string, sender: string, paragraphs: string[]) {
  const field = (name: string, value: string) => `<tr><td class="infoMessages"><b>${name}&nbsp;: </b>${value}</td></tr>`
  return `<table width="650px" border="0" cellspacing="0" cellpadding="0" role="presentation"><form name="f_message"></form><tr>
    ${mailbar(`<td align="right" nowrap>&nbsp; <a href="#ecrire">${picture('Répondre au message', 'g_repondre.gif')}</a>&nbsp;
      <a href="#courrier">${picture('Retour à la liste des messages', 'g_retour_l.gif')}</a>&nbsp;
      <a href="#imprimer">${picture('Imprimer le détail du message', 'g_imprimer.gif')}</a></td>`)}</tr>
    <tr><td colspan="3"><table width="100%" border="0" cellspacing="0" cellpadding="2" role="presentation">
      ${field('Date', date)}${field('Objet', subject)}${field('Theme', 'Carrière')}${field('Emetteur', sender)}${field('Récepteur(s)', 'Camille Martin')}
      <tr><td><pre><table style="width: 95%; font-size: 13px; text-align: justify;" role="presentation">${paragraphs.map(text => `<tr><td>${text}</td></tr><tr><td></td></tr>`).join('')}</table></pre>
        <font color="white">[0000000]</font></td></tr>
    </table></td></tr></table>`
}

const pages: Record<string, string> = {
  accueil: `<table width="600" border="0" cellspacing="2" cellpadding="0" role="presentation">
    ${sections.map(([, , copy]) => `<tr height="56px"><td valign="middle"><img alt="" src="${source('fleche.gif')}" width="35" height="37"></td><td valign="middle">${copy}</td></tr>`).join('')}
    </table>
    <form name="formmail">
      <table cellspacing="0" cellpadding="0" role="presentation"><tr><td width="80%">Vous disposez d’une adresse de messagerie académique qui est systématiquement notifiée en cas de réception d’un message sur votre I-Prof, toutefois vous pouvez ajouter une adresse de messagerie personnelle qui sera alors également notifiée :</td></tr>
      <tr><td nowrap>
        <input id="email" name="melracine" type="text" value="camille.martin">
        <b>@</b>
        <input name="meldomaine" type="text" value="example.org">
        <a href="#valider"><img name="imgval" alt="Valider" src="${source('b_valider_of.gif')}"></a>
      </td></tr></table><output></output>
    </form>`,
  message: mailDetail('12/06/2026 09:14', 'Affectation pour la rentrée 2026', 'Division des personnels enseignants', [
    '<span style="color: red; font-weight: bold;">ATTENTION : ce message concerne exclusivement les personnels titulaires.</span>',
    'Madame,',
    'Votre affectation pour la rentrée 2026 est désormais consultable dans l’onglet <b>Affectations</b> de votre dossier.',
    'Bien cordialement,',
    'La division des personnels enseignants'
  ]),
  formation: mailDetail('04/06/2026 16:02', 'Réunion de préparation de la rentrée', 'Secrétariat du Collège des Alizés', [
    'Madame,',
    'La réunion de préparation de la rentrée aura lieu mercredi après-midi en salle des professeurs.',
    'Le secrétariat'
  ]),
  ecrire: `<form name="f_message">
    <table width="650" role="presentation"><tr>
      <td class="sousMenuCourrier">Choix du thème <select name="codeThemeEnCours"><option>Carrière</option></select></td>
      <td align="right" nowrap><a href="#valider">${picture('Envoyer', 'e_envoyer.gif', 'Envoyer le message')}</a>&nbsp;
        <a href="#courrier">${picture('Annuler', 'e_annuler.gif', 'Retour à la liste des messages')}</a></td>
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
    <table width="100%" role="presentation"><tr><td>${picture('Archives', 'archive.gif')}</td>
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
      <a href="#valider">${picture('Rechercher', 'loupe2.gif', '')} Lancer la recherche</a><output></output>
    </form>
    <form name="f_message_tri"><table class="stripe" width="100%">
      <tr><th></th>${['Sujet', 'Date', 'Thème', 'Émetteur', 'Destinataire'].map((title, index) =>
        `<th scope="col">${title}
          ${index ? `<a href="#archives">${picture('ASC', 'tri_ASC_off.gif')}</a>` : picture('ASC', 'tri_ASC_on.gif')}
          <a href="#archives">${picture('DESC', 'tri_DESC_off.gif')}</a></th>`).join('')}<th></th></tr>
      <tr><td></td><td><a href="#message">Affectation pour la rentrée</a></td><td>12/06/2026</td><td>Carrière</td>
        <td>Secrétariat</td><td><a href="#message">${picture('Afficher les détails du message', 'loupe2.gif')}</a></td></tr>
      <tr><td>${picture('Au moins une pièce est jointe au message', 'trombone.gif')}</td><td><a href="#message">Stages prévus mais non affichés</a></td>
        <td>30/09/2025</td><td>Formation</td><td>Secrétariat</td><td><a href="#message">${picture('Afficher les détails du message', 'loupe2.gif')}</a></td></tr>
    </table></form>`,
  services: `<p class="service">Services de gestion de votre carrière</p><table width="100%" cellspacing="5" cellpadding="0" role="presentation" class="corpsService">
    <tr><td colspan="2">&nbsp;</td></tr>
    <tr><td width="30"><img alt="" width="23" height="25" src="${source('fleche.jpg')}"></td><td><a href="#siam">SIAM</a> – Demandes de mutation</td></tr>
    <tr><td></td><td><a href="#guides">Consulter le guide des mutations</a></td></tr>
    <tr><td colspan="2">&nbsp;</td></tr>
    <tr><td width="30"><img alt="" width="23" height="25" src="${source('fleche.jpg')}"></td><td><form><label for="promotion">Campagne de promotion</label>
      <select name="promotion" id="promotion"><option>Hors classe</option><option>Classe exceptionnelle</option></select>
      <input type="submit" value="OK"> <output></output></form></td></tr></table>`,
  guides: '<p>Choisissez une rubrique pour retrouver les informations sur votre carrière.</p><a href="#aide">Aide à la navigation</a>',
  siam: '<h2>SIAM</h2><p>Les demandes de mutation sont désactivées dans la démonstration.</p><a href="#services">Retour aux services</a>',
  aide: '<h1>Aide</h1><p>Utilisez le logo I-Prof pour revenir à l’accueil.</p>',
  quitter: '<h1>Fin de la démonstration</h1><a href="#accueil">Recommencer</a>'
}

const inboxMessages = [
  ['message', 'Affectation pour la rentrée 2026', '12/06/2026 09:14'],
  ['formation', 'Réunion de préparation de la rentrée', '04/06/2026 16:02'],
  ['message', 'RE : Changement d’adresse', '02/10/2025 08:47'],
  ['message', 'Campagne de promotion : ouverture du serveur', '18/03/2025 10:30'],
  ['message', 'Avancement d’échelon', '15/01/2025 14:05'],
  ['message', 'Rappel - Pensez à compléter votre curriculum vitae avant la campag ... ', '03/12/2024 18:22']
] as const

function inbox(page: string) {
  const themes = ['Affectation', 'Autres thèmes', 'Carrière', 'Gestion collective', 'Tous']
  const rows = page === 'courrier'
    ? inboxMessages.map(([href, subject, date], index) => {
        const style = index ? 'texte' : 'texteBold'
        return `<tr bgcolor="${index % 2 ? '#F0F0FF' : '#FFFFFF'}" data-theme="Carrière"><td>&nbsp;</td><td align="left"><a href="#${href}" style="font-weight: normal; text-decoration: underline"><span class="${style}Souligne">${subject}</span></a></td><td class="${style}" align="right">${date}</td></tr>`
      }).join('')
    : '<tr><td colspan="3">Aucun message dans ce dossier.</td></tr>'
  return `<table border="0" cellspacing="0" cellpadding="0" role="presentation" width="650px"><form name="f_message"></form><tr>
    ${mailbar(`<td class="sousMenuCourrier" nowrap><b>Choix du thème :&nbsp;</b><select id="folder" name="codeThemeEnCours">${themes.map(theme => `<option${theme === 'Carrière' ? ' selected' : ''}>${theme}</option>`).join('')}</select></td>
      <td align="right" nowrap>
        <a href="#courrier">${picture('Reçus', 'bc_recus.gif', 'Dossier messages reçus')}</a> &nbsp;
        <a href="#ecrire">${picture('Écrire', 'bc_ecrire.gif', 'Ecrire un message')}</a> &nbsp;
        <a href="#envoyes">${picture('Envoyés', 'bc_envoyes.gif', 'Dossier messages envoyés')}</a> &nbsp;
        <a href="#archives">${picture('Archives', 'archive.gif', 'Messages archivés')}</a></td>`)}</tr>
    ${page === 'courrier'
      ? `<tr><td colspan="3" bgcolor="#CCCCFF" class="infoMessages" nowrap>
      <table class="infoMessages" width="100%" bgcolor="#CCCCFF" border="0" cellspacing="0" cellpadding="2" role="presentation">
        <tr><td colspan="3"><b>Informations boite aux lettres :</b></td></tr>
        <tr><td width="5%">&nbsp;</td><td width="25%"><b>Autres thèmes</b></td><td> : 2 messages non lus </td></tr>
        <tr><td width="5%">&nbsp;</td><td width="25%"><b>Carrière</b></td><td> : 1 messages non lus </td></tr>
      </table>
    </td></tr>
    <tr><td colspan="3" bgcolor="#F0F0FF"><img alt="" src="${source('vide.gif')}" height="5"></td></tr>`
      : ''}
    <tr><td colspan="3" height="22px" width="100%" bgcolor="#CCCCFF" class="infoMessages" nowrap><b> Courrier carrière ${page === 'envoyes' ? 'émis' : 'reçu'} : </b></td></tr>
    <tr><td colspan="3"><table width="100%" border="0" cellspacing="0" cellpadding="2" role="presentation">
      ${rows}
      <tr><td colspan="3" bgcolor="#CCCCFF"><img alt="" src="${source('vide.gif')}" height="1"></td></tr>
    </table></td></tr></table>`
}

const dossierTabs = [
  ['dossier', 'Synthèse', 'Dossier_Synthese'],
  ['perso', 'Données personnelles', 'Dossier_Perso'],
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

function introduction(title: string, paragraphs: string[]) {
  return `<table width="590" border="1" bordercolor="#CFCFFF" cellspacing="0" cellpadding="0" role="presentation"><tr><td class="cellule">
    <table border="0" cellspacing="0" cellpadding="5" role="presentation">
      <tr valign="top" bgcolor="#CFCFFF"><td class="cellule" valign="middle" align="center"><font color="#0000AA"><b><i>${title}</i></b></font></td></tr>
      ${paragraphs.map(text => `<tr><td class="cellule" align="left"> ${text} </td></tr>`).join('')}
    </table>
  </td></tr></table>`
}

// The footer V4 puts under each CV list.
function cvFooter(href: string, width: string, legend = '') {
  return `<table width="${width}" border="0" cellspacing="0" cellpadding="0" role="presentation"><tr>
    <td class="cellule" height="100%" width="100%"><hr color="#6666FF">
      <font size="1"> &nbsp;Pour supprimer une ligne, cliquez sur l’icône&nbsp; <img alt="Supprimer la référence" width="14" height="14" border="0" src="${source('pb_supprimer_of.gif')}"> . </font>${legend}</td>
    <td class="cellule" bgcolor="#FFFFFF" align="right"><a href="#${href}">${picture('Ajouter', 'b_ajouter_of.gif')}</a></td>
    <td valign="top"><hr width="10px" color="#6666FF"></td>
  </tr></table>`
}

function nothing(href: string) {
  return `<table width="641" border="0" cellspacing="0" cellpadding="0" role="presentation">
    <tr><td class="infoMessagesBlc" align="center"><br><b>Aucun enregistrement.</b></td></tr>
    <tr><td class="cellule"></td></tr>
    <tr><td class="cellule">${cvFooter(href, '100%')}</td></tr>
  </table>`
}

function curriculum(tab: string) {
  const remove = `<table role="presentation"><tr><td class="cellule"><a href="#retirer">${picture('Supprimer la référence', 'pb_supprimer_of.gif')}</a></td></tr></table>`
  const add = (href: string) => `<table width="641" role="presentation"><tr><td>Compléter le CV</td><td><a href="#${href}">${picture('Ajouter', 'b_ajouter_of.gif')}</a></td></tr></table>`
  const content: Record<string, string> = {
    diplomes: `<table width="900" border="0" cellspacing="0" cellpadding="0" role="presentation">
      <tr><td width="100%" class="cellule" bgcolor="#CFCFFF" colspan="6"><font color="#0000AA"><b>Diplômes</b></font></td></tr>
      <tr><td class="cellule"><table border="0" cellspacing="0" cellpadding="5" role="presentation">
        <tr valign="top" bgcolor="#0000AA"><td class="cellule" width="15">&nbsp;</td>${[['Type', 100], ['Spécialité', 125], ['Diplôme', 150], ['Libellé', 200], ['Année', 30], ['Organisme', 100], ['Enregistré', 15]].map(([name, width]) =>
          `<td class="cellule" valign="middle" align="center" width="${width}"><font color="#FFFFFF">${name}</font></td>`).join('')}<td class="cellule" width="30">&nbsp;</td></tr>
        ${diplomas.map(([type, specialty, diploma, title, year, school], index) => {
          const color = index % 2 ? '#F0F0FF' : '#FFFFFF'
          const cell = (value: string) => `<td class="cellule" align="left" bgcolor="${color}">${value}&nbsp;</td>`
          return `<tr bgcolor="${color}"><td align="left" nowrap> &nbsp; </td>
            <td class="cellule" align="left" bgcolor="${color}">${picture('type de formation', 'formationI.gif')}&nbsp; ${type}</td>${cell(specialty)}${cell(diploma)}
            <td class="cellule" align="left" bgcolor="${color}"><table role="presentation"><tr><td class="cellule"><a href="#ajout-diplome">${title}</a></td></tr></table></td>
            ${cell(year)}${cell(school)}<td class="cellule" align="center">&nbsp;</td><td class="cellule">${remove}</td></tr>`
        }).join('')}
      </table></td></tr>
      <tr><td class="cellule">${cvFooter('ajout-diplome', '100%', `<br><font size="1"> Type de formation : ${picture('type de formation', 'formationI.gif')} initiale, ${picture('type de formation', 'formationC.gif')} continue. </font> &nbsp; `)}<br></td></tr>
    </table><table width="900" border="0" cellspacing="0" cellpadding="0" role="presentation">
      <tr><td width="100%" class="cellule" bgcolor="#CFCFFF" colspan="6"><font color="#0000AA"><b>Titres et Habilitations</b></font></td></tr>
      <tr><td class="infoMessagesBlc" align="center"><br><b>Aucun enregistrement.</b></td></tr>
    </table>`,
    formations: `<table width="700px" role="presentation">
      <tr><td class="cellule" colspan="6" bgcolor="#CFCFFF">Formations suivies de courte durée</td></tr>
      <tr bgcolor="#FFFFDD"><td></td><td>Numérique éducatif</td><td>Construire un parcours interactif</td><td>6 heures</td><td>2025/2026</td><td>${remove}</td></tr>
      <tr bgcolor="#FFFFFF"><td></td><td>Langues vivantes</td><td>Préparer la certification en anglais</td><td>2 jours</td><td>2024/2025</td><td>${remove}</td></tr></table>${add('ajout-formation')}`,
    activites: nothing('ajout-activite'),
    personnel: `<table border="0" cellspacing="0" cellpadding="5" bgcolor="#FFFFFF" width="630px" role="presentation">
      <tr valign="top" bgcolor="#0000AA"><td class="cellule" width="100%" align="center" valign="middle" colspan="2"><font color="#FFFFFF">Indiquez vos activités sportives, culturelles, associatives...</font></td></tr>
      ${['Depuis 2018 : Animation d’un club de jeux de société', 'Depuis 2021 : Course à pied'].map(activity => `<tr bgcolor="#FFFFFF">
        <td class="cellule"><table role="presentation"><tr><td class="cellule"> &nbsp;<a href="#ajout-personnel">${activity}</a><br></td></tr></table></td>
        <td class="cellule" height="25px" align="right" valign="middle">${remove}</td></tr>`).join('')}
    </table><table width="630px" border="0" cellspacing="0" cellpadding="0" role="presentation"><tr>
      <td class="cellule" valign="top" height="100%" width="86%"><hr color="#6666FF"><font size="1">&nbsp;Pour modifier une ligne, cliquez sur le titre.</font><br>
        <font size="1">&nbsp;Pour supprimer une ligne, cliquez sur l’icône&nbsp;<img alt="Supprimer la référence" width="14" height="14" border="0" src="${source('pb_supprimer_of.gif')}">.</font></td>
      <td class="cellule" valign="top" bgcolor="#FFFFFF" align="right"><a href="#ajout-personnel">${picture('Ajouter', 'b_ajouter_of.gif')}</a></td>
    </tr></table>`,
    distinctions: nothing('ajout-distinction'),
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
      <tr><td colspan="2"><a href="#imprimer">${picture('Editer au format pdf', 'b_imprimerTel.gif')}</a></td></tr>
    </table>`
  }
  return tabs(cvTabs, tab) + (content[tab] ?? introduction('Cliquez sur l’un des onglets pour accéder à une rubrique de votre CV', [
    'Afin de mieux faire connaître vos aptitudes, vos goûts et vos compétences, vous pouvez, si vous le désirez, saisir des informations qui ne sont pas encore dans votre dossier.',
    'La saisie des données qualitatives de votre curriculum vitae ainsi que leur mise à jour sont laissées à votre libre appréciation.',
    'Ces informations seront consultables par votre gestionnaire ainsi que par les corps d’inspection. Vous pourrez également communiquer votre curriculum vitae lors d’opérations de promotions ultérieures.',
    'Conformément à la loi ‘informatique et libertés’ du 6 janvier 1978, vous bénéficiez d’un droit d’accès et de rectification aux informations qui vous concernent. Si vous souhaitez exercer ce droit et obtenir communication des informations vous concernant, veuillez vous adresser à votre gestionnaire.'
  ])) + '<output></output>'
}

const diplomas = [
  ['Diplôme universitaire', 'Mathématiques', 'Master', 'Master métiers de l’enseignement', '2019', 'Université des Alizés'],
  ['Diplôme universitaire', 'Mathématiques', 'Licence', 'Licence mention mathématiques', '2017', 'Université des Alizés'],
  ['Diplôme universitaire', 'Série générale', 'Baccalauréat général', 'Baccalauréat général', '2014', '']
] as const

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
  return `<table bgcolor="#6666FF" width="100%" cellspacing="0" cellpadding="0" role="presentation"><tr>${items.map(([id, title, name]) => {
    const active = tab === id
    const img = `<img name="o_${id}" alt="${title}" width="100" height="34" src="${source(`o_${name}_${active ? 'a' : 'i'}.gif`)}">`
    return `<td>${active ? img : `<a href="#${id}">${img}</a>`}</td>`
  }).join('')}<td width="100%"></td></tr></table>`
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
        <tr><td nowrap bgcolor="#EEEEFF" valign="top" align="left"><b> Promotion d’échelon : </b></td>
          <td width="100%" bgcolor="#EEEEFF" valign="top" align="left"><ul><li>7<sup>ème</sup> échelon le 01/09/2027 (ancienneté) </li></ul></td>
        </tr></table></td></tr>
      <tr><td align="right"><form><a href="#imprimer">${picture('Imprimer', 'impression_grand_bouton.jpg')}</a></form></td></tr>
    </table>`,
    'autres-affectations': `<table width="100%" border="0" cellspacing="10" cellpadding="0" class="info2" role="presentation">
      <tr><td><b>Vous pouvez demander votre affectation :</b></td></tr>
      <tr><td> • sur un <a class="lienInfo" href="#guides">poste spécifique</a> (CPGE, sections internationales...)<br><br> • dans l’<a class="lienInfo" href="#guides">enseignement supérieur</a><br><br> • en <a class="lienInfo" href="#guides">Nouvelle Calédonie et dans les territoires d’outre mer</a><br><br> • en <a class="lienInfo" href="#guides">détachement pour enseigner à l’étranger</a></td></tr>
    </table>`,
    'autres-parcours': links('Faire évoluer son parcours professionnel', ['les possibilités de détachement', 'les concours internes', 'les dispositifs de formation']),
    // V4 puts these links in a single-row table, with a leading <br>.
    'cessation': `<table role="presentation" width="100%" border="0" cellspacing="10" cellpadding="0" class="info2"><tr><td>
      <br> • la <a class="lienInfo" href="#guides">disponibilité</a><br><br>
      • la <a class="lienInfo" href="#guides">démission</a><br><br>
      • la <a class="lienInfo" href="#guides">retraite</a></td></tr></table>`
  }
  return tabs(perspectiveTabs, tab) + (content[tab] ?? introduction('Cliquez sur l’un des onglets pour accéder à une rubrique de vos perspectives de carrière.', [
    'Afin de mieux faire connaître vos perspectives d’évolution de votre carrière, vous pouvez, si vous le désirez, visualiser les différents choix qui vous sont accessibles.'
  ]))
}

// V4's own buttons under the dossier panels.
function dossierActions(question = true) {
  return `<table height="100%" border="0" align="right" role="presentation"><tr width="100%" valign="top"><td align="right">
    <table border="0" role="presentation"><tr valign="top">
      ${question ? `<td align="right"><a href="#ecrire">${picture('Poser une question', 'b_question_of.gif')}</a></td>` : ''}
      <td align="right"><a href="#imprimer">${picture('imprimer', 'impression_grand_bouton.jpg')}</a></td>
    </tr></table>
  </td></tr></table>`
}

function dossier(tab: string) {
  function box(title: string, value: string) {
    return `<table width="100%" border="1" cellpadding="3">
      <tr><th bgcolor="#CCCCFF" height="20px">${title}</th></tr>
      <tr><td valign="top">${value}</td></tr>
    </table>`
  }
  const identity = box('Vous êtes... ', 'Mme&nbsp; <font size="1mm"><font size="3mm">C</font>AMILLE&nbsp; </font>MARTIN,<br> Né(e)&nbsp; le 14/03/1992. <br>Numen : 00X0000000ABC')
  const address = box('Votre adresse... ', '12&nbsp;&nbsp;rue&nbsp;DES ALIZÉS<br>76000&nbsp;ROUEN<br> Tél : 02.00.00.00.00<br>Mail professionnel : camille.martin@example.org<br>Mail de notification : camille.martin@example.org')
  const situation = [
    ['Statut', 'Fonctionnaire de l’ Education Nationale', '01/09/2019'],
    ['Corps', 'professeur certifié', '01/09/2019'],
    ['Grade', 'professeur certifié de classe normale', '01/09/2019'],
    ['Echelon ', '06', '01/09/2024'],
    ['Discipline de recrutement', 'mathématiques', '01/09/2019'],
    ['Position', 'en activité', '01/09/2019'],
    ['Modalité service', 'travail à temps plein', '01/09/2019']
  ]
  const steps = [
    ['<b>6ème&nbsp;échelon </b>', 'Accès par ancienneté', '01/09/2024'],
    ['5ème&nbsp;échelon ', 'Accès par ancienneté', '01/09/2022'],
    ['4ème&nbsp;échelon ', 'Accès par ancienneté', '01/09/2020'],
    ['3ème&nbsp;échelon ', 'Accès par 1ère nomination ou classement', '01/09/2019']
  ]
  const postings = [
    ['Depuis le 01/09/2019', '', 'Collège des Alizés Rouen', 'Rattachement administratif'],
    ['Du 01/09/2026 au 31/08/2027', '18 h - enseignement (mathématiques)', 'Collège des Alizés Rouen', 'Affectation à titre définitif'],
    ['Du 01/09/2025 au 31/08/2026', '4 h - enseignement (mathématiques) (Secondaire)', 'Lycée des Falaises Rouen', 'Affectation à l’année']
  ]
  const seniority = (bold: boolean, color: string, label: string, value: string, grade = false) => {
    const text = (value: string) => bold ? `<b>${value}</b>` : value
    return `<tr><td width="2%" bgcolor="${color}">&nbsp;</td>${grade ? `<td width="3%" bgcolor="${color}">&nbsp;</td><td width="69%" align="left" bgcolor="${color}">` : `<td width="68%" colspan="2" align="left" bgcolor="${color}">`}${text(label)}</td><td width="30%" align="right" bgcolor="${color}">${text(value)}</td></tr>`
  }
  const details: Record<string, string> = {
    dossier: `<table width="100%" height="100%" cellspacing="0" cellpadding="0" border="0" role="presentation"><tr>
      <td width="50%" valign="top">
        ${identity}${address}
        ${box('Vos affectations... ', 'Vous êtes rattaché(e) administrativement à:&nbsp; Collège des Alizés Rouen<br><br>Vous êtes affecté(e) à titre définitif:&nbsp; Collège des Alizés Rouen<br><br>')}
      </td><td width="50%" valign="top">
        <table width="100%" border="1" cellpadding="0"><tr><td width="100%">
          <table width="100%" border="0" bgcolor="#CCCCFF" cellspacing="0" cellpadding="3" role="presentation"><tr><th height="20px" width="80%">Votre situation administrative...</th><td height="20px" width="20%" align="center">Depuis</td></tr></table>
        </td></tr><tr><td>
          <table width="100%" border="0" bgcolor="#FFFFFF" cellpadding="2" role="presentation">${situation.map(([name, value, since]) => `<tr><td valign="top">${name}</td><td valign="top">${value}</td><td align="right" valign="top">${since}</td></tr>`).join('')}</table>
        </td></tr></table><br>
        <form name="imprimer"><a href="#imprimer"><img alt="imprimer" border="0" src="${source('impression_grand_bouton.jpg')}" align="right" width="59" height="32"></a></form>
      </td>
    </tr></table>`,
    perso: `<table width="100%" cellspacing="0" cellpadding="0" border="0" role="presentation"><tr><td width="50%" valign="top">${identity}${address}</td><td width="50%" valign="top">
      ${box('Signaler un changement... ', `Vous pouvez signaler un changement de situation à votre gestionnaire.<br><br><a href="#ecrire">${picture('Poser une question', 'b_question_of.gif')}</a>`)}</td></tr></table>`,
    carriere: `<div id="debut"><table bgcolor="green" width="100%" border="0" cellspacing="0" cellpadding="5" role="presentation"><tr>
        <td width="3%" bgcolor="#330099">&nbsp;</td><td width="86%" align="center" bgcolor="#330099"><b><font color="#FFFFFF">Corps/Grades/Echelons</font></b></td><td width="14%" align="center" bgcolor="#330099"><font color="#FFFFFF">Depuis le</font></td>
      </tr></table>
      <table role="presentation"><tr><td width="100%" bgcolor="#FFFFFF"><font size="1">Cliquez sur les triangles <img src="${source('triangle_droite.gif')}" width="12" height="12" alt="triangle droite"><img src="${source('triangle_bas.gif')}" width="12" height="12" alt="triangle bas"> pour afficher / masquer les grades de chaque corps ou les échelons de chaque grade </font></td></tr></table></div>
      <div id="ligne-1"><table width="100%" border="0" cellspacing="0" cellpadding="2" bgcolor="#CCCCFF" role="presentation"><tr valign="top">
        <td width="3%"><a href="#carriere"><img src="${source('triangle_bas.gif')}" border="0" width="12" height="12" alt="Afficher/masquer les grades"></a></td>
        <td width="86%"><b>Corps actuel: professeur certifié</b><br>Accès par concours externe<br>Discipline de recrutement: mathématiques<br>Ancienneté de corps: 07&nbsp;ans&nbsp; au 01/09/2026<br>Date de stagiarisation : 01/09/2019<br>Date de titularisation : 01/09/2020</td>
        <td width="14%" align="center">01/09/2019&nbsp; </td>
      </tr></table></div>
      <div id="ligne-1-1"><table width="100%" border="0" cellspacing="0" cellpadding="2" role="presentation"><tr valign="top" bgcolor="#FFFFFF">
        <td width="5%"><div align="right"><a href="#carriere"><img src="${source('triangle_bas.gif')}" border="0" width="12" height="12" alt="Afficher/masquer les échelons"></a></div></td>
        <td width="2%" bgcolor="#FFFFDD"><b>.</b></td><td width="81%" bgcolor="#FFFFDD"><b>Grade actuel: professeur certifié de classe normale</b><br>&nbsp;&nbsp;&nbsp;Accès par concours externe<br>&nbsp;&nbsp;&nbsp;Ancienneté de grade: 07&nbsp;ans&nbsp; au 01/09/2026</td>
        <td width="12%" align="center" bgcolor="#FFFFDD">01/09/2019</td>
      </tr></table></div>
      <div id="ligne-1-1-1"><table width="100%" border="0" cellspacing="0" cellpadding="2" role="presentation">${steps.map(([step, access, since], index) => {
        const color = index ? '#FFFFF6' : '#FFFFFF'
        return `<tr><td width="9%">&nbsp; </td><td bgcolor="${color}" width="2%"><b>.</b></td><td bgcolor="${color}" width="15%">${step}</td><td bgcolor="${color}" width="62%">${access}</td><td width="12%" align="center" bgcolor="${color}">${since}</td></tr>`
      }).join('')}</table></div>
      <div id="ligne-2">${dossierActions()}</div>`,
    affectation: `<div id="debut"><table width="100%" class="toto2" border="0" cellspacing="0" cellpadding="5" role="presentation"><tr><td align="center"> Affectations et détachements </td></tr></table>
      <table width="100%" role="presentation"><tr><td><table role="presentation"><tr><td valign="top" width="100%" bgcolor="#FFFFFF"><font size="2pt"> Cliquez sur les triangles <img src="${source('triangle_droite.gif')}" width="12" height="12" alt="triangle droite">
        <img src="${source('triangle_bas.gif')}" width="12" height="12" alt="triangle bas"> pour afficher / masquer les affectations<br>[P]=Affectation Principale, [S]=Affectation secondaire </font></td></tr></table></td>
        <td align="right">${dossierActions()}</td></tr></table></div><br>
      <div id="ligne-0"><table width="100%" border="0" cellspacing="5" cellpadding="2" class="affectation2" role="presentation"><tr valign="top">
        <td width="15px"><a href="#affectation" id="lien-pro-0"><img src="${source('triangle_bas.gif')}" border="0" width="10" height="10"></a></td>
        <td><b> Depuis le 01/09/2019 </b><br>
          <div id="pro-0"><table width="100%" class="affectation-ProTable" role="presentation"><tr><td><table class="affectation-Pro" cellspacing="0" cellpadding="5" role="presentation">
            ${postings.map(cells => `<tr>${cells.map((cell, index) => `<td valign="top"${index % 3 ? '' : ' width="150px"'}> ${cell} </td>`).join('')}</tr>`).join('')}
          </table></td></tr></table></div>
          <span class="sstitreAff1">Collège des Alizés Rouen </span><br>
          <a href="#affectation" id="lien-occ-0"><img src="${source('triangle_droite.gif')}" border="0" width="10" height="10"></a> Affectation à titre définitif
        </td></tr></table></div><br>
      <div class="titreAff"> HISTORIQUES </div>
      <div id="ligne-1"><table width="100%" border="0" cellspacing="5" cellpadding="2" class="affectation1" role="presentation"><tr valign="top">
        <td width="15px"></td>
        <td><b> Du 01/09/2018 au 31/08/2019 </b><br><span class="sstitreAff1">Collège Jean Moulin Le Havre </span><br>Affectation en qualité de stagiaire</td>
      </tr></table></div>`,
    anciennete: `<table width="100%" border="0" cellspacing="0" cellpadding="5" role="presentation">
        <tr><td width="70%" colspan="3" align="left" bgcolor="#330099"><font size="4" color="#FFFFFF"><b>Anciennetés</b></font></td><td width="30%" align="right" bgcolor="#330099"><font color="#FFFFFF">au 01/09/2026</font></td></tr>
        ${seniority(true, '#CCCCFF', 'Ancienneté dans le corps&nbsp;professeur certifié', '7&nbsp;ans&nbsp;')}
        ${seniority(true, '#FFFFFF', 'Ancienneté dans le grade professeur certifié de classe normale', '7&nbsp;ans&nbsp;', true)}
      </table>${dossierActions()}`,
    rapports: '<text><center><b>Ce service n’est pas activé.</b></center></text>',
    droits: `<table width="100%" bgcolor="#330099" role="presentation"><tr><td align="center"><b><font color="#FFFFFF">Bénéficiaires de l’obligation d’emploi</font></b></td></tr></table>
      <table width="100%" bgcolor="#FFFFFF" role="presentation">
        <tr><td width="10%"></td><td width="90%"> De nouveaux droits sont accordés à certains bénéficiaires de l’obligation d’emploi. <br>Pour disposer d’une information complète, consulter le <a href="#guides">guide I-Prof</a>
          <br>Dans le cadre de l’adaptation du poste de travail, des opérations du mouvement national ou de votre départ à la retraite, par exemple, des avantages peuvent vous être accordés (sous réserve de justificatifs).<br><br></td></tr>
        <tr><td></td><td>Votre situation connue actuellement au regard de l’obligation d’emploi est la suivante : </td></tr>
        <tr bgcolor="#AFAFFF"><td></td><td> Vous n’êtes pas bénéficiaire de l’obligation d’emploi </td></tr>
        <tr height="20"><td colspan="2"></td></tr>
        <tr><td></td><td>Pour mettre à jour votre situation, cliquez sur ce lien : <a href="#aide"><img border="0" align="middle" alt="" src="${source('modifier.jpg')}"></a></td></tr>
      </table>`
  }
  return tabs(dossierTabs, tab) + details[tab]
}

export function fixture(page: string) {
  let active = page
  let code = page === 'accueil' ? 'Presentation' : ''
  let main = Object.hasOwn(pages, page) ? pages[page] : undefined
  if (dossierTabs.some(([id]) => id === page)) {
    active = 'dossier'
    code = page === 'carriere' ? 'Dossier_Carriere_CorpsGradeEch' : dossierTabs.find(([id]) => id === page)![2]
    main = dossier(page)
  } else if (page === 'perspectives' || perspectiveTabs.some(([id]) => id === page)) {
    active = 'perspectives'
    code = perspectiveTabs.find(([id]) => id === page)?.[2] ?? 'Perspectives'
    main = perspectives(page)
  } else if (page === 'cv' || cvTabs.some(([id]) => id === page)) {
    active = 'cv'
    code = cvTabs.find(([id]) => id === page)?.[2] ?? 'Cv'
    main = curriculum(page)
  } else if (editors.has(page)) {
    const tab = editors.get(page)!
    code = cvTabs.find(([id]) => id === tab)![2] + '_MiseAJour.Nouveau'
    main = cvEditor(tab)
  } else if (page === 'message' || page === 'formation') {
    code = 'CourrierE_DetailMessage'
  } else if (page === 'ecrire' || page === 'archives') {
    code = page === 'ecrire' ? 'CourrierE_EmissionMessage' : 'CourrierE_Archive'
  } else if (page === 'courrier' || page === 'envoyes') {
    active = 'courrier'
    code = 'CourrierE'
    main = inbox(page)
  } else if (page === 'services') {
    code = 'Services'
  } else if (page === 'siam') {
    active = 'services'
  }
  main ??= pages.accueil
  return `<table width="100%" role="presentation" cellspacing="0" cellpadding="0">
    <tr><td height="1%"><table class="bandeau" width="100%" cellspacing="0" cellpadding="0" bgcolor="#6666ff" role="presentation">
      <tr>
        <td><table class="bandeau" cellspacing="0" cellpadding="0" role="presentation"><tr><td>
          <form name="bandeauTop" action="#accueil"><input type="image" name="presentation" alt="bandeau/c_top_a.jpg" width="357" height="72" src="${source('c_top_a.jpg')}"></form>
        </td></tr></table></td>
        <td class="bandeau" background="${source('c_top_b.jpg')}" width="100%" align="right" nowrap><font color="#FFFFFF">CAMILLE MARTIN<br>Professeure certifiée<br>Mathématiques</font></td>
        <td><img width="35" height="72" alt="" src="${source('c_top_c.jpg')}"></td>
        <td><table width="82px" height="72px" cellspacing="0" cellpadding="0" role="presentation">
          <tr><td><a href="#quitter">${picture('Quitter', 'b_quitter_of.jpg', 'Quitter l’application I-Prof')}</a></td></tr>
          <tr><td><a href="#aide">${picture('Aide', 'b_aide_of.jpg', 'En savoir plus')}</a></td></tr>
        </table></td>
      </tr>
    </table></td></tr>
    <tr><td height="99%"><table width="100%" role="presentation" cellspacing="0" cellpadding="0"><tr><td width="160px" valign="top" nowrap>
      <table class="bandeau" bgcolor="#6666ff" cellspacing="0" cellpadding="0" width="160px" role="presentation">
        ${sections.map(([key, label]) => {
          const file = 's_' + (key === 'courrier' ? 'CourrierE' : key)
          const image = key === active ? picture(label, file + '_on.jpg', 'dossier') : `<a class="asection" href="#${key}">${picture(label, file + '_of.jpg')}</a>`
          return `<tr height="56px"><td align="center">${image}</td></tr>`
        }).join('')}
      </table><img src="${source('logoIprofV4.jpg')}" alt="" width="160" height="30">
    </td><td valign="top" width="100%">${main}<br><img alt="" border="0" src="${source('transparent.gif')}" height="1px" width="600px"></td></tr></table></td></tr>
  </table>
  ${code ? `<table border="0" bgcolor="#EEEEFF" role="presentation"><tr><td><font size="1mm" color="black">Code page : ${code}.${code === 'Presentation' ? ' Version IPROF 41.100.0.1' : ''}</font></td></tr></table>` : ''}
  <center><p>Accessibilité du site : Non conforme</p></center>`
}
