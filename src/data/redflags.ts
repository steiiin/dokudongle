
import type {
  RedflagCatalog,
  RedflagContent,
  RedflagScenario,
  RedflagSignal,
  RedflagSubscenario,
} from '../types/redflags.js'

export type {
  RedflagAggregationMode,
  RedflagApplication,
  RedflagCategory,
  RedflagCatalog,
  RedflagContent,
  RedflagScenario,
  RedflagScenarioSelection,
  RedflagSelectionTarget,
  RedflagSignal,
  RedflagSubscenario,
  ResolvedRedflagScenario,
  ScenarioId,
  SignalId,
  SubscenarioId,
} from '../types/redflags.js'

// ---------------------------------------------------------------------------
// Warnzeichen
// ---------------------------------------------------------------------------

export const DATA_Signals: readonly RedflagSignal[] = [
  {
    id: 'abdomen__afterjuckreiz',
    text: 'anhaltendem Afterjucken',
  },
  {
    id: 'abdomen__anhaltende_verstopfung',
    text: 'anhaltender Verstopfung',
  },
  {
    id: 'abdomen__anhaltender_durchfall',
    text: 'anhaltendem Durchfall',
  },
  {
    id: 'abdomen__anhaltendes_erbrechen',
    text: 'anhaltendem Erbrechen',
  },
  {
    id: 'abdomen__blut_im_stuhl',
    text: 'Blut im Stuhl',
  },
  {
    id: 'abdomen__blutiges_erbrechen',
    text: 'blutigem/kaffeesatzartigem Erbrechen',
  },
  {
    id: 'abdomen__durchfall',
    text: 'Durchfall',
  },
  {
    id: 'abdomen__geringe_wiederkehrende_blutspuren',
    text: 'wiederholten geringen Blutspuren am Stuhl',
  },
  {
    id: 'abdomen__gruenes_erbrechen',
    text: 'grünem Erbrechen',
  },
  {
    id: 'abdomen__hart_geblaeht',
    text: 'hartem/aufgeblähtem Bauch',
  },
  {
    id: 'abdomen__leichte_wiederkehrende_schmerzen',
    text: 'wiederkehrenden leichten Bauchschmerzen',
  },
  {
    id: 'abdomen__naechtliche_beschwerden',
    text: 'nächtlichen Bauchbeschwerden',
  },
  {
    id: 'abdomen__schmerzhafte_bruchvorwoelbung',
    text: 'schmerzhafter/fester Bruchvorwölbung',
  },
  {
    id: 'abdomen__starke_afterschmerzen',
    text: 'starken Afterschmerzen',
  },
  {
    id: 'abdomen__starke_rektalblutung',
    text: 'starker/unstillbarer Afterblutung',
  },
  {
    id: 'abdomen__teerstuhl',
    text: 'schwarzem/teerartigem Stuhl',
  },
  {
    id: 'abdomen__wiederkehrendes_sodbrennen',
    text: 'wiederkehrendem Sodbrennen',
  },
  {
    id: 'abdomen__windverhalt_mit_blaehung',
    text: 'zunehmender Bauchblähung ohne Windabgang',
  },
  {
    id: 'abdomen__zunehmende_schmerzen',
    text: 'zunehmenden Bauchschmerzen',
  },
  {
    id: 'augen__anhaltende_roetung',
    text: 'anhaltender Augenrötung',
  },
  {
    id: 'augen__eitriges_sekret',
    text: 'verklebten Lidern/eitrigem Augensekret',
  },
  {
    id: 'augen__fremdkoerpergefuehl',
    text: 'anhaltendem Fremdkörpergefühl im Auge',
  },
  {
    id: 'augen__juckreiz_traenenfluss',
    text: 'anhaltendem Augenjucken/Tränenfluss',
  },
  {
    id: 'augen__lichtscheu',
    text: 'ausgeprägter Lichtscheu',
  },
  {
    id: 'augen__neue_ptosis',
    text: 'einseitig hängendem Augenlid',
  },
  {
    id: 'augen__neue_pupillendifferenz',
    text: 'deutlicher Pupillendifferenz',
  },
  {
    id: 'augen__starke_augenschmerzen',
    text: 'starken Augenschmerzen',
  },
  {
    id: 'augen__wiederkehrende_einblutung',
    text: 'wiederholten Blutungen ins Augenweiß',
  },
  {
    id: 'becken__zunehmende_schmerzen',
    text: 'zunehmenden Beckenschmerzen',
  },
  {
    id: 'blutung__nase_zahnfleisch',
    text: 'Blutungen aus Nase/Zahnfleisch',
  },
  {
    id: 'blutung__wiederkehrende_haut_schleimhautblutungen',
    text: 'wiederkehrenden Haut-/Schleimhautblutungen',
  },
  {
    id: 'drainage__unerwarteter_foerderstopp',
    text: 'fehlendem Sekretabfluss',
  },
  {
    id: 'drainage__sogverlust',
    text: 'Sogverlust der Drainage',
  },
  {
    id: 'drainage__dislokation',
    text: 'verrutschtem Drainageschlauch',
  },
  {
    id: 'drainage__leckage',
    text: 'Flüssigkeitsaustritt an der Drainage',
  },
  {
    id: 'drainage__geringe_erneute_blutbeimengungen',
    text: 'geringen Blutbeimengungen im Sekret',
  },
  {
    id: 'extremitaet__belastungsunfaehigkeit',
    text: 'fehlender Belastbarkeit',
  },
  {
    id: 'extremitaet__bewegungsstoerung',
    text: 'Bewegungsstörungen',
  },
  {
    id: 'extremitaet__blaesse_blaufarbung',
    text: 'auffälliger Blässe/Blaufärbung',
  },
  {
    id: 'extremitaet__einseitige_schwellung_schmerz',
    text: 'einseitiger schmerzhafter Beinschwellung',
  },
  {
    id: 'extremitaet__gespannte_schwellung',
    text: 'praller Schwellung',
  },
  {
    id: 'extremitaet__kalte_extremitaet',
    text: 'auffällig kalter Hand/kaltem Fuß',
  },
  {
    id: 'extremitaet__langsame_beidseitige_beinoedeme',
    text: 'langsam zunehmender Schwellung beider Beine',
  },
  {
    id: 'extremitaet__pulsverlust',
    text: 'fehlendem Puls an der Extremität',
  },
  {
    id: 'extremitaet__sensibilitaetsstoerung',
    text: 'Gefühlsstörungen',
  },
  {
    id: 'extremitaet__starke_dehnungsschmerzen',
    text: 'starken Schmerzen beim Strecken von Fingern/Zehen',
  },
  {
    id: 'extremitaet__zunehmende_schmerzen',
    text: 'zunehmenden Schmerzen',
  },
  {
    id: 'gelenk__anhaltende_leichte_schmerzen',
    text: 'anhaltenden leichten Gelenkschmerzen',
  },
  {
    id: 'gelenk__anhaltende_schmerzen',
    text: 'anhaltenden Gelenkschmerzen',
  },
  {
    id: 'gelenk__bewegungsverlust',
    text: 'eingeschränkter Beweglichkeit',
  },
  {
    id: 'gelenk__roetung_ueberwaermung',
    text: 'gerötetem/überwärmtem Gelenk',
  },
  {
    id: 'gelenk__wiederkehrende_steifigkeit',
    text: 'wiederholter Gelenksteifigkeit',
  },
  {
    id: 'gelenk__zunehmende_schmerzen',
    text: 'zunehmenden Gelenkschmerzen',
  },
  {
    id: 'gelenk__zunehmende_schwellung',
    text: 'zunehmender Gelenkschwellung',
  },
  {
    id: 'gyn__anhaltende_brustverhaertung',
    text: 'anhaltender Brustverhärtung',
  },
  {
    id: 'gyn__anhaltende_stillbeschwerden',
    text: 'anhaltenden Stillschmerzen',
  },
  {
    id: 'gyn__auffaelliges_fruchtwasser',
    text: 'grünem/braunem/übel riechendem Fruchtwasser',
  },
  {
    id: 'gyn__fruchtwasserabgang',
    text: 'wässrigem Abgang aus der Scheide',
  },
  {
    id: 'gyn__grosse_blutklumpen_wochenfluss',
    text: 'großen Blutklumpen im Wochenfluss',
  },
  {
    id: 'gyn__pressdrang',
    text: 'Pressdrang',
  },
  {
    id: 'gyn__regelmaessige_schmerzhafte_wehen',
    text: 'regelmäßigen schmerzhaften Wehen',
  },
  {
    id: 'gyn__schulterspitzenschmerz',
    text: 'Schulterspitzenschmerz',
  },
  {
    id: 'gyn__sichtbare_nabelschnur',
    text: 'sichtbarer/tastbarer Nabelschnur an der Scheide',
  },
  {
    id: 'gyn__starke_anhaltende_unterbauchschmerzen',
    text: 'anhaltenden starken Unterbauchschmerzen',
  },
  {
    id: 'gyn__starke_brustdruesenschmerzen',
    text: 'starken Brustdrüsenschmerzen',
  },
  {
    id: 'gyn__starke_einseitige_unterbauchschmerzen',
    text: 'starken einseitigen Unterbauchschmerzen',
  },
  {
    id: 'gyn__starke_vaginale_blutung',
    text: 'starker/zunehmender Scheidenblutung',
  },
  {
    id: 'gyn__uebel_riechender_wochenfluss',
    text: 'übel riechendem Wochenfluss',
  },
  {
    id: 'gyn__vaginale_blutung',
    text: 'vaginaler Blutung',
  },
  {
    id: 'gyn__verminderte_kindsbewegungen',
    text: 'verminderten/ausbleibenden Kindsbewegungen',
  },
  {
    id: 'gyn__wiederkehrende_regelschmerzen',
    text: 'wiederkehrenden Regelschmerzen',
  },
  {
    id: 'gyn__zwischenblutungen',
    text: 'wiederkehrenden Zwischenblutungen',
  },
  {
    id: 'haut__anhaltende_brennende_schmerzen',
    text: 'anhaltenden brennenden Hautschmerzen',
  },
  {
    id: 'haut__anhaltende_taubheit',
    text: 'anhaltender Taubheit der Haut',
  },
  {
    id: 'haut__anhaltender_juckreiz',
    text: 'anhaltendem Juckreiz',
  },
  {
    id: 'haut__blaeschen_auge_nase_ohr',
    text: 'Bläschen an Auge/Nasenspitze/Ohr',
  },
  {
    id: 'haut__blasenbildung',
    text: 'Hautblasen',
  },
  {
    id: 'haut__dunkle_verfaerbung',
    text: 'dunkler Hautverfärbung',
  },
  {
    id: 'haut__eitriges_sekret',
    text: 'eitrigem Sekret',
  },
  {
    id: 'haut__grossflaechige_blaeschenausbreitung',
    text: 'großflächig zunehmenden Hautbläschen',
  },
  {
    id: 'haut__marmorierung',
    text: 'fleckiger/marmorierter Haut',
  },
  {
    id: 'haut__naessende_offene_stellen',
    text: 'nässenden/offenen Hautstellen',
  },
  {
    id: 'haut__nicht_wegdrueckbare_flecken',
    text: 'nicht wegdrückbaren roten/violetten Flecken',
  },
  {
    id: 'haut__rasch_ausbreitende_roetung',
    text: 'rasch ausbreitender Rötung',
  },
  {
    id: 'haut__schleimhautwunden',
    text: 'wunden Stellen an Mund/Augen/Genitalien',
  },
  {
    id: 'haut__schmerzhafte_blaeschen',
    text: 'schmerzhaften Hautbläschen',
  },
  {
    id: 'haut__sich_vergroessernde_roetung_nach_stich',
    text: 'größer werdender Rötung um die Stichstelle',
  },
  {
    id: 'haut__starke_schmerzen',
    text: 'starken Hautschmerzen',
  },
  {
    id: 'haut__wiederkehrender_ausschlag',
    text: 'wiederkehrendem Hautausschlag',
  },
  {
    id: 'haut__zunehmende_lokale_roetung',
    text: 'zunehmender Rötung',
  },
  {
    id: 'haut__zunehmende_lokale_schwellung',
    text: 'zunehmender Schwellung',
  },
  {
    id: 'hno__anhaltende_halsschmerzen',
    text: 'anhaltenden Halsschmerzen',
  },
  {
    id: 'hno__anhaltende_leichte_ohrenschmerzen',
    text: 'anhaltenden leichten Ohrenschmerzen',
  },
  {
    id: 'hno__anhaltende_mundschmerzen',
    text: 'anhaltenden Zahn-/Mundschmerzen',
  },
  {
    id: 'hno__anhaltende_schluckbeschwerden',
    text: 'anhaltenden Schluckbeschwerden',
  },
  {
    id: 'hno__anhaltendes_ohrgeraeusch',
    text: 'anhaltenden Ohrgeräuschen',
  },
  {
    id: 'hno__auffaellig_haeufiges_schlucken',
    text: 'auffällig häufigem Schlucken',
  },
  {
    id: 'hno__blut_mund_rachen',
    text: 'frischem Blut aus Mund/Rachen',
  },
  {
    id: 'hno__eingeschraenkte_mundoeffnung',
    text: 'erschwerter Mundöffnung',
  },
  {
    id: 'hno__geringe_blutspuren_speichel',
    text: 'wiederholten geringen Blutspuren im Speichel',
  },
  {
    id: 'hno__heiserkeit',
    text: 'Heiserkeit',
  },
  {
    id: 'hno__kieferklemme',
    text: 'stark eingeschränkter Mundöffnung',
  },
  {
    id: 'hno__kloessige_stimme',
    text: 'kloßiger/veränderter Stimme',
  },
  {
    id: 'hno__ohrsekret',
    text: 'Flüssigkeit/Eiter aus dem Ohr',
  },
  {
    id: 'hno__ploetzliche_hoerminderung',
    text: 'Hörminderung/Hörverlust',
  },
  {
    id: 'hno__schwellung_hinter_ohr',
    text: 'schmerzhafter Rötung/Schwellung hinter dem Ohr',
  },
  {
    id: 'hno__speichel_nicht_schluckbar',
    text: 'nicht schluckbarem Speichel',
  },
  {
    id: 'hno__wiederholtes_verschlucken',
    text: 'wiederholtem Verschlucken beim Essen/Trinken',
  },
  {
    id: 'hno__zunehmende_gesichtsschwellung',
    text: 'zunehmender Gesichts-/Halsschwellung',
  },
  {
    id: 'hno__zunge_rachenschwellung',
    text: 'Zungen-/Rachenschwellung',
  },
  {
    id: 'infekt__anhaltendes_fieber',
    text: 'anhaltendem/wiederkehrendem Fieber',
  },
  {
    id: 'infekt__fieber_schuettelfrost',
    text: 'Fieber/Schüttelfrost',
  },
  {
    id: 'infekt__grippeaehnliche_beschwerden',
    text: 'grippeähnlichen Beschwerden',
  },
  {
    id: 'intox__starkes_zittern_schwitzen',
    text: 'starkem Zittern/Schwitzen',
  },
  {
    id: 'intox__uebelkeit_erbrechen',
    text: 'Übelkeit/Erbrechen',
  },
  {
    id: 'katheter__verminderter_fehlender_urinabfluss',
    text: 'anhaltend sehr geringem/fehlendem Urinabfluss',
  },
  {
    id: 'katheter__herausgerutscht',
    text: 'verrutschtem Katheter',
  },
  {
    id: 'katheter__geringe_leckage_bei_normalem_abfluss',
    text: 'Urin neben dem Katheter trotz normalem Abfluss',
  },
  {
    id: 'kreislauf__anhaltendes_herzrasen',
    text: 'anhaltendem Herzrasen/-stolpern',
  },
  {
    id: 'kreislauf__erneute_icd_schocks',
    text: 'erneuten ICD-Schocks',
  },
  {
    id: 'kreislauf__langsamer_herzschlag_mit_beschwerden',
    text: 'langsamem Herzschlag mit Schwäche/Schwindel',
  },
  {
    id: 'kreislauf__neue_probleme',
    text: 'starkem Schwindel/auffälliger Blässe oder kaltem Schweiß',
  },
  {
    id: 'muskeln__anhaltende_leichte_schmerzen',
    text: 'anhaltenden leichten Muskelschmerzen',
  },
  {
    id: 'muskeln__starke_schmerzen_schwellung',
    text: 'starken Muskelschmerzen/-schwellungen',
  },
  {
    id: 'neuro__anhaltende_leichte_kopfschmerzen',
    text: 'anhaltenden leichten Kopfschmerzen',
  },
  {
    id: 'neuro__anhaltende_neugedaechtnisstoerung',
    text: 'anhaltender Unfähigkeit zum Merken neuer Informationen',
  },
  {
    id: 'neuro__blasen_darmkontrollverlust',
    text: 'Verlust der Blasen-/Darmkontrolle',
  },
  {
    id: 'neuro__blitzartiger_maximalkopfschmerz',
    text: 'schlagartig maximalen Kopfschmerzen',
  },
  {
    id: 'neuro__erneute_gedaechtnisluecken',
    text: 'erneuten Erinnerungslücken',
  },
  {
    id: 'neuro__fehlende_erholung_nach_anfall',
    text: 'fehlender normaler Ansprechbarkeit nach Krampfanfall',
  },
  {
    id: 'neuro__gesichtslaehmung',
    text: 'einseitiger Gesichtslähmung',
  },
  {
    id: 'neuro__gesichtstaubheit',
    text: 'Taubheit im Gesicht',
  },
  {
    id: 'neuro__leichte_konzentrationsprobleme',
    text: 'anhaltenden Konzentrationsproblemen',
  },
  {
    id: 'neuro__leichter_lageschwindel',
    text: 'kurzem Schwindel beim Aufstehen',
  },
  {
    id: 'neuro__leichter_wiederkehrender_schwindel',
    text: 'wiederkehrendem leichtem Schwindel',
  },
  {
    id: 'neuro__muskelkraempfe',
    text: 'Muskelkrämpfen',
  },
  {
    id: 'neuro__neue_bewusstlosigkeit',
    text: 'Bewusstlosigkeit',
  },
  {
    id: 'neuro__neue_einseitige_schwaeche',
    text: 'einseitiger Schwäche/Lähmung',
  },
  {
    id: 'neuro__neue_gangunsicherheit',
    text: 'ausgeprägter Gangunsicherheit',
  },
  {
    id: 'neuro__neue_krampfanfaelle',
    text: 'einem Krampfanfall',
  },
  {
    id: 'neuro__neue_nackensteifigkeit',
    text: 'Nackensteifigkeit',
  },
  {
    id: 'neuro__neue_sprachstoerung',
    text: 'Sprachstörungen',
  },
  {
    id: 'neuro__neue_verwirrtheit',
    text: 'Verwirrtheit',
  },
  {
    id: 'neuro__ploetzliche_starke_kopfschmerzen',
    text: 'starken Kopfschmerzen',
  },
  {
    id: 'neuro__taubheit_schritt',
    text: 'Taubheit im Schritt/Gesäßbereich',
  },
  {
    id: 'neuro__wiederkehrende_gesichtsschmerzen',
    text: 'wiederkehrenden Gesichtsschmerzattacken',
  },
  {
    id: 'neuro__wiederkehrende_typische_kopfschmerzen',
    text: 'wiederkehrenden gewohnten Kopfschmerzen',
  },
  {
    id: 'neuro__zunehmende_muskelschwaeche',
    text: 'zunehmender Muskelschwäche',
  },
  {
    id: 'neuro__zunehmende_schlaefrigkeit',
    text: 'zunehmender Schläfrigkeit/erschwerter Weckbarkeit',
  },
  {
    id: 'paediatrie__anfallsartiges_schreien_blaesse',
    text: 'anfallsartigem Schreien mit Blässe',
  },
  {
    id: 'paediatrie__angestrengte_atmung',
    text: 'angestrengter Atmung mit Einziehungen/Stöhnen',
  },
  {
    id: 'paediatrie__schlaff_teilnahmslos',
    text: 'Schlaffheit/Teilnahmslosigkeit',
  },
  {
    id: 'paediatrie__trinkschwaeche',
    text: 'deutlich vermindertem Trinken',
  },
  {
    id: 'paediatrie__wenige_nasse_windeln',
    text: 'deutlich weniger nassen Windeln',
  },
  {
    id: 'paediatrie__wiederkehrender_bellender_husten',
    text: 'wiederkehrendem bellendem Husten',
  },
  {
    id: 'peg__fluessigkeitsaustritt',
    text: 'Austritt von Nahrung/Mageninhalt an der Sondenöffnung',
  },
  {
    id: 'psych__anhaltende_alltagsbeeintraechtigung',
    text: 'anhaltenden Schwierigkeiten im Alltag',
  },
  {
    id: 'psych__anhaltende_niedergeschlagenheit',
    text: 'anhaltender Niedergeschlagenheit/Interesselosigkeit',
  },
  {
    id: 'psych__anhaltende_schlafstoerungen',
    text: 'anhaltenden Schlafstörungen',
  },
  {
    id: 'psych__belastende_wiedererinnerungen',
    text: 'wiederkehrenden belastenden Erinnerungen/Albträumen',
  },
  {
    id: 'psych__fremdgefaehrdungsimpulse',
    text: 'Fremdgefährdungsimpulsen',
  },
  {
    id: 'psych__gefaehrliches_enthemmtes_verhalten',
    text: 'unkontrollierbarem riskantem Verhalten',
  },
  {
    id: 'psych__halluzinationen',
    text: 'Stimmenhören/Halluzinationen',
  },
  {
    id: 'psych__konkrete_suizidabsicht',
    text: 'konkreten Suizidabsichten',
  },
  {
    id: 'psych__schlaflosigkeit_mit_ueberaktivitaet',
    text: 'Schlaflosigkeit mit starker Überaktivität',
  },
  {
    id: 'psych__schwere_erregung',
    text: 'starker Erregung mit Kontrollverlust',
  },
  {
    id: 'psych__suizidgedanken',
    text: 'Suizid-/Selbstverletzungsgedanken',
  },
  {
    id: 'psych__wiederkehrende_angstzustaende',
    text: 'wiederkehrenden Angstzuständen',
  },
  {
    id: 'psych__zunehmende_selbstvernachlaessigung',
    text: 'Selbstvernachlässigung',
  },
  {
    id: 'pulmo__anhaltender_husten',
    text: 'anhaltendem Husten',
  },
  {
    id: 'pulmo__atempausen',
    text: 'Atempausen',
  },
  {
    id: 'pulmo__blutspuren_im_auswurf',
    text: 'einzelnen Blutspuren im Auswurf',
  },
  {
    id: 'pulmo__langsame_flache_atmung',
    text: 'auffällig langsamer/flacher Atmung',
  },
  {
    id: 'pulmo__neue_luftnot',
    text: 'Atemnot',
  },
  {
    id: 'pulmo__relevante_haemoptyse',
    text: 'stärkerem/wiederholtem Bluthusten',
  },
  {
    id: 'pulmo__schaumiger_auswurf',
    text: 'schaumigem/rosafarbenem Auswurf',
  },
  {
    id: 'pulmo__stridor',
    text: 'pfeifendem/ziehendem Einatemgeräusch',
  },
  {
    id: 'pulmo__stridor_in_ruhe',
    text: 'pfeifendem/ziehendem Einatemgeräusch in Ruhe',
  },
  {
    id: 'pulmo__zyanose',
    text: 'bläulichen Lippen',
  },
  {
    id: 'ruecken__starke_schmerzen',
    text: 'starken Nacken-/Rückenschmerzen',
  },
  {
    id: 'sehstoerung__neue_doppelbilder',
    text: 'Doppelbildern',
  },
  {
    id: 'sehstoerung__neue_lichtblitze',
    text: 'Lichtblitzen',
  },
  {
    id: 'sehstoerung__neuer_gesichtsfeldschatten',
    text: 'Schatten/Vorhang im Blickfeld',
  },
  {
    id: 'sehstoerung__neuer_russregen',
    text: 'vielen schwarzen Punkten vorm Auge',
  },
  {
    id: 'sehstoerung__ploetzlicher_sehverlust',
    text: 'Sehverlust',
  },
  {
    id: 'sehstoerung__rasche_sehverschlechterung',
    text: 'rascher Sehverschlechterung',
  },
  {
    id: 'shunt__anhaltende_erneute_blutung',
    text: 'anhaltender/erneuter Blutung am Dialyseshunt',
  },
  {
    id: 'shunt__roetung_schmerzen_verlauf',
    text: 'Rötung/Schmerzen entlang des Shuntschlauchs',
  },
  {
    id: 'stoffwechsel__anhaltende_muedigkeit',
    text: 'anhaltender Müdigkeit',
  },
  {
    id: 'stoffwechsel__durst_mundtrockenheit',
    text: 'anhaltendem Durst/trockenem Mund',
  },
  {
    id: 'stoffwechsel__fehlende_trinkfaehigkeit',
    text: 'fehlender Trinkfähigkeit',
  },
  {
    id: 'stoffwechsel__fruchtiger_atem',
    text: 'fruchtigem/azetonartigem Atem',
  },
  {
    id: 'stoffwechsel__gelbfaerbung',
    text: 'Gelbfärbung von Haut/Augen',
  },
  {
    id: 'stoffwechsel__starker_durst_polyurie',
    text: 'starkem Durst mit häufigem Wasserlassen',
  },
  {
    id: 'stoffwechsel__tiefe_schnelle_atmung',
    text: 'auffällig tiefer/schneller Atmung',
  },
  {
    id: 'stoffwechsel__ungewollter_gewichtsverlust',
    text: 'ungewolltem Gewichtsverlust',
  },
  {
    id: 'stoffwechsel__wiederkehrende_uebelkeit',
    text: 'wiederkehrender Übelkeit',
  },
  {
    id: 'stoma__dunkle_blasse_verfaerbung',
    text: 'dunklem/auffällig blassem Stoma',
  },
  {
    id: 'stoma__foerderstopp',
    text: 'plötzlich ausbleibender Ausscheidung',
  },
  {
    id: 'stoma__hautreizung',
    text: 'zunehmender Hautreizung am Stoma',
  },
  {
    id: 'stoma__nicht_ruecklaeufiger_prolaps',
    text: 'nicht zurückgehendem Stomavorfall',
  },
  {
    id: 'stoma__starke_blutung',
    text: 'starker Blutung aus dem Stoma',
  },
  {
    id: 'stoma__vermehrte_duennfluessige_ausscheidung',
    text: 'anhaltend vermehrter dünnflüssiger Ausscheidung',
  },
  {
    id: 'stoma__verminderte_ausscheidung',
    text: 'anhaltend verminderter Ausscheidung',
  },
  {
    id: 'temperatur__auffaellig_kalte_haut',
    text: 'auffällig kalter Haut',
  },
  {
    id: 'temperatur__nachlassendes_kaeltezittern',
    text: 'nachlassendem Zittern trotz Kälte',
  },
  {
    id: 'thorax__schmerzen_druck',
    text: 'Brustschmerzen/Druckgefühl',
  },
  {
    id: 'trachea__frische_blutung',
    text: 'frischem Blut aus/an der Trachealkanüle',
  },
  {
    id: 'trachea__verminderter_luftstrom',
    text: 'vermindertem/fehlendem Luftstrom an der Kanüle',
  },
  {
    id: 'trauma__anhaltende_leichte_schmerzen',
    text: 'anhaltenden leichten Schmerzen',
  },
  {
    id: 'umwelt__sehr_heisse_haut',
    text: 'sehr heißer Haut',
  },
  {
    id: 'unterdruck__anhaltender_wiederkehrender_alarm',
    text: 'anhaltendem Pumpenalarm',
  },
  {
    id: 'unterdruck__therapieausfall',
    text: 'Pumpenausfall',
  },
  {
    id: 'unterdruck__undichter_verband',
    text: 'undichtem/abgelöstem Unterdruckverband',
  },
  {
    id: 'uro__anhaltende_oligurie_anurie',
    text: 'anhaltend sehr wenig/keinem Urin',
  },
  {
    id: 'uro__anhaltende_schmerzhafte_erektion',
    text: 'anhaltender schmerzhafter Erektion',
  },
  {
    id: 'uro__dunkelbrauner_urin',
    text: 'dunkelbraunem Urin',
  },
  {
    id: 'uro__eichelreizung',
    text: 'Rötung/Juckreiz an Eichel/Vorhaut',
  },
  {
    id: 'uro__eichelsekret',
    text: 'Sekret an Eichel/Vorhaut',
  },
  {
    id: 'uro__eicheltaubheit',
    text: 'Taubheit der Eichel',
  },
  {
    id: 'uro__eichelverfaerbung',
    text: 'dunkler/bläulicher Eichelverfärbung',
  },
  {
    id: 'uro__eingeklemmte_vorhaut',
    text: 'schmerzhaft eingeklemmter Vorhaut hinter der Eichel',
  },
  {
    id: 'uro__flankenschmerzen',
    text: 'starken Flanken-/Nierenschmerzen',
  },
  {
    id: 'uro__gerinnsel_im_urin',
    text: 'Blutgerinnseln im Urin',
  },
  {
    id: 'uro__neue_haematurie',
    text: 'Blut im Urin',
  },
  {
    id: 'uro__rasch_zunehmende_oedeme',
    text: 'rasch zunehmenden Bein-/Gesichtsschwellungen',
  },
  {
    id: 'uro__rasche_penisschwellung',
    text: 'rasch zunehmender Penisschwellung',
  },
  {
    id: 'uro__starke_flankenschmerzen',
    text: 'starken Flanken-/Nierenschmerzen',
  },
  {
    id: 'uro__starke_penisschmerzen',
    text: 'starken Eichel-/Vorhautschmerzen',
  },
  {
    id: 'uro__truebes_dialysat',
    text: 'trüber Dialyseflüssigkeit',
  },
  {
    id: 'uro__verfaerbung_hodensack',
    text: 'dunkler/bläulicher Verfärbung',
  },
  {
    id: 'uro__zunehmende_hodenschmerzen',
    text: 'erneuten/zunehmenden Hodenschmerzen',
  },
  {
    id: 'uro__zunehmende_hodenschwellung',
    text: 'rasch zunehmender Schwellung',
  },
  {
    id: 'uro__starke_blasenschmerzen',
    text: 'starken Blasenschmerzen',
  },
  {
    id: 'uro__geringe_blutspuren_urin',
    text: 'wiederholten geringen Blutspuren im Urin',
  },
  {
    id: 'verband__wiederkehrendes_druckgefuehl',
    text: 'erneutem Druckgefühl unterm Verband',
  },
  {
    id: 'wunde__rasch_zunehmender_bluterguss',
    text: 'rasch zunehmendem Bluterguss',
  },
  {
    id: 'wunde__starke_anhaltende_blutung',
    text: 'starker/unstillbarer Blutung',
  },
  {
    id: 'wunde__zunehmende_schmerzen',
    text: 'zunehmenden Wundschmerzen',
  },
  {
    id: 'wunde__anhaltende_zunehmende_sekretion',
    text: 'anhaltendem/zunehmendem Wundnässen',
  },
  {
    id: 'wunde__erneute_sekretion',
    text: 'erneutem Wundnässen nach trockener Phase',
  },
  {
    id: 'wunde__oberflaechliche_wundoeffnung',
    text: 'kleiner oberflächlicher Wundöffnung',
  },
  {
    id: 'wunde__tiefe_wundoeffnung',
    text: 'tiefer/weit klaffender Wundöffnung',
  },
  {
    id: 'wunde__uebelriechendes_sekret',
    text: 'übelriechendem Wundsekret',
  },
  {
    id: 'wunde__zunehmende_wundgroesse',
    text: 'zunehmender Wundgröße',
  },
  {
    id: 'wunde__starke_schmerzen',
    text: 'starken Wundschmerzen',
  },

  // Konkrete ODER-Gruppen; bestehende Signal-IDs bleiben für gespeicherte Auswahlen erhalten.
  {
    id: 'drainage__funktionsstoerung',
    text: 'Abfluss-/Sogstörung oder Leckage/verrutschtem Drainageschlauch',
  },
  {
    id: 'extremitaet__durchblutungszeichen',
    text: 'einem auffällig blassen/blauen oder kalten Arm/Bein',
  },
  {
    id: 'extremitaet__sensomotorikstoerung',
    text: 'Gefühls- oder Bewegungsstörungen',
  },
  {
    id: 'gelenk__zunehmende_schmerzen_schwellung',
    text: 'zunehmenden Gelenkschmerzen oder -schwellungen',
  },
  {
    id: 'haut__lokale_entzuendungszeichen',
    text: 'zunehmender Rötung/Schwellung',
  },
  {
    id: 'haut__schmerzhafte_ausgedehnte_blaeschen',
    text: 'schmerzhaften oder sich ausbreitenden Hautbläschen',
  },
  {
    id: 'neuro__bewusstseinsstoerung',
    text: 'zunehmender Schläfrigkeit oder Verwirrtheit/Bewusstlosigkeit',
  },
  {
    id: 'neuro__blasen_darmstoerung',
    text: 'neu erschwertem Wasserlassen oder Blasen-/Darmkontrollverlust',
  },
  {
    id: 'neuro__fokale_ausfaelle',
    text: 'einseitiger Schwäche oder Sprach-/Sehstörungen',
  },
  {
    id: 'paediatrie__fieber_ab_38',
    text: 'Fieber ab 38 °C',
  },
  {
    id: 'psych__erregung_gefaehrliches_verhalten',
    text: 'Kontrollverlust oder gefährlichem Verhalten',
  },
  {
    id: 'pulmo__atemdepression',
    text: 'langsamer/flacher Atmung oder Atempausen',
  },
  {
    id: 'sehstoerung__netzhautwarnzeichen',
    text: 'Lichtblitzen/neuen schwarzen Punkten oder Schatten im Blickfeld',
  },
  {
    id: 'sehstoerung__sehverschlechterung_verlust',
    text: 'rascher Sehverschlechterung/Sehverlust',
  },
  {
    id: 'unterdruck__funktionsstoerung',
    text: 'Pumpenalarm/-ausfall oder undichtem Verband',
  },
  {
    id: 'uro__starke_blasen_flankenschmerzen',
    text: 'starken Blasen- oder Flankenschmerzen',
  },
  {
    id: 'wunde__auffaellige_sekretion',
    text: 'anhaltendem/zunehmendem/erneutem Wundnässen',
  },
  {
    id: 'wunde__infektsekret',
    text: 'eitrigem/übelriechendem Wundsekret',
  },
  {
    id: 'wunde__lokale_verschlechterung',
    text: 'zunehmenden Wundschmerzen/Rötungen/Schwellungen',
  },
  {
    id: 'kopf__starke_zunehmende_schmerzen',
    text: 'starken oder zunehmenden Kopfschmerzen',
  },
  {
    id: 'kopf__erbrechen_nach_stoss',
    text: 'wiederholtem Erbrechen nach dem Kopfstoß',
  },
  {
    id: 'kopf__klare_fluessigkeit_nase_ohr',
    text: 'klarer wässriger Flüssigkeit aus Nase/Ohr',
  },
  {
    id: 'paediatrie__auffaelliges_verhalten_nach_kopfstoss',
    text: 'ungewöhnlichem Verhalten oder anhaltendem untröstlichem Weinen',
  },
  {
    id: 'thorax__stark_zunehmende_schmerzen',
    text: 'stark zunehmenden Brustkorbschmerzen',
  },
  {
    id: 'thorax__tiefe_atmung_schmerzbedingt_kaum_moeglich',
    text: 'schmerzbedingt kaum möglichem tiefem Einatmen',
  },
  {
    id: 'thorax__fieber_auswurf',
    text: 'neu auftretendem Fieber oder Husten mit eitrigem Auswurf',
  },
  {
    id: 'pulmo__blut_beim_husten',
    text: 'Blut beim Husten',
  },
  {
    id: 'trauma__druckschmerz_an_prellstelle',
    text: 'anhaltendem leichtem Druckschmerz an der Prellstelle',
  },
  {
    id: 'blutung__starkes_nasenbluten',
    text: 'starkem Nasenbluten trotz anhaltenden Nasenflügeldrucks',
  },
  {
    id: 'blutung__starker_blutfluss_rachen',
    text: 'anhaltend starkem Blutfluss in den Rachen',
  },
  {
    id: 'blutung__wiederholtes_leichtes_nasenbluten',
    text: 'wiederholtem leichtem Nasenbluten',
  },
  {
    id: 'hno__schwellung_nasenscheidewand',
    text: 'rötlich-violetter Vorwölbung in der Nase',
  },
  {
    id: 'hno__bleibende_schiefstellung_nase',
    text: 'bleibender Nasenschiefstellung nach Abschwellen',
  },
  {
    id: 'haut__blasse_taube_brandwunde',
    text: 'weißlichen oder dunklen gefühllosen Hautstellen',
  },
  {
    id: 'haut__verzoegerte_wundheilung',
    text: 'ausbleibender Wundheilung',
  },
  {
    id: 'stoffwechsel__unterzucker_trotz_zucker',
    text: 'anhaltenden Unterzuckerungsbeschwerden trotz Zuckeraufnahme',
  },
  {
    id: 'stoffwechsel__wiederkehrende_unterzuckerungszeichen',
    text: 'wiederkehrender leichter Unterzuckerung mit vollständiger Erholung nach Zucker',
  },
  {
    id: 'uro__harndrang_ohne_entleerung',
    text: 'schmerzhaftem Harndrang ohne Blasenentleerung',
  },
  {
    id: 'ruecken__anhaltender_kreuzschmerz',
    text: 'anhaltenden Kreuzschmerzen',
  },
  {
    id: 'neuro__neue_beinlaehmung',
    text: 'neuer Beinschwäche/-lähmung',
  },
  {
    id: 'pulmo__sprechen_kaum_moeglich',
    text: 'Luftnot schon beim Sprechen einzelner Wörter',
  },
  {
    id: 'pulmo__atemnot_trotz_bedarfsspray',
    text: 'anhaltender Atemnot trotz verordnetem Notfallspray',
  },
  {
    id: 'pulmo__naechtliche_asthmabeschwerden',
    text: 'wiederholtem nächtlichem Husten oder pfeifender Atmung',
  },
  {
    id: 'abdomen__starker_durchfall_mit_blut',
    text: 'stark blutigem Durchfall',
  },
  {
    id: 'extremitaet__starke_rasch_zunehmende_schmerzen',
    text: 'starken und rasch zunehmenden Verletzungsschmerzen',
  },
  {
    id: 'extremitaet__neue_taubheit',
    text: 'neuem deutlichem Gefühlsverlust unterhalb der Verletzung',
  },
  {
    id: 'extremitaet__fehlstellung',
    text: 'sichtbarer Fehlstellung an der Verletzung',
  },
  {
    id: 'hand__kalte_blasse_finger',
    text: 'auffällig blassen/blauen oder kalten Fingern',
  },
  {
    id: 'fuss__kalte_blasse_zehen',
    text: 'auffällig blassen/blauen oder kalten Zehen',
  },
  {
    id: 'schulter__anhaltende_schwaeche_beim_heben',
    text: 'anhaltender Schwäche beim Armheben',
  },
  {
    id: 'ellenbogen__anhaltende_streckhemmung',
    text: 'anhaltenden Problemen beim Strecken des Ellenbogens',
  },
  {
    id: 'hand__anhaltender_daumenseitiger_handgelenkschmerz',
    text: 'anhaltenden Schmerzen an der Daumenseite des Handgelenks',
  },
  {
    id: 'hand__anhaltende_greifbeschwerden',
    text: 'anhaltenden Greifschwierigkeiten',
  },
  {
    id: 'sprunggelenk__wiederkehrendes_wegknicken',
    text: 'wiederholtem Wegknicken des verletzten Knöchels',
  },
  {
    id: 'fuss__anhaltender_abrollschmerz',
    text: 'anhaltenden Fußschmerzen beim Abrollen',
  },
  {
    id: 'trauma__anhaltende_schwellung',
    text: 'anhaltender Verletzungsschwellung',
  },
  {
    id: 'huefte__starke_hueft_leistenschmerzen',
    text: 'starken Hüft- oder Leistenschmerzen',
  },
  {
    id: 'abdomen__ploetzliche_starke_schmerzen',
    text: 'plötzlichen starken Bauchschmerzen',
  },
  {
    id: 'abdomen__wiederkehrende_blaehungen',
    text: 'anhaltenden oder wiederkehrenden Blähungen',
  },
  {
    id: 'thorax__neuer_anhaltender_druck',
    text: 'neuem anhaltendem Druck/Engegefühl in der Brust',
  },
  {
    id: 'thorax__wiederkehrende_leichte_bewegungsschmerzen',
    text: 'wiederkehrenden leichten bewegungsabhängigen Zwischenrippenschmerzen',
  },
  {
    id: 'hno__ploetzlich_nachlassendes_hoervermoegen',
    text: 'plötzlich nachlassendem Hörvermögen',
  },
  {
    id: 'neuro__neue_stand_gangunsicherheit',
    text: 'neuer deutlicher Stand-/Gangunsicherheit',
  },
  {
    id: 'uro__neue_flankenschmerzen',
    text: 'neuen Schmerzen seitlich am Rücken unter den Rippen',
  },
  {
    id: 'uro__anhaltendes_brennen_beim_wasserlassen',
    text: 'anhaltendem Brennen oder Schmerzen beim Wasserlassen',
  },
  {
    id: 'uro__anhaltender_haeufiger_harndrang',
    text: 'anhaltend häufigem Harndrang mit kleinen Urinmengen',
  },
  {
    id: 'ruecken__anhaltende_leichte_nackenschmerzen',
    text: 'anhaltenden leichten Nackenschmerzen',
  },
  {
    // Eigenständiger Sehhinweis, wenn Schwäche/Sprachstörungen bereits vom Hauptszenario kommen.
    id: 'sehstoerungen',
    text: 'Sehstörungen',
  },
]

const GASTRO_COMMON_MAJOR_SIGNAL_IDS: RedflagContent['majorSignalIds'] = [
  'abdomen__starker_durchfall_mit_blut',
  'abdomen__blutiges_erbrechen',
  'abdomen__zunehmende_schmerzen',
  'stoffwechsel__fehlende_trinkfaehigkeit',
  'kreislauf__neue_probleme',
  'neuro__neue_verwirrtheit',
]

const DURCHFALL_CONTENT: RedflagContent = {
  majorSignalIds: [],
  minorSignalIds: ['abdomen__anhaltender_durchfall', 'infekt__anhaltendes_fieber'],
  diagnoses: ['Durchfall'],
  consequences: ['zunehmender Austrocknung, Elektrolytstörungen oder Kreislaufproblemen'],
}

// ---------------------------------------------------------------------------
// Liste mit Szenarios
// ---------------------------------------------------------------------------

const SCENARIO_ENTRIES: readonly (RedflagScenario | RedflagSubscenario)[] = [

  // -------------------------------------------------------------------------
  // Bauchverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'abdominaltrauma-verweigerung',
    name: 'Bauchverletzung',
    name_alt: 'Abdominaltrauma, Bauchtrauma, stumpfes Bauchtrauma, Schlag auf den Bauch, Gurtmarke am Bauch, Bauchkontusion',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'abdomen__blut_im_stuhl',
      'uro__neue_haematurie', 'abdomen__anhaltendes_erbrechen', 'pulmo__neue_luftnot',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Bauchverletzung'],
    consequences: ['inneren Blutungen, Bauchfellentzündung, bleibenden Organschäden oder dem Tod'],
  },

  {
    id: 'flankentrauma-verweigerung',
    parentId: 'abdominaltrauma-verweigerung',
    name: 'Flankenverletzung',
    name_alt: 'Flankentrauma, Flankenprellung, Nierenprellung, Nierentrauma, Schlag in die Nierengegend',
    majorSignalIds: ['uro__starke_flankenschmerzen'],
    minorSignalIds: [],
    diagnoses: ['Flankenverletzung'],
    consequences: ['inneren Blutungen oder bleibenden Nierenschäden'],
  },

  // -------------------------------------------------------------------------
  // Bauchwandprellung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'bauchwandprellung-bvo',
    name: 'Bauchwandprellung',
    name_alt: 'Bauchprellung, Bauchverletzung, Bauchdeckenprellung, Bauchdeckenkontusion, Anstoß am Bauch, Bauchtrauma, Abdominaltrauma',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen',
      'abdomen__hart_geblaeht',
      'abdomen__anhaltendes_erbrechen',
      'uro__neue_haematurie',
      'abdomen__blut_im_stuhl',
      'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: ['trauma__druckschmerz_an_prellstelle'],
    diagnoses: ['Bauchwandprellung'],
    consequences: ['einer verzögert bemerkten Organverletzung oder inneren Blutung'],
  },

  // -------------------------------------------------------------------------
  // Akute Gelenkentzündung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'gelenksentzuendung-verweigerung',
    name: 'Akute Gelenkentzündung',
    name_alt: 'Arthritis, Gelenksentzündung, heißes Gelenk, geschwollenes Gelenk, Gelenkentzündung',
    application: 'Verweigerung',
    category: 'haut',
    majorSignalIds: [
      'gelenk__zunehmende_schmerzen_schwellung',
      'gelenk__bewegungsverlust',
      'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Arthritis'],
    consequences: ['Gelenkzerstörung, bleibendem Funktionsverlust, Blutvergiftung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Belastungsreaktion [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'belastungsreaktion-bvo',
    name: 'Belastungsreaktion',
    name_alt: 'Akute Stressreaktion, Panikattacke nach belastendem Ereignis, psychische Ausnahmesituation, Krisenreaktion',
    application: 'BvO',
    category: 'psych',
    majorSignalIds: [
      'psych__suizidgedanken', 'psych__fremdgefaehrdungsimpulse', 'psych__halluzinationen',
      'neuro__neue_verwirrtheit', 'psych__schwere_erregung', 'pulmo__neue_luftnot',
    ],
    minorSignalIds: [
      'psych__anhaltende_schlafstoerungen',
      'psych__wiederkehrende_angstzustaende',
      'psych__belastende_wiedererinnerungen',
    ],
    minorSpecialist: 'Psychiater',
    diagnoses: ['Belastungsreaktion'],
    consequences: ['anhaltenden Belastungsbeschwerden, Alltagsbeeinträchtigungen oder Selbstgefährdung'],
  },

  // -------------------------------------------------------------------------
  // Erregungszustand [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'erregung-fremdgefaehrdung-verweigerung',
    name: 'Erregungszustand',
    name_alt: 'Agitation, psychomotorische Erregung, aggressive Erregung, Fremdgefährdung',
    application: 'Verweigerung',
    category: 'psych',
    majorSignalIds: [
      'psych__fremdgefaehrdungsimpulse', 'psych__schwere_erregung', 'psych__halluzinationen',
      'psych__suizidgedanken', 'neuro__neue_verwirrtheit', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Erregungszustand'],
    consequences: ['Selbst-/Fremdverletzungen, bleibenden Schäden oder dem Tod bei übersehener Vergiftung oder Erkrankung'],
  },

  // -------------------------------------------------------------------------
  // Akute Extremitätenischämie [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'extremitaetenischaemie-verweigerung',
    name: 'Akute Extremitätenischämie',
    name_alt: 'Arterieller Verschluss, Extremitätenischämie, akuter Beinarterienverschluss, akuter Armarterienverschluss, Akute Durchblutungsstörung, kaltes Bein, kalter Arm',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'extremitaet__durchblutungszeichen',
      'extremitaet__zunehmende_schmerzen',
      'extremitaet__sensomotorikstoerung',
      'extremitaet__pulsverlust',
    ],
    minorSignalIds: [],
    diagnoses: ['Akute Extremitätenischämie'],
    consequences: ['Nerven-/Muskelschäden, Gewebeverlust, einer Amputation oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Verminderte Urinausscheidung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'oligurie-anurie-verweigerung',
    name: 'Verminderte Urinausscheidung',
    name_alt: 'Oligurie, Anurie, kaum Urin, fehlende Urinproduktion, wenig Urin, kein Urin',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__anhaltende_oligurie_anurie', 'pulmo__neue_luftnot', 'neuro__neue_verwirrtheit',
      'kreislauf__neue_probleme', 'infekt__fieber_schuettelfrost', 'uro__neue_haematurie',
      'uro__starke_flankenschmerzen', 'uro__rasch_zunehmende_oedeme',
    ],
    minorSignalIds: [],
    minorSpecialist: 'Urologen',
    diagnoses: ['Verminderte Urinausscheidung'],
    consequences: ['Nierenversagen, Herzrhythmusstörungen, Atemnot, dauerhafter Dialysepflicht oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Harnverhalt [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'harnverhalt-verweigerung',
    name: 'Harnverhalt',
    name_alt: 'Harnsperre, Harnverhaltung, Ischurie, Blasenentleerungsstörung, Harndrang ohne Urin',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__harndrang_ohne_entleerung',
      'uro__starke_blasen_flankenschmerzen',
      'infekt__fieber_schuettelfrost',
      'neuro__taubheit_schritt',
      'neuro__neue_beinlaehmung',
    ],
    minorSignalIds: [],
    diagnoses: ['Harnverhalt'],
    consequences: ['einer Blasenüberdehnung, einem Harnstau oder einer bleibenden Nierenschädigung'],
  },

  // -------------------------------------------------------------------------
  // Akute Psychose [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'psychose-verweigerung',
    name: 'Akute Psychose',
    name_alt: 'Psychotische Episode, Wahnvorstellungen, Halluzinationen, Realitätsverlust',
    application: 'Verweigerung',
    category: 'psych',
    majorSignalIds: [
      'psych__suizidgedanken', 'psych__fremdgefaehrdungsimpulse', 'psych__halluzinationen',
      'psych__schwere_erregung', 'neuro__neue_verwirrtheit', 'psych__zunehmende_selbstvernachlaessigung',
      'neuro__neue_krampfanfaelle', 'neuro__neue_bewusstlosigkeit', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Akute Psychose'],
    consequences: ['Selbst-/Fremdverletzungen, fehlender Selbstversorgung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Akute Sehstörung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'akute-sehstoerung-verweigerung',
    name: 'Akute Sehstörung',
    name_alt: 'Plötzliche Sehverschlechterung, Visusverlust, Sehausfall, verschwommenes Sehen, Sehstörung, Sehverschlechterung',
    application: 'Verweigerung',
    category: 'augen',
    majorSignalIds: [
      'sehstoerung__sehverschlechterung_verlust',
      'sehstoerung__neue_doppelbilder',
      'sehstoerung__netzhautwarnzeichen',
      'augen__starke_augenschmerzen',
      'neuro__ploetzliche_starke_kopfschmerzen',
      'neuro__neue_sprachstoerung',
      'neuro__neue_einseitige_schwaeche',
      'neuro__neue_gangunsicherheit',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Akute Sehstörung'],
    consequences: ['Erblindung, bleibenden neurologischen Schäden oder dem Tod bei übersehener Gefäßerkrankung'],
  },

  {
    id: 'akute-doppelbilder-verweigerung',
    parentId: 'akute-sehstoerung-verweigerung',
    name: 'Doppelbilder',
    name_alt: 'Diplopie, Doppeltsehen, doppeltes Sehen, Doppelbildwahrnehmung',
    majorSignalIds: ['augen__neue_pupillendifferenz', 'augen__neue_ptosis'],
    minorSignalIds: [],
    diagnoses: ['Doppelbilder'],
    consequences: ['bleibenden Seh-/Hirnschäden oder dem Tod bei übersehener Gefäßerkrankung'],
  },

  {
    id: 'lichtblitze-russregen-gesichtsfeldschatten-verweigerung',
    parentId: 'akute-sehstoerung-verweigerung',
    name: 'Lichtblitze oder Schatten im Blickfeld',
    name_alt: 'Rußregen, Netzhautablösung, Vorhangsehen, Schatten im Blickfeld, Blitze im Auge, Photopsien, Gesichtsfeldausfall, Lichtblitze oder Gesichtsfeldschatten',
    majorSignalIds: [],
    minorSignalIds: [],
    diagnoses: ['Lichtblitze oder Schatten im Blickfeld'],
    consequences: ['dauerhaften Gesichtsfeldausfällen oder Erblindung bei fortschreitender Netzhautablösung'],
  },

  // -------------------------------------------------------------------------
  // Stomakomplikation [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'stomakomplikation-ischaemie-ileuszeichen-verweigerung',
    name: 'Stomakomplikation',
    name_alt: 'Stomaischämie, Stomaprolaps, Stomaverschluss, Förderstopp am Darmstoma',
    application: 'Verweigerung',
    category: 'gastro',
    majorSignalIds: [
      'stoma__dunkle_blasse_verfaerbung', 'stoma__nicht_ruecklaeufiger_prolaps', 'stoma__foerderstopp',
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'abdomen__anhaltendes_erbrechen',
      'kreislauf__neue_probleme', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Stomakomplikation'],
    consequences: ['absterbendem Darmgewebe, Bauchfellentzündung, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Suizidalität [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'suizidalitaet-suizidversuch-verweigerung',
    name: 'Suizidalität',
    name_alt: 'Suizidgedanken, Suizidabsicht, Suizidversuch, Selbsttötungsgedanken',
    application: 'Verweigerung',
    category: 'psych',
    majorSignalIds: [
      'psych__suizidgedanken',
      'psych__halluzinationen',
      'psych__schwere_erregung',
      'neuro__neue_verwirrtheit',
      'neuro__neue_bewusstlosigkeit',
      'neuro__neue_krampfanfaelle',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Suizidalität'],
    consequences: ['erneuten Suizidhandlungen, bleibenden Schäden durch Verletzungen/Vergiftungen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Akute Verwirrtheit [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'akute-verwirrtheit-delir-verweigerung',
    name: 'Akute Verwirrtheit',
    name_alt: 'Delir, Verwirrtheitszustand, Desorientierung, Verwirrung, Bewusstseinsstörung',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung',
      'neuro__neue_einseitige_schwaeche',
      'neuro__neue_sprachstoerung',
      'neuro__neue_krampfanfaelle',
      'neuro__ploetzliche_starke_kopfschmerzen',
      'infekt__fieber_schuettelfrost',
      'psych__halluzinationen',
      'psych__schwere_erregung',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Akute Verwirrtheit'],
    consequences: ['Krampfanfällen, bleibenden Hirnschäden oder dem Tod bei übersehener Erkrankung'],
  },

  {
    id: 'gedaechtnisstoerung-amnesie-verweigerung',
    parentId: 'akute-verwirrtheit-delir-verweigerung',
    name: 'Akute Gedächtnisstörung',
    name_alt: 'Amnesie, Erinnerungslücke, Gedächtnisverlust, Merkfähigkeitsstörung',
    majorSignalIds: [
      'neuro__erneute_gedaechtnisluecken',
      'neuro__anhaltende_neugedaechtnisstoerung',
      'sehstoerungen',
      'neuro__neue_gangunsicherheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Akute Gedächtnisstörung'],
    consequences: ['bleibenden Gedächtnis-/Hirnschäden oder dem Tod bei übersehener Hirnerkrankung'],
  },

  // -------------------------------------------------------------------------
  // Schlaganfall oder TIA [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'schlaganfall-tia-verweigerung',
    name: 'Schlaganfall oder TIA',
    name_alt: 'Apoplex, Hirninfarkt, Hirnschlag, transitorische ischämische Attacke, vorübergehende Lähmung, Sprachstörung, TIA, Stroke',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__gesichtslaehmung',
      'neuro__fokale_ausfaelle',
      'neuro__neue_gangunsicherheit',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Schlaganfall', 'TIA'],
    consequences: ['einem erneuten Schlaganfall, bleibenden Lähmungen, Sprachverlust oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Akuter Hodenschmerz [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'hodenschmerz-torsionsverdacht-verweigerung',
    name: 'Akuter Hodenschmerz',
    name_alt: 'Akutes Skrotum, Hodentorsion, Schmerzen im Hodensack, Hodenschwellung',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__zunehmende_hodenschmerzen', 'uro__zunehmende_hodenschwellung', 'uro__verfaerbung_hodensack',
      'abdomen__anhaltendes_erbrechen', 'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Akuter Hodenschmerz'],
    consequences: ['bleibenden Hodenschäden, Hodenverlust oder eingeschränkter Fruchtbarkeit'],
  },

  // -------------------------------------------------------------------------
  // Donnerschlagkopfschmerz [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'vernichtungskopfschmerz-verweigerung',
    name: 'Donnerschlagkopfschmerz',
    name_alt: 'Vernichtungskopfschmerz, Blitzkopfschmerz, schlagartiger Kopfschmerz, Thunderclap Headache',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__blitzartiger_maximalkopfschmerz',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_einseitige_schwaeche',
      'neuro__neue_sprachstoerung',
      'sehstoerung__ploetzlicher_sehverlust',
      'sehstoerung__neue_doppelbilder',
      'neuro__neue_krampfanfaelle',
      'neuro__neue_gangunsicherheit',
      'abdomen__anhaltendes_erbrechen',
      'neuro__neue_nackensteifigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Donnerschlagkopfschmerz'],
    consequences: ['Hirnblutungen, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Lungenödem [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'lungenoedem-verdacht-verweigerung',
    name: 'Lungenödem',
    name_alt: 'Akutes Lungenödem, Wasser in der Lunge, Lungenstauung, kardiales Lungenödem',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__neue_luftnot',
      'pulmo__schaumiger_auswurf',
      'pulmo__zyanose',
      'thorax__schmerzen_druck',
      'kreislauf__neue_probleme',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Lungenödem'],
    consequences: ['schwerem Sauerstoffmangel, Atem-/Kreislaufstillstand, bleibenden Organschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Alkoholentzug [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'alkoholentzug-warnzeichen-verweigerung',
    name: 'Alkoholentzug',
    name_alt: 'Alkoholentzugssyndrom, Alkoholentzugsdelir, Entzugskrampf nach Alkohol, Entzugszittern, Entzug, Delirium tremens',
    application: 'Verweigerung',
    category: 'intox',
    majorSignalIds: [
      'intox__starkes_zittern_schwitzen', 'psych__halluzinationen', 'neuro__neue_verwirrtheit',
      'neuro__neue_krampfanfaelle', 'psych__schwere_erregung', 'kreislauf__anhaltendes_herzrasen',
      'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Alkoholentzug'],
    consequences: ['Krampfanfällen, einem Entzugsdelir, lebensbedrohlichen Herzrhythmusstörungen, Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Allergische Hautreaktion [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'allergische-reaktion-leicht-bvo',
    name: 'Allergische Hautreaktion',
    name_alt: 'Allergische Reaktion, Nesselsucht, Urtikaria, allergischer Ausschlag, Quaddeln',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'hno__zunge_rachenschwellung', 'hno__heiserkeit', 'hno__speichel_nicht_schluckbar',
      'pulmo__neue_luftnot', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [
      'haut__anhaltender_juckreiz', 'haut__wiederkehrender_ausschlag',
    ],
    diagnoses: ['Allergische Hautreaktion'],
    consequences: ['fortschreitender Atemwegsverengung oder lebensbedrohlichem Kreislaufversagen'],
  },

  {
    id: 'insektenstich-lokal-bvo',
    parentId: 'allergische-reaktion-leicht-bvo',
    name: 'Insektenstich',
    name_alt: 'Wespenstich, Bienenstich, Mückenstich, lokale Stichreaktion',
    majorSignalIds: [],
    minorSignalIds: ['haut__lokale_entzuendungszeichen'],
    diagnoses: ['Insektenstich'],
    consequences: ['Atemwegsverengung, Kreislaufversagen oder fortschreitender Hautinfektion'],
  },

  // -------------------------------------------------------------------------
  // Anaphylaxie [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'anaphylaxie-verweigerung',
    name: 'Anaphylaxie',
    name_alt: 'Anaphylaktische Reaktion, anaphylaktischer Schock, allergischer Schock, systemische allergische Reaktion',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'hno__zunge_rachenschwellung',
      'hno__heiserkeit',
      'pulmo__neue_luftnot',
      'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Anaphylaxie'],
    consequences: ['erneuter Atemwegsschwellung, Atemstillstand, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Darmeinstülpung beim Kind [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'invaginationsverdacht-verweigerung',
    name: 'Darmeinstülpung beim Kind',
    name_alt: 'Invagination, Intussuszeption, anfallsartige Bauchschmerzen beim Kind, kolikartige Schreiattacken, Darmeinstülpung',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'paediatrie__anfallsartiges_schreien_blaesse', 'paediatrie__schlaff_teilnahmslos',
      'abdomen__gruenes_erbrechen', 'abdomen__blut_im_stuhl', 'abdomen__hart_geblaeht',
      'abdomen__zunehmende_schmerzen', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Invagination'],
    consequences: ['absterbendem Darmgewebe, Darmdurchbruch, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Angioödem im Mund oder Rachen [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'angiooedem-zunge-rachen-verweigerung',
    name: 'Angioödem im Mund oder Rachen',
    name_alt: 'Quincke-Ödem, Zungenschwellung, Rachenschwellung, Mundbodenschwellung, Angioödem, Lippenschwellung',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'hno__zunge_rachenschwellung', 'hno__heiserkeit', 'hno__speichel_nicht_schluckbar', 'pulmo__stridor',
      'pulmo__neue_luftnot', 'pulmo__zyanose', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Angioödem im Mund oder Rachen'],
    consequences: ['Atemwegsverschluss, Erstickung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Arthroseschmerz [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'arthroseschmerz-leicht-bvo',
    name: 'Arthroseschmerz',
    name_alt: 'Gelenkverschleiß, Arthrosebeschwerden, Gonarthrose, Coxarthrose',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'gelenk__roetung_ueberwaermung', 'extremitaet__belastungsunfaehigkeit',
      'extremitaet__sensibilitaetsstoerung', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [
      'gelenk__anhaltende_leichte_schmerzen', 'gelenk__wiederkehrende_steifigkeit',
    ],
    diagnoses: ['Arthroseschmerz'],
    consequences: ['Gelenkschäden oder bleibender Bewegungseinschränkung bei übersehener Gelenkinfektion'],
  },

  // -------------------------------------------------------------------------
  // Nahrung oder Erbrochenes eingeatmet [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'aspiration-erbrochenes-nahrung-atembeschwerden-verweigerung',
    name: 'Nahrung oder Erbrochenes eingeatmet',
    name_alt: 'Nahrungsaspiration, Erbrochenes eingeatmet, Essen in die Luftröhre bekommen, Speiseaspiration, Aspiration, Verschlucken, Aspiration von Nahrung oder Erbrochenem',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'pulmo__anhaltender_husten', 'pulmo__stridor', 'pulmo__zyanose',
      'infekt__fieber_schuettelfrost', 'neuro__zunehmende_schlaefrigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Aspiration von Nahrung oder Erbrochenem'],
    consequences: ['Lungenschädigung, Lungenentzündung, Atemversagen, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Atemnot [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'atemnot-unklare-ursache-verweigerung',
    name: 'Atemnot',
    name_alt: 'Dyspnoe, Luftnot, Kurzatmigkeit, Atembeschwerden',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__neue_luftnot',
      'thorax__schmerzen_druck',
      'pulmo__zyanose',
      'pulmo__stridor',
      'kreislauf__neue_probleme',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Atemnot'],
    consequences: ['schwerem Sauerstoffmangel, Atem-/Kreislaufstillstand, bleibenden Organschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Asthmaanfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'asthmaanfall-verweigerung',
    name: 'Asthmaanfall',
    name_alt: 'Asthma, Asthmaexazerbation, bronchiale Obstruktion bei Asthma, Asthmaattacke',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__atemnot_trotz_bedarfsspray',
      'pulmo__sprechen_kaum_moeglich',
      'pulmo__zyanose',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: ['pulmo__naechtliche_asthmabeschwerden'],
    diagnoses: ['Asthmaanfall'],
    consequences: ['fortschreitender Atemnot, Erschöpfung der Atemmuskulatur, Atemstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Augenverätzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'augenveraetzung-verweigerung',
    name: 'Augenverätzung',
    name_alt: 'Chemische Augenverletzung, Lauge im Auge, Säure im Auge, Reinigungsmittel im Auge, Augendusche, Chemikalien im Auge',
    application: 'Verweigerung',
    category: 'augen',
    majorSignalIds: [
      'augen__starke_augenschmerzen',
      'sehstoerung__sehverschlechterung_verlust',
      'augen__lichtscheu',
    ],
    minorSignalIds: [],
    diagnoses: ['Augenverätzung'],
    consequences: ['Hornhautschäden, Vernarbungen, Infektionen oder bleibendem Sehverlust'],
  },

  // -------------------------------------------------------------------------
  // Ausfall der Heimbeatmung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'heimbeatmung-ausfall-verweigerung',
    name: 'Ausfall der Heimbeatmung',
    name_alt: 'Beatmungsgerät ausgefallen, Heimrespirator defekt, Beatmungsausfall, Gerätestörung bei Heimbeatmung, Heimbeatmung, Respiratorausfall',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__neue_luftnot',
      'pulmo__langsame_flache_atmung',
      'pulmo__atempausen',
      'pulmo__zyanose',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Ausfall der Heimbeatmung'],
    consequences: ['Sauerstoffmangel, Kohlendioxidanreicherung, Atemstillstand, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Ausgeschlagener bleibender Zahn [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'avulsion-bleibender-zahn-verweigerung',
    name: 'Ausgeschlagener bleibender Zahn',
    name_alt: 'Zahnavulsion, Zahn ausgeschlagen, Zahnverlust nach Unfall, Zahn vollständig herausgeschlagen, Zahntrauma, Zahn ausgeschlagen bleibend',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung', 'hno__zunehmende_gesichtsschwellung', 'pulmo__neue_luftnot',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Ausgeschlagener bleibender Zahn'],
    consequences: ['dauerhaftem Zahnverlust, Knochenschwund oder bleibenden Kau-/Sprechstörungen'],
  },

  // -------------------------------------------------------------------------
  // Eichelentzündung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'balanitis-lokal-bvo',
    name: 'Eichelentzündung',
    name_alt: 'Balanitis, entzündete Eichel, gerötete Eichel, Entzündung der Eichel, Balanoposthitis',
    application: 'BvO',
    category: 'uro',
    majorSignalIds: [
      'uro__starke_penisschmerzen', 'uro__rasche_penisschwellung', 'uro__eichelverfaerbung',
      'uro__eingeklemmte_vorhaut', 'uro__anhaltende_oligurie_anurie', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [
      'uro__eichelreizung', 'uro__eichelsekret',
    ],
    diagnoses: ['Balanitis'],
    consequences: ['fortschreitender Entzündung, Vorhauteinklemmung oder Harnverhalt'],
  },


  // -------------------------------------------------------------------------
  // Bindehautentzündung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'konjunktivitis-bekannt-bvo',
    name: 'Bindehautentzündung',
    name_alt: 'Allergische Konjunktivitis, Augenallergie, Heuschnupfen am Auge, Konjunktivitis, Bindehautentzündung, verklebte Augen',
    application: 'BvO',
    category: 'augen',
    majorSignalIds: [
      'augen__starke_augenschmerzen', 'sehstoerung__rasche_sehverschlechterung', 'augen__lichtscheu',
    ],
    minorSignalIds: [
      'augen__juckreiz_traenenfluss',
      'augen__eitriges_sekret',
    ],
    diagnoses: ['Konjunktivitis'],
    consequences: ['anhaltenden Beschwerden oder Sehschäden bei übersehener Hornhautentzündung'],
  },

  // -------------------------------------------------------------------------
  // Bauchschmerzen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'bauchschmerzen-leicht-bvo',
    name: 'Bauchschmerzen',
    name_alt: 'Bauchweh, Abdominalschmerz, Bauchkrämpfe, Schmerzen im Bauch, Abdominalschmerzen',
    application: 'BvO',
    category: 'gastro',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'abdomen__anhaltendes_erbrechen',
      'abdomen__blut_im_stuhl', 'abdomen__blutiges_erbrechen', 'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'abdomen__leichte_wiederkehrende_schmerzen',
      'abdomen__anhaltender_durchfall',
    ],
    diagnoses: ['Bauchschmerzen'],
    consequences: ['Darmverschluss, inneren Blutungen oder Organschäden bei übersehener Baucherkrankung'],
  },

  {
    id: 'obstipation-ohne-ileuszeichen-bvo',
    parentId: 'bauchschmerzen-leicht-bvo',
    name: 'Verstopfung',
    name_alt: 'Obstipation, Stuhlverstopfung, harter Stuhl, seltener Stuhlgang',
    majorSignalIds: ['abdomen__windverhalt_mit_blaehung'],
    minorSignalIds: ['abdomen__anhaltende_verstopfung'],
    diagnoses: ['Verstopfung'],
    consequences: ['Darmschäden oder Darmdurchbruch bei übersehenem Darmverschluss'],
  },

  {
    id: 'refluxbeschwerden-bekannt-bvo',
    parentId: 'bauchschmerzen-leicht-bvo',
    name: 'Sodbrennen',
    name_alt: 'Sodbrennen, saures Aufstoßen, gastroösophagealer Reflux, Refluxkrankheit, Refluxbeschwerden',
    majorSignalIds: [
      'thorax__schmerzen_druck',
      'pulmo__neue_luftnot',
      'abdomen__teerstuhl',
      'hno__speichel_nicht_schluckbar',
    ],
    minorSignalIds: [
      'abdomen__wiederkehrendes_sodbrennen', 'hno__anhaltende_schluckbeschwerden',
      'stoffwechsel__ungewollter_gewichtsverlust',
    ],
    diagnoses: ['Refluxbeschwerden'],
    consequences: ['Speiseröhrenverengung, Blutung oder Folgen einer übersehenen Herzerkrankung'],
  },

  {
    id: 'reizdarmbeschwerden-leicht-bvo',
    parentId: 'bauchschmerzen-leicht-bvo',
    name: 'Reizdarmbeschwerden',
    name_alt: 'Reizdarmsyndrom, RDS, Reizdarmschub, Colon irritabile',
    majorSignalIds: ['abdomen__windverhalt_mit_blaehung'],
    minorSignalIds: ['abdomen__anhaltende_verstopfung', 'abdomen__naechtliche_beschwerden', 'stoffwechsel__ungewollter_gewichtsverlust'],
    diagnoses: ['Reizdarmbeschwerden'],
    consequences: ['Darmschäden bei übersehener Entzündung oder verzögerter Erkennung eines Darmtumors'],
  },

  // -------------------------------------------------------------------------
  // Magen-Darm-Beschwerden [BvO]
  // Fachliche Orientierung, abgerufen am 03.12.2026:
  // https://www.nhs.uk/symptoms/bloating/
  // -------------------------------------------------------------------------

  {
    id: 'gastrobeschwerden-bvo',
    name: 'Magen-Darm-Beschwerden',
    name_alt: 'Magen-Darm-Beschwerden, gastrointestinale Beschwerden, Verdauungsbeschwerden, Gastrobeschwerden',
    application: 'BvO',
    category: 'gastro',
    majorSignalIds: GASTRO_COMMON_MAJOR_SIGNAL_IDS,
    minorSignalIds: [],
    diagnoses: [],
    consequences: [],
  },

  {
    id: 'gastrobeschwerden-bvo-durchfall',
    parentId: 'gastrobeschwerden-bvo',
    name: 'Durchfall',
    name_alt: 'Diarrhö, Diarrhoe, Brechdurchfall, Gastroenteritis, Magen-Darm-Infekt',
    ...DURCHFALL_CONTENT,
  },

  {
    id: 'gastrobeschwerden-bvo-meteorismus',
    parentId: 'gastrobeschwerden-bvo',
    name: 'Blähungen',
    name_alt: 'Blähungen, Blähbauch, aufgeblähter Bauch, Flatulenz, Meteorismus',
    majorSignalIds: [
      'abdomen__ploetzliche_starke_schmerzen', 'abdomen__windverhalt_mit_blaehung',
      'abdomen__anhaltendes_erbrechen',
    ],
    minorSignalIds: [
      'abdomen__wiederkehrende_blaehungen', 'stoffwechsel__ungewollter_gewichtsverlust',
    ],
    diagnoses: ['Meteorismus'],
    consequences: ['anhaltenden Verdauungsbeschwerden oder einem übersehenen Darmverschluss'],
  },

  // -------------------------------------------------------------------------
  // Brechdurchfall [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'gastroenteritis-bvo',
    name: 'Brechdurchfall',
    name_alt: 'Gastroenteritis, Magen-Darm-Infekt, Durchfall, Diarrhö, Erbrechen, Magen-Darm-Grippe, Diarrhoe',
    application: 'BvO',
    category: 'gastro',
    ...DURCHFALL_CONTENT,
    diagnoses: ['Brechdurchfall'],
    majorSignalIds: GASTRO_COMMON_MAJOR_SIGNAL_IDS,
  },

  // -------------------------------------------------------------------------
  // Magenschleimhautentzündung [BvO]
  // Fachliche Orientierung, abgerufen am 03.12.2026:
  // https://www.nhs.uk/conditions/gastritis/
  // https://www.nhs.uk/symptoms/chest-pain/
  // -------------------------------------------------------------------------

  {
    id: 'gastritis-bvo',
    name: 'Magenschleimhautentzündung',
    name_alt: 'Magenschleimhautentzündung, Magenentzündung, Magenschmerzen, Oberbauchbeschwerden, Gastritis',
    application: 'BvO',
    category: 'gastro',
    majorSignalIds: [
      'abdomen__blutiges_erbrechen', 'abdomen__teerstuhl', 'abdomen__ploetzliche_starke_schmerzen',
      'abdomen__zunehmende_schmerzen',
      'thorax__schmerzen_druck', 'pulmo__neue_luftnot', 'kreislauf__neue_probleme',
      'stoffwechsel__fehlende_trinkfaehigkeit',
    ],
    minorSignalIds: [
      'abdomen__leichte_wiederkehrende_schmerzen', 'stoffwechsel__wiederkehrende_uebelkeit',
      'stoffwechsel__ungewollter_gewichtsverlust', 'hno__anhaltende_schluckbeschwerden',
    ],
    diagnoses: ['Gastritis'],
    consequences: ['einer übersehenen Blutung, einem Magendurchbruch oder einer verzögert erkannten Herzerkrankung'],
  },

  // -------------------------------------------------------------------------
  // Starke Bauchschmerzen [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'bauchschmerzen-schwer-verweigerung',
    name: 'Starke Bauchschmerzen',
    name_alt: 'Akutes Abdomen, starke Abdominalschmerzen, heftige Bauchkrämpfe, akuter Bauchschmerz',
    application: 'Verweigerung',
    category: 'gastro',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'abdomen__anhaltendes_erbrechen',
      'abdomen__blutiges_erbrechen', 'abdomen__blut_im_stuhl', 'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Starke Bauchschmerzen'],
    consequences: ['Darmdurchbruch, inneren Blutungen, Organversagen oder dem Tod'],
  },

  {
    id: 'pankreatitis-verdacht-verweigerung',
    parentId: 'bauchschmerzen-schwer-verweigerung',
    name: 'Akute Pankreatitis',
    name_alt: 'Bauchspeicheldrüsenentzündung, Pankreasentzündung, Entzündung der Bauchspeicheldrüse, Pankreatitis',
    majorSignalIds: ['pulmo__neue_luftnot', 'neuro__neue_verwirrtheit', 'uro__anhaltende_oligurie_anurie'],
    minorSignalIds: [],
    diagnoses: ['Akute Pankreatitis'],
    consequences: ['Gewebeverlust, schweren Infektionen, Organversagen oder dem Tod'],
  },

  {
    id: 'appendizitis-verdacht-verweigerung',
    parentId: 'bauchschmerzen-schwer-verweigerung',
    name: 'Blinddarmentzündung',
    name_alt: 'Blinddarmentzündung, Wurmfortsatzentzündung, rechte Unterbauchschmerzen, Appendizitis',
    majorSignalIds: ['neuro__neue_verwirrtheit'],
    minorSignalIds: [],
    diagnoses: ['Appendizitis'],
    consequences: ['Blinddarmdurchbruch, Bauchfellentzündung, Blutvergiftung oder dem Tod'],
  },

  {
    id: 'cholezystitis-cholangitis-verdacht-verweigerung',
    parentId: 'bauchschmerzen-schwer-verweigerung',
    name: 'Gallenblasen- oder Gallengangentzündung',
    name_alt: 'Cholezystitis, Cholangitis, Gallenblasenentzündung, Gallengangsentzündung, Gallengangentzündung',
    majorSignalIds: ['stoffwechsel__gelbfaerbung', 'neuro__neue_verwirrtheit'],
    minorSignalIds: [],
    diagnoses: ['Cholezystitis/Cholangitis'],
    consequences: ['Gallenblasendurchbruch, Blutvergiftung, Organversagen oder dem Tod'],
  },

  {
    id: 'ileus-darmverschluss-verdacht-verweigerung',
    parentId: 'bauchschmerzen-schwer-verweigerung',
    name: 'Darmverschluss',
    name_alt: 'Ileus, Darmobstruktion, Darmpassagestörung, Darmblockade',
    majorSignalIds: ['abdomen__windverhalt_mit_blaehung', 'neuro__neue_verwirrtheit'],
    minorSignalIds: [],
    diagnoses: ['Darmverschluss'],
    consequences: ['absterbendem Darmgewebe, Darmdurchbruch, Organversagen oder dem Tod'],
  },

  {
    id: 'inkarzerierte-hernie-verdacht-verweigerung',
    parentId: 'bauchschmerzen-schwer-verweigerung',
    name: 'Eingeklemmter Bauchwandbruch',
    name_alt: 'Inkarzerierte Hernie, eingeklemmter Leistenbruch, eingeklemmter Nabelbruch, Brucheinklemmung',
    majorSignalIds: ['abdomen__schmerzhafte_bruchvorwoelbung', 'abdomen__windverhalt_mit_blaehung', 'haut__dunkle_verfaerbung'],
    minorSignalIds: [],
    diagnoses: ['Eingeklemmter Bauchwandbruch'],
    consequences: ['absterbendem Darmgewebe, Darmdurchbruch, Blutvergiftung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Beckenverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'beckentrauma-frakturverdacht-verweigerung',
    name: 'Beckenverletzung',
    name_alt: 'Beckentrauma, Beckenfraktur, Beckenringverletzung, Beckenbruch',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'becken__zunehmende_schmerzen', 'abdomen__zunehmende_schmerzen', 'uro__neue_haematurie',
      'uro__anhaltende_oligurie_anurie', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
      'extremitaet__sensibilitaetsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Beckenverletzung'],
    consequences: ['inneren Blutungen, Harnwegsschäden, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Elektrolytstörung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'elektrolytstoerung-bedrohlich-verdacht-verweigerung',
    name: 'Elektrolytstörung',
    name_alt: 'Elektrolytentgleisung, Kaliumstörung, Natriumstörung, Störung des Salzhaushalts, Elektrolyte',
    application: 'Verweigerung',
    category: 'stoffwechsel',
    majorSignalIds: [
      'kreislauf__anhaltendes_herzrasen', 'kreislauf__neue_probleme', 'neuro__zunehmende_muskelschwaeche',
      'neuro__muskelkraempfe', 'neuro__neue_verwirrtheit', 'neuro__neue_krampfanfaelle',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Elektrolytstörung'],
    consequences: ['Herzrhythmusstörungen, Krampfanfällen, Atem-/Kreislaufstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Blutdruckentgleisung [BvO]
  // Fachliche Orientierung, abgerufen am 03.12.2026:
  // https://www.leitlinien.de/patient-innen/patientenblaetter/bluthochdruck-notfall
  // https://www.nhs.uk/conditions/low-blood-pressure-hypotension/
  // -------------------------------------------------------------------------

  {
    id: 'blutdruckentgleisung-bvo',
    name: 'Blutdruckentgleisung',
    name_alt: 'Blutdruckschwankungen, Blutdruckprobleme, RR-Entgleisung',
    application: 'BvO',
    category: 'kreislauf',
    majorSignalIds: [
      'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'neuro__neue_bewusstlosigkeit', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: [],
    consequences: ['einer übersehenen behandlungsbedürftigen Kreislaufstörung'],
  },

  {
    id: 'blutdruckentgleisung-bvo-hyperton',
    parentId: 'blutdruckentgleisung-bvo',
    name: 'Hoher Blutdruck',
    name_alt: 'Hypertonie, Bluthochdruck, erhöhter Blutdruck, hoher Blutdruck, hypertensive Entgleisung, Hypertone Blutdruckentgleisung',
    majorSignalIds: [
      'neuro__neue_einseitige_schwaeche', 'neuro__neue_sprachstoerung',
      'sehstoerung__rasche_sehverschlechterung', 'neuro__neue_krampfanfaelle',
      'neuro__ploetzliche_starke_kopfschmerzen',
    ],
    minorSignalIds: ['neuro__anhaltende_leichte_kopfschmerzen'],
    diagnoses: ['Hypertonie'],
    consequences: ['bleibenden Schäden an Herz, Gehirn oder Nieren'],
  },

  {
    id: 'blutdruckentgleisung-bvo-hypoton',
    parentId: 'blutdruckentgleisung-bvo',
    name: 'Niedriger Blutdruck',
    name_alt: 'Hypotonie, niedriger Blutdruck, Blutdruckabfall, orthostatische Hypotonie, Hypotone Blutdruckentgleisung',
    majorSignalIds: [
      'kreislauf__neue_probleme', 'kreislauf__anhaltendes_herzrasen', 'abdomen__teerstuhl',
    ],
    minorSignalIds: ['neuro__leichter_lageschwindel'],
    diagnoses: ['Hypotonie'],
    consequences: ['erneuten Blutdruckabfällen, Sturzverletzungen oder Folgen übersehenen Blutverlusts'],
  },

  // -------------------------------------------------------------------------
  // Blitzunfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'blitzunfall-verweigerung',
    name: 'Blitzunfall',
    name_alt: 'Blitzschlag, Blitzverletzung, Blitzeinschlag, vom Blitz getroffen, Blitz getroffen',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'thorax__schmerzen_druck',
      'kreislauf__anhaltendes_herzrasen',
      'pulmo__neue_luftnot',
      'neuro__neue_bewusstlosigkeit',
      'neuro__neue_verwirrtheit',
      'extremitaet__sensomotorikstoerung',
      'hno__ploetzliche_hoerminderung',
    ],
    minorSignalIds: [
      'hno__anhaltendes_ohrgeraeusch',
    ],
    diagnoses: ['Blitzunfall'],
    consequences: ['Herzrhythmusstörungen, Atemstillstand, bleibenden Nerven-/Hörschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Essen steckt in der Speiseröhre [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'bolusobstruktion-speiseroehre-verweigerung',
    name: 'Essen steckt in der Speiseröhre',
    name_alt: 'Ösophagusbolus, Bolusobstruktion, Speisebolusimpaktion, Essen steckt fest, Schluckblockade, Speiseröhrenfremdkörper, Speisebolus in der Speiseröhre',
    application: 'Verweigerung',
    category: 'gastro',
    majorSignalIds: [
      'hno__speichel_nicht_schluckbar', 'pulmo__neue_luftnot', 'thorax__schmerzen_druck',
      'abdomen__blutiges_erbrechen', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Speisebolusimpaktion'],
    consequences: ['Atemwegsverschluss, Speiseröhrendurchbruch, schweren Infektionen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Bronchiolitis [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'bronchiolitis-warnzeichen-verweigerung',
    name: 'Bronchiolitis',
    name_alt: 'Akute Bronchiolitis, Atemwegsinfekt beim Säugling, Entzündung der Bronchiolen, Bronchiolenentzündung',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'pulmo__atempausen', 'pulmo__zyanose', 'paediatrie__angestrengte_atmung',
      'paediatrie__schlaff_teilnahmslos', 'paediatrie__trinkschwaeche', 'paediatrie__wenige_nasse_windeln',
    ],
    minorSignalIds: [],
    diagnoses: ['Bronchiolitis'],
    consequences: ['Sauerstoffmangel, Atemstillstand, Austrocknung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Hautverätzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'chemische-hautveraetzung-verweigerung',
    name: 'Hautverätzung',
    name_alt: 'Chemische Hautverletzung, Säureverätzung, Laugenverätzung, Verätzung der Haut',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'haut__starke_schmerzen', 'haut__anhaltende_taubheit', 'haut__blasenbildung', 'haut__dunkle_verfaerbung',
      'pulmo__neue_luftnot', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Hautverätzung'],
    consequences: ['Gewebezerstörung, bleibenden Narben-/Funktionsschäden oder lebensbedrohlicher Giftwirkung'],
  },

  // -------------------------------------------------------------------------
  // Oberflächliche Verbrennung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'verbrennung-oberflaechlich-bvo',
    name: 'Oberflächliche Verbrennung',
    name_alt: 'Verbrühung, Brandwunde, Kontaktverbrennung, thermische Verletzung, Herdplatte, heißes Wasser',
    application: 'BvO',
    category: 'umwelt',
    majorSignalIds: [
      'haut__blasse_taube_brandwunde',
      'haut__rasch_ausbreitende_roetung',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'haut__blasenbildung',
      'wunde__lokale_verschlechterung',
      'wunde__infektsekret',
    ],
    diagnoses: ['Oberflächliche Verbrennung'],
    consequences: ['einer unterschätzten Verbrennungstiefe, Wundinfektion oder Narbenbildung'],
  },

  // -------------------------------------------------------------------------
  // Chronische Beinödeme [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'chronische-beinoedeme-unveraendert-bvo',
    name: 'Chronische Beinödeme',
    name_alt: 'Beinschwellung, Wasser in den Beinen, geschwollene Beine, Unterschenkelödeme, Beinödem',
    application: 'BvO',
    category: 'kreislauf',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'thorax__schmerzen_druck', 'extremitaet__einseitige_schwellung_schmerz',
      'uro__anhaltende_oligurie_anurie', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'extremitaet__langsame_beidseitige_beinoedeme', 'haut__naessende_offene_stellen',
    ],
    diagnoses: ['Chronische Beinödeme'],
    consequences: ['Hautschäden, fortschreitender Herzschwäche oder einer Lungenembolie bei übersehener Thrombose'],
  },

  // -------------------------------------------------------------------------
  // Clusterkopfschmerz [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'clusterkopfschmerz-attacke-beendet-bvo',
    name: 'Clusterkopfschmerz',
    name_alt: 'Clusterattacke, Bing-Horton-Syndrom, Horton-Kopfschmerz, Cluster-Kopfschmerz',
    application: 'BvO',
    category: 'neuro',
    majorSignalIds: [
      'neuro__blitzartiger_maximalkopfschmerz',
      'neuro__fokale_ausfaelle',
      'neuro__neue_nackensteifigkeit',
      'neuro__neue_verwirrtheit',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [
      'neuro__wiederkehrende_typische_kopfschmerzen',
    ],
    diagnoses: ['Clusterkopfschmerz'],
    consequences: ['anhaltenden Schmerzattacken, Schlafstörungen oder Folgen einer übersehenen Kopfschmerzursache'],
  },

  // -------------------------------------------------------------------------
  // Depressive Beschwerden [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'depressive-beschwerden-ohne-akute-gefaehrdung-bvo',
    name: 'Depressive Beschwerden',
    name_alt: 'Depressive Stimmung, Niedergeschlagenheit, depressive Episode, Depression',
    application: 'BvO',
    category: 'psych',
    majorSignalIds: [
      'psych__suizidgedanken', 'psych__halluzinationen', 'psych__schwere_erregung',
      'psych__zunehmende_selbstvernachlaessigung', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'psych__anhaltende_niedergeschlagenheit',
      'psych__anhaltende_schlafstoerungen',
    ],
    diagnoses: ['Depressive Beschwerden'],
    consequences: ['zunehmender Depression, Selbstvernachlässigung, Selbstverletzungen oder einem Suizid'],
  },

  // -------------------------------------------------------------------------
  // Blutung am Dialyseshunt [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'dialyseshuntblutung-verweigerung',
    name: 'Blutung am Dialyseshunt',
    name_alt: 'Shuntblutung, Fistelblutung, Dialysefistel blutet, Blutung am Dialysezugang, AV-Fistel, Dialyseshunt',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'shunt__anhaltende_erneute_blutung', 'kreislauf__neue_probleme', 'pulmo__neue_luftnot',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Blutung am Dialyseshunt'],
    consequences: ['erneuter massiver Blutung, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Verrutschte PEG-Sonde [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'gastrostomie-peg-sonde-disloziert-verweigerung',
    name: 'Verrutschte PEG-Sonde',
    name_alt: 'PEG herausgerutscht, dislozierte Gastrostomiesonde, Ernährungssonde herausgefallen, PEG-Dislokation, PEG, Gastrostomiesonde',
    application: 'Verweigerung',
    category: 'gastro',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'peg__fluessigkeitsaustritt',
      'wunde__starke_anhaltende_blutung', 'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Verrutschte PEG-Sonde'],
    consequences: ['Sondenkanalverschluss, Bauchfellentzündung durch austretende Nahrung, Blutvergiftung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Regelschmerzen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'dysmenorrhoe-bekannt-bvo',
    name: 'Regelschmerzen',
    name_alt: 'Dysmenorrhoe, Menstruationsschmerzen, Periodenschmerzen, Menstruationskrämpfe',
    application: 'BvO',
    category: 'gyn',
    majorSignalIds: [
      'gyn__starke_einseitige_unterbauchschmerzen', 'abdomen__zunehmende_schmerzen',
      'gyn__starke_vaginale_blutung', 'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'gyn__wiederkehrende_regelschmerzen', 'gyn__zwischenblutungen',
    ],
    diagnoses: ['Regelschmerzen'],
    consequences: ['chronischen Schmerzen oder eingeschränkter Fruchtbarkeit bei übersehener Unterleibserkrankung'],
  },

  // -------------------------------------------------------------------------
  // Kehldeckelentzündung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'epiglottitis-verdacht-verweigerung',
    name: 'Kehldeckelentzündung',
    name_alt: 'Kehldeckelentzündung, akute Supraglottitis, entzündeter Kehldeckel, Epiglottitis',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'hno__speichel_nicht_schluckbar', 'hno__heiserkeit', 'pulmo__stridor', 'pulmo__neue_luftnot',
      'pulmo__zyanose', 'neuro__zunehmende_schlaefrigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Epiglottitis'],
    consequences: ['Atemwegsverschluss, Erstickung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Erfrierung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'erfrierung-gewebeschaedigungsverdacht-verweigerung',
    name: 'Erfrierung',
    name_alt: 'Lokaler Kälteschaden, Frostschaden, Kälteverletzung, erfrorene Finger oder Zehen',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'extremitaet__sensomotorikstoerung',
      'extremitaet__kalte_extremitaet',
      'haut__blasenbildung',
      'haut__dunkle_verfaerbung',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Erfrierung'],
    consequences: ['Gewebeverlust, bleibenden Nerven-/Durchblutungsschäden, Infektionen oder einer Amputation'],
  },

  // -------------------------------------------------------------------------
  // Ertrinkungsunfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'ertrinkungsunfall-atembeeintraechtigung-verweigerung',
    name: 'Ertrinkungsunfall',
    name_alt: 'Ertrinken, Untertauchunfall, Badeunfall mit Atemstörung, Submersionsunfall',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'pulmo__neue_luftnot',
      'pulmo__anhaltender_husten',
      'pulmo__schaumiger_auswurf',
      'pulmo__zyanose',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Ertrinkungsunfall'],
    consequences: ['Lungenschädigung, Atemversagen, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Erysipel oder Zellulitis [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'erysipel-zellulitis-systemisch-verweigerung',
    name: 'Erysipel oder Zellulitis',
    name_alt: 'Wundrose, bakterielle Hautentzündung, Cellulitis, Haut- und Weichteilinfektion',
    application: 'Verweigerung',
    category: 'haut',
    majorSignalIds: [
      'haut__rasch_ausbreitende_roetung', 'haut__starke_schmerzen', 'haut__dunkle_verfaerbung',
      'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme', 'neuro__neue_verwirrtheit',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Erysipel/Zellulitis'],
    consequences: ['Gewebeverlust, Blutvergiftung, Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Ektope Schwangerschaft [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'extrauteringraviditaet-verdacht-verweigerung',
    name: 'Ektope Schwangerschaft',
    name_alt: 'Eileiterschwangerschaft, ektope Schwangerschaft, EUG, Schwangerschaft außerhalb der Gebärmutter, Extrauterine Schwangerschaft, Extrauteringravidität',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__starke_einseitige_unterbauchschmerzen', 'abdomen__zunehmende_schmerzen',
      'gyn__schulterspitzenschmerz', 'gyn__vaginale_blutung', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Ektope Schwangerschaft'],
    consequences: ['inneren Blutungen, Kreislaufversagen, Verlust des Eileiters oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Schwere Extremitätenverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'extremitaetenverletzung-schwer-verweigerung',
    name: 'Schwere Extremitätenverletzung',
    name_alt: 'Extremitätentrauma, schwere Armverletzung, schwere Beinverletzung, Frakturverdacht, Luxationsverdacht',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'extremitaet__sensomotorikstoerung',
      'extremitaet__zunehmende_schmerzen',
      'extremitaet__gespannte_schwellung',
      'extremitaet__durchblutungszeichen',
      'wunde__starke_anhaltende_blutung',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Schwere Extremitätenverletzung'],
    consequences: ['Gefäß-/Nervenschäden, Funktionsverlust, einer Amputation oder lebensbedrohlichem Blutverlust'],
  },

  {
    id: 'kompartmentsyndrom-verdacht-verweigerung',
    parentId: 'extremitaetenverletzung-schwer-verweigerung',
    name: 'Kompartmentsyndrom',
    name_alt: 'Logensyndrom, Muskellogensyndrom, akutes Kompartmentsyndrom, Druckanstieg in der Muskelloge, Kompartmentsyndrom',
    majorSignalIds: ['extremitaet__starke_dehnungsschmerzen'],
    minorSignalIds: [],
    diagnoses: ['Kompartmentsyndrom'],
    consequences: ['Nerven-/Muskelschäden, Amputation, Nierenversagen oder dem Tod'],
  },

  {
    id: 'amputationsverletzung-verweigerung',
    parentId: 'extremitaetenverletzung-schwer-verweigerung',
    name: 'Amputationsverletzung',
    name_alt: 'Traumatische Amputation, Teilamputation, abgetrennter Finger, abgetrenntes Körperteil',
    majorSignalIds: ['neuro__neue_bewusstlosigkeit'],
    minorSignalIds: [],
    diagnoses: ['Amputationsverletzung'],
    consequences: ['Blutverlust, Verlust der Wiederannähbarkeit, bleibender Behinderung oder dem Tod'],
  },

  {
    id: 'hueftverletzung-verweigerung',
    parentId: 'extremitaetenverletzung-schwer-verweigerung',
    name: 'Hüftverletzung',
    name_alt: 'Hüfttrauma, Hüftsturz, Sturz auf die Hüfte, Schenkelhalsfraktur, Hüftfraktur, proximale Femurfraktur',
    majorSignalIds: ['huefte__starke_hueft_leistenschmerzen', 'extremitaet__belastungsunfaehigkeit'],
    minorSignalIds: [],
    diagnoses: ['Hüftverletzung'],
    consequences: ['Blutverlust, verschobenen Bruchstücken oder dauerhaft eingeschränkter Gehfähigkeit'],
  },

  {
    id: 'gelenkluxation-verweigerung',
    parentId: 'extremitaetenverletzung-schwer-verweigerung',
    name: 'Ausgerenktes Gelenk',
    name_alt: 'Ausrenkung, Verrenkung, Gelenk ausgekugelt, Schulterluxation, Ellenbogenluxation, Patellaluxation, Schulter ausgekugelt, Luxation, Gelenkluxation',
    majorSignalIds: ['extremitaet__fehlstellung'],
    minorSignalIds: [],
    diagnoses: ['Gelenkluxation'],
    consequences: ['Gefäß-/Nervenschäden, bleibender Instabilität oder Funktionsverlust'],
  },

  // -------------------------------------------------------------------------
  // Stumpfe Extremitätenverletzung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Stumpfe Extremitätenverletzung',
    name_alt: 'Extremitätentrauma, Extremitätenverletzung, Armverletzung, Beinverletzung, Prellung, Verstauchung, Kontusion, Distorsion, Sportverletzung, Armtrauma, Beintrauma',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'extremitaet__starke_rasch_zunehmende_schmerzen',
      'extremitaet__neue_taubheit',
      'extremitaet__durchblutungszeichen',
      'extremitaet__fehlstellung',
    ],
    minorSignalIds: [
      'trauma__anhaltende_leichte_schmerzen',
      'trauma__anhaltende_schwellung',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Stumpfe Extremitätenverletzung'],
    consequences: ['einem übersehenen Bruch, einer Bandverletzung oder anhaltender Bewegungseinschränkung'],
  },

  {
    id: 'schulterverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Schulterverletzung',
    name_alt: 'Schulterprellung, Schultertrauma, Schulterkontusion, Sturz auf die Schulter, Schultereckgelenk, AC-Gelenk, Schulterverletzung, Schulterzerrung',
    majorSignalIds: ['hand__kalte_blasse_finger'],
    minorSignalIds: ['schulter__anhaltende_schwaeche_beim_heben'],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Schulterverletzung'],
    consequences: ['bleibender Armschwäche bei übersehenem Bruch oder Sehnenverletzung'],
  },

  {
    id: 'ellenbogen-unterarmverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Ellenbogen- und Unterarmverletzung',
    name_alt: 'Ellenbogenprellung, Ellbogenprellung, Unterarmprellung, Ellenbogentrauma, Unterarmverletzung, Sturz auf den Ellenbogen, Ellbogenverletzung, Unterarmtrauma',
    majorSignalIds: ['hand__kalte_blasse_finger'],
    minorSignalIds: ['ellenbogen__anhaltende_streckhemmung'],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Ellenbogen- und Unterarmverletzung'],
    consequences: ['bleibender Bewegungseinschränkung des Arms bei übersehenem Bruch'],
  },

  {
    id: 'hand-handgelenkverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Hand- und Handgelenkverletzung',
    name_alt: 'Handprellung, Handgelenksprellung, Handgelenksdistorsion, Handgelenk verstaucht, Sturz auf die Hand, Mittelhandprellung, Handwurzelverletzung, Handgelenkverletzung, Handgelenktrauma',
    majorSignalIds: ['hand__kalte_blasse_finger'],
    minorSignalIds: [
      'hand__anhaltender_daumenseitiger_handgelenkschmerz',
      'hand__anhaltende_greifbeschwerden',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Hand- und Handgelenkverletzung'],
    consequences: ['gestörter Knochenheilung oder bleibendem Greifkraftverlust bei übersehenem Bruch'],
  },

  {
    id: 'finger-daumenverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Finger- und Daumenverletzung',
    name_alt: 'Fingerprellung, Fingerquetschung, Finger eingeklemmt, Finger gestaucht, Fingerdistorsion, Daumen verstaucht, Daumenprellung, Daumenverletzung, Fingerverletzung',
    majorSignalIds: ['hand__kalte_blasse_finger'],
    minorSignalIds: ['hand__anhaltende_greifbeschwerden'],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Finger- und Daumenverletzung'],
    consequences: ['bleibendem Greifverlust bei übersehenem Bruch, Band- oder Sehnenverletzung'],
  },

  {
    id: 'knieverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Knieverletzung',
    name_alt: 'Knieprellung, Knieverdrehung, Kniedistorsion, Knie verdreht, Knietrauma, Kniescheibenprellung, Knietorsion',
    majorSignalIds: ['fuss__kalte_blasse_zehen'],
    minorSignalIds: [],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Knieverletzung'],
    consequences: ['bleibender Instabilität bei übersehenem Bruch, Meniskus- oder Bandschaden'],
  },

  {
    id: 'sprunggelenkverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Sprunggelenkverletzung',
    name_alt: 'Sprunggelenksdistorsion, Knöchelverstauchung, Sprunggelenk verstaucht, Fuß umgeknickt, Umknicktrauma, OSG-Distorsion, Supinationstrauma, Außenbandverletzung, Knöchelverletzung, Sprunggelenktrauma',
    majorSignalIds: ['fuss__kalte_blasse_zehen'],
    minorSignalIds: ['sprunggelenk__wiederkehrendes_wegknicken'],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Sprunggelenkverletzung'],
    consequences: ['anhaltender Instabilität bei übersehenem Knöchelbruch oder Bandschaden'],
  },

  {
    id: 'fuss-mittelfussverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Fußverletzung',
    name_alt: 'Fußprellung, Mittelfußprellung, Mittelfußverletzung, Fußrückenprellung, Vorfußprellung, Fußwurzeltrauma, Fußquetschung, Fußtrauma',
    majorSignalIds: ['fuss__kalte_blasse_zehen'],
    minorSignalIds: ['fuss__anhaltender_abrollschmerz'],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Fußverletzung'],
    consequences: ['bleibenden Gehbeschwerden bei übersehenem Bruch oder instabiler Mittelfußverletzung'],
  },

  {
    id: 'zehenverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Zehenverletzung',
    name_alt: 'Zehenprellung, Zehe gestoßen, Zeh angestoßen, Zehenquetschung, Großzehenverletzung, Kleinzehenverletzung',
    majorSignalIds: ['fuss__kalte_blasse_zehen'],
    minorSignalIds: ['fuss__anhaltender_abrollschmerz'],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Zehenverletzung'],
    consequences: ['Fehlstellung oder anhaltenden Gehbeschwerden bei übersehenem Zehenbruch'],
  },

  {
    id: 'muskelprellung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Muskelprellung',
    name_alt: 'Muskelkontusion, Oberschenkelprellung, Unterschenkelprellung, Wadenprellung, Oberarmprellung, Pferdekuss, Eisbein',
    majorSignalIds: ['extremitaet__gespannte_schwellung'],
    minorSignalIds: [],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Muskelprellung'],
    consequences: ['einem größeren Bluterguss, Druckschäden im Muskel oder anhaltendem Kraftverlust'],
  },

  {
    id: 'muskelzerrung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Muskelzerrung',
    name_alt: 'Zerrung, Sportzerrung, Wadenzerrung, Oberschenkelzerrung, Adduktorenzerrung, Muskelüberdehnung, Muskelzerrung',
    majorSignalIds: ['extremitaet__gespannte_schwellung'],
    minorSignalIds: [],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['Muskelzerrung'],
    consequences: ['Blutergüssen oder anhaltendem Kraftverlust bei übersehenem Muskelriss'],
  },

  // -------------------------------------------------------------------------
  // Fieber beim Säugling unter 3 Monaten [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'fieber-saeugling-unter-drei-monaten-verweigerung',
    name: 'Fieber beim Säugling unter 3 Monaten',
    name_alt: 'Fieber beim jungen Säugling, Neugeborenenfieber, Säuglingsfieber, fieberndes Baby, Fieber unter drei Monaten',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'paediatrie__fieber_ab_38',
      'paediatrie__trinkschwaeche',
      'paediatrie__wenige_nasse_windeln',
      'paediatrie__schlaff_teilnahmslos',
      'paediatrie__angestrengte_atmung',
      'pulmo__atempausen',
      'haut__nicht_wegdrueckbare_flecken',
      'neuro__neue_krampfanfaelle',
    ],
    minorSignalIds: [],
    diagnoses: ['Fieber beim Säugling unter 3 Monaten'],
    consequences: ['Blutvergiftung, Hirnhautentzündung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Infekt mit Sepsisverdacht [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'fieber-infekt-sepsis-verweigerung',
    name: 'Infekt mit Sepsisverdacht',
    name_alt: 'Sepsis, Blutvergiftung, schwere Infektion, septisches Krankheitsbild, Sepsisverdacht',
    application: 'Verweigerung',
    category: 'infekt',
    majorSignalIds: [
      'infekt__fieber_schuettelfrost',
      'neuro__bewusstseinsstoerung',
      'pulmo__neue_luftnot',
      'kreislauf__neue_probleme',
      'uro__anhaltende_oligurie_anurie',
      'haut__nicht_wegdrueckbare_flecken',
    ],
    minorSignalIds: [],
    diagnoses: ['Sepsisverdacht'],
    consequences: ['septischem Schock, Organversagen, bleibenden Organschäden oder dem Tod'],
  },

  {
    id: 'fieber-neutropenie-immunsuppression-verweigerung',
    parentId: 'fieber-infekt-sepsis-verweigerung',
    name: 'Fieber bei Abwehrschwäche',
    name_alt: 'Febrile Neutropenie, neutropenisches Fieber, Fieber unter Chemotherapie, Fieber bei Abwehrschwäche, Immunsuppression, Immundefekt, Fieber bei Immunsuppression',
    majorSignalIds: ['neuro__zunehmende_muskelschwaeche'],
    minorSignalIds: [],
    diagnoses: ['Fieber bei Immunsuppression'],
    consequences: ['rasch fortschreitender Infektion, Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Fieberhafter Infekt [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'fieberhafter-infekt-leicht-bvo',
    name: 'Fieberhafter Infekt',
    name_alt: 'Grippaler Infekt, fieberhafte Infektion, Infekt mit Fieber, Infektbeschwerden, Viraler Infekt',
    application: 'BvO',
    category: 'infekt',
    majorSignalIds: [
      'pulmo__neue_luftnot',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_nackensteifigkeit',
      'haut__nicht_wegdrueckbare_flecken',
      'stoffwechsel__fehlende_trinkfaehigkeit',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'infekt__anhaltendes_fieber',
    ],
    diagnoses: ['Fieberhafter Infekt'],
    consequences: ['Flüssigkeitsmangel oder Ausbreitung einer übersehenen bakteriellen Infektion'],
  },

  {
    id: 'bronchitis-ohne-atemnot-bvo',
    parentId: 'fieberhafter-infekt-leicht-bvo',
    name: 'Akute Bronchitis',
    name_alt: 'Bronchialinfekt, Bronchialkatarrh, Bronchienentzündung, Husten bei Infekt',
    majorSignalIds: ['thorax__schmerzen_druck', 'pulmo__relevante_haemoptyse', 'neuro__zunehmende_schlaefrigkeit'],
    minorSignalIds: ['pulmo__anhaltender_husten', 'pulmo__blutspuren_im_auswurf'],
    diagnoses: ['Akute Bronchitis'],
    consequences: ['zunehmenden Atembeschwerden oder Folgen einer übersehenen Lungenentzündung'],
  },

  {
    id: 'halsschmerzen-ohne-schluck-atemstoerung-bvo',
    parentId: 'fieberhafter-infekt-leicht-bvo',
    name: 'Halsschmerzen',
    name_alt: 'Rachenschmerzen, Halsweh, Pharyngitis, Rachenentzündung',
    majorSignalIds: [
      'pulmo__stridor',
      'hno__speichel_nicht_schluckbar',
      'hno__zunge_rachenschwellung',
      'hno__kieferklemme',
      'hno__kloessige_stimme',
    ],
    minorSignalIds: ['hno__anhaltende_halsschmerzen'],
    diagnoses: ['Halsschmerzen'],
    consequences: ['Abszessbildung, Schluckunfähigkeit oder Atemwegsverschluss'],
  },

  // -------------------------------------------------------------------------
  // Fremdkörperaspiration [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'fremdkoerperaspiration-verdacht-verweigerung',
    name: 'Fremdkörperaspiration',
    name_alt: 'Fremdkörper eingeatmet, Atemwegsfremdkörper, Fremdkörper in der Luftröhre, Aspiration eines Fremdkörpers, Verschlucken',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'pulmo__anhaltender_husten', 'pulmo__stridor', 'pulmo__zyanose',
      'pulmo__atempausen', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Fremdkörperaspiration'],
    consequences: ['Atemwegsverschluss, Lungenentzündung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Grünes Erbrechen beim Kind [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'galliges-erbrechen-kind-verweigerung',
    name: 'Grünes Erbrechen beim Kind',
    name_alt: 'Grünes Erbrechen, galliges Spucken, grünliches Erbrochenes, gallefarbenes Erbrechen, Biliöses Erbrechen, Galliges Erbrechen beim Kind',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'abdomen__gruenes_erbrechen', 'abdomen__hart_geblaeht', 'abdomen__zunehmende_schmerzen',
      'abdomen__blut_im_stuhl', 'paediatrie__schlaff_teilnahmslos', 'paediatrie__wenige_nasse_windeln',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Galliges Erbrechen beim Kind'],
    consequences: ['absterbendem Darmgewebe, Darmdurchbruch, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Kontakt mit Haushaltschemikalien [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'haushaltsstoffexposition-abgeklaert-bvo',
    name: 'Kontakt mit Haushaltschemikalien',
    name_alt: 'Haushaltsstoffexposition, Reinigungsmittelkontakt, Putzmittelkontakt, Haushaltsmittel verschluckt',
    application: 'BvO',
    category: 'intox',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'hno__speichel_nicht_schluckbar', 'abdomen__anhaltendes_erbrechen',
      'neuro__zunehmende_schlaefrigkeit', 'neuro__neue_krampfanfaelle', 'augen__starke_augenschmerzen',
    ],
    minorSignalIds: [
      'pulmo__anhaltender_husten', 'haut__zunehmende_lokale_roetung', 'stoffwechsel__wiederkehrende_uebelkeit',
    ],
    diagnoses: ['Kontakt mit Haushaltschemikalien'],
    consequences: ['verzögerten Atemwegsbeschwerden, Schleimhautschäden oder Lungenschädigung durch Aspiration'],
  },

  // -------------------------------------------------------------------------
  // Würgen oder Druck am Hals [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'halskompression-strangulation-verweigerung',
    name: 'Würgen oder Druck am Hals',
    name_alt: 'Strangulation, Würgen am Hals, Drosselung, Druck auf den Hals, Gewalt am Hals, Halskompression',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'hno__heiserkeit', 'hno__zunehmende_gesichtsschwellung', 'hno__speichel_nicht_schluckbar',
      'pulmo__stridor', 'pulmo__neue_luftnot', 'neuro__neue_sprachstoerung',
      'neuro__neue_einseitige_schwaeche', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Halskompression'],
    consequences: ['verzögertem Atemwegsverschluss, Schlaganfall, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Bluthusten [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'haemoptysen-relevant-wiederholt-verweigerung',
    name: 'Bluthusten',
    name_alt: 'Hämoptyse, Hämoptysen, Hämoptoe, blutiger Auswurf',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__relevante_haemoptyse', 'pulmo__neue_luftnot', 'thorax__schmerzen_druck', 'pulmo__zyanose',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Bluthusten'],
    consequences: ['Lungenblutung, Atemwegsverschluss, Atem-/Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Hämorrhoidenbeschwerden [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'haemorrhoidalbeschwerden-ohne-relevante-blutung-bvo',
    name: 'Hämorrhoidenbeschwerden',
    name_alt: 'Hämorrhoiden, Hämorrhoidalleiden, Hämorriden, juckende Hämorrhoiden, Hämorrhoidalbeschwerden',
    application: 'BvO',
    category: 'gastro',
    majorSignalIds: [
      'abdomen__starke_rektalblutung', 'abdomen__teerstuhl', 'abdomen__starke_afterschmerzen',
      'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'abdomen__geringe_wiederkehrende_blutspuren',
    ],
    diagnoses: ['Hämorrhoidalleiden'],
    consequences: ['Blutarmut oder Ausbreitung eines übersehenen Abszesses'],
  },

  // -------------------------------------------------------------------------
  // Problem mit Katheterschlauch oder Urinbeutel [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'harnkatheter-aeusseres-versorgungsproblem-behoben-bvo',
    name: 'Problem mit Katheterschlauch oder Urinbeutel',
    name_alt: 'Blasenkatheter abgeknickt, Katheterbeutel, DK-Schlauch, Urinbeutel, Harnkatheter, Dauerkatheter, Katheterschlauch, Schlauch- oder Beutelproblem am Harnkatheter',
    application: 'BvO',
    category: 'uro',
    majorSignalIds: [
      'katheter__verminderter_fehlender_urinabfluss',
      'katheter__herausgerutscht',
      'uro__starke_blasen_flankenschmerzen',
      'uro__gerinnsel_im_urin',
      'wunde__starke_anhaltende_blutung',
      'infekt__fieber_schuettelfrost',
      'neuro__neue_verwirrtheit',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'katheter__geringe_leckage_bei_normalem_abfluss',
      'uro__geringe_blutspuren_urin',
      'haut__zunehmende_lokale_roetung',
    ],
    minorSpecialist: 'Urologen',
    diagnoses: ['Mechanische Störung der Katheterableitung'],
    consequences: ['erneutem Harnverhalt, Blasenüberdehnung oder aufsteigender Harnwegsinfektion'],
  },

  // -------------------------------------------------------------------------
  // Harnwegsinfekt [BvO]
  // Fachliche Orientierung, abgerufen am 29.12.2026:
  // https://www.gesundheitsinformation.de/akute-blasenentzuendung.html
  // -------------------------------------------------------------------------

  {
    id: 'harnwegsinfekt-bvo',
    name: 'Harnwegsinfekt',
    name_alt: 'HWI, Harnwegsinfektion, Blasenentzündung, Zystitis, Cystitis, Dysurie, Brennen beim Wasserlassen',
    application: 'BvO',
    category: 'uro',
    majorSignalIds: [
      'infekt__fieber_schuettelfrost', 'uro__neue_flankenschmerzen', 'abdomen__anhaltendes_erbrechen',
      'uro__harndrang_ohne_entleerung', 'uro__gerinnsel_im_urin', 'neuro__neue_verwirrtheit',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'uro__anhaltendes_brennen_beim_wasserlassen', 'uro__anhaltender_haeufiger_harndrang',
      'uro__geringe_blutspuren_urin',
    ],
    minorSpecialist: 'Urologen',
    diagnoses: ['Harnwegsinfekt'],
    consequences: [],
  },

  // -------------------------------------------------------------------------
  // Komplikation am Harnkatheter [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'harnkatheterkomplikation-verweigerung',
    name: 'Komplikation am Harnkatheter',
    name_alt: 'Blasenkatheter verstopft, Katheterleckage, DK disloziert, Katheter fördert nicht, Dauerkatheterproblem, Harnkatheter, DK, Dauerkatheter, Harnkatheterkomplikation',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'katheter__verminderter_fehlender_urinabfluss',
      'katheter__herausgerutscht',
      'uro__starke_blasen_flankenschmerzen',
      'uro__gerinnsel_im_urin',
      'wunde__starke_anhaltende_blutung',
      'infekt__fieber_schuettelfrost',
      'neuro__neue_verwirrtheit',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Komplikation am Harnkatheter'],
    consequences: [
      'einem Harnstau, Blasen-/Nierenschäden, anhaltenden Blutungen oder einer Blutvergiftung',
    ],
  },

  {
    id: 'suprapubischer-katheter-disloziert-verweigerung',
    parentId: 'harnkatheterkomplikation-verweigerung',
    name: 'Verrutschter Bauchdeckenkatheter',
    name_alt: 'SPK herausgerutscht, Bauchdeckenkatheter herausgefallen, SPK-Dislokation, suprapubischer Blasenkatheter verrutscht, SPK, Suprapubischer Katheter, Verrutschter suprapubischer Katheter',
    majorSignalIds: ['abdomen__zunehmende_schmerzen'],
    minorSignalIds: [],
    diagnoses: ['Dislokation des suprapubischen Katheters'],
    consequences: ['Katheterkanalverschluss, notwendiger Neuanlage oder Blasen-/Nierenschäden'],
  },

  // -------------------------------------------------------------------------
  // Gürtelrose [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'herpes-zoster-ohne-risikobeteiligung-bvo',
    name: 'Gürtelrose',
    name_alt: 'Herpes zoster, Zoster, Herpes-Zoster-Ausschlag, schmerzhafter Bläschenausschlag',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'haut__blaeschen_auge_nase_ohr', 'augen__starke_augenschmerzen',
      'sehstoerung__rasche_sehverschlechterung', 'hno__ploetzliche_hoerminderung', 'neuro__gesichtslaehmung',
      'haut__grossflaechige_blaeschenausbreitung',
    ],
    minorSignalIds: [
      'haut__anhaltende_brennende_schmerzen', 'haut__eitriges_sekret',
    ],
    diagnoses: ['Herpes zoster'],
    consequences: ['anhaltenden Nervenschmerzen, bleibenden Seh-/Hörschäden oder Infektionsausbreitung'],
  },

  // -------------------------------------------------------------------------
  // Hitzschlag [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'hitzeerkrankung-neurologische-auffaelligkeiten-verweigerung',
    name: 'Hitzschlag',
    name_alt: 'Hitzeerkrankung, Überhitzung mit Verwirrtheit, Hitzschlagverdacht, belastungsbedingter Hitzschlag, Hyperthermie',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung',
      'neuro__neue_gangunsicherheit',
      'neuro__neue_krampfanfaelle',
      'kreislauf__neue_probleme',
      'uro__dunkelbrauner_urin',
      'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [],
    diagnoses: ['Hitzschlag'],
    consequences: ['Hirnschäden, Muskelzerfall, Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Hitzeerschöpfung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'hitzeerschoepfung-gebessert-bvo',
    name: 'Hitzeerschöpfung',
    name_alt: 'Hitzeexhaustion, Erschöpfung durch Hitze, Hitzeschwäche, Kreislaufbeschwerden bei Hitze',
    application: 'BvO',
    category: 'umwelt',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung',
      'neuro__neue_gangunsicherheit',
      'neuro__neue_krampfanfaelle',
      'kreislauf__neue_probleme',
      'abdomen__anhaltendes_erbrechen',
      'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [
      'stoffwechsel__wiederkehrende_uebelkeit',
    ],
    diagnoses: ['Hitzeerschöpfung'],
    consequences: ['erneuter Überwärmung, Austrocknung oder Kreislaufversagen'],
  },

  // -------------------------------------------------------------------------
  // Hitzekrämpfe [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'hitzekraempfe-ruecklaeufig-bvo',
    name: 'Hitzekrämpfe',
    name_alt: 'Muskelkrämpfe bei Hitze, hitzebedingte Muskelkrämpfe, Belastungskrämpfe bei Hitze',
    application: 'BvO',
    category: 'umwelt',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung',
      'kreislauf__neue_probleme',
      'muskeln__starke_schmerzen_schwellung',
      'neuro__zunehmende_muskelschwaeche',
      'uro__dunkelbrauner_urin',
      'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [
      'neuro__muskelkraempfe',
    ],
    diagnoses: ['Hitzekrämpfe'],
    consequences: ['anhaltenden Elektrolytstörungen, Muskelzerfall, Nierenschäden oder Kreislaufkollaps'],
  },

  // -------------------------------------------------------------------------
  // Hyperventilation/Panikattacke [BvO]
  // Fachliche Orientierung, abgerufen am 03.12.2026:
  // https://www.nhs.uk/mental-health/conditions/panic-disorder/
  // https://medlineplus.gov/ency/article/003071.htm
  // -------------------------------------------------------------------------

  {
    id: 'hyperventilation-panikattacke-bvo',
    name: 'Hyperventilation/Panikattacke',
    name_alt: 'Hyperventilationssyndrom, Panik, Angstanfall, Angstattacke, psychogene Hyperventilation, Hyperventilation / Panikattacke',
    application: 'BvO',
    category: 'psych',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'thorax__schmerzen_druck', 'pulmo__zyanose',
      'neuro__neue_bewusstlosigkeit', 'neuro__neue_verwirrtheit', 'kreislauf__anhaltendes_herzrasen',
    ],
    minorSignalIds: [
      'psych__wiederkehrende_angstzustaende', 'psych__anhaltende_alltagsbeeintraechtigung',
    ],
    diagnoses: ['Hyperventilation', 'Panikattacke'],
    consequences: ['wiederkehrenden Beschwerden oder einer übersehenen Herz- oder Lungenerkrankung'],
  },

  // -------------------------------------------------------------------------
  // Überzuckerung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'hyperglykaemie-schwer-verweigerung',
    name: 'Überzuckerung',
    name_alt: 'Überzuckerung, hoher Blutzucker, hyperglykämische Entgleisung, entgleister Diabetes, Hyperglykämie',
    application: 'Verweigerung',
    category: 'stoffwechsel',
    majorSignalIds: [
      'stoffwechsel__starker_durst_polyurie',
      'abdomen__anhaltendes_erbrechen',
      'abdomen__zunehmende_schmerzen',
      'stoffwechsel__tiefe_schnelle_atmung',
      'neuro__bewusstseinsstoerung',
      'stoffwechsel__fehlende_trinkfaehigkeit',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Hyperglykämie'],
    consequences: ['Austrocknung, Übersäuerung, Bewusstlosigkeit, Organversagen oder dem Tod'],
  },

  {
    id: 'diabetische-ketoazidose-verdacht-verweigerung',
    parentId: 'hyperglykaemie-schwer-verweigerung',
    name: 'Diabetische Ketoazidose',
    name_alt: 'DKA, ketoazidotische Entgleisung, diabetische Übersäuerung, Ketoazidose bei Diabetes',
    majorSignalIds: ['stoffwechsel__fruchtiger_atem'],
    minorSignalIds: [],
    diagnoses: ['Diabetische Ketoazidose'],
    consequences: ['Übersäuerung, Herzrhythmusstörungen, Bewusstlosigkeit, Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Unterzuckerung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'hypoglykaemie-bvo',
    name: 'Unterzuckerung',
    name_alt: 'Hypoglykämie, Hypo, Blutzuckerabfall, niedriger Blutzucker',
    application: 'BvO',
    category: 'stoffwechsel',
    majorSignalIds: [
      'stoffwechsel__unterzucker_trotz_zucker',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_krampfanfaelle',
    ],
    minorSignalIds: ['stoffwechsel__wiederkehrende_unterzuckerungszeichen'],
    diagnoses: ['Hypoglykämie'],
    consequences: ['einer erneuten Unterzuckerung mit Bewusstseinsverlust oder Krampfanfall'],
  },

  // -------------------------------------------------------------------------
  // Anhaltende/erneute Unterzuckerung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'hypoglykaemie-verweigerung',
    name: 'Anhaltende/erneute Unterzuckerung',
    name_alt: 'Hypoglykämie, Unterzuckerung, niedriger Blutzucker, rezidivierende Hypoglykämie, Anhaltende oder erneute Unterzuckerung',
    application: 'Verweigerung',
    category: 'stoffwechsel',
    majorSignalIds: [
      'stoffwechsel__unterzucker_trotz_zucker',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_krampfanfaelle',
    ],
    minorSignalIds: [],
    diagnoses: ['Anhaltende/erneute Hypoglykämie'],
    consequences: ['erneuter Unterzuckerung, Krampfanfällen, Bewusstlosigkeit oder bleibenden Hirnschäden'],
  },

  // -------------------------------------------------------------------------
  // ICD-Schockabgabe [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'icd-schockabgabe-risikomerkmale-verweigerung',
    name: 'ICD-Schockabgabe',
    name_alt: 'Defibrillatorschock, ICD hat ausgelöst, implantierter Defibrillator, ICD-Schock, AICD',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'kreislauf__erneute_icd_schocks', 'kreislauf__anhaltendes_herzrasen', 'thorax__schmerzen_druck',
      'pulmo__neue_luftnot', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['ICD-Schockabgabe'],
    consequences: ['erneuten Herzrhythmusstörungen, Schockabgaben, Kreislaufstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Interkostalneuralgie [BvO]
  // Fachliche Orientierung zur Abgrenzung dringlicher Brustbeschwerden, abgerufen am 03.12.2026:
  // https://www.nhs.uk/symptoms/chest-pain/
  // -------------------------------------------------------------------------

  {
    id: 'interkostalneuralgie-bvo',
    name: 'Interkostalneuralgie',
    name_alt: 'Intercostalneuralgie, Zwischenrippenschmerz, Zwischenrippenneuralgie, interkostaler Schmerz',
    application: 'BvO',
    category: 'neuro',
    majorSignalIds: [
      'thorax__neuer_anhaltender_druck', 'thorax__stark_zunehmende_schmerzen',
      'pulmo__neue_luftnot', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [
      'thorax__wiederkehrende_leichte_bewegungsschmerzen', 'haut__schmerzhafte_blaeschen',
    ],
    diagnoses: ['Interkostalneuralgie'],
    consequences: ['anhaltenden Nervenschmerzen oder einer übersehenen Herz- oder Lungenerkrankung'],
  },

  // -------------------------------------------------------------------------
  // Vergiftung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'intoxikation-unklar-verweigerung',
    name: 'Vergiftung',
    name_alt: 'Intoxikation, Giftkontakt, Überdosierung, Vergiftungsverdacht',
    application: 'Verweigerung',
    category: 'intox',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung',
      'pulmo__atemdepression',
      'pulmo__neue_luftnot',
      'neuro__neue_krampfanfaelle',
      'thorax__schmerzen_druck',
      'kreislauf__anhaltendes_herzrasen',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Vergiftung'],
    consequences: ['verzögertem Atemstillstand, Herzrhythmusstörungen, Krampfanfällen, Organschäden oder dem Tod'],
  },

  {
    id: 'giftpilzaufnahme-moeglich-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Pilzvergiftung',
    name_alt: 'Giftpilz, Pilzintoxikation, Pilzverzehr, Pilzmahlzeit, Pilze gegessen',
    majorSignalIds: [
      'intox__uebelkeit_erbrechen',
      'abdomen__durchfall',
      'abdomen__zunehmende_schmerzen',
      'stoffwechsel__gelbfaerbung',
      'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [],
    diagnoses: ['Pilzvergiftung'],
    consequences: ['verzögertem Leber-/Nierenversagen, Gerinnungsstörungen, Transplantationspflicht oder dem Tod'],
  },

  {
    id: 'opioidintoxikation-nach-antagonisierung-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Opioidvergiftung nach Naloxon',
    name_alt: 'Opioidintoxikation, Opiatüberdosierung, Naloxongabe, Opioidantagonisierung, Naloxon, Heroinüberdosierung',
    majorSignalIds: ['pulmo__zyanose'],
    minorSignalIds: [],
    diagnoses: ['Opioidvergiftung nach Naloxon'],
    consequences: ['erneuter Atemlähmung nach nachlassender Naloxonwirkung, Hirnschäden oder dem Tod'],
  },

  {
    id: 'paracetamolueberdosierung-verdacht-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Paracetamolüberdosierung',
    name_alt: 'Paracetamolvergiftung, Paracetamolintoxikation, PCM-Überdosierung, Paracetamol zu viel eingenommen, PCM',
    majorSignalIds: [
      'intox__uebelkeit_erbrechen',
      'abdomen__zunehmende_schmerzen',
      'stoffwechsel__gelbfaerbung',
      'blutung__nase_zahnfleisch',
      'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [],
    diagnoses: ['Paracetamolüberdosierung'],
    consequences: ['verzögertem Leberversagen, Hirnschwellung, Transplantationspflicht oder dem Tod'],
  },

  {
    id: 'sedativa-mischintoxikation-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Schlafmittel- oder Mischvergiftung',
    name_alt: 'Schlafmittelvergiftung, Beruhigungsmittel, Benzodiazepinintoxikation, Mischvergiftung, Sedativa, Benzodiazepine, Sedativa- oder Mischintoxikation',
    majorSignalIds: ['pulmo__zyanose'],
    minorSignalIds: [],
    diagnoses: ['Sedativa-/Mischintoxikation'],
    consequences: ['verzögerter Atemlähmung, Ersticken an Erbrochenem, Hirnschäden oder dem Tod'],
  },

  {
    id: 'stimulanzienintoxikation-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Stimulanzienvergiftung',
    name_alt: 'Stimulanzienintoxikation, Amphetaminintoxikation, Kokainintoxikation, Sympathomimetika, Amphetamin, Kokain, MDMA',
    majorSignalIds: [
      'umwelt__sehr_heisse_haut',
      'psych__schwere_erregung',
      'neuro__blitzartiger_maximalkopfschmerz',
      'neuro__neue_einseitige_schwaeche',
    ],
    minorSignalIds: [],
    diagnoses: ['Stimulanzienvergiftung'],
    consequences: ['Herzinfarkt, Hirnblutung, gefährlicher Überhitzung, Organversagen oder dem Tod'],
  },

  {
    id: 'aetzende-substanz-verschluckt-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Ätzmittel verschluckt',
    name_alt: 'Verätzung der Speiseröhre, Lauge verschluckt, Säure verschluckt, Ingestion von Ätzmitteln',
    majorSignalIds: [
      'hno__speichel_nicht_schluckbar',
      'hno__heiserkeit',
      'pulmo__stridor',
      'abdomen__zunehmende_schmerzen',
      'abdomen__blutiges_erbrechen',
    ],
    minorSignalIds: [],
    diagnoses: ['Ätzmittel verschluckt'],
    consequences: ['Atemwegsverschluss, Speiseröhren-/Magendurchbruch, bleibenden Verengungen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Kind tritt nicht auf [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'kind-belastungsverweigerung-bein-verweigerung',
    name: 'Kind tritt nicht auf',
    name_alt: 'Belastungsverweigerung, Kind läuft nicht, Kind belastet Bein nicht, Gehverweigerung, Hinken beim Kind, Hüftschnupfen',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'extremitaet__belastungsunfaehigkeit', 'gelenk__zunehmende_schmerzen', 'gelenk__zunehmende_schwellung',
      'gelenk__roetung_ueberwaermung', 'infekt__fieber_schuettelfrost', 'extremitaet__sensibilitaetsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Belastungsverweigerung beim Kind'],
    consequences: ['bleibenden Knochen-/Gelenkschäden oder Blutvergiftung bei übersehener Verletzung oder Infektion'],
  },

  // -------------------------------------------------------------------------
  // Hautabszess [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'hautabszess-klein-oberflaechlich-bvo',
    name: 'Hautabszess',
    name_alt: 'Eiterbeule, Abszess der Haut, Eiteransammlung, kutaner Abszess',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'haut__rasch_ausbreitende_roetung', 'haut__starke_schmerzen', 'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'haut__lokale_entzuendungszeichen',
    ],
    diagnoses: ['Hautabszess'],
    consequences: ['zunehmender Eiteransammlung, Gewebeschäden oder Blutvergiftung'],
  },

  // -------------------------------------------------------------------------
  // Kontakt mit Kohlenmonoxid [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'kohlenmonoxidexposition-ohne-brand-verweigerung',
    name: 'Kontakt mit Kohlenmonoxid',
    name_alt: 'CO-Vergiftung, Kohlenmonoxidvergiftung, CO-Intoxikation, Kohlenmonoxid eingeatmet, CO-Exposition, Kohlenmonoxidexposition',
    application: 'Verweigerung',
    category: 'intox',
    majorSignalIds: [
      'neuro__ploetzliche_starke_kopfschmerzen',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_gangunsicherheit',
      'neuro__erneute_gedaechtnisluecken',
      'thorax__schmerzen_druck',
      'pulmo__neue_luftnot',
      'neuro__neue_krampfanfaelle',
    ],
    minorSignalIds: [],
    diagnoses: ['Kohlenmonoxidexposition'],
    consequences: ['Sauerstoffmangel, Herzschäden, verzögerten bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Kontaktekzem [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'kontaktdermatitis-lokal-bvo',
    name: 'Kontaktekzem',
    name_alt: 'Kontaktdermatitis, Kontaktallergie, Reizekzem, irritatives Ekzem',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'hno__zunge_rachenschwellung', 'pulmo__neue_luftnot', 'haut__schleimhautwunden',
      'haut__grossflaechige_blaeschenausbreitung',
    ],
    minorSignalIds: [
      'haut__zunehmende_lokale_roetung',
      'haut__naessende_offene_stellen',
    ],
    diagnoses: ['Kontaktdermatitis'],
    consequences: ['anhaltender Hautentzündung, Hautschäden oder zusätzlicher bakterieller Infektion'],
  },

  // -------------------------------------------------------------------------
  // Krampfanfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'krampfanfall-neues-muster-erstmalig-verweigerung',
    name: 'Krampfanfall',
    name_alt: 'Krampfereignis, epileptischer Anfall, Erstanfall, Konvulsion',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__neue_krampfanfaelle', 'neuro__fehlende_erholung_nach_anfall', 'neuro__neue_einseitige_schwaeche',
      'neuro__neue_sprachstoerung', 'infekt__fieber_schuettelfrost', 'neuro__neue_nackensteifigkeit',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Krampfanfall'],
    consequences: ['anhaltenden Krampfanfällen, Verletzungen, Sauerstoffmangel, Hirnschäden oder dem Tod'],
  },

  {
    id: 'fieberkrampf-erstmalig-atypisch-verweigerung',
    parentId: 'krampfanfall-neues-muster-erstmalig-verweigerung',
    name: 'Fieberkrampf',
    name_alt: 'Fieberanfall, febriler Krampfanfall, Fieberkonvulsion, Krampfanfall bei Fieber',
    majorSignalIds: ['pulmo__zyanose', 'haut__nicht_wegdrueckbare_flecken', 'paediatrie__trinkschwaeche'],
    minorSignalIds: [],
    diagnoses: ['Fieberkrampf'],
    consequences: ['anhaltenden Krampfanfällen, Sauerstoffmangel oder Hirnschäden bei übersehener Hirnhaut-/Gehirnentzündung'],
  },

  // -------------------------------------------------------------------------
  // Flüssigkeitsmangel [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'fluessigkeitsmangel-ausgeglichen-bvo',
    name: 'Flüssigkeitsmangel',
    name_alt: 'Dehydratation, Dehydrierung, Austrocknung, Exsikkose',
    application: 'BvO',
    category: 'stoffwechsel',
    majorSignalIds: [
      'stoffwechsel__fehlende_trinkfaehigkeit',
      'abdomen__anhaltendes_erbrechen',
      'kreislauf__neue_probleme',
      'uro__anhaltende_oligurie_anurie',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: [
      'stoffwechsel__durst_mundtrockenheit',
      'neuro__leichter_lageschwindel',
    ],
    diagnoses: ['Flüssigkeitsmangel'],
    consequences: ['erneutem Flüssigkeitsmangel, Stürzen, Elektrolytstörungen oder einer Nierenschädigung'],
  },

  // -------------------------------------------------------------------------
  // Liquorshuntstörung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'liquorshunt-komplikation-verdacht-verweigerung',
    name: 'Liquorshuntstörung',
    name_alt: 'Shuntkomplikation, Hydrozephalusshunt, VP-Shunt, Liquorableitung, VP-Shunt-Störung, Shuntverschluss',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__ploetzliche_starke_kopfschmerzen', 'abdomen__anhaltendes_erbrechen',
      'infekt__fieber_schuettelfrost', 'shunt__roetung_schmerzen_verlauf', 'neuro__neue_nackensteifigkeit',
      'neuro__zunehmende_schlaefrigkeit', 'sehstoerung__neue_doppelbilder', 'neuro__neue_gangunsicherheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Liquorshuntstörung'],
    consequences: ['Hirndrucksteigerung, Infektionsausbreitung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Lungenembolie [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'lungenembolie-verdacht-verweigerung',
    name: 'Lungenembolie',
    name_alt: 'Lungenarterienembolie, LAE, Lungenthromboembolie, Blutgerinnsel in der Lunge',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'thorax__schmerzen_druck', 'pulmo__relevante_haemoptyse',
      'kreislauf__anhaltendes_herzrasen', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
      'extremitaet__einseitige_schwellung_schmerz',
    ],
    minorSignalIds: [],
    diagnoses: ['Lungenembolie'],
    consequences: ['Herzversagen, Kreislaufstillstand, bleibenden Organschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Blut im Urin [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'makrohaematurie-koagel-abflussstoerung-verweigerung',
    name: 'Blut im Urin',
    name_alt: 'Makrohämaturie, Hämaturie, blutiger Urin, Blutgerinnsel im Urin, Haematurie',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__gerinnsel_im_urin', 'uro__anhaltende_oligurie_anurie', 'abdomen__zunehmende_schmerzen',
      'uro__starke_flankenschmerzen', 'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Makrohämaturie'],
    consequences: ['Harnverhalt durch Blutgerinnsel, Blutverlust, Nierenschäden oder Kreislaufversagen'],
  },

  // -------------------------------------------------------------------------
  // Manische Episode [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'manische-episode-mit-gefaehrdung-verweigerung',
    name: 'Manische Episode',
    name_alt: 'Manie, manischer Schub, manische Enthemmung, manische Erregung',
    application: 'Verweigerung',
    category: 'psych',
    majorSignalIds: [
      'psych__erregung_gefaehrliches_verhalten',
      'psych__halluzinationen',
      'psych__fremdgefaehrdungsimpulse',
      'psych__suizidgedanken',
      'psych__zunehmende_selbstvernachlaessigung',
      'psych__schlaflosigkeit_mit_ueberaktivitaet',
    ],
    minorSignalIds: [],
    diagnoses: ['Manische Episode'],
    consequences: ['Selbst-/Fremdverletzungen, Selbstvernachlässigung, sozialen Schäden oder einem Suizid'],
  },

  // -------------------------------------------------------------------------
  // Medikamenteneinnahmefehler [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'medikamenteneinnahmefehler-niedrigrisiko-bvo',
    name: 'Medikamenteneinnahmefehler',
    name_alt: 'Fehleinnahme, Medikamentenverwechslung, doppelte Einnahme, Dosierungsfehler, Medikamentenfehler, Tabletten verwechselt',
    application: 'BvO',
    category: 'intox',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung',
      'pulmo__langsame_flache_atmung',
      'pulmo__neue_luftnot',
      'neuro__neue_krampfanfaelle',
      'kreislauf__anhaltendes_herzrasen',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Medikamenteneinnahmefehler'],
    consequences: ['verzögerten Kreislauf-/Bewusstseinsstörungen durch Medikamentenwirkung oder Wechselwirkungen'],
  },

  // -------------------------------------------------------------------------
  // Hirnhaut- oder Gehirnentzündung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'meningitis-enzephalitis-verdacht-verweigerung',
    name: 'Hirnhaut- oder Gehirnentzündung',
    name_alt: 'Hirnhautentzündung, Gehirnentzündung, Meningoenzephalitis, ZNS-Infektion, Meningitis oder Enzephalitis',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'infekt__fieber_schuettelfrost',
      'neuro__ploetzliche_starke_kopfschmerzen',
      'neuro__neue_nackensteifigkeit',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_krampfanfaelle',
      'haut__nicht_wegdrueckbare_flecken',
    ],
    minorSignalIds: [],
    diagnoses: ['Meningitis/Enzephalitis'],
    consequences: ['bleibenden Hirn-/Hörschäden, Krampfanfällen, Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Migräne [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'migraene-bekannt-unveraendert-bvo',
    name: 'Migräne',
    name_alt: 'Migräneattacke, Migräneanfall, Migränekopfschmerz, Migräne mit Aura',
    application: 'BvO',
    category: 'neuro',
    majorSignalIds: [
      'neuro__blitzartiger_maximalkopfschmerz',
      'neuro__fokale_ausfaelle',
      'neuro__neue_nackensteifigkeit',
      'infekt__fieber_schuettelfrost',
      'neuro__neue_verwirrtheit',
      'neuro__neue_krampfanfaelle',
      'stoffwechsel__fehlende_trinkfaehigkeit',
    ],
    minorSignalIds: [
      'neuro__wiederkehrende_typische_kopfschmerzen',
    ],
    diagnoses: ['Migräne'],
    consequences: ['anhaltenden Schmerzen, Austrocknung oder Folgen einer übersehenen Kopfschmerzursache'],
  },

  // -------------------------------------------------------------------------
  // Nabelschnurvorfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'nabelschnurvorfall-verdacht-verweigerung',
    name: 'Nabelschnurvorfall',
    name_alt: 'Nabelschnurprolaps, vorgefallene Nabelschnur, sichtbare Nabelschnur, tastbare Nabelschnur',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__sichtbare_nabelschnur', 'gyn__verminderte_kindsbewegungen', 'gyn__pressdrang',
      'gyn__starke_vaginale_blutung',
    ],
    minorSignalIds: [],
    diagnoses: ['Nabelschnurvorfall'],
    consequences: ['kindlichem Sauerstoffmangel, bleibenden Hirnschäden oder dem Tod des Kindes'],
  },

  // -------------------------------------------------------------------------
  // Nachblutung nach Mandel-OP [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'nachblutung-tonsillenoperation-verweigerung',
    name: 'Nachblutung nach Mandel-OP',
    name_alt: 'Tonsillennachblutung, Tonsillektomieblutung, Nachblutung nach Tonsillotomie, Blutung nach Mandelentfernung, Mandeloperation',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'hno__blut_mund_rachen', 'hno__auffaellig_haeufiges_schlucken', 'abdomen__blutiges_erbrechen',
      'pulmo__neue_luftnot', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Nachblutung nach Mandel-OP'],
    consequences: ['massiven Blutungen, Ersticken an Blut, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Nasenprellung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'nasenverletzung-bvo',
    name: 'Nasenprellung',
    name_alt: 'Nasenverletzung, Nasentrauma, Nasenbeinprellung, Stoß auf die Nase, geprellte Nase, Nase geprellt',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'blutung__starkes_nasenbluten',
      'hno__schwellung_nasenscheidewand',
      'kopf__klare_fluessigkeit_nase_ohr',
      'sehstoerung__neue_doppelbilder',
    ],
    minorSignalIds: [
      'hno__bleibende_schiefstellung_nase',
      'trauma__druckschmerz_an_prellstelle',
    ],
    minorSpecialist: 'HNO-Arzt',
    diagnoses: ['Nasenprellung'],
    consequences: ['Knorpelschäden durch übersehenen Bluterguss oder bleibend behinderter Nasenatmung'],
  },

  // -------------------------------------------------------------------------
  // Nasenbluten [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'epistaxis-bvo',
    name: 'Nasenbluten',
    name_alt: 'Epistaxis, Nasenblutung, Blut aus der Nase, blutende Nase, Epistaxis anterior',
    application: 'BvO',
    category: 'hno',
    majorSignalIds: [
      'blutung__starkes_nasenbluten',
      'blutung__starker_blutfluss_rachen',
      'kreislauf__neue_probleme',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: ['blutung__wiederholtes_leichtes_nasenbluten'],
    minorSpecialist: 'HNO-Arzt',
    diagnoses: ['Epistaxis'],
    consequences: ['einer erneuten Blutung oder einem größeren Blutverlust'],
  },

  // -------------------------------------------------------------------------
  // Anhaltendes Nasenbluten [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'epistaxis-verweigerung',
    name: 'Anhaltendes Nasenbluten',
    name_alt: 'Epistaxis, Nasenblutung, hinteres Nasenbluten, Blut läuft in den Rachen, Epistaxis posterior',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'blutung__starkes_nasenbluten',
      'blutung__starker_blutfluss_rachen',
      'kreislauf__neue_probleme',
      'pulmo__neue_luftnot',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Anhaltende Epistaxis'],
    consequences: ['erheblichem Blutverlust, Einatmen von Blut oder Kreislaufversagen'],
  },

  // -------------------------------------------------------------------------
  // Nachblutung nach Zahnziehen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'nachblutung-zahnextraktion-gestillt-bvo',
    name: 'Nachblutung nach Zahnziehen',
    name_alt: 'Zahnfachblutung, Alveolenblutung, Nachblutung nach Zahnziehen, Blutung nach Zahnentfernung, Nachblutung nach Zahnextraktion',
    application: 'BvO',
    category: 'hno',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung', 'kreislauf__neue_probleme', 'hno__zunehmende_gesichtsschwellung',
      'hno__speichel_nicht_schluckbar', 'pulmo__neue_luftnot',
    ],
    minorSignalIds: [
      'hno__geringe_blutspuren_speichel', 'hno__anhaltende_mundschmerzen',
    ],
    diagnoses: ['Nachblutung nach Zahnextraktion'],
    consequences: ['erneuter Blutung, Kreislaufproblemen, Wundinfektion oder verzögerter Heilung'],
  },

  // -------------------------------------------------------------------------
  // Nebennierenkrise [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'nebennierenkrise-verdacht-verweigerung',
    name: 'Nebennierenkrise',
    name_alt: 'Addison-Krise, Nebennierenrindenkrise, akute Nebenniereninsuffizienz, adrenale Krise, Addisonkrise',
    application: 'Verweigerung',
    category: 'stoffwechsel',
    majorSignalIds: [
      'kreislauf__neue_probleme',
      'neuro__zunehmende_muskelschwaeche',
      'abdomen__anhaltendes_erbrechen',
      'abdomen__zunehmende_schmerzen',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_krampfanfaelle',
    ],
    minorSignalIds: [],
    diagnoses: ['Nebennierenkrise'],
    consequences: ['Kreislaufschock, Unterzuckerung, Elektrolytstörungen, Bewusstlosigkeit oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Nekrotisierende Weichteilinfektion [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'nekrotisierende-weichteilinfektion-verdacht-verweigerung',
    name: 'Nekrotisierende Weichteilinfektion',
    name_alt: 'Nekrotisierende Fasziitis, nekrotisierende Fasciitis, nekrotisierende Hautinfektion, nekrotisierende Weichteilentzündung, Fasziitis',
    application: 'Verweigerung',
    category: 'haut',
    majorSignalIds: [
      'haut__starke_schmerzen', 'haut__anhaltende_taubheit', 'haut__rasch_ausbreitende_roetung',
      'haut__blasenbildung', 'haut__dunkle_verfaerbung', 'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Nekrotisierende Weichteilinfektion'],
    consequences: ['Gewebezerstörung, Amputation, Blutvergiftung, Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Neuartiger Kopfschmerz [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'kopfschmerz-neu-risikomerkmale-verweigerung',
    name: 'Neuartiger Kopfschmerz',
    name_alt: 'Erstkopfschmerz, neue Kopfschmerzen, veränderte Kopfschmerzen, ungewohnter Kopfschmerz',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__ploetzliche_starke_kopfschmerzen',
      'neuro__fokale_ausfaelle',
      'neuro__neue_nackensteifigkeit',
      'infekt__fieber_schuettelfrost',
      'neuro__zunehmende_schlaefrigkeit',
      'neuro__neue_krampfanfaelle',
      'abdomen__anhaltendes_erbrechen',
    ],
    minorSignalIds: [],
    diagnoses: ['Neuartiger Kopfschmerz'],
    consequences: ['Hirndrucksteigerung, bleibenden Hirnschäden oder dem Tod bei übersehener Hirnerkrankung'],
  },

  // -------------------------------------------------------------------------
  // Neurodermitisschub [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'neurodermitisschub-leicht-bvo',
    name: 'Neurodermitisschub',
    name_alt: 'Atopisches Ekzem, atopische Dermatitis, Neurodermitis, Ekzemschub, Neurodermitisschub',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'haut__schmerzhafte_ausgedehnte_blaeschen',
      'haut__rasch_ausbreitende_roetung',
      'infekt__fieber_schuettelfrost',
      'augen__starke_augenschmerzen',
    ],
    minorSignalIds: [
      'haut__anhaltender_juckreiz', 'haut__naessende_offene_stellen', 'haut__eitriges_sekret',
    ],
    diagnoses: ['Atopische Dermatitis'],
    consequences: ['ausgedehnter Hautentzündung, Wundinfektionen oder schwerer Herpesinfektion der Haut'],
  },

  // -------------------------------------------------------------------------
  // Augenreizung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'augenreizung-vollstaendig-abgeklungen-bvo',
    name: 'Augenreizung',
    name_alt: 'Reizauge, gereiztes Auge, Staub im Auge, Augenirritation',
    application: 'BvO',
    category: 'augen',
    majorSignalIds: [
      'augen__starke_augenschmerzen', 'sehstoerung__rasche_sehverschlechterung', 'augen__lichtscheu',
    ],
    minorSignalIds: [
      'augen__fremdkoerpergefuehl', 'augen__anhaltende_roetung', 'augen__eitriges_sekret',
    ],
    diagnoses: ['Augenreizung'],
    consequences: ['Hornhautschäden, Infektionen oder bleibender Sehverschlechterung bei übersehenem Fremdkörper'],
  },

  // -------------------------------------------------------------------------
  // Zahnbedingte Gesichtsschwellung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'odontogene-mundboden-gesichtsschwellung-verweigerung',
    name: 'Zahnbedingte Gesichtsschwellung',
    name_alt: 'Odontogene Schwellung, Mundbodenschwellung, dicke Backe, Schwellung am Kiefer',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'hno__zunehmende_gesichtsschwellung', 'hno__eingeschraenkte_mundoeffnung',
      'hno__speichel_nicht_schluckbar', 'hno__kloessige_stimme', 'pulmo__neue_luftnot',
      'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Zahnbedingte Gesichtsschwellung'],
    consequences: ['Atemwegsverschluss, Infektionsausbreitung in den Brustkorb, Blutvergiftung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Tiefe oder stark blutende Wunde [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'offene-wunde-schwer-verweigerung',
    name: 'Tiefe oder stark blutende Wunde',
    name_alt: 'Offene Verletzung, tiefe Schnittwunde, tiefe Risswunde, stark blutende Wunde, Risswunde, Platzwunde',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'extremitaet__sensomotorikstoerung',
      'extremitaet__blaesse_blaufarbung',
      'kreislauf__neue_probleme',
      'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [
      'haut__zunehmende_lokale_roetung', 'haut__eitriges_sekret',
    ],
    diagnoses: ['Tiefe oder stark blutende Wunde'],
    consequences: ['Blutverlust, bleibenden Sehnen-/Nervenschäden, Funktionsverlust oder schwerer Wundinfektion'],
  },

  {
    id: 'bissverletzung-tief-verweigerung',
    parentId: 'offene-wunde-schwer-verweigerung',
    name: 'Tiefe Bissverletzung',
    name_alt: 'Bisswunde, Hundebiss, Katzenbiss, Menschenbiss',
    majorSignalIds: ['gelenk__zunehmende_schmerzen', 'haut__rasch_ausbreitende_roetung'],
    minorSignalIds: [],
    diagnoses: ['Tiefe Bissverletzung'],
    consequences: ['tiefer Wundinfektion, Sehnen-/Gelenkschäden, Funktionsverlust oder Blutvergiftung'],
  },

  {
    id: 'hochdruckinjektionsverletzung-verweigerung',
    parentId: 'offene-wunde-schwer-verweigerung',
    name: 'Hochdruckinjektionsverletzung',
    name_alt: 'Hochdruckverletzung, Einspritzverletzung, Fettpressenverletzung, Farbinjektionsverletzung, Hochdruckeinspritzung',
    majorSignalIds: ['extremitaet__zunehmende_schmerzen', 'extremitaet__gespannte_schwellung', 'extremitaet__durchblutungszeichen'],
    minorSignalIds: [],
    diagnoses: ['Hochdruckinjektionsverletzung'],
    consequences: ['Gewebezerstörung, Durchblutungsstörungen, Funktionsverlust oder einer Amputation'],
  },

  // -------------------------------------------------------------------------
  // Oberflächliche Wunde [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'offene-wunde-oberflaechlich-bvo',
    name: 'Oberflächliche Wunde',
    name_alt: 'Schürfwunde, kleine Schnittwunde, Hautabschürfung, Bagatellwunde',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'wunde__starke_schmerzen',
      'extremitaet__sensomotorikstoerung',
      'haut__rasch_ausbreitende_roetung',
      'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'wunde__lokale_verschlechterung',
      'haut__eitriges_sekret',
      'infekt__fieber_schuettelfrost',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Oberflächliche Wunde'],
    consequences: [
      'einer Wundinfektion, verzögerter Heilung oder bleibenden Sehnen-/Nervenschäden',
    ],
  },

  {
    id: 'schuerfwunde-bvo',
    parentId: 'offene-wunde-oberflaechlich-bvo',
    name: 'Schürfwunde',
    name_alt: 'Abschürfung, Hautabschürfung, Schramme, Exkoriation, Straßenabschürfung',
    majorSignalIds: [],
    minorSignalIds: ['wunde__uebelriechendes_sekret', 'haut__verzoegerte_wundheilung'],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Schürfwunde'],
    consequences: ['Wundinfektion oder verzögerter Heilung bei verbliebenem Schmutz'],
  },

  {
    id: 'schnittwunde-bvo',
    parentId: 'offene-wunde-oberflaechlich-bvo',
    name: 'Schnittwunde',
    name_alt: 'Schnittverletzung, Hautschnitt, Messerschnitt, Glasschnitt, geschnitten',
    majorSignalIds: [],
    minorSignalIds: ['wunde__uebelriechendes_sekret'],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Schnittwunde'],
    consequences: ['Nachblutung, Wundinfektion oder bleibenden Sehnen-/Nervenschäden'],
  },

  // -------------------------------------------------------------------------
  // Wundversorgung nach OP [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'postoperative-wundversorgung-nach-plan-bvo',
    name: 'Wundversorgung nach OP',
    name_alt: 'OP-Wunde, Verbandwechsel nach OP, Operationswunde, postoperativer Verbandwechsel, Postoperative Wunde, Postoperative Wundversorgung',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'wunde__rasch_zunehmender_bluterguss',
      'wunde__tiefe_wundoeffnung',
      'wunde__starke_schmerzen',
      'haut__rasch_ausbreitende_roetung',
      'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'wunde__lokale_verschlechterung',
      'wunde__auffaellige_sekretion',
      'wunde__oberflaechliche_wundoeffnung',
      'haut__eitriges_sekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Operationswunde'],
    consequences: ['Wundinfektion, verzögerter Heilung, Wundaufbruch oder erneuter Operation'],
  },

  // -------------------------------------------------------------------------
  // Wundheilungsstörung nach OP [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'postoperative-wundheilungsstoerung-verweigerung',
    name: 'Wundheilungsstörung nach OP',
    name_alt: 'Wunddehiszenz, nässende OP-Wunde, postoperative Wundsekretion, aufgegangene Operationswunde',
    application: 'Verweigerung',
    category: 'haut',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'wunde__rasch_zunehmender_bluterguss',
      'wunde__tiefe_wundoeffnung',
      'wunde__starke_schmerzen',
      'haut__rasch_ausbreitende_roetung',
      'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'wunde__auffaellige_sekretion',
      'wunde__oberflaechliche_wundoeffnung',
      'wunde__lokale_verschlechterung',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Wundheilungsstörung nach OP'],
    consequences: ['tiefer Wundinfektion, Wundaufbruch, Sepsis oder erneuter Operation'],
  },

  // -------------------------------------------------------------------------
  // Nässende Wunde nach Gelenkersatz [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'wundsekretion-nach-gelenkersatz-verweigerung',
    name: 'Nässende Wunde nach Gelenkersatz',
    name_alt: 'Wundsekretion nach TEP, nässende Wunde nach Prothesenoperation, nässende TEP-Wunde, nässende Prothesenwunde, Hüft-TEP, Knie-TEP, Gelenkprothese',
    application: 'Verweigerung',
    category: 'haut',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'wunde__tiefe_wundoeffnung',
      'wunde__starke_schmerzen',
      'extremitaet__belastungsunfaehigkeit',
      'haut__rasch_ausbreitende_roetung',
      'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'wunde__auffaellige_sekretion',
      'wunde__oberflaechliche_wundoeffnung',
      'wunde__lokale_verschlechterung',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Nässende Wunde nach Gelenkersatz'],
    consequences: ['Protheseninfektion, Blutvergiftung, Gelenkschäden oder notwendigem Prothesenwechsel'],
  },

  // -------------------------------------------------------------------------
  // Chronische Wunde [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'chronische-wunde-stabil-bvo',
    name: 'Chronische Wunde',
    name_alt: 'Ulcus cruris, offenes Bein, Druckgeschwür, chronisches Hautgeschwür, Dekubitus',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'wunde__starke_schmerzen',
      'haut__rasch_ausbreitende_roetung',
      'haut__dunkle_verfaerbung',
      'extremitaet__durchblutungszeichen',
      'infekt__fieber_schuettelfrost',
      'neuro__neue_verwirrtheit',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'wunde__lokale_verschlechterung',
      'wunde__zunehmende_wundgroesse',
      'wunde__anhaltende_zunehmende_sekretion',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Chronische Wunde'],
    consequences: [
      'einer Wundvergrößerung, einer tiefen Infektion oder bleibenden Gewebeschäden',
    ],
  },

  // -------------------------------------------------------------------------
  // Verschlechterte chronische Wunde [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'chronische-wundverschlechterung-verweigerung',
    name: 'Verschlechterte chronische Wunde',
    name_alt: 'Chronisches Ulkus, zunehmende Wundsekretion, größer werdendes Geschwür, verschlechtertes Ulcus cruris',
    application: 'Verweigerung',
    category: 'haut',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'wunde__starke_schmerzen',
      'haut__rasch_ausbreitende_roetung',
      'haut__dunkle_verfaerbung',
      'extremitaet__durchblutungszeichen',
      'infekt__fieber_schuettelfrost',
      'neuro__neue_verwirrtheit',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'wunde__lokale_verschlechterung',
      'wunde__zunehmende_wundgroesse',
      'wunde__anhaltende_zunehmende_sekretion',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Verschlechterte chronische Wunde'],
    consequences: ['tiefer Gewebe-/Knocheninfektion, Sepsis, bleibenden Gewebeschäden oder Amputation'],
  },

  // -------------------------------------------------------------------------
  // Ohrenschmerzen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'ohrenschmerzen-ohne-warnzeichen-bvo',
    name: 'Ohrenschmerzen',
    name_alt: 'Ohrweh, Otalgie, Schmerzen im Ohr, schmerzendes Ohr, Otitis, Mittelohrentzündung, Gehörgangsentzündung',
    application: 'BvO',
    category: 'hno',
    majorSignalIds: [
      'hno__schwellung_hinter_ohr', 'hno__ploetzliche_hoerminderung', 'neuro__gesichtslaehmung',
      'neuro__neue_gangunsicherheit', 'neuro__neue_nackensteifigkeit',
    ],
    minorSignalIds: [
      'hno__anhaltende_leichte_ohrenschmerzen', 'hno__ohrsekret',
    ],
    diagnoses: ['Ohrenschmerzen'],
    consequences: ['Trommelfellschäden, bleibender Hörminderung oder Ausbreitung der Infektion auf den Knochen'],
  },

  // -------------------------------------------------------------------------
  // Eierstockverdrehung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'ovarialtorsion-verdacht-verweigerung',
    name: 'Eierstockverdrehung',
    name_alt: 'Eierstockverdrehung, Adnextorsion, Eierstocktorsion, Stieldrehung des Eierstocks, Ovarialtorsion',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__starke_einseitige_unterbauchschmerzen', 'abdomen__anhaltendes_erbrechen',
      'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Ovarialtorsion'],
    consequences: ['Absterben des Eierstocks, bleibenden Organschäden oder eingeschränkter Fruchtbarkeit'],
  },

  // -------------------------------------------------------------------------
  // Herzrasen oder Herzklopfen [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'palpitationen-herzrasen-schwer-verweigerung',
    name: 'Herzrasen oder Herzklopfen',
    name_alt: 'Palpitationen, Tachykardie, Herzjagen, Herzstolpern, Herzrasen, Herzklopfen',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'kreislauf__anhaltendes_herzrasen', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Herzrasen oder Herzklopfen'],
    consequences: ['Herzversagen, Kreislaufstillstand, bleibenden Organschäden oder dem Tod'],
  },

  {
    id: 'vorhofflimmern-neu-mit-beschwerden-verweigerung',
    parentId: 'palpitationen-herzrasen-schwer-verweigerung',
    name: 'Neues Vorhofflimmern',
    name_alt: 'VHF, absolute Arrhythmie, Arrhythmia absoluta, Vorhofflimmerarrhythmie, Vorhofflimmern, Neu aufgetretenes Vorhofflimmern',
    majorSignalIds: ['neuro__fokale_ausfaelle'],
    minorSignalIds: [],
    diagnoses: ['Neu aufgetretenes Vorhofflimmern'],
    consequences: ['Schlaganfall, Organinfarkten, Herzschwäche, bleibenden Schäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Eingeklemmte Vorhaut [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'paraphimose-verweigerung',
    name: 'Eingeklemmte Vorhaut',
    name_alt: 'Spanischer Kragen, eingeklemmte Vorhaut, Vorhauteinklemmung, feststeckende Vorhaut, Paraphimose',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__starke_penisschmerzen',
      'uro__rasche_penisschwellung',
      'uro__eichelverfaerbung',
      'uro__eicheltaubheit',
      'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [],
    diagnoses: ['Paraphimose'],
    consequences: ['Absterben von Eichelgewebe, Harnverhalt oder bleibenden Funktionsschäden'],
  },

  // -------------------------------------------------------------------------
  // Offene Augapfelverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'penetrierende-augenverletzung-verdacht-verweigerung',
    name: 'Offene Augapfelverletzung',
    name_alt: 'Augapfelverletzung, offene Bulbusverletzung, Fremdkörper im Augapfel, perforierende Augenverletzung, Bulbusperforation, Penetrierende Augenverletzung',
    application: 'Verweigerung',
    category: 'augen',
    majorSignalIds: [
      'sehstoerung__sehverschlechterung_verlust',
      'augen__starke_augenschmerzen',
      'augen__neue_pupillendifferenz',
      'augen__lichtscheu',
    ],
    minorSignalIds: [],
    diagnoses: ['Offene Bulbusverletzung'],
    consequences: ['schwerer Augeninfektion, Erblindung oder Verlust des Auges'],
  },

  // -------------------------------------------------------------------------
  // Penetrierende Rumpfverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'penetrierende-rumpfverletzung-verweigerung',
    name: 'Penetrierende Rumpfverletzung',
    name_alt: 'Stichverletzung am Rumpf, Schussverletzung am Rumpf, Pfählungsverletzung, offenes Rumpftrauma',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Penetrierende Rumpfverletzung'],
    consequences: ['inneren Blutungen, Bauchfellentzündung, Atem-/Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Peritonitis bei Peritonealdialyse [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'peritonealdialyse-peritonitis-verdacht-verweigerung',
    name: 'Peritonitis bei Peritonealdialyse',
    name_alt: 'PD-Peritonitis, Bauchfellentzündung bei Bauchfelldialyse, CAPD-Peritonitis, trübes Dialysat, Bauchfelldialyse',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__truebes_dialysat', 'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht',
      'infekt__fieber_schuettelfrost', 'abdomen__anhaltendes_erbrechen', 'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Dialyseassoziierte Peritonitis'],
    consequences: ['Blutvergiftung, Verlust der Bauchfelldialysefähigkeit oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Mandel- oder tiefer Halsabszess [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'peritonsillar-tiefer-halsabszess-verdacht-verweigerung',
    name: 'Mandel- oder tiefer Halsabszess',
    name_alt: 'Peritonsillarabszess, Halsabszess, Mandelabszess, Parapharyngealabszess, Retropharyngealabszess, Peritonsillar- oder tiefer Halsabszess',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'hno__speichel_nicht_schluckbar', 'hno__kieferklemme', 'hno__kloessige_stimme',
      'hno__zunehmende_gesichtsschwellung', 'pulmo__stridor', 'pulmo__neue_luftnot',
      'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Peritonsillarabszess/tiefer Halsabszess'],
    consequences: ['Atemwegsverschluss, Infektionsausbreitung in den Brustkorb, Blutvergiftung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Plötzlicher Hörverlust [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'ploetzliche-hoerminderung-verweigerung',
    name: 'Plötzlicher Hörverlust',
    name_alt: 'Akute Hörminderung, Hörsturz, plötzliche Schwerhörigkeit, plötzlich schlechter hören',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'hno__ploetzliche_hoerminderung', 'neuro__gesichtslaehmung', 'neuro__neue_gangunsicherheit',
      'neuro__neue_sprachstoerung', 'neuro__neue_einseitige_schwaeche', 'sehstoerung__neue_doppelbilder',
    ],
    minorSignalIds: [],
    diagnoses: ['Plötzlicher Hörverlust'],
    consequences: ['bleibendem Hörverlust, Ohrgeräuschen oder Hirnschäden bei übersehenem Schlaganfall'],
  },

  // -------------------------------------------------------------------------
  // Nachblutung nach OP [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'postoperative-nachblutung-verweigerung',
    name: 'Nachblutung nach OP',
    name_alt: 'Postoperative Blutung, OP-Nachblutung, blutende Operationswunde, Wundnachblutung',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung', 'wunde__rasch_zunehmender_bluterguss', 'wunde__zunehmende_schmerzen',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit', 'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Nachblutung nach OP'],
    consequences: ['Blutverlust, Druckschäden, erneuter Operation, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Schmerzhafte Dauererektion [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'priapismus-ischaemieverdacht-verweigerung',
    name: 'Schmerzhafte Dauererektion',
    name_alt: 'Schmerzhafte Dauererektion, anhaltende Erektion, prolongierte Erektion, ischämischer Priapismus, Priapismus',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__anhaltende_schmerzhafte_erektion', 'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [],
    diagnoses: ['Priapismus'],
    consequences: ['bleibenden Schwellkörperschäden, dauerhafter Erektionsstörung oder Gewebeverlust'],
  },

  // -------------------------------------------------------------------------
  // Kreislaufbeschwerden [BvO]
  // Fachliche Orientierung, abgerufen am 03.12.2026:
  // https://www.nhs.uk/symptoms/fainting/
  // https://www.nhs.uk/conditions/low-blood-pressure-hypotension/
  // -------------------------------------------------------------------------

  {
    id: 'praesynkope-kreislaufbeschwerden-bvo',
    name: 'Kreislaufbeschwerden',
    name_alt: 'Beinahe-Synkope, Beinahe-Ohnmacht, Kreislaufprobleme, Kreislaufschwäche, präsynkopale Beschwerden, Präsynkope, diffuse Kreislaufbeschwerden, Präsynkope / diffuse Kreislaufbeschwerden',
    application: 'BvO',
    category: 'kreislauf',
    majorSignalIds: [
      'neuro__neue_bewusstlosigkeit', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'kreislauf__anhaltendes_herzrasen', 'neuro__neue_einseitige_schwaeche',
      'neuro__neue_sprachstoerung', 'neuro__neue_verwirrtheit', 'neuro__neue_krampfanfaelle',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: ['neuro__leichter_wiederkehrender_schwindel'],
    diagnoses: ['Präsynkope/Kreislaufbeschwerden'],
    consequences: ['Ohnmacht, Sturzverletzungen oder Folgen einer übersehenen Kreislauferkrankung'],
  },

  // -------------------------------------------------------------------------
  // Pseudokrupp [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'pseudokrupp-leicht-ohne-ruhestridor-bvo',
    name: 'Pseudokrupp',
    name_alt: 'Kruppanfall, stenosierende Laryngitis, Krupphusten, bellender Husten, Pseudocroup',
    application: 'BvO',
    category: 'paediatrie',
    majorSignalIds: [
      'pulmo__stridor_in_ruhe', 'paediatrie__angestrengte_atmung', 'pulmo__zyanose',
      'paediatrie__schlaff_teilnahmslos', 'hno__speichel_nicht_schluckbar', 'paediatrie__trinkschwaeche',
    ],
    minorSignalIds: [
      'paediatrie__wiederkehrender_bellender_husten',
    ],
    diagnoses: ['Pseudokrupp'],
    consequences: ['zunehmender Atemwegsverengung oder Sauerstoffmangel bei übersehener schwerer Atemwegserkrankung'],
  },

  // -------------------------------------------------------------------------
  // Pseudokrupp mit Ruhestridor [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'pseudokrupp-mit-ruhestridor-verweigerung',
    name: 'Pseudokrupp mit Ruhestridor',
    name_alt: 'Kruppanfall mit Atemnot, Krupp mit Stridor, inspiratorischer Ruhestridor, schwerer Pseudokrupp',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'pulmo__stridor_in_ruhe', 'paediatrie__angestrengte_atmung', 'pulmo__zyanose',
      'paediatrie__schlaff_teilnahmslos', 'pulmo__atempausen', 'hno__speichel_nicht_schluckbar',
    ],
    minorSignalIds: [],
    diagnoses: ['Pseudokrupp mit Ruhestridor'],
    consequences: ['Atemwegsverschluss, Atemstillstand, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Nierenbeckenentzündung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'pyelonephritis-kompliziert-verdacht-verweigerung',
    name: 'Nierenbeckenentzündung',
    name_alt: 'Pyelonephritis, Nierenbeckeninfektion, oberer Harnwegsinfekt, fieberhafter Harnwegsinfekt, Niereninfektion',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__starke_flankenschmerzen', 'infekt__fieber_schuettelfrost', 'abdomen__anhaltendes_erbrechen',
      'stoffwechsel__fehlende_trinkfaehigkeit', 'uro__anhaltende_oligurie_anurie', 'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Pyelonephritis'],
    consequences: ['Blutvergiftung, Nierenabszessen, bleibenden Nierenschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Ausgedehnte Muskelquetschung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'quetschtrauma-crush-risiko-verweigerung',
    name: 'Ausgedehnte Muskelquetschung',
    name_alt: 'Crush-Trauma, Verschüttungstrauma, Einklemmung, Crushverletzung',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'muskeln__starke_schmerzen_schwellung',
      'extremitaet__sensomotorikstoerung',
      'uro__dunkelbrauner_urin',
      'uro__anhaltende_oligurie_anurie',
      'kreislauf__anhaltendes_herzrasen',
      'kreislauf__neue_probleme',
      'extremitaet__gespannte_schwellung',
    ],
    minorSignalIds: [],
    diagnoses: ['Ausgedehnte Muskelquetschung'],
    consequences: ['Muskelzerfall, lebensbedrohlichen Kaliumstörungen, Nierenversagen, einer Amputation oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Rasch zunehmende Muskelschwäche [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'muskelschwaeche-rasch-progredient-verweigerung',
    name: 'Rasch zunehmende Muskelschwäche',
    name_alt: 'Progrediente Schwäche, Kraftverlust, aufsteigende Lähmung, Muskelschwäche',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__zunehmende_muskelschwaeche', 'pulmo__neue_luftnot', 'pulmo__langsame_flache_atmung',
      'hno__wiederholtes_verschlucken', 'neuro__neue_sprachstoerung', 'sehstoerung__neue_doppelbilder',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Rasch zunehmende Muskelschwäche'],
    consequences: ['Lähmungen, Lungenschädigung durch Verschlucken, Atemstillstand oder bleibenden Nervenschäden'],
  },

  // -------------------------------------------------------------------------
  // Reisekrankheit [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'reisekrankheit-abgeklungen-bvo',
    name: 'Reisekrankheit',
    name_alt: 'Kinetose, Seekrankheit, Reiseübelkeit, Fahrtübelkeit',
    application: 'BvO',
    category: 'gastro',
    majorSignalIds: [
      'neuro__neue_gangunsicherheit', 'neuro__neue_einseitige_schwaeche', 'neuro__neue_sprachstoerung',
      'sehstoerung__neue_doppelbilder', 'neuro__ploetzliche_starke_kopfschmerzen',
      'abdomen__anhaltendes_erbrechen', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'stoffwechsel__wiederkehrende_uebelkeit',
    ],
    diagnoses: ['Kinetose'],
    consequences: ['Flüssigkeitsmangel oder bleibenden Gleichgewichtsstörungen bei übersehener neurologischer Erkrankung'],
  },

  // -------------------------------------------------------------------------
  // Schlaflosigkeit [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'schlaflosigkeit-ohne-akute-warnzeichen-bvo',
    name: 'Schlaflosigkeit',
    name_alt: 'Insomnie, Schlafstörung, Einschlafstörung, Durchschlafstörung',
    application: 'BvO',
    category: 'psych',
    majorSignalIds: [
      'psych__schlaflosigkeit_mit_ueberaktivitaet', 'psych__halluzinationen', 'psych__suizidgedanken',
      'psych__schwere_erregung', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'psych__anhaltende_schlafstoerungen',
    ],
    diagnoses: ['Insomnie'],
    consequences: ['Erschöpfung, Konzentrationsstörungen, Unfällen oder Folgen einer übersehenen psychischen Erkrankung'],
  },

  // -------------------------------------------------------------------------
  // Schleudertrauma [BvO]
  // Fachliche Orientierung, abgerufen am 29.12.2026:
  // https://www.nhs.uk/conditions/whiplash/
  // https://www.pah.nhs.uk/resources/whiplash/
  // -------------------------------------------------------------------------

  {
    id: 'schleudertrauma-bvo',
    name: 'Schleudertrauma',
    name_alt: 'HWS-Distorsion, HWS Distorsion, Halswirbelsäulendistorsion, Beschleunigungstrauma, Whiplash',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'ruecken__starke_schmerzen', 'extremitaet__sensomotorikstoerung', 'neuro__neue_stand_gangunsicherheit',
      'neuro__blasen_darmstoerung', 'kopf__starke_zunehmende_schmerzen', 'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: ['ruecken__anhaltende_leichte_nackenschmerzen', 'neuro__anhaltende_leichte_kopfschmerzen'],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: ['HWS-Distorsion'],
    consequences: [],
  },

  // -------------------------------------------------------------------------
  // Schmerzhaft gerötetes Auge [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'schmerzhaft-geroetetes-auge-verweigerung',
    name: 'Schmerzhaft gerötetes Auge',
    name_alt: 'Rotes Auge, Augenschmerz, schmerzhaftes rotes Auge, Augenrötung mit Schmerzen, Glaukomanfall, akutes Glaukom',
    application: 'Verweigerung',
    category: 'augen',
    majorSignalIds: [
      'augen__starke_augenschmerzen',
      'sehstoerung__sehverschlechterung_verlust',
      'augen__lichtscheu',
      'neuro__ploetzliche_starke_kopfschmerzen',
      'abdomen__anhaltendes_erbrechen',
    ],
    minorSignalIds: [],
    diagnoses: ['Schmerzhaft gerötetes Auge'],
    consequences: ['Hornhaut-/Sehnervschäden, bleibendem Sehverlust oder Erblindung'],
  },

  // -------------------------------------------------------------------------
  // Herzschrittmacherstörung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'schrittmacherstoerung-mit-beschwerden-verweigerung',
    name: 'Herzschrittmacherstörung',
    name_alt: 'Schrittmacherfehlfunktion, Schrittmacherdefekt, HSM-Störung, Schrittmacherausfall, Herzschrittmacher',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'kreislauf__langsamer_herzschlag_mit_beschwerden', 'neuro__neue_bewusstlosigkeit',
      'kreislauf__neue_probleme', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Herzschrittmacherstörung'],
    consequences: ['Ohnmachten, Sturzverletzungen, Herzstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Schwangerschaftsübelkeit [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'schwangerschaftsuebelkeit-ohne-dehydratation-bvo',
    name: 'Schwangerschaftsübelkeit',
    name_alt: 'Emesis gravidarum, Morgenübelkeit, Erbrechen in der Schwangerschaft, Übelkeit in der Schwangerschaft',
    application: 'BvO',
    category: 'gyn',
    majorSignalIds: [
      'abdomen__anhaltendes_erbrechen', 'stoffwechsel__fehlende_trinkfaehigkeit',
      'uro__anhaltende_oligurie_anurie', 'gyn__starke_einseitige_unterbauchschmerzen', 'gyn__vaginale_blutung',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'stoffwechsel__wiederkehrende_uebelkeit',
      'stoffwechsel__ungewollter_gewichtsverlust',
    ],
    diagnoses: ['Schwangerschaftsübelkeit'],
    consequences: ['Flüssigkeitsmangel, Elektrolytstörungen oder Folgen einer übersehenen Schwangerschaftskomplikation'],
  },

  // -------------------------------------------------------------------------
  // Schwindel [BvO]
  // Fachliche Orientierung, abgerufen am 03.12.2026:
  // https://www.nice.org.uk/guidance/ng127/chapter/Recommendations-for-adults-aged-over-16#dizziness-and-vertigo-in-adults
  // https://www.nhs.uk/conditions/vertigo/
  // -------------------------------------------------------------------------

  {
    id: 'schwindel-bvo',
    name: 'Schwindel',
    name_alt: 'Schwindelbeschwerden, Vertigo, Gleichgewichtsbeschwerden',
    application: 'BvO',
    category: 'neuro',
    majorSignalIds: [
      'neuro__neue_einseitige_schwaeche', 'neuro__neue_sprachstoerung', 'sehstoerung__neue_doppelbilder',
      'sehstoerung__rasche_sehverschlechterung', 'neuro__neue_bewusstlosigkeit',
      'neuro__ploetzliche_starke_kopfschmerzen', 'neuro__neue_stand_gangunsicherheit',
      'hno__ploetzlich_nachlassendes_hoervermoegen',
    ],
    minorSignalIds: ['neuro__leichter_wiederkehrender_schwindel'],
    diagnoses: ['Schwindel'],
    consequences: ['Sturzverletzungen oder einer übersehenen neurologischen Erkrankung'],
  },

  {
    id: 'schwindel-bvo-diffus',
    parentId: 'schwindel-bvo',
    name: 'Diffuser Schwindel',
    name_alt: 'Unspezifischer Schwindel, ungerichteter Schwindel, Benommenheitsschwindel, Benommenheit',
    majorSignalIds: ['thorax__schmerzen_druck', 'pulmo__neue_luftnot', 'kreislauf__anhaltendes_herzrasen'],
    minorSignalIds: [],
    diagnoses: ['Diffuser Schwindel'],
    consequences: ['einer übersehenen Kreislaufstörung oder Herzrhythmusstörung'],
  },

  {
    id: 'schwindel-bvo-drehschwindel',
    parentId: 'schwindel-bvo',
    name: 'Drehschwindel',
    name_alt: 'Drehgefühl, Karussellschwindel, rotatorischer Schwindel, Vertigo',
    majorSignalIds: ['abdomen__anhaltendes_erbrechen', 'stoffwechsel__fehlende_trinkfaehigkeit'],
    minorSignalIds: ['hno__anhaltendes_ohrgeraeusch'],
    diagnoses: ['Drehschwindel'],
    consequences: ['anhaltenden Gleichgewichtsbeschwerden oder Flüssigkeitsmangel durch Erbrechen'],
  },

  {
    id: 'schwindel-bvo-schwankschwindel',
    parentId: 'schwindel-bvo',
    name: 'Schwankschwindel',
    name_alt: 'Schwankgefühl, schwankender Boden, Schwindel wie auf einem Schiff',
    majorSignalIds: [],
    minorSignalIds: [],
    diagnoses: ['Schwankschwindel'],
    consequences: ['anhaltenden Gleichgewichtsstörungen mit erhöhtem Sturzrisiko'],
  },

  // -------------------------------------------------------------------------
  // Schwere Austrocknung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'schwere-exsikkose-fehlende-trinkfaehigkeit-verweigerung',
    name: 'Schwere Austrocknung',
    name_alt: 'Schwere Exsikkose, schwere Dehydratation, ausgeprägter Flüssigkeitsmangel, fehlende Trinkfähigkeit',
    application: 'Verweigerung',
    category: 'stoffwechsel',
    majorSignalIds: [
      'stoffwechsel__fehlende_trinkfaehigkeit',
      'abdomen__anhaltendes_erbrechen',
      'uro__anhaltende_oligurie_anurie',
      'kreislauf__neue_probleme',
      'neuro__bewusstseinsstoerung',
      'kreislauf__anhaltendes_herzrasen',
    ],
    minorSignalIds: [],
    diagnoses: ['Schwere Austrocknung'],
    consequences: ['Kreislaufversagen, Nierenversagen, Elektrolytstörungen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Spannungskopfschmerz [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'spannungskopfschmerz-bekannt-bvo',
    name: 'Spannungskopfschmerz',
    name_alt: 'Kopfschmerz vom Spannungstyp, Spannungskopfweh, drückender Kopfschmerz, beidseitiger Druckkopfschmerz',
    application: 'BvO',
    category: 'neuro',
    majorSignalIds: [
      'neuro__blitzartiger_maximalkopfschmerz',
      'neuro__fokale_ausfaelle',
      'neuro__neue_nackensteifigkeit',
      'infekt__fieber_schuettelfrost',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'neuro__anhaltende_leichte_kopfschmerzen',
    ],
    diagnoses: ['Spannungskopfschmerz'],
    consequences: ['anhaltenden Schmerzen, Alltagsbeeinträchtigungen oder Folgen einer übersehenen Kopfschmerzursache'],
  },

  // -------------------------------------------------------------------------
  // Spontanpneumothorax [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'spontanpneumothorax-verdacht-verweigerung',
    name: 'Spontanpneumothorax',
    name_alt: 'Nichttraumatischer Pneumothorax, spontaner Lungenkollaps, Spontanpneu, Pneumothorax ohne Trauma',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__neue_luftnot',
      'thorax__schmerzen_druck',
      'pulmo__zyanose',
      'kreislauf__neue_probleme',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Spontanpneumothorax'],
    consequences: ['zunehmendem Lungenkollaps, Atem-/Kreislaufstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Brustbeschwerden beim Stillen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'stillassoziierte-brustbeschwerden-mastitis-leicht-bvo',
    name: 'Brustbeschwerden beim Stillen',
    name_alt: 'Milchstau, Mastitis puerperalis, Brustentzündung in der Stillzeit, Stillbeschwerden, Mastitis',
    application: 'BvO',
    category: 'gyn',
    majorSignalIds: [
      'gyn__starke_brustdruesenschmerzen', 'haut__rasch_ausbreitende_roetung', 'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'gyn__anhaltende_stillbeschwerden', 'gyn__anhaltende_brustverhaertung',
    ],
    diagnoses: ['Brustbeschwerden beim Stillen'],
    consequences: ['Brustentzündung, Abszessbildung oder Ausbreitung der Infektion'],
  },

  // -------------------------------------------------------------------------
  // Stomaversorgungsproblem [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'stomaversorgungsproblem-ohne-funktionsstoerung-bvo',
    name: 'Stomaversorgungsproblem',
    name_alt: 'Undichter Stomabeutel, Stomaplatte gelöst, undichte Stomaversorgung, Beutelleckage, Stomabeutel, Stomaplatte, Problem mit der Stomaversorgung',
    application: 'BvO',
    category: 'gastro',
    majorSignalIds: [
      'stoma__dunkle_blasse_verfaerbung', 'stoma__foerderstopp', 'stoma__starke_blutung',
      'abdomen__zunehmende_schmerzen', 'abdomen__anhaltendes_erbrechen', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'stoma__hautreizung', 'stoma__verminderte_ausscheidung', 'stoma__vermehrte_duennfluessige_ausscheidung',
    ],
    diagnoses: ['Stomaversorgungsproblem'],
    consequences: ['Hautschäden, Flüssigkeitsmangel oder einem übersehenen Darmverschluss'],
  },

  // -------------------------------------------------------------------------
  // Stromunfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'stromunfall-risikomerkmale-verweigerung',
    name: 'Stromunfall',
    name_alt: 'Elektrounfall, Stromschlag, elektrischer Unfall, Körperdurchströmung',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'thorax__schmerzen_druck', 'kreislauf__anhaltendes_herzrasen', 'neuro__neue_bewusstlosigkeit',
      'pulmo__neue_luftnot', 'muskeln__starke_schmerzen_schwellung', 'extremitaet__sensibilitaetsstoerung',
      'uro__dunkelbrauner_urin',
    ],
    minorSignalIds: [],
    diagnoses: ['Stromunfall'],
    consequences: ['Herzrhythmusstörungen, Gewebeschäden, Nierenversagen, bleibenden Nervenschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Stolpersturz [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'sturz-ohne-verletzung-bvo',
    name: 'Stolpersturz',
    name_alt: 'Gestolpert, mechanischer Sturz, Sturz aus dem Stand, Sturz ohne Verletzungszeichen',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'extremitaet__belastungsunfaehigkeit', 'extremitaet__zunehmende_schmerzen',
      'neuro__neue_verwirrtheit', 'neuro__neue_bewusstlosigkeit', 'extremitaet__sensibilitaetsstoerung',
    ],
    minorSignalIds: [
      'trauma__anhaltende_leichte_schmerzen',
    ],
    diagnoses: ['Stolpersturz'],
    consequences: ['zunehmenden Schmerzen, Folgestürzen oder Bewegungseinschränkungen bei übersehener Verletzung'],
  },

  // -------------------------------------------------------------------------
  // Kopfprellung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'kopfprellung-bvo',
    name: 'Kopfprellung',
    name_alt: 'Schädelprellung, Schädeltrauma, Kopfverletzung, Kopfstoß, Stoß am Kopf, Beule am Kopf, Sturz auf den Kopf, Kopf angeschlagen',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'kopf__starke_zunehmende_schmerzen',
      'kopf__erbrechen_nach_stoss',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_krampfanfaelle',
      'neuro__fokale_ausfaelle',
      'kopf__klare_fluessigkeit_nase_ohr',
    ],
    minorSignalIds: [
      'neuro__leichte_konzentrationsprobleme',
      'trauma__druckschmerz_an_prellstelle',
    ],
    diagnoses: ['Kopfprellung'],
    consequences: ['einer übersehenen Gehirnerschütterung oder einer verzögert bemerkten Hirnblutung'],
  },

  {
    id: 'kopfprellung-kind-bvo',
    parentId: 'kopfprellung-bvo',
    name: 'Kopfprellung beim Kind',
    name_alt: 'Kopfstoß beim Kind, Beule am Kinderkopf, Kind auf den Kopf gefallen, Schädelprellung beim Kleinkind',
    majorSignalIds: ['paediatrie__auffaelliges_verhalten_nach_kopfstoss', 'neuro__neue_gangunsicherheit'],
    minorSignalIds: [],
    minorSpecialist: 'Kinderarzt',
    diagnoses: ['Kopfprellung beim Kind'],
    consequences: ['einer übersehenen Gehirnerschütterung oder Hirnblutung'],
  },

  {
    id: 'kopfplatzwunde-bvo',
    parentId: 'kopfprellung-bvo',
    name: 'Kopfplatzwunde',
    name_alt: 'Platzwunde am Kopf, Kopfhautwunde, Rissquetschwunde am Kopf, KoPlaWu, Stirnplatzwunde, Kopfplatzwunde, Kopfhautplatzwunde',
    majorSignalIds: ['wunde__starke_anhaltende_blutung'],
    minorSignalIds: [
      'wunde__lokale_verschlechterung',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Kopfplatzwunde'],
    consequences: ['Nachblutung, Wundinfektion oder Folgen einer übersehenen Schädel-Hirn-Verletzung'],
  },

  // -------------------------------------------------------------------------
  // Schädel-Hirn-Trauma [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'schaedel-hirn-trauma-verweigerung',
    name: 'Schädel-Hirn-Trauma',
    name_alt: 'Schädeltrauma, Kopfverletzung, Kopftrauma, SHT, Gehirnerschütterung, Commotio cerebri, Sturz auf den Kopf',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'kopf__starke_zunehmende_schmerzen',
      'kopf__erbrechen_nach_stoss',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_krampfanfaelle',
      'neuro__fokale_ausfaelle',
      'kopf__klare_fluessigkeit_nase_ohr',
      'neuro__neue_gangunsicherheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Schädel-Hirn-Trauma'],
    consequences: ['einer übersehenen Hirnblutung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Bindehautblutung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'subkonjunktivale-blutung-atraumatisch-bvo',
    name: 'Bindehautblutung',
    name_alt: 'Hyposphagma, subkonjunktivale Blutung, geplatztes Äderchen im Auge, Einblutung ins Augenweiß, Bindehauteinblutung',
    application: 'BvO',
    category: 'augen',
    majorSignalIds: [
      'augen__starke_augenschmerzen', 'sehstoerung__rasche_sehverschlechterung', 'augen__lichtscheu',
    ],
    minorSignalIds: [
      'augen__wiederkehrende_einblutung', 'blutung__wiederkehrende_haut_schleimhautblutungen',
    ],
    diagnoses: ['Hyposphagma'],
    consequences: ['wiederkehrenden Blutungen bei übersehener Gerinnungsstörung oder Blutdruckerkrankung'],
  },

  // -------------------------------------------------------------------------
  // Symptomatische Bradykardie [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'symptomatische-bradykardie-verweigerung',
    name: 'Symptomatische Bradykardie',
    name_alt: 'Bradykardie, langsamer Puls, Bradyarrhythmie, langsamer Herzschlag, Symptomatische Bradyarrhythmie',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'kreislauf__langsamer_herzschlag_mit_beschwerden', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Symptomatische Bradykardie'],
    consequences: ['Ohnmachten, Sturzverletzungen, Organschäden, Herzstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Ungeklärte Synkope [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'synkope-verweigerung',
    name: 'Ungeklärte Synkope',
    name_alt: 'Ohnmacht unklarer Ursache, Bewusstlosigkeit, plötzlicher Bewusstseinsverlust, erstmalige Synkope, Ungeklärte Synkope',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__neue_bewusstlosigkeit', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'kreislauf__anhaltendes_herzrasen', 'neuro__neue_einseitige_schwaeche', 'neuro__neue_sprachstoerung',
      'neuro__neue_krampfanfaelle', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Ungeklärte Synkope'],
    consequences: ['erneuten Ohnmachten, Sturzverletzungen, Kreislaufstillstand oder dem Tod bei übersehener Herzerkrankung'],
  },

  // -------------------------------------------------------------------------
  // Synkope [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'synkope-bvo',
    name: 'Synkope',
    name_alt: 'Ohnmacht, Kreislaufkollaps, kurzzeitiger Bewusstseinsverlust, ohnmächtig geworden, Synkope',
    application: 'BvO',
    category: 'neuro',
    majorSignalIds: [
      'neuro__neue_bewusstlosigkeit', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'kreislauf__anhaltendes_herzrasen', 'neuro__neue_einseitige_schwaeche', 'neuro__neue_sprachstoerung',
      'neuro__neue_krampfanfaelle', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'neuro__leichter_wiederkehrender_schwindel',
    ],
    diagnoses: ['Synkope'],
    consequences: ['erneuten Ohnmachten, Sturzverletzungen oder Folgen einer übersehenen Herzrhythmusstörung'],
  },

  {
    id: 'synkope-bvo-orthostatisch',
    parentId: 'synkope-bvo',
    name: 'Orthostatische Synkope',
    name_alt: 'Orthostatischer Kollaps, Ohnmacht beim Aufstehen, orthostatische Ohnmacht, Kreislaufkollaps beim Aufstehen',
    majorSignalIds: [],
    minorSignalIds: [
      'neuro__leichter_lageschwindel',
    ],
    diagnoses: ['Orthostatische Synkope'],
    consequences: ['erneuten Blutdruckabfällen, Sturzverletzungen oder Folgen übersehenen Flüssigkeitsmangels/Blutverlusts'],
  },

  {
    id: 'synkope-bvo-vasovagal',
    parentId: 'synkope-bvo',
    name: 'Vasovagale Synkope',
    name_alt: 'Reflexsynkope, vasovagaler Kollaps, reflektorische Ohnmacht, vasovagale Ohnmacht',
    majorSignalIds: [],
    minorSignalIds: [],
    diagnoses: ['Vasovagale Synkope'],
    consequences: ['erneuten Ohnmachten, Sturzverletzungen oder Folgen einer übersehenen Kreislauferkrankung'],
  },

  // -------------------------------------------------------------------------
  // Tauchunfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'tauchunfall-dekompressionsverdacht-verweigerung',
    name: 'Tauchunfall',
    name_alt: 'Dekompressionsunfall, Dekompressionskrankheit, Taucherkrankheit, Caissonkrankheit, DCS, Dekompressionserkrankung',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'gelenk__anhaltende_schmerzen', 'extremitaet__sensibilitaetsstoerung',
      'neuro__zunehmende_muskelschwaeche', 'neuro__neue_gangunsicherheit', 'pulmo__neue_luftnot',
      'thorax__schmerzen_druck', 'haut__marmorierung', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Tauchunfall'],
    consequences: ['bleibenden Nervenschäden, Lähmungen, Atem-/Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Brustschmerz ohne Trauma [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'thoraxschmerz-nicht-traumatisch-schwer-verweigerung',
    name: 'Brustschmerz ohne Trauma',
    name_alt: 'Thoraxschmerz, Brustkorbschmerz, Brustenge, Brustdruck, Brustschmerzen',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'thorax__schmerzen_druck', 'pulmo__neue_luftnot', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit', 'kreislauf__anhaltendes_herzrasen', 'neuro__neue_einseitige_schwaeche',
    ],
    minorSignalIds: [],
    diagnoses: ['Brustschmerz ohne Trauma'],
    consequences: ['Herz-/Gefäßschäden, Herzrhythmusstörungen, Kreislaufstillstand oder dem Tod'],
  },

  {
    id: 'aortensyndrom-verdacht-verweigerung',
    parentId: 'thoraxschmerz-nicht-traumatisch-schwer-verweigerung',
    name: 'Akutes Aortensyndrom',
    name_alt: 'Aortendissektion, Aorteneinriss, intramurales Aortenhämatom, AAS, Hauptschlagader',
    majorSignalIds: [
      'ruecken__starke_schmerzen',
      'abdomen__zunehmende_schmerzen',
      'neuro__neue_sprachstoerung',
      'extremitaet__kalte_extremitaet',
    ],
    minorSignalIds: [],
    diagnoses: ['Akutes Aortensyndrom'],
    consequences: ['innerem Verbluten, Schlaganfall, Organversagen oder dem Tod'],
  },

  {
    id: 'koronares-syndrom-verdacht-verweigerung',
    parentId: 'thoraxschmerz-nicht-traumatisch-schwer-verweigerung',
    name: 'Akutes Koronarsyndrom',
    name_alt: 'ACS, Herzinfarkt, Myokardinfarkt, instabile Angina pectoris',
    majorSignalIds: ['intox__uebelkeit_erbrechen'],
    minorSignalIds: [],
    diagnoses: ['Akutes Koronarsyndrom'],
    consequences: ['Herzmuskelschäden, Herzrhythmusstörungen, Herzversagen, Kreislaufstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Brustkorbprellung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'brustkorbprellung-bvo',
    name: 'Brustkorbprellung',
    name_alt: 'Thoraxprellung, Rippenprellung, Brustwandprellung, Thoraxverletzung, stumpfes Thoraxtrauma, Stoß gegen die Rippen, Thoraxtrauma',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'pulmo__neue_luftnot',
      'thorax__stark_zunehmende_schmerzen',
      'pulmo__blut_beim_husten',
      'abdomen__zunehmende_schmerzen',
      'kreislauf__neue_probleme',
      'thorax__tiefe_atmung_schmerzbedingt_kaum_moeglich',
    ],
    minorSignalIds: [
      'trauma__druckschmerz_an_prellstelle',
      'thorax__fieber_auswurf',
    ],
    diagnoses: ['Brustkorbprellung'],
    consequences: ['Lungenkollaps, Lungenentzündung oder Folgen eines übersehenen Rippenbruchs'],
  },

  // -------------------------------------------------------------------------
  // Brustkorbverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'thoraxtrauma-verweigerung',
    name: 'Brustkorbverletzung',
    name_alt: 'Thoraxtrauma, Brustkorbverletzung, Rippenverletzung, Rippenbruch, Rippenfraktur, Brustbeinverletzung, Sternumfraktur, Thoraxverletzung',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'pulmo__neue_luftnot',
      'thorax__stark_zunehmende_schmerzen',
      'pulmo__blut_beim_husten',
      'abdomen__zunehmende_schmerzen',
      'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Thoraxverletzung'],
    consequences: ['Lungenverletzung, Blutung im Brustkorb oder Atem-/Kreislaufversagen'],
  },

  // -------------------------------------------------------------------------
  // Tiefe Venenthrombose [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'tiefe-venenthrombose-verdacht-verweigerung',
    name: 'Tiefe Venenthrombose',
    name_alt: 'TVT, Phlebothrombose, tiefe Beinvenenthrombose, Beinvenengerinnsel, Thrombose',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'pulmo__neue_luftnot',
      'thorax__schmerzen_druck',
      'pulmo__relevante_haemoptyse',
      'neuro__neue_bewusstlosigkeit',
      'extremitaet__einseitige_schwellung_schmerz',
      'extremitaet__durchblutungszeichen',
    ],
    minorSignalIds: [],
    diagnoses: ['Tiefe Venenthrombose'],
    consequences: ['Lungenembolie, bleibender Beinschwellung, Hautschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Trachealkanülenproblem [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'trachealkanuelenkomplikation-verweigerung',
    name: 'Trachealkanülenproblem',
    name_alt: 'Trachealkanülenkomplikation, verstopfte Trachealkanüle, Kanülendislokation, Tracheostomablutung, Tracheostoma, Trachealkanüle',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'trachea__frische_blutung',
      'trachea__verminderter_luftstrom',
      'pulmo__neue_luftnot',
      'pulmo__zyanose',
      'pulmo__atempausen',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Trachealkanülenproblem'],
    consequences: ['Atemwegsverschluss, massiver Blutung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Trigeminusneuralgie [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'trigeminusneuralgie-bekannt-bvo',
    name: 'Trigeminusneuralgie',
    name_alt: 'Trigeminusschmerz, Nervenschmerz im Gesicht, Tic douloureux, Gesichtsschmerzattacke',
    application: 'BvO',
    category: 'neuro',
    majorSignalIds: [
      'neuro__gesichtstaubheit', 'neuro__gesichtslaehmung', 'neuro__neue_sprachstoerung',
      'sehstoerung__ploetzlicher_sehverlust', 'augen__starke_augenschmerzen',
      'stoffwechsel__fehlende_trinkfaehigkeit',
    ],
    minorSignalIds: [
      'neuro__wiederkehrende_gesichtsschmerzen',
    ],
    diagnoses: ['Trigeminusneuralgie'],
    consequences: ['anhaltenden Schmerzen, Flüssigkeitsmangel oder Folgen einer übersehenen Gesichtsschmerzursache'],
  },

  // -------------------------------------------------------------------------
  // Trinkschwäche beim Säugling [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'trinkschwaeche-junger-saeugling-verweigerung',
    name: 'Trinkschwäche beim Säugling',
    name_alt: 'Trinkverweigerung, trinkschwaches Baby, Säugling trinkt schlecht, verminderte Trinkmenge, Baby trinkt nicht',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'paediatrie__trinkschwaeche', 'paediatrie__wenige_nasse_windeln', 'paediatrie__schlaff_teilnahmslos',
      'infekt__fieber_schuettelfrost', 'temperatur__auffaellig_kalte_haut', 'paediatrie__angestrengte_atmung',
      'pulmo__atempausen', 'abdomen__gruenes_erbrechen',
    ],
    minorSignalIds: [],
    diagnoses: ['Trinkschwäche beim Säugling'],
    consequences: ['Austrocknung, Unterzuckerung, bleibenden Hirnschäden oder dem Tod bei übersehener Infektion'],
  },

  // -------------------------------------------------------------------------
  // Muskelschmerz nach Belastung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'muskelschmerz-ueberlastung-leicht-bvo',
    name: 'Muskelschmerz nach Belastung',
    name_alt: 'Muskelkater, Überlastungsschmerz, belastungsbedingte Myalgie, Muskelschmerzen nach Sport',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'muskeln__starke_schmerzen_schwellung',
      'neuro__zunehmende_muskelschwaeche',
      'extremitaet__sensibilitaetsstoerung',
      'uro__dunkelbrauner_urin',
      'uro__anhaltende_oligurie_anurie',
      'extremitaet__gespannte_schwellung',
    ],
    minorSignalIds: [
      'muskeln__anhaltende_leichte_schmerzen',
    ],
    diagnoses: ['Muskelschmerz nach Belastung'],
    consequences: ['anhaltendem Funktionsverlust oder Nierenschäden bei übersehener Muskelverletzung'],
  },

  // -------------------------------------------------------------------------
  // Atempause oder Zyanose beim Säugling [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'apnoe-zyanoseereignis-saeugling-verweigerung',
    name: 'Atempause oder Zyanose beim Säugling',
    name_alt: 'Apnoe beim Säugling, Baby läuft blau an, Säuglingsapnoe, Atempause beim Baby, BRUE, ALTE, Blaufärbung beim Säugling',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'pulmo__atempausen', 'pulmo__zyanose', 'paediatrie__schlaff_teilnahmslos',
      'neuro__zunehmende_schlaefrigkeit', 'neuro__neue_krampfanfaelle', 'paediatrie__trinkschwaeche',
    ],
    minorSignalIds: [],
    diagnoses: ['Atempause/Zyanose beim Säugling'],
    consequences: ['erneutem Atemstillstand, Sauerstoffmangel, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Unterkühlung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'unterkuehlung-verweigerung',
    name: 'Unterkühlung',
    name_alt: 'Hypothermie, Auskühlung, Kälteexposition, Kälteunfall',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung',
      'neuro__neue_gangunsicherheit',
      'pulmo__langsame_flache_atmung',
      'temperatur__nachlassendes_kaeltezittern',
    ],
    minorSignalIds: [],
    diagnoses: ['Unterkühlung'],
    consequences: ['Herzrhythmusstörungen, Atem-/Kreislaufstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Starke Scheidenblutung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'vaginale-blutung-schwer-verweigerung',
    name: 'Starke Scheidenblutung',
    name_alt: 'Starke Scheidenblutung, vaginale Hämorrhagie, gynäkologische Blutung, Blutabgang vaginal, Starke vaginale Blutung',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__starke_vaginale_blutung', 'abdomen__zunehmende_schmerzen', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit', 'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Starke vaginale Blutung'],
    consequences: ['Blutverlust, Kreislaufversagen, bleibenden Organschäden oder dem Tod'],
  },

  {
    id: 'postpartale-blutung-verweigerung',
    parentId: 'vaginale-blutung-schwer-verweigerung',
    name: 'Blutung nach der Geburt',
    name_alt: 'Postpartale Blutung, postpartale Hämorrhagie, PPH, Nachgeburtsblutung',
    majorSignalIds: ['gyn__grosse_blutklumpen_wochenfluss', 'infekt__fieber_schuettelfrost'],
    minorSignalIds: [],
    diagnoses: ['Blutung nach der Geburt'],
    consequences: ['Blutverlust, Organversagen, notwendiger Gebärmutterentfernung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Verkehrsunfall ohne Beschwerden [BvO]
  // Fachliche Orientierung zu verzögerten Beschwerden, abgerufen am 03.12.2026:
  // https://www.nhs.uk/conditions/head-injury-and-concussion/
  // https://www.nhs.uk/conditions/whiplash/
  // -------------------------------------------------------------------------

  {
    id: 'verkehrsunfall-ohne-beschwerden-bvo',
    name: 'Verkehrsunfall ohne Beschwerden',
    name_alt: 'Verkehrsunfall, VU, beschwerdefreier Verkehrsunfall, Unfall ohne Beschwerden, PKW-Unfall, PKW, Autounfall, Verkehrsunfall mit PKW, Auffahrunfall, Fahrradunfall, Fahrrad, Fahrradsturz, Radunfall, Radfahrer, E-Bike-Unfall, Pedelec-Unfall, Motorradunfall, Motorrad, Motorradsturz, Motorradfahrer, Kraftradunfall, Busunfall, Bus, Omnibusunfall, Linienbusunfall, Reisebusunfall, Sturz im Bus, Verkehrsunfall ohne aktuelle Beschwerden',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung', 'kopf__starke_zunehmende_schmerzen', 'abdomen__anhaltendes_erbrechen',
      'neuro__neue_krampfanfaelle', 'extremitaet__sensomotorikstoerung', 'ruecken__starke_schmerzen',
      'neuro__neue_sprachstoerung', 'sehstoerung__rasche_sehverschlechterung', 'neuro__neue_stand_gangunsicherheit',
      'pulmo__neue_luftnot', 'thorax__stark_zunehmende_schmerzen', 'abdomen__zunehmende_schmerzen',
      'kreislauf__neue_probleme', 'extremitaet__belastungsunfaehigkeit',
    ],
    minorSignalIds: ['trauma__anhaltende_leichte_schmerzen', 'trauma__anhaltende_schwellung'],
    diagnoses: ['Verkehrsunfall ohne Beschwerden'],
    consequences: ['einer verzögert erkannten Verletzung oder inneren Blutung'],
  },

  // -------------------------------------------------------------------------
  // Verbanddruck [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'verbanddruck-vollstaendig-behoben-bvo',
    name: 'Verbanddruck',
    name_alt: 'Druckverband zu eng, einschnürender Verband, Verbanddruck, Verband drückt, Druck durch einen Verband',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'extremitaet__zunehmende_schmerzen',
      'extremitaet__sensomotorikstoerung',
      'extremitaet__durchblutungszeichen',
      'extremitaet__gespannte_schwellung',
    ],
    minorSignalIds: [
      'verband__wiederkehrendes_druckgefuehl',
    ],
    diagnoses: ['Verbanddruck'],
    consequences: ['Druckschäden, Durchblutungsstörungen oder bleibenden Nerven-/Muskelschäden'],
  },

  // -------------------------------------------------------------------------
  // Vorzeitiger Blasensprung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'vorzeitiger-blasensprung-verdacht-verweigerung',
    name: 'Vorzeitiger Blasensprung',
    name_alt: 'Fruchtwasserabgang, Blasensprung vor Wehenbeginn, Fruchtwasserverlust, vorzeitiger Fruchtblasensprung',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__fruchtwasserabgang', 'gyn__auffaelliges_fruchtwasser', 'infekt__fieber_schuettelfrost',
      'gyn__vaginale_blutung', 'gyn__verminderte_kindsbewegungen', 'gyn__regelmaessige_schmerzhafte_wehen',
      'gyn__sichtbare_nabelschnur', 'gyn__starke_anhaltende_unterbauchschmerzen',
    ],
    minorSignalIds: [],
    diagnoses: ['Vorzeitiger Blasensprung'],
    consequences: ['Infektionen, kindlichem Sauerstoffmangel, bleibenden Schäden oder dem Tod des Kindes'],
  },

  // -------------------------------------------------------------------------
  // Gefährlicher Fremdkörper verschluckt [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'hochrisikofremdkoerper-verschluckt-verweigerung',
    name: 'Gefährlicher Fremdkörper verschluckt',
    name_alt: 'Fremdkörperingestion, Knopfzelle verschluckt, Magnete verschluckt, spitzen Gegenstand verschluckt, Batterie verschluckt, Fremdkörper verschluckt',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'hno__speichel_nicht_schluckbar', 'thorax__schmerzen_druck', 'abdomen__zunehmende_schmerzen',
      'abdomen__blutiges_erbrechen', 'abdomen__teerstuhl', 'pulmo__neue_luftnot',
      'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Gefährlicher Fremdkörper verschluckt'],
    consequences: ['Speiseröhren-/Darmdurchbruch, Blutungen, Fisteln, schweren Infektionen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Vorzeitige Wehen [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'vorzeitige-wehen-verweigerung',
    name: 'Vorzeitige Wehen',
    name_alt: 'Frühwehen, vorzeitige Wehentätigkeit, Frühgeburtsbestrebungen, Wehen vor 37+0 SSW',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__regelmaessige_schmerzhafte_wehen', 'gyn__fruchtwasserabgang', 'gyn__vaginale_blutung',
      'gyn__verminderte_kindsbewegungen', 'gyn__pressdrang', 'infekt__fieber_schuettelfrost',
      'gyn__starke_anhaltende_unterbauchschmerzen',
    ],
    minorSignalIds: [],
    diagnoses: ['Vorzeitige Wehen'],
    consequences: ['Frühgeburt, kindlicher Atemnot, Infektionen, Entwicklungsstörungen oder dem Tod des Kindes'],
  },

  // -------------------------------------------------------------------------
  // Wirbelsäulenverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'wirbelsaeulentrauma-risikomerkmale-verweigerung',
    name: 'Wirbelsäulenverletzung',
    name_alt: 'Wirbelsäulentrauma, HWS-Trauma, BWS-Trauma, LWS-Trauma',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'ruecken__starke_schmerzen',
      'extremitaet__sensomotorikstoerung',
      'neuro__taubheit_schritt',
      'neuro__blasen_darmstoerung',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Wirbelsäulenverletzung'],
    consequences: ['bleibenden Lähmungen, Blasen-/Darmstörungen oder Atemversagen'],
  },

  // -------------------------------------------------------------------------
  // Kreuzschmerzen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'kreuzschmerz-bvo',
    name: 'Kreuzschmerzen',
    name_alt: 'Rückenschmerzen, Lumbago, Lumbalgie, Hexenschuss, LWS-Syndrom',
    application: 'BvO',
    category: 'neuro',
    majorSignalIds: [
      'neuro__taubheit_schritt',
      'neuro__blasen_darmstoerung',
      'neuro__neue_beinlaehmung',
    ],
    minorSignalIds: ['ruecken__anhaltender_kreuzschmerz'],
    diagnoses: ['Kreuzschmerzen'],
    consequences: ['Lähmungen oder bleibenden Blasen-/Darmstörungen bei übersehener Nervenkompression'],
  },

  // -------------------------------------------------------------------------
  // Wochenbettinfektion [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'wochenbettinfektion-verdacht-verweigerung',
    name: 'Wochenbettinfektion',
    name_alt: 'Puerperalinfektion, Kindbettfieber, Wochenbettfieber, postpartale Endometritis',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'infekt__fieber_schuettelfrost', 'gyn__uebel_riechender_wochenfluss', 'abdomen__zunehmende_schmerzen',
      'gyn__starke_vaginale_blutung', 'kreislauf__neue_probleme', 'neuro__neue_verwirrtheit',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Wochenbettinfektion'],
    consequences: ['Blutvergiftung, bleibenden Organschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Äußere Störung der Wunddrainage [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'wunddrainage-aeusseres-problem-vollstaendig-behoben-bvo',
    name: 'Äußere Störung der Wunddrainage',
    name_alt: 'Redon-Drainage, Redondrainage, Drainageschlauch, Sogverlust der Wunddrainage, Wunddrainage, Drainageproblem',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'wunde__rasch_zunehmender_bluterguss',
      'wunde__starke_schmerzen',
      'haut__rasch_ausbreitende_roetung',
      'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'drainage__funktionsstoerung',
      'drainage__geringe_erneute_blutbeimengungen',
      'wunde__lokale_verschlechterung',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Äußere Drainagestörung'],
    consequences: ['Flüssigkeitsansammlungen, Wundinfektionen oder verzögerter Wundheilung'],
  },

  // -------------------------------------------------------------------------
  // Komplikation an der Wunddrainage [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'wunddrainage-komplikation-verweigerung',
    name: 'Komplikation an der Wunddrainage',
    name_alt: 'Redon-Komplikation, Drainagedislokation, undichte Wunddrainage, verstopfte Redondrainage, Wunddrainage, Redon, Wunddrainagekomplikation',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'wunde__rasch_zunehmender_bluterguss',
      'wunde__starke_schmerzen',
      'haut__rasch_ausbreitende_roetung',
      'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'drainage__funktionsstoerung',
      'drainage__geringe_erneute_blutbeimengungen',
      'wunde__lokale_verschlechterung',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Wunddrainagekomplikation'],
    consequences: ['Flüssigkeitsansammlungen, Abszessen, Blutverlust oder erneuter Operation'],
  },

  // -------------------------------------------------------------------------
  // Technische VAC-Störung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'unterdruck-wundtherapie-technisches-problem-vollstaendig-behoben-bvo',
    name: 'Technische VAC-Störung',
    name_alt: 'Unterdruck-Wundtherapie, Vakuumverband, NPWT, VAC-Alarm, VAC, NPWT-Störung, VAC-Pumpe, Technische Störung am VAC-Verband',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'wunde__starke_schmerzen',
      'haut__rasch_ausbreitende_roetung',
      'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'unterdruck__funktionsstoerung',
      'drainage__geringe_erneute_blutbeimengungen',
      'wunde__zunehmende_schmerzen',
      'haut__zunehmende_lokale_roetung',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['Technische VAC-Störung'],
    consequences: [
      'verzögerter Wundheilung, Hautschäden, Wundinfektionen oder zusätzlichen Eingriffen',
    ],
  },

  // -------------------------------------------------------------------------
  // VAC-Komplikation [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'unterdruck-wundtherapie-komplikation-verweigerung',
    name: 'VAC-Komplikation',
    name_alt: 'Unterdruck-Wundtherapie, Vakuumverband, NPWT-Störung, VAC-Pumpenausfall, VAC, NPWT, Komplikation am VAC-Verband',
    application: 'Verweigerung',
    category: 'haut',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'wunde__starke_schmerzen',
      'haut__rasch_ausbreitende_roetung',
      'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'unterdruck__funktionsstoerung',
      'drainage__geringe_erneute_blutbeimengungen',
      'wunde__zunehmende_schmerzen',
      'haut__zunehmende_lokale_roetung',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: ['VAC-Komplikation'],
    consequences: ['Wundinfektionen, Blutverlust, Gewebeschäden oder erneuter Operation'],
  },

  // -------------------------------------------------------------------------
  // Zahnschmerzen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'zahnschmerzen-ohne-ausbreitungszeichen-bvo',
    name: 'Zahnschmerzen',
    name_alt: 'Zahnweh, Zahnschmerz, Odontalgie, schmerzender Zahn',
    application: 'BvO',
    category: 'hno',
    majorSignalIds: [
      'hno__zunehmende_gesichtsschwellung', 'hno__kieferklemme', 'hno__speichel_nicht_schluckbar',
      'pulmo__neue_luftnot', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [
      'hno__anhaltende_mundschmerzen',
    ],
    diagnoses: ['Zahnschmerzen'],
    consequences: ['Abszessbildung, Zahnverlust oder Infektionsausbreitung in Kiefer/Hals'],
  },

  // -------------------------------------------------------------------------
  // Zeckenstich [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'zeckenstich-entfernt-ohne-allgemeinsymptome-bvo',
    name: 'Zeckenstich',
    name_alt: 'Zeckenbiss, Zecke entfernt, Holzbock, Zeckenstichstelle',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'neuro__gesichtslaehmung', 'neuro__neue_nackensteifigkeit', 'neuro__ploetzliche_starke_kopfschmerzen',
      'neuro__neue_einseitige_schwaeche', 'neuro__neue_verwirrtheit', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [
      'haut__sich_vergroessernde_roetung_nach_stich', 'infekt__grippeaehnliche_beschwerden',
      'gelenk__anhaltende_leichte_schmerzen',
    ],
    diagnoses: ['Zeckenstich'],
    consequences: ['Gelenk-/Nervenschäden durch Borreliose oder Hirnhaut-/Gehirnentzündung durch FSME'],
  },

]

// ---------------------------------------------------------------------------
// Öffentliche Schnittstelle
// ---------------------------------------------------------------------------

export const DATA_Scenarios: readonly RedflagScenario[] = SCENARIO_ENTRIES.filter(
  (entry): entry is RedflagScenario => !('parentId' in entry),
)

export const DATA_Subscenarios: readonly RedflagSubscenario[] = SCENARIO_ENTRIES.filter(
  (entry): entry is RedflagSubscenario => 'parentId' in entry,
)

export const DATA_Redflags: RedflagCatalog = {
  signals: DATA_Signals,
  scenarios: DATA_Scenarios,
  subscenarios: DATA_Subscenarios,
}
