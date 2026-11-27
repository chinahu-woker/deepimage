import React from 'react'
import { createDoHandwriting } from '../../shared/do-handwriting.js'

export const DoHandwriting = createDoHandwriting(React)

export function Loading({ label = '正在加载…', compact = true, dots = false }) {
  return <DoHandwriting label={label} compact={compact} dots={dots} />
}
