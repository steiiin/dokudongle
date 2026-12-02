
import type {
  RedflagCatalog,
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
// Zentrale Warnzeichen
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
    text: 'wiederholten Einblutungen ins Augenweiß',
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
    text: 'anhaltender Verhärtung der Brust',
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
    text: 'Unfähigkeit zum Schlucken von Speichel',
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
    text: 'starkem Schwindel, auffälliger Blässe oder kaltem Schweiß',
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
    text: 'anhaltender Unfähigkeit, Neues zu behalten',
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
    text: 'anhaltenden Problemen der Alltagsbewältigung',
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
    text: 'schmerzhaft hinter der Eichel festsitzender Vorhaut',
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
    text: 'Abfluss-/Sogstörung, Leckage oder verrutschtem Schlauch',
  },
  {
    id: 'extremitaet__durchblutungszeichen',
    text: 'einem auffällig blassen, blauen oder kalten Arm/Bein',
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
    text: 'zunehmender Schläfrigkeit, Verwirrtheit oder Bewusstlosigkeit',
  },
  {
    id: 'neuro__blasen_darmstoerung',
    text: 'neu erschwertem Wasserlassen oder Verlust der Blasen-/Darmkontrolle',
  },
  {
    id: 'neuro__fokale_ausfaelle',
    text: 'einseitiger Schwäche, Sprach- oder Sehstörungen',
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
    text: 'Lichtblitzen, neuen schwarzen Punkten oder Schatten im Blickfeld',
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
    text: 'klarer wässriger Flüssigkeit aus Nase oder Ohr',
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
    text: 'kaum möglichem tiefem Einatmen wegen der Schmerzen',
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
    text: 'starkem Nasenbluten trotz anhaltenden Drucks auf die Nasenflügel',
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
    text: 'rötlich-violetter Vorwölbung im Inneren der Nase',
  },
  {
    id: 'hno__bleibende_schiefstellung_nase',
    text: 'bleibender Schiefstellung der Nase nach Abschwellen',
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
    text: 'wiederkehrenden leichten Unterzuckerungen mit vollständiger Erholung nach Zuckeraufnahme',
  },
  {
    id: 'uro__harndrang_ohne_entleerung',
    text: 'schmerzhaftem Harndrang ohne Blasenentleerung',
  },
  {
    id: 'ruecken__anhaltender_kreuzschmerz',
    text: 'anhaltenden Schmerzen im unteren Rücken',
  },
  {
    id: 'neuro__neue_beinlaehmung',
    text: 'neuer Schwäche oder Lähmung eines oder beider Beine',
  },
  {
    id: 'pulmo__sprechen_kaum_moeglich',
    text: 'Luftnot schon beim Sprechen einzelner Wörter',
  },
  {
    id: 'pulmo__atemnot_trotz_bedarfsspray',
    text: 'anhaltender Atemnot trotz des verordneten Notfallsprays',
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
    text: 'starken und rasch zunehmenden Schmerzen an der verletzten Stelle',
  },
  {
    id: 'extremitaet__neue_taubheit',
    text: 'neu auftretendem deutlichem Gefühlsverlust unterhalb der Verletzung',
  },
  {
    id: 'extremitaet__fehlstellung',
    text: 'sichtbarer Fehlstellung im verletzten Bereich',
  },
  {
    id: 'hand__kalte_blasse_finger',
    text: 'auffallend blassen, blauen oder kalten Fingern',
  },
  {
    id: 'fuss__kalte_blasse_zehen',
    text: 'auffallend blassen, blauen oder kalten Zehen',
  },
  {
    id: 'schulter__anhaltende_schwaeche_beim_heben',
    text: 'anhaltender Schwäche beim Anheben des Arms',
  },
  {
    id: 'ellenbogen__anhaltende_streckhemmung',
    text: 'anhaltenden Schwierigkeiten beim Strecken des Ellenbogens',
  },
  {
    id: 'hand__anhaltender_daumenseitiger_handgelenkschmerz',
    text: 'anhaltenden Schmerzen an der Daumenseite des Handgelenks',
  },
  {
    id: 'hand__anhaltende_greifbeschwerden',
    text: 'anhaltenden Schwierigkeiten beim Greifen',
  },
  {
    id: 'sprunggelenk__wiederkehrendes_wegknicken',
    text: 'wiederholtem Wegknicken des verletzten Knöchels',
  },
  {
    id: 'fuss__anhaltender_abrollschmerz',
    text: 'anhaltenden Schmerzen beim Abrollen des Fußes',
  },
  {
    id: 'trauma__anhaltende_schwellung',
    text: 'anhaltender Schwellung an der verletzten Stelle',
  },
  {
    id: 'huefte__starke_hueft_leistenschmerzen',
    text: 'starken Hüft- oder Leistenschmerzen',
  },
]

// ---------------------------------------------------------------------------
// Pflegeliste: Hauptszenario, danach seine Unterszenarien.
// name_alt enthält kommagetrennte Suchbegriffe. requirements beschreibt das Szenario.
// Die Auswahl eines Bausteins setzt die fallbezogene rettungsdienstliche Beurteilung voraus.
// Die exportierten DATA_Scenarios und DATA_Subscenarios stehen am Dateiende.
// ---------------------------------------------------------------------------

const SCENARIO_ENTRIES: readonly (RedflagScenario | RedflagSubscenario)[] = [

  // -------------------------------------------------------------------------
  // Bauchverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'abdominaltrauma-verweigerung',
    name: 'Bauchverletzung',
    name_alt: 'Abdominaltrauma, Bauchtrauma, stumpfes Bauchtrauma, Schlag auf den Bauch, Gurtmarke am Bauch',
    requirements: 'Stumpfer Anprall am Bauch, etwa durch einen Fahrradlenker oder einen Sicherheitsgurt. Innere Verletzungen können verzögert auffallen.',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'abdomen__blut_im_stuhl',
      'uro__neue_haematurie', 'abdomen__anhaltendes_erbrechen', 'pulmo__neue_luftnot',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Innere Organverletzung', 'Darmverletzung', 'Innere Blutung'],
    consequences: ['unentdeckten Organ-/Darmverletzungen, inneren Blutungen, Bauchfellentzündung, Kreislaufversagen, bleibenden Organschäden oder dem Tod'],
  },

  {
    id: 'flankentrauma-verweigerung',
    parentId: 'abdominaltrauma-verweigerung',
    name: 'Flankenverletzung',
    name_alt: 'Flankentrauma, Flankenprellung, Nierenprellung, Nierentrauma, Schlag in die Nierengegend',
    requirements: 'Stumpfer Anprall in der Nierengegend mit möglicher Nierenverletzung.',
    majorSignalIds: [
      'uro__neue_haematurie',
      'uro__starke_flankenschmerzen',
      'abdomen__zunehmende_schmerzen',
      'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: [
      'Nierenkontusion',
      'Nierenlazeration',
      'Retroperitoneale Blutung',
    ],
    consequences: ['einer übersehenen Nierenverletzung, inneren Blutung oder bleibenden Nierenschädigung'],
  },

  // -------------------------------------------------------------------------
  // Bauchwandprellung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'bauchwandprellung-bvo',
    name: 'Bauchwandprellung',
    name_alt: 'Bauchprellung, Bauchverletzung, Bauchdeckenprellung, Bauchdeckenkontusion, Anstoß am Bauch, Bauchtrauma, Abdominaltrauma',
    requirements: 'Örtlich begrenzte Prellung der Bauchwand nach leichtem Anstoß.',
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
    diagnoses: [
      'Bauchwandhämatom',
      'Innere Organverletzung',
    ],
    consequences: ['einer verzögert bemerkten Organverletzung oder inneren Blutung'],
  },

  // -------------------------------------------------------------------------
  // Akute Gelenkentzündung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'gelenksentzuendung-verweigerung',
    name: 'Akute Gelenkentzündung',
    name_alt: 'Arthritis, Gelenksentzündung, heißes Gelenk, geschwollenes Gelenk',
    requirements: 'Schmerzhaftes, überwärmtes Gelenk mit eingeschränkter Beweglichkeit.',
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
    diagnoses: ['Septische Arthritis', 'Gichtanfall', 'Sepsis'],
    consequences: ['einer unerkannten Gelenkinfektion, dauerhaften Gelenkschäden, Funktionsverlust, Sepsis, Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Belastungsreaktion [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'belastungsreaktion-bvo',
    name: 'Belastungsreaktion',
    name_alt: 'Akute Stressreaktion, Panikattacke nach belastendem Ereignis, psychische Ausnahmesituation, Krisenreaktion',
    requirements: 'Angst oder starke Anspannung nach einem belastenden Ereignis.',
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
    diagnoses: ['Akute Belastungsreaktion', 'Anpassungsstörung'],
    consequences: ['fortbestehenden Belastungsbeschwerden, zunehmenden Alltagsbeeinträchtigungen oder einer übersehenen psychischen Krise mit Selbstgefährdung'],
  },

  // -------------------------------------------------------------------------
  // Erregungszustand [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'erregung-fremdgefaehrdung-verweigerung',
    name: 'Erregungszustand',
    name_alt: 'Agitation, psychomotorische Erregung, aggressive Erregung, Fremdgefährdung',
    requirements: 'Ausgeprägte Unruhe oder Erregung mit drohendem Kontrollverlust.',
    application: 'Verweigerung',
    category: 'psych',
    majorSignalIds: [
      'psych__fremdgefaehrdungsimpulse', 'psych__schwere_erregung', 'psych__halluzinationen',
      'psych__suizidgedanken', 'neuro__neue_verwirrtheit', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Psychose', 'Delir', 'Intoxikation'],
    consequences: ['schweren Selbst-/Fremdverletzungen, übersehenen Vergiftungen/körperlichen Erkrankungen, bleibenden Schäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Akute Extremitätenischämie [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'extremitaetenischaemie-verweigerung',
    name: 'Akute Extremitätenischämie',
    name_alt: 'Arterieller Verschluss, Extremitätenischämie, akuter Beinarterienverschluss, akuter Armarterienverschluss',
    requirements: 'Plötzliche Schmerzen, Blässe oder Kälte an Arm oder Bein, teils mit Gefühls- oder Kraftverlust.',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'extremitaet__durchblutungszeichen',
      'extremitaet__zunehmende_schmerzen',
      'extremitaet__sensomotorikstoerung',
      'extremitaet__pulsverlust',
    ],
    minorSignalIds: [],
    diagnoses: ['Akuter arterieller Gefäßverschluss'],
    consequences: ['einem unentdeckten Gefäßverschluss, Nerven-/Muskelschäden, absterbendem Gewebe, einer Amputation oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Verminderte Urinausscheidung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'oligurie-anurie-verweigerung',
    name: 'Verminderte Urinausscheidung',
    name_alt: 'Oligurie, Anurie, kaum Urin, fehlende Urinproduktion',
    requirements: 'Die Urinmenge ist gegenüber dem üblichen Verlauf deutlich vermindert oder bleibt aus.',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__anhaltende_oligurie_anurie', 'pulmo__neue_luftnot', 'neuro__neue_verwirrtheit',
      'kreislauf__neue_probleme', 'infekt__fieber_schuettelfrost', 'uro__neue_haematurie',
      'uro__starke_flankenschmerzen', 'uro__rasch_zunehmende_oedeme',
    ],
    minorSignalIds: [],
    minorSpecialist: 'Urologen',
    diagnoses: ['Akutes Nierenversagen', 'Harnverhalt', 'Elektrolytstörung'],
    consequences: ['akutem Nierenversagen, lebensbedrohlichen Herzrhythmusstörungen, einem Lungenödem, bleibenden Nierenschäden, Dialysepflichtigkeit oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Harnverhalt [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'harnverhalt-verweigerung',
    name: 'Harnverhalt',
    name_alt: 'Harnsperre, Harnverhaltung, Ischurie, Blasenentleerungsstörung, Harndrang ohne Urin',
    requirements: 'Gefüllte Blase, die sich trotz Harndrang kaum oder gar nicht entleeren lässt.',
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
    diagnoses: [
      'Akuter Harnverhalt',
      'Abflussbehinderung',
      'Neurogene Blasenentleerungsstörung',
    ],
    consequences: ['einer Blasenüberdehnung, einem Harnstau oder einer bleibenden Nierenschädigung'],
  },

  // -------------------------------------------------------------------------
  // Akute Psychose [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'psychose-verweigerung',
    name: 'Akute Psychose',
    name_alt: 'Psychotische Episode, Wahnvorstellungen, Halluzinationen, Realitätsverlust',
    requirements: 'Wahn oder Halluzinationen mit beeinträchtigter Selbstversorgung oder Gefährdung.',
    application: 'Verweigerung',
    category: 'psych',
    majorSignalIds: [
      'psych__suizidgedanken', 'psych__fremdgefaehrdungsimpulse', 'psych__halluzinationen',
      'psych__schwere_erregung', 'neuro__neue_verwirrtheit', 'psych__zunehmende_selbstvernachlaessigung',
      'neuro__neue_krampfanfaelle', 'neuro__neue_bewusstlosigkeit', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Akute Psychose', 'Delir', 'Intoxikation'],
    consequences: ['schweren Selbst-/Fremdverletzungen, übersehenen körperlichen Erkrankungen, fehlender Selbstversorgung, bleibenden Schäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Akute Sehstörung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'akute-sehstoerung-verweigerung',
    name: 'Akute Sehstörung',
    name_alt: 'Plötzliche Sehverschlechterung, Visusverlust, Sehausfall, verschwommenes Sehen',
    requirements: 'Das Sehvermögen verändert sich plötzlich auf einem oder beiden Augen.',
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
    diagnoses: ['Schlaganfall', 'Retinaler Gefäßverschluss', 'Netzhautablösung'],
    consequences: ['bleibendem Sehverlust bis zur Erblindung, dauerhaften neurologischen Ausfällen oder dem Tod bei übersehener Gefäßerkrankung'],
  },

  {
    id: 'akute-doppelbilder-verweigerung',
    parentId: 'akute-sehstoerung-verweigerung',
    name: 'Doppelbilder',
    name_alt: 'Diplopie, Doppeltsehen, doppeltes Sehen, Doppelbildwahrnehmung',
    requirements: 'Ein Gegenstand wird plötzlich doppelt gesehen.',
    majorSignalIds: [
      'sehstoerung__neue_doppelbilder', 'augen__neue_pupillendifferenz', 'augen__neue_ptosis',
      'neuro__ploetzliche_starke_kopfschmerzen', 'augen__starke_augenschmerzen', 'neuro__neue_sprachstoerung',
      'neuro__neue_einseitige_schwaeche', 'neuro__neue_gangunsicherheit',
      'sehstoerung__ploetzlicher_sehverlust',
    ],
    minorSignalIds: [],
    diagnoses: ['Schlaganfall', 'Hirnnervenlähmung', 'Hirnaneurysma'],
    consequences: ['einem übersehenen Schlaganfall/Hirnaneurysma, bleibenden Seh-/Hirnschäden oder dem Tod'],
  },

  {
    id: 'lichtblitze-russregen-gesichtsfeldschatten-verweigerung',
    parentId: 'akute-sehstoerung-verweigerung',
    name: 'Lichtblitze oder Gesichtsfeldschatten',
    name_alt: 'Rußregen, Netzhautablösung, Vorhangsehen, Schatten im Blickfeld, Blitze im Auge',
    requirements: 'Neu aufgetretene Blitze, dunkle Punkte oder ein Schatten wie ein Vorhang im Blickfeld.',
    majorSignalIds: [
      'sehstoerung__netzhautwarnzeichen',
      'sehstoerung__sehverschlechterung_verlust',
    ],
    minorSignalIds: [],
    diagnoses: ['Netzhautriss', 'Netzhautablösung', 'Glaskörperblutung'],
    consequences: ['fortschreitender Netzhautablösung, dauerhaften Gesichtsfeldausfällen oder bleibendem Sehverlust bis zur Erblindung'],
  },

  // -------------------------------------------------------------------------
  // Stomakomplikation [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'stomakomplikation-ischaemie-ileuszeichen-verweigerung',
    name: 'Stomakomplikation',
    name_alt: 'Stomaischämie, Stomaprolaps, Stomaverschluss, Förderstopp am Darmstoma',
    requirements: 'Das Darmstoma verfärbt sich, tritt dauerhaft hervor oder fördert bei Bauchbeschwerden nicht mehr.',
    application: 'Verweigerung',
    category: 'gastro',
    majorSignalIds: [
      'stoma__dunkle_blasse_verfaerbung', 'stoma__nicht_ruecklaeufiger_prolaps', 'stoma__foerderstopp',
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'abdomen__anhaltendes_erbrechen',
      'kreislauf__neue_probleme', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Stomaischämie', 'Darmverschluss', 'Peritonitis'],
    consequences: ['absterbendem Darmgewebe, einem Darmverschluss, einer Bauchfellentzündung, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Suizidalität [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'suizidalitaet-suizidversuch-verweigerung',
    name: 'Suizidalität',
    name_alt: 'Suizidgedanken, Suizidabsicht, Suizidversuch, Selbsttötungsgedanken',
    requirements: 'Aktuelle Suizidgedanken, Vorbereitungen oder kürzlich erfolgter Suizidversuch.',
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
    diagnoses: ['Akute Suizidalität', 'Intoxikation', 'Depressive Episode'],
    consequences: ['erneuten Suizidhandlungen, unbemerkten Verletzungen/Vergiftungen, bleibenden Gesundheitsschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Akute Verwirrtheit [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'akute-verwirrtheit-delir-verweigerung',
    name: 'Akute Verwirrtheit',
    name_alt: 'Delir, Verwirrtheitszustand, Desorientierung, Verwirrung',
    requirements: 'Aufmerksamkeit, Orientierung oder Verhalten haben sich plötzlich verändert.',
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
    diagnoses: ['Delir', 'Schlaganfall', 'Sepsis'],
    consequences: ['übersehenen Schlaganfällen, schweren Infektionen, Stoffwechselentgleisungen, Krampfanfällen, bleibenden Hirnschäden oder dem Tod'],
  },

  {
    id: 'gedaechtnisstoerung-amnesie-verweigerung',
    parentId: 'akute-verwirrtheit-delir-verweigerung',
    name: 'Akute Gedächtnisstörung',
    name_alt: 'Amnesie, Erinnerungslücke, Gedächtnisverlust, Merkfähigkeitsstörung',
    requirements: 'Neue Erinnerungslücke oder Unfähigkeit, sich neue Informationen zu merken.',
    majorSignalIds: [
      'neuro__erneute_gedaechtnisluecken',
      'neuro__anhaltende_neugedaechtnisstoerung',
      'neuro__neue_verwirrtheit',
      'neuro__neue_bewusstlosigkeit',
      'neuro__fokale_ausfaelle',
      'neuro__neue_krampfanfaelle',
      'neuro__ploetzliche_starke_kopfschmerzen',
      'neuro__neue_gangunsicherheit',
      'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Schlaganfall', 'Epileptischer Anfall', 'Transiente globale Amnesie'],
    consequences: ['übersehenen Schlaganfällen, epileptischen Anfällen, Gehirnentzündungen, bleibenden Gedächtnisstörungen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Schlaganfall oder TIA [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'schlaganfall-tia-verweigerung',
    name: 'Schlaganfall oder TIA',
    name_alt: 'Apoplex, Hirninfarkt, Hirnschlag, transitorische ischämische Attacke, vorübergehende Lähmung, Sprachstörung',
    requirements: 'Plötzlich aufgetretene neurologische Ausfälle, auch wenn sie bereits abgeklungen sind.',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__gesichtslaehmung',
      'neuro__fokale_ausfaelle',
      'neuro__neue_gangunsicherheit',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: [
      'Ischämischer Schlaganfall',
      'Transitorische ischämische Attacke',
      'Hirnblutung',
    ],
    consequences: ['einem übersehenen oder erneuten Schlaganfall, bleibenden Lähmungen, Sprachverlust oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Akuter Hodenschmerz [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'hodenschmerz-torsionsverdacht-verweigerung',
    name: 'Akuter Hodenschmerz',
    name_alt: 'Akutes Skrotum, Hodentorsion, Schmerzen im Hodensack, Hodenschwellung',
    requirements: 'Plötzliche Schmerzen oder Schwellung im Hodensack, häufig einseitig.',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__zunehmende_hodenschmerzen', 'uro__zunehmende_hodenschwellung', 'uro__verfaerbung_hodensack',
      'abdomen__anhaltendes_erbrechen', 'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Hodentorsion', 'Nebenhodenentzündung', 'Eingeklemmter Leistenbruch'],
    consequences: ['einer unentdeckten Hodentorsion, bleibenden Hodenschäden, dem Verlust des Hodens oder eingeschränkter Fruchtbarkeit'],
  },

  // -------------------------------------------------------------------------
  // Donnerschlagkopfschmerz [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'vernichtungskopfschmerz-verweigerung',
    name: 'Donnerschlagkopfschmerz',
    name_alt: 'Vernichtungskopfschmerz, Blitzkopfschmerz, schlagartiger Kopfschmerz, Thunderclap Headache',
    requirements: 'Der Kopfschmerz erreicht schlagartig oder innerhalb weniger Minuten seine höchste Stärke.',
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
    diagnoses: ['Subarachnoidalblutung', 'Arterielle Dissektion', 'Hirnvenenthrombose'],
    consequences: ['einer unerkannten Hirnblutung/Gefäßerkrankung, erneuten Blutungen, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Lungenödem [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'lungenoedem-verdacht-verweigerung',
    name: 'Lungenödem',
    name_alt: 'Akutes Lungenödem, Wasser in der Lunge, Lungenstauung, kardiales Lungenödem',
    requirements: 'Akute Atemnot mit Verdacht auf Flüssigkeit in der Lunge, oft im Liegen stärker.',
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
    diagnoses: ['Lungenödem', 'Akute Herzinsuffizienz', 'Akutes Koronarsyndrom'],
    consequences: ['zunehmender Flüssigkeitsansammlung in der Lunge, schwerem Sauerstoffmangel, Atem-/Kreislaufstillstand, bleibenden Organschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Alkoholentzug [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'alkoholentzug-warnzeichen-verweigerung',
    name: 'Alkoholentzug',
    name_alt: 'Alkoholentzugssyndrom, Alkoholentzugsdelir, Entzugskrampf nach Alkohol, Entzugszittern',
    requirements: 'Zittern, Schwitzen oder Unruhe nach Reduktion oder Absetzen von Alkohol.',
    application: 'Verweigerung',
    category: 'intox',
    majorSignalIds: [
      'intox__starkes_zittern_schwitzen', 'psych__halluzinationen', 'neuro__neue_verwirrtheit',
      'neuro__neue_krampfanfaelle', 'psych__schwere_erregung', 'kreislauf__anhaltendes_herzrasen',
      'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Alkoholentzugssyndrom', 'Entzugsdelir', 'Entzugskrampfanfall'],
    consequences: ['Krampfanfällen, einem Entzugsdelir, lebensbedrohlichen Herzrhythmusstörungen, Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Allergische Bindehautentzündung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'allergische-konjunktivitis-bekannt-bvo',
    name: 'Allergische Bindehautentzündung',
    name_alt: 'Allergische Konjunktivitis, Augenallergie, Heuschnupfen am Auge, allergisches Augenjucken',
    requirements: 'Beidseits juckende, tränende Augen bei Kontakt mit einem Allergen.',
    application: 'BvO',
    category: 'augen',
    majorSignalIds: [
      'augen__starke_augenschmerzen', 'sehstoerung__rasche_sehverschlechterung', 'augen__lichtscheu',
    ],
    minorSignalIds: [
      'augen__juckreiz_traenenfluss',
      'augen__eitriges_sekret',
    ],
    diagnoses: ['Allergische Konjunktivitis', 'Keratitis', 'Uveitis'],
    consequences: ['einer übersehenen Hornhautentzündung, anhaltenden Beschwerden oder bleibender Sehverschlechterung'],
  },

  // -------------------------------------------------------------------------
  // Allergische Hautreaktion [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'allergische-reaktion-leicht-bvo',
    name: 'Allergische Hautreaktion',
    name_alt: 'Allergische Reaktion, Nesselsucht, Urtikaria, allergischer Ausschlag',
    requirements: 'Juckende Quaddeln, Rötung oder Schwellung nach Kontakt mit einem möglichen Auslöser.',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'hno__zunge_rachenschwellung', 'hno__heiserkeit', 'hno__speichel_nicht_schluckbar',
      'pulmo__neue_luftnot', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [
      'haut__anhaltender_juckreiz', 'haut__wiederkehrender_ausschlag',
    ],
    diagnoses: ['Allergische Reaktion', 'Anaphylaxie'],
    consequences: ['einer fortschreitenden allergischen Reaktion mit Atemwegsverengung oder Kreislaufversagen'],
  },

  {
    id: 'insektenstich-lokal-bvo',
    parentId: 'allergische-reaktion-leicht-bvo',
    name: 'Insektenstich',
    name_alt: 'Wespenstich, Bienenstich, Mückenstich, lokale Stichreaktion',
    requirements: 'Schmerz, Juckreiz oder Schwellung an der Stichstelle.',
    majorSignalIds: [
      'hno__zunge_rachenschwellung', 'pulmo__neue_luftnot', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [
      'haut__lokale_entzuendungszeichen',
      'haut__anhaltender_juckreiz',
    ],
    diagnoses: ['Lokale Stichreaktion', 'Anaphylaxie', 'Hautinfektion'],
    consequences: ['einer übersehenen allergischen Allgemeinreaktion, Atemwegsverengung oder fortschreitenden Hautinfektion'],
  },

  // -------------------------------------------------------------------------
  // Anaphylaxie [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'anaphylaxie-verweigerung',
    name: 'Anaphylaxie',
    name_alt: 'Anaphylaktische Reaktion, anaphylaktischer Schock, allergischer Schock, systemische allergische Reaktion',
    requirements: 'Allergische Allgemeinreaktion mit möglicher Beteiligung von Atemwegen oder Kreislauf, auch nach anfänglicher Besserung.',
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
    diagnoses: [
      'Anaphylaxie',
      'Biphasische Anaphylaxie',
    ],
    consequences: ['erneuter Atemwegsschwellung, Atemstillstand, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Darmeinstülpung beim Kind [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'invaginationsverdacht-verweigerung',
    name: 'Darmeinstülpung beim Kind',
    name_alt: 'Invagination, Intussuszeption, anfallsartige Bauchschmerzen beim Kind, kolikartige Schreiattacken',
    requirements: 'Wiederholte Schmerz- oder Schreiphasen, oft mit Blässe, Erbrechen oder auffälliger Müdigkeit.',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'paediatrie__anfallsartiges_schreien_blaesse', 'paediatrie__schlaff_teilnahmslos',
      'abdomen__gruenes_erbrechen', 'abdomen__blut_im_stuhl', 'abdomen__hart_geblaeht',
      'abdomen__zunehmende_schmerzen', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Invagination', 'Darmverschluss', 'Darmischämie'],
    consequences: ['einem Darmverschluss, dem Absterben von Darmabschnitten, einem Darmdurchbruch, Bauchfellentzündung, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Angioödem im Mund oder Rachen [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'angiooedem-zunge-rachen-verweigerung',
    name: 'Angioödem im Mund oder Rachen',
    name_alt: 'Quincke-Ödem, Zungenschwellung, Rachenschwellung, Mundbodenschwellung',
    requirements: 'Plötzliche Schwellung von Zunge, Mundboden oder Rachen.',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'hno__zunge_rachenschwellung', 'hno__heiserkeit', 'hno__speichel_nicht_schluckbar', 'pulmo__stridor',
      'pulmo__neue_luftnot', 'pulmo__zyanose', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Angioödem', 'Anaphylaxie'],
    consequences: ['fortschreitender Atemwegsverlegung, Erstickung, bleibenden Hirnschäden durch Sauerstoffmangel oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Arthroseschmerz [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'arthroseschmerz-leicht-bvo',
    name: 'Arthroseschmerz',
    name_alt: 'Gelenkverschleiß, Arthrosebeschwerden, Gonarthrose, Coxarthrose',
    requirements: 'Belastungsabhängige Gelenkschmerzen bei bekannter Arthrose.',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'gelenk__roetung_ueberwaermung', 'extremitaet__belastungsunfaehigkeit',
      'extremitaet__sensibilitaetsstoerung', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [
      'gelenk__anhaltende_leichte_schmerzen', 'gelenk__wiederkehrende_steifigkeit',
    ],
    diagnoses: ['Arthrose', 'Gelenkinfektion', 'Kristallarthritis'],
    consequences: ['einer übersehenen Gelenkinfektion, fortschreitenden Gelenkschäden oder bleibender Bewegungseinschränkung'],
  },

  // -------------------------------------------------------------------------
  // Aspiration von Nahrung oder Erbrochenem [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'aspiration-erbrochenes-nahrung-atembeschwerden-verweigerung',
    name: 'Aspiration von Nahrung oder Erbrochenem',
    name_alt: 'Nahrungsaspiration, Erbrochenes eingeatmet, Essen in die Luftröhre bekommen, Speiseaspiration',
    requirements: 'Husten oder Atembeschwerden nach Einatmen von Nahrung oder Erbrochenem.',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'pulmo__anhaltender_husten', 'pulmo__stridor', 'pulmo__zyanose',
      'infekt__fieber_schuettelfrost', 'neuro__zunehmende_schlaefrigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Aspirationspneumonitis', 'Aspirationspneumonie', 'Atemwegsverlegung'],
    consequences: ['verzögerter Lungenschädigung, Lungenentzündung, Atemversagen, bleibenden Hirnschäden durch Sauerstoffmangel oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Atemnot [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'atemnot-unklare-ursache-verweigerung',
    name: 'Atemnot',
    name_alt: 'Dyspnoe, Luftnot, Kurzatmigkeit, Atembeschwerden',
    requirements: 'Neu aufgetretene oder anhaltende Atemnot mit unklarer Ursache.',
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
    diagnoses: ['Lungenembolie', 'Akute Herzinsuffizienz', 'Asthma-/COPD-Exazerbation'],
    consequences: ['unerkannter Herz-/Lungenerkrankung, schwerem Sauerstoffmangel, Atem-/Kreislaufstillstand, bleibenden Organschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Asthmaanfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'asthmaanfall-verweigerung',
    name: 'Asthmaanfall',
    name_alt: 'Asthma, Asthmaexazerbation, bronchiale Obstruktion bei Asthma, Asthmaattacke',
    requirements: 'Akute Atembeschwerden durch verengte Bronchien bei vermutetem oder bekanntem Asthma.',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__atemnot_trotz_bedarfsspray',
      'pulmo__sprechen_kaum_moeglich',
      'pulmo__zyanose',
      'neuro__bewusstseinsstoerung',
    ],
    minorSignalIds: ['pulmo__naechtliche_asthmabeschwerden'],
    diagnoses: [
      'Akuter Asthmaanfall',
      'Status asthmaticus',
    ],
    consequences: ['fortschreitender Atemnot, Erschöpfung der Atemmuskulatur, Atemstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Augenverätzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'augenveraetzung-verweigerung',
    name: 'Augenverätzung',
    name_alt: 'Chemische Augenverletzung, Lauge im Auge, Säure im Auge, Reinigungsmittel im Auge',
    requirements: 'Kontakt des Auges mit Säure, Lauge oder einer unbekannten Chemikalie.',
    application: 'Verweigerung',
    category: 'augen',
    majorSignalIds: [
      'augen__starke_augenschmerzen',
      'sehstoerung__sehverschlechterung_verlust',
      'augen__lichtscheu',
    ],
    minorSignalIds: [],
    diagnoses: ['Hornhautverätzung', 'Bindehautverätzung', 'Sekundärglaukom'],
    consequences: ['fortschreitenden Hornhautschäden, Vernarbungen, Infektionen oder bleibendem Sehverlust bis zur Erblindung'],
  },

  // -------------------------------------------------------------------------
  // Ausfall der Heimbeatmung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'heimbeatmung-ausfall-verweigerung',
    name: 'Ausfall der Heimbeatmung',
    name_alt: 'Beatmungsgerät ausgefallen, Heimrespirator defekt, Beatmungsausfall, Gerätestörung bei Heimbeatmung',
    requirements: 'Die häusliche Beatmung eines beatmungsabhängigen Patienten ist unterbrochen.',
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
    diagnoses: ['Akute Ateminsuffizienz', 'Hyperkapnie', 'Hypoxie'],
    consequences: ['Sauerstoffmangel, gefährlicher Kohlendioxidanreicherung, Bewusstlosigkeit, Atemstillstand, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Ausgeschlagener bleibender Zahn [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'avulsion-bleibender-zahn-verweigerung',
    name: 'Ausgeschlagener bleibender Zahn',
    name_alt: 'Zahnavulsion, Zahn ausgeschlagen, Zahnverlust nach Unfall, Zahn vollständig herausgeschlagen',
    requirements: 'Ein bleibender Zahn wurde vollständig aus seinem Zahnfach ausgeschlagen.',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung', 'hno__zunehmende_gesichtsschwellung', 'pulmo__neue_luftnot',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Zahnavulsion', 'Alveolarfortsatzfraktur'],
    consequences: ['einem dauerhaften Zahnverlust, Knochenschwund sowie bleibenden Kau-/Sprechbeeinträchtigungen'],
  },

  // -------------------------------------------------------------------------
  // Eichelentzündung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'balanitis-lokal-bvo',
    name: 'Eichelentzündung',
    name_alt: 'Balanitis, entzündete Eichel, gerötete Eichel, Entzündung der Eichel',
    requirements: 'Rötung und Beschwerden an der Eichel.',
    application: 'BvO',
    category: 'uro',
    majorSignalIds: [
      'uro__starke_penisschmerzen', 'uro__rasche_penisschwellung', 'uro__eichelverfaerbung',
      'uro__eingeklemmte_vorhaut', 'uro__anhaltende_oligurie_anurie', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [
      'uro__eichelreizung', 'uro__eichelsekret',
    ],
    diagnoses: ['Balanoposthitis', 'Paraphimose', 'Harnverhalt'],
    consequences: ['einer fortschreitenden Entzündung, Vorhautverengung, Einklemmung der Vorhaut oder Harnverhalt'],
  },

  // -------------------------------------------------------------------------
  // Bauchschmerzen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'bauchschmerzen-leicht-bvo',
    name: 'Bauchschmerzen',
    name_alt: 'Bauchweh, Abdominalschmerz, Bauchkrämpfe, Schmerzen im Bauch',
    requirements: 'Leichte Bauchschmerzen ohne vorausgegangene Verletzung.',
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
    diagnoses: ['Appendizitis', 'Darmverschluss', 'Gastrointestinale Blutung'],
    consequences: ['einer übersehenen Bauchorganentzündung, einem Darmverschluss, inneren Blutungen oder bleibenden Organschäden'],
  },

  {
    id: 'obstipation-ohne-ileuszeichen-bvo',
    parentId: 'bauchschmerzen-leicht-bvo',
    name: 'Verstopfung',
    name_alt: 'Obstipation, Stuhlverstopfung, harter Stuhl, seltener Stuhlgang',
    requirements: 'Erschwerter oder seltener Stuhlgang mit leichten Bauchbeschwerden.',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__windverhalt_mit_blaehung', 'abdomen__anhaltendes_erbrechen',
      'abdomen__blut_im_stuhl', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [
      'abdomen__anhaltende_verstopfung', 'abdomen__leichte_wiederkehrende_schmerzen',
    ],
    diagnoses: ['Obstipation', 'Kotstau', 'Darmverschluss'],
    consequences: ['einem übersehenen Darmverschluss, einer Darmschädigung oder einem Darmdurchbruch'],
  },

  {
    id: 'refluxbeschwerden-bekannt-bvo',
    parentId: 'bauchschmerzen-leicht-bvo',
    name: 'Refluxbeschwerden',
    name_alt: 'Sodbrennen, saures Aufstoßen, gastroösophagealer Reflux, Refluxkrankheit',
    requirements: 'Wiederkehrendes Sodbrennen oder saures Aufstoßen bei bekanntem Reflux.',
    majorSignalIds: [
      'thorax__schmerzen_druck', 'pulmo__neue_luftnot', 'kreislauf__neue_probleme',
      'abdomen__blutiges_erbrechen', 'abdomen__teerstuhl', 'hno__speichel_nicht_schluckbar',
    ],
    minorSignalIds: [
      'abdomen__wiederkehrendes_sodbrennen', 'hno__anhaltende_schluckbeschwerden',
      'stoffwechsel__ungewollter_gewichtsverlust',
    ],
    diagnoses: ['Refluxösophagitis', 'Akutes Koronarsyndrom', 'Blutendes Magen-/Zwölffingerdarmgeschwür'],
    consequences: ['einer übersehenen Herzerkrankung, einer Speiseröhrenverengung oder Blutung'],
  },

  {
    id: 'reizdarmbeschwerden-leicht-bvo',
    parentId: 'bauchschmerzen-leicht-bvo',
    name: 'Reizdarmbeschwerden',
    name_alt: 'Reizdarmsyndrom, RDS, Reizdarmschub, Colon irritabile',
    requirements: 'Wiederkehrende Bauch- und Stuhlbeschwerden bei bekanntem Reizdarmsyndrom.',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__blut_im_stuhl', 'abdomen__anhaltendes_erbrechen',
      'abdomen__windverhalt_mit_blaehung', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [
      'abdomen__anhaltender_durchfall',
      'abdomen__anhaltende_verstopfung',
      'abdomen__naechtliche_beschwerden',
      'stoffwechsel__ungewollter_gewichtsverlust',
    ],
    diagnoses: ['Reizdarmsyndrom', 'Chronisch-entzündliche Darmerkrankung', 'Kolorektales Karzinom'],
    consequences: ['einer übersehenen entzündlichen Darmerkrankung oder verzögerten Diagnose eines Darmtumors'],
  },

  // -------------------------------------------------------------------------
  // Brechdurchfall [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'gastroenteritis-bvo',
    name: 'Brechdurchfall',
    name_alt: 'Gastroenteritis, Magen-Darm-Infekt, Durchfall, Diarrhö, Erbrechen, Magen-Darm-Grippe',
    requirements: 'Akuter Durchfall mit oder ohne Erbrechen und erhaltener Trinkfähigkeit.',
    application: 'BvO',
    category: 'gastro',
    majorSignalIds: [
      'abdomen__starker_durchfall_mit_blut',
      'abdomen__blutiges_erbrechen',
      'abdomen__zunehmende_schmerzen',
      'stoffwechsel__fehlende_trinkfaehigkeit',
      'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'abdomen__anhaltender_durchfall',
      'infekt__anhaltendes_fieber',
    ],
    diagnoses: [
      'Akute Gastroenteritis',
      'Flüssigkeitsmangel',
      'Elektrolytstörung',
    ],
    consequences: ['zunehmender Austrocknung, Elektrolytstörungen oder Kreislaufproblemen'],
  },

  // -------------------------------------------------------------------------
  // Starke Bauchschmerzen [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'bauchschmerzen-schwer-verweigerung',
    name: 'Starke Bauchschmerzen',
    name_alt: 'Akutes Abdomen, starke Abdominalschmerzen, heftige Bauchkrämpfe, akuter Bauchschmerz',
    requirements: 'Starke oder zunehmende Bauchschmerzen ohne vorausgegangene Verletzung.',
    application: 'Verweigerung',
    category: 'gastro',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'abdomen__anhaltendes_erbrechen',
      'abdomen__blutiges_erbrechen', 'abdomen__blut_im_stuhl', 'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Darmischämie', 'Hohlorganperforation', 'Darmverschluss'],
    consequences: ['einer unentdeckten Organentzündung/Durchblutungsstörung, einem Darmdurchbruch, inneren Blutungen, Organversagen oder dem Tod'],
  },

  {
    id: 'pankreatitis-verdacht-verweigerung',
    parentId: 'bauchschmerzen-schwer-verweigerung',
    name: 'Akute Pankreatitis',
    name_alt: 'Bauchspeicheldrüsenentzündung, Pankreasentzündung, Entzündung der Bauchspeicheldrüse',
    requirements: 'Starker anhaltender Oberbauchschmerz, teils mit Ausstrahlung in den Rücken oder Erbrechen.',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'abdomen__anhaltendes_erbrechen',
      'infekt__fieber_schuettelfrost', 'pulmo__neue_luftnot', 'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit', 'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [],
    diagnoses: ['Akute Pankreatitis', 'Cholangitis', 'Perforiertes Magengeschwür'],
    consequences: ['einem Absterben von Bauchspeicheldrüsengewebe, schweren Infektionen, Organversagen oder dem Tod'],
  },

  {
    id: 'appendizitis-verdacht-verweigerung',
    parentId: 'bauchschmerzen-schwer-verweigerung',
    name: 'Appendizitis',
    name_alt: 'Blinddarmentzündung, Wurmfortsatzentzündung, rechte Unterbauchschmerzen',
    requirements: 'Zunehmender Bauchschmerz, häufig mit Verlagerung in den rechten Unterbauch.',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'abdomen__anhaltendes_erbrechen',
      'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Appendizitis', 'Appendixperforation', 'Peritonitis'],
    consequences: ['einem Blinddarmdurchbruch, Bauchfellentzündung, Blutvergiftung, Organversagen oder dem Tod'],
  },

  {
    id: 'cholezystitis-cholangitis-verdacht-verweigerung',
    parentId: 'bauchschmerzen-schwer-verweigerung',
    name: 'Gallenblasen- oder Gallengangentzündung',
    name_alt: 'Cholezystitis, Cholangitis, Gallenblasenentzündung, Gallengangsentzündung',
    requirements: 'Anhaltende Schmerzen im rechten Oberbauch, teils mit Fieber oder Gelbsucht.',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'infekt__fieber_schuettelfrost', 'stoffwechsel__gelbfaerbung',
      'abdomen__anhaltendes_erbrechen', 'abdomen__hart_geblaeht', 'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Akute Cholezystitis', 'Cholangitis', 'Choledocholithiasis'],
    consequences: ['einem Gallenwegsverschluss, Gallenblasendurchbruch, einer Blutvergiftung, Organversagen oder dem Tod'],
  },

  {
    id: 'ileus-darmverschluss-verdacht-verweigerung',
    parentId: 'bauchschmerzen-schwer-verweigerung',
    name: 'Darmverschluss',
    name_alt: 'Ileus, Darmobstruktion, Darmpassagestörung, Darmblockade',
    requirements: 'Bauchschmerzen, Erbrechen oder geblähter Bauch bei gestörter Darmpassage.',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__windverhalt_mit_blaehung', 'abdomen__anhaltendes_erbrechen',
      'abdomen__blut_im_stuhl', 'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Darmverschluss', 'Darmischämie', 'Darmperforation'],
    consequences: ['einem Absterben von Darmgewebe, Darmdurchbruch, Bauchfellentzündung, Organversagen oder dem Tod'],
  },

  {
    id: 'inkarzerierte-hernie-verdacht-verweigerung',
    parentId: 'bauchschmerzen-schwer-verweigerung',
    name: 'Eingeklemmter Bauchwandbruch',
    name_alt: 'Inkarzerierte Hernie, eingeklemmter Leistenbruch, eingeklemmter Nabelbruch, Brucheinklemmung',
    requirements: 'Neu schmerzhafte Bruchvorwölbung, die sich nicht mehr zurückbildet.',
    majorSignalIds: [
      'abdomen__schmerzhafte_bruchvorwoelbung', 'abdomen__zunehmende_schmerzen',
      'abdomen__anhaltendes_erbrechen', 'abdomen__windverhalt_mit_blaehung', 'haut__dunkle_verfaerbung',
      'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Inkarzerierte Hernie', 'Strangulationsileus', 'Darmischämie'],
    consequences: ['einem Absterben eingeklemmten Darmgewebes, Darmdurchbruch, Bauchfellentzündung, Blutvergiftung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Beckenverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'beckentrauma-frakturverdacht-verweigerung',
    name: 'Beckenverletzung',
    name_alt: 'Beckentrauma, Beckenfraktur, Beckenringverletzung, Beckenbruch',
    requirements: 'Schmerzen im Becken nach einem Unfall mit möglicher Beckenringverletzung.',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'becken__zunehmende_schmerzen', 'abdomen__zunehmende_schmerzen', 'uro__neue_haematurie',
      'uro__anhaltende_oligurie_anurie', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
      'extremitaet__sensibilitaetsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Beckenfraktur', 'Retroperitoneale Blutung', 'Harnwegsverletzung'],
    consequences: ['unerkannten inneren Blutungen, Blasen-/Harnröhrenverletzungen, bleibenden Funktionsschäden, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Elektrolytstörung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'elektrolytstoerung-bedrohlich-verdacht-verweigerung',
    name: 'Elektrolytstörung',
    name_alt: 'Elektrolytentgleisung, Kaliumstörung, Natriumstörung, Störung des Salzhaushalts',
    requirements: 'Hinweise auf eine ausgeprägte Störung des Salzhaushalts, etwa nach ausgefallener Dialyse.',
    application: 'Verweigerung',
    category: 'stoffwechsel',
    majorSignalIds: [
      'kreislauf__anhaltendes_herzrasen', 'kreislauf__neue_probleme', 'neuro__zunehmende_muskelschwaeche',
      'neuro__muskelkraempfe', 'neuro__neue_verwirrtheit', 'neuro__neue_krampfanfaelle',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Hyperkaliämie', 'Hypokaliämie', 'Hyponatriämie'],
    consequences: ['lebensbedrohlichen Herzrhythmusstörungen, Krampfanfällen, Atem-/Kreislaufstillstand, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Blitzunfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'blitzunfall-verweigerung',
    name: 'Blitzunfall',
    name_alt: 'Blitzschlag, Blitzverletzung, Blitzeinschlag, vom Blitz getroffen',
    requirements: 'Direkte oder indirekte Einwirkung eines Blitzes.',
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
    diagnoses: ['Herzrhythmusstörung', 'Blitzbedingte Nervenverletzung', 'Trommelfell-/Innenohrschädigung'],
    consequences: ['unerkannten Herzrhythmusstörungen, Atemstillstand, bleibenden Nerven-/Hörschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Speisebolus in der Speiseröhre [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'bolusobstruktion-speiseroehre-verweigerung',
    name: 'Speisebolus in der Speiseröhre',
    name_alt: 'Ösophagusbolus, Bolusobstruktion, Speisebolusimpaktion, Essen steckt fest',
    requirements: 'Ein Bissen steckt fest und behindert das Schlucken von Nahrung oder Speichel.',
    application: 'Verweigerung',
    category: 'gastro',
    majorSignalIds: [
      'hno__speichel_nicht_schluckbar', 'pulmo__neue_luftnot', 'thorax__schmerzen_druck',
      'abdomen__blutiges_erbrechen', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Speisebolusimpaktion', 'Speiseröhrenverengung', 'Ösophagusperforation'],
    consequences: ['einem Verschlucken mit Atemwegsverlegung, Speiseröhrendurchbruch, schweren Brustkorbinfektionen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Bronchiolitis [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'bronchiolitis-warnzeichen-verweigerung',
    name: 'Bronchiolitis',
    name_alt: 'Akute Bronchiolitis, Atemwegsinfekt beim Säugling, Entzündung der Bronchiolen, Bronchiolenentzündung',
    requirements: 'Infekt der kleinen Atemwege beim jungen Kind mit erschwerter Atmung, Atempausen oder Trinkschwäche.',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'pulmo__atempausen', 'pulmo__zyanose', 'paediatrie__angestrengte_atmung',
      'paediatrie__schlaff_teilnahmslos', 'paediatrie__trinkschwaeche', 'paediatrie__wenige_nasse_windeln',
    ],
    minorSignalIds: [],
    diagnoses: ['Bronchiolitis', 'Pneumonie', 'Respiratorische Insuffizienz'],
    consequences: ['zunehmendem Sauerstoffmangel, Atemstillstand, Austrocknung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Hautverätzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'chemische-hautveraetzung-verweigerung',
    name: 'Hautverätzung',
    name_alt: 'Chemische Hautverletzung, Säureverätzung, Laugenverätzung, Verätzung der Haut',
    requirements: 'Hautkontakt mit einer ätzenden Substanz.',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'haut__starke_schmerzen', 'haut__anhaltende_taubheit', 'haut__blasenbildung', 'haut__dunkle_verfaerbung',
      'pulmo__neue_luftnot', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Hautverätzung', 'Tiefe Gewebsnekrose', 'Systemische Giftwirkung'],
    consequences: ['fortschreitender Gewebezerstörung, bleibenden Narben-/Funktionsschäden oder einer lebensbedrohlichen Giftwirkung'],
  },

  // -------------------------------------------------------------------------
  // Oberflächliche Verbrennung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'verbrennung-oberflaechlich-bvo',
    name: 'Oberflächliche Verbrennung',
    name_alt: 'Verbrühung, Brandwunde, Kontaktverbrennung, thermische Verletzung, Herdplatte, heißes Wasser',
    requirements: 'Umschriebene thermische Hautverletzung nach Kontakt mit Hitze, heißem Wasser oder Dampf.',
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
    diagnoses: [
      'Oberflächliche Verbrennung',
      'Tiefere thermische Verletzung',
      'Wundinfektion',
    ],
    consequences: ['einer unterschätzten Verbrennungstiefe, Wundinfektion oder Narbenbildung'],
  },

  // -------------------------------------------------------------------------
  // Chronische Beinödeme [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'chronische-beinoedeme-unveraendert-bvo',
    name: 'Chronische Beinödeme',
    name_alt: 'Beinschwellung, Wasser in den Beinen, geschwollene Beine, Unterschenkelödeme',
    requirements: 'Beidseitige Beinschwellung im bekannten Ausmaß.',
    application: 'BvO',
    category: 'kreislauf',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'thorax__schmerzen_druck', 'extremitaet__einseitige_schwellung_schmerz',
      'uro__anhaltende_oligurie_anurie', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'extremitaet__langsame_beidseitige_beinoedeme', 'haut__naessende_offene_stellen',
    ],
    diagnoses: ['Chronische venöse Insuffizienz', 'Herzinsuffizienz', 'Tiefe Venenthrombose'],
    consequences: ['zunehmenden Hautschäden, übersehener Herzschwäche oder einer Thrombose mit Lungenembolie'],
  },

  // -------------------------------------------------------------------------
  // Clusterkopfschmerz [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'clusterkopfschmerz-attacke-beendet-bvo',
    name: 'Clusterkopfschmerz',
    name_alt: 'Clusterattacke, Bing-Horton-Syndrom, Horton-Kopfschmerz, Cluster-Kopfschmerz',
    requirements: 'Typischer, abgeklungener Kopfschmerzanfall bei bekannter Clustererkrankung.',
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
    diagnoses: ['Clusterkopfschmerz', 'Glaukomanfall', 'Subarachnoidalblutung'],
    consequences: ['zunehmenden Schmerzattacken, Schlafstörungen oder verzögerter Erkennung einer anderen Kopfschmerzursache'],
  },

  // -------------------------------------------------------------------------
  // Depressive Beschwerden [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'depressive-beschwerden-ohne-akute-gefaehrdung-bvo',
    name: 'Depressive Beschwerden',
    name_alt: 'Depressive Stimmung, Niedergeschlagenheit, depressive Episode, Depression',
    requirements: 'Niedergeschlagenheit oder Antriebsmangel ohne Hinweise auf akute Suizidalität oder Psychose.',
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
    diagnoses: ['Depressive Episode', 'Anpassungsstörung', 'Suizidale Krise'],
    consequences: ['zunehmender Depression, schwerer Selbstvernachlässigung, Selbstverletzungen oder einem Suizid'],
  },

  // -------------------------------------------------------------------------
  // Blutung am Dialyseshunt [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'dialyseshuntblutung-verweigerung',
    name: 'Blutung am Dialyseshunt',
    name_alt: 'Shuntblutung, Fistelblutung, Dialysefistel blutet, Blutung am Dialysezugang',
    requirements: 'Anhaltende oder wiederkehrende Blutung aus dem Gefäßzugang für die Dialyse.',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'shunt__anhaltende_erneute_blutung', 'kreislauf__neue_probleme', 'pulmo__neue_luftnot',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Dialyseshuntblutung', 'Shuntaneurysma', 'Hämorrhagischer Schock'],
    consequences: ['erneuter massiver Blutung, lebensbedrohlichem Blutverlust, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Verrutschte PEG-Sonde [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'gastrostomie-peg-sonde-disloziert-verweigerung',
    name: 'Verrutschte PEG-Sonde',
    name_alt: 'PEG herausgerutscht, dislozierte Gastrostomiesonde, Ernährungssonde herausgefallen, PEG-Dislokation',
    requirements: 'Eine durch die Bauchwand geführte Ernährungssonde ist verrutscht oder herausgefallen.',
    application: 'Verweigerung',
    category: 'gastro',
    majorSignalIds: [
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'peg__fluessigkeitsaustritt',
      'wunde__starke_anhaltende_blutung', 'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Sondendislokation', 'Peritonitis', 'Verschluss des Gastrostomiekanals'],
    consequences: ['einem Verschluss des Sondenkanals, Austritt von Sondennahrung in die Bauchhöhle, Bauchfellentzündung, Blutvergiftung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Regelschmerzen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'dysmenorrhoe-bekannt-bvo',
    name: 'Regelschmerzen',
    name_alt: 'Dysmenorrhoe, Menstruationsschmerzen, Periodenschmerzen, Menstruationskrämpfe',
    requirements: 'Wiederkehrende krampfartige Unterbauchschmerzen während der Menstruation.',
    application: 'BvO',
    category: 'gyn',
    majorSignalIds: [
      'gyn__starke_einseitige_unterbauchschmerzen', 'abdomen__zunehmende_schmerzen',
      'gyn__starke_vaginale_blutung', 'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'gyn__wiederkehrende_regelschmerzen', 'gyn__zwischenblutungen',
    ],
    diagnoses: ['Dysmenorrhoe', 'Endometriose', 'Adnexitis'],
    consequences: ['einer übersehenen Unterleibserkrankung, chronischen Schmerzen oder Einschränkungen der Fruchtbarkeit'],
  },

  // -------------------------------------------------------------------------
  // Epiglottitis [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'epiglottitis-verdacht-verweigerung',
    name: 'Epiglottitis',
    name_alt: 'Kehldeckelentzündung, akute Supraglottitis, entzündeter Kehldeckel',
    requirements: 'Akute Schluckbeschwerden mit Speichelfluss, veränderter Stimme oder erschwerter Atmung.',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'hno__speichel_nicht_schluckbar', 'hno__heiserkeit', 'pulmo__stridor', 'pulmo__neue_luftnot',
      'pulmo__zyanose', 'neuro__zunehmende_schlaefrigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Epiglottitis', 'Kehlkopfentzündung', 'Tiefer Halsabszess'],
    consequences: ['einem vollständigen Atemwegsverschluss, Erstickung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Erfrierung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'erfrierung-gewebeschaedigungsverdacht-verweigerung',
    name: 'Erfrierung',
    name_alt: 'Lokaler Kälteschaden, Frostschaden, Kälteverletzung, erfrorene Finger oder Zehen',
    requirements: 'Taube, blasse oder blasige Haut nach starker Kälteeinwirkung.',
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
    diagnoses: ['Erfrierung', 'Gewebsnekrose', 'Unterkühlung'],
    consequences: ['fortschreitendem Gewebeverlust, bleibenden Nerven-/Durchblutungsschäden, Infektionen oder einer Amputation'],
  },

  // -------------------------------------------------------------------------
  // Ertrinkungsunfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'ertrinkungsunfall-atembeeintraechtigung-verweigerung',
    name: 'Ertrinkungsunfall',
    name_alt: 'Ertrinken, Untertauchunfall, Badeunfall mit Atemstörung, Submersionsunfall',
    requirements: 'Nach dem Untertauchen kam es zu Husten, Luftnot oder einer anderen Atemstörung.',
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
    diagnoses: ['Aspirationsbedingte Lungenschädigung', 'Lungenödem', 'Hypoxische Hirnschädigung'],
    consequences: ['fortschreitender Lungenschädigung, Sauerstoffmangel, Atemversagen, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Erysipel oder Zellulitis [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'erysipel-zellulitis-systemisch-verweigerung',
    name: 'Erysipel oder Zellulitis',
    name_alt: 'Wundrose, bakterielle Hautentzündung, Cellulitis, Haut- und Weichteilinfektion',
    requirements: 'Eine schmerzhafte Hautrötung breitet sich aus und geht mit Fieber oder Krankheitsgefühl einher.',
    application: 'Verweigerung',
    category: 'haut',
    majorSignalIds: [
      'haut__rasch_ausbreitende_roetung', 'haut__starke_schmerzen', 'haut__dunkle_verfaerbung',
      'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme', 'neuro__neue_verwirrtheit',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Erysipel/Zellulitis', 'Sepsis', 'Nekrotisierende Weichteilinfektion'],
    consequences: ['einer fortschreitenden Gewebeinfektion, Gewebeverlust, Blutvergiftung mit Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Extrauteringravidität [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'extrauteringraviditaet-verdacht-verweigerung',
    name: 'Extrauteringravidität',
    name_alt: 'Eileiterschwangerschaft, ektope Schwangerschaft, EUG, Schwangerschaft außerhalb der Gebärmutter',
    requirements: 'Unterbauchschmerz, Blutung oder Kollaps bei möglicher Schwangerschaft außerhalb der Gebärmutter.',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__starke_einseitige_unterbauchschmerzen', 'abdomen__zunehmende_schmerzen',
      'gyn__schulterspitzenschmerz', 'gyn__vaginale_blutung', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Extrauteringravidität', 'Rupturierte Ovarialzyste', 'Fehlgeburt'],
    consequences: ['einem Eileiterriss, inneren Blutungen, Kreislaufversagen, dem Verlust des Eileiters oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Schwere Extremitätenverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'extremitaetenverletzung-schwer-verweigerung',
    name: 'Schwere Extremitätenverletzung',
    name_alt: 'Extremitätentrauma, schwere Armverletzung, schwere Beinverletzung, Frakturverdacht, Luxationsverdacht',
    requirements: 'Arm- oder Beinverletzung mit möglichem Bruch, ausgerenktem Gelenk oder Gefäß- oder Nervenschaden.',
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
    diagnoses: ['Fraktur/Luxation', 'Gefäß-/Nervenverletzung', 'Kompartmentsyndrom'],
    consequences: ['unerkannten Gefäß-/Nervenverletzungen, Muskelnekrosen, bleibendem Funktionsverlust, einer Amputation oder lebensbedrohlichem Blutverlust'],
  },

  {
    id: 'kompartmentsyndrom-verdacht-verweigerung',
    parentId: 'extremitaetenverletzung-schwer-verweigerung',
    name: 'Kompartmentsyndrom',
    name_alt: 'Logensyndrom, Muskellogensyndrom, akutes Kompartmentsyndrom, Druckanstieg in der Muskelloge',
    requirements: 'Ungewöhnlich starke oder zunehmende Schmerzen bei gespannter Schwellung an Arm oder Bein.',
    majorSignalIds: [
      'extremitaet__sensomotorikstoerung',
      'extremitaet__zunehmende_schmerzen',
      'extremitaet__starke_dehnungsschmerzen',
      'extremitaet__gespannte_schwellung',
      'extremitaet__durchblutungszeichen',
    ],
    minorSignalIds: [],
    diagnoses: ['Kompartmentsyndrom', 'Muskelnekrose', 'Akute Extremitätenischämie'],
    consequences: ['bleibenden Nerven-/Muskelschäden, Gewebeverlust, einer Amputation, Nierenversagen oder dem Tod'],
  },

  {
    id: 'amputationsverletzung-verweigerung',
    parentId: 'extremitaetenverletzung-schwer-verweigerung',
    name: 'Amputationsverletzung',
    name_alt: 'Traumatische Amputation, Teilamputation, abgetrennter Finger, abgetrenntes Körperteil',
    requirements: 'Ein Körperteil wurde bei einem Unfall ganz oder teilweise abgetrennt.',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
      'extremitaet__zunehmende_schmerzen', 'extremitaet__blaesse_blaufarbung',
      'extremitaet__sensibilitaetsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Amputationsverletzung', 'Gefäßverletzung', 'Hämorrhagischer Schock'],
    consequences: ['lebensbedrohlichem Blutverlust, Verlust der Wiederannähbarkeit, dauerhafter Behinderung, schweren Infektionen oder dem Tod'],
  },

  {
    id: 'hueftverletzung-verweigerung',
    parentId: 'extremitaetenverletzung-schwer-verweigerung',
    name: 'Hüftverletzung',
    name_alt: 'Hüfttrauma, Hüftsturz, Sturz auf die Hüfte, Schenkelhalsfraktur, Hüftfraktur, proximale Femurfraktur',
    requirements: 'Hüft- oder Leistenschmerz nach Sturz. Auch bei erhaltener Gehfähigkeit ist ein Bruch möglich.',
    majorSignalIds: [
      'huefte__starke_hueft_leistenschmerzen',
      'extremitaet__belastungsunfaehigkeit',
      'kreislauf__neue_probleme',
      'extremitaet__neue_taubheit',
    ],
    minorSignalIds: [],
    diagnoses: [
      'Schenkelhalsfraktur',
      'Pertrochantäre Femurfraktur',
      'Hüftluxation',
    ],
    consequences: ['einem übersehenen Hüftbruch, einer Verschiebung der Bruchstücke, Blutverlust oder dauerhaft eingeschränkter Gehfähigkeit'],
  },

  {
    id: 'gelenkluxation-verweigerung',
    parentId: 'extremitaetenverletzung-schwer-verweigerung',
    name: 'Gelenkluxation',
    name_alt: 'Ausrenkung, Verrenkung, Gelenk ausgekugelt, Schulterluxation, Ellenbogenluxation, Patellaluxation, Schulter ausgekugelt',
    requirements: 'Ausrenkung eines Gelenks, auch nach spontanem Zurückgleiten.',
    majorSignalIds: [
      'extremitaet__fehlstellung',
      'extremitaet__starke_rasch_zunehmende_schmerzen',
      'extremitaet__durchblutungszeichen',
      'extremitaet__neue_taubheit',
    ],
    minorSignalIds: [],
    diagnoses: [
      'Gelenkluxation',
      'Luxationsfraktur',
      'Gefäß- oder Nervenverletzung',
    ],
    consequences: ['einer Begleitfraktur, Gefäß- oder Nervenschäden, bleibender Instabilität oder Funktionsverlust'],
  },

  // -------------------------------------------------------------------------
  // Stumpfe Extremitätenverletzung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Stumpfe Extremitätenverletzung',
    name_alt: 'Extremitätentrauma, Extremitätenverletzung, Armverletzung, Beinverletzung, Prellung, Verstauchung, Kontusion, Distorsion, Sportverletzung',
    requirements: 'Stumpfe Verletzung an Arm oder Bein nach Stoß, Sturz oder Verdrehen.',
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
    diagnoses: [
      'Prellung',
      'Bandverletzung',
      'Fraktur',
    ],
    consequences: ['einem übersehenen Bruch, einer Bandverletzung oder anhaltender Bewegungseinschränkung'],
  },

  {
    id: 'schulterverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Schulterverletzung',
    name_alt: 'Schulterprellung, Schultertrauma, Schulterkontusion, Sturz auf die Schulter, Schultereckgelenk, AC-Gelenk',
    requirements: 'Schmerzen an Schulter oder Schlüsselbein nach Sturz oder direktem Anprall.',
    majorSignalIds: [
      'extremitaet__starke_rasch_zunehmende_schmerzen',
      'extremitaet__fehlstellung',
      'hand__kalte_blasse_finger',
      'extremitaet__neue_taubheit',
    ],
    minorSignalIds: [
      'gelenk__anhaltende_leichte_schmerzen',
      'schulter__anhaltende_schwaeche_beim_heben',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: [
      'Schulterprellung',
      'Verletzung des Schultereckgelenks',
      'Fraktur',
      'Rotatorenmanschettenverletzung',
    ],
    consequences: ['einem übersehenen Bruch, einer Sehnenverletzung oder bleibender Schwäche beim Heben des Arms'],
  },

  {
    id: 'ellenbogen-unterarmverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Ellenbogen- und Unterarmverletzung',
    name_alt: 'Ellenbogenprellung, Ellbogenprellung, Unterarmprellung, Ellenbogentrauma, Unterarmverletzung, Sturz auf den Ellenbogen',
    requirements: 'Prellung oder Sturz auf Ellenbogen oder Unterarm.',
    majorSignalIds: [
      'extremitaet__starke_rasch_zunehmende_schmerzen',
      'hand__kalte_blasse_finger',
      'extremitaet__neue_taubheit',
      'extremitaet__fehlstellung',
    ],
    minorSignalIds: [
      'ellenbogen__anhaltende_streckhemmung',
      'trauma__anhaltende_leichte_schmerzen',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: [
      'Ellenbogenprellung',
      'Radiuskopffraktur',
      'Unterarmfraktur',
    ],
    consequences: ['einem übersehenen Bruch oder anhaltenden Einschränkungen beim Strecken und Drehen des Arms'],
  },

  {
    id: 'hand-handgelenkverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Hand- und Handgelenkverletzung',
    name_alt: 'Handprellung, Handgelenksprellung, Handgelenksdistorsion, Handgelenk verstaucht, Sturz auf die Hand, Mittelhandprellung, Handwurzelverletzung',
    requirements: 'Stumpfe Handverletzung. Daumenseitiger Druckschmerz nach Sturz erfordert zeitnahe Abklärung auf einen Kahnbeinbruch.',
    majorSignalIds: [
      'extremitaet__starke_rasch_zunehmende_schmerzen',
      'hand__kalte_blasse_finger',
      'extremitaet__neue_taubheit',
      'extremitaet__fehlstellung',
    ],
    minorSignalIds: [
      'hand__anhaltender_daumenseitiger_handgelenkschmerz',
      'hand__anhaltende_greifbeschwerden',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: [
      'Handprellung',
      'Distale Radiusfraktur',
      'Kahnbeinfraktur',
      'Mittelhandfraktur',
    ],
    consequences: ['einem übersehenen Handwurzel- oder Speichenbruch, gestörter Knochenheilung oder dauerhaft eingeschränkter Greifkraft'],
  },

  {
    id: 'finger-daumenverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Finger- und Daumenverletzung',
    name_alt: 'Fingerprellung, Fingerquetschung, Finger eingeklemmt, Finger gestaucht, Fingerdistorsion, Daumen verstaucht, Daumenprellung',
    requirements: 'Geschlossene Fingerverletzung. Fehlstellung oder plötzlicher Beuge- oder Streckverlust erfordern unfallchirurgische Abklärung am selben Tag.',
    majorSignalIds: [
      'hand__kalte_blasse_finger',
      'extremitaet__neue_taubheit',
      'extremitaet__starke_rasch_zunehmende_schmerzen',
    ],
    minorSignalIds: [
      'hand__anhaltende_greifbeschwerden',
      'trauma__anhaltende_schwellung',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: [
      'Fingerfraktur',
      'Seitenbandverletzung',
      'Sehnenverletzung',
    ],
    consequences: ['einem übersehenen Bruch, einer Band- oder Sehnenverletzung oder dauerhaft eingeschränkter Greiffunktion'],
  },

  {
    id: 'knieverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Knieverletzung',
    name_alt: 'Knieprellung, Knieverdrehung, Kniedistorsion, Knie verdreht, Knietrauma, Kniescheibenprellung',
    requirements: 'Stumpfe Knieverletzung. Ein rasch stark geschwollenes, blockiertes oder neu nicht belastbares Knie erfordert Abklärung am selben Tag.',
    majorSignalIds: [
      'extremitaet__fehlstellung',
      'fuss__kalte_blasse_zehen',
      'extremitaet__neue_taubheit',
      'extremitaet__starke_rasch_zunehmende_schmerzen',
    ],
    minorSignalIds: [
      'gelenk__anhaltende_leichte_schmerzen',
      'trauma__anhaltende_schwellung',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: [
      'Knieprellung',
      'Meniskusverletzung',
      'Bandverletzung',
      'Patellafraktur',
    ],
    consequences: ['einem übersehenen Bruch, einer Meniskus- oder Bandverletzung oder bleibender Instabilität'],
  },

  {
    id: 'sprunggelenkverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Sprunggelenkverletzung',
    name_alt: 'Sprunggelenksdistorsion, Knöchelverstauchung, Sprunggelenk verstaucht, Fuß umgeknickt, Umknicktrauma, OSG-Distorsion, Supinationstrauma, Außenbandverletzung',
    requirements: 'Verletzung am Knöchel nach Umknicken oder Anprall. Neu fehlende Belastbarkeit erfordert Abklärung am selben Tag.',
    majorSignalIds: [
      'extremitaet__starke_rasch_zunehmende_schmerzen',
      'extremitaet__fehlstellung',
      'fuss__kalte_blasse_zehen',
      'extremitaet__neue_taubheit',
    ],
    minorSignalIds: [
      'sprunggelenk__wiederkehrendes_wegknicken',
      'gelenk__anhaltende_leichte_schmerzen',
      'trauma__anhaltende_schwellung',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: [
      'Sprunggelenkdistorsion',
      'Außenbandverletzung',
      'Knöchelfraktur',
    ],
    consequences: ['einem übersehenen Knöchelbruch, einer Bandverletzung oder anhaltender Instabilität des Sprunggelenks'],
  },

  {
    id: 'fuss-mittelfussverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Fußverletzung',
    name_alt: 'Fußprellung, Mittelfußprellung, Mittelfußverletzung, Fußrückenprellung, Vorfußprellung, Fußwurzeltrauma, Fußquetschung',
    requirements: 'Stoß oder Verdrehung am Fuß. Ein Bluterguss an der Fußsohle mit Mittelfußschmerz erfordert Abklärung am selben Tag.',
    majorSignalIds: [
      'extremitaet__starke_rasch_zunehmende_schmerzen',
      'extremitaet__fehlstellung',
      'fuss__kalte_blasse_zehen',
      'extremitaet__neue_taubheit',
    ],
    minorSignalIds: [
      'fuss__anhaltender_abrollschmerz',
      'trauma__anhaltende_schwellung',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: [
      'Fußprellung',
      'Mittelfußfraktur',
      'Lisfranc-Verletzung',
    ],
    consequences: ['einem übersehenen Bruch, einer instabilen Mittelfußverletzung oder bleibenden Beschwerden beim Gehen'],
  },

  {
    id: 'zehenverletzung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Zehenverletzung',
    name_alt: 'Zehenprellung, Zehe gestoßen, Zeh angestoßen, Zehenquetschung, Großzehenverletzung, Kleinzehenverletzung',
    requirements: 'Geschlossene Zehenverletzung nach Anstoßen oder Quetschen. Eine neue Fehlstellung erfordert unfallchirurgische Abklärung am selben Tag.',
    majorSignalIds: [
      'fuss__kalte_blasse_zehen',
      'extremitaet__neue_taubheit',
      'extremitaet__starke_rasch_zunehmende_schmerzen',
    ],
    minorSignalIds: [
      'fuss__anhaltender_abrollschmerz',
      'trauma__anhaltende_schwellung',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: [
      'Zehenprellung',
      'Zehenfraktur',
      'Zehenluxation',
    ],
    consequences: ['einem übersehenen Zehenbruch, einer Fehlstellung oder anhaltenden Beschwerden beim Abrollen'],
  },

  {
    id: 'muskelprellung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Muskelprellung',
    name_alt: 'Muskelkontusion, Oberschenkelprellung, Unterschenkelprellung, Wadenprellung, Oberarmprellung, Pferdekuss, Eisbein',
    requirements: 'Schmerzhafter Bluterguss im Muskel nach direktem Stoß oder Anprall.',
    majorSignalIds: [
      'extremitaet__starke_rasch_zunehmende_schmerzen',
      'extremitaet__gespannte_schwellung',
      'extremitaet__neue_taubheit',
      'extremitaet__durchblutungszeichen',
    ],
    minorSignalIds: [
      'muskeln__anhaltende_leichte_schmerzen',
      'trauma__anhaltende_schwellung',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: [
      'Muskelkontusion',
      'Intramuskuläres Hämatom',
      'Kompartmentsyndrom',
    ],
    consequences: ['einem größeren Bluterguss, Druckschäden im Muskel oder anhaltendem Kraftverlust'],
  },

  {
    id: 'muskelzerrung-bvo',
    parentId: 'stumpfe-extremitaetenverletzung-bvo',
    name: 'Muskelzerrung',
    name_alt: 'Zerrung, Sportzerrung, Wadenzerrung, Oberschenkelzerrung, Adduktorenzerrung, Muskelüberdehnung',
    requirements: 'Plötzlicher Muskelschmerz bei Sprint, abruptem Abbremsen oder Überdehnung.',
    majorSignalIds: [
      'extremitaet__starke_rasch_zunehmende_schmerzen',
      'extremitaet__gespannte_schwellung',
      'extremitaet__neue_taubheit',
    ],
    minorSignalIds: [
      'muskeln__anhaltende_leichte_schmerzen',
      'trauma__anhaltende_schwellung',
    ],
    minorSpecialist: 'Unfallchirurgen',
    diagnoses: [
      'Muskelzerrung',
      'Muskelfaserriss',
      'Muskelhämatom',
    ],
    consequences: ['einem übersehenen Muskelriss, einem größeren Bluterguss oder anhaltendem Kraftverlust'],
  },

  // -------------------------------------------------------------------------
  // Fieber beim Säugling unter 3 Monaten [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'fieber-saeugling-unter-drei-monaten-verweigerung',
    name: 'Fieber beim Säugling unter 3 Monaten',
    name_alt: 'Fieber beim jungen Säugling, Neugeborenenfieber, Säuglingsfieber, fieberndes Baby',
    requirements: 'Gemessene Temperatur ab 38 °C bei einem Säugling unter drei Monaten.',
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
    diagnoses: ['Schwere bakterielle Infektion', 'Sepsis', 'Meningitis'],
    consequences: ['einer übersehenen schweren Infektion, Blutvergiftung, Hirnhautentzündung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Infekt mit Sepsisverdacht [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'fieber-infekt-sepsis-verweigerung',
    name: 'Infekt mit Sepsisverdacht',
    name_alt: 'Sepsis, Blutvergiftung, schwere Infektion, septisches Krankheitsbild',
    requirements: 'Infektionsverdacht mit deutlicher Verschlechterung, etwa Verwirrtheit, Atemnot oder Kreislaufstörung.',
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
    diagnoses: ['Sepsis', 'Pneumonie', 'Pyelonephritis'],
    consequences: ['fortschreitender Infektion, septischem Schock, Organversagen, bleibenden Organschäden oder dem Tod'],
  },

  {
    id: 'fieber-neutropenie-immunsuppression-verweigerung',
    parentId: 'fieber-infekt-sepsis-verweigerung',
    name: 'Fieber bei Immunsuppression',
    name_alt: 'Febrile Neutropenie, neutropenisches Fieber, Fieber unter Chemotherapie, Fieber bei Abwehrschwäche',
    requirements: 'Fieber oder klinische Verschlechterung bei stark geschwächter Immunabwehr.',
    majorSignalIds: [
      'infekt__fieber_schuettelfrost',
      'neuro__zunehmende_muskelschwaeche',
      'neuro__bewusstseinsstoerung',
      'pulmo__neue_luftnot',
      'kreislauf__neue_probleme',
      'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [],
    diagnoses: ['Neutropenische Sepsis', 'Pneumonie', 'Blutstrominfektion'],
    consequences: ['rasch fortschreitender Infektion, septischem Schock, Multiorganversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Fieberhafter Infekt [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'fieberhafter-infekt-leicht-bvo',
    name: 'Fieberhafter Infekt',
    name_alt: 'Grippaler Infekt, fieberhafte Infektion, Infekt mit Fieber, Infektbeschwerden',
    requirements: 'Akute Infektbeschwerden mit Fieber.',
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
    diagnoses: ['Viraler Infekt', 'Pneumonie', 'Harnwegsinfekt'],
    consequences: ['übersehener bakterieller Infektion, zunehmendem Flüssigkeitsmangel oder einer Ausbreitung der Infektion'],
  },

  {
    id: 'bronchitis-ohne-atemnot-bvo',
    parentId: 'fieberhafter-infekt-leicht-bvo',
    name: 'Akute Bronchitis',
    name_alt: 'Bronchialinfekt, Bronchialkatarrh, Bronchienentzündung, Husten bei Infekt',
    requirements: 'Akuter Husten im Rahmen eines Atemwegsinfekts.',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'thorax__schmerzen_druck', 'pulmo__relevante_haemoptyse',
      'neuro__zunehmende_schlaefrigkeit', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'pulmo__anhaltender_husten', 'infekt__anhaltendes_fieber', 'pulmo__blutspuren_im_auswurf',
    ],
    diagnoses: ['Akute Bronchitis', 'Pneumonie'],
    consequences: ['übersehener Lungenentzündung, zunehmenden Atembeschwerden oder verzögerter Behandlung einer anderen Lungenerkrankung'],
  },

  {
    id: 'halsschmerzen-ohne-schluck-atemstoerung-bvo',
    parentId: 'fieberhafter-infekt-leicht-bvo',
    name: 'Halsschmerzen',
    name_alt: 'Rachenschmerzen, Halsweh, Pharyngitis, Rachenentzündung',
    requirements: 'Schmerzen im Rachen, häufig verstärkt beim Schlucken.',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'pulmo__stridor', 'hno__speichel_nicht_schluckbar', 'hno__zunge_rachenschwellung',
      'hno__kieferklemme', 'hno__kloessige_stimme',
    ],
    minorSignalIds: [
      'hno__anhaltende_halsschmerzen', 'infekt__anhaltendes_fieber',
    ],
    diagnoses: ['Tonsillitis', 'Peritonsillarabszess', 'Epiglottitis'],
    consequences: ['fortschreitender Halsinfektion, Abszessbildung, Schluckunfähigkeit oder einer Verlegung der Atemwege'],
  },

  // -------------------------------------------------------------------------
  // Fremdkörperaspiration [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'fremdkoerperaspiration-verdacht-verweigerung',
    name: 'Fremdkörperaspiration',
    name_alt: 'Fremdkörper eingeatmet, Atemwegsfremdkörper, Fremdkörper in der Luftröhre, Aspiration eines Fremdkörpers',
    requirements: 'Nach Verschlucken könnte ein fester Fremdkörper in den Atemwegen verblieben sein.',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'pulmo__anhaltender_husten', 'pulmo__stridor', 'pulmo__zyanose',
      'pulmo__atempausen', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Atemwegsfremdkörper', 'Atemwegsverlegung', 'Aspirationspneumonie'],
    consequences: ['verzögerter Atemwegsverlegung, Lungenentzündung, Erstickung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Galliges Erbrechen beim Kind [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'galliges-erbrechen-kind-verweigerung',
    name: 'Galliges Erbrechen beim Kind',
    name_alt: 'Grünes Erbrechen, galliges Spucken, grünliches Erbrochenes, gallefarbenes Erbrechen',
    requirements: 'Grünes Erbrechen im Kindesalter, besonders beim Neugeborenen oder Säugling.',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'abdomen__gruenes_erbrechen', 'abdomen__hart_geblaeht', 'abdomen__zunehmende_schmerzen',
      'abdomen__blut_im_stuhl', 'paediatrie__schlaff_teilnahmslos', 'paediatrie__wenige_nasse_windeln',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Darmverschluss', 'Volvulus', 'Invagination'],
    consequences: ['einem Darmverschluss, dem Absterben von Darm, Darmdurchbruch, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Kontakt mit Haushaltschemikalien [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'haushaltsstoffexposition-abgeklaert-bvo',
    name: 'Kontakt mit Haushaltschemikalien',
    name_alt: 'Haushaltsstoffexposition, Reinigungsmittelkontakt, Putzmittelkontakt, Haushaltsmittel verschluckt',
    requirements: 'Versehentlicher Kontakt mit einem Haushaltsprodukt, für den der Giftnotruf häusliche Beobachtung empfiehlt.',
    application: 'BvO',
    category: 'intox',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'hno__speichel_nicht_schluckbar', 'abdomen__anhaltendes_erbrechen',
      'neuro__zunehmende_schlaefrigkeit', 'neuro__neue_krampfanfaelle', 'augen__starke_augenschmerzen',
    ],
    minorSignalIds: [
      'pulmo__anhaltender_husten', 'haut__zunehmende_lokale_roetung', 'stoffwechsel__wiederkehrende_uebelkeit',
    ],
    diagnoses: ['Schleimhautreizung', 'Reizgaswirkung', 'Aspirationspneumonitis'],
    consequences: ['verzögerten Atemwegsbeschwerden, Schleimhautschäden oder einer übersehenen Aspiration'],
  },

  // -------------------------------------------------------------------------
  // Halskompression [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'halskompression-strangulation-verweigerung',
    name: 'Halskompression',
    name_alt: 'Strangulation, Würgen am Hals, Drosselung, Druck auf den Hals',
    requirements: 'Druck von außen auf den Hals, etwa bei einem Würgeereignis.',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'hno__heiserkeit', 'hno__zunehmende_gesichtsschwellung', 'hno__speichel_nicht_schluckbar',
      'pulmo__stridor', 'pulmo__neue_luftnot', 'neuro__neue_sprachstoerung',
      'neuro__neue_einseitige_schwaeche', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Kehlkopf-/Atemwegsverletzung', 'Halsgefäßdissektion', 'Hypoxische Hirnschädigung'],
    consequences: ['einem verzögerten Atemwegsverschluss, Gefäßverletzungen, Schlaganfall, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Bluthusten [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'haemoptysen-relevant-wiederholt-verweigerung',
    name: 'Bluthusten',
    name_alt: 'Hämoptyse, Hämoptysen, Hämoptoe, blutiger Auswurf',
    requirements: 'Blut wird aus den Atemwegen abgehustet.',
    application: 'Verweigerung',
    category: 'atmung',
    majorSignalIds: [
      'pulmo__relevante_haemoptyse', 'pulmo__neue_luftnot', 'thorax__schmerzen_druck', 'pulmo__zyanose',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Lungenembolie', 'Pneumonie', 'Bronchialkarzinom'],
    consequences: ['zunehmender Lungenblutung, Verlegung der Atemwege durch Blut, Atem-/Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Hämorrhoidalbeschwerden [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'haemorrhoidalbeschwerden-ohne-relevante-blutung-bvo',
    name: 'Hämorrhoidalbeschwerden',
    name_alt: 'Hämorrhoiden, Hämorrhoidalleiden, Hämorriden, juckende Hämorrhoiden',
    requirements: 'Juckreiz, Brennen oder lokale Beschwerden bei bekannten Hämorrhoiden.',
    application: 'BvO',
    category: 'gastro',
    majorSignalIds: [
      'abdomen__starke_rektalblutung', 'abdomen__teerstuhl', 'abdomen__starke_afterschmerzen',
      'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'abdomen__geringe_wiederkehrende_blutspuren',
    ],
    diagnoses: ['Hämorrhoidalleiden', 'Analfissur', 'Perianalabszess'],
    consequences: ['einer übersehenen Blutungsquelle, Blutarmut oder einem unentdeckten Abszess'],
  },

  // -------------------------------------------------------------------------
  // Schlauch- oder Beutelproblem am Harnkatheter [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'harnkatheter-aeusseres-versorgungsproblem-behoben-bvo',
    name: 'Schlauch- oder Beutelproblem am Harnkatheter',
    name_alt: 'Blasenkatheter abgeknickt, Katheterbeutel, DK-Schlauch, Urinbeutel',
    requirements: 'Nach Korrektur von Schlauch oder Beutellage fließt der Urin wieder frei ab.',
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
    diagnoses: [
      'Mechanische Störung der Katheterableitung',
      'Harnverhalt',
      'Katheterassoziierte Harnwegsinfektion',
    ],
    consequences: [
      'erneutem Harnverhalt, schmerzhafter Blasenüberdehnung oder einer aufsteigenden Harnwegsinfektion',
    ],
  },

  // -------------------------------------------------------------------------
  // Harnkatheterkomplikation [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'harnkatheterkomplikation-verweigerung',
    name: 'Harnkatheterkomplikation',
    name_alt: 'Blasenkatheter verstopft, Katheterleckage, DK disloziert, Katheter fördert nicht, Dauerkatheterproblem',
    requirements: 'Anhaltende Abflussstörung, Fehllage, Schmerzen oder Blutung am Blasenkatheter.',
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
    diagnoses: [
      'Katheterobstruktion mit Harnverhalt',
      'Katheterbedingte Harnwegsverletzung',
      'Katheterassoziierte Harnwegsinfektion',
    ],
    consequences: [
      'einem Harnstau, Blasen-/Nierenschäden, anhaltenden Blutungen oder einer Blutvergiftung',
    ],
  },

  {
    id: 'suprapubischer-katheter-disloziert-verweigerung',
    parentId: 'harnkatheterkomplikation-verweigerung',
    name: 'Verrutschter suprapubischer Katheter',
    name_alt: 'SPK herausgerutscht, Bauchdeckenkatheter herausgefallen, SPK-Dislokation, suprapubischer Blasenkatheter verrutscht',
    requirements: 'Der Katheter durch die Bauchdecke ist verrutscht oder herausgefallen. Der Stichkanal kann sich rasch schließen.',
    majorSignalIds: [
      'katheter__herausgerutscht',
      'katheter__verminderter_fehlender_urinabfluss',
      'uro__starke_blasen_flankenschmerzen',
      'abdomen__zunehmende_schmerzen',
      'uro__gerinnsel_im_urin',
      'wunde__starke_anhaltende_blutung',
      'infekt__fieber_schuettelfrost',
      'neuro__neue_verwirrtheit',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: [
      'Dislokation des suprapubischen Katheters',
      'Verschluss des suprapubischen Katheterkanals',
      'Harnverhalt',
    ],
    consequences: [
      'einem Verschluss des Katheterkanals, notwendiger Neuanlage oder einem Harnstau mit Blasen-/Nierenschäden',
    ],
  },

  // -------------------------------------------------------------------------
  // Gürtelrose [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'herpes-zoster-ohne-risikobeteiligung-bvo',
    name: 'Gürtelrose',
    name_alt: 'Herpes zoster, Zoster, Herpes-Zoster-Ausschlag, schmerzhafter Bläschenausschlag',
    requirements: 'Umschriebener schmerzhafter Bläschenausschlag ohne Augen- oder Ohrenbeteiligung.',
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
    diagnoses: ['Herpes zoster', 'Zoster ophthalmicus/oticus', 'Postzosterneuralgie'],
    consequences: ['anhaltenden Nervenschmerzen, bleibenden Seh-/Hörschäden oder einer Ausbreitung der Infektion'],
  },

  // -------------------------------------------------------------------------
  // Hitzschlag [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'hitzeerkrankung-neurologische-auffaelligkeiten-verweigerung',
    name: 'Hitzschlag',
    name_alt: 'Hitzeerkrankung, Überhitzung mit Verwirrtheit, Hitzschlagverdacht, belastungsbedingter Hitzschlag',
    requirements: 'Hitzeeinwirkung mit Verwirrtheit, Gangstörung, Krampfanfall oder Bewusstseinsstörung.',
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
    diagnoses: ['Hitzschlag', 'Rhabdomyolyse', 'Akutes Nierenversagen'],
    consequences: ['bleibenden Hirnschäden, Muskelzerfall, Nieren-/Leberversagen, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Hitzeerschöpfung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'hitzeerschoepfung-gebessert-bvo',
    name: 'Hitzeerschöpfung',
    name_alt: 'Hitzeexhaustion, Erschöpfung durch Hitze, Hitzeschwäche, Kreislaufbeschwerden bei Hitze',
    requirements: 'Schwäche oder Schwindel nach Hitzeeinwirkung, nach Kühlung und Trinken abgeklungen.',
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
    diagnoses: ['Hitzeerschöpfung', 'Hitzschlag', 'Flüssigkeits-/Elektrolytstörung'],
    consequences: ['erneuter Überwärmung, Austrocknung, Kreislaufkollaps oder einer übersehenen schweren Hitzeerkrankung'],
  },

  // -------------------------------------------------------------------------
  // Hitzekrämpfe [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'hitzekraempfe-ruecklaeufig-bvo',
    name: 'Hitzekrämpfe',
    name_alt: 'Muskelkrämpfe bei Hitze, hitzebedingte Muskelkrämpfe, Belastungskrämpfe bei Hitze',
    requirements: 'Muskelkrämpfe bei Hitze, nach Belastungsende und Trinken abgeklungen.',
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
    diagnoses: ['Hitzekrämpfe', 'Elektrolytstörung', 'Rhabdomyolyse'],
    consequences: ['anhaltenden Elektrolytstörungen, Muskelzerfall, Nierenschäden oder Kreislaufkollaps'],
  },

  // -------------------------------------------------------------------------
  // Hyperglykämie [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'hyperglykaemie-schwer-verweigerung',
    name: 'Hyperglykämie',
    name_alt: 'Überzuckerung, hoher Blutzucker, hyperglykämische Entgleisung, entgleister Diabetes',
    requirements: 'Deutlich erhöhter Blutzucker mit Verdacht auf eine Stoffwechselentgleisung.',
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
    diagnoses: ['Diabetische Ketoazidose', 'Hyperosmolares hyperglykämisches Syndrom', 'Elektrolytstörung'],
    consequences: ['schwerer Austrocknung, Übersäuerung, Elektrolytstörungen, Bewusstlosigkeit, Organversagen oder dem Tod'],
  },

  {
    id: 'diabetische-ketoazidose-verdacht-verweigerung',
    parentId: 'hyperglykaemie-schwer-verweigerung',
    name: 'Diabetische Ketoazidose',
    name_alt: 'DKA, ketoazidotische Entgleisung, diabetische Übersäuerung, Ketoazidose bei Diabetes',
    requirements: 'Verdacht auf Übersäuerung bei Diabetes, etwa bei Erbrechen, Bauchschmerzen oder tiefer Atmung.',
    majorSignalIds: [
      'abdomen__anhaltendes_erbrechen',
      'abdomen__zunehmende_schmerzen',
      'stoffwechsel__tiefe_schnelle_atmung',
      'stoffwechsel__fruchtiger_atem',
      'neuro__bewusstseinsstoerung',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Diabetische Ketoazidose', 'Elektrolytstörung'],
    consequences: ['fortschreitender Übersäuerung, schweren Elektrolytstörungen, Herzrhythmusstörungen, Bewusstlosigkeit, Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Unterzuckerung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'hypoglykaemie-bvo',
    name: 'Unterzuckerung',
    name_alt: 'Hypoglykämie, Hypo, Blutzuckerabfall, niedriger Blutzucker',
    requirements: 'Unterzuckerung mit geklärtem Auslöser und anhaltender Erholung von Beschwerden und Blutzucker nach Zuckerzufuhr.',
    application: 'BvO',
    category: 'stoffwechsel',
    majorSignalIds: [
      'stoffwechsel__unterzucker_trotz_zucker',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_krampfanfaelle',
    ],
    minorSignalIds: ['stoffwechsel__wiederkehrende_unterzuckerungszeichen'],
    diagnoses: [
      'Hypoglykämie bei Diabetes',
      'Medikamentenbedingte Hypoglykämie',
    ],
    consequences: ['einer erneuten Unterzuckerung mit Bewusstseinsverlust oder Krampfanfall'],
  },

  // -------------------------------------------------------------------------
  // Anhaltende oder erneute Unterzuckerung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'hypoglykaemie-verweigerung',
    name: 'Anhaltende oder erneute Unterzuckerung',
    name_alt: 'Hypoglykämie, Unterzuckerung, niedriger Blutzucker, rezidivierende Hypoglykämie',
    requirements: 'Fortbestehende Unterzuckerung oder Rückfallrisiko, etwa nach lang wirksamem Insulin oder Sulfonylharnstoffen.',
    application: 'Verweigerung',
    category: 'stoffwechsel',
    majorSignalIds: [
      'stoffwechsel__unterzucker_trotz_zucker',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_krampfanfaelle',
    ],
    minorSignalIds: [],
    diagnoses: [
      'Rezidivierende Hypoglykämie',
      'Medikamentenbedingte Hypoglykämie',
    ],
    consequences: ['einer erneuten schweren Unterzuckerung, Krampfanfällen, Bewusstlosigkeit oder bleibenden Hirnschäden'],
  },

  // -------------------------------------------------------------------------
  // ICD-Schockabgabe [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'icd-schockabgabe-risikomerkmale-verweigerung',
    name: 'ICD-Schockabgabe',
    name_alt: 'Defibrillatorschock, ICD hat ausgelöst, implantierter Defibrillator, ICD-Schock',
    requirements: 'Schockabgabe des implantierten Defibrillators, vor allem bei wiederholten Schocks oder anhaltenden Beschwerden.',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'kreislauf__erneute_icd_schocks', 'kreislauf__anhaltendes_herzrasen', 'thorax__schmerzen_druck',
      'pulmo__neue_luftnot', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Ventrikuläre Tachykardie', 'ICD-Fehlfunktion', 'Akutes Koronarsyndrom'],
    consequences: ['erneuten lebensbedrohlichen Herzrhythmusstörungen, wiederholten Schockabgaben, Kreislaufstillstand, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Vergiftung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'intoxikation-unklar-verweigerung',
    name: 'Vergiftung',
    name_alt: 'Intoxikation, Giftkontakt, Überdosierung, Vergiftungsverdacht',
    requirements: '',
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
    diagnoses: ['Vergiftung', 'Atemdepression', 'Toxische Herzrhythmusstörung'],
    consequences: ['verzögertem Atemstillstand, Herzrhythmusstörungen, Krampfanfällen, bleibenden Organschäden oder dem Tod'],
  },

  {
    id: 'giftpilzaufnahme-moeglich-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Pilzvergiftung',
    name_alt: 'Giftpilz, Pilzintoxikation, Pilzverzehr, Pilzmahlzeit',
    requirements: 'Beschwerden nach einer Pilzmahlzeit oder Verzehr unbestimmter Pilze. Eine Vergiftung kann sich verzögert zeigen.',
    majorSignalIds: [
      'intox__uebelkeit_erbrechen', 'abdomen__durchfall', 'abdomen__zunehmende_schmerzen',
      'stoffwechsel__gelbfaerbung', 'uro__anhaltende_oligurie_anurie', 'neuro__neue_verwirrtheit',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Pilzvergiftung', 'Akutes Leberversagen', 'Akutes Nierenversagen'],
    consequences: ['verzögertem Leber- oder Nierenversagen, Gerinnungsstörungen, Transplantationspflichtigkeit oder dem Tod'],
  },

  {
    id: 'opioidintoxikation-nach-antagonisierung-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Opioidvergiftung nach Naloxon',
    name_alt: 'Opioidintoxikation, Opiatüberdosierung, Naloxongabe, Opioidantagonisierung',
    requirements: 'Wenn die Wirkung von Naloxon nachlässt, kann die Atmung erneut aussetzen.',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung',
      'pulmo__atemdepression',
      'pulmo__zyanose',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Erneute Opioidintoxikation', 'Atemdepression', 'Aspirationspneumonie'],
    consequences: ['erneuter Atemlähmung nach Abklingen des Gegenmittels, Sauerstoffmangel, bleibenden Hirnschäden oder dem Tod'],
  },

  {
    id: 'paracetamolueberdosierung-verdacht-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Paracetamolüberdosierung',
    name_alt: 'Paracetamolvergiftung, Paracetamolintoxikation, PCM-Überdosierung, Paracetamol zu viel eingenommen',
    requirements: 'Einmalige oder wiederholte Überdosierung. Leberschäden können sich trotz anfänglicher Beschwerdefreiheit entwickeln.',
    majorSignalIds: [
      'intox__uebelkeit_erbrechen',
      'abdomen__zunehmende_schmerzen',
      'stoffwechsel__gelbfaerbung',
      'neuro__bewusstseinsstoerung',
      'blutung__nase_zahnfleisch',
      'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [],
    diagnoses: ['Paracetamolvergiftung', 'Akutes Leberversagen', 'Akutes Nierenversagen'],
    consequences: ['verzögertem Leberversagen, Gerinnungsstörungen, Hirnschwellung, Transplantationspflichtigkeit oder dem Tod'],
  },

  {
    id: 'sedativa-mischintoxikation-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Sedativa- oder Mischintoxikation',
    name_alt: 'Schlafmittelvergiftung, Beruhigungsmittel, Benzodiazepinintoxikation, Mischvergiftung',
    requirements: 'Einnahme dämpfender Substanzen, auch zusammen mit Alkohol oder anderen Mitteln.',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung',
      'pulmo__atemdepression',
      'pulmo__zyanose',
      'neuro__neue_krampfanfaelle',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Sedativavergiftung', 'Mischintoxikation', 'Aspirationspneumonie'],
    consequences: ['verzögerter Atemlähmung, Erstickung an Erbrochenem, bleibenden Hirnschäden oder dem Tod'],
  },

  {
    id: 'stimulanzienintoxikation-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Stimulanzienvergiftung',
    name_alt: 'Stimulanzienintoxikation, Amphetaminintoxikation, Kokainintoxikation, Sympathomimetika',
    requirements: 'Beschwerden nach Einnahme anregender Substanzen, etwa Herzrasen, Überwärmung oder starke Unruhe.',
    majorSignalIds: [
      'thorax__schmerzen_druck', 'kreislauf__anhaltendes_herzrasen', 'umwelt__sehr_heisse_haut',
      'psych__schwere_erregung', 'neuro__neue_verwirrtheit', 'neuro__neue_krampfanfaelle',
      'neuro__blitzartiger_maximalkopfschmerz', 'neuro__neue_einseitige_schwaeche', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Sympathomimetisches Toxidrom', 'Akutes Koronarsyndrom', 'Hirnblutung'],
    consequences: ['Herzinfarkt, Hirnblutung, gefährlicher Überhitzung, Organversagen oder dem Tod'],
  },

  {
    id: 'aetzende-substanz-verschluckt-verweigerung',
    parentId: 'intoxikation-unklar-verweigerung',
    name: 'Ätzmittel verschluckt',
    name_alt: 'Verätzung der Speiseröhre, Lauge verschluckt, Säure verschluckt, Ingestion von Ätzmitteln',
    requirements: 'Verschluckte Säure oder Lauge kann die Speiseröhre auch bei unauffälligem Mund verletzen.',
    majorSignalIds: [
      'hno__speichel_nicht_schluckbar', 'hno__heiserkeit', 'pulmo__stridor', 'pulmo__neue_luftnot',
      'thorax__schmerzen_druck', 'abdomen__zunehmende_schmerzen', 'abdomen__blutiges_erbrechen',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Speiseröhrenverätzung', 'Magenverätzung', 'Ösophagus-/Magenperforation'],
    consequences: ['Atemwegsverlegung, Speiseröhren- oder Magendurchbruch, schweren Infektionen, bleibenden Verengungen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Kind tritt nicht auf [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'kind-belastungsverweigerung-bein-verweigerung',
    name: 'Kind tritt nicht auf',
    name_alt: 'Belastungsverweigerung, Kind läuft nicht, Kind belastet Bein nicht, Gehverweigerung',
    requirements: 'Ein Kind vermeidet plötzlich das Auftreten mit einem Bein.',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'extremitaet__belastungsunfaehigkeit', 'gelenk__zunehmende_schmerzen', 'gelenk__zunehmende_schwellung',
      'gelenk__roetung_ueberwaermung', 'infekt__fieber_schuettelfrost', 'extremitaet__sensibilitaetsstoerung',
    ],
    minorSignalIds: [],
    diagnoses: ['Fraktur', 'Septische Arthritis', 'Osteomyelitis'],
    consequences: ['einer übersehenen Fraktur, Knochen-/Gelenkinfektion, bleibenden Gelenkschäden oder einer Blutvergiftung'],
  },

  // -------------------------------------------------------------------------
  // Hautabszess [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'hautabszess-klein-oberflaechlich-bvo',
    name: 'Hautabszess',
    name_alt: 'Eiterbeule, Abszess der Haut, Eiteransammlung, kutaner Abszess',
    requirements: 'Örtlich begrenzte, oberflächliche Eiteransammlung mit geplanter ärztlicher Beurteilung am selben Tag.',
    application: 'BvO',
    category: 'haut',
    majorSignalIds: [
      'haut__rasch_ausbreitende_roetung', 'haut__starke_schmerzen', 'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'haut__lokale_entzuendungszeichen',
    ],
    diagnoses: ['Hautabszess', 'Zellulitis'],
    consequences: ['einer Ausbreitung der Infektion, zunehmender Eiteransammlung, Gewebeschäden oder einer Blutvergiftung'],
  },

  // -------------------------------------------------------------------------
  // Kohlenmonoxidexposition [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'kohlenmonoxidexposition-ohne-brand-verweigerung',
    name: 'Kohlenmonoxidexposition',
    name_alt: 'CO-Vergiftung, Kohlenmonoxidvergiftung, CO-Intoxikation, Kohlenmonoxid eingeatmet',
    requirements: 'Kontakt mit Kohlenmonoxid ohne Brandereignis. Die übliche Pulsoxymetrie kann unauffällig sein.',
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
    diagnoses: ['Kohlenmonoxidvergiftung', 'Myokardschädigung', 'Verzögerte toxische Hirnschädigung'],
    consequences: ['Sauerstoffmangel, Herzschäden, verzögerten bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Kontaktekzem [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'kontaktdermatitis-lokal-bvo',
    name: 'Kontaktekzem',
    name_alt: 'Kontaktdermatitis, Kontaktallergie, Reizekzem, irritatives Ekzem',
    requirements: 'Juckende oder gerötete Haut an der Kontaktstelle.',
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
    diagnoses: ['Kontaktdermatitis', 'Allergische Reaktion', 'Hautinfektion'],
    consequences: ['einer anhaltenden Hautentzündung, Hautschädigung oder zusätzlichen bakteriellen Infektion'],
  },

  // -------------------------------------------------------------------------
  // Krampfanfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'krampfanfall-neues-muster-erstmalig-verweigerung',
    name: 'Krampfanfall',
    name_alt: 'Krampfereignis, epileptischer Anfall, Erstanfall, Konvulsion',
    requirements: 'Erster Anfall oder verändertes Anfallsmuster.',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__neue_krampfanfaelle', 'neuro__fehlende_erholung_nach_anfall', 'neuro__neue_einseitige_schwaeche',
      'neuro__neue_sprachstoerung', 'infekt__fieber_schuettelfrost', 'neuro__neue_nackensteifigkeit',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Epileptischer Anfall', 'Hirnblutung', 'Meningoenzephalitis'],
    consequences: ['erneuten/anhaltenden Krampfanfällen, Verletzungen, Sauerstoffmangel, bleibenden Hirnschäden oder dem Tod'],
  },

  {
    id: 'fieberkrampf-erstmalig-atypisch-verweigerung',
    parentId: 'krampfanfall-neues-muster-erstmalig-verweigerung',
    name: 'Fieberkrampf',
    name_alt: 'Fieberanfall, febriler Krampfanfall, Fieberkonvulsion, Krampfanfall bei Fieber',
    requirements: 'Erster oder atypischer Krampfanfall bei Fieber im Kindesalter.',
    majorSignalIds: [
      'neuro__neue_krampfanfaelle', 'neuro__fehlende_erholung_nach_anfall', 'pulmo__zyanose',
      'pulmo__neue_luftnot', 'neuro__neue_nackensteifigkeit', 'haut__nicht_wegdrueckbare_flecken',
      'neuro__neue_einseitige_schwaeche', 'paediatrie__trinkschwaeche',
    ],
    minorSignalIds: [],
    diagnoses: ['Fieberkrampf', 'Meningitis', 'Enzephalitis'],
    consequences: ['übersehener Hirnhaut-/Gehirnentzündung, anhaltenden Krampfanfällen, Sauerstoffmangel oder bleibenden Hirnschäden'],
  },

  // -------------------------------------------------------------------------
  // Flüssigkeitsmangel [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'fluessigkeitsmangel-ausgeglichen-bvo',
    name: 'Flüssigkeitsmangel',
    name_alt: 'Dehydratation, Dehydrierung, Austrocknung, Exsikkose',
    requirements: 'Leichter Flüssigkeitsmangel mit vollständiger Erholung nach dem Trinken.',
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
    diagnoses: ['Dehydratation', 'Elektrolytstörung'],
    consequences: ['erneutem Flüssigkeitsmangel, Stürzen, Elektrolytstörungen oder einer Nierenschädigung'],
  },

  // -------------------------------------------------------------------------
  // Liquorshuntstörung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'liquorshunt-komplikation-verdacht-verweigerung',
    name: 'Liquorshuntstörung',
    name_alt: 'Shuntkomplikation, Hydrozephalusshunt, VP-Shunt, Liquorableitung',
    requirements: 'Neue Beschwerden bei liegendem Liquorshunt, etwa Kopfschmerzen, Erbrechen oder auffällige Müdigkeit.',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__ploetzliche_starke_kopfschmerzen', 'abdomen__anhaltendes_erbrechen',
      'infekt__fieber_schuettelfrost', 'shunt__roetung_schmerzen_verlauf', 'neuro__neue_nackensteifigkeit',
      'neuro__zunehmende_schlaefrigkeit', 'sehstoerung__neue_doppelbilder', 'neuro__neue_gangunsicherheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Liquorshuntverschluss', 'Shuntinfektion', 'Akuter Hydrozephalus'],
    consequences: ['Hirndrucksteigerung, übersehener Shuntinfektion, bleibenden Hirnschäden, Bewusstlosigkeit oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Lungenembolie [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'lungenembolie-verdacht-verweigerung',
    name: 'Lungenembolie',
    name_alt: 'Lungenarterienembolie, LAE, Lungenthromboembolie, Blutgerinnsel in der Lunge',
    requirements: 'Verdacht bei neu aufgetretener Atemnot, atemabhängigem Brustschmerz oder Synkope.',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'pulmo__neue_luftnot', 'thorax__schmerzen_druck', 'pulmo__relevante_haemoptyse',
      'kreislauf__anhaltendes_herzrasen', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
      'extremitaet__einseitige_schwellung_schmerz',
    ],
    minorSignalIds: [],
    diagnoses: ['Lungenembolie', 'Akutes Koronarsyndrom', 'Pneumothorax'],
    consequences: ['zunehmender Lungengefäßverlegung, akutem Rechtsherzversagen, Kreislaufstillstand, bleibenden Organschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Blut im Urin [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'makrohaematurie-koagel-abflussstoerung-verweigerung',
    name: 'Blut im Urin',
    name_alt: 'Makrohämaturie, Hämaturie, blutiger Urin, Blutgerinnsel im Urin',
    requirements: 'Sichtbares Blut im Urin mit Gerinnseln, erschwerter Blasenentleerung oder anhaltend starker Blutung.',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__gerinnsel_im_urin', 'uro__anhaltende_oligurie_anurie', 'abdomen__zunehmende_schmerzen',
      'uro__starke_flankenschmerzen', 'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Blasentamponade', 'Harnabflussstörung', 'Urothelkarzinom'],
    consequences: ['einem Blasenverschluss durch Blutgerinnsel, Blutverlust, Nierenschäden oder lebensbedrohlichem Kreislaufversagen'],
  },

  // -------------------------------------------------------------------------
  // Manische Episode [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'manische-episode-mit-gefaehrdung-verweigerung',
    name: 'Manische Episode',
    name_alt: 'Manie, manischer Schub, manische Enthemmung, manische Erregung',
    requirements: 'Enthemmtes oder riskantes Verhalten bei stark gesteigertem Antrieb und vermindertem Schlafbedürfnis.',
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
    diagnoses: ['Manische Episode', 'Psychose', 'Intoxikation'],
    consequences: ['zunehmendem Realitätsverlust, Selbst-/Fremdverletzungen, schwerer Selbstvernachlässigung, finanziellen/sozialen Schäden oder einem Suizid'],
  },

  // -------------------------------------------------------------------------
  // Medikamenteneinnahmefehler [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'medikamenteneinnahmefehler-niedrigrisiko-bvo',
    name: 'Medikamenteneinnahmefehler',
    name_alt: 'Fehleinnahme, Medikamentenverwechslung, doppelte Einnahme, Dosierungsfehler',
    requirements: 'Versehentliche Fehleinnahme mit toxikologisch bestätigter Möglichkeit der häuslichen Beobachtung.',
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
    diagnoses: ['Medikamentenüberdosierung', 'Arzneimittelwechselwirkung', 'Unerwünschte Arzneimittelwirkung'],
    consequences: ['einer verzögerten Medikamentenwirkung, Kreislauf- oder Bewusstseinsstörungen sowie einer übersehenen Wechselwirkung'],
  },

  // -------------------------------------------------------------------------
  // Meningitis oder Enzephalitis [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'meningitis-enzephalitis-verdacht-verweigerung',
    name: 'Meningitis oder Enzephalitis',
    name_alt: 'Hirnhautentzündung, Gehirnentzündung, Meningoenzephalitis, ZNS-Infektion',
    requirements: 'Verdacht auf eine Entzündung der Hirnhäute oder des Gehirns.',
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
    diagnoses: ['Bakterielle Meningitis', 'Enzephalitis', 'Meningokokkensepsis'],
    consequences: ['bleibenden Hirn-/Hörschäden, Krampfanfällen, septischem Schock, Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Migräne [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'migraene-bekannt-unveraendert-bvo',
    name: 'Migräne',
    name_alt: 'Migräneattacke, Migräneanfall, Migränekopfschmerz, Migräne mit Aura',
    requirements: 'Kopfschmerzattacke im vertrauten Migränemuster.',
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
    diagnoses: ['Migräne', 'Subarachnoidalblutung', 'Meningitis'],
    consequences: ['anhaltenden Schmerzattacken, Austrocknung oder verzögerter Erkennung einer anderen Kopfschmerzursache'],
  },

  // -------------------------------------------------------------------------
  // Nabelschnurvorfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'nabelschnurvorfall-verdacht-verweigerung',
    name: 'Nabelschnurvorfall',
    name_alt: 'Nabelschnurprolaps, vorgefallene Nabelschnur, sichtbare Nabelschnur, tastbare Nabelschnur',
    requirements: 'Nach dem Blasensprung ist die Nabelschnur vor dem Kind sichtbar oder tastbar.',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__sichtbare_nabelschnur', 'gyn__verminderte_kindsbewegungen', 'gyn__pressdrang',
      'gyn__starke_vaginale_blutung',
    ],
    minorSignalIds: [],
    diagnoses: ['Nabelschnurvorfall', 'Nabelschnurkompression', 'Fetale Hypoxie'],
    consequences: ['anhaltender Unterbrechung der kindlichen Sauerstoffversorgung, bleibenden Hirnschäden oder dem Tod des Kindes'],
  },

  // -------------------------------------------------------------------------
  // Nachblutung nach Mandel-OP [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'nachblutung-tonsillenoperation-verweigerung',
    name: 'Nachblutung nach Mandel-OP',
    name_alt: 'Tonsillennachblutung, Tonsillektomieblutung, Nachblutung nach Tonsillotomie, Blutung nach Mandelentfernung',
    requirements: 'Frisches Blut aus Mund oder Rachen nach einer Mandeloperation, auch bei inzwischen gestillter Blutung.',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'hno__blut_mund_rachen', 'hno__auffaellig_haeufiges_schlucken', 'abdomen__blutiges_erbrechen',
      'pulmo__neue_luftnot', 'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Posttonsillektomieblutung', 'Blutaspiration', 'Hämorrhagischer Schock'],
    consequences: ['erneuten massiven Blutungen, Ersticken an Blut, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Nasenprellung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'nasenverletzung-bvo',
    name: 'Nasenprellung',
    name_alt: 'Nasenverletzung, Nasentrauma, Nasenbeinprellung, Stoß auf die Nase, geprellte Nase',
    requirements: 'Örtlicher Schmerz oder Schwellung nach einem Stoß auf die Nase.',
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
    diagnoses: [
      'Nasenbeinprellung',
      'Nasenbeinfraktur',
      'Septumhämatom',
    ],
    consequences: ['einem übersehenen Bluterguss an der Nasenscheidewand, Knorpelschäden oder einer bleibend behinderten Nasenatmung'],
  },

  // -------------------------------------------------------------------------
  // Nasenbluten [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'epistaxis-bvo',
    name: 'Nasenbluten',
    name_alt: 'Epistaxis, Nasenblutung, Blut aus der Nase, blutende Nase',
    requirements: 'Blutung aus der Nase, die spontan oder unter Druck zum Stillstand gekommen ist.',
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
    diagnoses: [
      'Anteriore Epistaxis',
      'Blutgerinnungsstörung',
    ],
    consequences: ['einer erneuten Blutung oder einem größeren Blutverlust'],
  },

  // -------------------------------------------------------------------------
  // Anhaltendes Nasenbluten [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'epistaxis-verweigerung',
    name: 'Anhaltendes Nasenbluten',
    name_alt: 'Epistaxis, Nasenblutung, hinteres Nasenbluten, Blut läuft in den Rachen',
    requirements: 'Anhaltende oder erneut starke Blutung aus der Nase oder in den Rachen.',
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
    diagnoses: [
      'Posteriore Epistaxis',
      'Blutgerinnungsstörung',
    ],
    consequences: ['erheblichem Blutverlust, Einatmen von Blut oder Kreislaufversagen'],
  },

  // -------------------------------------------------------------------------
  // Nachblutung nach Zahnextraktion [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'nachblutung-zahnextraktion-gestillt-bvo',
    name: 'Nachblutung nach Zahnextraktion',
    name_alt: 'Zahnfachblutung, Alveolenblutung, Nachblutung nach Zahnziehen, Blutung nach Zahnentfernung',
    requirements: 'Gestillte Blutung aus dem Zahnfach nach einer Zahnentfernung.',
    application: 'BvO',
    category: 'hno',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung', 'kreislauf__neue_probleme', 'hno__zunehmende_gesichtsschwellung',
      'hno__speichel_nicht_schluckbar', 'pulmo__neue_luftnot',
    ],
    minorSignalIds: [
      'hno__geringe_blutspuren_speichel', 'hno__anhaltende_mundschmerzen',
    ],
    diagnoses: ['Nachblutung', 'Wundheilungsstörung', 'Alveolitis'],
    consequences: ['erneuter stärkerer Blutung, Kreislaufproblemen, Wundinfektion oder verzögerter Wundheilung'],
  },

  // -------------------------------------------------------------------------
  // Nebennierenkrise [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'nebennierenkrise-verdacht-verweigerung',
    name: 'Nebennierenkrise',
    name_alt: 'Addison-Krise, Nebennierenrindenkrise, akute Nebenniereninsuffizienz, adrenale Krise',
    requirements: 'Akute Schwäche, Erbrechen oder Kreislaufstörung bei Nebenniereninsuffizienz oder nach Glukokortikoidtherapie.',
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
    diagnoses: ['Nebennierenkrise', 'Hypoglykämie', 'Schwere Elektrolytstörung'],
    consequences: ['Kreislaufschock, schwerer Unterzuckerung, lebensbedrohlichen Elektrolytstörungen, Bewusstlosigkeit oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Nekrotisierende Weichteilinfektion [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'nekrotisierende-weichteilinfektion-verdacht-verweigerung',
    name: 'Nekrotisierende Weichteilinfektion',
    name_alt: 'Nekrotisierende Fasziitis, nekrotisierende Fasciitis, nekrotisierende Hautinfektion, nekrotisierende Weichteilentzündung',
    requirements: 'Rasch fortschreitende Infektion mit unverhältnismäßig starken Schmerzen, Hautverfärbung oder Blasen.',
    application: 'Verweigerung',
    category: 'haut',
    majorSignalIds: [
      'haut__starke_schmerzen', 'haut__anhaltende_taubheit', 'haut__rasch_ausbreitende_roetung',
      'haut__blasenbildung', 'haut__dunkle_verfaerbung', 'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Nekrotisierende Fasziitis', 'Sepsis', 'Gewebsnekrose'],
    consequences: ['rascher Gewebezerstörung, einer Amputation, Blutvergiftung, Multiorganversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Neuartiger Kopfschmerz [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'kopfschmerz-neu-risikomerkmale-verweigerung',
    name: 'Neuartiger Kopfschmerz',
    name_alt: 'Erstkopfschmerz, neue Kopfschmerzen, veränderte Kopfschmerzen, ungewohnter Kopfschmerz',
    requirements: 'Erstmals aufgetretener oder deutlich veränderter Kopfschmerz.',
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
    diagnoses: ['Hirnblutung', 'Meningoenzephalitis', 'Intrakranielle Raumforderung'],
    consequences: ['übersehener Hirnblutung/-entzündung, Hirndrucksteigerung, bleibenden neurologischen Schäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Neurodermitisschub [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'neurodermitisschub-leicht-bvo',
    name: 'Neurodermitisschub',
    name_alt: 'Atopisches Ekzem, atopische Dermatitis, Neurodermitis, Ekzemschub',
    requirements: 'Juckendes Ekzem im bekannten Verlauf.',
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
    diagnoses: ['Atopische Dermatitis', 'Bakterielle Hautinfektion', 'Eczema herpeticatum'],
    consequences: ['einer ausgedehnten Hautentzündung, Wundinfektionen oder einer schweren Herpesinfektion der Haut'],
  },

  // -------------------------------------------------------------------------
  // Augenreizung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'augenreizung-vollstaendig-abgeklungen-bvo',
    name: 'Augenreizung',
    name_alt: 'Reizauge, gereiztes Auge, Staub im Auge, Augenirritation',
    requirements: 'Oberflächliche Reizung, die nach Spülung abgeklungen ist.',
    application: 'BvO',
    category: 'augen',
    majorSignalIds: [
      'augen__starke_augenschmerzen', 'sehstoerung__rasche_sehverschlechterung', 'augen__lichtscheu',
    ],
    minorSignalIds: [
      'augen__fremdkoerpergefuehl', 'augen__anhaltende_roetung', 'augen__eitriges_sekret',
    ],
    diagnoses: ['Hornhauterosion', 'Verbliebener Fremdkörper', 'Keratitis'],
    consequences: ['einem übersehenen Fremdkörper, Hornhautschäden, Infektionen oder bleibender Sehverschlechterung'],
  },

  // -------------------------------------------------------------------------
  // Zahnbedingte Gesichtsschwellung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'odontogene-mundboden-gesichtsschwellung-verweigerung',
    name: 'Zahnbedingte Gesichtsschwellung',
    name_alt: 'Odontogene Schwellung, Mundbodenschwellung, dicke Backe, Schwellung am Kiefer',
    requirements: 'Vom Zahn ausgehende Schwellung im Gesicht oder am Mundboden.',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'hno__zunehmende_gesichtsschwellung', 'hno__eingeschraenkte_mundoeffnung',
      'hno__speichel_nicht_schluckbar', 'hno__kloessige_stimme', 'pulmo__neue_luftnot',
      'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Odontogener Abszess', 'Mundbodenphlegmone', 'Sepsis'],
    consequences: ['einem Atemwegsverschluss, Ausbreitung der Infektion in Hals/Brustkorb, Blutvergiftung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Tiefe oder stark blutende Wunde [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'offene-wunde-schwer-verweigerung',
    name: 'Tiefe oder stark blutende Wunde',
    name_alt: 'Offene Verletzung, tiefe Schnittwunde, tiefe Risswunde, stark blutende Wunde',
    requirements: '',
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
    diagnoses: ['Gefäßverletzung', 'Sehnen-/Nervenverletzung', 'Wundinfektion'],
    consequences: ['starkem Blutverlust, bleibenden Sehnen-/Nervenschäden, Funktionsverlust oder einer schweren Wundinfektion'],
  },

  {
    id: 'bissverletzung-tief-verweigerung',
    parentId: 'offene-wunde-schwer-verweigerung',
    name: 'Tiefe Bissverletzung',
    name_alt: 'Bisswunde, Hundebiss, Katzenbiss, Menschenbiss',
    requirements: 'Tiefe Bisswunde mit möglicher Beteiligung von Sehnen, Nerven, Gefäßen oder Gelenken.',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'extremitaet__sensomotorikstoerung',
      'gelenk__zunehmende_schmerzen',
      'haut__rasch_ausbreitende_roetung',
      'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [
      'haut__zunehmende_lokale_roetung', 'haut__eitriges_sekret',
    ],
    diagnoses: ['Tiefe Wundinfektion', 'Sehnen-/Gelenkverletzung', 'Nerven-/Gefäßverletzung'],
    consequences: ['tiefer Wundinfektion, Sehnen-/Gelenkschäden, bleibendem Funktionsverlust oder einer Blutvergiftung'],
  },

  {
    id: 'hochdruckinjektionsverletzung-verweigerung',
    parentId: 'offene-wunde-schwer-verweigerung',
    name: 'Hochdruckinjektionsverletzung',
    name_alt: 'Hochdruckverletzung, Einspritzverletzung, Fettpressenverletzung, Farbinjektionsverletzung',
    requirements: 'Unter Druck eingedrungener Stoff kann trotz kleiner Eintrittswunde tiefes Gewebe schädigen.',
    majorSignalIds: [
      'extremitaet__zunehmende_schmerzen',
      'extremitaet__gespannte_schwellung',
      'extremitaet__sensomotorikstoerung',
      'extremitaet__durchblutungszeichen',
    ],
    minorSignalIds: [],
    diagnoses: ['Hochdruckinjektionsverletzung', 'Kompartmentsyndrom', 'Gewebsnekrose'],
    consequences: ['fortschreitender Gewebezerstörung, Durchblutungsstörungen, bleibendem Funktionsverlust oder einer Amputation'],
  },

  // -------------------------------------------------------------------------
  // Oberflächliche Wunde [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'offene-wunde-oberflaechlich-bvo',
    name: 'Oberflächliche Wunde',
    name_alt: 'Schürfwunde, kleine Schnittwunde, Hautabschürfung, Bagatellwunde',
    requirements: 'Oberflächliche Wunde mit gestillter Blutung. Fieber oder Schüttelfrost erfordern ärztliche Abklärung am selben Tag.',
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
    diagnoses: [
      'Wundinfektion',
      'Übersehene Fremdkörperverletzung',
      'Übersehene Sehnen-/Nervenverletzung',
    ],
    consequences: [
      'einer Wundinfektion, verzögerter Heilung oder bleibenden Sehnen-/Nervenschäden',
    ],
  },

  {
    id: 'schuerfwunde-bvo',
    parentId: 'offene-wunde-oberflaechlich-bvo',
    name: 'Schürfwunde',
    name_alt: 'Abschürfung, Hautabschürfung, Schramme, Exkoriation, Straßenabschürfung',
    requirements: 'Flächige oberflächliche Hautabschürfung, etwa nach einem Sturz auf Asphalt.',
    majorSignalIds: [
      'haut__rasch_ausbreitende_roetung',
      'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'wunde__lokale_verschlechterung',
      'wunde__infektsekret',
      'haut__verzoegerte_wundheilung',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: [
      'Hautabschürfung',
      'Wundinfektion',
      'Verbliebener Fremdkörper',
    ],
    consequences: ['einer Wundinfektion oder verzögerten Heilung bei verbliebenen Schmutzpartikeln'],
  },

  {
    id: 'schnittwunde-bvo',
    parentId: 'offene-wunde-oberflaechlich-bvo',
    name: 'Schnittwunde',
    name_alt: 'Schnittverletzung, Hautschnitt, Messerschnitt, Glasschnitt, geschnitten',
    requirements: 'Oberflächliche Wunde durch eine scharfe Kante oder Klinge.',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'extremitaet__sensomotorikstoerung',
      'haut__rasch_ausbreitende_roetung',
    ],
    minorSignalIds: [
      'wunde__lokale_verschlechterung',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: [
      'Schnittverletzung',
      'Wundinfektion',
      'Sehnen- oder Nervenverletzung',
    ],
    consequences: ['einer Nachblutung, Wundinfektion oder übersehenen Sehnen- oder Nervenverletzung'],
  },

  // -------------------------------------------------------------------------
  // Postoperative Wundversorgung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'postoperative-wundversorgung-nach-plan-bvo',
    name: 'Postoperative Wundversorgung',
    name_alt: 'OP-Wunde, Verbandwechsel nach OP, Operationswunde, postoperativer Verbandwechsel',
    requirements: 'Versorgung einer ärztlich beurteilten Operationswunde nach vereinbartem Kontrollplan.',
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
    diagnoses: [
      'Postoperative Wundinfektion',
      'Serom/Hämatom',
      'Wunddehiszenz',
    ],
    consequences: [
      'einer Wundinfektion, verzögerter Heilung, einem Wundaufbruch oder einer erneuten Operation',
    ],
  },

  // -------------------------------------------------------------------------
  // Wundheilungsstörung nach OP [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'postoperative-wundheilungsstoerung-verweigerung',
    name: 'Wundheilungsstörung nach OP',
    name_alt: 'Wunddehiszenz, nässende OP-Wunde, postoperative Wundsekretion, aufgegangene Operationswunde',
    requirements: 'Die Operationswunde öffnet sich oder sondert anhaltend, zunehmend oder erneut Flüssigkeit ab.',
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
    diagnoses: [
      'Postoperative Wundinfektion',
      'Serom/Hämatom',
      'Wunddehiszenz',
    ],
    consequences: ['tiefer Wundinfektion, Wundaufbruch, Sepsis oder erneuter Operation'],
  },

  // -------------------------------------------------------------------------
  // Nässende Wunde nach Gelenkersatz [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'wundsekretion-nach-gelenkersatz-verweigerung',
    name: 'Nässende Wunde nach Gelenkersatz',
    name_alt: 'Wundsekretion nach TEP, nässende Wunde nach Prothesenoperation, nässende TEP-Wunde, nässende Prothesenwunde',
    requirements: 'Anhaltende oder erneute Sekretion nach Gelenkersatz erfordert noch am selben Tag Rücksprache mit dem operierenden Team.',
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
    diagnoses: [
      'Periprothetische Infektion',
      'Serom/Hämatom',
      'Wunddehiszenz',
    ],
    consequences: ['Protheseninfektion, Sepsis, bleibenden Gelenkschäden oder Operation bis zum Prothesenwechsel'],
  },

  // -------------------------------------------------------------------------
  // Chronische Wunde [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'chronische-wunde-stabil-bvo',
    name: 'Chronische Wunde',
    name_alt: 'Ulcus cruris, offenes Bein, Druckgeschwür, chronisches Hautgeschwür',
    requirements: 'Bekannte chronische Wunde mit gleichbleibendem Befund und festgelegter Versorgung.',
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
    diagnoses: [
      'Wundinfektion',
      'Ischämische Wundverschlechterung',
      'Osteomyelitis',
    ],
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
    requirements: 'Die Wunde wird größer, schmerzt stärker oder sondert mehr Flüssigkeit ab.',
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
    diagnoses: [
      'Infizierte chronische Wunde',
      'Ischämische Gewebsnekrose',
      'Osteomyelitis',
    ],
    consequences: ['tiefer Gewebe-/Knocheninfektion, Sepsis, bleibenden Gewebeschäden oder Amputation'],
  },

  // -------------------------------------------------------------------------
  // Ohrenschmerzen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'ohrenschmerzen-ohne-warnzeichen-bvo',
    name: 'Ohrenschmerzen',
    name_alt: 'Ohrweh, Otalgie, Schmerzen im Ohr, schmerzendes Ohr',
    requirements: 'Leichte, örtlich begrenzte Schmerzen am oder im Ohr.',
    application: 'BvO',
    category: 'hno',
    majorSignalIds: [
      'hno__schwellung_hinter_ohr', 'hno__ploetzliche_hoerminderung', 'neuro__gesichtslaehmung',
      'neuro__neue_gangunsicherheit', 'neuro__neue_nackensteifigkeit',
    ],
    minorSignalIds: [
      'hno__anhaltende_leichte_ohrenschmerzen', 'hno__ohrsekret',
    ],
    diagnoses: ['Otitis externa/media', 'Mastoiditis', 'Innenohrbeteiligung'],
    consequences: ['einer fortschreitenden Ohrenentzündung, Trommelfellschäden, bleibender Hörminderung oder einer Ausbreitung auf den Knochen'],
  },

  // -------------------------------------------------------------------------
  // Ovarialtorsion [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'ovarialtorsion-verdacht-verweigerung',
    name: 'Ovarialtorsion',
    name_alt: 'Eierstockverdrehung, Adnextorsion, Eierstocktorsion, Stieldrehung des Eierstocks',
    requirements: 'Verdacht bei plötzlich einseitigen Unterbauchschmerzen, oft mit Übelkeit oder Erbrechen.',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__starke_einseitige_unterbauchschmerzen', 'abdomen__anhaltendes_erbrechen',
      'infekt__fieber_schuettelfrost', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Ovarialtorsion', 'Rupturierte Ovarialzyste', 'Extrauteringravidität'],
    consequences: ['einem Absterben des Eierstocks, bleibenden Organschäden oder eingeschränkter Fruchtbarkeit'],
  },

  // -------------------------------------------------------------------------
  // Herzrasen oder Herzklopfen [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'palpitationen-herzrasen-schwer-verweigerung',
    name: 'Herzrasen oder Herzklopfen',
    name_alt: 'Palpitationen, Tachykardie, Herzjagen, Herzstolpern',
    requirements: '',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'kreislauf__anhaltendes_herzrasen', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Tachykarde Herzrhythmusstörung', 'Akutes Koronarsyndrom', 'Elektrolytstörung'],
    consequences: ['anhaltenden Herzrhythmusstörungen, Herzversagen, Kreislaufstillstand, bleibenden Organschäden oder dem Tod'],
  },

  {
    id: 'vorhofflimmern-neu-mit-beschwerden-verweigerung',
    parentId: 'palpitationen-herzrasen-schwer-verweigerung',
    name: 'Neu aufgetretenes Vorhofflimmern',
    name_alt: 'VHF, absolute Arrhythmie, Arrhythmia absoluta, Vorhofflimmerarrhythmie',
    requirements: 'Neu festgestelltes Vorhofflimmern mit Beschwerden.',
    majorSignalIds: [
      'kreislauf__anhaltendes_herzrasen',
      'thorax__schmerzen_druck',
      'pulmo__neue_luftnot',
      'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit',
      'neuro__fokale_ausfaelle',
    ],
    minorSignalIds: [],
    diagnoses: ['Vorhofflimmern', 'Akute Herzinsuffizienz', 'Schlaganfall'],
    consequences: ['Blutgerinnseln mit Schlaganfall/Organinfarkten, zunehmender Herzschwäche, bleibenden Schäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Paraphimose [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'paraphimose-verweigerung',
    name: 'Paraphimose',
    name_alt: 'Spanischer Kragen, eingeklemmte Vorhaut, Vorhauteinklemmung, feststeckende Vorhaut',
    requirements: 'Die Vorhaut bleibt hinter der geschwollenen Eichel eingeklemmt.',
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
    diagnoses: ['Paraphimose', 'Eichelischämie'],
    consequences: ['einer Durchblutungsstörung mit Absterben von Eichelgewebe, Harnverhalt oder bleibenden Funktionsschäden'],
  },

  // -------------------------------------------------------------------------
  // Penetrierende Augenverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'penetrierende-augenverletzung-verdacht-verweigerung',
    name: 'Penetrierende Augenverletzung',
    name_alt: 'Augapfelverletzung, offene Bulbusverletzung, Fremdkörper im Augapfel, perforierende Augenverletzung',
    requirements: 'Ein spitzer Gegenstand oder ein schnell fliegender Fremdkörper könnte den Augapfel eröffnet haben.',
    application: 'Verweigerung',
    category: 'augen',
    majorSignalIds: [
      'sehstoerung__sehverschlechterung_verlust',
      'augen__starke_augenschmerzen',
      'augen__neue_pupillendifferenz',
      'augen__lichtscheu',
    ],
    minorSignalIds: [],
    diagnoses: ['Offene Bulbusverletzung', 'Intraokularer Fremdkörper', 'Endophthalmitis'],
    consequences: ['einer unentdeckten Augeneröffnung, schweren Augeninfektion, Erblindung oder dem Verlust des Auges'],
  },

  // -------------------------------------------------------------------------
  // Penetrierende Rumpfverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'penetrierende-rumpfverletzung-verweigerung',
    name: 'Penetrierende Rumpfverletzung',
    name_alt: 'Stichverletzung am Rumpf, Schussverletzung am Rumpf, Pfählungsverletzung, offenes Rumpftrauma',
    requirements: 'Eindringende Verletzung an Brustkorb, Bauch oder Rücken mit möglicher innerer Verletzung.',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Innere Organ-/Gefäßverletzung', 'Pneumothorax/Hämatothorax', 'Darmperforation'],
    consequences: ['unerkannten Organ-/Gefäßverletzungen, inneren Blutungen, Atem-/Kreislaufversagen, Bauchfellentzündung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Peritonitis bei Peritonealdialyse [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'peritonealdialyse-peritonitis-verdacht-verweigerung',
    name: 'Peritonitis bei Peritonealdialyse',
    name_alt: 'PD-Peritonitis, Bauchfellentzündung bei Bauchfelldialyse, CAPD-Peritonitis, trübes Dialysat',
    requirements: 'Neue Bauchschmerzen oder trübe Dialyseflüssigkeit bei Peritonealdialyse.',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__truebes_dialysat', 'abdomen__zunehmende_schmerzen', 'abdomen__hart_geblaeht',
      'infekt__fieber_schuettelfrost', 'abdomen__anhaltendes_erbrechen', 'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Dialyseassoziierte Peritonitis', 'Katheterinfektion', 'Sepsis'],
    consequences: ['einer fortschreitenden Bauchfellentzündung, Blutvergiftung, dem Verlust der Peritonealdialysefähigkeit oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Peritonsillar- oder tiefer Halsabszess [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'peritonsillar-tiefer-halsabszess-verdacht-verweigerung',
    name: 'Peritonsillar- oder tiefer Halsabszess',
    name_alt: 'Peritonsillarabszess, Halsabszess, Mandelabszess, Parapharyngealabszess',
    requirements: 'Einseitige Halsschmerzen mit möglicher Kieferklemme, kloßiger Stimme oder Schluckstörung.',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'hno__speichel_nicht_schluckbar', 'hno__kieferklemme', 'hno__kloessige_stimme',
      'hno__zunehmende_gesichtsschwellung', 'pulmo__stridor', 'pulmo__neue_luftnot',
      'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Peritonsillarabszess', 'Tiefer Halsabszess', 'Sepsis'],
    consequences: ['einem Atemwegsverschluss, Ausbreitung der Infektion in den Brustkorb, Blutvergiftung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Plötzlicher Hörverlust [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'ploetzliche-hoerminderung-verweigerung',
    name: 'Plötzlicher Hörverlust',
    name_alt: 'Akute Hörminderung, Hörsturz, plötzliche Schwerhörigkeit, plötzlich schlechter hören',
    requirements: 'Plötzlich vermindertes Hörvermögen unklarer Ursache.',
    application: 'Verweigerung',
    category: 'hno',
    majorSignalIds: [
      'hno__ploetzliche_hoerminderung', 'neuro__gesichtslaehmung', 'neuro__neue_gangunsicherheit',
      'neuro__neue_sprachstoerung', 'neuro__neue_einseitige_schwaeche', 'sehstoerung__neue_doppelbilder',
    ],
    minorSignalIds: [],
    diagnoses: ['Hörsturz', 'Innenohrerkrankung', 'Schlaganfall'],
    consequences: ['bleibendem Hörverlust, anhaltenden Ohrgeräuschen oder neurologischen Schäden bei übersehenem Schlaganfall'],
  },

  // -------------------------------------------------------------------------
  // Nachblutung nach OP [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'postoperative-nachblutung-verweigerung',
    name: 'Nachblutung nach OP',
    name_alt: 'Postoperative Blutung, OP-Nachblutung, blutende Operationswunde, Wundnachblutung',
    requirements: 'Anhaltende oder wiederkehrende Blutung oder wachsender Bluterguss nach einer Operation.',
    application: 'Verweigerung',
    category: 'trauma',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung', 'wunde__rasch_zunehmender_bluterguss', 'wunde__zunehmende_schmerzen',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit', 'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Postoperative Blutung', 'Hämatom', 'Hämorrhagischer Schock'],
    consequences: ['fortschreitendem Blutverlust, Druckschäden durch Blutergüsse, erneuter Operationspflichtigkeit, Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Priapismus [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'priapismus-ischaemieverdacht-verweigerung',
    name: 'Priapismus',
    name_alt: 'Schmerzhafte Dauererektion, anhaltende Erektion, prolongierte Erektion, ischämischer Priapismus',
    requirements: 'Schmerzhafte anhaltende Erektion mit möglicher Durchblutungsstörung.',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__anhaltende_schmerzhafte_erektion', 'uro__anhaltende_oligurie_anurie',
    ],
    minorSignalIds: [],
    diagnoses: ['Ischämischer Priapismus'],
    consequences: ['bleibenden Schwellkörperschäden, dauerhafter Erektionsstörung oder Gewebeverlust'],
  },

  // -------------------------------------------------------------------------
  // Pseudokrupp [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'pseudokrupp-leicht-ohne-ruhestridor-bvo',
    name: 'Pseudokrupp',
    name_alt: 'Kruppanfall, stenosierende Laryngitis, Krupphusten, bellender Husten',
    requirements: 'Typischer bellender Husten ohne pfeifendes Einatmen in Ruhe.',
    application: 'BvO',
    category: 'paediatrie',
    majorSignalIds: [
      'pulmo__stridor_in_ruhe', 'paediatrie__angestrengte_atmung', 'pulmo__zyanose',
      'paediatrie__schlaff_teilnahmslos', 'hno__speichel_nicht_schluckbar', 'paediatrie__trinkschwaeche',
    ],
    minorSignalIds: [
      'paediatrie__wiederkehrender_bellender_husten',
    ],
    diagnoses: ['Pseudokrupp', 'Epiglottitis', 'Fremdkörperaspiration'],
    consequences: ['einer zunehmenden Atemwegsverengung, Sauerstoffmangel oder einer übersehenen schweren Atemwegserkrankung'],
  },

  // -------------------------------------------------------------------------
  // Pseudokrupp mit Ruhestridor [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'pseudokrupp-mit-ruhestridor-verweigerung',
    name: 'Pseudokrupp mit Ruhestridor',
    name_alt: 'Kruppanfall mit Atemnot, Krupp mit Stridor, inspiratorischer Ruhestridor, schwerer Pseudokrupp',
    requirements: 'Pfeifendes Einatmen in Ruhe oder deutlich erschwerte Atmung beim Kruppanfall.',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'pulmo__stridor_in_ruhe', 'paediatrie__angestrengte_atmung', 'pulmo__zyanose',
      'paediatrie__schlaff_teilnahmslos', 'pulmo__atempausen', 'hno__speichel_nicht_schluckbar',
    ],
    minorSignalIds: [],
    diagnoses: ['Schwerer Pseudokrupp', 'Epiglottitis', 'Bakterielle Tracheitis'],
    consequences: ['zunehmendem Atemwegsverschluss, Sauerstoffmangel, Atemstillstand, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Nierenbeckenentzündung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'pyelonephritis-kompliziert-verdacht-verweigerung',
    name: 'Nierenbeckenentzündung',
    name_alt: 'Pyelonephritis, Nierenbeckeninfektion, oberer Harnwegsinfekt, fieberhafter Harnwegsinfekt',
    requirements: 'Fieber und Flankenschmerzen mit ausgeprägten Beschwerden oder möglicher Harnabflussstörung.',
    application: 'Verweigerung',
    category: 'uro',
    majorSignalIds: [
      'uro__starke_flankenschmerzen', 'infekt__fieber_schuettelfrost', 'abdomen__anhaltendes_erbrechen',
      'stoffwechsel__fehlende_trinkfaehigkeit', 'uro__anhaltende_oligurie_anurie', 'kreislauf__neue_probleme',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Pyelonephritis', 'Infizierte Harnabflussstörung', 'Urosepsis'],
    consequences: ['einer Blutvergiftung, Nierenabszessen, bleibenden Nierenschäden, Organversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Ausgedehnte Muskelquetschung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'quetschtrauma-crush-risiko-verweigerung',
    name: 'Ausgedehnte Muskelquetschung',
    name_alt: 'Crush-Trauma, Verschüttungstrauma, Einklemmung, Crushverletzung',
    requirements: 'Längere Einklemmung oder ausgedehnte Quetschung von Muskelgewebe.',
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
    diagnoses: ['Crush-Syndrom/Rhabdomyolyse', 'Kompartmentsyndrom', 'Akutes Nierenversagen'],
    consequences: ['Muskelzerfall, lebensbedrohlichen Kaliumstörungen, Nierenversagen, einer Amputation oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Rasch zunehmende Muskelschwäche [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'muskelschwaeche-rasch-progredient-verweigerung',
    name: 'Rasch zunehmende Muskelschwäche',
    name_alt: 'Progrediente Schwäche, Kraftverlust, aufsteigende Lähmung, Muskelschwäche',
    requirements: 'Rasch nachlassende Muskelkraft, teils mit Schluck- oder Atemproblemen.',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__zunehmende_muskelschwaeche', 'pulmo__neue_luftnot', 'pulmo__langsame_flache_atmung',
      'hno__wiederholtes_verschlucken', 'neuro__neue_sprachstoerung', 'sehstoerung__neue_doppelbilder',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Guillain-Barré-Syndrom', 'Myasthene Krise', 'Elektrolytstörung'],
    consequences: ['fortschreitenden Lähmungen, Verschlucken mit Lungenschädigung, Atemstillstand, bleibenden Nervenschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Reisekrankheit [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'reisekrankheit-abgeklungen-bvo',
    name: 'Reisekrankheit',
    name_alt: 'Kinetose, Seekrankheit, Reiseübelkeit, Fahrtübelkeit',
    requirements: 'Übelkeit während einer Fahrt, die nach Ende der Bewegung abklingt.',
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
    diagnoses: ['Kinetose', 'Vestibuläre Störung', 'Schlaganfall im hinteren Stromgebiet'],
    consequences: ['einem übersehenen Schlaganfall, Flüssigkeitsmangel oder bleibenden Gleichgewichtsstörungen'],
  },

  // -------------------------------------------------------------------------
  // Schlaflosigkeit [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'schlaflosigkeit-ohne-akute-warnzeichen-bvo',
    name: 'Schlaflosigkeit',
    name_alt: 'Insomnie, Schlafstörung, Einschlafstörung, Durchschlafstörung',
    requirements: 'Beschwerden beim Einschlafen oder Durchschlafen.',
    application: 'BvO',
    category: 'psych',
    majorSignalIds: [
      'psych__schlaflosigkeit_mit_ueberaktivitaet', 'psych__halluzinationen', 'psych__suizidgedanken',
      'psych__schwere_erregung', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [
      'psych__anhaltende_schlafstoerungen',
    ],
    diagnoses: ['Insomnie', 'Depressive Episode', 'Manische Episode'],
    consequences: ['anhaltender Erschöpfung, Konzentrationsstörungen, Unfallgefahr oder verzögerter Erkennung einer psychischen Erkrankung'],
  },

  // -------------------------------------------------------------------------
  // Schmerzhaft gerötetes Auge [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'schmerzhaft-geroetetes-auge-verweigerung',
    name: 'Schmerzhaft gerötetes Auge',
    name_alt: 'Rotes Auge, Augenschmerz, schmerzhaftes rotes Auge, Augenrötung mit Schmerzen',
    requirements: 'Gerötetes, schmerzendes Auge, teils mit Lichtscheu oder schlechterem Sehen.',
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
    diagnoses: ['Glaukomanfall', 'Keratitis', 'Uveitis'],
    consequences: ['einem übersehenen Glaukomanfall, Hornhaut- oder Sehnervschäden, bleibendem Sehverlust oder Erblindung'],
  },

  // -------------------------------------------------------------------------
  // Herzschrittmacherstörung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'schrittmacherstoerung-mit-beschwerden-verweigerung',
    name: 'Herzschrittmacherstörung',
    name_alt: 'Schrittmacherfehlfunktion, Schrittmacherdefekt, HSM-Störung, Schrittmacherausfall',
    requirements: 'Schwindel, Synkope oder langsamer Puls bei möglicher Schrittmacherfehlfunktion.',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'kreislauf__langsamer_herzschlag_mit_beschwerden', 'neuro__neue_bewusstlosigkeit',
      'kreislauf__neue_probleme', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot', 'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Schrittmacherfehlfunktion', 'Hochgradiger AV-Block'],
    consequences: ['erneuten Ohnmachten, Sturzverletzungen, unzureichender Organversorgung, Herzstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Schwangerschaftsübelkeit [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'schwangerschaftsuebelkeit-ohne-dehydratation-bvo',
    name: 'Schwangerschaftsübelkeit',
    name_alt: 'Emesis gravidarum, Morgenübelkeit, Erbrechen in der Schwangerschaft, Übelkeit in der Schwangerschaft',
    requirements: 'Schwangerschaftsbedingte Übelkeit bei erhaltener Trinkfähigkeit.',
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
    diagnoses: ['Hyperemesis gravidarum', 'Extrauteringravidität', 'Gastroenteritis'],
    consequences: ['zunehmendem Flüssigkeitsmangel, Elektrolytstörungen oder einer übersehenen Schwangerschaftskomplikation'],
  },

  // -------------------------------------------------------------------------
  // Schwere Austrocknung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'schwere-exsikkose-fehlende-trinkfaehigkeit-verweigerung',
    name: 'Schwere Austrocknung',
    name_alt: 'Schwere Exsikkose, schwere Dehydratation, ausgeprägter Flüssigkeitsmangel, fehlende Trinkfähigkeit',
    requirements: 'Ausgeprägter Flüssigkeitsmangel mit Kreislaufbeschwerden, geringer Urinmenge oder fehlender Trinkfähigkeit.',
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
    diagnoses: ['Exsikkose', 'Akutes Nierenversagen', 'Elektrolytstörung'],
    consequences: ['Kreislaufversagen, akutem Nierenversagen, lebensbedrohlichen Elektrolytstörungen, bleibenden Organschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Spannungskopfschmerz [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'spannungskopfschmerz-bekannt-bvo',
    name: 'Spannungskopfschmerz',
    name_alt: 'Kopfschmerz vom Spannungstyp, Spannungskopfweh, drückender Kopfschmerz, beidseitiger Druckkopfschmerz',
    requirements: 'Drückender Kopfschmerz im vertrauten Muster.',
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
    diagnoses: ['Spannungskopfschmerz', 'Subarachnoidalblutung', 'Meningitis'],
    consequences: ['anhaltenden Schmerzen, Alltagsbeeinträchtigung oder verzögerter Erkennung einer anderen Kopfschmerzursache'],
  },

  // -------------------------------------------------------------------------
  // Spontanpneumothorax [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'spontanpneumothorax-verdacht-verweigerung',
    name: 'Spontanpneumothorax',
    name_alt: 'Nichttraumatischer Pneumothorax, spontaner Lungenkollaps, Spontanpneu, Pneumothorax ohne Trauma',
    requirements: 'Plötzlich einseitiger Brustschmerz oder Atemnot ohne vorausgehende Verletzung.',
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
    diagnoses: ['Pneumothorax', 'Spannungspneumothorax', 'Lungenembolie'],
    consequences: ['zunehmendem Lungenkollaps, Spannungspneumothorax, Atem-/Kreislaufstillstand, bleibenden Organschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Brustbeschwerden beim Stillen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'stillassoziierte-brustbeschwerden-mastitis-leicht-bvo',
    name: 'Brustbeschwerden beim Stillen',
    name_alt: 'Milchstau, Mastitis puerperalis, Brustentzündung in der Stillzeit, Stillbeschwerden',
    requirements: 'Örtlich begrenzte Schmerzen oder Verhärtung der Brust während der Stillzeit.',
    application: 'BvO',
    category: 'gyn',
    majorSignalIds: [
      'gyn__starke_brustdruesenschmerzen', 'haut__rasch_ausbreitende_roetung', 'infekt__fieber_schuettelfrost',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'gyn__anhaltende_stillbeschwerden', 'gyn__anhaltende_brustverhaertung',
    ],
    diagnoses: ['Milchstau', 'Mastitis', 'Mammaabszess'],
    consequences: ['einer fortschreitenden Brustentzündung, Abszessbildung oder Ausbreitung der Infektion'],
  },

  // -------------------------------------------------------------------------
  // Problem mit der Stomaversorgung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'stomaversorgungsproblem-ohne-funktionsstoerung-bvo',
    name: 'Problem mit der Stomaversorgung',
    name_alt: 'Undichter Stomabeutel, Stomaplatte gelöst, undichte Stomaversorgung, Beutelleckage',
    requirements: 'Undichte oder gelöste Versorgung bei weiterhin förderndem Darmstoma.',
    application: 'BvO',
    category: 'gastro',
    majorSignalIds: [
      'stoma__dunkle_blasse_verfaerbung', 'stoma__foerderstopp', 'stoma__starke_blutung',
      'abdomen__zunehmende_schmerzen', 'abdomen__anhaltendes_erbrechen', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'stoma__hautreizung', 'stoma__verminderte_ausscheidung', 'stoma__vermehrte_duennfluessige_ausscheidung',
    ],
    diagnoses: ['Peristomale Dermatitis', 'Stomastenose', 'Darmverschluss'],
    consequences: ['Hautschäden, Flüssigkeitsmangel oder einem übersehenen Darmverschluss'],
  },

  // -------------------------------------------------------------------------
  // Stromunfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'stromunfall-risikomerkmale-verweigerung',
    name: 'Stromunfall',
    name_alt: 'Elektrounfall, Stromschlag, elektrischer Unfall, Körperdurchströmung',
    requirements: 'Körperdurchströmung, etwa bei Hochspannung, Bewusstseinsverlust oder Herzbeschwerden.',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'thorax__schmerzen_druck', 'kreislauf__anhaltendes_herzrasen', 'neuro__neue_bewusstlosigkeit',
      'pulmo__neue_luftnot', 'muskeln__starke_schmerzen_schwellung', 'extremitaet__sensibilitaetsstoerung',
      'uro__dunkelbrauner_urin',
    ],
    minorSignalIds: [],
    diagnoses: ['Herzrhythmusstörung', 'Tiefe elektrische Gewebeschädigung', 'Rhabdomyolyse'],
    consequences: ['lebensbedrohlichen Herzrhythmusstörungen, verborgenen Gewebeschäden, Nierenversagen, bleibenden Nervenschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Stolpersturz [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'sturz-ohne-verletzung-bvo',
    name: 'Stolpersturz',
    name_alt: 'Gestolpert, mechanischer Sturz, Sturz aus dem Stand, Sturz ohne Verletzungszeichen',
    requirements: 'Mechanischer Sturz ohne Kopfaufprall oder erkennbare Verletzungsfolgen.',
    application: 'BvO',
    category: 'trauma',
    majorSignalIds: [
      'extremitaet__belastungsunfaehigkeit', 'extremitaet__zunehmende_schmerzen',
      'neuro__neue_verwirrtheit', 'neuro__neue_bewusstlosigkeit', 'extremitaet__sensibilitaetsstoerung',
    ],
    minorSignalIds: [
      'trauma__anhaltende_leichte_schmerzen',
    ],
    diagnoses: ['Verdeckte Fraktur', 'Weichteilverletzung'],
    consequences: ['einer übersehenen Verletzung, zunehmenden Schmerzen, Folgestürzen oder bleibender Bewegungseinschränkung'],
  },

  // -------------------------------------------------------------------------
  // Kopfprellung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'kopfprellung-bvo',
    name: 'Kopfprellung',
    name_alt: 'Schädelprellung, Schädeltrauma, Kopfverletzung, Kopfstoß, Stoß am Kopf, Beule am Kopf, Sturz auf den Kopf',
    requirements: 'Örtliche Beschwerden nach Kopfstoß. Erbrechen, Erinnerungslücke oder Gerinnungshemmung können auch bei klarem Bewusstsein eine Klinikabklärung erfordern.',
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
    diagnoses: [
      'Schädelprellung',
      'Gehirnerschütterung',
      'Intrakranielle Blutung',
    ],
    consequences: ['einer übersehenen Gehirnerschütterung oder einer verzögert bemerkten Hirnblutung'],
  },

  {
    id: 'kopfprellung-kind-bvo',
    parentId: 'kopfprellung-bvo',
    name: 'Kopfprellung beim Kind',
    name_alt: 'Kopfstoß beim Kind, Beule am Kinderkopf, Kind auf den Kopf gefallen, Schädelprellung beim Kleinkind',
    requirements: 'Stumpfer Kopfstoß beim Kind. Erbrechen und auffälliges Verhalten erfordern eine altersgerechte Beurteilung.',
    majorSignalIds: [
      'kopf__starke_zunehmende_schmerzen',
      'kopf__erbrechen_nach_stoss',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_krampfanfaelle',
      'neuro__fokale_ausfaelle',
      'kopf__klare_fluessigkeit_nase_ohr',
      'paediatrie__auffaelliges_verhalten_nach_kopfstoss',
      'neuro__neue_gangunsicherheit',
    ],
    minorSignalIds: [
      'trauma__druckschmerz_an_prellstelle',
      'neuro__leichte_konzentrationsprobleme',
    ],
    minorSpecialist: 'Kinderarzt',
    diagnoses: [
      'Schädelprellung',
      'Gehirnerschütterung',
      'Intrakranielle Blutung',
    ],
    consequences: ['einer übersehenen Gehirnerschütterung oder Hirnblutung'],
  },

  {
    id: 'kopfplatzwunde-bvo',
    parentId: 'kopfprellung-bvo',
    name: 'Kopfplatzwunde',
    name_alt: 'Platzwunde am Kopf, Kopfhautwunde, Rissquetschwunde am Kopf, KoPlaWu, Stirnplatzwunde',
    requirements: 'Oberflächliche Platzwunde der Kopfhaut oder Stirn nach Anprall. Eine Hirnbeteiligung ist unabhängig von der Wundgröße zu beurteilen.',
    majorSignalIds: [
      'wunde__starke_anhaltende_blutung',
      'kopf__starke_zunehmende_schmerzen',
      'kopf__erbrechen_nach_stoss',
      'neuro__bewusstseinsstoerung',
      'neuro__neue_krampfanfaelle',
      'neuro__fokale_ausfaelle',
      'kopf__klare_fluessigkeit_nase_ohr',
    ],
    minorSignalIds: [
      'wunde__lokale_verschlechterung',
      'wunde__infektsekret',
    ],
    minorSpecialist: 'Chirurgen',
    diagnoses: [
      'Kopfhautverletzung',
      'Gehirnerschütterung',
      'Intrakranielle Blutung',
    ],
    consequences: ['einer Nachblutung, Wundinfektion oder übersehenen Schädel-Hirn-Verletzung'],
  },

  // -------------------------------------------------------------------------
  // Schädel-Hirn-Trauma [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'schaedel-hirn-trauma-verweigerung',
    name: 'Schädel-Hirn-Trauma',
    name_alt: 'Schädeltrauma, Kopfverletzung, Kopftrauma, SHT, Gehirnerschütterung, Commotio cerebri, Sturz auf den Kopf',
    requirements: 'Kopfverletzung mit möglicher Hirnbeteiligung, etwa nach Bewusstlosigkeit oder bei Erinnerungslücke.',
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
    diagnoses: [
      'Gehirnerschütterung',
      'Schädelfraktur',
      'Intrakranielle Blutung',
    ],
    consequences: ['einer übersehenen Hirnblutung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Bindehautblutung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'subkonjunktivale-blutung-atraumatisch-bvo',
    name: 'Bindehautblutung',
    name_alt: 'Hyposphagma, subkonjunktivale Blutung, geplatztes Äderchen im Auge, Einblutung ins Augenweiß',
    requirements: 'Scharf begrenzte, schmerzlose Einblutung am Auge ohne vorausgehende Verletzung.',
    application: 'BvO',
    category: 'augen',
    majorSignalIds: [
      'augen__starke_augenschmerzen', 'sehstoerung__rasche_sehverschlechterung', 'augen__lichtscheu',
    ],
    minorSignalIds: [
      'augen__wiederkehrende_einblutung', 'blutung__wiederkehrende_haut_schleimhautblutungen',
    ],
    diagnoses: ['Hyposphagma', 'Gerinnungsstörung', 'Arterielle Hypertonie'],
    consequences: ['einer übersehenen Gerinnungsstörung oder Blutdruckerkrankung mit wiederkehrenden Blutungen'],
  },

  // -------------------------------------------------------------------------
  // Symptomatische Bradykardie [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'symptomatische-bradykardie-verweigerung',
    name: 'Symptomatische Bradykardie',
    name_alt: 'Bradykardie, langsamer Puls, Bradyarrhythmie, langsamer Herzschlag',
    requirements: 'Langsamer Herzschlag mit Schwindel, Schwäche, Ohnmacht oder Kreislaufbeschwerden.',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'kreislauf__langsamer_herzschlag_mit_beschwerden', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'neuro__neue_verwirrtheit',
    ],
    minorSignalIds: [],
    diagnoses: ['Bradykarde Herzrhythmusstörung', 'Akutes Koronarsyndrom', 'Elektrolytstörung'],
    consequences: ['erneuten Ohnmachten, Sturzverletzungen, unzureichender Hirn-/Herzdurchblutung, Herzstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Ungeklärte Synkope [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'synkope-verweigerung',
    name: 'Ungeklärte Synkope',
    name_alt: 'Ohnmacht unklarer Ursache, Bewusstlosigkeit, plötzlicher Bewusstseinsverlust, erstmalige Synkope',
    requirements: 'Erstmalige Ohnmacht oder ungeklärter Auslöser.',
    application: 'Verweigerung',
    category: 'neuro',
    majorSignalIds: [
      'neuro__neue_bewusstlosigkeit', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'kreislauf__anhaltendes_herzrasen', 'neuro__neue_einseitige_schwaeche', 'neuro__neue_sprachstoerung',
      'neuro__neue_krampfanfaelle', 'kreislauf__neue_probleme',
    ],
    minorSignalIds: [],
    diagnoses: ['Herzrhythmusstörung', 'Strukturelle Herzerkrankung', 'Lungenembolie'],
    consequences: ['erneuten Ohnmachten mit Sturzverletzungen, übersehener Herzerkrankung, Kreislaufstillstand, bleibenden Schäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Synkope [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'synkope-bvo',
    name: 'Synkope',
    name_alt: 'Ohnmacht, Kreislaufkollaps, kurzzeitiger Bewusstseinsverlust, ohnmächtig geworden',
    requirements: 'Kurze Ohnmacht mit plausibler orthostatischer oder vasovagaler Ursache und vollständiger Erholung.',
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
    diagnoses: ['Reflexsynkope', 'Orthostatische Hypotonie', 'Herzrhythmusstörung'],
    consequences: ['erneuten Ohnmachten mit Sturzverletzungen oder einer übersehenen behandlungsbedürftigen Herzrhythmusstörung'],
  },

  {
    id: 'synkope-bvo-orthostatisch',
    parentId: 'synkope-bvo',
    name: 'Orthostatische Synkope',
    name_alt: 'Orthostatischer Kollaps, Ohnmacht beim Aufstehen, orthostatische Ohnmacht, Kreislaufkollaps beim Aufstehen',
    requirements: 'Kurze Ohnmacht nach dem Aufrichten oder beim Stehen.',
    majorSignalIds: [
      'neuro__neue_bewusstlosigkeit', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'kreislauf__anhaltendes_herzrasen', 'neuro__neue_einseitige_schwaeche', 'neuro__neue_sprachstoerung',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'neuro__leichter_lageschwindel',
    ],
    diagnoses: ['Orthostatische Hypotonie', 'Dehydratation', 'Medikamentös bedingte Hypotonie'],
    consequences: ['erneuten Blutdruckabfällen, Sturzverletzungen oder übersehenem Flüssigkeitsmangel/Blutverlust'],
  },

  {
    id: 'synkope-bvo-vasovagal',
    parentId: 'synkope-bvo',
    name: 'Vasovagale Synkope',
    name_alt: 'Reflexsynkope, vasovagaler Kollaps, reflektorische Ohnmacht, vasovagale Ohnmacht',
    requirements: 'Ohnmacht mit typischem Auslöser und Vorboten, gefolgt von rascher Erholung.',
    majorSignalIds: [
      'neuro__neue_bewusstlosigkeit', 'thorax__schmerzen_druck', 'pulmo__neue_luftnot',
      'kreislauf__anhaltendes_herzrasen', 'neuro__neue_einseitige_schwaeche', 'neuro__neue_sprachstoerung',
      'kreislauf__neue_probleme',
    ],
    minorSignalIds: [
      'neuro__leichter_wiederkehrender_schwindel',
    ],
    diagnoses: ['Vasovagale Synkope', 'Herzrhythmusstörung'],
    consequences: ['erneuten Ohnmachten, Sturzverletzungen oder verzögerter Erkennung einer anderen Kreislaufursache'],
  },

  // -------------------------------------------------------------------------
  // Tauchunfall [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'tauchunfall-dekompressionsverdacht-verweigerung',
    name: 'Tauchunfall',
    name_alt: 'Dekompressionsunfall, Dekompressionskrankheit, Taucherkrankheit, Caissonkrankheit',
    requirements: 'Atemnot, neurologische Auffälligkeiten oder ungewöhnliche Schmerzen nach einem Tauchgang.',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'gelenk__anhaltende_schmerzen', 'extremitaet__sensibilitaetsstoerung',
      'neuro__zunehmende_muskelschwaeche', 'neuro__neue_gangunsicherheit', 'pulmo__neue_luftnot',
      'thorax__schmerzen_druck', 'haut__marmorierung', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Dekompressionskrankheit', 'Arterielle Gasembolie', 'Lungenbarotrauma'],
    consequences: ['bleibenden Nerven-/Rückenmarksschäden, Lähmungen, Atem-/Kreislaufversagen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Brustschmerz ohne Trauma [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'thoraxschmerz-nicht-traumatisch-schwer-verweigerung',
    name: 'Brustschmerz ohne Trauma',
    name_alt: 'Thoraxschmerz, Brustkorbschmerz, Brustenge, Brustdruck',
    requirements: '',
    application: 'Verweigerung',
    category: 'kreislauf',
    majorSignalIds: [
      'thorax__schmerzen_druck', 'pulmo__neue_luftnot', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit', 'kreislauf__anhaltendes_herzrasen', 'neuro__neue_einseitige_schwaeche',
    ],
    minorSignalIds: [],
    diagnoses: ['Akutes Koronarsyndrom', 'Akutes Aortensyndrom', 'Lungenembolie'],
    consequences: ['übersehenem Herzinfarkt/Gefäßeinriss, Herzrhythmusstörungen, Kreislaufstillstand, bleibenden Organschäden oder dem Tod'],
  },

  {
    id: 'aortensyndrom-verdacht-verweigerung',
    parentId: 'thoraxschmerz-nicht-traumatisch-schwer-verweigerung',
    name: 'Akutes Aortensyndrom',
    name_alt: 'Aortendissektion, Aorteneinriss, intramurales Aortenhämatom, AAS',
    requirements: 'Verdacht bei abrupten starken Brust- oder Rückenschmerzen, teils mit neurologischen Ausfällen.',
    majorSignalIds: [
      'thorax__schmerzen_druck', 'ruecken__starke_schmerzen', 'abdomen__zunehmende_schmerzen',
      'neuro__neue_einseitige_schwaeche', 'neuro__neue_sprachstoerung', 'extremitaet__kalte_extremitaet',
      'kreislauf__neue_probleme', 'neuro__neue_bewusstlosigkeit',
    ],
    minorSignalIds: [],
    diagnoses: ['Aortendissektion', 'Aortenruptur', 'Akutes Koronarsyndrom'],
    consequences: ['einem Riss der Hauptschlagader, innerem Verbluten, Schlaganfall, Organversagen oder dem Tod'],
  },

  {
    id: 'koronares-syndrom-verdacht-verweigerung',
    parentId: 'thoraxschmerz-nicht-traumatisch-schwer-verweigerung',
    name: 'Akutes Koronarsyndrom',
    name_alt: 'ACS, Herzinfarkt, Myokardinfarkt, instabile Angina pectoris',
    requirements: 'Verdacht auf akute Minderdurchblutung des Herzmuskels, auch bei atypischen oder abgeklungenen Beschwerden.',
    majorSignalIds: [
      'thorax__schmerzen_druck', 'pulmo__neue_luftnot', 'kreislauf__neue_probleme',
      'kreislauf__anhaltendes_herzrasen', 'neuro__neue_bewusstlosigkeit', 'intox__uebelkeit_erbrechen',
    ],
    minorSignalIds: [],
    diagnoses: ['Myokardinfarkt', 'Instabile Angina pectoris', 'Herzrhythmusstörung'],
    consequences: ['fortschreitendem Herzmuskelschaden, lebensbedrohlichen Herzrhythmusstörungen, Herzversagen, Kreislaufstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Brustkorbprellung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'brustkorbprellung-bvo',
    name: 'Brustkorbprellung',
    name_alt: 'Thoraxprellung, Rippenprellung, Brustwandprellung, Thoraxverletzung, stumpfes Thoraxtrauma, Stoß gegen die Rippen, Thoraxtrauma',
    requirements: 'Örtlicher Schmerz an der Brustwand nach Stoß oder Sturz.',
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
    diagnoses: [
      'Brustwandprellung',
      'Rippenfraktur',
      'Pneumothorax',
    ],
    consequences: ['einer unbemerkten Rippenfraktur, einem Lungenkollaps oder einer Lungenentzündung bei schmerzbedingter Schonatmung'],
  },

  // -------------------------------------------------------------------------
  // Thoraxverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'thoraxtrauma-verweigerung',
    name: 'Thoraxverletzung',
    name_alt: 'Thoraxtrauma, Brustkorbverletzung, Rippenverletzung, Rippenbruch, Rippenfraktur, Brustbeinverletzung, Sternumfraktur',
    requirements: 'Stumpfe Gewalteinwirkung auf den Brustkorb mit möglicher Rippen- oder Lungenverletzung.',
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
    diagnoses: [
      'Rippenfraktur',
      'Pneumothorax',
      'Hämatothorax',
      'Lungenkontusion',
    ],
    consequences: ['einer unbemerkten Lungenverletzung, einer Blutung im Brustkorb, Atem- oder Kreislaufversagen'],
  },

  // -------------------------------------------------------------------------
  // Tiefe Venenthrombose [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'tiefe-venenthrombose-verdacht-verweigerung',
    name: 'Tiefe Venenthrombose',
    name_alt: 'TVT, Phlebothrombose, tiefe Beinvenenthrombose, Beinvenengerinnsel',
    requirements: 'Verdacht bei neuer einseitiger schmerzhafter Beinschwellung.',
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
    diagnoses: ['Tiefe Venenthrombose', 'Lungenembolie'],
    consequences: ['Lungenembolie, bleibender Beinschwellung/Hautschädigung, schwerer Durchblutungsstörung des Beins oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Trachealkanülenproblem [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'trachealkanuelenkomplikation-verweigerung',
    name: 'Trachealkanülenproblem',
    name_alt: 'Trachealkanülenkomplikation, verstopfte Trachealkanüle, Kanülendislokation, Tracheostomablutung',
    requirements: 'Die Kanüle ist verrutscht, verlegt oder von einer relevanten Blutung betroffen.',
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
    diagnoses: ['Trachealkanülenverlegung', 'Trachealkanülendislokation', 'Tracheale Blutung'],
    consequences: ['Atemwegsverschluss, Erstickung, massiver Blutung, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Trigeminusneuralgie [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'trigeminusneuralgie-bekannt-bvo',
    name: 'Trigeminusneuralgie',
    name_alt: 'Trigeminusschmerz, Nervenschmerz im Gesicht, Tic douloureux, Gesichtsschmerzattacke',
    requirements: 'Kurze einschießende Gesichtsschmerzen im vertrauten Muster.',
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
    diagnoses: ['Trigeminusneuralgie', 'Herpes zoster', 'Pulpitis'],
    consequences: ['anhaltenden Schmerzen, Flüssigkeitsmangel oder verzögerter Erkennung einer anderen Ursache der Gesichtsschmerzen'],
  },

  // -------------------------------------------------------------------------
  // Trinkschwäche beim Säugling [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'trinkschwaeche-junger-saeugling-verweigerung',
    name: 'Trinkschwäche beim Säugling',
    name_alt: 'Trinkverweigerung, trinkschwaches Baby, Säugling trinkt schlecht, verminderte Trinkmenge',
    requirements: 'Ein junger Säugling trinkt deutlich weniger als üblich.',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'paediatrie__trinkschwaeche', 'paediatrie__wenige_nasse_windeln', 'paediatrie__schlaff_teilnahmslos',
      'infekt__fieber_schuettelfrost', 'temperatur__auffaellig_kalte_haut', 'paediatrie__angestrengte_atmung',
      'pulmo__atempausen', 'abdomen__gruenes_erbrechen',
    ],
    minorSignalIds: [],
    diagnoses: ['Schwere Infektion/Sepsis', 'Dehydratation', 'Hypoglykämie'],
    consequences: ['schwerer Austrocknung, Unterzuckerung, einer übersehenen Infektion, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Muskelschmerz nach Belastung [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'muskelschmerz-ueberlastung-leicht-bvo',
    name: 'Muskelschmerz nach Belastung',
    name_alt: 'Muskelkater, Überlastungsschmerz, belastungsbedingte Myalgie, Muskelschmerzen nach Sport',
    requirements: 'Örtliche Muskelschmerzen nach ungewohnter Belastung.',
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
    diagnoses: ['Muskelüberlastung', 'Muskelverletzung', 'Rhabdomyolyse'],
    consequences: ['einer übersehenen Muskelverletzung, anhaltender Funktionseinschränkung oder Nierenschäden bei Muskelzerfall'],
  },

  // -------------------------------------------------------------------------
  // Atempause oder Zyanose beim Säugling [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'apnoe-zyanoseereignis-saeugling-verweigerung',
    name: 'Atempause oder Zyanose beim Säugling',
    name_alt: 'Apnoe beim Säugling, Baby läuft blau an, Säuglingsapnoe, Atempause beim Baby',
    requirements: 'Berichtete Atempause oder Blaufärbung ohne geklärte Ursache, auch bei inzwischen erholtem Säugling.',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'pulmo__atempausen', 'pulmo__zyanose', 'paediatrie__schlaff_teilnahmslos',
      'neuro__zunehmende_schlaefrigkeit', 'neuro__neue_krampfanfaelle', 'paediatrie__trinkschwaeche',
    ],
    minorSignalIds: [],
    diagnoses: ['Apnoe unklarer Ursache', 'Schwere Infektion', 'Krampfanfall'],
    consequences: ['erneuten Atemstillständen, Sauerstoffmangel, bleibenden Hirnschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Unterkühlung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'unterkuehlung-verweigerung',
    name: 'Unterkühlung',
    name_alt: 'Hypothermie, Auskühlung, Kälteexposition, Kälteunfall',
    requirements: 'Abgesunkene Körperkerntemperatur unter 35 °C oder entsprechender Verdacht.',
    application: 'Verweigerung',
    category: 'umwelt',
    majorSignalIds: [
      'neuro__bewusstseinsstoerung',
      'neuro__neue_gangunsicherheit',
      'pulmo__langsame_flache_atmung',
      'temperatur__nachlassendes_kaeltezittern',
    ],
    minorSignalIds: [],
    diagnoses: ['Unterkühlung', 'Herzrhythmusstörung', 'Hypoglykämie'],
    consequences: ['weiterer Auskühlung, lebensbedrohlichen Herzrhythmusstörungen, Atem-/Kreislaufstillstand oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Starke vaginale Blutung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'vaginale-blutung-schwer-verweigerung',
    name: 'Starke vaginale Blutung',
    name_alt: 'Starke Scheidenblutung, vaginale Hämorrhagie, gynäkologische Blutung, Blutabgang vaginal',
    requirements: '',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__starke_vaginale_blutung', 'abdomen__zunehmende_schmerzen', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit', 'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Akute uterine Blutung', 'Fehlgeburt', 'Extrauteringravidität'],
    consequences: ['starkem Blutverlust, Kreislaufversagen, bleibenden Organschäden oder dem Tod'],
  },

  {
    id: 'postpartale-blutung-verweigerung',
    parentId: 'vaginale-blutung-schwer-verweigerung',
    name: 'Blutung nach der Geburt',
    name_alt: 'Postpartale Blutung, postpartale Hämorrhagie, PPH, Nachgeburtsblutung',
    requirements: 'Starke oder erneut zunehmende Blutung nach der Geburt.',
    majorSignalIds: [
      'gyn__starke_vaginale_blutung', 'gyn__grosse_blutklumpen_wochenfluss', 'kreislauf__neue_probleme',
      'neuro__neue_bewusstlosigkeit', 'pulmo__neue_luftnot', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Uterusatonie', 'Plazentaretention', 'Geburtsverletzung'],
    consequences: ['massivem Blutverlust, Gerinnungsstörungen, Organversagen, notwendiger Gebärmutterentfernung oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Druck durch einen Verband [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'verbanddruck-vollstaendig-behoben-bvo',
    name: 'Druck durch einen Verband',
    name_alt: 'Druckverband zu eng, einschnürender Verband, Verbanddruck, Verband drückt',
    requirements: 'Druckbeschwerden an einem Weichteilverband, die sich nach Korrektur zurückgebildet haben.',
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
    diagnoses: ['Druckbedingte Nervenkompression', 'Durchblutungsstörung', 'Kompartmentsyndrom'],
    consequences: ['erneuten Druckschäden, Durchblutungsstörungen oder bleibenden Nerven-/Muskelschäden'],
  },

  // -------------------------------------------------------------------------
  // Vorzeitiger Blasensprung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'vorzeitiger-blasensprung-verdacht-verweigerung',
    name: 'Vorzeitiger Blasensprung',
    name_alt: 'Fruchtwasserabgang, Blasensprung vor Wehenbeginn, Fruchtwasserverlust, vorzeitiger Fruchtblasensprung',
    requirements: 'Wässriger Flüssigkeitsabgang aus der Scheide vor Wehenbeginn.',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__fruchtwasserabgang', 'gyn__auffaelliges_fruchtwasser', 'infekt__fieber_schuettelfrost',
      'gyn__vaginale_blutung', 'gyn__verminderte_kindsbewegungen', 'gyn__regelmaessige_schmerzhafte_wehen',
      'gyn__sichtbare_nabelschnur', 'gyn__starke_anhaltende_unterbauchschmerzen',
    ],
    minorSignalIds: [],
    diagnoses: ['Vorzeitiger Blasensprung', 'Chorioamnionitis', 'Nabelschnurvorfall'],
    consequences: ['aufsteigenden Infektionen, Nabelschnurkompression, kindlichem Sauerstoffmangel, bleibenden Schäden oder dem Tod des Kindes'],
  },

  // -------------------------------------------------------------------------
  // Gefährlicher Fremdkörper verschluckt [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'hochrisikofremdkoerper-verschluckt-verweigerung',
    name: 'Gefährlicher Fremdkörper verschluckt',
    name_alt: 'Fremdkörperingestion, Knopfzelle verschluckt, Magnete verschluckt, spitzen Gegenstand verschluckt',
    requirements: 'Knopfzelle, mehrere Magnete, Magnet mit Metall oder spitzer Gegenstand. Zeitkritisch auch bei Beschwerdefreiheit.',
    application: 'Verweigerung',
    category: 'paediatrie',
    majorSignalIds: [
      'hno__speichel_nicht_schluckbar', 'thorax__schmerzen_druck', 'abdomen__zunehmende_schmerzen',
      'abdomen__blutiges_erbrechen', 'abdomen__teerstuhl', 'pulmo__neue_luftnot',
      'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [],
    diagnoses: ['Fremdkörperimpaktion', 'Speiseröhren-/Darmverletzung', 'Verätzung durch Knopfzelle'],
    consequences: ['Speiseröhren-/Darmdurchbruch, lebensbedrohlichen Blutungen, Fistelbildung, schweren Infektionen oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Vorzeitige Wehen [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'vorzeitige-wehen-verweigerung',
    name: 'Vorzeitige Wehen',
    name_alt: 'Frühwehen, vorzeitige Wehentätigkeit, Frühgeburtsbestrebungen, Wehen vor 37+0 SSW',
    requirements: 'Regelmäßige schmerzhafte Wehen vor 37 vollendeten Schwangerschaftswochen.',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'gyn__regelmaessige_schmerzhafte_wehen', 'gyn__fruchtwasserabgang', 'gyn__vaginale_blutung',
      'gyn__verminderte_kindsbewegungen', 'gyn__pressdrang', 'infekt__fieber_schuettelfrost',
      'gyn__starke_anhaltende_unterbauchschmerzen',
    ],
    minorSignalIds: [],
    diagnoses: ['Vorzeitige Wehentätigkeit', 'Drohende Frühgeburt', 'Chorioamnionitis'],
    consequences: ['einer Frühgeburt, kindlicher Atemnot, Infektionen, bleibenden Entwicklungsstörungen oder dem Tod des Kindes'],
  },

  // -------------------------------------------------------------------------
  // Wirbelsäulenverletzung [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'wirbelsaeulentrauma-risikomerkmale-verweigerung',
    name: 'Wirbelsäulenverletzung',
    name_alt: 'Wirbelsäulentrauma, HWS-Trauma, BWS-Trauma, LWS-Trauma',
    requirements: 'Verdacht nach Unfall, etwa bei mittigen Rückenschmerzen oder neurologischen Ausfällen.',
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
    diagnoses: ['Wirbelsäulenfraktur', 'Rückenmarkverletzung', 'Cauda-equina-Syndrom'],
    consequences: ['instabilen Wirbelsäulenverletzungen, bleibenden Lähmungen, Blasen-/Darmstörungen oder Atemversagen'],
  },

  // -------------------------------------------------------------------------
  // Kreuzschmerzen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'kreuzschmerz-bvo',
    name: 'Kreuzschmerzen',
    name_alt: 'Rückenschmerzen, Lumbago, Lumbalgie, Hexenschuss, LWS-Syndrom',
    requirements: 'Schmerzen im unteren Rücken ohne vorangegangene Verletzung.',
    application: 'BvO',
    category: 'neuro',
    majorSignalIds: [
      'neuro__taubheit_schritt',
      'neuro__blasen_darmstoerung',
      'neuro__neue_beinlaehmung',
    ],
    minorSignalIds: ['ruecken__anhaltender_kreuzschmerz'],
    diagnoses: [
      'Akuter Kreuzschmerz',
      'Bandscheibenvorfall',
      'Cauda-equina-Syndrom',
    ],
    consequences: ['einer übersehenen Nervenkompression mit Lähmungen oder bleibender Blasen- und Darmstörung'],
  },

  // -------------------------------------------------------------------------
  // Wochenbettinfektion [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'wochenbettinfektion-verdacht-verweigerung',
    name: 'Wochenbettinfektion',
    name_alt: 'Puerperalinfektion, Kindbettfieber, Wochenbettfieber, postpartale Endometritis',
    requirements: 'Fieber nach der Geburt mit Unterbauchschmerzen, übel riechendem Wochenfluss oder schwerem Krankheitsgefühl.',
    application: 'Verweigerung',
    category: 'gyn',
    majorSignalIds: [
      'infekt__fieber_schuettelfrost', 'gyn__uebel_riechender_wochenfluss', 'abdomen__zunehmende_schmerzen',
      'gyn__starke_vaginale_blutung', 'kreislauf__neue_probleme', 'neuro__neue_verwirrtheit',
      'pulmo__neue_luftnot',
    ],
    minorSignalIds: [],
    diagnoses: ['Endometritis puerperalis', 'Plazentarest', 'Sepsis'],
    consequences: ['einer Blutvergiftung, schweren Gebärmutterinfektion, bleibenden Organschäden oder dem Tod'],
  },

  // -------------------------------------------------------------------------
  // Äußere Störung der Wunddrainage [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'wunddrainage-aeusseres-problem-vollstaendig-behoben-bvo',
    name: 'Äußere Störung der Wunddrainage',
    name_alt: 'Redon-Drainage, Redondrainage, Drainageschlauch, Sogverlust der Wunddrainage',
    requirements: 'Äußere Störung einer postoperativen Wunddrainage mit wiederhergestellter Funktion.',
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
    diagnoses: [
      'Drainagefunktionsstörung',
      'Postoperatives Serom',
      'Wundinfektion',
    ],
    consequences: [
      'erneuten Flüssigkeitsansammlungen, Wundinfektionen oder verzögerter Wundheilung',
    ],
  },

  // -------------------------------------------------------------------------
  // Wunddrainagekomplikation [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'wunddrainage-komplikation-verweigerung',
    name: 'Wunddrainagekomplikation',
    name_alt: 'Redon-Komplikation, Drainagedislokation, undichte Wunddrainage, verstopfte Redondrainage',
    requirements: 'Postoperative Wunddrainage mit anhaltender Störung, Lageveränderung, Blutung oder Infektverdacht.',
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
    diagnoses: [
      'Postoperatives Serom',
      'Postoperative Nachblutung',
      'Wundinfektion',
    ],
    consequences: [
      'Flüssigkeitsansammlungen, Abszessen, fortschreitendem Blutverlust oder erneuter Operationsbedürftigkeit',
    ],
  },

  // -------------------------------------------------------------------------
  // Technische Störung am VAC-Verband [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'unterdruck-wundtherapie-technisches-problem-vollstaendig-behoben-bvo',
    name: 'Technische Störung am VAC-Verband',
    name_alt: 'Unterdruck-Wundtherapie, Vakuumverband, NPWT, VAC-Alarm',
    requirements: 'Technisches Problem am äußeren Unterdruckverband behoben, verordneter Unterdruck wiederhergestellt.',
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
    diagnoses: [
      'Technische Störung der Unterdruck-Wundtherapie',
      'Wundheilungsstörung',
      'Wundinfektion',
    ],
    consequences: [
      'verzögerter Wundheilung, Hautschäden, Wundinfektionen oder zusätzlichen Eingriffen',
    ],
  },

  // -------------------------------------------------------------------------
  // Komplikation am VAC-Verband [Verweigerung]
  // -------------------------------------------------------------------------

  {
    id: 'unterdruck-wundtherapie-komplikation-verweigerung',
    name: 'Komplikation am VAC-Verband',
    name_alt: 'Unterdruck-Wundtherapie, Vakuumverband, NPWT-Störung, VAC-Pumpenausfall',
    requirements: 'Anhaltender Ausfall der Unterdruck-Wundtherapie oder Verdacht auf Blutung oder Infektion an der Wunde.',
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
    diagnoses: [
      'Wundinfektion',
      'Wundblutung',
      'Wundheilungsstörung',
    ],
    consequences: [
      'fortschreitenden Wundinfektionen, Blutverlust, Gewebeschäden oder erneuter Operationsbedürftigkeit',
    ],
  },

  // -------------------------------------------------------------------------
  // Zahnschmerzen [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'zahnschmerzen-ohne-ausbreitungszeichen-bvo',
    name: 'Zahnschmerzen',
    name_alt: 'Zahnweh, Zahnschmerz, Odontalgie, schmerzender Zahn',
    requirements: 'Örtlich begrenzter Schmerz an einem Zahn.',
    application: 'BvO',
    category: 'hno',
    majorSignalIds: [
      'hno__zunehmende_gesichtsschwellung', 'hno__kieferklemme', 'hno__speichel_nicht_schluckbar',
      'pulmo__neue_luftnot', 'infekt__fieber_schuettelfrost',
    ],
    minorSignalIds: [
      'hno__anhaltende_mundschmerzen',
    ],
    diagnoses: ['Pulpitis', 'Apikale Entzündung', 'Odontogener Abszess'],
    consequences: ['fortschreitender Zahnentzündung, Abszessbildung, Zahnverlust oder Ausbreitung der Infektion in den Kiefer-/Halsbereich'],
  },

  // -------------------------------------------------------------------------
  // Zeckenstich [BvO]
  // -------------------------------------------------------------------------

  {
    id: 'zeckenstich-entfernt-ohne-allgemeinsymptome-bvo',
    name: 'Zeckenstich',
    name_alt: 'Zeckenbiss, Zecke entfernt, Holzbock, Zeckenstichstelle',
    requirements: 'Stichstelle nach Entfernung einer Zecke.',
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
    diagnoses: ['Lyme-Borreliose', 'FSME'],
    consequences: ['einer unerkannten Borreliose mit Gelenk-/Nervenschäden oder einer Hirnhaut-/Gehirnentzündung durch FSME'],
  },

]

// ---------------------------------------------------------------------------
// Öffentliche Schnittstelle: flache Listen ohne Datenduplikation.
// filter erhält die Reihenfolge und die Referenzen auf die Originalobjekte.
// ---------------------------------------------------------------------------

export const DATA_Scenarios: readonly RedflagScenario[] = SCENARIO_ENTRIES.filter(
  (entry): entry is RedflagScenario => !('parentId' in entry),
)

export const DATA_Subscenarios: readonly RedflagSubscenario[] = SCENARIO_ENTRIES.filter(
  (entry): entry is RedflagSubscenario => 'parentId' in entry,
)

/** Ein gemeinsamer Einstiegspunkt, ohne die Listen zu duplizieren. */
export const DATA_Redflags: RedflagCatalog = {
  signals: DATA_Signals,
  scenarios: DATA_Scenarios,
  subscenarios: DATA_Subscenarios,
}
