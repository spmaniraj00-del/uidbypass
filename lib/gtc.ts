import dbConnect from '@/lib/db';
import { getSetting } from '@/models/Settings';

export interface GtcConfig {
  apiUrl: string;
  apiKey: string;
}

export async function getGtcConfig(): Promise<GtcConfig> {
  await dbConnect();

  const apiUrl = await getSetting('gtc_api_url') || 'https://gtccheats.xyz/Api/uidbypassapi/api_user.php';
  const apiKey = await getSetting('gtc_api_key') || process.env.GTC_API_KEY || '';

  return { apiUrl, apiKey };
}
