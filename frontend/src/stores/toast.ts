import { defineStore } from 'pinia'

type ToastType = 'success' | 'error' | 'info'

interface ToastState {
  visible: boolean
  message: string
  type: ToastType
}

export const useToastStore = defineStore('toast', {
  state: (): ToastState => ({
    visible: false,
    message: '',
    type: 'info',
  }),

  actions: {
    show(message: string, type: ToastType = 'info', duration = 3000) {
      this.message = message
      this.type = type
      this.visible = true

      setTimeout(() => {
        this.visible = false
      }, duration)
    },

    hide() {
      this.visible = false
    },
  },
})
