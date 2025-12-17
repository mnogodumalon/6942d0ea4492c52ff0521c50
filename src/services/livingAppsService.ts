// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { Kurse, Teilnehmer, Kursanmeldungen, Schnellanmeldung } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  // Extrahiere die letzten 24 Hex-Zeichen mit Regex
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- KURSE ---
  static async getKurse(): Promise<Kurse[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getKurseEntry(id: string): Promise<Kurse | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createKurseEntry(fields: Kurse['fields']) {
    return callApi('POST', `/apps/${APP_IDS.KURSE}/records`, { fields });
  }
  static async updateKurseEntry(id: string, fields: Partial<Kurse['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.KURSE}/records/${id}`, { fields });
  }
  static async deleteKurseEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.KURSE}/records/${id}`);
  }

  // --- TEILNEHMER ---
  static async getTeilnehmer(): Promise<Teilnehmer[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEILNEHMER}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getTeilnehmerEntry(id: string): Promise<Teilnehmer | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEILNEHMER}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createTeilnehmerEntry(fields: Teilnehmer['fields']) {
    return callApi('POST', `/apps/${APP_IDS.TEILNEHMER}/records`, { fields });
  }
  static async updateTeilnehmerEntry(id: string, fields: Partial<Teilnehmer['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.TEILNEHMER}/records/${id}`, { fields });
  }
  static async deleteTeilnehmerEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.TEILNEHMER}/records/${id}`);
  }

  // --- KURSANMELDUNGEN ---
  static async getKursanmeldungen(): Promise<Kursanmeldungen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSANMELDUNGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getKursanmeldungenEntry(id: string): Promise<Kursanmeldungen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSANMELDUNGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createKursanmeldungenEntry(fields: Kursanmeldungen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.KURSANMELDUNGEN}/records`, { fields });
  }
  static async updateKursanmeldungenEntry(id: string, fields: Partial<Kursanmeldungen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.KURSANMELDUNGEN}/records/${id}`, { fields });
  }
  static async deleteKursanmeldungenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.KURSANMELDUNGEN}/records/${id}`);
  }

  // --- SCHNELLANMELDUNG ---
  static async getSchnellanmeldung(): Promise<Schnellanmeldung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHNELLANMELDUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getSchnellanmeldungEntry(id: string): Promise<Schnellanmeldung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHNELLANMELDUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createSchnellanmeldungEntry(fields: Schnellanmeldung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.SCHNELLANMELDUNG}/records`, { fields });
  }
  static async updateSchnellanmeldungEntry(id: string, fields: Partial<Schnellanmeldung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.SCHNELLANMELDUNG}/records/${id}`, { fields });
  }
  static async deleteSchnellanmeldungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.SCHNELLANMELDUNG}/records/${id}`);
  }

}