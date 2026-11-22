import React from 'react'
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props { plan?: string; amount?: string; payer?: string; note?: string }

const Email = ({ plan, amount, payer, note }: Props) => (
  <Html lang="mn" dir="ltr">
    <Head />
    <Preview>Шинэ төлбөрийн хүсэлт ирлээ</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Шинэ төлбөрийн хүсэлт</Heading>
        <Text style={text}>Хэрэглэгч банкны шилжүүлгээр төлсөн гэж хүсэлт илгээлээ.</Text>
        <Text style={text}><b>Хэрэглэгч:</b> {payer || '—'}<br /><b>Багц:</b> {plan || '—'}<br /><b>Дүн:</b> {amount || '—'}<br /><b>Гүйлгээний утга:</b> {note || '—'}</Text>
        <Text style={text}>Банкны хуулгаа шалгаад админ самбараас батлах эсвэл татгалзана уу.</Text>
        <Button href="https://refhub.site/app/admin" style={btn}>Админ самбар нээх</Button>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `Шинэ төлбөрийн хүсэлт: ${d['plan'] ?? ''}`,
  displayName: 'Админд: төлбөрийн хүсэлт',
  previewData: { plan: 'Starter', amount: '49,000₮', payer: 'name@example.com', note: 'name@example.com' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px 28px' }
const h1 = { fontSize: '22px', color: '#1e1b4b' }
const text = { fontSize: '14px', lineHeight: '22px', color: '#334155' }
const btn = { backgroundColor: '#4f46e5', color: '#ffffff', padding: '12px 20px', borderRadius: '10px', fontWeight: 'bold' }
