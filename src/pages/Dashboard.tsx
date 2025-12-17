import { useState, useEffect } from 'react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import type { Kurse, Teilnehmer, Kursanmeldungen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Users,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  UserPlus,
  Clock,
  Euro
} from 'lucide-react';
import { format, parseISO, differenceInYears, addDays } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

// Wochentag-Übersetzung
const WOCHENTAG_LABELS: Record<string, string> = {
  montag: 'Montag',
  dienstag: 'Dienstag',
  mittwoch: 'Mittwoch',
  donnerstag: 'Donnerstag',
  freitag: 'Freitag',
  samstag: 'Samstag',
  sonntag: 'Sonntag',
};

const ZAHLUNGSSTATUS_COLORS: Record<string, string> = {
  bezahlt: '#10b981',
  offen: '#f59e0b',
  teilweise_bezahlt: '#3b82f6',
  storniert: '#ef4444',
};

const CHART_COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#6366f1'];

interface FormData {
  kurs_auswahl: string;
  teilnehmer_vorname: string;
  teilnehmer_nachname: string;
  teilnehmer_email: string;
  teilnehmer_telefon: string;
  teilnehmer_geburtsdatum: string;
  teilnehmer_strasse: string;
  teilnehmer_hausnummer: string;
  teilnehmer_postleitzahl: string;
  teilnehmer_stadt: string;
  zahlung_status: string;
  zahlung_methode: string;
}

export default function Dashboard() {
  const [kurse, setKurse] = useState<Kurse[]>([]);
  const [teilnehmer, setTeilnehmer] = useState<Teilnehmer[]>([]);
  const [anmeldungen, setAnmeldungen] = useState<Kursanmeldungen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    kurs_auswahl: '',
    teilnehmer_vorname: '',
    teilnehmer_nachname: '',
    teilnehmer_email: '',
    teilnehmer_telefon: '',
    teilnehmer_geburtsdatum: '',
    teilnehmer_strasse: '',
    teilnehmer_hausnummer: '',
    teilnehmer_postleitzahl: '',
    teilnehmer_stadt: '',
    zahlung_status: 'offen',
    zahlung_methode: 'bar',
  });

  // Daten laden
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const [kurseData, teilnehmerData, anmeldungenData] = await Promise.all([
        LivingAppsService.getKurse(),
        LivingAppsService.getTeilnehmer(),
        LivingAppsService.getKursanmeldungen(),
      ]);
      setKurse(kurseData);
      setTeilnehmer(teilnehmerData);
      setAnmeldungen(anmeldungenData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Daten');
    } finally {
      setLoading(false);
    }
  }

  // KPIs berechnen
  const activeKurse = kurse.filter(k => {
    if (!k.fields.enddatum) return true;
    return new Date(k.fields.enddatum) >= new Date();
  });

  const bezahlteAnmeldungen = anmeldungen.filter(a => a.fields.zahlungsstatus === 'bezahlt').length;
  const offeneZahlungen = anmeldungen.filter(a => a.fields.zahlungsstatus === 'offen').length;

  // Auslastung pro Kurs berechnen
  const kursAuslastung = activeKurse.map(kurs => {
    const anmeldungenCount = anmeldungen.filter(a => {
      const kursId = extractRecordId(a.fields.kurs);
      return kursId === kurs.record_id && a.fields.zahlungsstatus !== 'storniert';
    }).length;
    const maxTeilnehmer = kurs.fields.max_teilnehmer || 0;
    const auslastungProzent = maxTeilnehmer > 0 ? Math.round((anmeldungenCount / maxTeilnehmer) * 100) : 0;

    return {
      kurs: kurs.fields.kursname || 'Unbenannt',
      anmeldungen: anmeldungenCount,
      maxTeilnehmer,
      auslastungProzent,
    };
  }).sort((a, b) => b.auslastungProzent - a.auslastungProzent);

  // Zahlungsstatus Verteilung
  const zahlungsVerteilung = [
    { name: 'Bezahlt', value: anmeldungen.filter(a => a.fields.zahlungsstatus === 'bezahlt').length },
    { name: 'Offen', value: anmeldungen.filter(a => a.fields.zahlungsstatus === 'offen').length },
    { name: 'Teilweise bezahlt', value: anmeldungen.filter(a => a.fields.zahlungsstatus === 'teilweise_bezahlt').length },
    { name: 'Storniert', value: anmeldungen.filter(a => a.fields.zahlungsstatus === 'storniert').length },
  ].filter(item => item.value > 0);

  // Kurse nach Wochentag
  const kurseNachWochentag = activeKurse.reduce((acc, kurs) => {
    const tag = kurs.fields.wochentag;
    if (tag) {
      const tagLabel = WOCHENTAG_LABELS[tag] || tag;
      acc[tagLabel] = (acc[tagLabel] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const wochentagData = Object.entries(kurseNachWochentag).map(([tag, count]) => ({
    wochentag: tag,
    kurse: count,
  }));

  // Nächste Kursstarts
  const naechsteKurse = activeKurse
    .filter(k => k.fields.startdatum && new Date(k.fields.startdatum) >= new Date())
    .sort((a, b) => {
      const dateA = a.fields.startdatum ? new Date(a.fields.startdatum) : new Date();
      const dateB = b.fields.startdatum ? new Date(b.fields.startdatum) : new Date();
      return dateA.getTime() - dateB.getTime();
    })
    .slice(0, 5);

  // Schnellanmeldung Submit Handler
  async function handleSchnellanmeldung(e: React.FormEvent) {
    e.preventDefault();

    if (!formData.kurs_auswahl || !formData.teilnehmer_vorname || !formData.teilnehmer_nachname) {
      alert('Bitte fülle alle Pflichtfelder aus!');
      return;
    }

    try {
      setSubmitting(true);

      // Kursauswahl URL erstellen
      const kursUrl = createRecordUrl(APP_IDS.KURSE, formData.kurs_auswahl);

      await LivingAppsService.createSchnellanmeldungEntry({
        kurs_auswahl: kursUrl,
        teilnehmer_vorname: formData.teilnehmer_vorname,
        teilnehmer_nachname: formData.teilnehmer_nachname,
        teilnehmer_email: formData.teilnehmer_email,
        teilnehmer_telefon: formData.teilnehmer_telefon,
        teilnehmer_geburtsdatum: formData.teilnehmer_geburtsdatum,
        teilnehmer_strasse: formData.teilnehmer_strasse,
        teilnehmer_hausnummer: formData.teilnehmer_hausnummer,
        teilnehmer_postleitzahl: formData.teilnehmer_postleitzahl,
        teilnehmer_stadt: formData.teilnehmer_stadt,
        zahlung_status: formData.zahlung_status as 'offen' | 'bezahlt',
        zahlung_methode: formData.zahlung_methode as any,
      });

      // Dialog schließen und Daten neu laden
      setDialogOpen(false);
      setFormData({
        kurs_auswahl: '',
        teilnehmer_vorname: '',
        teilnehmer_nachname: '',
        teilnehmer_email: '',
        teilnehmer_telefon: '',
        teilnehmer_geburtsdatum: '',
        teilnehmer_strasse: '',
        teilnehmer_hausnummer: '',
        teilnehmer_postleitzahl: '',
        teilnehmer_stadt: '',
        zahlung_status: 'offen',
        zahlung_methode: 'bar',
      });

      // Daten neu laden
      await loadData();

      alert('Anmeldung erfolgreich erstellt!');
    } catch (err) {
      alert(`Fehler: ${err instanceof Error ? err.message : 'Unbekannter Fehler'}`);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          <p className="mt-4 text-gray-600">Lade Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-8 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5" />
              Fehler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-4">{error}</p>
            <Button onClick={loadData}>Erneut versuchen</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Yoga Kursverwaltung</h1>
            <p className="text-gray-600 mt-2">Übersicht über alle Kurse und Anmeldungen</p>
          </div>
          <Button
            onClick={() => setDialogOpen(true)}
            size="lg"
            className="bg-purple-600 hover:bg-purple-700"
          >
            <UserPlus className="w-5 h-5 mr-2" />
            Schnellanmeldung
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Aktive Kurse</CardTitle>
              <Calendar className="w-5 h-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{activeKurse.length}</div>
              <p className="text-xs text-gray-500 mt-1">
                von {kurse.length} gesamt
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Teilnehmer</CardTitle>
              <Users className="w-5 h-5 text-pink-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{teilnehmer.length}</div>
              <p className="text-xs text-gray-500 mt-1">
                registrierte Teilnehmer
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Anmeldungen</CardTitle>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{anmeldungen.length}</div>
              <p className="text-xs text-gray-500 mt-1">
                {bezahlteAnmeldungen} bezahlt
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Offene Zahlungen</CardTitle>
              <AlertCircle className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{offeneZahlungen}</div>
              <p className="text-xs text-gray-500 mt-1">
                ausstehende Zahlungen
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Kursauslastung */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle>Kursauslastung</CardTitle>
              <CardDescription>Aktuelle Belegung der Kurse</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={kursAuslastung}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="kurs"
                    angle={-45}
                    textAnchor="end"
                    height={100}
                    interval={0}
                    fontSize={12}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="anmeldungen" fill="#8b5cf6" name="Anmeldungen" />
                  <Bar dataKey="maxTeilnehmer" fill="#d8b4fe" name="Max. Teilnehmer" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Zahlungsstatus */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle>Zahlungsstatus</CardTitle>
              <CardDescription>Verteilung der Zahlungen</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={zahlungsVerteilung}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {zahlungsVerteilung.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Kurse nach Wochentag */}
        {wochentagData.length > 0 && (
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle>Kurse nach Wochentag</CardTitle>
              <CardDescription>Verteilung der Kurse über die Woche</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={wochentagData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="wochentag" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="kurse" fill="#ec4899" name="Anzahl Kurse" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Nächste Kursstarts und Top ausgelastete Kurse */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Nächste Kursstarts */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Nächste Kursstarts
              </CardTitle>
              <CardDescription>Kurse, die bald beginnen</CardDescription>
            </CardHeader>
            <CardContent>
              {naechsteKurse.length === 0 ? (
                <p className="text-gray-500 text-sm">Keine bevorstehenden Kursstarts</p>
              ) : (
                <div className="space-y-3">
                  {naechsteKurse.map(kurs => (
                    <div
                      key={kurs.record_id}
                      className="flex items-center justify-between p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{kurs.fields.kursname}</p>
                        <p className="text-sm text-gray-600">
                          {kurs.fields.yoga_stil && `${kurs.fields.yoga_stil} • `}
                          {kurs.fields.wochentag && WOCHENTAG_LABELS[kurs.fields.wochentag]}
                          {kurs.fields.startzeit && ` • ${kurs.fields.startzeit}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-purple-600">
                          {kurs.fields.startdatum && format(parseISO(kurs.fields.startdatum), 'dd. MMM', { locale: de })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top ausgelastete Kurse */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Top Ausgelastete Kurse
              </CardTitle>
              <CardDescription>Kurse mit der höchsten Auslastung</CardDescription>
            </CardHeader>
            <CardContent>
              {kursAuslastung.length === 0 ? (
                <p className="text-gray-500 text-sm">Keine Daten verfügbar</p>
              ) : (
                <div className="space-y-3">
                  {kursAuslastung.slice(0, 5).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-pink-50 rounded-lg hover:bg-pink-100 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{item.kurs}</p>
                        <p className="text-sm text-gray-600">
                          {item.anmeldungen} / {item.maxTeilnehmer} Teilnehmer
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={item.auslastungProzent >= 90 ? 'destructive' : item.auslastungProzent >= 70 ? 'default' : 'secondary'}
                          className="font-bold"
                        >
                          {item.auslastungProzent}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Schnellanmeldungs-Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Schnellanmeldung</DialogTitle>
              <DialogDescription>
                Melde einen neuen Teilnehmer für einen Kurs an
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSchnellanmeldung} className="space-y-6">
              {/* Kursauswahl */}
              <div className="space-y-2">
                <Label htmlFor="kurs">Kurs *</Label>
                <Select
                  value={formData.kurs_auswahl}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, kurs_auswahl: value }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Kurs auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeKurse.map(kurs => (
                      <SelectItem key={kurs.record_id} value={kurs.record_id}>
                        {kurs.fields.kursname} - {kurs.fields.wochentag && WOCHENTAG_LABELS[kurs.fields.wochentag]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Teilnehmerdaten */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-4">Teilnehmerdaten</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vorname">Vorname *</Label>
                    <Input
                      id="vorname"
                      value={formData.teilnehmer_vorname}
                      onChange={(e) => setFormData(prev => ({ ...prev, teilnehmer_vorname: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nachname">Nachname *</Label>
                    <Input
                      id="nachname"
                      value={formData.teilnehmer_nachname}
                      onChange={(e) => setFormData(prev => ({ ...prev, teilnehmer_nachname: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-Mail</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.teilnehmer_email}
                      onChange={(e) => setFormData(prev => ({ ...prev, teilnehmer_email: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="telefon">Telefon</Label>
                    <Input
                      id="telefon"
                      type="tel"
                      value={formData.teilnehmer_telefon}
                      onChange={(e) => setFormData(prev => ({ ...prev, teilnehmer_telefon: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="geburtsdatum">Geburtsdatum</Label>
                    <Input
                      id="geburtsdatum"
                      type="date"
                      value={formData.teilnehmer_geburtsdatum}
                      onChange={(e) => setFormData(prev => ({ ...prev, teilnehmer_geburtsdatum: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Adressdaten */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-4">Adresse</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="strasse">Straße</Label>
                    <Input
                      id="strasse"
                      value={formData.teilnehmer_strasse}
                      onChange={(e) => setFormData(prev => ({ ...prev, teilnehmer_strasse: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hausnummer">Hausnummer</Label>
                    <Input
                      id="hausnummer"
                      value={formData.teilnehmer_hausnummer}
                      onChange={(e) => setFormData(prev => ({ ...prev, teilnehmer_hausnummer: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="plz">Postleitzahl</Label>
                    <Input
                      id="plz"
                      value={formData.teilnehmer_postleitzahl}
                      onChange={(e) => setFormData(prev => ({ ...prev, teilnehmer_postleitzahl: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stadt">Stadt</Label>
                    <Input
                      id="stadt"
                      value={formData.teilnehmer_stadt}
                      onChange={(e) => setFormData(prev => ({ ...prev, teilnehmer_stadt: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Zahlungsinformationen */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-4">Zahlungsinformationen</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="zahlungsstatus">Zahlungsstatus</Label>
                    <Select
                      value={formData.zahlung_status}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, zahlung_status: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="offen">Offen</SelectItem>
                        <SelectItem value="bezahlt">Bezahlt</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zahlungsmethode">Zahlungsmethode</Label>
                    <Select
                      value={formData.zahlung_methode}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, zahlung_methode: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bar">Bar</SelectItem>
                        <SelectItem value="ueberweisung">Überweisung</SelectItem>
                        <SelectItem value="ec_karte">EC-Karte</SelectItem>
                        <SelectItem value="paypal">PayPal</SelectItem>
                        <SelectItem value="lastschrift">Lastschrift</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  disabled={submitting}
                >
                  Abbrechen
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {submitting ? 'Wird gespeichert...' : 'Anmeldung erstellen'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
