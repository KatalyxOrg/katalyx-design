// Le lien du framework, passé aux Composants qui rendent une navigation (Barre latérale, En-tête
// de page) : le `Link` de Next ou du routeur, sans que le paquet en dépende (ADR 0008).
import { type AnchorHTMLAttributes, createElement, type ReactElement } from 'react'

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

/** Rend un lien : `(props) => <Link {...props} />`. Par défaut, un `<a>` natif. */
export type RenderLink = (props: LinkProps) => ReactElement

export const lienNatif: RenderLink = (props) => createElement('a', props)
