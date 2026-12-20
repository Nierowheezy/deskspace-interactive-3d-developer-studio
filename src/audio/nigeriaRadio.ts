export type RadioRegion =
  | 'All'
  | 'Lagos'
  | 'Ibadan & West'
  | 'Abuja & North'
  | 'Port Harcourt & South'
  | 'Enugu & East'
  | 'Nationwide';

export interface RadioStation {
  id: string;
  name: string;
  frequency: string;
  city: string;
  region: Exclude<RadioRegion, 'All'>;
  genre: string;
  streamUrl: string;
}

export const CURATED_NIGERIA_STATIONS: RadioStation[] = [
  {
    id: 'cool-fm-lagos',
    name: 'Cool FM',
    frequency: '96.9 FM',
    city: 'Lagos',
    region: 'Lagos',
    genre: 'Afrobeats · Pop · Top 40',
    streamUrl: 'https://coolfmlagos969-atunwadigital.streamguys1.com/coolfmlagos969',
  },
  {
    id: 'wazobia-lagos',
    name: 'Wazobia FM',
    frequency: '95.1 FM',
    city: 'Lagos',
    region: 'Lagos',
    genre: 'Pidgin Talk · Afrobeats · Comedy',
    streamUrl: 'https://wazobiafmlagos951-atunwadigital.streamguys1.com/wazobiafmlagos951',
  },
  {
    id: 'nigeria-info-lagos',
    name: 'Nigeria Info',
    frequency: '99.3 FM',
    city: 'Lagos',
    region: 'Lagos',
    genre: 'News · Talk · Current Affairs',
    streamUrl: 'https://nigeriainfofmlagos993-atunwadigital.streamguys1.com/nigeriainfofmlagos993',
  },
  {
    id: 'rhythm-lagos',
    name: 'Rhythm FM',
    frequency: '93.7 FM',
    city: 'Lagos',
    region: 'Lagos',
    genre: 'Urban · R&B · Hip-Hop · Afropop',
    streamUrl: 'https://rhythmfmlagos-atunwadigital.streamguys1.com/rhythmfmlagos',
  },
  {
    id: 'metro-lagos',
    name: 'Metro FM',
    frequency: '97.7 FM',
    city: 'Lagos',
    region: 'Lagos',
    genre: 'Music · Lifestyle · Talk',
    streamUrl: 'https://go.webgateready.com/metrofm/radio.mp3',
  },
  {
    id: 'bond-lagos',
    name: 'Bond FM',
    frequency: '92.9 FM',
    city: 'Lagos',
    region: 'Lagos',
    genre: 'Yoruba · Igbo · Hausa · Music',
    streamUrl: 'https://go.webgateready.com/bondfm',
  },
  {
    id: 'brila-fm',
    name: 'Sports Radio Brila FM',
    frequency: '88.9 FM',
    city: 'Lagos',
    region: 'Lagos',
    genre: 'Live Sports · Football · Talk',
    streamUrl: 'https://atunwadigital.streamguys1.com/brilafm',
  },
  {
    id: 'goradio-lagos',
    name: 'GoRadio Lagos',
    frequency: 'Online',
    city: 'Lagos',
    region: 'Lagos',
    genre: 'Afrobeats · Urban Mix',
    streamUrl: 'https://online.goradio.com.ng/listen/gr/radio.mp3',
  },
  {
    id: 'air-radio-lagos',
    name: 'Air Radio Lagos',
    frequency: 'Online',
    city: 'Lagos',
    region: 'Lagos',
    genre: 'Contemporary · Hits',
    streamUrl: 'https://stream.zeno.fm/xu7hp12tzv8uv',
  },
  {
    id: 'air-gospel-lagos',
    name: 'Air Gospel',
    frequency: 'Online',
    city: 'Lagos',
    region: 'Lagos',
    genre: 'Gospel · Inspirational',
    streamUrl: 'https://stream.zeno.fm/qkgrhugy908uv',
  },
  {
    id: 'fresh-ibadan',
    name: 'Fresh FM',
    frequency: '105.9 FM',
    city: 'Ibadan',
    region: 'Ibadan & West',
    genre: 'Yoruba · News · Afrobeats',
    streamUrl: 'https://stream.zeno.fm/e9x2n97b9uduv',
  },
  {
    id: 'splash-ibadan',
    name: 'Splash FM',
    frequency: '105.5 FM',
    city: 'Ibadan',
    region: 'Ibadan & West',
    genre: 'Integrity Station · Talk · Music',
    streamUrl: 'https://edge.mixlr.com/channel/cfeki',
  },
  {
    id: 'yes-ibadan',
    name: 'Yes FM',
    frequency: '101.7 FM',
    city: 'Ibadan',
    region: 'Ibadan & West',
    genre: 'Urban · Pop · Culture',
    streamUrl: 'https://stream.zeno.fm/kqgbf9g3mfhvv',
  },
  {
    id: 'crest-ibadan',
    name: 'Crest FM',
    frequency: '91.1 FM',
    city: 'Ibadan',
    region: 'Ibadan & West',
    genre: 'News · Culture · Music',
    streamUrl: 'https://stream.zeno.fm/qvudrrg5tasvv',
  },
  {
    id: 'agidigbo-ibadan',
    name: 'Agidigbo FM',
    frequency: '88.7 FM',
    city: 'Ibadan',
    region: 'Ibadan & West',
    genre: 'People’s Voice · News · Talk',
    streamUrl: 'https://agidigbostream.com.ng/radio/8000/radio.mp3',
  },
  {
    id: 'eagle7-ogun',
    name: 'Eagle 7 Sports Radio',
    frequency: '103.7 FM',
    city: 'Abeokuta / Ogun',
    region: 'Ibadan & West',
    genre: 'Sports · Music · Talk',
    streamUrl: 'https://eagle7fm-atunwadigital.streamguys1.com/eagle7fm',
  },
  {
    id: 'diamond-ibadan',
    name: 'Diamond FM',
    frequency: '101.1 FM',
    city: 'Ibadan',
    region: 'Ibadan & West',
    genre: 'Campus · Urban · Hits',
    streamUrl: 'https://cast1.asurahosting.com/proxy/brightb1/stream',
  },
  {
    id: 'kcity-abuja',
    name: 'KCity Radio',
    frequency: 'Online',
    city: 'Abuja',
    region: 'Abuja & North',
    genre: 'Afrobeats · Chill · Pop',
    streamUrl: 'https://radio.gotright.net/radio/8010/radio.mp3',
  },
  {
    id: 'mob-urban-nc',
    name: 'Mob Urban Radio',
    frequency: 'Online',
    city: 'Abuja / North Central',
    region: 'Abuja & North',
    genre: 'Hip-Hop · Afropop · R&B',
    streamUrl: 'https://a13.asurahosting.com/listen/mob_urban_radio/radio.mp3',
  },
  {
    id: 'pitakwa-ph',
    name: '1Radio Pitakwa',
    frequency: 'Online',
    city: 'Port Harcourt',
    region: 'Port Harcourt & South',
    genre: 'PH City · Afrobeats · Talk',
    streamUrl: 'https://fm.imediaport.com/pitakwa',
  },
  {
    id: 'interspace-rivers',
    name: 'InterSpace Sound System',
    frequency: 'Online',
    city: 'Port Harcourt / Rivers',
    region: 'Port Harcourt & South',
    genre: 'Electronic · Afro · Grooves',
    streamUrl: 'https://radio.interspacemusic.com/stream.mp3',
  },
  {
    id: 'memories-uyo',
    name: 'Memories FM',
    frequency: '96.5 FM',
    city: 'Uyo',
    region: 'Port Harcourt & South',
    genre: 'Classics · Old School · Soul',
    streamUrl: 'https://a5.asurahosting.com:6670/radio.mp3',
  },
  {
    id: 'softlife-uyo',
    name: 'Softlife Afrofusion',
    frequency: 'Online',
    city: 'Akwa Ibom',
    region: 'Port Harcourt & South',
    genre: 'Afro R&B · Amapiano · Fusion',
    streamUrl: 'https://a10.asurahosting.com:7540/radio.mp3',
  },
  {
    id: 'urban-enugu',
    name: 'Urban Radio',
    frequency: '94.5 FM',
    city: 'Enugu',
    region: 'Enugu & East',
    genre: 'Urban · Afrobeats · News',
    streamUrl: 'https://edge.mixlr.com/channel/cfldr',
  },
  {
    id: 'bourdex-abia',
    name: 'Bourdex FM',
    frequency: '97.9 FM',
    city: 'Abiriba / Abia',
    region: 'Enugu & East',
    genre: 'Community · Highlife · Talk',
    streamUrl: 'https://a8.asurahosting.com:9080/radio.mp3',
  },
  {
    id: 'pidgin-radio',
    name: 'Pidgin Radio',
    frequency: 'Online',
    city: 'Nigeria',
    region: 'Nationwide',
    genre: 'Pidgin · Afrobeats · Culture',
    streamUrl: 'https://stream.rcast.net/66702',
  },
  {
    id: 'gospotainment',
    name: 'Gospotainment Radio',
    frequency: 'Online',
    city: 'Nigeria',
    region: 'Nationwide',
    genre: 'Afrogospel · Contemporary',
    streamUrl: 'https://radio.gotright.net/radio/8000/radio.mp3',
  },
  {
    id: 'gangan-radio',
    name: 'GanGan Radio',
    frequency: 'Online',
    city: 'Nigeria',
    region: 'Nationwide',
    genre: 'Traditional · Fuji · Highlife',
    streamUrl: 'https://stream.zeno.fm/9reuhyz8up8uv',
  },
  {
    id: 'radiotiwa',
    name: 'RadioTiwa',
    frequency: 'Online',
    city: 'Nigeria',
    region: 'Nationwide',
    genre: 'Talk · Culture · Diaspora',
    streamUrl: 'https://stream.zeno.fm/tvqvamkwe5zuv',
  },
];

function classifyRegion(text: string): Exclude<RadioRegion, 'All'> {
  const lower = text.toLowerCase();
  if (/lagos|ikeja|lekki|vi\b|festac|ikorodu/.test(lower)) return 'Lagos';
  if (/ibadan|oyo|abeokuta|ogun|osun|ondo|ekiti|akure|ife/.test(lower)) return 'Ibadan & West';
  if (/abuja|fct|kano|kaduna|jos|plateau|kwara|ilorin|yola|adamawa|north/.test(lower)) {
    return 'Abuja & North';
  }
  if (/port harcourt|rivers|pitakwa|uyo|akwa ibom|delta|edo|benin|bayelsa|calabar/.test(lower)) {
    return 'Port Harcourt & South';
  }
  if (/enugu|abia|imo|anambra|awka|owerri|onitsha|ebonyi/.test(lower)) {
    return 'Enugu & East';
  }
  return 'Nationwide';
}

interface RadioBrowserStationRaw {
  stationuuid: string;
  name: string;
  state: string;
  tags: string;
  url_resolved: string;
  codec: string;
}

/**
 * Fetches live Nigerian HTTPS radio streams from Radio Browser public directory
 * and merges them cleanly with CURATED_NIGERIA_STATIONS without duplicates.
 */
export async function fetchAllNigeriaRadioStations(): Promise<RadioStation[]> {
  const endpoints = [
    'https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/NG?limit=200&hidebroken=true&order=votes&reverse=true',
    'https://at1.api.radio-browser.info/json/stations/bycountrycodeexact/NG?limit=200&hidebroken=true&order=votes&reverse=true',
  ];

  let rawList: RadioBrowserStationRaw[] = [];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
      if (res.ok) {
        const json = (await res.json()) as RadioBrowserStationRaw[];
        if (Array.isArray(json) && json.length > 0) {
          rawList = json;
          break;
        }
      }
    } catch {
      // Try next mirror
    }
  }

  if (rawList.length === 0) {
    return CURATED_NIGERIA_STATIONS;
  }

  const seenUrls = new Set(CURATED_NIGERIA_STATIONS.map((s) => s.streamUrl.toLowerCase()));
  const seenNames = new Set(
    CURATED_NIGERIA_STATIONS.map((s) => s.name.toLowerCase().replace(/[^a-z0-9]/g, '')),
  );

  const merged: RadioStation[] = [...CURATED_NIGERIA_STATIONS];

  for (const item of rawList) {
    const streamUrl = (item.url_resolved || '').trim();
    if (!streamUrl.startsWith('https://')) continue;
    if (streamUrl.includes('.m3u8')) continue;
    const rawName = (item.name || '').trim();
    if (!rawName || /uganda/i.test(rawName)) continue;

    const urlKey = streamUrl.toLowerCase();
    const normName = rawName.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seenUrls.has(urlKey) || seenNames.has(normName)) continue;

    seenUrls.add(urlKey);
    seenNames.add(normName);

    const freqMatch = rawName.match(/\b(\d{2,3}\.\d\s*FM)\b/i);
    const state = (item.state || '').trim();
    const region = classifyRegion(`${rawName} ${state}`);
    const city = state || (region === 'Lagos' ? 'Lagos' : 'Nigeria');
    const tags = (item.tags || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 3)
      .join(' · ');

    merged.push({
      id: `ng-${item.stationuuid}`,
      name: rawName.replace(/\s+/g, ' '),
      frequency: freqMatch ? freqMatch[1].toUpperCase() : 'Live FM',
      city,
      region,
      genre: tags || 'Nigerian Radio · Live',
      streamUrl,
    });
  }

  return merged;
}
