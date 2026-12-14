'use client'
// Le Choix du thème (Fiche `produit/composants/choix-du-theme.md`, ADR 0011) : un Choix segmenté à
// trois libellés, Système, Clair, Sombre, posé dans le Menu de l'utilisateur. Il part du choix lu
// par le serveur (`themeFromCookies`) et l'applique sur l'appareil à chaque changement.
import { cn } from './cn.ts'
import { SegmentedControl } from './SegmentedControl.tsx'
import { applyTheme, THEMES, type Theme } from './theme.ts'

export interface ThemeChoiceProps {
  /** Le choix lu par le serveur dans le cookie ; Système par défaut. */
  defaultValue?: Theme
  /** Le nom du groupe, affiché. */
  label?: string
  /** Appelé après que le choix est appliqué. */
  onValueChange?: (theme: Theme) => void
  /** La mise en page seulement. */
  className?: string
}

const LIBELLES: Record<Theme, string> = { systeme: 'Système', clair: 'Clair', sombre: 'Sombre' }

export function ThemeChoice({
  defaultValue = 'systeme',
  label = 'Thème',
  onValueChange,
  className,
}: ThemeChoiceProps) {
  return (
    <SegmentedControl
      label={label}
      fullWidth
      defaultValue={defaultValue}
      options={THEMES.map((t) => ({ value: t, label: LIBELLES[t] }))}
      onValueChange={(valeur) => {
        applyTheme(valeur as Theme)
        onValueChange?.(valeur as Theme)
      }}
      className={cn(className)}
    />
  )
}
