import styles from './RecordHome.module.css'

export const classes = (names: string) =>
  names
    .split(' ')
    .map((name) => styles[name])
    .filter(Boolean)
    .join(' ')
