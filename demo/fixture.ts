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
  'g_retour_l.jpg': graphics['g_retour_l.gif'],
  's_guides_on.jpg': graphics['s_guides_of.jpg'],
  'o_perspectives_cessation_a.gif': graphics['o_perspectives_cessation_i.gif'],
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

// V4 uses separate artwork for the hover state, including the little
// turquoise ball. Keep the original src for the extension's image matching.
export function rollover(src: string) {
  const file = src.slice(src.lastIndexOf('/') + 1)
  const hover = file.replace(/_of\./i, '_ov.').replace(/_i\.gif$/i, '_s.gif')
  return hover !== file && images[hover.toLowerCase()] ? source(hover) : undefined
}

function picture(label: string, file: string, alt = label) {
  return `<img alt="${alt}" src="${source(file)}" border="0">`
}

function mailbar(actions: string) {
  return `<td valign="top"><img alt="" width="15" height="50" src="${source('o_bord_gauche.jpg')}"></td><td valign="top" width="100%">
    <table width="100%" height="36px" bgcolor="#6666FF" border="0" cellspacing="0" cellpadding="0" role="presentation"><tr>${actions}</tr></table>
    </td><td nowrap valign="top"><img alt="" width="30" height="36" src="${source('o_bord_droit.jpg')}"></td>`
}

const inboxMessages = [{
  id: 'message',
  date: '12/06/2026 09:14',
  subject: 'Affectation pour la rentrée 2026',
  sender: 'Division des personnels enseignants',
  paragraphs: [
    '<span style="color: red; font-weight: bold;">ATTENTION : ce message concerne exclusivement les personnels titulaires.</span>',
    'Madame,',
    'Votre affectation pour la rentrée 2026 est désormais consultable dans l’onglet <b>Affectations</b> de votre dossier.',
    'Bien cordialement,',
    'La division des personnels enseignants'
  ]
}, {
  id: 'formation',
  date: '04/06/2026 16:02',
  subject: 'Réunion de préparation de la rentrée',
  sender: 'Secrétariat du Collège des Alizés',
  paragraphs: [
    'Madame,',
    'La réunion de préparation de la rentrée aura lieu mercredi après-midi en salle des professeurs.',
    'Le secrétariat'
  ]
}, {
  id: 'adresse',
  date: '02/10/2025 08:47',
  subject: 'RE : Changement d’adresse',
  sender: 'Votre gestionnaire',
  paragraphs: ['Madame,', 'Votre nouvelle adresse figure désormais dans votre dossier administratif.']
}, {
  id: 'promotion',
  date: '18/03/2025 10:30',
  subject: 'Campagne de promotion : ouverture du serveur',
  sender: 'Division des personnels enseignants',
  paragraphs: ['La campagne de promotion est ouverte. Vous pouvez consulter les informations dans la rubrique Vos Services.']
}, {
  id: 'echelon',
  date: '15/01/2025 14:05',
  subject: 'Avancement d’échelon',
  sender: 'Votre gestionnaire',
  paragraphs: ['Votre avancement au sixième échelon est enregistré. Retrouvez le détail dans Votre Dossier, onglet Carrière.']
}, {
  id: 'rappel-cv',
  date: '03/12/2024 18:22',
  subject: 'Rappel - Pensez à compléter votre curriculum vitae avant la campagne de promotion',
  sender: 'Division des personnels enseignants',
  paragraphs: ['Pensez à vérifier vos diplômes, vos formations et vos activités dans Votre Curriculum Vitae.']
}]
type Mail = typeof inboxMessages[number]

function replyRoute(id: string) {
  return id === 'message' ? 'repondre' : 'repondre-' + id
}

function messageRows(paragraphs: string[]) {
  return paragraphs.map(text => `<tr><td>${text}</td></tr><tr><td></td></tr>`).join('')
}

function messageBody(paragraphs: string[]) {
  return `<table style="width: 95%; font-size: 13px; text-align: justify;" role="presentation">${messageRows(paragraphs)}</table>`
}

function mailDetail({ id, date, subject, sender, paragraphs }: Mail) {
  const field = (name: string, value: string) => `<tr><td class="infoMessages"><b>${name}&nbsp;: </b>${value}</td></tr>`
  return `<table width="650px" border="0" cellspacing="0" cellpadding="0" role="presentation"><form name="f_message"></form><tr>
    ${mailbar(`<td align="right" nowrap>&nbsp; <a href="#${replyRoute(id)}">${picture('Répondre au message', 'g_repondre.gif')}</a>&nbsp;
      <a href="#courrier">${picture('Retour à la liste des messages', 'g_retour_l.gif')}</a>&nbsp;
      <a href="#imprimer">${picture('Imprimer le détail du message', 'g_imprimer.gif')}</a></td>`)}</tr>
    <tr><td colspan="3"><table width="100%" border="0" cellspacing="0" cellpadding="2" role="presentation">
      ${field('Date', date)}${field('Objet', subject)}${field('Theme', 'Carrière')}${field('Emetteur', sender)}${field('Récepteur(s)', 'Camille Martin')}
      <tr><td><pre>${messageBody(paragraphs)}</pre>
        <font color="white">[0000000]</font></td></tr>
    </table></td></tr></table>`
}

function quote(date: string, subject: string, body: string) {
  return `<table width="100%" border="0" cellspacing="0" cellpadding="2" role="presentation">
    <tr><td class="infoMessages" colspan="2"><b>En réponse au message du :&nbsp;</b>${date}</td></tr>
    <tr><td class="infoMessages" colspan="2"><b>Objet :&nbsp;</b>${subject}</td></tr>
    <tr><td colspan="2"><pre>${body}</pre></td></tr>
  </table>`
}

function composeMail(reply?: Mail) {
  const toolbar = `<td class="sousMenuCourrier" nowrap><b>Choix du thème :&nbsp;</b>
      ${reply ? '<b>Carrière</b>' : '<select name="codeThemeEnCours"><option>Carrière</option></select>'}</td>
    <td nowrap><a href="#valider">${picture('Envoyer', 'e_envoyer.gif', 'Envoyer le message')}</a>&nbsp;
      <a href="#courrier">${picture('Annuler', 'e_annuler.gif', 'Retour à la liste des messages')}</a></td>`
  const body = reply?.id === 'adresse'
    ? `<pre>${reply.paragraphs.join('\n')}</pre><br>${quote('01/10/2025 14:15', 'Changement d’adresse', 'Bonjour, pouvez-vous me confirmer la mise à jour de mon adresse ?')}`
    : reply && messageBody(reply.paragraphs)
  const fields = `<table width="${reply ? '100%' : '650'}" border="0" cellspacing="0" cellpadding="2" role="presentation">
    <tr><td align="right" class="texteBold">Objet</td><td align="left"><input name="sujet" type="text" size="76" value="${reply ? 'RE : ' + reply.subject : ''}"></td></tr>
    <tr><td colspan="2">&nbsp;</td></tr>
    <tr><td align="right" class="texteBold">Message</td><td align="left"><textarea name="corps" rows="10" cols="57"></textarea></td></tr>
    <tr><td colspan="2">&nbsp;</td></tr>
    ${reply && body
      ? `<tr><td colspan="2">${quote(reply.date, reply.subject, body)}</td></tr>
      <tr><td colspan="2" bgcolor="#CCCCFF"><img alt="" src="${source('vide.gif')}" height="1"></td></tr>`
      : ''}
    <tr><td></td><td class="info" valign="bottom">Vous pouvez joindre des documents (taille max : 5,24 Mo):</td></tr>
    <tr><td></td><td><input type="file" name="pieceJointe" size="45">
      <input type="button" name="ajoutPj" value="Ajouter" title="Ajouter une pièce jointe au message"></td></tr>
  </table>`
  // A malformed hidden field on some V4 replies renders another copy of
  // the HTML message before the toolbar. Exercise it with one synthetic mail.
  const repeated = reply?.id === 'formation'
    ? `<tr><td valign="top"><table width="100%" role="presentation">${messageRows(reply.paragraphs)}</table>"/&gt;</td></tr>`
    : ''
  const content = reply
    ? `<table width="100%" border="0" cellspacing="0" cellpadding="0" role="presentation">
        ${repeated}<tr>${mailbar(toolbar)}</tr><tr><td colspan="3">${fields}</td></tr>
      </table>`
    : `<table width="650" role="presentation"><tr>${toolbar}</tr></table>${fields}`
  return `<form name="f_message">${content}<output></output></form>`
}

function archiveHeader(back: string) {
  return `<table width="100%" role="presentation"><tr><td>${picture('Archives', 'archive.gif')}</td>
      <td><font size="3">Archives de votre messagerie</font></td>
      <td width="100%" align="right"><a href="#${back}">${picture('Retour à la liste des messages', 'g_retour_l.jpg')}</a></td></tr>
    ${back === 'archives' ? '<tr><td colspan="3"><font size="2">Consultation d’un message archivé</font></td></tr>' : ''}</table>`
}

function archivedMail(training: boolean) {
  const other = training ? 'archive-affectation' : 'archive-formation'
  return `<table width="100%" role="presentation"><tr><td>
    <table width="650" role="presentation"><tr>
      <td>${picture('', 'o_bord_gauche.jpg')}</td>
      <td width="100%">${archiveHeader('archives')}</td>
      <td>${picture('', 'o_bord_droit.jpg')}</td>
    </tr></table>
    <table width="100%" role="presentation">
      <tr><td class="infoMessages"><b>Date</b> ${training ? '30/09/2025' : '12/06/2026'}</td></tr>
      <tr><td class="infoMessages"><b>Objet</b> ${training ? 'Stages prévus mais non affichés' : 'Affectation pour la rentrée'}</td></tr>
      <tr><td class="infoMessages"><b>Thème</b> ${training ? 'Formation' : 'Carrière'}</td></tr>
      <tr><td class="infoMessages"><b>Émetteur</b> Secrétariat</td></tr>
      <tr><td class="infoMessages"><b>Récepteur</b> Camille Martin</td></tr>
      <tr><td>Bonjour,<br><br>${training ? 'Le calendrier des stages est disponible.' : 'Votre affectation est disponible dans votre dossier.'}</td></tr>
      <tr><td><hr></td></tr>
      <tr><td><table width="60%" role="presentation"><tr>
        <td></td><td><a href="#${other}">${picture('Message précédent', 'precedent.gif')}</a></td>
        <td><a href="#imprimer">${picture('Imprimer le détail du message', 'imprimer.gif')}</a></td>
        <td><a href="#${other}">${picture('Message suivant', 'suivant.gif')}</a></td>
        <td><table width="100%" role="presentation">
          <tr><td class="infoMessages" colspan="2"><b>Liste des fichiers</b></td><td class="infoMessages"><b>Taille</b></td></tr>
          <tr><td colspan="3">${training ? 'Calendrier.pdf (démo)' : 'Aucune pièce jointe'}</td></tr>
        </table></td>
      </tr></table></td></tr>
    </table></td></tr></table>`
}

// Keep authenticated applications and campaign documents local to the demo.
const servicePages = new Map([
  ['siam', ['SIAM', 'Demandes de mutation interacadémique et intra-académique.']],
  ['mouvement-specifique', ['Mouvement spécifique', 'La note de campagne présente les postes spécifiques et le calendrier des candidatures.']],
  ['siae', ['SIAE', 'Consultez le calendrier et les comptes rendus de vos rendez-vous de carrière.']],
  ['guide-rendez-vous', ['Guide du rendez-vous de carrière', 'Le guide et la notice présentent la préparation du rendez-vous, les entretiens et le compte rendu.']],
  ['siat2', ['SIAT2', 'Mouvement des enseignants du second degré vers les collectivités d’outre-mer.']],
  ['concours', ['Devenir enseignant', 'Inscriptions et résultats des concours de recrutement du premier et du second degré.']],
  ['siad', ['SIAD', 'Informations sur les démarches de détachement.']]
])

function services() {
  const spacer = '<tr><td colspan="2">&nbsp;</td></tr>'
  const row = (content: string, styled = true) => `${spacer}
    <tr><td valign="top" width="30px"><img alt="" width="23" height="25" src="${source('fleche.jpg')}"></td>
    <td valign="top"${styled ? ' class="service"' : ''}>${content}</td></tr>`
  return `<table width="100%" border="0" cellspacing="5" cellpadding="0" role="presentation">
    <tr><td colspan="2" class="service"><p>Plusieurs services internet peuvent vous être utiles pour gérer votre carrière.</p></td></tr>
    ${row('Utilisez <a href="#siam">SIAM</a> pour déposer et suivre votre demande de mutation inter-académique ou intra-académique (personnels enseignants, d’éducation et psychologues du second degré).')}
    ${row('Campagne mouvement spécifique 2026/2027.<br>Vous pouvez consulter une <a href="#mouvement-specifique">note d’information</a>.', false)}
    ${row(`Le service des demandes de promotion de grade n’est pas encore ouvert
      <br><b>OU</b><br>Vous ne remplissez pas les conditions pour participer aux campagnes d’avancement de cette année.
      <br><i>– Hors-classe des professeurs agrégés, certifiés, d’éducation physique et sportive et de lycée professionnel.
      <br>– Classe exceptionnelle des personnels enseignants et d’éducation.</i>`)}
    ${row(`Le service des demandes de promotion de corps n’est pas encore ouvert
      <br><b>OU</b><br>Vous ne remplissez pas les conditions pour participer à la campagne de promotion de corps par liste d’aptitude.
      <br>Votre situation administrative ne permet pas de déposer une candidature pour cette campagne.
      <br><br>Les conditions à vérifier figurent dans la note de service.
      <br><i>– Corps d’appartenance<br>– Ancienneté et durée des services d’enseignement</i>`)}
    ${row('<a href="#siae">Utilisez SIAE pour gérer vos rendez-vous de carrière</a>', false)}
    <tr><td></td><td><a href="#guide-rendez-vous">Consulter le guide et la notice aux rendez-vous de carrière</a></td></tr>
    ${row('<a href="#siat2">SIAT2 – Mouvement des enseignants du 2nd degré vers les COM</a>', false)}
    ${row('Utilisez <a href="#concours">Devenir_enseignant</a> pour vous inscrire aux concours qui vous intéressent et consulter vos résultats (concours externes et internes, du premier et du second degré, du public et du privé).')}
    ${row('Utilisez GAIA pour consulter le plan académique de formation et le calendrier des formations.<br>Ce site est accessible depuis le portail de votre académie.')}
    ${row('Utilisez <a href="#siad">SIAD</a> pour vous informer sur le détachement.')}
    ${spacer}
  </table>`
}

const pages: Record<string, string> = {
  'accueil': `<table width="600" border="0" cellspacing="2" cellpadding="0" role="presentation">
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
  'ecrire': composeMail(),
  'archive-affectation': archivedMail(false),
  'archive-formation': archivedMail(true),
  'archives': `<form name="f_message"></form>
    ${archiveHeader('courrier')}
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
      <tr><td></td><td><a href="#archive-affectation">Affectation pour la rentrée</a></td><td>12/06/2026</td><td>Carrière</td>
        <td>Secrétariat</td><td><a href="#archive-affectation">${picture('Afficher les détails du message', 'loupe2.gif')}</a></td></tr>
      <tr><td>${picture('Au moins une pièce est jointe au message', 'trombone.gif')}</td><td><a href="#archive-formation">Stages prévus mais non affichés</a></td>
        <td>30/09/2025</td><td>Formation</td><td>Secrétariat</td><td><a href="#archive-formation">${picture('Afficher les détails du message', 'loupe2.gif')}</a></td></tr>
    </table></form>`,
  'services': services(),
  'guides': '<p>Choisissez une rubrique pour retrouver les informations sur votre carrière.</p><a href="#aide">Aide à la navigation</a>',
  'aide': '<h1>Aide</h1><p>Utilisez le logo I-Prof pour revenir à l’accueil.</p>',
  'quitter': `<h1 class="demo-finish">
      <svg viewBox="0 0 196 80" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 60c21 9 56 1 57-15 1-13-22-9-18 5 5 20 44 14 65-10" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 6"/>
        <g transform="translate(82 8) rotate(-5 42 32)" stroke="#292955" stroke-width="2.7">
          <path d="M0 23 85 1 54 65 34 41 19 51 21 34Z" fill="#fff"/>
          <path d="M21 34 85 1 31 40 19 51Z" fill="#bbb4ff"/>
          <path d="M19 51 31 40 35 43Z" fill="#5146d9"/>
        </g>
        <path d="M166 42v14m-7-7h14m-95-37v8m-4-4h8" stroke="#ffba32" stroke-width="3.5"/>
      </svg>Fin de la démonstration</h1>
    <p>Vos saisies n’ont pas été enregistrées.</p>
    <a class="demo-restart" href="#accueil">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>
      </svg>Recommencer</a>`
}

function inbox(page: string) {
  const themes = ['Affectation', 'Autres thèmes', 'Carrière', 'Gestion collective', 'Tous']
  const rows = page === 'courrier'
    ? inboxMessages.map(({ id, subject, date }, index) => {
        const style = index ? 'texte' : 'texteBold'
        return `<tr bgcolor="${index % 2 ? '#F0F0FF' : '#FFFFFF'}" data-theme="Carrière"><td>&nbsp;</td><td align="left"><a href="#${id}" style="font-weight: normal; text-decoration: underline"><span class="${style}Souligne">${subject}</span></a></td><td class="${style}" align="right">${date}</td></tr>`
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
        <tr><td width="5%">&nbsp;</td><td width="25%"><b>Carrière</b></td><td> : 1 message non lu </td></tr>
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

const dossierPages = new Map<string, [string, string]>([
  ['carriere', ['carriere', 'Dossier_Carriere_CorpsGradeEch']],
  ['positions', ['carriere', 'Dossier_Carriere_PositionConge']],
  ['modalites', ['carriere', 'Dossier_Carriere_ModaliteService']],
  ['notation', ['carriere', 'Dossier_Carriere_Notation']],
  ['historiques', ['rapports', 'Anciens_Rapports_Inspection']]
])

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

function dossier(tab: string, page: string) {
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
    positions: `<div><table width="100%" role="presentation">
      <tr><td width="1%"></td><td width="68%" bgcolor="#330099">Position</td><td bgcolor="#330099">Début</td><td bgcolor="#330099">Fin</td></tr>
      <tr><td></td><td width="68%">En activité</td><td>01/09/2019</td><td></td></tr>
    </table></div>${dossierActions()}`,
    modalites: `<table width="100%" role="presentation">
      <tr><td width="52%" bgcolor="#330099">Modalité de service</td><td width="16%" bgcolor="#330099">Quotité</td>
        <td width="16%" bgcolor="#330099">Début</td><td width="16%" bgcolor="#330099">Fin</td></tr>
      <tr><td width="52%">Temps plein</td><td width="16%">100 %</td><td width="16%">01/09/2019</td><td width="16%"></td></tr>
    </table>${dossierActions()}`,
    notation: `<table width="100%" role="presentation">
      <tr><td class="cellule" colspan="3" bgcolor="#CFCFFF"><font><b>Notation administrative</b></font></td></tr>
      <tr><td border="1" bgcolor="#330099">Année</td><td border="1" bgcolor="#330099">Échelon</td><td border="1" bgcolor="#330099">Note</td></tr>
    </table>${dossierActions()}`,
    rapports: '<text><center><b>Ce service n’est pas activé.</b></center></text>',
    historiques: '<h3>Anciens rapports d’inspection</h3><text><center><b>Aucun rapport à consulter.</b></center></text>',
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
  return tabs(dossierTabs, tab) + details[page]
}

export function fixture(page: string) {
  let active = page
  let code = page === 'accueil' ? 'Presentation' : ''
  let main = Object.hasOwn(pages, page) ? pages[page] : undefined
  const service = servicePages.get(page)
  const mail = inboxMessages.find(({ id }) => id === page || replyRoute(id) === page)
  const subpage = dossierPages.get(page)
  const dossierTab = dossierTabs.find(([id]) => id === page)
  if (subpage || dossierTab) {
    active = 'dossier'
    code = subpage?.[1] ?? dossierTab![2]
    main = dossier(subpage?.[0] ?? page, page)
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
  } else if (mail) {
    const reply = page !== mail.id
    code = reply ? 'CourrierE_RepondreMessage.repondre' : 'CourrierE_DetailMessage'
    main = reply ? composeMail(mail) : mailDetail(mail)
  } else if (page === 'archive-affectation' || page === 'archive-formation') {
    code = 'CourrierE_ArchiveDetails.' + (page === 'archive-formation' ? 'suivant' : 'initialisation')
  } else if (page === 'ecrire' || page === 'archives') {
    code = page === 'ecrire' ? 'CourrierE_EmissionMessage' : 'CourrierE_Archive'
  } else if (page === 'courrier' || page === 'envoyes') {
    active = 'courrier'
    code = 'CourrierE'
    main = inbox(page)
  } else if (page === 'services') {
    code = 'Services'
  } else if (service) {
    active = 'services'
    main = `<h2>${service[0]}</h2><p>${service[1]}</p>
      <p>Cette démonstration ne se connecte pas au service académique.</p>
      <a href="#services">Retour aux services</a>`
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
          const target = key === 'guides'
            ? 'href="https://www.education.gouv.fr/i-prof-l-assistant-carriere-12194" target="_blank" rel="noopener noreferrer"'
            : `href="#${key}"`
          const image = key === active ? picture(label, file + '_on.jpg', 'dossier') : `<a class="asection" ${target}>${picture(label, file + '_of.jpg')}</a>`
          return `<tr height="56px"><td align="center">${image}</td></tr>`
        }).join('')}
      </table><img src="${source('logoIprofV4.jpg')}" alt="" width="160" height="30">
    </td><td valign="top" width="100%">${main}<br><img alt="" border="0" src="${source('transparent.gif')}" height="1px" width="600px"></td></tr></table></td></tr>
  </table>
  ${code ? `<table border="0" bgcolor="#EEEEFF" role="presentation"><tr><td><font size="1mm" color="black">Code page : ${code}.${code === 'Presentation' ? ' Version IPROF 41.100.0.1' : ''}</font></td></tr></table>` : ''}
  <center><p>Accessibilité du site : Non conforme</p></center>`
}
