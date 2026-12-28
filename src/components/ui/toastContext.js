import { createContext, useContext } from 'react'

export const ToastContext = createContext({ show: () => {} })

// show(message, { kind: 'info' | 'success' | 'warn', duration: ms })
export const useToast = () => useContext(ToastContext)
