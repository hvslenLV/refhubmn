import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

const Body = z.object({
  code: z.string().regex(/^[A-Z0-9]{6}$/),
  orderId: z.string().min(1).max(200),
  revenue: z.number().finite().nonnegative().max(1e12),
  currency: z.literal('MNT').optional(),
  event: z.enum(['sale', 'refund']).optional(),
  test: z.boolean().optional(),
});

export const Route = createFileRoute('/api/public/conversions')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = request.headers.get('authorization')?.replace(/^Bearer /, '');
        if (!key || !z.string().uuid().safeParse(key).success)
          return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 });
        let body: z.infer<typeof Body>;
        try { body = Body.parse(await request.json()); }
        catch { return Response.json({ ok: false, error: 'invalid_request' }, { status: 400 }); }

        const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
        const { data: campaign } = await supabaseAdmin.from('campaigns')
          .select('id,commission_type,commission_value').eq('tracking_key', key).eq('active', true).maybeSingle();
        if (!campaign) return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 });

        const { data: affiliate } = await supabaseAdmin.from('affiliates')
          .select('id').eq('campaign_id', campaign.id).eq('code', body.code).maybeSingle();
        if (!affiliate) return Response.json({ ok: false, error: 'invalid_code' }, { status: 400 });

        const commission = campaign.commission_type === 'percent'
          ? Math.round(body.revenue * Number(campaign.commission_value)) / 100
          : Number(campaign.commission_value);

        if (body.test) return Response.json({ ok: true, test: true, commission });

        if (body.event === 'refund') {
          const { data } = await supabaseAdmin.from('conversions').update({ status: 'rejected' })
            .eq('affiliate_id', affiliate.id).eq('order_id', body.orderId).neq('status', 'rejected').select('id').maybeSingle();
          return Response.json({ ok: true, refunded: Boolean(data) });
        }

        const { data, error } = await supabaseAdmin.rpc('record_conversion', {
          p_key: key, p_code: body.code, p_order: body.orderId, p_revenue: body.revenue,
        });
        if (error) return Response.json({ ok: false, error: 'invalid_conversion' }, { status: 400 });
        if (!data) return Response.json({ ok: true, duplicate: true });
        return Response.json({ ok: true, conversionId: data, commission });
      },
    },
  },
});
