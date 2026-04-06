export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ text: 'Method Not Allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(200).json({ text: 'Error: API key tidak ditemukan.' });
  }

  const { mode, query, age, playType } = req.body;

  let prompt = "";
  if (mode === 'Dokter') {
    prompt = `Kamu adalah MommyHelper AI, asisten parenting yang ramah. Jawab dalam Bahasa Indonesia.\n\nGejala bayi usia ${age}: ${query}`;
  } else if (mode === 'MPASI') {
    prompt = `Kamu adalah MommyHelper AI, ahli MPASI. Jawab dalam Bahasa Indonesia.\n\nBayi usia ${age}, bahan: ${query}`;
  } else if (mode === 'Imunisasi') {
    prompt = `Kamu adalah MommyHelper AI. Jawab dalam Bahasa Indonesia.\n\nPertanyaan imunisasi bayi usia ${age}: ${query}`;
  } else if (mode === 'Tumbuh') {
    prompt = `Kamu adalah MommyHelper AI. Jawab dalam Bahasa Indonesia.\n\nPerkembangan bayi usia ${age}: ${query}`;
  } else if (mode === 'Bermain') {
    prompt = `Kamu adalah MommyHelper AI. Jawab dalam Bahasa Indonesia. Berikan 3 ide bermain ${playType}.\n\nBayi usia ${age}, bahan: ${query || 'bahan umum di rumah'}`;
  } else if (mode === 'Tenang') {
    prompt = `Kamu adalah MommyHelper AI, sahabat curhat bunda. Jawab dalam Bahasa Indonesia dengan empati.\n\nCurhat: ${query}`;
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const rawText = await response.text();

    if (!response.ok) {
      return res.status(200).json({ text: `Error Gemini ${response.status}: ${rawText.substring(0, 200)}` });
    }

    const data = JSON.parse(rawText);
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "Maaf, tidak ada respons.";

    return res.status(200).json({ text });
  } catch (err) {
    return res.status(200).json({ text: "Error: " + err.message });
  }
}
