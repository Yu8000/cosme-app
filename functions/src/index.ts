import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import cors from 'cors';

import { handleRecommend } from './recommend';
import { handleRakutenSearch } from './rakuten';

const corsHandler = cors({ origin: true });

export const ANTHROPIC_API_KEY = defineSecret('ANTHROPIC_API_KEY');
export const RAKUTEN_APP_ID = defineSecret('RAKUTEN_APP_ID');

export const recommend = onRequest(
  { region: 'asia-northeast1', secrets: [ANTHROPIC_API_KEY], cors: true },
  (req, res) => {
    corsHandler(req, res, async () => {
      if (req.method !== 'POST') {
        res.status(405).json({ error: 'method not allowed' });
        return;
      }
      try {
        const result = await handleRecommend(req.body, ANTHROPIC_API_KEY.value());
        res.json(result);
      } catch (err: any) {
        console.error('recommend error', err);
        res.status(500).json({ error: err?.message ?? 'internal error' });
      }
    });
  },
);

export const rakutenSearch = onRequest(
  { region: 'asia-northeast1', secrets: [RAKUTEN_APP_ID], cors: true },
  (req, res) => {
    corsHandler(req, res, async () => {
      try {
        const keyword = String(req.query.keyword ?? req.body?.keyword ?? '').trim();
        if (!keyword) {
          res.status(400).json({ error: 'keyword is required' });
          return;
        }
        const items = await handleRakutenSearch(keyword, RAKUTEN_APP_ID.value());
        res.json({ items });
      } catch (err: any) {
        console.error('rakuten error', err);
        res.status(500).json({ error: err?.message ?? 'internal error' });
      }
    });
  },
);
