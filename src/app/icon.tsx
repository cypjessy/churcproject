'use client';

import { ImageResponse } from 'next/og'
import { ChurchLogo } from '@/components/ui/church-logo';

export const runtime = 'edge'
 
export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'
 
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 24,
          background: '#020817',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          borderRadius: '50%',
        }}
      >
        <ChurchLogo style={{ width: '80%', height: '80%' }} />
      </div>
    ),
    {
      ...size,
    }
  )
}
