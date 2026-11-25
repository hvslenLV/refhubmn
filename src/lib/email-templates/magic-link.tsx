import * as React from 'react'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from '@react-email/components'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
}: MagicLinkEmailProps) => (
  <Html lang="mn" dir="ltr">
    <Head>
      <style>{darkModeCss}</style>
    </Head>
    <Preview>{siteName} нэвтрэх холбоос</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Нэвтрэх холбоос</Heading>
        <Text style={text}>
          Доорх товчийг дарж {siteName}-д нэвтэрнэ үү. Холбоос удахгүй хүчингүй болно.
        </Text>
        <Button className="dm-btn" style={button} href={confirmationUrl}>
          Нэвтрэх
        </Button>
        <Text style={footer}>
          Хэрэв та хүсэлт гаргаагүй бол энэ имэйлийг үл тоомсорлоно уу.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '20px 25px' }
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: '#111827',
  margin: '0 0 20px',
}
const text = {
  fontSize: '14px',
  color: '#55575d',
  lineHeight: '1.5',
  margin: '0 0 25px',
}
const button = {
  backgroundColor: '#4f46e5',
  color: '#ffffff',
  fontSize: '14px',
  border: '1px solid #4f46e5',
  borderRadius: '8px',
  padding: '12px 20px',
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
// Rendered as a text child, which React may HTML-escape: keep this CSS free of >, &, and quotes.
const darkModeCss = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #ffffff !important; color: #4f46e5 !important; }
  }
  [data-ogsc] .dm-btn { background-color: #ffffff !important; color: #4f46e5 !important; }
  [data-ogsb] .dm-btn { background-color: #ffffff !important; color: #4f46e5 !important; }
`
