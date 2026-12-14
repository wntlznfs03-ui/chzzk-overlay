export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { action } = req.query;
  const CLIENT_ID = process.env.CHZZK_CLIENT_ID;
  const CLIENT_SECRET = process.env.CHZZK_CLIENT_SECRET;

  try {
    // 1. OAuth 인가 코드로 Access Token 발급
    if (action === 'token' && req.method === 'POST') {
      const { code, state } = req.body;
      const response = await fetch('https://naver.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grantType: 'authorization_code',
          clientId: CLIENT_ID,
          clientSecret: CLIENT_SECRET,
          code,
          state
        })
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    // 2. 실시간 세션 URL 발급
    if (action === 'session' && req.method === 'GET') {
      const authHeader = req.headers.authorization;
      if (!authHeader) return res.status(401).json({ message: 'No token provided' });

      const response = await fetch('https://naver.com', {
        method: 'GET',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    // 3. 채팅 및 후원 이벤트 구독 요청
    if (action === 'subscribe' && req.method === 'POST') {
      const authHeader = req.headers.authorization;
      const { sessionKey, eventType } = req.body; // eventType: 'chat' 또는 'donation'

      const response = await fetch(`https://naver.com{eventType}?sessionKey=${sessionKey}`, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    return res.status(400).json({ message: 'Invalid action' });
  } catch (error) {
    return res.status(500).json({ message: 'Proxy Server Error', error: error.message });
  }
}
