// PROTOTYPE jetable : la question « à quoi ressemble le site humain du design system ? »
import { join } from 'node:path'
import type { NextConfig } from 'next'

const config: NextConfig = {
  turbopack: { root: join(import.meta.dirname, '..') },
  devIndicators: false,
}

export default config
