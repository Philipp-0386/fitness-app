import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';

import { isAuthenticated } from '@/shared/auth/session';

const listClass = 'flex list-disc flex-col gap-2 pl-5';
const cardListClass =
  'flex list-disc flex-col gap-2 rounded-card bg-surface py-3 pr-4 pl-8';

function ExternalLink({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children ?? href}
    </a>
  );
}

export default async function PrivacyPolicy() {
  const loggedIn = await isAuthenticated();
  const locale = await getLocale();
  const tNav = await getTranslations('nav');

  return (
    <main className="mx-auto flex w-full max-w-app flex-1 flex-col px-4 pb-8 lg:max-w-3xl">
      <header className="flex h-14 items-center">
        <Link
          href={loggedIn ? '/dashboard' : '/'}
          className="-ml-2 flex min-h-tap items-center gap-0.5 pr-2 font-semibold text-text-secondary hover:text-text-primary"
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
          {loggedIn ? tNav('today') : tNav('home')}
        </Link>
      </header>

      <article
        lang="de"
        className="flex flex-col gap-3 pt-6 text-text-secondary wrap-anywhere [&_a]:text-text-primary [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-5 [&_h2]:scroll-mt-6 [&_h2]:text-title [&_h2]:text-text-primary [&_h3]:mt-1 [&_h3]:font-semibold [&_h3]:text-text-primary [&_strong]:font-semibold [&_strong]:text-text-primary"
      >
        {locale !== 'de' && (
          <aside
            lang="en"
            className="rounded-card bg-surface px-4 py-3 text-meta"
            aria-label="Language notice"
          >
            <p>
              <strong>Note:</strong> This privacy policy is only available in German. If
              you have questions about how your data is processed, or want to access,
              correct or delete it, contact me at{' '}
              <a href="mailto:kontakt@ringelkamp.dev">kontakt@ringelkamp.dev</a>. A
              translation tool can give you a rough English version, but only the German
              text below is binding.
            </p>
          </aside>
        )}

        <h1 className="pt-6 pb-2 text-display text-text-primary">Datenschutzerklärung</h1>

        <h2 id="m4158">Präambel</h2>
        <p>
          Mit der folgenden Datenschutzerklärung möchte ich Sie darüber aufklären, welche
          Arten Ihrer personenbezogenen Daten (nachfolgend auch kurz als „Daten“
          bezeichnet) ich zu welchen Zwecken und in welchem Umfang im Rahmen der
          Bereitstellung meiner Web-Applikation unter{' '}
          <a href="https://avren.fit">https://avren.fit</a> verarbeite. Die frühere
          Adresse https://fit.ringelkamp.dev leitet dorthin weiter.
        </p>
        <p>
          Bei dieser Web-Applikation handelt es sich um ein privates, nicht-kommerzielles
          Hobbyprojekt. Es gibt keine Werbung, keine kostenpflichtigen Funktionen und
          keine Einnahmen.
        </p>
        <p>Die verwendeten Begriffe sind nicht geschlechtsspezifisch.</p>
        <p>Stand: 13. Dezember 2026</p>

        <h2>Inhaltsübersicht</h2>
        <ul className={cardListClass}>
          <li>
            <a href="#m4158">Präambel</a>
          </li>
          <li>
            <a href="#m3">Verantwortlicher</a>
          </li>
          <li>
            <a href="#mOverview">Übersicht der Verarbeitungen</a>
          </li>
          <li>
            <a href="#m2427">Maßgebliche Rechtsgrundlagen</a>
          </li>
          <li>
            <a href="#m27">Sicherheitsmaßnahmen</a>
          </li>
          <li>
            <a href="#m25">Übermittlung von personenbezogenen Daten</a>
          </li>
          <li>
            <a href="#m24">Internationale Datentransfers</a>
          </li>
          <li>
            <a href="#m12">Allgemeine Informationen zur Datenspeicherung und Löschung</a>
          </li>
          <li>
            <a href="#m10">Rechte der betroffenen Personen</a>
          </li>
          <li>
            <a href="#m225">Bereitstellung des Onlineangebots und Webhosting</a>
          </li>
          <li>
            <a href="#mCloudflare">Domainverwaltung und E-Mail-Weiterleitung</a>
          </li>
          <li>
            <a href="#m134">Einsatz von Cookies</a>
          </li>
          <li>
            <a href="#m367">Registrierung, Anmeldung und Nutzerkonto</a>
          </li>
          <li>
            <a href="#m182">Kontakt- und Anfrageverwaltung</a>
          </li>
          <li>
            <a href="#m15">Änderung und Aktualisierung</a>
          </li>
          <li>
            <a href="#m42">Begriffsdefinitionen</a>
          </li>
        </ul>

        <h2 id="m3">Verantwortlicher</h2>
        <p>Philipp Ringelkamp</p>
        <p>
          E-Mail-Adresse:{' '}
          <a href="mailto:kontakt@ringelkamp.dev">kontakt@ringelkamp.dev</a>
        </p>

        <h2 id="mOverview">Übersicht der Verarbeitungen</h2>
        <p>
          Die nachfolgende Übersicht fasst die Arten der verarbeiteten Daten und die
          Zwecke ihrer Verarbeitung zusammen und verweist auf die betroffenen Personen.
        </p>
        <h3>Arten der verarbeiteten Daten</h3>
        <ul className={listClass}>
          <li>Bestandsdaten.</li>
          <li>Kontaktdaten.</li>
          <li>Inhaltsdaten.</li>
          <li>Meta-, Kommunikations- und Verfahrensdaten.</li>
          <li>Protokolldaten.</li>
        </ul>
        <h3>Kategorien betroffener Personen</h3>
        <ul className={listClass}>
          <li>Nutzer.</li>
          <li>Kommunikationspartner.</li>
        </ul>
        <h3>Zwecke der Verarbeitung</h3>
        <ul className={listClass}>
          <li>
            Erbringung vertraglicher Leistungen und Erfüllung vertraglicher Pflichten.
          </li>
          <li>Kommunikation.</li>
          <li>Sicherheitsmaßnahmen.</li>
          <li>Organisations- und Verwaltungsverfahren.</li>
          <li>Feedback.</li>
          <li>Bereitstellung meines Onlineangebotes und Nutzerfreundlichkeit.</li>
          <li>Informationstechnische Infrastruktur.</li>
        </ul>

        <h2 id="m2427">Maßgebliche Rechtsgrundlagen</h2>
        <p>
          <strong>Maßgebliche Rechtsgrundlagen nach der DSGVO: </strong>Im Folgenden
          erhalten Sie eine Übersicht der Rechtsgrundlagen der DSGVO, auf deren Basis ich
          personenbezogene Daten verarbeite. Bitte nehmen Sie zur Kenntnis, dass neben den
          Regelungen der DSGVO nationale Datenschutzvorgaben in Ihrem bzw. meinem
          Wohnsitzland gelten können. Sollten ferner im Einzelfall speziellere
          Rechtsgrundlagen maßgeblich sein, teile ich Ihnen diese in der
          Datenschutzerklärung mit.
        </p>
        <ul className={listClass}>
          <li>
            <strong>Einwilligung (Art. 6 Abs. 1 S. 1 lit. a) DSGVO):</strong> Die
            betroffene Person hat ihre Einwilligung in die Verarbeitung der sie
            betreffenden personenbezogenen Daten für einen oder mehrere bestimmte Zwecke
            gegeben.
          </li>
          <li>
            <strong>
              Vertragserfüllung und vorvertragliche Anfragen (Art. 6 Abs. 1 S. 1 lit. b)
              DSGVO)
            </strong>{' '}
            - Die Verarbeitung ist für die Erfüllung eines Vertrags, dessen Vertragspartei
            die betroffene Person ist, oder zur Durchführung vorvertraglicher Maßnahmen
            erforderlich, die auf Anfrage der betroffenen Person erfolgen.
          </li>
          <li>
            <strong>Berechtigte Interessen (Art. 6 Abs. 1 S. 1 lit. f) DSGVO)</strong> -
            Die Verarbeitung ist zur Wahrung der berechtigten Interessen des
            Verantwortlichen oder eines Dritten notwendig, vorausgesetzt, dass die
            Interessen, Grundrechte und Grundfreiheiten der betroffenen Person, die den
            Schutz personenbezogener Daten verlangen, nicht überwiegen.
          </li>
        </ul>
        <p>
          <strong>Nationale Datenschutzregelungen in Deutschland: </strong>Zusätzlich zu
          den Datenschutzregelungen der DSGVO gelten nationale Regelungen zum Datenschutz
          in Deutschland. Hierzu gehört insbesondere das Bundesdatenschutzgesetz (BDSG).
          Das BDSG enthält insbesondere Spezialregelungen zum Recht auf Auskunft, zum
          Recht auf Löschung, zum Widerspruchsrecht, zur Verarbeitung besonderer
          Kategorien personenbezogener Daten, zur Verarbeitung für andere Zwecke und zur
          Übermittlung sowie automatisierten Entscheidungsfindung im Einzelfall
          einschließlich Profiling. Ferner können Landesdatenschutzgesetze der einzelnen
          Bundesländer zur Anwendung gelangen.
        </p>

        <h2 id="m27">Sicherheitsmaßnahmen</h2>
        <p>
          Ich treffe nach Maßgabe der gesetzlichen Vorgaben unter Berücksichtigung des
          Stands der Technik, der Implementierungskosten und der Art, des Umfangs, der
          Umstände und der Zwecke der Verarbeitung sowie der unterschiedlichen
          Eintrittswahrscheinlichkeiten und des Ausmaßes der Bedrohung der Rechte und
          Freiheiten natürlicher Personen geeignete technische und organisatorische
          Maßnahmen, um ein dem Risiko angemessenes Schutzniveau zu gewährleisten.
        </p>
        <p>
          Zu den Maßnahmen gehören insbesondere die Sicherung der Vertraulichkeit,
          Integrität und Verfügbarkeit von Daten durch Kontrolle des elektronischen
          Zugangs zu den Daten als auch des sie betreffenden Zugriffs, der Eingabe, der
          Weitergabe, der Sicherung der Verfügbarkeit und ihrer Trennung. Ferner
          berücksichtige ich den Schutz personenbezogener Daten bereits bei der
          Entwicklung bzw. Auswahl von Hardware, Software sowie Verfahren entsprechend dem
          Prinzip des Datenschutzes durch Technikgestaltung und durch
          datenschutzfreundliche Voreinstellungen.
        </p>
        <p>
          Sicherung von Online-Verbindungen durch TLS-/SSL-Verschlüsselungstechnologie
          (HTTPS): Um die Daten der Nutzer, die über meine Online-Dienste übertragen
          werden, vor unerlaubten Zugriffen zu schützen, setze ich auf die
          TLS-/SSL-Verschlüsselungstechnologie. Secure Sockets Layer (SSL) und Transport
          Layer Security (TLS) sind die Eckpfeiler der sicheren Datenübertragung im
          Internet. Diese Technologien verschlüsseln die Informationen, die zwischen der
          Website oder App und dem Browser des Nutzers (oder zwischen zwei Servern)
          übertragen werden, wodurch die Daten vor unbefugtem Zugriff geschützt sind. Wenn
          eine Website durch ein SSL-/TLS-Zertifikat gesichert ist, wird dies durch die
          Anzeige von HTTPS in der URL signalisiert.
        </p>

        <h2 id="m25">Übermittlung von personenbezogenen Daten</h2>
        <p>
          Im Rahmen meiner Verarbeitung von personenbezogenen Daten kommt es vor, dass
          diese an andere Stellen, Unternehmen, rechtlich selbstständige
          Organisationseinheiten oder Personen übermittelt beziehungsweise ihnen gegenüber
          offengelegt werden. Zu den Empfängern dieser Daten gehören mit IT-Aufgaben
          beauftragte Dienstleister. In solchen Fällen beachte ich die gesetzlichen
          Vorgaben und schließe insbesondere entsprechende Verträge bzw. Vereinbarungen,
          die dem Schutz Ihrer Daten dienen, mit den Empfängern Ihrer Daten ab.
        </p>

        <h2 id="m24">Internationale Datentransfers</h2>
        <p>
          Datenverarbeitung in Drittländern: Sofern ich Daten in ein Drittland (d. h.
          außerhalb der Europäischen Union (EU) oder des Europäischen Wirtschaftsraums
          (EWR)) übermittle oder dies im Rahmen der Nutzung von Diensten Dritter geschieht
          (was erkennbar wird anhand der Postadresse des jeweiligen Anbieters oder wenn in
          der Datenschutzerklärung ausdrücklich auf den Datentransfer in Drittländer
          hingewiesen wird), erfolgt dies stets im Einklang mit den gesetzlichen Vorgaben.
        </p>
        <p>
          Für Datenübermittlungen in die USA stütze ich mich vorrangig auf das Data
          Privacy Framework (DPF), welches durch einen Angemessenheitsbeschluss der
          EU-Kommission vom 10.07.2023 als sicherer Rechtsrahmen anerkannt wurde. Soweit
          der jeweilige Anbieter zusätzlich Standardvertragsklauseln der EU-Kommission in
          seinen Auftragsverarbeitungsvertrag einbezieht, dienen diese als weitere
          Absicherung, etwa für den Fall von Änderungen im Rahmen des DPF.
        </p>
        <p>
          Bei den einzelnen Diensteanbietern informiere ich Sie darüber, ob sie nach dem
          DPF zertifiziert sind und ob Standardvertragsklauseln vorliegen. Weitere
          Informationen zum DPF und eine Liste der zertifizierten Unternehmen finden Sie
          auf der Website des US-Handelsministeriums unter{' '}
          <ExternalLink href="https://www.dataprivacyframework.gov/" /> (in englischer
          Sprache).
        </p>
        <p>
          Informationen zu Drittlandtransfers und geltenden Angemessenheitsbeschlüssen
          können Sie dem Informationsangebot der EU-Kommission entnehmen:{' '}
          <ExternalLink href="https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection_en?prefLang=de" />
          .
        </p>

        <h2 id="m12">Allgemeine Informationen zur Datenspeicherung und Löschung</h2>
        <p>
          Ich lösche personenbezogene Daten, die ich verarbeite, gemäß den gesetzlichen
          Bestimmungen, sobald keine rechtlichen Grundlagen für die Verarbeitung mehr
          bestehen. Dies betrifft Fälle, in denen der ursprüngliche Verarbeitungszweck
          entfällt oder die Daten nicht mehr benötigt werden. Ausnahmen von dieser
          Regelung bestehen, wenn gesetzliche Pflichten oder besondere Interessen eine
          längere Aufbewahrung der Daten erfordern, etwa wenn die Speicherung zur
          Rechtsverfolgung oder zum Schutz der Rechte anderer natürlicher oder
          juristischer Personen notwendig ist.
        </p>
        <p>
          Diese Datenschutzerklärung enthält zusätzliche Informationen zur Aufbewahrung
          und Löschung von Daten, die speziell für bestimmte Verarbeitungsprozesse gelten.
        </p>
        <p>
          Bei mehreren Angaben zur Aufbewahrungsdauer oder Löschungsfristen eines Datums
          ist stets die längste Frist maßgeblich. Daten, die nicht mehr für den
          ursprünglich vorgesehenen Zweck, sondern aufgrund gesetzlicher Vorgaben oder
          anderer Gründe aufbewahrt werden, verarbeite ich ausschließlich zu den Gründen,
          die ihre Aufbewahrung rechtfertigen.
        </p>

        <h2 id="m10">Rechte der betroffenen Personen</h2>
        <p>
          Rechte der betroffenen Personen aus der DSGVO: Ihnen stehen als Betroffene nach
          der DSGVO verschiedene Rechte zu, die sich insbesondere aus Art. 15 bis 21 DSGVO
          ergeben:
        </p>
        <ul className={listClass}>
          <li>
            <strong>
              Widerspruchsrecht: Sie haben das Recht, aus Gründen, die sich aus Ihrer
              besonderen Situation ergeben, jederzeit gegen die Verarbeitung der Sie
              betreffenden personenbezogenen Daten, die aufgrund von Art. 6 Abs. 1 lit. e
              oder f DSGVO erfolgt, Widerspruch einzulegen; dies gilt auch für ein auf
              diese Bestimmungen gestütztes Profiling. Werden die Sie betreffenden
              personenbezogenen Daten verarbeitet, um Direktwerbung zu betreiben, haben
              Sie das Recht, jederzeit Widerspruch gegen die Verarbeitung der Sie
              betreffenden personenbezogenen Daten zum Zwecke derartiger Werbung
              einzulegen; dies gilt auch für das Profiling, soweit es mit solcher
              Direktwerbung in Verbindung steht.
            </strong>
          </li>
          <li>
            <strong>Widerrufsrecht bei Einwilligungen:</strong> Sie haben das Recht,
            erteilte Einwilligungen jederzeit zu widerrufen.
          </li>
          <li>
            <strong>Auskunftsrecht:</strong> Sie haben das Recht, eine Bestätigung darüber
            zu verlangen, ob betreffende Daten verarbeitet werden und auf Auskunft über
            diese Daten sowie auf weitere Informationen und Kopie der Daten entsprechend
            den gesetzlichen Vorgaben.
          </li>
          <li>
            <strong>Recht auf Berichtigung:</strong> Sie haben entsprechend den
            gesetzlichen Vorgaben das Recht, die Vervollständigung der Sie betreffenden
            Daten oder die Berichtigung der Sie betreffenden unrichtigen Daten zu
            verlangen.
          </li>
          <li>
            <strong>Recht auf Löschung und Einschränkung der Verarbeitung:</strong> Sie
            haben nach Maßgabe der gesetzlichen Vorgaben das Recht, zu verlangen, dass Sie
            betreffende Daten unverzüglich gelöscht werden, bzw. alternativ nach Maßgabe
            der gesetzlichen Vorgaben eine Einschränkung der Verarbeitung der Daten zu
            verlangen.
          </li>
          <li>
            <strong>Recht auf Datenübertragbarkeit:</strong> Sie haben das Recht, Sie
            betreffende Daten, die Sie mir bereitgestellt haben, nach Maßgabe der
            gesetzlichen Vorgaben in einem strukturierten, gängigen und maschinenlesbaren
            Format zu erhalten oder deren Übermittlung an einen anderen Verantwortlichen
            zu fordern.
          </li>
          <li>
            <strong>Beschwerde bei Aufsichtsbehörde:</strong> Unbeschadet eines
            anderweitigen verwaltungsrechtlichen oder gerichtlichen Rechtsbehelfs haben
            Sie das Recht auf Beschwerde bei einer Datenschutzaufsichtsbehörde, wenn Sie
            der Ansicht sind, dass die Verarbeitung Ihrer personenbezogenen Daten gegen
            die DSGVO verstößt. Die Beschwerde kann insbesondere bei einer
            Aufsichtsbehörde in dem Mitgliedstaat Ihres gewöhnlichen Aufenthaltsorts,
            Ihres Arbeitsplatzes oder des Orts des mutmaßlichen Verstoßes eingelegt
            werden.
          </li>
        </ul>
        <p>
          Zur Ausübung Ihrer Rechte genügt eine formlose Nachricht an{' '}
          <a href="mailto:kontakt@ringelkamp.dev">kontakt@ringelkamp.dev</a>. Kontodaten
          können Sie zudem jederzeit selbst in den Kontoeinstellungen der App ändern oder
          löschen.
        </p>

        <h2 id="m225">Bereitstellung des Onlineangebots und Webhosting</h2>
        <p>
          Ich verarbeite die Daten der Nutzer, um ihnen meine Online-Dienste zur Verfügung
          stellen zu können. Zu diesem Zweck verarbeite ich die IP-Adresse des Nutzers,
          die notwendig ist, um die Inhalte und Funktionen meiner Online-Dienste an den
          Browser oder das Endgerät der Nutzer zu übermitteln. Die IP-Adresse wird hierfür
          im Regelfall nur kurzzeitig im Rahmen der jeweiligen Anfrage verarbeitet.
          Server-Zugriffsprotokolle (Access-Logs) werden nicht gespeichert. Tritt bei der
          Auslieferung einer Anfrage ein technischer Fehler auf (z. B. bei kurzzeitiger
          Nichterreichbarkeit während einer Aktualisierung), protokolliert der Webserver
          zu dieser Anfrage IP-Adresse, aufgerufene Adresse und Browserinformationen.
          Diese Fehlerprotokolle werden nach spätestens 14 Tagen automatisch gelöscht.
        </p>
        <ul className={cardListClass}>
          <li>
            <strong>Verarbeitete Datenarten:</strong> Meta-, Kommunikations- und
            Verfahrensdaten (IP-Adressen, im Regelfall nur kurzzeitig zur Auslieferung,
            sowie Zeitangaben); Protokolldaten (Fehlerprotokolle des Webservers mit
            IP-Adresse, aufgerufener Adresse und Browserinformationen).
          </li>
          <li>
            <strong>Betroffene Personen:</strong> Nutzer (z. B. Webseitenbesucher, Nutzer
            von Onlinediensten).
          </li>
          <li>
            <strong>Zwecke der Verarbeitung und berechtigte Interessen:</strong>{' '}
            Bereitstellung meines Onlineangebotes und Nutzerfreundlichkeit;
            Informationstechnische Infrastruktur (Betrieb und Bereitstellung von
            Informationssystemen und technischen Geräten (Computer, Server etc.)).
          </li>
          <li>
            <strong>Aufbewahrung und Löschung:</strong> Fehlerprotokolle des Webservers
            werden nach spätestens 14 Tagen automatisch gelöscht; im Übrigen Löschung
            entsprechend Angaben im Abschnitt „Allgemeine Informationen zur
            Datenspeicherung und Löschung“.
          </li>
          <li>
            <strong>Rechtsgrundlagen:</strong> Berechtigte Interessen (Art. 6 Abs. 1 S. 1
            lit. f) DSGVO).
          </li>
        </ul>
        <p>
          <strong>
            Weitere Hinweise zu Verarbeitungsprozessen, Verfahren und Diensten:
          </strong>
        </p>
        <ul className={cardListClass}>
          <li>
            <strong>Bereitstellung Onlineangebot auf gemietetem Speicherplatz: </strong>
            Für die Bereitstellung meines Onlineangebotes nutze ich Speicherplatz,
            Rechenkapazität und Software, die ich von einem entsprechenden Serveranbieter
            (auch „Webhoster“ genannt) miete; <strong>Rechtsgrundlagen:</strong>{' '}
            Berechtigte Interessen (Art. 6 Abs. 1 S. 1 lit. f) DSGVO).
          </li>
          <li>
            <strong>Hetzner: </strong>Leistungen auf dem Gebiet der Bereitstellung von
            informationstechnischer Infrastruktur und verbundenen Dienstleistungen (z. B.
            Speicherplatz und/oder Rechenkapazitäten); <strong>Dienstanbieter:</strong>{' '}
            Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Deutschland;{' '}
            <strong>Rechtsgrundlagen:</strong> Berechtigte Interessen (Art. 6 Abs. 1 S. 1
            lit. f) DSGVO); <strong>Website:</strong>{' '}
            <ExternalLink href="https://www.hetzner.com" />;{' '}
            <strong>Datenschutzerklärung:</strong>{' '}
            <ExternalLink href="https://docs.hetzner.com/de/general/company-and-policy/data-protection-at-hetzner" />
            ; <strong>Auftragsverarbeitungsvertrag:</strong>{' '}
            <ExternalLink href="https://docs.hetzner.com/de/general/company-and-policy/data-protection-at-hetzner" />
            .
          </li>
        </ul>

        <h2 id="mCloudflare">Domainverwaltung und E-Mail-Weiterleitung</h2>
        <p>
          Für die Verwaltung der Domains (DNS) und die Weiterleitung von E-Mails an die
          Kontaktadresse kontakt@ringelkamp.dev nutze ich Dienste der Cloudflare, Inc. Der
          Datenverkehr der Web-Applikation selbst wird nicht über Cloudflare geleitet,
          sondern direkt an den Server bei Hetzner ausgeliefert.
        </p>
        <p>
          Wenn Sie eine E-Mail an kontakt@ringelkamp.dev senden, wird diese von Cloudflare
          empfangen und an mein privates Postfach weitergeleitet. Dabei verarbeitet
          Cloudflare die E-Mail einschließlich Absenderadresse, Inhalt und technischer
          Metadaten, ausschließlich zum Zweck der Zustellung.
        </p>
        <ul className={cardListClass}>
          <li>
            <strong>Verarbeitete Datenarten:</strong> Kontaktdaten (E-Mail-Adressen);
            Inhaltsdaten (Inhalte von E-Mails); Meta-, Kommunikations- und Verfahrensdaten
            (z. B. Zeitangaben, technische Zustellinformationen).
          </li>
          <li>
            <strong>Betroffene Personen:</strong> Kommunikationspartner.
          </li>
          <li>
            <strong>Zwecke der Verarbeitung und berechtigte Interessen:</strong>{' '}
            Informationstechnische Infrastruktur; Kommunikation.
          </li>
          <li>
            <strong>Rechtsgrundlagen:</strong> Berechtigte Interessen (Art. 6 Abs. 1 S. 1
            lit. f) DSGVO).
          </li>
        </ul>
        <p>
          <strong>
            Weitere Hinweise zu Verarbeitungsprozessen, Verfahren und Diensten:
          </strong>
        </p>
        <ul className={cardListClass}>
          <li>
            <strong>Cloudflare: </strong>DNS-Verwaltung und E-Mail-Weiterleitung;{' '}
            <strong>Dienstanbieter:</strong> Cloudflare, Inc., 101 Townsend St, San
            Francisco, CA 94107, USA; <strong>Rechtsgrundlagen:</strong> Berechtigte
            Interessen (Art. 6 Abs. 1 S. 1 lit. f) DSGVO); <strong>Website:</strong>{' '}
            <ExternalLink href="https://www.cloudflare.com" />;{' '}
            <strong>Datenschutzerklärung:</strong>{' '}
            <ExternalLink href="https://www.cloudflare.com/privacypolicy/" />;{' '}
            <strong>Auftragsverarbeitungsvertrag:</strong>{' '}
            <ExternalLink href="https://www.cloudflare.com/cloudflare-customer-dpa/" />;{' '}
            <strong>Grundlage Drittlandübermittlung:</strong> Data Privacy Framework
            (DPF), ergänzend Standardvertragsklauseln (enthalten im
            Auftragsverarbeitungsvertrag).
          </li>
        </ul>

        <h2 id="m134">Einsatz von Cookies</h2>
        <p>
          Unter dem Begriff „Cookies“ werden Funktionen, die Informationen auf Endgeräten
          der Nutzer speichern und aus ihnen auslesen, verstanden. Cookies können in Bezug
          auf unterschiedliche Anliegen Einsatz finden, etwa zu Zwecken der
          Funktionsfähigkeit, der Sicherheit und des Komforts von Onlineangeboten. Ich
          verwende Cookies gemäß den gesetzlichen Vorschriften. Eine Zustimmung der Nutzer
          ist nicht erforderlich, wenn das Speichern und Auslesen von Informationen
          unerlässlich ist, um ausdrücklich angeforderte Inhalte und Funktionen
          bereitstellen zu können. In diesem Fall stütze ich mich auf meine berechtigten
          Interessen.
        </p>
        <p>
          <strong>Von mir eingesetzte Cookies:</strong> Diese Web-App setzt ausschließlich
          technisch notwendige Cookies: für die Anmeldung und für die gewählte Sprache.
          Eine Einwilligung ist hierfür nicht erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Es
          werden keine Cookies zu Analyse-, Tracking- oder Werbezwecken eingesetzt, und es
          werden keine sonstigen Informationen im Browser gespeichert (z. B. Local
          Storage).
        </p>
        <ul className={listClass}>
          <li>
            <strong>access_token:</strong> Hält die Anmeldung aufrecht; Speicherdauer 15
            Minuten.
          </li>
          <li>
            <strong>refresh_token:</strong> Dient der Verlängerung der Anmeldung; wird bei
            jeder Nutzung erneuert; Speicherdauer 21 Tage ab der letzten Nutzung.
          </li>
          <li>
            <strong>locale:</strong> Speichert die gewählte Sprache der Oberfläche; wird
            bei der Sprachauswahl und bei der Anmeldung gesetzt; enthält keine
            personenbezogenen Daten; Speicherdauer 1 Jahr.
          </li>
        </ul>
        <p>
          Die Anmelde-Cookies werden beim Abmelden gelöscht. Nutzer können Cookies zudem
          jederzeit über die Einstellungen ihres Browsers löschen; eine Anmeldung ist dann
          erneut erforderlich.
        </p>
        <ul className={cardListClass}>
          <li>
            <strong>Verarbeitete Datenarten:</strong> Meta-, Kommunikations- und
            Verfahrensdaten (Anmelde-Token mit pseudonymer Nutzer-ID, Rolle und
            Ablaufzeitpunkt).
          </li>
          <li>
            <strong>Betroffene Personen:</strong> Nutzer (z. B. Webseitenbesucher, Nutzer
            von Onlinediensten).
          </li>
          <li>
            <strong>Rechtsgrundlagen:</strong> Berechtigte Interessen (Art. 6 Abs. 1 S. 1
            lit. f) DSGVO).
          </li>
        </ul>

        <h2 id="m367">Registrierung, Anmeldung und Nutzerkonto</h2>
        <p>
          Ein Nutzerkonto kann nur mit einem Einladungscode angelegt werden, den ich
          persönlich vergebe. Zum Konto speichere ich, welche Einladung bei der
          Registrierung verwendet wurde und wann. Für das Nutzerkonto werden Nutzername,
          Passwort und die gewählte Sprache verarbeitet. Eine E-Mail-Adresse ist nicht
          erforderlich; Nutzer können freiwillig eine in den Kontoeinstellungen
          hinterlegen und dort jederzeit wieder entfernen. Sie dient ausschließlich dazu,
          ein Konto bei einer Anfrage (z. B. nach vergessenem Passwort) eindeutig dem
          Nutzer zuzuordnen und den Zugang wiederherzustellen. Das Passwort wird
          ausschließlich als kryptografischer Hash gespeichert, nie im Klartext. Klarnamen
          sind nicht erforderlich.
        </p>
        <p>
          Im Rahmen der Nutzung speichere ich die Inhalte, die Nutzer selbst in der App
          anlegen, insbesondere Trainingsdaten wie selbst erstellte Übungen samt
          Beschreibungen und zugeordneten Muskelgruppen. Diese Daten sind nur für den
          jeweiligen Nutzer sichtbar.
        </p>
        <p>
          IP-Adressen werden im Zusammenhang mit dem Nutzerkonto nicht gespeichert.
          Technische Protokolle der Anwendung enthalten als Personenbezug im Regelfall
          lediglich eine pseudonyme Nutzer-ID und werden nach spätestens 14 Tagen
          automatisch gelöscht (zu Fehlerprotokollen des Webservers siehe Abschnitt
          „Bereitstellung des Onlineangebots und Webhosting“).
        </p>
        <p>
          Nutzer können ihre Kontodaten (Nutzername, E-Mail-Adresse, Passwort und Sprache)
          in den Kontoeinstellungen jederzeit ändern und ihr Konto dort selbst löschen.
          Dabei werden alle zugehörigen Daten gelöscht. Erhalten bleibt nur der Vermerk,
          dass und wann die Einladung verwendet wurde, ohne Nutzernamen. Trägt die
          Einladung eine Bezeichnung, etwa einen Vornamen, kann daraus erkennbar bleiben,
          für wen sie gedacht war. Alternativ ist die Löschung auf Anfrage per E-Mail an{' '}
          <a href="mailto:kontakt@ringelkamp.dev">kontakt@ringelkamp.dev</a> möglich.
        </p>
        <ul className={cardListClass}>
          <li>
            <strong>Verarbeitete Datenarten:</strong> Bestandsdaten (Nutzername,
            Passwort-Hash, gewählte Sprache, freiwillig hinterlegte E-Mail-Adresse,
            verwendete Einladung und Zeitpunkt der Registrierung); Inhaltsdaten (von
            Nutzern angelegte Trainingsdaten); Meta-, Kommunikations- und Verfahrensdaten
            (Zeitpunkte der Erstellung und Änderung); Protokolldaten (pseudonyme Nutzer-ID
            in technischen Fehlerprotokollen).
          </li>
          <li>
            <strong>Betroffene Personen:</strong> Nutzer (z. B. Webseitenbesucher, Nutzer
            von Onlinediensten).
          </li>
          <li>
            <strong>Zwecke der Verarbeitung und berechtigte Interessen:</strong>{' '}
            Erbringung vertraglicher Leistungen und Erfüllung vertraglicher Pflichten;
            Sicherheitsmaßnahmen; Organisations- und Verwaltungsverfahren; Bereitstellung
            meines Onlineangebotes und Nutzerfreundlichkeit; Zuordnung und
            Wiederherstellung von Nutzerkonten (freiwillig hinterlegte E-Mail-Adresse).
          </li>
          <li>
            <strong>Aufbewahrung und Löschung:</strong> Löschung entsprechend Angaben im
            Abschnitt „Allgemeine Informationen zur Datenspeicherung und Löschung“;
            Löschung bei Löschung des Nutzerkontos, ausgenommen der oben genannte Vermerk
            zur Einladung.
          </li>
          <li>
            <strong>Rechtsgrundlagen:</strong> Vertragserfüllung und vorvertragliche
            Anfragen (Art. 6 Abs. 1 S. 1 lit. b) DSGVO); Berechtigte Interessen (Art. 6
            Abs. 1 S. 1 lit. f) DSGVO); Einwilligung (Art. 6 Abs. 1 S. 1 lit. a) DSGVO)
            für die freiwillig hinterlegte E-Mail-Adresse, widerrufbar durch Entfernen der
            Adresse in den Kontoeinstellungen.
          </li>
        </ul>
        <p>
          <strong>
            Weitere Hinweise zu Verarbeitungsprozessen, Verfahren und Diensten:
          </strong>
        </p>
        <ul className={cardListClass}>
          <li>
            <strong>Registrierung mit Pseudonymen: </strong>Nutzer dürfen statt Klarnamen
            Pseudonyme als Nutzernamen verwenden; <strong>Rechtsgrundlagen:</strong>{' '}
            Vertragserfüllung und vorvertragliche Anfragen (Art. 6 Abs. 1 S. 1 lit. b)
            DSGVO).
          </li>
          <li>
            <strong>Profile der Nutzer sind nicht öffentlich: </strong>Die Profile der
            Nutzer sind öffentlich nicht sichtbar und nicht zugänglich.
          </li>
          <li>
            <strong>Löschung von Daten nach Löschung des Nutzerkontos: </strong>Wenn
            Nutzer ihr Nutzerkonto gelöscht haben, werden deren Daten im Hinblick auf das
            Nutzerkonto, vorbehaltlich einer gesetzlichen Erlaubnis, Pflicht oder
            Einwilligung der Nutzer, gelöscht; <strong>Rechtsgrundlagen:</strong>{' '}
            Vertragserfüllung und vorvertragliche Anfragen (Art. 6 Abs. 1 S. 1 lit. b)
            DSGVO).
          </li>
          <li>
            <strong>Keine Aufbewahrungspflicht für Daten: </strong>Es obliegt den Nutzern,
            ihre Daten vor der Löschung des Nutzerkontos zu sichern. Ich bin berechtigt,
            sämtliche während der Nutzung gespeicherten Daten des Nutzers mit Löschung des
            Nutzerkontos unwiederbringlich zu löschen; <strong>Rechtsgrundlagen:</strong>{' '}
            Vertragserfüllung und vorvertragliche Anfragen (Art. 6 Abs. 1 S. 1 lit. b)
            DSGVO).
          </li>
        </ul>

        <h2 id="m182">Kontakt- und Anfrageverwaltung</h2>
        <p>
          Bei der Kontaktaufnahme mit mir (z. B. per E-Mail oder Kontaktformular) sowie im
          Rahmen bestehender Nutzerbeziehungen werden die Angaben der anfragenden Personen
          verarbeitet, soweit dies zur Beantwortung der Kontaktanfragen und etwaiger
          angefragter Maßnahmen erforderlich ist. E-Mails an kontakt@ringelkamp.dev werden
          über Cloudflare weitergeleitet (siehe Abschnitt „Domainverwaltung und
          E-Mail-Weiterleitung“).
        </p>
        <ul className={cardListClass}>
          <li>
            <strong>Verarbeitete Datenarten:</strong> Kontaktdaten (z. B.
            E-Mail-Adressen); Inhaltsdaten (z. B. textliche Nachrichten sowie die sie
            betreffenden Informationen, wie z. B. Angaben zur Autorenschaft oder Zeitpunkt
            der Erstellung); Meta-, Kommunikations- und Verfahrensdaten (z. B.
            Zeitangaben, beteiligte Personen).
          </li>
          <li>
            <strong>Betroffene Personen:</strong> Kommunikationspartner.
          </li>
          <li>
            <strong>Zwecke der Verarbeitung und berechtigte Interessen:</strong>{' '}
            Kommunikation; Organisations- und Verwaltungsverfahren; Feedback (z. B.
            Sammeln von Feedback via Online-Formular); Bereitstellung meines
            Onlineangebotes und Nutzerfreundlichkeit.
          </li>
          <li>
            <strong>Aufbewahrung und Löschung:</strong> Löschung entsprechend Angaben im
            Abschnitt „Allgemeine Informationen zur Datenspeicherung und Löschung“.
          </li>
          <li>
            <strong>Rechtsgrundlagen:</strong> Berechtigte Interessen (Art. 6 Abs. 1 S. 1
            lit. f) DSGVO); Vertragserfüllung und vorvertragliche Anfragen (Art. 6 Abs. 1
            S. 1 lit. b) DSGVO).
          </li>
        </ul>
        <p>
          <strong>
            Weitere Hinweise zu Verarbeitungsprozessen, Verfahren und Diensten:
          </strong>
        </p>
        <ul className={cardListClass}>
          <li>
            <strong>Kontaktformular: </strong>Bei Kontaktaufnahme über ein
            Kontaktformular, per E-Mail oder anderen Kommunikationswegen verarbeite ich
            die mir übermittelten personenbezogenen Daten zur Beantwortung und Bearbeitung
            des jeweiligen Anliegens. Dies umfasst in der Regel Kontaktinformationen und
            gegebenenfalls weitere Informationen, die mir mitgeteilt werden und zur
            angemessenen Bearbeitung erforderlich sind. Ich nutze diese Daten
            ausschließlich für den angegebenen Zweck der Kontaktaufnahme und
            Kommunikation; <strong>Rechtsgrundlagen:</strong> Vertragserfüllung und
            vorvertragliche Anfragen (Art. 6 Abs. 1 S. 1 lit. b) DSGVO), Berechtigte
            Interessen (Art. 6 Abs. 1 S. 1 lit. f) DSGVO).
          </li>
        </ul>

        <h2 id="m15">Änderung und Aktualisierung</h2>
        <p>
          Ich bitte Sie, sich regelmäßig über den Inhalt dieser Datenschutzerklärung zu
          informieren. Ich passe die Datenschutzerklärung an, sobald die Änderungen der
          von mir durchgeführten Datenverarbeitungen dies erforderlich machen. Ich
          informiere Sie, sobald durch die Änderungen eine Mitwirkungshandlung Ihrerseits
          (z. B. Einwilligung) oder eine sonstige individuelle Benachrichtigung
          erforderlich wird.
        </p>
        <p>
          Sofern ich in dieser Datenschutzerklärung Adressen und Kontaktinformationen von
          Unternehmen und Organisationen angebe, bitte ich zu beachten, dass die Adressen
          sich über die Zeit ändern können, und bitte, die Angaben vor Kontaktaufnahme zu
          prüfen.
        </p>
        <p>
          <strong>Für mich zuständige Aufsichtsbehörde:</strong>
          <br />
          Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen
          <br />
          Kavalleriestraße 2–4
          <br />
          40213 Düsseldorf
          <br />
          <ExternalLink href="https://www.ldi.nrw.de">www.ldi.nrw.de</ExternalLink>
        </p>

        <h2 id="m42">Begriffsdefinitionen</h2>
        <p>
          In diesem Abschnitt erhalten Sie eine Übersicht über die in dieser
          Datenschutzerklärung verwendeten Begrifflichkeiten. Soweit die Begrifflichkeiten
          gesetzlich definiert sind, gelten deren gesetzliche Definitionen. Die
          nachfolgenden Erläuterungen sollen dagegen vor allem dem Verständnis dienen.
        </p>
        <ul className="flex list-disc flex-col gap-3.5 pl-5">
          <li>
            <strong>Bestandsdaten:</strong> Bestandsdaten umfassen wesentliche
            Informationen, die für die Identifikation und Verwaltung von Vertragspartnern,
            Benutzerkonten, Profilen und ähnlichen Zuordnungen notwendig sind. Diese Daten
            können u. a. persönliche und demografische Angaben wie Namen,
            Kontaktinformationen (Adressen, Telefonnummern, E-Mail-Adressen), Geburtsdaten
            und spezifische Identifikatoren (Benutzer-IDs) beinhalten. Bestandsdaten
            bilden die Grundlage für jegliche formelle Interaktion zwischen Personen und
            Diensten, Einrichtungen oder Systemen, indem sie eine eindeutige Zuordnung und
            Kommunikation ermöglichen.
          </li>
          <li>
            <strong>Inhaltsdaten:</strong> Inhaltsdaten umfassen Informationen, die im
            Zuge der Erstellung, Bearbeitung und Veröffentlichung von Inhalten aller Art
            generiert werden. Diese Kategorie von Daten kann Texte, Bilder, Videos,
            Audiodateien und andere multimediale Inhalte einschließen. Inhaltsdaten sind
            nicht nur auf den eigentlichen Inhalt beschränkt, sondern beinhalten auch
            Metadaten, die Informationen über den Inhalt selbst liefern, wie Tags,
            Beschreibungen, Autoreninformationen und Veröffentlichungsdaten.
          </li>
          <li>
            <strong>Kontaktdaten:</strong> Kontaktdaten sind essentielle Informationen,
            die die Kommunikation mit Personen oder Organisationen ermöglichen. Sie
            umfassen u. a. Telefonnummern, postalische Adressen und E-Mail-Adressen sowie
            Kommunikationsmittel wie soziale Medien-Handles und
            Instant-Messaging-Identifikatoren.
          </li>
          <li>
            <strong>Meta-, Kommunikations- und Verfahrensdaten:</strong> Meta-,
            Kommunikations- und Verfahrensdaten sind Kategorien, die Informationen über
            die Art und Weise enthalten, wie Daten verarbeitet, übermittelt und verwaltet
            werden. Meta-Daten, auch bekannt als Daten über Daten, umfassen Informationen,
            die den Kontext, die Herkunft und die Struktur anderer Daten beschreiben. Sie
            können Angaben zur Dateigröße, dem Erstellungsdatum, dem Autor eines Dokuments
            und den Änderungshistorien beinhalten. Kommunikationsdaten erfassen den
            Austausch von Informationen zwischen Nutzern über verschiedene Kanäle, wie
            E-Mail-Verkehr, inklusive der beteiligten Personen, Zeitstempel und
            Übertragungswege. Verfahrensdaten beschreiben die Prozesse und Abläufe
            innerhalb von Systemen, einschließlich Protokollen von Transaktionen und
            Aktivitäten.
          </li>
          <li>
            <strong>Personenbezogene Daten:</strong> „Personenbezogene Daten“ sind alle
            Informationen, die sich auf eine identifizierte oder identifizierbare
            natürliche Person (im Folgenden „betroffene Person“) beziehen; als
            identifizierbar wird eine natürliche Person angesehen, die direkt oder
            indirekt, insbesondere mittels Zuordnung zu einer Kennung wie einem Namen, zu
            einer Kennnummer, zu Standortdaten, zu einer Online-Kennung (z. B. Cookie)
            oder zu einem oder mehreren besonderen Merkmalen identifiziert werden kann,
            die Ausdruck der physischen, physiologischen, genetischen, psychischen,
            wirtschaftlichen, kulturellen oder sozialen Identität dieser natürlichen
            Person sind.
          </li>
          <li>
            <strong>Protokolldaten:</strong> Protokolldaten sind Informationen über
            Ereignisse oder Aktivitäten, die in einem System oder Netzwerk protokolliert
            wurden. Diese Daten enthalten typischerweise Informationen wie Zeitstempel,
            Benutzeraktionen, Fehlermeldungen und andere Details über die Nutzung oder den
            Betrieb eines Systems. Protokolldaten werden oft zur Analyse von
            Systemproblemen oder zur Sicherheitsüberwachung verwendet.
          </li>
          <li>
            <strong>Verantwortlicher:</strong> Als „Verantwortlicher“ wird die natürliche
            oder juristische Person, Behörde, Einrichtung oder andere Stelle, die allein
            oder gemeinsam mit anderen über die Zwecke und Mittel der Verarbeitung von
            personenbezogenen Daten entscheidet, bezeichnet.
          </li>
          <li>
            <strong>Verarbeitung:</strong> „Verarbeitung“ ist jeder mit oder ohne Hilfe
            automatisierter Verfahren ausgeführte Vorgang oder jede solche Vorgangsreihe
            im Zusammenhang mit personenbezogenen Daten. Der Begriff reicht weit und
            umfasst praktisch jeden Umgang mit Daten, sei es das Erheben, das Auswerten,
            das Speichern, das Übermitteln oder das Löschen.
          </li>
        </ul>

        <p className="mt-5 text-meta">
          <a
            href="https://datenschutz-generator.de/"
            title="Rechtstext von Dr. Schwenke - für weitere Informationen bitte anklicken."
            target="_blank"
            rel="noopener noreferrer nofollow"
          >
            Erstellt mit kostenlosem Datenschutz-Generator.de von Dr. Thomas Schwenke
          </a>
        </p>
      </article>
    </main>
  );
}
