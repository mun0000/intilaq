
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const key = process.env.HEADCOUNTLABS_API_KEY;

  if (!key) {
    return res.status(500).json({ error: 'API key missing' });
  }

  try {
    const response = await fetch(
      'https://api.headcountlabs.com/v1/jobs?country=SA&currentness=current&limit=50',
      {
        headers: {
          Authorization: `Bearer ${key}`
        }
      }
    );

    const payload = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(payload);
    }

    const rows = Array.isArray(payload.data) ? payload.data : [];

    const jobs = rows.map((j, i) => ({
      id: j.job_id || i + 1,
      title: j.title || 'وظيفة شاغرة',
      company: j.employer_name || j.company?.name || 'جهة توظيف',
      city: Array.isArray(j.locations)
        ? j.locations.map(x => x.city || x.name || '').filter(Boolean).join('، ')
        : 'السعودية',
      type: j.employment_type || 'غير محدد',
      level: 'غير محدد',
      salary: 'يحدد لاحقًا',
      category: 'أخرى',
      posted: j.job_updated_at || 'حديثًا',
      tag: 'فرصة وظيفية',
      color: 'mint',
      description: j.description || '',
      url: j.postings?.[0]?.url || ''
    }));

    return res.status(200).json({
      source: 'headcountlabs',
      jobs,
      rawCount: rows.length
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: 'تعذر الاتصال بمصدر الوظائف'
    });
  }
}

