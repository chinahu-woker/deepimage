import { ref,shallowRef } from 'vue'
// All canvas requests use the host session. No embedded accounts or credentials.
export const currentUser=shallowRef(null)
export const publicWeb=ref(false)
export const hostWeb=ref(true)
