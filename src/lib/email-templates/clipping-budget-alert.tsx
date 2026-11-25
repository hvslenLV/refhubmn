import React from 'react'
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props { title?: string; level?: string; balance?: string; budget?: string; link?: string }

const Email = ({ title, level, balance, budget, link }: Props) => {
  const empty = level === 'empty'
  return (
    <Html lang="mn" dir="ltr">
      <Head />
      <Preview>{empty ? 'Clipping төсөв дууслаа' : 'Clipping төсөв дуусах дөхлөө'}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{empty ? 'Таны төсөв дууслаа' : 'Таны төсөв дуусах дөхлөө'}</Heading>
          <Text style={text}><b>Кампанит ажил:</b> {title || '—'}<br /><b>Үлдэгдэл:</b> {balance || '0₮'}<br /><b>Нийт төсөв:</b> {budget || '—'}</Text>
          <Text style={text}>{empty ? 'Төсөв дууссан тул бүтээгчдийн шинэ үзэлтэд урамшуулал олгох боломжгүй болсон. Ажлаа үргэлжлүүлэх бол төсвөө цэнэглээрэй.' : 'Төсвийн 20%-иас бага үлдлээ. Ажил тасалдахгүйн тулд төсвөө QPay-ээр цэнэглээрэй.'}</Text>
          <Button href={link || 'https://refhub.site/app/clipping'} style={btn}>Төсөв цэнэглэх</Button>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => d['level'] === 'empty' ? `Төсөв дууслаа: ${d['title'] ?? ''}` : `Төсөв дуусах дөхлөө: ${d['title'] ?? ''}`,
  displayName: 'Зарлагчид: төсөв дуусах сануулга',
  previewData: { title: 'Зуны хямдрал', level: 'low', balance: '18,000₮', budget: '100,000₮', link: 'https://refhub.site/app/clipping' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px 28px' }
const h1 = { fontSize: '22px', color: '#1e1b4b' }
const text = { fontSize: '14px', lineHeight: '22px', color: '#334155' }
const btn = { backgroundColor: '#4f46e5', color: '#ffffff', padding: '12px 20px', borderRadius: '10px', fontWeight: 'bold' }
