// Sample integration for 楽天商品検索API.
// Docs: https://webservice.rakuten.co.jp/documentation/ichiba-item-search
// Affiliate ID is appended automatically when configured in the request.

const ENDPOINT = 'https://app.rakuten.co.jp/services/api/IchibaItem/Search/20220601';

export async function handleRakutenSearch(keyword: string, applicationId: string) {
  if (!applicationId) {
    throw new Error('RAKUTEN_APP_ID is not configured');
  }
  const url = new URL(ENDPOINT);
  url.searchParams.set('applicationId', applicationId);
  url.searchParams.set('keyword', keyword);
  url.searchParams.set('hits', '10');
  url.searchParams.set('format', 'json');
  url.searchParams.set('imageFlag', '1');
  // Set affiliateId from secrets if present
  if (process.env.RAKUTEN_AFFILIATE_ID) {
    url.searchParams.set('affiliateId', process.env.RAKUTEN_AFFILIATE_ID);
  }

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Rakuten API HTTP ${res.status}`);
  }
  const data = (await res.json()) as { Items?: Array<{ Item: any }> };
  return (data.Items ?? []).map(({ Item }) => ({
    name: Item.itemName,
    price: Item.itemPrice,
    shop: Item.shopName,
    url: Item.affiliateUrl || Item.itemUrl,
    imageUrl: Item.mediumImageUrls?.[0]?.imageUrl,
  }));
}
